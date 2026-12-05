# Minasan みなさん — জাপানি শেখো সহজে

Bangla-first Japanese learning app built around **Minna no Nihongo (みんなの日本語) 初級 Ⅰ & Ⅱ** — JLPT **N5 and N4**, Lessons **1–50**.

জাপানি শেখার neumorphic অ্যাপ — Minna no Nihongo বইয়ের প্রতিটি লেসনের **সম্পূর্ণ শব্দভাণ্ডার** (২,৬৯২টি শব্দ), Romaji, বাংলা অর্থ, 文型・例文・会話, অটো-রিডিং, কানা চার্ট, ফ্ল্যাশকার্ড ও কুইজসহ।

## Design / ডিজাইন

- **Neumorphism** — raised ও inset shadow, ২৮px rounded card
- **Light + Dark theme** — toggle from the header
- **Colors** — background `#e3e8ef`, accent red `#ea5350`, success teal `#2fb5a3`
- **Fonts** — Bangladeshi / Hind Siliguri (Bangla), Noto Sans JP (Japanese)
- **Four interface languages** — বাংলা, English, 日本語 and 中文 with a persistent header switcher and translated navigation, controls, profile, onboarding and admin content
- **Mobile first** — responsive left category drawer, no horizontal overflow

## Features / ফিচার

- **Step-by-step level path** — Home → N5/N4 → level vocabulary → textbook → Hiragana/Katakana → Kanji → lesson quiz → random quiz → mock test
- **Minna no Nihongo full vocabulary** — Lessons 1–50 (N5: 1–25, N4: 26–50), 2,692 words with kanji/kana, Romaji and Bangla meaning
- **Level vocabulary** — N5/N4 word meanings, lesson filters, search, favorites and tap-to-hear
- **Guided kana writing** — stroke-by-stroke order player for Hiragana/Katakana plus an in-app finger/mouse writing canvas with guide toggle, undo and clear
- **120 N5 kanji + popup learning** — tap any N5/N4 kanji for a focused popup with readings, memory hook, stroke-order animation, writing canvas and example words; mark it learned and jump straight to the next kanji
- **Lesson-wise + random quizzes** — each lesson's saved quiz and freshly generated random question sets on every attempt
- **Hard timed mock test** — 30 mixed kana, kanji, vocabulary and grammar questions, 30-minute countdown, automatic submission, 70% pass mark and answer review
- **Dedicated lesson pages** — 単語 Vocabulary, 文型・例文 Patterns & Examples, 会話 Dialogue, 文法 Grammar, 練習 Quiz
- **Minna-style textbook** — 単語 / 文型 / 例文 / 会話 / 文法 / 練習 sections, book header and page numbers
- **Direct-meaning auto-reading** — Japanese word followed by only its Bangla meaning, e.g. **“watashi … ami”**; the spoken connector `mane` is never inserted
- **Auto-reading player** — play/pause, previous/next, speed control, live highlighting, auto-scroll and tab switching
- **Kana chart** — Hiragana + Katakana with tap-to-listen
- **Flashcards** — flip, shuffle, known/again tracking
- **Favorites** — star any word and filter to favorites
- **Daily streak & progress** — quiz answers, visited lessons, textbook position, favorites and settings
- **Local-first storage** — `localStorage` key `minasan_progress_v1`
- **Conversation-book auto-read** — all 25 Minna no Nihongo conversations per level, with auto-next through the book, whole-book playback, highlighting and optional Bangla audio
- **Optional Supabase auth** — Google sign-up/login or email magic link plus cloud progress sync; reading and learning work without any account
- **Learner profile** — professional header avatar menu, editable display name, JPG/PNG/WebP profile-photo upload with resizing/removal, local persistence and optional Supabase Storage/profile sync; learners can also change their destination prefecture and language from `/profile`
- **Reliable learner audio** — female voices are preferred, with installed male/unknown voices and the browser default available as fallbacks so playback is never blocked by voice gender; first-tap mobile audio unlock no longer interrupts narration, with resilient Japanese/Bangla TTS fallbacks and one meaning spoken for equivalent alternatives
- **Distinctive minimal Home** — premium Japanese-inspired hero, focused N5/N4 study cards and a structured professional footer with study, practice and developer links
- **Fast initial load and scrolling** — non-blocking fonts, lighter paint effects, route prefetch-on-intent, instantaneous route scrolling, and progressive 120-card vocabulary batches keep the full 2,692-word dataset searchable without mounting every card at once; route and Supabase chunks stay lazy-loaded
- **SEO basics** — per-route title/description/canonical tags, Open Graph, JSON-LD, robots.txt, sitemap.xml and a crawlable no-script summary
- **Offline PWA** — installable manifest, production service worker with a generated precache manifest, offline fallback, online/offline status and app-install prompt; the complete app shell and bundled lessons remain available without a connection
- **Destination onboarding and video gate** — first-time learners pick a Japanese destination, watch the admin-configured video and enter the main app only after completion; no-video fallback remains available for unconfigured destinations
- **Animated 3D destinations** — progressive Three.js/WebGL scenes with Tokyo/Kyoto landmarks, Mount Fuji, torii, pagoda, sakura petals, moving water/clouds, dynamic lighting, shadows and pointer parallax; an inline animated scene is the instant/reduced-power fallback
- **Comprehensive administration** — `/foisal420` is the only admin URL. Manage site settings, mock-test timing/difficulty, destinations and videos, lessons/words/grammar/dialogues/quizzes, kanji, custom questions, and public content visibility with add/edit/remove controls plus JSON backup/restore

## Tech stack

- **React 18 + Vite + Three.js (progressive WebGL)**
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
2. Run `supabase/schema.sql` in **SQL Editor** (creates `progress`, admin `content_documents`, the `videos` and `avatars` buckets and RLS policies).
3. Copy `.env.example` to `.env` and fill:
   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_ANON_KEY
   ```
4. The same SQL creates `content_documents` for admin-managed lessons, kanji, destinations, settings and hidden-content lists. Video files can be hosted as direct URLs or uploaded to a public Supabase Storage bucket named `videos`. Profile photos use the `avatars` bucket; each signed-in learner can write only inside their own user-id folder.
5. In **Authentication → URL Configuration**, set your Site URL and add these Redirect URLs (adjust the domain):
   ```text
   http://localhost:5173/auth
   https://YOUR_VERCEL_DOMAIN/auth
   ```
6. For **Google sign-up/login**, open **Authentication → Providers → Google**, enable it, and enter your Google Cloud OAuth Client ID + Client Secret. In Google Cloud, add the provider callback shown by Supabase, normally `https://YOUR_PROJECT.supabase.co/auth/v1/callback`, as an authorized redirect URI. The app sends users back to `/auth` after Google login.
7. Restart `npm run dev`. Google external configuration is done in Supabase/Google Cloud; the app code is already wired.
8. **Enable cloud admin writes.** The hidden `/foisal420` route is not a database credential. Open `/auth`, sign in with the email you want to use as administrator, then run this once in the Supabase SQL Editor (replace the email):
   ```sql
   update auth.users
     set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
     where email = 'admin@example.com';
   ```
   Sign out and sign in again so the JWT receives `app_metadata.role = admin`, then reopen `/foisal420`. Without this step, saving shows `permission denied for table content_documents` and video upload shows `new row violates row-level security policy`.

No account is required: all reading, listening, writing practice and quizzes stay available in local mode.

## SEO domain

The generated `public/robots.txt` and `public/sitemap.xml` use `https://minasan.vercel.app`. If production uses another domain, replace that origin in both files before deploying, then submit `/sitemap.xml` in Google Search Console. The app also updates canonical and Open Graph URLs at runtime from the actual browser origin.

## Deploy on Vercel

1. Push this repo to GitHub.
2. In Vercel: **Add New → Project → Import** this repository.
3. Framework preset: **Vite** (also set in `vercel.json`).
4. Add the two Supabase environment variables if using cloud sync/Google auth.
5. Deploy. SPA rewrites are already configured in `vercel.json`.
6. After the first Vercel deploy, add `https://YOUR_VERCEL_DOMAIN/auth` to Supabase Auth redirect URLs and to the Google OAuth redirect configuration through Supabase.

For Netlify, add `https://YOUR_NETLIFY_DOMAIN/auth` in the same Supabase Auth redirect list.

## Files

- `src/` — React app, pages, contexts, components
- `src/data/lessons.js` — all N5/N4 lesson data
- `src/data/kana.js` — Hiragana/Katakana charts
- `src/data/kanaStrokes.js` / `kanjiStrokes.js` — KanjiVG stroke data (CC BY-SA 3.0)
- `src/data/kanji.js` — 120 Minna no Nihongo N5 kanji and N4 readings/meanings
- `src/data/kanjiExamples.js` — curated examples for numbers and other kana-written N5 words
- `src/lib/quiz.js` — random quiz and mock-test generator
- `src/lib/conversation.js` — conversation-practice auto-read queue
- `src/pages/ConversationBook.jsx` — Minna no Nihongo conversation-practice listening book
- `src/lib/supabase.js` — lazy Supabase loader and safe configuration check
- `supabase/schema.sql` — database schema + RLS
- `vercel.json` — Vercel build and SPA rewrite config
- `.env.example` — environment variable template

## White screen / blank page fix

- The app now has a **loading screen**, a React **error boundary**, and a **safe Supabase initializer**. A missing or malformed `VITE_SUPABASE_URL` no longer crashes the app; it falls back to local mode.
- Vercel: framework **Vite**, build command `npm run build`, output directory `dist` (already set in `vercel.json`).
- Netlify is also supported (`netlify.toml` builds with Vite and publishes `dist`).
- If a deploy still shows an old white page, open **Deployments → Redeploy** and clear the browser cache. Check that the latest commit is the one being deployed.
- Supabase values must be the full URL, e.g. `https://abcdefgh.supabase.co` (not just the project ref), and the anon key.

## Developer

Developed by [Md.Foisal Iqbal](https://www.facebook.com/foysal.iqbal.359) — Facebook.
