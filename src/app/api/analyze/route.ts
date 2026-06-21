import { NextResponse } from "next/server";
import { createDemoAnalysis } from "@/lib/ai/demo";
import { generateWithFallback, getAiHealth } from "@/lib/ai/key-manager";
import { buildAnalysisPrompt } from "@/lib/ai/prompt";
import { cleanCvText } from "@/lib/parser/text";
import { sanitizeCvText } from "@/lib/privacy/sanitizer";
import { analysisCacheKey, checkRateLimit, getCachedAnalysis, setCachedAnalysis } from "@/lib/server-store";
import { analysisRequestSchema, analysisResultSchema } from "@/lib/validators/analysis-schema";

export const runtime = "nodejs";

function clientIdentity(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    ?? request.headers.get("x-real-ip")
    ?? "local";
}

export async function POST(request: Request) {
  const rate = checkRateLimit(clientIdentity(request));
  if (!rate.allowed) {
    return NextResponse.json(
      { success: false, message: "Batas 5 analisis per jam tercapai. Coba lagi nanti." },
      { status: 429 },
    );
  }

  try {
    const body = await request.json();
    const cvText = typeof body.cvText === "string" ? cleanCvText(body.cvText) : "";
    const parsed = analysisRequestSchema.safeParse({ ...body, cvText });
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Isi CV belum cukup untuk dianalisis. Pastikan teks CV minimal 300 karakter.", issues: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const sanitizedCv = sanitizeCvText(parsed.data.cvText);
    const key = analysisCacheKey([
      sanitizedCv,
      parsed.data.roastLevel,
      parsed.data.language,
    ]);
    const cached = getCachedAnalysis(key);
    if (cached) {
      return NextResponse.json({ success: true, data: { ...cached, meta: { source: "cache", sanitizedCharacters: sanitizedCv.length } } });
    }

    let result;
    let source: "gemini" | "demo" = "demo";
    if (getAiHealth().configured > 0) {
      const responseText = await generateWithFallback(buildAnalysisPrompt(parsed.data, sanitizedCv));
      const jsonText = responseText.replace(/^```json\s*/i, "").replace(/\s*```$/, "");
      result = analysisResultSchema.parse(JSON.parse(jsonText));
      source = "gemini";
    } else {
      await new Promise((resolve) => setTimeout(resolve, 1250));
      result = createDemoAnalysis(parsed.data);
    }

    const response = { ...result, meta: { source, sanitizedCharacters: sanitizedCv.length } };
    setCachedAnalysis(key, response);
    return NextResponse.json({ success: true, data: response, remaining: rate.remaining });
  } catch (error) {
    const details = error instanceof Error ? `${error.name}: ${error.message}` : "Unknown analysis error";
    console.error("[cv-analyze] Analysis failed", details);
    const message = error instanceof Error && error.message.includes("API key")
      ? "Semua AI key sedang tidak tersedia. Coba lagi beberapa saat."
      : "AI sedang penuh atau hasilnya tidak valid. Coba lagi beberapa saat.";
    return NextResponse.json({ success: false, message }, { status: 503 });
  }
}
