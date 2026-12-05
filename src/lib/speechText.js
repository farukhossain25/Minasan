// Turns compact dictionary meanings into natural learner-friendly speech.
// Example: "house, home" becomes "house ba home" so the listener hears
// that these are alternatives, not one long new word. "ba" is the Bangla
// word for "or"; TTS pronounces it naturally in both Bangla and English.
export function spokenMeaning(value = '') {
  const text = String(value || '').trim();
  if (!text) return '';
  // Full example sentences use commas too. Only shorten compact dictionary
  // meanings where every part is a real alternative.
  if (/[।.!?]/.test(text) || /[()]/.test(text) || text.length > 70) return text;
  const hasSlash = /\s(?:\/|／)\s/.test(text) || /^[^\s]+(?:\/|／)[^\s]+$/.test(text);
  const separator = hasSlash ? /\s*(?:\/|／)\s*/ : /\s*(?:,|，|;)\s*/;
  const parts = text.split(separator).map((part) => part.trim()).filter(Boolean);
  if (parts.length < 2 || parts.length > 4) return text;
  if (parts.some((part) => part.length > 28)) return text;
  return parts.join(' ba ');
}

export function meaningForSpeech(value = '') {
  const meaning = spokenMeaning(value);
  return meaning ? `মানে ${meaning}` : '';
}