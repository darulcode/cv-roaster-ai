import { NextResponse } from "next/server";
import { cleanCvText } from "@/lib/parser/text";
import { sanitizeCvText } from "@/lib/privacy/sanitizer";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { text?: unknown };
    if (typeof body.text !== "string" || !body.text.trim()) {
      return NextResponse.json({ success: false, message: "Teks CV wajib diisi." }, { status: 400 });
    }
    return NextResponse.json({
      success: true,
      sanitizedText: sanitizeCvText(cleanCvText(body.text)),
    });
  } catch {
    return NextResponse.json({ success: false, message: "Request tidak valid." }, { status: 400 });
  }
}
