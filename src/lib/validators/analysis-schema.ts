import { z } from "zod";

export const analysisRequestSchema = z.object({
  cvText: z.string().min(300).max(20_000),
  targetRole: z.string().trim().min(2).max(100),
  experienceLevel: z.enum(["fresh-graduate", "junior", "mid", "senior"]),
  roastLevel: z.enum(["soft", "honest", "brutal"]),
  language: z.enum(["id", "en"]).default("id"),
});

export const analysisResultSchema = z.object({
  roast_title: z.string().min(3),
  roast_summary: z.string().min(10),
  ats_score: z.number().int().min(0).max(100),
  recruiter_score: z.number().int().min(0).max(100),
  cv_strengths: z.array(z.string()).min(2).max(8),
  fatal_issues: z.array(z.string()).min(2).max(8),
  red_flags: z.array(z.string()).max(8),
  weak_sentences: z.array(
    z.object({
      original: z.string(),
      problem: z.string(),
      improved: z.string(),
    }),
  ).min(3).max(7),
  missing_keywords: z.array(z.string()).min(3).max(15),
  recommended_summary: z.string().min(20),
  role_fit_analysis: z.string().min(10),
  fix_priority: z.array(z.string()).min(2).max(8),
  final_verdict: z.string().min(10),
  share_card: z.object({
    headline: z.string(),
    score_text: z.string(),
    biggest_problem: z.string(),
    quick_fix: z.string(),
  }),
});

export type ParsedAnalysisRequest = z.infer<typeof analysisRequestSchema>;
