import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useProgress } from './ProgressContext';

const SpeechContext = createContext(null);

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
    return () => stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const voiceFor = useCallback((prefix) => voicesRef.current.find((v) => v.lang?.toLowerCase().replace('_', '-').startsWith(prefix)), []);

  const streamTTS = useCallback((audio, text, lang, done) => {
    if (!audio) { done?.(); return; }
    try {
      audio.onended = () => done?.();
      audio.onerror = () => done?.();
      audio.playbackRate = rateRef.current;
      audio.src = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${lang}&q=${encodeURIComponent(text)}`;
      const p = audio.play();
      if (p?.catch) p.catch(() => done?.());
    } catch {
      done?.();
    }
  }, []);

  const speakWith = useCallback((audio, text, lang, done) => {
    let finished = false;
    const finish = () => { if (!finished) { finished = true; done?.(); } };
    const prefix = lang === 'ja' ? 'ja' : 'bn';
    const preferStream = lang === 'ja' ? preferStreamJa : preferStreamBn;
    if (!('speechSynthesis' in window) || preferStream.current || (voicesRef.current.length > 0 && !voiceFor(prefix))) {
      preferStream.current = true;
      streamTTS(audio, text, lang, finish);
      return;
    }
    let started = false;
    try {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang === 'ja' ? 'ja-JP' : 'bn-BD';
      utterance.rate = rateRef.current;
      const voice = voiceFor(prefix);
      if (voice) utterance.voice = voice;
      utterance.onstart = () => { started = true; };
      utterance.onend = finish;
      utterance.onerror = () => {
        if (!started && !finished) {
          preferStream.current = true;
          streamTTS(audio, text, lang, finish);
        } else finish();
      };
      window.speechSynthesis.speak(utterance);
      try { if (window.speechSynthesis.paused) window.speechSynthesis.resume(); } catch { /* ignore */ }
      setTimeout(() => {
        if (!started && !finished) {
          try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
          preferStream.current = true;
          streamTTS(audio, text, lang, finish);
        }
      }, 1600);
    } catch {
      streamTTS(audio, text, lang, finish);
    }
  }, [streamTTS, voiceFor]);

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
    s.token += 1;
    if (s.timer) clearTimeout(s.timer);
    s.timer = null;
    s.playing = false;
    s.paused = false;
    try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
    [audioJaRef.current, audioBnRef.current].forEach((a) => {
      if (a) { try { a.onended = null; a.onerror = null; a.pause(); } catch { /* ignore */ } }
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
    setTimeout(() => seqStep(token), 100);
  }, [seqStep, stop, updatePlayer]);

  const speak = useCallback((text) => {
    stop();
    setTimeout(() => speakJa(text), 90);
  }, [speakJa, stop]);

  const restartCurrent = useCallback(() => {
    const s = sessionRef.current;
    s.token += 1;
    const token = s.token;
    try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
    [audioJaRef.current, audioBnRef.current].forEach((a) => {
      if (a) { try { a.onended = null; a.onerror = null; a.pause(); } catch { /* ignore */ } }
    });
    s.paused = false;
    setTimeout(() => seqStep(token), 120);
  }, [seqStep]);

  const pause = useCallback(() => {
    const s = sessionRef.current;
    if (!s.playing || s.paused) return;
    s.paused = true;
    try { window.speechSynthesis?.pause(); } catch { /* ignore */ }
    [audioJaRef.current, audioBnRef.current].forEach((a) => { if (a) { try { a.pause(); } catch { /* ignore */ } } });
    updatePlayer();
  }, [updatePlayer]);

  const resume = useCallback(() => {
    const s = sessionRef.current;
    if (!s.playing || !s.paused) return;
    s.paused = false;
    try { window.speechSynthesis?.resume(); } catch { /* ignore */ }
    [audioJaRef.current, audioBnRef.current].forEach((a) => { if (a) { try { a.play(); } catch { /* ignore */ } } });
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
    [audioJaRef.current, audioBnRef.current].forEach((a) => { if (a) { try { a.playbackRate = nextRate; } catch { /* ignore */ } } });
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
