import type { ParsedAnalysisRequest } from "@/lib/validators/analysis-schema";

const roastTone = {
  soft: "ringan, hangat, dan sopan",
  honest: "jujur, tajam, dan profesional",
  brutal: "pedas dan lucu, tetapi tetap membantu dan tidak merendahkan orangnya",
};

const experienceLabel = {
  "fresh-graduate": "Fresh Graduate",
  junior: "Junior",
  mid: "Mid Level",
  senior: "Senior",
};

export function buildAnalysisPrompt(input: ParsedAnalysisRequest, sanitizedCv: string) {
  const language = input.language === "id" ? "Bahasa Indonesia" : "English";

  return `Anda adalah career coach dan recruiter senior yang ahli ATS. Analisis CV berikut untuk target role ${input.targetRole} pada level ${experienceLabel[input.experienceLevel]}.

Gunakan ${language}. Nada roasting harus ${roastTone[input.roastLevel]}. Kritik hanya dokumen: struktur, relevansi, kejelasan, keyword, angka, dan impact. Jangan menyerang nama, umur, gender, agama, ras, fisik, disabilitas, ekonomi, institusi, atau latar personal. Jangan mengarang pengalaman, angka, tools, atau pencapaian yang tidak ada. Bila membuat improved sentence tanpa angka yang tersedia, gunakan formulasi faktual atau placeholder [X] yang jelas.

Berikan JSON saja dengan tepat semua key berikut:
roast_title, roast_summary, ats_score, recruiter_score, cv_strengths, fatal_issues, red_flags, weak_sentences, missing_keywords, recommended_summary, role_fit_analysis, fix_priority, final_verdict, share_card.

Aturan output:
- ats_score dan recruiter_score adalah integer 0-100.
- cv_strengths: 2-6 item.
- fatal_issues: 2-6 item.
- red_flags: 0-6 item.
- weak_sentences: 3-7 object dengan key original, problem, improved. Kutip hanya kalimat yang benar-benar ada pada CV untuk original.
- missing_keywords: 3-12 keyword yang relevan, tetapi ingatkan secara implisit agar hanya digunakan jika sesuai pengalaman.
- recommended_summary: maksimal 4 kalimat, profesional, tanpa klaim berlebihan.
- fix_priority: urutkan perbaikan dari dampak terbesar.
- share_card berisi headline, score_text, biggest_problem, quick_fix dan tidak boleh mengandung data pribadi.

CV YANG SUDAH DISANITASI:
---
${sanitizedCv}
---`;
}
