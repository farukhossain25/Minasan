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

export function loadProgress() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return defaultProgress();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return defaultProgress();
    const base = defaultProgress();
    return {
      ...base,
      ...parsed,
      quiz: { N5: parsed.quiz?.N5 || {}, N4: parsed.quiz?.N4 || {} },
      picks: { N5: parsed.picks?.N5 || {}, N4: parsed.picks?.N4 || {} },
      visited: { N5: parsed.visited?.N5 || {}, N4: parsed.visited?.N4 || {} },
      book: { N5: parsed.book?.N5 || 1, N4: parsed.book?.N4 || 1 },
      last: { N5: parsed.last?.N5 || null, N4: parsed.last?.N4 || null },
      fav: parsed.fav || {},
      known: parsed.known || {},
      streak: parsed.streak || { last: null, count: 0 },
      kanjiLearned: { N5: parsed.kanjiLearned?.N5 || {}, N4: parsed.kanjiLearned?.N4 || {} },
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

export function wordKey(level, word) {
  return `${level}:${String(word[1]).toLowerCase()}`;
}

export function allWords(data) {
  const map = new Map();
  ['N5', 'N4'].forEach((level) => {
    data[level].forEach((lesson) => {
      lesson.v.forEach((word) => {
        const key = `${level}:${word[1].toLowerCase()}`;
        if (!map.has(key)) map.set(key, { word, level, lesson: lesson.n });
      });
    });
  });
  return [...map.values()].sort((a, b) => a.word[1].toLowerCase().localeCompare(b.word[1].toLowerCase()));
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
