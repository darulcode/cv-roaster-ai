"use client";

import { useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { motion } from "framer-motion";
import { z } from "zod";
import {
  ArrowDown,
  ArrowRight,
  Check,
  ChevronRight,
  FileText,
  Flame,
  LockKeyhole,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Target,
  Upload,
  X,
  Zap,
} from "lucide-react";
import { Brand } from "@/components/brand";
import { LoadingRoast } from "@/components/loading-roast";
import { ResultsDashboard } from "@/components/results-dashboard";
import type { AnalysisResult, ExperienceLevel, RoastLevel } from "@/types/analysis";

const formSchema = z.object({
  targetRole: z.string().trim().min(2, "Target role wajib diisi agar roasting lebih akurat."),
  experienceLevel: z.enum(["fresh-graduate", "junior", "mid", "senior"]),
  roastLevel: z.enum(["soft", "honest", "brutal"]),
  manualText: z.string(),
});

type FormValues = z.infer<typeof formSchema>;

const demoCv = `AHMAD PRATAMA
Junior IT Support
Email: ahmad.pratama@example.com | Phone: 081234567890

PROFESSIONAL SUMMARY
Fresh graduate yang tertarik di bidang IT dan mampu bekerja dalam tim. Saya adalah orang yang pekerja keras, cepat belajar, dan bertanggung jawab.

EXPERIENCE
IT Support Intern - PT Nusantara Digital
Januari 2025 - Juni 2025
- Bertanggung jawab melakukan troubleshooting komputer dan jaringan.
- Membantu user jika ada kendala software dan hardware.
- Melakukan instalasi Windows dan aplikasi.
- Membuat laporan secara rutin.
- Bekerja sama dengan tim untuk menyelesaikan project.

PROJECT
Inventory Lab Dashboard
- Membuat dashboard sederhana untuk mencatat inventaris perangkat lab.
- Menggunakan React, Node.js, dan MySQL.
- Melakukan testing aplikasi bersama tiga anggota tim.

SKILLS
Troubleshooting, Microsoft Office, Windows, Networking, React, Node.js, MySQL, Communication, Teamwork

EDUCATION
S1 Sistem Informasi, Universitas Teknologi Nusantara, 2021-2025.`;

const roleSuggestions = ["IT Support", "Backend Developer", "Data Analyst", "UI/UX Designer"];

export function CvRoasterApp() {
  const [inputMode, setInputMode] = useState<"file" | "manual">("file");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { register, handleSubmit, setValue, control, formState: { errors } } = useForm<FormValues>({
    defaultValues: {
      targetRole: "",
      experienceLevel: "fresh-graduate",
      roastLevel: "honest",
      manualText: "",
    },
  });

  const roastLevel = useWatch({ control, name: "roastLevel" }) as RoastLevel;
  const manualText = useWatch({ control, name: "manualText" });
  const targetRole = useWatch({ control, name: "targetRole" });

  function scrollToLab() {
    document.getElementById("roast-lab")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function validateFile(selected: File) {
    const extension = selected.name.split(".").pop()?.toLowerCase();
    if (!extension || !["pdf", "docx", "txt"].includes(extension)) {
      setError("Format file belum didukung. Gunakan PDF, DOCX, atau TXT.");
      return;
    }
    if (selected.size > 5 * 1024 * 1024) {
      setError("File terlalu besar. Maksimal 5 MB.");
      return;
    }
    setError("");
    setFile(selected);
  }

  function loadDemo() {
    setInputMode("manual");
    setValue("manualText", demoCv);
    setValue("targetRole", "IT Support");
    setValue("experienceLevel", "junior");
    setValue("roastLevel", "honest");
    setFile(null);
    setError("");
    window.setTimeout(scrollToLab, 50);
  }

  async function extractFile(selected: File) {
    const data = new FormData();
    data.append("file", selected);
    const response = await fetch("/api/extract", { method: "POST", body: data });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.message ?? "CV tidak bisa dibaca.");
    return payload.cleanedText as string;
  }

  async function submit(values: FormValues) {
    const validated = formSchema.safeParse(values);
    if (!validated.success) {
      setError(validated.error.issues[0]?.message ?? "Lengkapi form terlebih dahulu.");
      return;
    }
    if (inputMode === "file" && !file) {
      setError("Pilih file CV atau gunakan input manual.");
      return;
    }

    setLoading(true);
    setResult(null);
    setError("");
    window.setTimeout(() => document.getElementById("roast-lab")?.scrollIntoView({ behavior: "smooth" }), 50);

    try {
      const cvText = inputMode === "file" && file ? await extractFile(file) : values.manualText.trim();
      if (cvText.length < 300) throw new Error("Isi CV terlalu pendek. Minimal 300 karakter setelah dibaca.");

      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cvText,
          targetRole: values.targetRole,
          experienceLevel: values.experienceLevel as ExperienceLevel,
          roastLevel: values.roastLevel as RoastLevel,
          language: "id",
        }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message ?? "Analisis gagal.");
      setResult(payload.data);
      window.setTimeout(() => document.getElementById("results-anchor")?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Terjadi kesalahan. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setResult(null);
    setError("");
    scrollToLab();
  }

  return (
    <main>
      <nav className="site-nav">
        <Brand />
        <div className="nav-links">
          <a href="#cara-kerja">Cara kerja</a>
          <a href="#privacy">Privasi</a>
        </div>
        <button type="button" className="nav-cta" onClick={scrollToLab}>Mulai roasting <ArrowRight size={16} /></button>
      </nav>

      <section className="hero">
        <div className="hero-noise" />
        <motion.div className="hero-copy" initial={false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65 }}>
          <div className="eyebrow"><span className="live-dot" /> AI CAREER COACH, TAPI JUJUR</div>
          <h1>CV kamu sopan.<br /><em>Terlalu sopan.</em></h1>
          <p className="hero-lede">Kami memanggang kalimat generik, mencari keyword yang hilang, lalu menyusun ulang CV kamu supaya recruiter berhenti scroll.</p>
          <div className="hero-actions">
            <button type="button" className="primary-button" onClick={scrollToLab}><Flame size={19} fill="currentColor" /> Panggang CV saya <ArrowRight size={18} /></button>
            <button type="button" className="text-button" onClick={loadDemo}>Lihat contoh roast <ChevronRight size={16} /></button>
          </div>
          <div className="trust-row">
            <span><ShieldCheck size={17} /> PII dimasking</span>
            <span><LockKeyhole size={17} /> File tidak disimpan</span>
            <span><Check size={17} /> Actionable fixes</span>
          </div>
        </motion.div>

        <motion.div className="hero-report" initial={false} animate={{ opacity: 1, x: 0, rotate: -1.2 }} transition={{ duration: 0.75, delay: 0.15 }}>
          <div className="report-tape">RECRUITER POV</div>
          <div className="report-head"><span>ROAST REPORT / 001</span><span className="report-status"><span /> ANALYSIS COMPLETE</span></div>
          <div className="report-title"><small>THE VERDICT</small><h2>Pengalaman ada.<br />Impact-nya belum.</h2></div>
          <div className="report-score-row">
            <div><span>ATS SCORE</span><strong>64</strong><small>/100</small></div>
            <div><span>RECRUITER</span><strong>58</strong><small>/100</small></div>
          </div>
          <div className="report-problem"><div className="alert-mark">!</div><div><small>BIGGEST PROBLEM</small><p>Experience masih terdengar seperti daftar tugas harian.</p></div></div>
          <div className="report-fix"><Zap size={18} fill="currentColor" /><p><strong>Quick fix:</strong> Tambahkan konteks, skala, dan impact.</p></div>
          <div className="report-footer"><span>CV ROASTER AI</span><span>HONEST, NOT HEARTLESS.</span></div>
        </motion.div>

        <button type="button" className="scroll-cue" onClick={scrollToLab}><span>SCROLL TO ROAST</span><ArrowDown size={16} /></button>
      </section>

      <section className="how-it-works" id="cara-kerja">
        <div className="section-kicker"><span>01</span> THE PROCESS</div>
        <div className="process-heading"><h2>Tiga langkah.<br /><em>Tanpa basa-basi.</em></h2><p>Dari dokumen mentah menjadi feedback yang bisa langsung kamu pakai sebelum melamar.</p></div>
        <div className="process-grid">
          <article><span className="process-index">01</span><Upload /><h3>Drop CV</h3><p>PDF, DOCX, TXT, atau paste manual. Maksimal 5 MB.</p></article>
          <article><span className="process-index">02</span><ScanLine /><h3>Kami bedah</h3><p>ATS, recruiter impression, relevansi, keyword, dan impact.</p></article>
          <article><span className="process-index">03</span><Sparkles /><h3>Kamu upgrade</h3><p>Dapatkan roast, prioritas fix, summary baru, dan share card.</p></article>
        </div>
      </section>

      <section className="roast-lab" id="roast-lab">
        <div className="lab-intro">
          <div className="section-kicker"><span>02</span> THE ROAST LAB</div>
          <h2>Taruh CV-mu<br />di atas panggangan.</h2>
          <p>Data sensitif dimasking sebelum analisis. Kami mengkritik dokumennya, bukan manusianya.</p>
          <div className="lab-note"><Flame fill="currentColor" /><span><strong>Pro tip</strong> Semakin spesifik target role, semakin relevan hasil bedahnya.</span></div>
        </div>

        <div className="lab-card">
          {loading ? <LoadingRoast /> : (
            <form onSubmit={handleSubmit(submit)}>
              <div className="input-tabs">
                <button type="button" onClick={() => setInputMode("file")} className={inputMode === "file" ? "active" : ""}><Upload size={17} /> Upload file</button>
                <button type="button" onClick={() => setInputMode("manual")} className={inputMode === "manual" ? "active" : ""}><FileText size={17} /> Paste teks</button>
              </div>

              {inputMode === "file" ? (
                <div className={`dropzone ${file ? "has-file" : ""}`} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); const dropped = event.dataTransfer.files[0]; if (dropped) validateFile(dropped); }} onClick={() => !file && fileInputRef.current?.click()}>
                  <input ref={fileInputRef} type="file" accept=".pdf,.docx,.txt" hidden onChange={(event) => { const selected = event.target.files?.[0]; if (selected) validateFile(selected); }} />
                  {file ? (
                    <><div className="file-icon"><FileText /></div><div className="file-meta"><strong>{file.name}</strong><span>{(file.size / 1024).toFixed(0)} KB · Siap dipanggang</span></div><button type="button" className="remove-file" onClick={(event) => { event.stopPropagation(); setFile(null); }}><X size={18} /></button></>
                  ) : (
                    <><div className="upload-icon"><Upload /></div><strong>Drop CV di sini</strong><p>atau klik untuk memilih file</p><span>PDF, DOCX, TXT · MAKS. 5 MB</span></>
                  )}
                </div>
              ) : (
                <div className="manual-field">
                  <textarea {...register("manualText")} placeholder="Paste isi CV kamu di sini. Boleh hapus data pribadi terlebih dahulu..." />
                  <span className={manualText.length > 20_000 ? "over" : ""}>{manualText.length.toLocaleString("id-ID")} / 20.000 karakter</span>
                </div>
              )}

              <button type="button" className="demo-fill" onClick={loadDemo}><Sparkles size={15} /> Isi CV contoh untuk mencoba</button>
              <div className="form-divider" />

              <label className="form-field">
                <span className="field-label"><Target size={15} /> Target role <b>WAJIB</b></span>
                <input {...register("targetRole")} placeholder="Contoh: Backend Developer" />
                {errors.targetRole && <small className="field-error">{errors.targetRole.message}</small>}
              </label>
              <div className="suggestion-row"><span>Cepat pilih:</span>{roleSuggestions.map((role) => <button type="button" key={role} className={targetRole === role ? "active" : ""} onClick={() => setValue("targetRole", role)}>{role}</button>)}</div>

              <div className="two-fields">
                <label className="form-field"><span className="field-label">Experience level</span><select {...register("experienceLevel")}><option value="fresh-graduate">Fresh Graduate</option><option value="junior">Junior</option><option value="mid">Mid Level</option><option value="senior">Senior</option></select></label>
                <div className="form-field"><span className="field-label">Bahasa hasil</span><div className="static-select"><span>ID</span> Bahasa Indonesia</div></div>
              </div>

              <div className="roast-field">
                <span className="field-label"><Flame size={15} /> Level kepedasan</span>
                <div className="roast-options">
                  {([
                    { value: "soft", title: "Soft roast", desc: "Ramah dan ringan", heat: 1 },
                    { value: "honest", title: "Honest roast", desc: "Jujur dan tajam", heat: 2 },
                    { value: "brutal", title: "Brutal, helpful", desc: "Pedas tapi berguna", heat: 3 },
                  ] as const).map((option) => (
                    <label className={roastLevel === option.value ? "active" : ""} key={option.value}>
                      <input type="radio" value={option.value} {...register("roastLevel")} />
                      <span className="heat-level">{Array.from({ length: option.heat }).map((_, index) => <Flame size={14} fill="currentColor" key={index} />)}</span>
                      <strong>{option.title}</strong><small>{option.desc}</small>
                    </label>
                  ))}
                </div>
              </div>

              {error && <div className="form-error"><span>!</span>{error}</div>}
              <button type="submit" className="submit-roast" disabled={loading}><span><Flame size={20} fill="currentColor" /> Roast my CV</span><ArrowRight size={19} /></button>
              <div className="submit-note"><ShieldCheck size={15} /> Dengan melanjutkan, data sensitif pada CV akan otomatis dimasking.</div>
            </form>
          )}
        </div>
      </section>

      <div id="results-anchor">{result && <ResultsDashboard result={result} onReset={reset} />}</div>

      <section className="privacy-section" id="privacy">
        <div className="privacy-icon"><LockKeyhole /></div>
        <div><div className="section-kicker"><span>03</span> PRIVACY, NOT PROMISES</div><h2>CV-mu lewat.<br />Tidak menetap.</h2></div>
        <div className="privacy-points"><p><Check /> File diproses sementara dan tidak disimpan permanen.</p><p><Check /> Email, telepon, alamat, dan tautan personal dimasking.</p><p><Check /> Share card tidak pernah memuat isi CV lengkap.</p></div>
      </section>

      <footer><Brand compact /><p>Roasting CV, bukan harga diri.</p><span>Built for better applications.</span></footer>
    </main>
  );
}
