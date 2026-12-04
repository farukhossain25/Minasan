# Minasan みなさん — Japanese Learning | জাপানি শেখো সহজে

Bangla-first Japanese learning app built around **Minna no Nihongo (みんなの日本語) 初級 Ⅰ & Ⅱ** — JLPT **N5 and N4**, Lessons **1–50**.

জাপানি শেখার প্রফেশনাল অ্যাপ — Minna no Nihongo বইয়ের প্রতিটি লেসনের **সম্পূর্ণ শব্দভাণ্ডার** (২,৬৯২টি শব্দ) বাংলা ও English অর্থে, একদম বইয়ের মতো Textbook পাতা, Auto-Reading player, Kana chart, Flashcards ও কুইজসহ।

## What is inside / ভেতরে যা আছে

- **Minna no Nihongo full vocabulary** — Lessons 1–50 (N5: 1–25, N4: 26–50), every word of every lesson (2,692 words) with kanji/kana, romaji, English and Bangla meaning
- **Everything in Romaji** — Romaji is the default reading mode on every page; a one-tap **Aa Romaji / あ 日本語** switch shows the original kana/kanji
- **Dedicated lesson pages** — tapping a lesson opens its own professional page: 単語 Vocabulary, 文型・例文 Patterns & Examples, 会話 Dialogue, 文法 Grammar, 練習 Quiz
- **会話 for every lesson** — a Minna no Nihongo-style A/B conversation (4 lines) per lesson with Romaji and Bangla translation
- **Meaning reading** — auto-reading speaks the Japanese word, then **“mane”** and the Bangla meaning (e.g. **“watashi mane ami”**) for every word
- **Textbook like the real book** — Minna no Nihongo style pages with 単語 / 文型 / 例文 / 会話 / 文法 / 練習 sections, book header and page numbers; auto-reading follows the page in the correct order
- **Mobile-first** — no horizontal overflow, wrapping Romaji/Bangla text, sticky lesson tabs that track the header height, and a bottom navigation bar
- **Auto-Reading player** — floating player with play/pause, previous/next sentence, speed control (0.7x–1.15x), live sentence highlighting and auto-scroll
- **Kana chart** — Hiragana + Katakana (71 each) with tap-to-listen
- **Flashcards** — flip cards, shuffle, known/again tracking (saved)
- **Favorites** — star any word and filter to favorites
- **Daily streak** — keep learning every day
- **Tap any word to hear it** — Japanese and Bangla speech via device speech synthesis, with streamed TTS fallback (no audio files needed)
- **Quiz after every lesson** — instant score and Bangla explanations
- **Progress saving** — quiz answers/scores, visited lessons, last lesson, level, textbook lesson, favorites, flashcards, streak and settings are saved in localStorage (`minasan_progress_v1`) and survive reloads

## How to run / চালানোর নিয়ম

This is a **static site — no build step, no database, no Supabase needed**.

এটা একটা স্ট্যাটিক সাইট — কোনো build, database বা Supabase লাগবে না।

- Just open `index.html` in a browser, or
- Deploy on Netlify (see below).

## Deploy on Netlify / Netlify-তে Deploy

1. Netlify-তে যান → **Add new site → Import an existing project**
2. **GitHub** বেছে নিন → এই repo টি বেছে নিন: `farukhossain25/Minasan`
3. Branch: `main`
4. Build command: **খালি রাখুন** (কিছু দেবেন না)
5. Publish directory: `.` (ডট)
6. **Deploy site** চাপুন — `netlify.toml` ফাইলটি এই সেটিংস আগেই ঠিক করে দিয়েছে।

## Files

- `index.html` — the whole app (single self-contained page)
- `netlify.toml` — Netlify settings (publish = ".", no build command)
- `README.md` — this file
