export type RoastLevel = "soft" | "honest" | "brutal";

export type ExperienceLevel = "fresh-graduate" | "junior" | "mid" | "senior";

export interface WeakSentence {
  original: string;
  problem: string;
  improved: string;
}

export interface AnalysisResult {
  roast_title: string;
  roast_summary: string;
  ats_score: number;
  recruiter_score: number;
  cv_strengths: string[];
  fatal_issues: string[];
  red_flags: string[];
  weak_sentences: WeakSentence[];
  missing_keywords: string[];
  recommended_summary: string;
  role_fit_analysis: string;
  fix_priority: string[];
  final_verdict: string;
  share_card: {
    headline: string;
    score_text: string;
    biggest_problem: string;
    quick_fix: string;
  };
  meta?: {
    source: "gemini" | "demo" | "cache";
    sanitizedCharacters: number;
  };
}

export interface AnalysisRequest {
  cvText: string;
  targetRole: string;
  experienceLevel: ExperienceLevel;
  roastLevel: RoastLevel;
  language: "id" | "en";
}
