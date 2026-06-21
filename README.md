# CV Roaster AI

Web app untuk membedah CV dengan feedback yang lucu, tajam, dan tetap actionable. Dibangun dengan Next.js, TypeScript, Gemini, React Hook Form, Zod, Framer Motion, dan html2canvas.

Flow pengguna sengaja dibuat singkat: upload atau paste CV, pilih level kepedasan, lalu AI menginferensikan role dan experience level langsung dari bukti di CV sebelum melakukan scoring dan roasting.

## Menjalankan lokal

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

Buka `http://localhost:3000`.

Tanpa API key, aplikasi otomatis berjalan dalam demo mode sehingga flow lengkap tetap dapat dicoba. Untuk analisis Gemini, isi satu atau beberapa key di `.env.local`:

```env
GEMINI_API_KEY_1=your_key
GEMINI_API_KEY_2=optional_fallback_key
GEMINI_MODEL=gemini-2.5-flash
```

## Fitur MVP

- Upload dan parsing PDF, DOCX, TXT, plus input manual
- Auto-detect role dan experience level dari isi CV
- Validasi ukuran dan panjang CV
- Masking email, nomor telepon, alamat, NIK, dan personal URL
- Gemini JSON analysis dengan schema validation
- Multi-key fallback, cooldown, limited retry, in-memory cache, dan rate limit
- ATS score, recruiter score, fatal issues, strengths, weak sentence rewrites, keyword, summary, dan fix priority
- Share card PNG untuk feed, story, dan LinkedIn
- Responsive dark-fire interface

File CV hanya diproses dalam memory request dan tidak ditulis ke disk atau database.
