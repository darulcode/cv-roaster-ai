import { NextResponse } from "next/server";
import { getAiHealth } from "@/lib/ai/key-manager";

export async function GET() {
  const health = getAiHealth();
  return NextResponse.json({
    success: true,
    status: "ok",
    mode: health.configured > 0 ? "gemini" : "demo",
    availableAIKeys: health.available,
  });
}
