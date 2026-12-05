import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useProgress } from './ProgressContext';

const SpeechContext = createContext(null);

const SILENT_WAV = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAgD4AAAB9AAACABAAZGF0YQAAAAA=';

const FEMALE_VOICE_HINTS = [
  'female', 'woman', 'nabanita', 'tanishaa', 'nanami', 'haruka', 'ayumi',
  'kyoko', 'o-ren', 'salli', 'joanna', 'kendra', 'kimberly', 'aditi',
  'raveena', 'heera', 'kalpana', 'zira', 'susan', 'google 日本語',
  'google বাংলা', 'google bangla',
];
const MALE_VOICE_HINTS = [
  'ichiro', 'otoya', 'keita', 'bashkar', 'takumi', 'naoki', 'pradeep',
  'ravi', 'guy', 'david', 'mark', 'daniel', 'alex', 'fred', 'male',
];

function isFemaleVoice(voice) {
  const name = String(voice?.name || '').toLowerCase();
  return FEMALE_VOICE_HINTS.some((hint) => name.includes(hint));
}

function isMaleVoice(voice) {
  const name = String(voice?.name || '').toLowerCase();
  return MALE_VOICE_HINTS.some((hint) => new RegExp(`\\b${hint}\\b`, 'i').test(name));
}

// Prefer a natural female voice for the learner-facing narration. Known male
// voices are skipped entirely; an unknown voice is used only when no female
// or gender-neutral option exists. `null` sends playback to the network voice.
function pickVoice(voices, prefix) {
  const matches = voices.filter((voice) => voice.lang?.toLowerCase().replace('_', '-').startsWith(prefix));
  return matches.find(isFemaleVoice) || matches.find((voice) => !isMaleVoice(voice)) || null;
}

function clearHighlights() {
  document.querySelectorAll('.reading').forEach((el) => el.classList.remove('reading'));
}

function defaultStep(item) {
  clearHighlights();
  if (!item?.el) return;
  const el = document.querySelector(`[data-seq="${item.el}"]`);
  if (el) {
    el.classList.add('reading');
    try { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch { /* ignore */ }
  }
}

function normalizeItem(item) {
  if (typeof item === 'string') return { t: item, lang: 'ja', el: null };
  return { t: item.t, lang: item.lang || item.l || 'ja', el: item.el ?? null, ...item };
}

export function SpeechProvider({ children }) {
  const { progress, setSpeed } = useProgress();
  const [player, setPlayer] = useState({ visible: false, playing: false, paused: false, text: '', index: 0, total: 0 });
  const sessionRef = useRef({ list: [], idx: 0, playing: false, paused: false, onStep: null, token: 0, timer: null });
  const voicesRef = useRef([]);
  const audioJaRef = useRef(null);
  const audioBnRef = useRef(null);
  const preferStreamJa = useRef(false);
  const preferStreamBn = useRef(false);
  const rateRef = useRef(progress.speed || 1);
  const generationRef = useRef(0);
  const streamCancelRef = useRef(null);
  const unlockedRef = useRef(false);

  useEffect(() => { rateRef.current = progress.speed || 1; }, [progress.speed]);

  useEffect(() => {
    try {
      audioJaRef.current = new Audio();
      audioJaRef.current.preload = 'auto';
      audioBnRef.current = new Audio();
      audioBnRef.current.preload = 'auto';
    } catch { /* ignore */ }
    const refresh = () => {
      try { voicesRef.current = window.speechSynthesis?.getVoices() || []; } catch { voicesRef.current = []; }
    };
    refresh();
    if ('speechSynthesis' in window) window.speechSynthesis.onvoiceschanged = refresh;

    // Mobile browsers only allow audio after a real user gesture. Unlock the
    // two reusable media elements once, then later auto-read can use them.
    const unlock = () => {
      if (unlockedRef.current) return;
      unlockedRef.current = true;
      try { window.speechSynthesis?.resume(); } catch { /* ignore */ }
      [audioJaRef.current, audioBnRef.current].forEach((audio) => {
        if (!audio) return;
        try {
          audio.muted = true;
          audio.src = SILENT_WAV;
          const play = audio.play();
          if (play?.then) {
            play.then(() => {
              try { audio.pause(); audio.muted = false; audio.removeAttribute?.('src'); audio.load?.(); } catch { /* ignore */ }
            }).catch(() => { try { audio.muted = false; } catch { /* ignore */ } });
          } else {
            audio.pause();
            audio.muted = false;
          }
        } catch { try { audio.muted = false; } catch { /* ignore */ } }
      });
    };
    document.addEventListener('pointerdown', unlock, { passive: true });
    document.addEventListener('keydown', unlock, { passive: true });

    return () => {
      document.removeEventListener('pointerdown', unlock);
      document.removeEventListener('keydown', unlock);
      stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Streams are a fallback for browsers without a usable Japanese/Bangla
  // voice. Try more than one Google TTS host because either can be blocked.
  const streamTTS = useCallback((audio, text, lang, done) => {
    if (!audio) { done?.(); return () => {}; }
    const encoded = encodeURIComponent(text);
    const sources = [
      `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=${lang}&q=${encoded}`,
      `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${lang}&q=${encoded}`,
      `https://translate.google.com/translate_tts?ie=UTF-8&client=gtx&tl=${lang}&q=${encoded}`,
    ];
    let settled = false;
    let timer = null;

    const finish = (success) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      done?.(success);
    };

    const run = (index) => {
      if (settled) return;
      if (index >= sources.length) { finish(false); return; }
      let advanced = false;
      const next = () => {
        if (advanced || settled) return;
        advanced = true;
        if (timer) clearTimeout(timer);
        run(index + 1);
      };
      try {
        audio.onended = () => finish(true);
        audio.onerror = next;
        audio.onplaying = () => { if (timer) clearTimeout(timer); };
        audio.preload = 'auto';
        audio.playbackRate = rateRef.current;
        audio.src = sources[index];
        try { audio.load?.(); } catch { /* ignore */ }
        const play = audio.play();
        if (play?.catch) play.catch(next);
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => { if (audio.paused) next(); }, 3500);
      } catch {
        next();
      }
    };

    run(0);
    return () => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      try { audio.onended = null; audio.onerror = null; audio.onplaying = null; } catch { /* ignore */ }
    };
  }, []);

  const speakWith = useCallback((audio, text, lang, done) => {
    if (!text) { done?.(); return; }
    const generation = generationRef.current;
    const isCurrent = () => generation === generationRef.current;
    let finished = false;
    let started = false;
    let streamStarted = false;
    let synthStarted = false;
    let fallbackTimer = null;
    const prefix = lang === 'ja' ? 'ja' : 'bn';
    const preferStream = lang === 'ja' ? preferStreamJa : preferStreamBn;
    const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
    const supported = typeof window !== 'undefined'
      && 'speechSynthesis' in window
      && typeof window.SpeechSynthesisUtterance !== 'undefined';
    const voices = (() => {
      try { return synth?.getVoices?.() || voicesRef.current || []; } catch { return voicesRef.current || []; }
    })();
    if (voices.length) voicesRef.current = voices;
    const voice = pickVoice(voices, prefix);

    const finish = () => {
      if (finished) return;
      finished = true;
      if (fallbackTimer) clearTimeout(fallbackTimer);
      if (isCurrent()) done?.();
    };

    const startSynth = () => {
      if (finished || synthStarted || !isCurrent() || !supported) { finish(); return; }
      synthStarted = true;
      try {
        const utterance = new window.SpeechSynthesisUtterance(text);
        utterance.lang = lang === 'ja' ? 'ja-JP' : 'bn-BD';
        utterance.rate = rateRef.current;
        if (voice) {
          utterance.voice = voice;
          if (isFemaleVoice(voice)) utterance.pitch = 1.06;
        }
        utterance.onstart = () => {
          if (!isCurrent()) return;
          started = true;
          if (fallbackTimer) clearTimeout(fallbackTimer);
        };
        utterance.onend = () => { if (isCurrent()) finish(); };
        utterance.onerror = () => {
          if (!isCurrent()) return;
          if (!started) startStream();
          else finish();
        };
        // Keep the first call inside the click/tap task: iOS and several mobile
        // browsers block speech started later from a setTimeout.
        synth.speak(utterance);
        try { if (synth.paused) synth.resume(); } catch { /* ignore */ }
        fallbackTimer = setTimeout(() => {
          if (!started) startStream();
        }, 1800);
      } catch {
        startStream();
      }
    };

    const startStream = () => {
      if (finished || streamStarted || !isCurrent()) return;
      streamStarted = true;
      if (fallbackTimer) clearTimeout(fallbackTimer);
      try { synth?.cancel(); } catch { /* ignore */ }
      streamCancelRef.current?.();
      streamCancelRef.current = streamTTS(audio, text, lang, (success) => {
        if (!isCurrent() || finished) return;
        if (success) {
          preferStream.current = true;
          finish();
        } else if (!synthStarted && supported) {
          // The network voices are unavailable too: make one last attempt with
          // the browser's own voice rather than leaving the user in silence.
          startSynth();
        } else {
          finish();
        }
      });
    };

    // A matching installed female voice is the most reliable. If the voice
    // list is empty, contains only known male voices, or has no match for this
    // language, try the network voice before the browser's default voice.
    if (!supported || preferStream.current || !voice) {
      startStream();
    } else {
      startSynth();
    }
  }, [streamTTS]);

  const speakJa = useCallback((text, done) => speakWith(audioJaRef.current, text, 'ja', done), [speakWith]);
  const speakBn = useCallback((text, done) => speakWith(audioBnRef.current, text, 'bn', done), [speakWith]);

  const updatePlayer = useCallback(() => {
    const s = sessionRef.current;
    setPlayer({
      visible: s.playing,
      playing: s.playing,
      paused: s.paused,
      text: s.list[s.idx]?.t || '',
      index: s.idx,
      total: s.list.length,
    });
  }, []);

  const stop = useCallback(() => {
    const s = sessionRef.current;
    generationRef.current += 1;
    s.token += 1;
    if (s.timer) clearTimeout(s.timer);
    s.timer = null;
    s.playing = false;
    s.paused = false;
    try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
    streamCancelRef.current?.();
    streamCancelRef.current = null;
    [audioJaRef.current, audioBnRef.current].forEach((audio) => {
      if (audio) {
        try { audio.onended = null; audio.onerror = null; audio.onplaying = null; audio.pause(); } catch { /* ignore */ }
      }
    });
    clearHighlights();
    setPlayer((p) => ({ ...p, visible: false, playing: false, paused: false }));
  }, []);

  const speakItem = useCallback((item, done) => {
    if (item.lang === 'bn') speakBn(item.t, done);
    else speakJa(item.t, done);
  }, [speakBn, speakJa]);

  const seqStep = useCallback((token) => {
    const s = sessionRef.current;
    if (!s.playing || token !== s.token) return;
    if (s.idx >= s.list.length) { stop(); return; }
    const item = s.list[s.idx];
    s.onStep?.(item, s.idx);
    updatePlayer();
    speakItem(item, () => {
      if (!s.playing || token !== s.token) return;
      s.idx += 1;
      s.timer = setTimeout(() => seqStep(token), 300);
    });
  }, [speakItem, stop, updatePlayer]);

  const speakSeq = useCallback((list, onStep) => {
    stop();
    if (!list?.length) return;
    const s = sessionRef.current;
    s.list = list.map(normalizeItem);
    s.idx = 0;
    s.playing = true;
    s.paused = false;
    s.onStep = onStep || defaultStep;
    s.token += 1;
    const token = s.token;
    updatePlayer();
    // Start the first line synchronously while the user's tap is still active.
    seqStep(token);
  }, [seqStep, stop, updatePlayer]);

  const speak = useCallback((text) => {
    stop();
    // Do not defer this call: mobile Safari/Chrome can reject speech or audio
    // started from a timer because it is no longer a user gesture.
    speakJa(text);
  }, [speakJa, stop]);

  const restartCurrent = useCallback(() => {
    const s = sessionRef.current;
    generationRef.current += 1;
    s.token += 1;
    const token = s.token;
    try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
    streamCancelRef.current?.();
    streamCancelRef.current = null;
    [audioJaRef.current, audioBnRef.current].forEach((audio) => {
      if (audio) {
        try { audio.onended = null; audio.onerror = null; audio.onplaying = null; audio.pause(); } catch { /* ignore */ }
      }
    });
    s.paused = false;
    seqStep(token);
  }, [seqStep]);

  const pause = useCallback(() => {
    const s = sessionRef.current;
    if (!s.playing || s.paused) return;
    s.paused = true;
    try { window.speechSynthesis?.pause(); } catch { /* ignore */ }
    [audioJaRef.current, audioBnRef.current].forEach((audio) => { if (audio) { try { audio.pause(); } catch { /* ignore */ } } });
    updatePlayer();
  }, [updatePlayer]);

  const resume = useCallback(() => {
    const s = sessionRef.current;
    if (!s.playing || !s.paused) return;
    s.paused = false;
    try { window.speechSynthesis?.resume(); } catch { /* ignore */ }
    [audioJaRef.current, audioBnRef.current].forEach((audio) => { if (audio) { try { audio.play(); } catch { /* ignore */ } } });
    updatePlayer();
  }, [updatePlayer]);

  const next = useCallback(() => {
    const s = sessionRef.current;
    if (!s.playing) return;
    s.idx = Math.min(s.idx + 1, s.list.length - 1);
    restartCurrent();
  }, [restartCurrent]);

  const prev = useCallback(() => {
    const s = sessionRef.current;
    if (!s.playing) return;
    s.idx = Math.max(s.idx - 1, 0);
    restartCurrent();
  }, [restartCurrent]);

  const cycleSpeed = useCallback(() => {
    const rates = [0.7, 0.85, 1, 1.15];
    const i = rates.indexOf(rateRef.current);
    const nextRate = rates[(i + 1) % rates.length];
    rateRef.current = nextRate;
    setSpeed(nextRate);
    [audioJaRef.current, audioBnRef.current].forEach((audio) => { if (audio) { try { audio.playbackRate = nextRate; } catch { /* ignore */ } } });
  }, [setSpeed]);

  const value = useMemo(() => ({
    player,
    speak,
    speakSeq,
    stop,
    pause,
    resume,
    next,
    prev,
    cycleSpeed,
  }), [player, speak, speakSeq, stop, pause, resume, next, prev, cycleSpeed]);

  return <SpeechContext.Provider value={value}>{children}</SpeechContext.Provider>;
}

export function useSpeech() {
  const ctx = useContext(SpeechContext);
  if (!ctx) throw new Error('useSpeech must be used inside SpeechProvider');
  return ctx;
}