import { meaningForSpeech } from './speechText';

export const STORE_KEY = 'minasan_progress_v1';

export function defaultProgress() {
  return {
    v: 2,
    level: 'N5',
    script: 'romaji',
    theme: 'light',
    quiz: { N5: {}, N4: {} },
    picks: { N5: {}, N4: {} },
    visited: { N5: {}, N4: {} },
    book: { N5: 1, N4: 1 },
    last: { N5: null, N4: null },
    fav: {},
    known: {},
    streak: { last: null, count: 0 },
    speed: 1,
    autoRead: false,
    showKanji: false,
    kanjiLearned: { N5: {}, N4: {} },
  };
}

function plainMap(value) {
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
}

function safeLessonNumber(value, fallback = 1) {
  const number = Number(value);
  return Number.isInteger(number) && number >= 1 && number <= 25 ? number : fallback;
}

export function loadProgress() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return defaultProgress();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return defaultProgress();
    const base = defaultProgress();
    return {
      ...base,
      level: ['N5', 'N4'].includes(parsed.level) ? parsed.level : base.level,
      script: ['romaji', 'jp'].includes(parsed.script) ? parsed.script : base.script,
      theme: ['light', 'dark'].includes(parsed.theme) ? parsed.theme : base.theme,
      quiz: { N5: plainMap(parsed.quiz?.N5), N4: plainMap(parsed.quiz?.N4) },
      picks: { N5: plainMap(parsed.picks?.N5), N4: plainMap(parsed.picks?.N4) },
      visited: { N5: plainMap(parsed.visited?.N5), N4: plainMap(parsed.visited?.N4) },
      book: { N5: safeLessonNumber(parsed.book?.N5), N4: safeLessonNumber(parsed.book?.N4) },
      last: {
        N5: parsed.last?.N5 ? safeLessonNumber(parsed.last.N5) : null,
        N4: parsed.last?.N4 ? safeLessonNumber(parsed.last.N4) : null,
      },
      fav: plainMap(parsed.fav),
      known: plainMap(parsed.known),
      streak: {
        last: typeof parsed.streak?.last === 'string' ? parsed.streak.last : null,
        count: Math.max(0, Math.min(100000, Math.floor(Number(parsed.streak?.count)) || 0)),
      },
      speed: [0.7, 0.85, 1, 1.15].includes(Number(parsed.speed)) ? Number(parsed.speed) : 1,
      autoRead: typeof parsed.autoRead === 'boolean' ? parsed.autoRead : base.autoRead,
      showKanji: typeof parsed.showKanji === 'boolean' ? parsed.showKanji : base.showKanji,
      kanjiLearned: { N5: plainMap(parsed.kanjiLearned?.N5), N4: plainMap(parsed.kanjiLearned?.N4) },
    };
  } catch {
    return defaultProgress();
  }
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(progress));
  } catch {
    /* storage may be unavailable */
  }
}

export function cn(...parts) {
  return parts.filter(Boolean).join(' ');
}

export function lessonList(data, level) {
  return level === 'N5' ? data.N5 : data.N4;
}

export function lessonFor(data, level, n) {
  return lessonList(data, level)[Number(n) - 1];
}

export function legacyWordKey(level, word) {
  return `${level}:${String(word[1]).toLowerCase()}`;
}

// Homophones such as 橋/はし (bridge) and 箸/はし (chopsticks) must not share
// favorites or flashcard state. Keep the old key as a read fallback so existing
// learners do not lose marks created by earlier versions.
export function wordKey(level, word) {
  return `${level}:${String(word[0] || '')}:${String(word[1] || '').toLowerCase()}`;
}

export function hasWordMark(map, level, word) {
  if (!map || typeof map !== 'object') return false;
  return Boolean(map[wordKey(level, word)] || map[legacyWordKey(level, word)]);
}

export function allWords(data) {
  // Keep every textbook occurrence: the full course contains 2,692 records.
  // Search and favorites must never make records disappear silently.
  const words = [];
  ['N5', 'N4'].forEach((level) => {
    data[level].forEach((lesson) => {
      lesson.v.forEach((word) => words.push({ word, level, lesson: lesson.n }));
    });
  });
  return words.sort((a, b) => a.word[1].toLowerCase().localeCompare(b.word[1].toLowerCase()));
}

export function totalWords(data) {
  return data.N5.reduce((sum, l) => sum + l.v.length, 0) + data.N4.reduce((sum, l) => sum + l.v.length, 0);
}

export function quizStats(progress, level, n, total) {
  const q = progress.quiz?.[level]?.[n];
  if (!q) return null;
  const done = Object.keys(q).length;
  let right = 0;
  Object.values(q).forEach((v) => { if (v) right += 1; });
  return { done, right, total, complete: done >= total };
}

export function overallStats(progress, data) {
  let totalLessons = 0;
  let completed = 0;
  let answered = 0;
  let correct = 0;
  ['N5', 'N4'].forEach((level) => {
    data[level].forEach((lesson) => {
      totalLessons += 1;
      const st = quizStats(progress, level, lesson.n, lesson.q.length);
      if (st) {
        answered += st.done;
        correct += st.right;
        if (st.complete) completed += 1;
      }
    });
  });
  return { totalLessons, completed, answered, correct };
}

export function speakablePairs(jp, bangla, el, extra = {}) {
  const items = [{ t: jp, lang: 'ja', el, ...extra }];
  const meaning = meaningForSpeech(bangla);
  if (meaning) items.push({ t: meaning, lang: 'bn', el, ...extra });
  return items;
}
