import { NextResponse } from "next/server";
import mammoth from "mammoth";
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

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) return errorResponse("Pilih file CV terlebih dahulu.");
    if (file.size > MAX_FILE_SIZE) return errorResponse("File terlalu besar. Maksimal 5 MB.");

    const extension = file.name.split(".").pop()?.toLowerCase();
    const validExtension = extension && ["pdf", "docx", "txt"].includes(extension);
    if (!allowedTypes.has(file.type) && !validExtension) {
      return errorResponse("Format file belum didukung. Gunakan PDF, DOCX, atau TXT.");
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    let rawText = "";

    if (extension === "pdf" || file.type === "application/pdf") {
      const parser = new PDFParse({ data: buffer });
      try {
        const result = await parser.getText();
        rawText = result.text;
      } finally {
        await parser.destroy();
      }
    } else if (extension === "docx" || file.type.includes("wordprocessingml")) {
      const result = await mammoth.extractRawText({ buffer });
      rawText = result.value;
    } else {
      rawText = buffer.toString("utf8");
    }

    const cleanedText = cleanCvText(rawText);
    if (!cleanedText) return errorResponse("CV tidak bisa dibaca. Coba paste isi CV secara manual.", 422);

    return NextResponse.json({
      success: true,
      rawText: cleanedText,
      cleanedText,
      charCount: cleanedText.length,
      truncated: rawText.length > MAX_CV_CHARACTERS,
    });
  } catch {
    return errorResponse("CV tidak bisa dibaca. Coba paste isi CV secara manual.", 422);
  }
}
