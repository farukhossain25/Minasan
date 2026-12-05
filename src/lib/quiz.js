import { KANJI } from '../data/kanji';
import { HIRAGANA, KATAKANA } from '../data/kana';
import { lessonKana } from './japanese';
import { isContentHidden } from './contentVisibility';

export function shuffle(list, rng = Math.random) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[i], arr[j]];
  }
  return arr;
}

function uniqueOptions(correct, candidates) {
  const options = [correct];
  candidates.forEach((value) => {
    if (options.length < 4 && value && !options.includes(value)) options.push(value);
  });
  return options;
}

function takeOptions(correct, candidates, rng) {
  return shuffle(uniqueOptions(correct, shuffle(candidates, rng)), rng);
}

// Hard mode uses plausible neighbours instead of three obviously unrelated
// answers. Candidates arrive pre-ranked by lesson/reading/visual similarity.
function hardOptions(correct, rankedCandidates, rng) {
  const options = uniqueOptions(correct, rankedCandidates);
  return shuffle(options, rng);
}

function wordPool(data, level) {
  const seen = new Set();
  const pool = [];
  (data[level] || []).forEach((lesson) => {
    (lesson.v || []).forEach((word) => {
      const key = `${word[0]}|${word[1]}|${word[3]}`;
      if (seen.has(key)) return;
      seen.add(key);
      pool.push({ word, lesson: lesson.n });
    });
  });
  return pool;
}

function valueLength(value) {
  return String(value || '').replace(/\s+/g, '').length;
}

function makeVocabQuestion({ word, lesson }, pool, rng, index, difficulty) {
  const hard = difficulty === 'hard';
  const types = hard ? ['jp-bn', 'bn-jp', 'jp-romaji', 'romaji-jp'] : ['jp-bn', 'bn-jp', 'jp-romaji'];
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
  } else if (type === 'romaji-jp') {
    prompt = `‘${word[1]}’ উচ্চারণের জাপানি শব্দ কোনটি?`;
    correct = word[0];
    values = (entry) => entry.word[0];
  } else {
    prompt = `「${word[0]}」এর Romaji উচ্চারণ কোনটি?`;
    correct = word[1];
    values = (entry) => entry.word[1];
  }
  const candidates = pool
    .filter((entry) => entry.word !== word)
    .map((entry) => ({ entry, value: values(entry) }))
    .filter(({ value }) => value && value !== correct);

  let options;
  if (hard) {
    const targetLength = valueLength(correct);
    const ranked = candidates
      .map((item) => ({
        ...item,
        rank: Math.abs(valueLength(item.value) - targetLength) * 3
          + (item.entry.lesson === lesson ? 0 : 6)
          + (String(item.value).charAt(0) === String(correct).charAt(0) ? 0 : 2)
          + rng() * 0.35,
      }))
      .sort((a, b) => a.rank - b.rank)
      .map((item) => item.value);
    options = hardOptions(correct, ranked, rng);
  } else {
    options = takeOptions(correct, candidates.map((item) => item.value), rng);
  }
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

export function buildVocabQuestions({ level, data, count = 10, rng = Math.random, difficulty = 'standard' }) {
  const pool = wordPool(data, level).filter(({ word }) => word[0] && word[1] && word[3]);
  return shuffle(pool, rng)
    .slice(0, Math.min(count, pool.length))
    .map((entry, index) => makeVocabQuestion(entry, pool, rng, index, difficulty));
}

const KANA_CONFUSABLES = [
  ['シ', 'ツ'], ['ソ', 'ン'], ['さ', 'き'], ['は', 'ほ'], ['ね', 'れ'],
  ['ぬ', 'め'], ['る', 'ろ'], ['わ', 'れ'], ['い', 'り'], ['く', 'へ'],
  ['し', 'つ'], ['こ', 'に'], ['た', 'な'], ['う', 'つ'], ['カ', 'ク'],
];

function makeKanaQuestion(script, pool, entry, rng, index, difficulty) {
  const [char, romaji] = entry;
  const hard = difficulty === 'hard';
  const toRomaji = rng() > 0.5;
  const scriptBn = script === 'h' ? 'হিরাগানা' : 'কাতাকানা';
  const correct = toRomaji ? romaji : char;
  let candidates = pool
    .filter(([item]) => item !== char)
    .map(([item, ro]) => (toRomaji ? ro : item));
  if (hard && !toRomaji) {
    const pair = KANA_CONFUSABLES.find(([a, b]) => a === char || b === char);
    const partner = pair?.find((item) => item !== char);
    if (partner && pool.some(([item]) => item === partner) && partner !== correct) {
      candidates = [partner, ...candidates.filter((value) => value !== partner)];
      const options = hardOptions(correct, candidates, rng);
      return kanaResult();
      function kanaResult() {
        return {
          id: `kana-${index}-${char}-k`,
          category: 'かな',
          prompt: `${scriptBn}-তে ‘${romaji}’ কীভাবে লিখবে?`,
          options,
          answer: options.indexOf(correct),
          explanation: `${char} = ${romaji} (${scriptBn})`,
          source: scriptBn,
        };
      }
    }
  }
  const options = hard
    ? hardOptions(correct, candidates, rng)
    : takeOptions(correct, candidates, rng);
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

export function buildKanaQuestions({ count = 4, rng = Math.random, difficulty = 'standard', hiddenItems = [], kanaData = { h: HIRAGANA, k: KATAKANA } } = {}) {
  const hiragana = (kanaData.h || []).filter(([kana]) => !isContentHidden(hiddenItems, 'ALL', 'kana', 'h', kana));
  const katakana = (kanaData.k || []).filter(([kana]) => !isContentHidden(hiddenItems, 'ALL', 'kana', 'k', kana));
  const hiraganaCount = Math.ceil(count / 2);
  const katakanaCount = Math.floor(count / 2);
  const picked = [
    ...shuffle(hiragana, rng).slice(0, hiraganaCount).map((entry) => ({ script: 'h', pool: hiragana, entry })),
    ...shuffle(katakana, rng).slice(0, katakanaCount).map((entry) => ({ script: 'k', pool: katakana, entry })),
  ];
  return shuffle(picked, rng).map(({ script, pool, entry }, index) => makeKanaQuestion(script, pool, entry, rng, index, difficulty));
}

export function buildKanjiQuestions({ level, count = 4, rng = Math.random, difficulty = 'standard', kanjiData = KANJI }) {
  const pool = kanjiData[level] || [];
  if (!pool.length) return [];
  return shuffle(pool, rng).slice(0, Math.min(count, pool.length)).map((item, index) => {
    const hard = difficulty === 'hard';
    const types = ['bn', 'kanji'];
    if (hard && item.on?.length) types.push('on');
    if (hard && item.kun?.length) types.push('kun');
    const type = types[Math.floor(rng() * types.length)];
    const toBangla = type === 'bn';
    const readingIndex = Math.floor(rng() * (type === 'on' ? item.on.length : type === 'kun' ? item.kun.length : 1));
    const correct = type === 'bn' ? item.bn : type === 'kanji' ? item.k : item[type][readingIndex];
    const candidates = pool
      .filter((other) => other.k !== item.k)
      .map((other) => {
        let value;
        if (type === 'bn') value = other.bn;
        else if (type === 'kanji') value = other.k;
        else value = other[type]?.[0];
        return { other, value };
      })
      .filter(({ value }) => value && value !== correct);
    let options;
    if (hard) {
      const ranked = candidates
        .map(({ other, value }) => ({
          value,
          rank: Math.abs((other.stroke || 0) - (item.stroke || 0)) + rng() * 0.4,
        }))
        .sort((a, b) => a.rank - b.rank)
        .map(({ value }) => value);
      options = hardOptions(correct, ranked, rng);
    } else {
      options = takeOptions(correct, candidates.map(({ value }) => value), rng);
    }
    const prompt = type === 'bn'
      ? `কাঞ্জি 「${item.k}」এর বাংলা অর্থ কী?`
      : type === 'kanji'
        ? `‘${item.bn}’ অর্থের কাঞ্জি কোনটি?`
        : type === 'on'
          ? `কাঞ্জি 「${item.k}」এর on’yomi পড়া কোনটি?`
          : `কাঞ্জি 「${item.k}」এর kun’yomi পড়া কোনটি?`;
    return {
      id: `kanji-${level}-${index}-${item.k}-${type}`,
      category: 'かんじ',
      prompt,
      options,
      answer: options.indexOf(correct),
      explanation: `${item.k} = ${item.bn} ・ ${item.stroke}টি stroke${item.on?.length ? ` ・ on: ${item.on.join('、')}` : ''}${item.kun?.length ? ` ・ kun: ${item.kun.join('、')}` : ''}`,
      source: `${level} かんじ`,
    };
  });
}

export function buildLessonQuestions({ level, data, count = 4, rng = Math.random, difficulty = 'standard' }) {
  const pool = (data[level] || []).flatMap((lesson) => (lesson.q || []).map((q) => ({ q, lesson: lesson.n })));
  const chosen = shuffle(pool, rng).slice(0, Math.min(count, pool.length));
  if (difficulty === 'hard' && pool.length > count) {
    // Prefer a coherent block of nearby lessons, like a real JLPT section.
    const anchor = chosen[0]?.lesson;
    const nearby = shuffle(pool.filter((item) => Math.abs(item.lesson - anchor) <= 2), rng);
    if (nearby.length >= count) chosen.splice(0, chosen.length, ...nearby.slice(0, count));
  }
  return chosen.map(({ q, lesson }, index) => {
    const mixed = shuffle((q[1] || []).map((text, i) => ({ text, correct: i === q[2] })), rng);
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

function normalizeCustomQuestion(item, index, level) {
  const options = Array.isArray(item.options) ? item.options.map(String).filter(Boolean).slice(0, 6) : [];
  if (options.length < 2) return null;
  const answer = Math.max(0, Math.min(options.length - 1, Math.floor(Number(item.answer)) || 0));
  return {
    id: String(item.id || `custom-${level}-${index}`),
    category: String(item.category || '特別'),
    prompt: String(item.prompt || ''),
    options,
    answer,
    explanation: String(item.explanation || ''),
    source: String(item.source || 'Admin question bank'),
  };
}

// A fresh set of vocabulary + grammar questions every time this is called.
export function buildRandomQuiz({ level, data, rng = Math.random, difficulty = 'standard' }) {
  const questions = [
    ...buildVocabQuestions({ level, data, count: 8, rng, difficulty }),
    ...buildLessonQuestions({ level, data, count: 4, rng, difficulty }),
  ];
  return shuffle(questions, rng);
}

// JLPT-style mixed practice: kana, kanji, vocabulary and grammar.
export function buildMockTest({
  level,
  data,
  rng = Math.random,
  count = 25,
  difficulty = 'standard',
  kanjiData = KANJI,
  customQuestions = [],
  hiddenItems = [],
  kanaData,
}) {
  const total = Math.max(4, Math.min(100, Math.floor(Number(count)) || 25));
  let kanaCount;
  let kanjiCount;
  let vocabCount;
  let grammarCount;
  if (total === 25) {
    [kanaCount, kanjiCount, vocabCount] = [4, 4, 8];
    grammarCount = 9;
  } else {
    kanaCount = Math.max(1, Math.round(total * 0.14));
    kanjiCount = Math.max(1, Math.round(total * 0.16));
    vocabCount = Math.max(1, Math.round(total * 0.40));
    grammarCount = Math.max(1, total - kanaCount - kanjiCount - vocabCount);
    while (kanaCount + kanjiCount + vocabCount + grammarCount > total) {
      if (grammarCount > 1) grammarCount -= 1;
      else if (vocabCount > 1) vocabCount -= 1;
      else if (kanjiCount > 1) kanjiCount -= 1;
      else kanaCount -= 1;
    }
  }

  const generated = [
    ...buildKanaQuestions({ count: kanaCount, rng, difficulty, hiddenItems, ...(kanaData ? { kanaData } : {}) }),
    ...buildKanjiQuestions({ level, count: kanjiCount, rng, difficulty, kanjiData }),
    ...buildVocabQuestions({ level, data, count: vocabCount, rng, difficulty }),
    ...buildLessonQuestions({ level, data, count: grammarCount, rng, difficulty }),
  ];
  const eligibleCustom = shuffle(
    (customQuestions || []).filter((item) => !item.level || item.level === 'both' || item.level === level),
    rng,
  );
  const custom = eligibleCustom
    .map((item, index) => normalizeCustomQuestion(item, index, level))
    .filter(Boolean)
    .slice(0, total);
  const remaining = total - custom.length;
  return shuffle([...custom, ...generated.slice(0, remaining)], rng).slice(0, total);
}
