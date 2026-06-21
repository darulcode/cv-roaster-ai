"use client";

import { useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Download,
  Flame,
  Gauge,
  Hash,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import type { AnalysisResult } from "@/types/analysis";
import { Brand } from "@/components/brand";

function scoreLabel(score: number) {
  if (score >= 90) return "Sangat kuat";
  if (score >= 75) return "Bagus";
  if (score >= 60) return "Cukup";
  if (score >= 40) return "Perlu dibenahi";
  return "Lemah";
}

function ScoreRing({ score, label, color }: { score: number; label: string; color: string }) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="score-card">
      <div className="score-copy">
        <span>{label}</span>
        <strong>{scoreLabel(score)}</strong>
        <small>Simulasi kecocokan 0-100</small>
      </div>
      <div className="score-ring" style={{ "--ring-color": color } as React.CSSProperties}>
        <svg viewBox="0 0 120 120" aria-label={`${score} dari 100`}>
          <circle className="score-track" cx="60" cy="60" r={radius} />
          <circle className="score-value" cx="60" cy="60" r={radius} style={{ strokeDasharray: circumference, strokeDashoffset: offset }} />
        </svg>
        <div><strong>{score}</strong><span>/100</span></div>
      </div>
    </div>
  );
}

function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <button type="button" className="copy-button" onClick={copy}>
      {copied ? <Check size={15} /> : <Copy size={15} />}
      {copied ? "Tersalin" : label}
    </button>
  );
}

type CardFormat = "square" | "story" | "linkedin";

function ShareCardSection({ result }: { result: AnalysisResult }) {
  const [format, setFormat] = useState<CardFormat>("square");
  const [downloading, setDownloading] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  async function downloadCard() {
    if (!cardRef.current) return;
    setDownloading(true);
    try {
      const html2canvas = (await import("html2canvas")).default;
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: "#110f0e",
        scale: 2,
        useCORS: true,
      });
      const link = document.createElement("a");
      link.download = `cv-roasted-${format}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } finally {
      setDownloading(false);
    }
  }

  return (
    <section className="result-section share-section">
      <div className="section-heading">
        <div><span className="section-number">07</span><h3>Jadikan bahan pamer</h3></div>
        <p>Yang dibagikan cuma insight. CV dan data pribadi tetap di dapur.</p>
      </div>
      <div className="share-layout">
        <div className="share-controls">
          <span className="field-label">Pilih format</span>
          <div className="format-tabs">
            {(["square", "story", "linkedin"] as CardFormat[]).map((item) => (
              <button type="button" className={format === item ? "active" : ""} onClick={() => setFormat(item)} key={item}>
                {item === "square" ? "1:1 Feed" : item === "story" ? "9:16 Story" : "4:5 LinkedIn"}
              </button>
            ))}
          </div>
          <div className="privacy-mini"><ShieldCheck size={18} /><span><strong>Privacy checked</strong> Tidak ada email, nomor HP, atau isi CV lengkap.</span></div>
          <button type="button" className="primary-button download-button" onClick={downloadCard} disabled={downloading}>
            <Download size={18} /> {downloading ? "Menyiapkan PNG..." : "Download PNG"}
          </button>
        </div>
        <div className={`share-preview-wrap ${format}`}>
          <div className={`share-card ${format}`} ref={cardRef}>
            <div className="share-card-top"><Brand compact /><span>ROAST REPORT #001</span></div>
            <div className="share-card-flame"><Flame fill="currentColor" /></div>
            <div className="share-card-kicker">CV ROASTED</div>
            <h4>{result.share_card.headline}</h4>
            <div className="share-scores">
              <div><span>ATS SCORE</span><strong>{result.ats_score}</strong><small>/100</small></div>
              <div><span>RECRUITER</span><strong>{result.recruiter_score}</strong><small>/100</small></div>
            </div>
            <div className="share-insight"><span>BIGGEST PROBLEM</span><p>{result.share_card.biggest_problem}</p></div>
            <div className="share-fix"><Zap size={17} fill="currentColor" /><p>{result.share_card.quick_fix}</p></div>
            <div className="share-card-footer">cvroaster.ai <span>Upload. Roasted. Upgraded.</span></div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ResultsDashboard({ result, onReset }: { result: AnalysisResult; onReset: () => void }) {
  return (
    <section className="results" id="results">
      <div className="results-topline">
        <div className="eyebrow"><Flame size={14} fill="currentColor" /> ROASTING COMPLETE</div>
        <span className="result-source">{result.meta?.source === "gemini" ? "Gemini analysis" : result.meta?.source === "cache" ? "Cached analysis" : "Demo analysis"}</span>
      </div>

      <div className="profile-strip">
        <div className="profile-intro"><Sparkles size={19} /><span><small>AI READS YOU AS</small><strong>Profil diinferensikan dari CV</strong></span></div>
        <div className="profile-value"><small>ROLE TERKUAT</small><strong>{result.inferred_profile.role}</strong></div>
        <div className="profile-value"><small>EXPERIENCE LEVEL</small><strong>{result.inferred_profile.experience_level}</strong></div>
        <div className="profile-confidence"><span>{result.inferred_profile.confidence}% confidence</span><p>{result.inferred_profile.rationale}</p></div>
      </div>

      <div className="verdict-hero">
        <div className="verdict-index">01</div>
        <div>
          <span className="verdict-label">THE VERDICT</span>
          <h2>{result.roast_title}</h2>
          <p>{result.roast_summary}</p>
        </div>
        <div className="verdict-stamp"><Flame fill="currentColor" /><span>ROASTED<br />WITH CARE</span></div>
      </div>

      <div className="scores-grid">
        <ScoreRing score={result.ats_score} label="ATS match score" color="#ff6b2c" />
        <ScoreRing score={result.recruiter_score} label="Recruiter impression" color="#f3c969" />
      </div>

      <section className="result-section split-section">
        <div className="result-panel danger-panel">
          <div className="panel-title"><AlertTriangle size={19} /><span><small>02</small> Fatal issues</span></div>
          <ul className="issue-list">
            {result.fatal_issues.map((issue, index) => <li key={issue}><span>0{index + 1}</span><p>{issue}</p></li>)}
          </ul>
        </div>
        <div className="result-panel strength-panel">
          <div className="panel-title"><CheckCircle2 size={19} /><span><small>03</small> Yang sudah bekerja</span></div>
          <ul className="strength-list">
            {result.cv_strengths.map((strength) => <li key={strength}><Check size={16} /><p>{strength}</p></li>)}
          </ul>
        </div>
      </section>

      <section className="result-section">
        <div className="section-heading">
          <div><span className="section-number">04</span><h3>Kalimat lemah, dibikin tajam.</h3></div>
          <p>Versi perbaikan menjaga fakta asli. Tambahkan angka hanya jika memang ada.</p>
        </div>
        <div className="sentence-list">
          {result.weak_sentences.map((sentence, index) => (
            <article className="sentence-card" key={`${sentence.original}-${index}`}>
              <div className="sentence-head"><span>LINE {String(index + 1).padStart(2, "0")}</span><span className="problem-tag">{sentence.problem}</span></div>
              <div className="before-after">
                <div className="sentence-before"><small>SEBELUM</small><p>{sentence.original}</p></div>
                <div className="sentence-arrow">→</div>
                <div className="sentence-after"><small>SETELAH</small><p>{sentence.improved}</p><CopyButton text={sentence.improved} label="Copy improvement" /></div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="result-section keyword-summary-grid">
        <div className="keyword-panel">
          <div className="panel-title"><Hash size={19} /><span><small>05</small> Keyword yang hilang</span></div>
          <div className="keyword-cloud">{result.missing_keywords.map((keyword) => <span key={keyword}>{keyword}</span>)}</div>
          <p className="fine-print">Gunakan hanya jika sesuai dengan pengalaman nyata. Keyword stuffing juga bisa tercium recruiter.</p>
        </div>
        <div className="summary-panel">
          <div className="panel-title"><Sparkles size={19} /><span><small>06</small> Summary baru</span></div>
          <blockquote>{result.recommended_summary}</blockquote>
          <CopyButton text={result.recommended_summary} label="Copy summary" />
        </div>
      </section>

      <section className="action-plan">
        <div className="action-plan-intro"><Target size={23} /><span>PRIORITAS PERBAIKAN</span><h3>Bereskan yang paling berdampak dulu.</h3></div>
        <ol>{result.fix_priority.map((priority, index) => <li key={priority}><span>{String(index + 1).padStart(2, "0")}</span><p>{priority}</p></li>)}</ol>
      </section>

      <div className="final-verdict">
        <Gauge size={24} />
        <div><span>FINAL VERDICT</span><p>{result.final_verdict}</p><small>{result.role_fit_analysis}</small></div>
      </div>

      <ShareCardSection result={result} />

      <div className="reset-row">
        <button type="button" className="secondary-button" onClick={onReset}><RefreshCw size={17} /> Roast CV lain</button>
        <div><ClipboardCheck size={17} /> Hasil tidak disimpan permanen</div>
      </div>
    </section>
  );
}
