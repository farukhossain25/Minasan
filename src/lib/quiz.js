import { KANJI } from '../data/kanji';
import { HIRAGANA, KATAKANA } from '../data/kana';
import { lessonKana } from './japanese';

export function shuffle(list, rng = Math.random) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function takeOptions(correct, candidates, rng) {
  const options = [correct];
  shuffle(candidates, rng).forEach((value) => {
    if (options.length < 4 && value && !options.includes(value)) options.push(value);
  });
  return shuffle(options, rng);
}

function wordPool(data, level) {
  const seen = new Set();
  const pool = [];
  data[level].forEach((lesson) => {
    lesson.v.forEach((word) => {
      const key = `${word[0]}|${word[1]}|${word[3]}`;
      if (seen.has(key)) return;
      seen.add(key);
      pool.push({ word, lesson: lesson.n });
    });
  });
  return pool;
}

function makeVocabQuestion({ word, lesson }, pool, rng, index) {
  const types = ['jp-bn', 'bn-jp', 'jp-romaji'];
  const type = types[Math.floor(rng() * types.length)];
  let prompt;
  let correct;
  let values;
  if (type === 'jp-bn') {
    prompt = `「${word[0]}」এর বাংলা অর্থ কী?`;
    correct = word[3];
    values = (entry) => entry.word[3];
  } else if (type === 'bn-jp') {
    prompt = `‘${word[3]}’ জাপানি শব্দ কোনটি?`;
    correct = word[0];
    values = (entry) => entry.word[0];
  } else {
    prompt = `「${word[0]}」এর Romaji উচ্চারণ কোনটি?`;
    correct = word[1];
    values = (entry) => entry.word[1];
  }
  const candidates = pool
    .filter((entry) => entry.word !== word)
    .map(values)
    .filter((value) => value && value !== correct);
  const options = takeOptions(correct, candidates, rng);
  return {
    id: `vocab-${index}-${word[0]}-${type}`,
    category: 'たんご',
    prompt,
    options,
    answer: options.indexOf(correct),
    explanation: `${word[0]} (${word[1]}) = ${word[3]}`,
    source: `${lessonKana(lesson)}か`,
  };
}

export function buildVocabQuestions({ level, data, count = 10, rng = Math.random }) {
  const pool = wordPool(data, level).filter(({ word }) => word[0] && word[1] && word[3]);
  return shuffle(pool, rng)
    .slice(0, Math.min(count, pool.length))
    .map((entry, index) => makeVocabQuestion(entry, pool, rng, index));
}

function makeKanaQuestion(script, pool, entry, rng, index) {
  const [char, romaji] = entry;
  const toRomaji = rng() > 0.5;
  const scriptBn = script === 'h' ? 'হিরাগানা' : 'কাতাকানা';
  const correct = toRomaji ? romaji : char;
  const candidates = pool
    .filter(([item]) => item !== char)
    .map(([item, ro]) => (toRomaji ? ro : item));
  const options = takeOptions(correct, candidates, rng);
  return {
    id: `kana-${index}-${char}-${toRomaji ? 'r' : 'k'}`,
    category: 'かな',
    prompt: toRomaji ? `${scriptBn} 「${char}」এর উচ্চারণ কোনটি?` : `${scriptBn}-তে ‘${romaji}’ কীভাবে লিখবে?`,
    options,
    answer: options.indexOf(correct),
    explanation: `${char} = ${romaji} (${scriptBn})`,
    source: scriptBn,
  };
}

export function buildKanaQuestions({ count = 4, rng = Math.random } = {}) {
  const hiraganaCount = Math.ceil(count / 2);
  const katakanaCount = Math.floor(count / 2);
  const picked = [
    ...shuffle(HIRAGANA, rng).slice(0, hiraganaCount).map((entry) => ({ script: 'h', pool: HIRAGANA, entry })),
    ...shuffle(KATAKANA, rng).slice(0, katakanaCount).map((entry) => ({ script: 'k', pool: KATAKANA, entry })),
  ];
  return shuffle(picked, rng).map(({ script, pool, entry }, index) => makeKanaQuestion(script, pool, entry, rng, index));
}

export function buildKanjiQuestions({ level, count = 4, rng = Math.random }) {
  const pool = KANJI[level];
  return shuffle(pool, rng).slice(0, count).map((item, index) => {
    const toBangla = rng() > 0.45;
    const correct = toBangla ? item.bn : item.k;
    const candidates = pool
      .filter((other) => other.k !== item.k)
      .map((other) => (toBangla ? other.bn : other.k));
    const options = takeOptions(correct, candidates, rng);
    return {
      id: `kanji-${level}-${index}-${item.k}`,
      category: 'かんじ',
      prompt: toBangla ? `কাঞ্জি 「${item.k}」এর বাংলা অর্থ কী?` : `‘${item.bn}’ অর্থের কাঞ্জি কোনটি?`,
      options,
      answer: options.indexOf(correct),
      explanation: `${item.k} = ${item.bn} ・ ${item.stroke}টি stroke`,
      source: `${level} かんじ`,
    };
  });
}

export function buildLessonQuestions({ level, data, count = 4, rng = Math.random }) {
  const pool = data[level].flatMap((lesson) => lesson.q.map((q) => ({ q, lesson: lesson.n })));
  return shuffle(pool, rng).slice(0, count).map(({ q, lesson }, index) => {
    const mixed = shuffle(q[1].map((text, i) => ({ text, correct: i === q[2] })), rng);
    return {
      id: `lesson-${level}-${lesson}-${index}`,
      category: 'ぶんぽう',
      prompt: q[0],
      options: mixed.map((item) => item.text),
      answer: mixed.findIndex((item) => item.correct),
      explanation: q[3],
      source: `${lessonKana(lesson)}か`,
    };
  });
}

// A fresh set of vocabulary + grammar questions every time this is called.
export function buildRandomQuiz({ level, data, rng = Math.random }) {
  const questions = [
    ...buildVocabQuestions({ level, data, count: 8, rng }),
    ...buildLessonQuestions({ level, data, count: 4, rng }),
  ];
  return shuffle(questions, rng);
}

// JLPT-style mixed practice: kana, kanji, vocabulary and grammar.
export function buildMockTest({ level, data, rng = Math.random }) {
  return [
    ...buildKanaQuestions({ count: 4, rng }),
    ...buildKanjiQuestions({ level, count: 4, rng }),
    ...buildVocabQuestions({ level, data, count: 8, rng }),
    ...buildLessonQuestions({ level, data, count: 9, rng }),
  ];
}
