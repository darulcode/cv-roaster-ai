"use client";

import { useEffect, useState } from "react";
import { Flame, ScanLine } from "lucide-react";

const phrases = [
  "Recruiter sedang menghela napas...",
  "Membaca role dan level pengalamanmu...",
  "ATS sedang mencari keyword yang hilang...",
  "Mendeteksi kalimat yang cuma terlihat sibuk...",
  "Mencari achievement yang belum kelihatan...",
  "Menyiapkan feedback yang pedas tapi berguna...",
];

export function LoadingRoast() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % phrases.length), 1400);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="loading-stage" aria-live="polite">
      <div className="loading-visual">
        <div className="heat-ring heat-ring-one" />
        <div className="heat-ring heat-ring-two" />
        <div className="loading-flame"><Flame fill="currentColor" /></div>
        <div className="scanner-line" />
      </div>
      <div className="eyebrow"><ScanLine size={14} /> SCANNING DOCUMENT</div>
      <h2>CV sedang dipanggang.</h2>
      <p key={phrases[index]} className="loading-phrase">{phrases[index]}</p>
      <div className="loading-progress"><span /></div>
      <div className="skeleton-row">
        <div className="skeleton-card" />
        <div className="skeleton-card" />
        <div className="skeleton-card" />
      </div>
    </section>
  );
}
