# CodePath — Semester-1 Coding Mastery Platform (Batch `1T26B1`)

A full-stack, mobile-responsive Next.js + Supabase + Gemini AI web application covering all **1,124 curriculum sub-topics** across:
- **`101FPJ`** — Java with OOPs (327 sub-topics, L1–L86)
- **`102FOP`** — Python for Data Science (84 sub-topics, L1–L84)
- **`103PSP`** — Problem Solving in Python (117 sub-topics, L1–L42)
- **`106FRD`** — Frontend Developer: HTML, CSS, JS (596 sub-topics, L1–L91)

## 1. Import Curriculum CSVs

The 4 raw CSV files live in `curriculum_raw/` (preserving exact filenames, including trailing spaces before `.csv` and the double-space `Batch  Code` header in `102FOP`). To regenerate `src/data/curriculum.json`:

```bash
npm run import:curriculum
```

## 2. Configure Supabase Database & RLS

1. Create a new project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New Query**, paste the full contents of [`supabase/schema.sql`](supabase/schema.sql), and click **Run**.
3. This creates `profiles`, `topic_progress`, `lesson_cache`, `question_bank`, `question_attempts`, and `mistake_notebook` with Row Level Security (RLS) enabled.

## 3. Enable Google OAuth in Supabase

1. In Supabase Dashboard, go to **Authentication → Providers → Google** and toggle it **Enabled**.
2. Paste your Google Cloud OAuth **Client ID** and **Client Secret**.
3. Under **Authentication → URL Configuration**, add these Redirect URLs:
   - Local: `http://localhost:3000/auth/callback`
   - Production: `https://your-domain.vercel.app/auth/callback`

## 4. Launch the App

Copy `.env.local.example` to `.env.local` and fill in your keys:

```bash
cp .env.local.example .env.local
npm install
npm run dev
```

> **Graceful Demo / Fallback Mode:** If `NEXT_PUBLIC_SUPABASE_*` or `GEMINI_API_KEY` are left blank, CodePath runs smoothly in local Demo Mode using `localStorage` and built-in fallback lessons/questions. Only 1 flagship topic per subject (4 total) is statically seeded; all remaining topics are generated on demand via `/api/ai/lesson` and cached in Supabase's shared `lesson_cache`.
