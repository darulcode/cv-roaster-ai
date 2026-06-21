import type { AnalysisResult } from "@/types/analysis";
import type { ParsedAnalysisRequest } from "@/lib/validators/analysis-schema";

export function createDemoAnalysis(input: ParsedAnalysisRequest): AnalysisResult {
  const role = input.targetRole;
  const intensity = input.roastLevel === "brutal"
    ? "CV ini belum menjual kompetensi, baru mengabsen kegiatan."
    : input.roastLevel === "soft"
      ? "Bahan dasarnya sudah ada, tetapi value-nya masih perlu dibuat lebih terlihat."
      : "CV ini terlalu sibuk menceritakan tugas dan terlalu pelit menunjukkan hasil.";

  return {
    roast_title: "Pengalamannya Ada, Dampaknya Masih Main Petak Umpet",
    roast_summary: `${intensity} Recruiter perlu melihat relevansi, skala, dan hasil dalam beberapa detik, sedangkan bullet point saat ini masih terdengar generik. Fokuskan setiap pengalaman pada masalah yang diselesaikan dan perubahan yang dihasilkan.`,
    ats_score: 64,
    recruiter_score: 58,
    cv_strengths: [
      `Arah karier menuju ${role} sudah bisa dibentuk dengan lebih jelas.`,
      "Pengalaman dan keterampilan dasar memberi bahan yang cukup untuk diperkuat.",
      "Struktur informasi utama masih dapat dipindai dengan cepat.",
    ],
    fatal_issues: [
      "Bullet point lebih banyak menjelaskan tanggung jawab daripada hasil.",
      "Bukti impact belum didukung angka, skala, atau konteks yang jelas.",
      `Positioning untuk role ${role} belum langsung terbaca di bagian awal CV.`,
    ],
    red_flags: [
      "Daftar skill belum terhubung dengan bukti penggunaan di pengalaman.",
      "Summary masih bisa dipakai oleh terlalu banyak kandidat lain.",
    ],
    weak_sentences: [
      {
        original: "Bertanggung jawab melakukan troubleshooting dan membantu user.",
        problem: "Terlalu umum; tidak menunjukkan cakupan masalah atau hasil dukungan.",
        improved: "Resolved day-to-day technical issues for users and documented recurring problems to improve response consistency.",
      },
      {
        original: "Membuat laporan secara rutin.",
        problem: "Aktivitas disebutkan, tetapi tujuan dan manfaat laporan tidak terlihat.",
        improved: "Prepared recurring operational reports to surface issue trends and support faster follow-up decisions.",
      },
      {
        original: "Bekerja sama dengan tim untuk menyelesaikan project.",
        problem: "Belum menjelaskan kontribusi spesifik, konteks, atau outcome.",
        improved: "Collaborated with cross-functional teammates to deliver project milestones on schedule and resolve implementation blockers.",
      },
    ],
    missing_keywords: ["stakeholder communication", "problem solving", "documentation", "quality assurance", "continuous improvement", role.toLowerCase()],
    recommended_summary: `Profesional ${role} dengan pengalaman praktis dalam menyelesaikan masalah operasional, mendukung kebutuhan pengguna, dan mendokumentasikan proses kerja. Terbiasa berkolaborasi lintas fungsi dan menerjemahkan kebutuhan menjadi tindakan yang terukur. Berfokus pada kualitas eksekusi, kejelasan komunikasi, dan perbaikan berkelanjutan.`,
    role_fit_analysis: `Fondasi CV cukup relevan untuk ${role}, tetapi bukti kompetensi masih perlu diprioritaskan. Hubungkan skill dengan contoh penggunaan, tambahkan skala pekerjaan yang benar-benar tersedia, dan letakkan pengalaman paling relevan lebih awal.`,
    fix_priority: [
      "Ubah summary agar langsung menyebut positioning dan kompetensi utama.",
      "Ubah bullet tugas menjadi pola aksi, konteks, dan hasil.",
      "Tambahkan angka atau skala yang dapat diverifikasi.",
      "Masukkan keyword role hanya jika didukung pengalaman nyata.",
    ],
    final_verdict: "CV ini belum buruk, tetapi masih terlalu pasif. Masalah utamanya bukan kekurangan bahan, melainkan pengalaman yang belum dikemas sebagai value yang cepat dipahami recruiter.",
    share_card: {
      headline: "Pengalaman ada. Impact-nya belum kelihatan.",
      score_text: "ATS 64/100 | Recruiter 58/100",
      biggest_problem: "Experience masih terlalu mirip daftar jobdesc.",
      quick_fix: "Tambahkan konteks, impact, dan keyword yang benar-benar relevan.",
    },
  };
}
