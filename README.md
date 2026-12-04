# Minasan みなさん — জাপানি শেখো সহজে

Bangla-first Japanese learning app built around **Minna no Nihongo (みんなの日本語) 初級 Ⅰ & Ⅱ** — JLPT **N5 and N4**, Lessons **1–50**.

জাপানি শেখারneumorphic অ্যাপ — Minna no Nihongo বইয়ের প্রতিটি লেসনের **সম্পূর্ণ শব্দভাণ্ডার** (২,৬৯২টি শব্দ), Romaji, বাংলা অর্থ, 文型・例文・会話, অটো-রিডিং, কানা চার্ট, ফ্ল্যাশকার্ড ও কুইজসহ।

## Design / ডিজাইন

- **Neumorphism** — raised ও inset shadow, ২৮px rounded card
- **Light + Dark theme** — toggle from the header
- **Colors** — background `#e3e8ef`, accent red `#ea5350`, success teal `#2fb5a3`
- **Fonts** — Bangladeshi / Hind Siliguri (Bangla), Noto Sans JP (Japanese)
- **UI language** — বাংলা + 日本語 (Hiragana / Katakana); Romaji stays as a learning aid
- **Mobile first** — responsive layout, bottom navigation, no horizontal overflow

## Features / ফিচার

- **Step-by-step level path** — Home → N5/N4 → level vocabulary → textbook → Hiragana/Katakana → Kanji → lesson quiz → random quiz → mock test
- **Minna no Nihongo full vocabulary** — Lessons 1–50 (N5: 1–25, N4: 26–50), 2,692 words with kanji/kana, Romaji and Bangla meaning
- **Level vocabulary** — N5/N4 word meanings, lesson filters, search, favorites and tap-to-hear
- **Guided kana writing** — stroke-by-stroke order player for Hiragana/Katakana plus an in-app finger/mouse writing canvas with guide toggle, undo and clear
- **Kanji practice** — N5/N4 kanji meanings, on/kun readings, stroke order, example words and hand-writing practice
- **Lesson-wise + random quizzes** — each lesson's saved quiz and freshly generated random question sets on every attempt
- **Mock test** — 25 mixed kana, kanji, vocabulary and grammar questions with score and answer review
- **Dedicated lesson pages** — 単語 Vocabulary, 文型・例文 Patterns & Examples, 会話 Dialogue, 文法 Grammar, 練習 Quiz
- **Minna-style textbook** — 単語 / 文型 / 例文 / 会話 / 文法 / 練習 sections, book header and page numbers
- **Mane-meaning auto-reading** — Japanese word → `mane` → Bangla meaning, e.g. **“watashi mane ami”**, for every word
- **Auto-reading player** — play/pause, previous/next, speed control, live highlighting, auto-scroll and tab switching
- **Kana chart** — Hiragana + Katakana with tap-to-listen
- **Flashcards** — flip, shuffle, known/again tracking
- **Favorites** — star any word and filter to favorites
- **Daily streak & progress** — quiz answers, visited lessons, textbook position, favorites and settings
- **Local-first storage** — `localStorage` key `minasan_progress_v1`
- **Supabase auth + database** — optional email magic-link login and cloud progress sync
- **Tap to hear** — Japanese and Bangla speech via device speech synthesis with streamed TTS fallback

## Tech stack

- **React 18 + Vite**
- **Tailwind CSS**
- **React Router**
- **Supabase** (Auth + Postgres)
- **Vercel** deployment

## Run locally / লোকালে চালাও

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

Build for production:

```bash
npm run build
npm run preview
```

## Supabase setup (optional)

The app works without Supabase (local-only mode). To enable auth + cloud sync:

1. Create a project at [supabase.com](https://supabase.com).
2. Run `supabase/schema.sql` in **SQL Editor** (creates `progress` table + RLS policies).
3. Copy `.env.example` to `.env` and fill:
   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_ANON_KEY
   ```
4. In **Authentication → URL Configuration**, add your local and Vercel URLs as redirect URLs.
5. Restart `npm run dev`.

## Deploy on Vercel

1. Push this repo to GitHub.
2. In Vercel: **Add New → Project → Import** this repository.
3. Framework preset: **Vite** (also set in `vercel.json`).
4. Add the two Supabase environment variables if using cloud sync.
5. Deploy. SPA rewrites are already configured in `vercel.json`.

## Files

- `src/` — React app, pages, contexts, components
- `src/data/lessons.js` — all N5/N4 lesson data
- `src/data/kana.js` — Hiragana/Katakana charts
- `src/data/kanaStrokes.js` / `kanjiStrokes.js` — KanjiVG stroke data (CC BY-SA 3.0)
- `src/data/kanji.js` — N5/N4 kanji readings and meanings
- `src/lib/quiz.js` — random quiz and mock-test generator
- `src/lib/conversation.js` — conversation-practice auto-read queue
- `src/pages/ConversationBook.jsx` — Minna no Nihongo conversation-practice listening book
- `src/lib/supabase.js` — Supabase client
- `supabase/schema.sql` — database schema + RLS
- `vercel.json` — Vercel build and SPA rewrite config
- `.env.example` — environment variable template

## White screen / blank page fix

- The app now has a **loading screen**, a React **error boundary**, and a **safe Supabase initializer**. A missing or malformed `VITE_SUPABASE_URL` no longer crashes the app; it falls back to local mode.
- Vercel: framework **Vite**, build command `npm run build`, output directory `dist` (already set in `vercel.json`).
- Netlify is also supported (`netlify.toml` builds with Vite and publishes `dist`).
- If a deploy still shows an old white page, open **Deployments → Redeploy** and clear the browser cache. Check that the latest commit is the one being deployed.
- Supabase values must be the full URL, e.g. `https://abcdefgh.supabase.co` (not just the project ref), and the anon key.
