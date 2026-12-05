// Turns compact dictionary entries into short, natural learner-facing speech.
// When a word has several equivalent meanings, only the first is read so the
// learner hears one clear answer: "house, home" becomes "house".
export function spokenMeaning(value = '') {
  const text = String(value || '').trim();
  if (!text) return '';

  // Full example sentences and long notes are read exactly as written.
  if (/[।!?]/.test(text) || text.length > 110) return text;
  if (/\./.test(text) && !/^(?:Mr|Ms|Mrs|Dr)\./i.test(text)) return text;

  const first = text
    .split(/\s*(?:,|，|;|／|\/)\s*/)
    .map((part) => part.trim())
    .find(Boolean) || text;

  // Keep the meaning, not a trailing grammatical explanation.
  return first.replace(/\s*[\(\（][^\)\）]*[\)\）]\s*$/, '').trim() || text;
}

export function meaningForSpeech(value = '') {
  const meaning = spokenMeaning(value);
  return meaning ? `মানে ${meaning}` : '';
}
