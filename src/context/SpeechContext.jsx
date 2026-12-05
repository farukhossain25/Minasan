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
function isFemaleVoice(voice) {
  const name = String(voice?.name || '').toLowerCase();
  return FEMALE_VOICE_HINTS.some((hint) => name.includes(hint));
}

// Prefer a recognised female voice for learner narration, but never leave the
// learner in silence just because the installed voice is male or has an
// unfamiliar name. The first matching installed voice is a reliable fallback.
function pickVoice(voices, prefix) {
  const matches = voices.filter((voice) => voice.lang?.toLowerCase().replace('_', '-').startsWith(prefix));
  return matches.find(isFemaleVoice) || matches[0] || null;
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
  const rateRef = useRef(progress.speed || 1);
  const generationRef = useRef(0);
  const streamCancelRef = useRef(null);
  const activeAudioRef = useRef(null);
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
    // Voice lists are populated asynchronously in Chrome/Android. Refresh a
    // few times as well so the first tap already knows about installed voices.
    const voiceTimers = [250, 1000, 2500].map((delay) => setTimeout(refresh, delay));

    // Mobile browsers only allow audio after a real user gesture. Unlock the
    // two reusable media elements once, then later auto-read can use them.
    const unlock = () => {
      if (unlockedRef.current) return;
      unlockedRef.current = true;
      try { refresh(); window.speechSynthesis?.resume(); } catch { /* ignore */ }
      [audioJaRef.current, audioBnRef.current].forEach((audio) => {
        if (!audio) return;
        try {
          audio.muted = true;
          audio.src = SILENT_WAV;
          const play = audio.play();
          // The silent clip itself is inaudible. Unmute immediately so a tap
          // that starts real narration on the same element is never muted.
          audio.muted = false;
          const finishUnlock = () => {
            try {
              audio.muted = false;
              // A click may have replaced the silent clip with real TTS while
              // play() was resolving. Never pause/clear that newer source.
              if (audio.getAttribute('src') === SILENT_WAV) {
                audio.pause();
                audio.removeAttribute('src');
                audio.load?.();
              }
            } catch { /* ignore */ }
          };
          if (play?.then) play.then(finishUnlock).catch(() => { try { audio.muted = false; } catch { /* ignore */ } });
          else finishUnlock();
        } catch { try { audio.muted = false; } catch { /* ignore */ } }
      });
    };
    document.addEventListener('pointerdown', unlock, { passive: true });
    document.addEventListener('keydown', unlock, { passive: true });

    return () => {
      document.removeEventListener('pointerdown', unlock);
      document.removeEventListener('keydown', unlock);
      voiceTimers.forEach(clearTimeout);
      if ('speechSynthesis' in window && window.speechSynthesis.onvoiceschanged === refresh) {
        window.speechSynthesis.onvoiceschanged = null;
      }
      stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Streams are a fallback for browsers without a usable Japanese/Bangla
  // voice. Try more than one Google TTS host because either can be blocked.
  const streamTTS = useCallback((audio, text, lang, done) => {
    if (!audio) { done?.(); return () => {}; }
    const encoded = encodeURIComponent(text);
    const query = `ie=UTF-8&tl=${lang}&total=1&idx=0&textlen=${text.length}&q=${encoded}`;
    const sources = [
      `https://translate.googleapis.com/translate_tts?${query}&client=gtx`,
      `https://translate.google.com/translate_tts?${query}&client=tw-ob`,
      `https://translate.google.com/translate_tts?${query}&client=gtx`,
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
        activeAudioRef.current = audio;
        audio.preload = 'auto';
        audio.muted = false;
        audio.volume = 1;
        audio.playbackRate = rateRef.current;
        audio.src = sources[index];
        try { audio.load?.(); } catch { /* ignore */ }
        const play = audio.play();
        if (play?.catch) play.catch(next);
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => { if (audio.paused) next(); }, 2000);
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
    const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
    const supported = typeof window !== 'undefined'
      && 'speechSynthesis' in window
      && typeof window.SpeechSynthesisUtterance !== 'undefined';
    const currentVoice = () => {
      const list = (() => {
        try { return synth?.getVoices?.() || voicesRef.current || []; } catch { return voicesRef.current || []; }
      })();
      if (list.length) voicesRef.current = list;
      return pickVoice(voicesRef.current, prefix);
    };
    let voice = currentVoice();

    const finish = () => {
      if (finished) return;
      finished = true;
      if (fallbackTimer) clearTimeout(fallbackTimer);
      if (isCurrent()) done?.();
    };

    const startSynth = () => {
      if (finished || synthStarted || !isCurrent() || !supported) { finish(); return; }
      // A male or differently named installed voice is still better than
      // silence. If no voice is selected, the browser uses its own default.
      voice = voice || currentVoice();
      synthStarted = true;
      activeAudioRef.current = null;
      try {
        const utterance = new window.SpeechSynthesisUtterance(text);
        utterance.lang = lang === 'ja' ? 'ja-JP' : 'bn-BD';
        utterance.rate = rateRef.current;
        if (voice) utterance.voice = voice;
        utterance.pitch = 1;
        utterance.onstart = () => {
          if (!isCurrent()) return;
          started = true;
          if (fallbackTimer) clearTimeout(fallbackTimer);
        };
        utterance.onend = () => {
          if (isCurrent() && !streamStarted) finish();
        };
        utterance.onerror = () => {
          if (!isCurrent() || streamStarted) return;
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
        if (!streamStarted) startStream();
        else finish();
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
          finish();
        } else if (!synthStarted && supported) {
          // Network TTS is unavailable: use the installed/default device
          // voice, even if it is male or has an unfamiliar name.
          voice = currentVoice();
          startSynth();
        } else {
          finish();
        }
      });
    };

    // Use an installed voice immediately when possible. If the voice list has
    // not loaded yet, the browser default is still a useful gesture-safe
    // fallback. When voices exist but none matches the language, try the
    // network narrator first and keep device speech as the final fallback.
    const voicesStillLoading = voicesRef.current.length === 0;
    if (supported && (voice || voicesStillLoading)) {
      startSynth();
    } else {
      startStream();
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
    activeAudioRef.current = null;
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
    activeAudioRef.current = null;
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
    if (activeAudioRef.current) { try { activeAudioRef.current.pause(); } catch { /* ignore */ } }
    updatePlayer();
  }, [updatePlayer]);

  const resume = useCallback(() => {
    const s = sessionRef.current;
    if (!s.playing || !s.paused) return;
    s.paused = false;
    try { window.speechSynthesis?.resume(); } catch { /* ignore */ }
    if (activeAudioRef.current) { try { activeAudioRef.current.play()?.catch?.(() => {}); } catch { /* ignore */ } }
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
    if (activeAudioRef.current) { try { activeAudioRef.current.playbackRate = nextRate; } catch { /* ignore */ } }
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