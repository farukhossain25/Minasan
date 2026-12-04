const KANJI_RE = /[㐀-鿿豈-﫿]|[\u{20000}-\u{2fa1f}]/u;

const DIGRAPHS = {
  kya: 'きゃ', kyu: 'きゅ', kyo: 'きょ',
  sha: 'しゃ', shu: 'しゅ', sho: 'しょ',
  cha: 'ちゃ', chu: 'ちゅ', cho: 'ちょ',
  nya: 'にゃ', nyu: 'にゅ', nyo: 'にょ',
  hya: 'ひゃ', hyu: 'ひゅ', hyo: 'ひょ',
  mya: 'みゃ', myu: 'みゅ', myo: 'みょ',
  rya: 'りゃ', ryu: 'りゅ', ryo: 'りょ',
  gya: 'ぎゃ', gyu: 'ぎゅ', gyo: 'ぎょ',
  ja: 'じゃ', ju: 'じゅ', jo: 'じょ',
  bya: 'びゃ', byu: 'びゅ', byo: 'びょ',
  pya: 'ぴゃ', pyu: 'ぴゅ', pyo: 'ぴょ',
};

const SYLLABLES = {
  a: 'あ', i: 'い', u: 'う', e: 'え', o: 'お',
  ka: 'か', ki: 'き', ku: 'く', ke: 'け', ko: 'こ',
  sa: 'さ', shi: 'し', si: 'し', su: 'す', se: 'せ', so: 'そ',
  ta: 'た', chi: 'ち', ti: 'ち', tsu: 'つ', tu: 'つ', te: 'て', to: 'と',
  na: 'な', ni: 'に', nu: 'ぬ', ne: 'ね', no: 'の',
  ha: 'は', hi: 'ひ', fu: 'ふ', hu: 'ふ', he: 'へ', ho: 'ほ',
  ma: 'ま', mi: 'み', mu: 'む', me: 'め', mo: 'も',
  ya: 'や', yu: 'ゆ', yo: 'よ',
  ra: 'ら', ri: 'り', ru: 'る', re: 'れ', ro: 'ろ',
  wa: 'わ', wi: 'ゐ', we: 'ゑ', wo: 'を',
  ga: 'が', gi: 'ぎ', gu: 'ぐ', ge: 'げ', go: 'ご',
  za: 'ざ', ji: 'じ', zi: 'じ', zu: 'ず', ze: 'ぜ', zo: 'ぞ',
  ja: 'じゃ', ju: 'じゅ', jo: 'じょ',
  da: 'だ', de: 'で', do: 'ど',
  ba: 'ば', bi: 'び', bu: 'ぶ', be: 'べ', bo: 'ぼ',
  pa: 'ぱ', pi: 'ぴ', pu: 'ぷ', pe: 'ぺ', po: 'ぽ',
};

const VOWELS = new Set(['a', 'i', 'u', 'e', 'o']);

export function hasKanji(value = '') {
  return KANJI_RE.test(String(value));
}

function convertWord(raw) {
  if (!raw) return '';
  let word = raw;
  const lower = word.toLowerCase();
  const isUpper = lower !== word;
  word = lower
    .split("'")
    .map((part) => part
      .replace(/ā/g, 'aa')
      .replace(/ī/g, 'ii')
      .replace(/ū/g, 'uu')
      .replace(/ē/g, 'ee')
      .replace(/ō/g, (match, offset) => (offset === 0 ? 'oo' : 'ou')))
    .join("'");

  let out = '';
  let i = 0;
  while (i < word.length) {
    const ch = word[i];
    const next = word[i + 1] || '';
    const pair = word.slice(i, i + 2);
    const triple = word.slice(i, i + 3);

    if (ch === "'") { i += 1; continue; }
    if (!/[a-z]/.test(ch)) { out += raw[i] || ch; i += 1; continue; }

    if (ch === 'n' && (i === word.length - 1 || next === "'" || (!VOWELS.has(next) && next !== 'y'))) {
      out += 'ん';
      i += 1;
      continue;
    }

    if (ch === 't' && word.slice(i, i + 3) === 'tch') {
      out += 'っ';
      i += 1;
      continue;
    }
    if (next && ch === next && !VOWELS.has(ch) && ch !== 'n') {
      out += 'っ';
      i += 1;
      continue;
    }

    if (DIGRAPHS[triple]) { out += DIGRAPHS[triple]; i += 3; continue; }
    if (SYLLABLES[triple]) { out += SYLLABLES[triple]; i += 3; continue; }
    if (SYLLABLES[pair]) { out += SYLLABLES[pair]; i += 2; continue; }
    if (SYLLABLES[ch]) { out += SYLLABLES[ch]; i += 1; continue; }

    out += isUpper ? ch.toUpperCase() : ch;
    i += 1;
  }
  return out;
}

// Converts Rōmaji to kana while keeping punctuation, spaces and Latin text intact.
export function romajiToKana(input = '') {
  const source = String(input);
  return source.replace(/[A-Za-zāīūēōĀĪŪĒŌ]+(?:'[A-Za-zāīūēōĀĪŪĒŌ]+)*/g, (word) => {
    if (/^[A-ZĀĪŪĒŌ]+$/.test(word)) return word;
    return convertWord(word);
  });
}

const KANA_CHAR_RE = /[ぁ-ゖゝ-ゟァ-ヺヽ-ヿー]/;
const SMALL_KANA = new Set(['ヶ', 'ヵ', 'っ', 'ゃ', 'ゅ', 'ょ', 'ぁ', 'ぃ', 'ぅ', 'ぇ', 'ぉ', 'ッ', 'ャ', 'ュ', 'ョ', 'ァ', 'ィ', 'ゥ', 'ェ', 'ォ']);

function isKanaChar(char) {
  return KANA_CHAR_RE.test(char) || SMALL_KANA.has(char);
}

function foldKana(char) {
  const code = char.codePointAt(0);
  if (code >= 0x30a1 && code <= 0x30f6) return String.fromCodePoint(code - 0x60);
  return char;
}

function sameKana(a, b) {
  return foldKana(a) === foldKana(b);
}

function sameMark(a, b) {
  if (a === b) return true;
  const marks = [['!', '！'], ['?', '？'], [',', '，', '、'], ['.', '。', '．']];
  return marks.some((group) => group.includes(a) && group.includes(b));
}

// Aligns the full Rōmaji reading with the original spelling. Kana that is
// already written stays as-is (including Katakana); only Kanji is replaced by
// its kana reading. This keeps text kana-first without flattening カタカナ.
export function alignKana(original, reading) {
  const source = Array.from(original);
  // Rōmaji word spaces are not part of the written Japanese; keep the original spacing.
  const target = Array.from(String(reading).replace(/\s+/g, ''));
  let cursor = 0;
  let out = '';

  const skipTargetSpaces = () => {
    while (cursor < target.length && /\s/.test(target[cursor])) cursor += 1;
  };

  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    if (/\s/.test(char)) {
      out += char;
      if (cursor < target.length && /\s/.test(target[cursor])) cursor += 1;
      continue;
    }

    if (isKanaChar(char)) {
      skipTargetSpaces();
      if (cursor < target.length && sameKana(char, target[cursor])) {
        out += char;
        cursor += 1;
      } else {
        // Particle spellings such as は/へ are valid written kana, so keep them.
        out += char;
        if (cursor < target.length) cursor += 1;
      }
      continue;
    }

    if (hasKanji(char)) {
      let end = index + 1;
      while (end < source.length && (hasKanji(source[end]) || source[end] === '々')) end += 1;
      skipTargetSpaces();
      if (end >= source.length) {
        out += target.slice(cursor).join('');
        cursor = target.length;
        break;
      }
      const boundary = source[end];
      let next = cursor;
      while (next < target.length) {
        const matches = isKanaChar(boundary) ? sameKana(boundary, target[next]) : sameMark(boundary, target[next]);
        if (matches) break;
        next += 1;
      }
      if (next >= target.length) {
        out += target.slice(cursor).join('');
        cursor = target.length;
        index = end - 1;
        continue;
      }
      out += target.slice(cursor, next).join('');
      cursor = next;
      index = end - 1;
      continue;
    }

    out += char;
    skipTargetSpaces();
    if (cursor < target.length && sameMark(char, target[cursor])) cursor += 1;
  }

  if (cursor < target.length) out += target.slice(cursor).join('');
  return out;
}

// Uses the original when it is already kana; otherwise derives a kana reading from Rōmaji.
export function kanaOf(jp = '', romaji = '') {
  const original = String(jp || '');
  if (!hasKanji(original)) return original;
  const converted = romajiToKana(romaji || '')
    .replace(/\./g, '。')
    .replace(/,/g, '、');
  if (!converted) return original;
  return alignKana(original, converted) || converted;
}

export function wordKana(word) {
  if (!Array.isArray(word)) return '';
  return kanaOf(word[0], word[1]);
}

export function lessonKana(n) {
  return `だい${n}か`;
}
