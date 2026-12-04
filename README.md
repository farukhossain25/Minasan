# Minasan — Japanese Learning | মিনাসান — জাপানি শেখো সহজে

Bangla-first Japanese learning app for JLPT **N5 and N4** — Minna no Nihongo Lessons **1–25** for each level.

জাপানি শেখার অ্যাপ — N5 ও N4, প্রতিটিতে লেসন ১–২৫।

## What is inside / ভেতরে যা আছে

- **50 lessons** — N5 Lesson 1–25 and N4 Lesson 1–25, each separate
- **Vocabulary A–Z** — 300+ words sorted by romaji (A–Z), with Bangla + English meanings
- **Tap a word to hear it** — Japanese pronunciation via the browser's speech synthesis (no audio files)
- **Easy grammar** — explained simply in Bangla, with tappable examples
- **Auto Reading** — turn it on and lessons / textbook sentences are read aloud automatically
- **Quiz after every lesson** — with instant score and Bangla explanations
- **Progress saving** — quiz answers/scores, visited lessons, last lesson, level and textbook lesson are saved in the browser with localStorage (`minasan_progress_v1`) and survive a reload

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
