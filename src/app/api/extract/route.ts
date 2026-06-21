import { NextResponse } from "next/server";
import mammoth from "mammoth";
import { CanvasFactory } from "pdf-parse/worker";
import { PDFParse } from "pdf-parse";
import { cleanCvText, MAX_CV_CHARACTERS, MAX_FILE_SIZE } from "@/lib/parser/text";

export const runtime = "nodejs";

const allowedTypes = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
]);

function errorResponse(message: string, status = 400) {
  return NextResponse.json({ success: false, message }, { status });
}

function isUploadedFile(value: FormDataEntryValue | null): value is File {
  return Boolean(
    value
    && typeof value !== "string"
    && typeof value.arrayBuffer === "function"
    && typeof value.name === "string"
    && typeof value.size === "number",
  );
}

function documentKind(buffer: Buffer, extension?: string, mimeType?: string) {
  const signature = buffer.subarray(0, 5).toString("ascii");
  if (signature.startsWith("%PDF-")) return "pdf";
  if (buffer[0] === 0x50 && buffer[1] === 0x4b && extension === "docx") return "docx";
  if (extension === "txt" || mimeType === "text/plain") return "txt";
  return null;
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!isUploadedFile(file)) return errorResponse("Pilih file CV terlebih dahulu.");
    if (file.size > MAX_FILE_SIZE) return errorResponse("File terlalu besar. Maksimal 5 MB.");

    const extension = file.name.split(".").pop()?.toLowerCase();
    const validExtension = extension && ["pdf", "docx", "txt"].includes(extension);
    if (!allowedTypes.has(file.type) && !validExtension) {
      return errorResponse("Format file belum didukung. Gunakan PDF, DOCX, atau TXT.");
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const kind = documentKind(buffer, extension, file.type);
    if (!kind) {
      return errorResponse("Isi file tidak cocok dengan formatnya. Export ulang CV sebagai PDF, DOCX, atau TXT.");
    }

    let rawText = "";

    if (kind === "pdf") {
      const parser = new PDFParse({ data: new Uint8Array(buffer), CanvasFactory });
      try {
        const result = await parser.getText();
        rawText = result.text;
      } finally {
        await parser.destroy().catch(() => undefined);
      }
    } else if (kind === "docx") {
      const result = await mammoth.extractRawText({ buffer });
      rawText = result.value;
    } else {
      rawText = buffer.toString("utf8");
    }

    const cleanedText = cleanCvText(rawText);
    if (cleanedText.length < 80) {
      const message = kind === "pdf"
        ? "PDF berhasil dibuka, tetapi tidak berisi cukup teks. Jika CV berupa hasil scan/foto, export ulang sebagai PDF dengan selectable text."
        : "Dokumen berhasil dibuka, tetapi isinya terlalu sedikit untuk dianalisis.";
      return errorResponse(message, 422);
    }

    return NextResponse.json({
      success: true,
      cleanedText,
      charCount: cleanedText.length,
      truncated: rawText.length > MAX_CV_CHARACTERS,
      fileType: kind,
    });
  } catch (error) {
    const details = error instanceof Error ? `${error.name}: ${error.message}` : "Unknown parser error";
    console.error("[cv-extract] Document parsing failed", details);

    if (/password/i.test(details)) {
      return errorResponse("PDF terkunci dengan password. Hapus password lalu upload kembali.", 422);
    }
    return errorResponse("Dokumen gagal diproses. Export ulang file atau gunakan tab Paste teks.", 422);
  }
}
