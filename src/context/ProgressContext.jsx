import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { defaultProgress, loadProgress, saveProgress } from '../lib/utils';
import { getSupabase, supabaseEnabled } from '../lib/supabase';

const ProgressContext = createContext(null);

const asMap = (value) => (value && typeof value === 'object' && !Array.isArray(value) ? value : {});

function mergeProgress(local, remote) {
  if (!remote || typeof remote !== 'object' || Array.isArray(remote)) return local;
  const mergeMap = (a = {}, b = {}) => ({ ...asMap(a), ...asMap(b) });
  const safeStreak = (value, fallback) => ({
    last: typeof value?.last === 'string' ? value.last : fallback.last,
    count: Math.max(0, Math.min(100000, Math.floor(Number(value?.count)) || 0)),
  });
  const safeLesson = (value, fallback) => {
    const number = Number(value);
    return Number.isInteger(number) && number >= 1 && number <= 25 ? number : fallback;
  };
  const localStreak = safeStreak(local.streak, { last: null, count: 0 });
  const remoteStreak = safeStreak(remote.streak, localStreak);
  return {
    ...local,
    level: ['N5', 'N4'].includes(remote.level) ? remote.level : local.level,
    script: ['romaji', 'jp'].includes(remote.script) ? remote.script : local.script,
    theme: ['light', 'dark'].includes(remote.theme) ? remote.theme : local.theme,
    speed: [0.7, 0.85, 1, 1.15].includes(Number(remote.speed)) ? Number(remote.speed) : local.speed,
    autoRead: typeof remote.autoRead === 'boolean' ? remote.autoRead : local.autoRead,
    showKanji: typeof remote.showKanji === 'boolean' ? remote.showKanji : local.showKanji,
    quiz: {
      N5: mergeMap(local.quiz?.N5, remote.quiz?.N5),
      N4: mergeMap(local.quiz?.N4, remote.quiz?.N4),
    },
    picks: {
      N5: mergeMap(local.picks?.N5, remote.picks?.N5),
      N4: mergeMap(local.picks?.N4, remote.picks?.N4),
    },
    visited: {
      N5: mergeMap(local.visited?.N5, remote.visited?.N5),
      N4: mergeMap(local.visited?.N4, remote.visited?.N4),
    },
    book: {
      N5: safeLesson(remote.book?.N5, local.book?.N5 || 1),
      N4: safeLesson(remote.book?.N4, local.book?.N4 || 1),
    },
    last: {
      N5: remote.last?.N5 ? safeLesson(remote.last.N5, local.last?.N5 || 1) : (local.last?.N5 || null),
      N4: remote.last?.N4 ? safeLesson(remote.last.N4, local.last?.N4 || 1) : (local.last?.N4 || null),
    },
    fav: mergeMap(local.fav, remote.fav),
    known: mergeMap(local.known, remote.known),
    kanjiLearned: {
      N5: mergeMap(local.kanjiLearned?.N5, remote.kanjiLearned?.N5),
      N4: mergeMap(local.kanjiLearned?.N4, remote.kanjiLearned?.N4),
    },
    streak: remoteStreak.count >= localStreak.count ? remoteStreak : localStreak,
  };
}

export function ProgressProvider({ children }) {
  const [progress, setProgress] = useState(loadProgress);
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(!supabaseEnabled);
  const [syncStatus, setSyncStatus] = useState(supabaseEnabled ? 'local' : 'local');
  const syncReady = useRef(false);
  const saveTimer = useRef(null);
  const progressRef = useRef(progress);
  progressRef.current = progress;

  useEffect(() => {
    document.documentElement.classList.toggle('dark', progress.theme === 'dark');
    let themeColor = document.querySelector('meta[name="theme-color"]');
    if (!themeColor) {
      themeColor = document.createElement('meta');
      themeColor.setAttribute('name', 'theme-color');
      document.head.appendChild(themeColor);
    }
    themeColor.setAttribute('content', progress.theme === 'dark' ? '#11161c' : '#f5f6f8');
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    if (!supabaseEnabled) return undefined;
    let mounted = true;
    let subscription = null;
    getSupabase().then((supabase) => {
      if (!supabase || !mounted) {
        if (mounted) setAuthReady(true);
        return;
      }
      supabase.auth.getSession().then(({ data }) => {
        if (!mounted) return;
        setUser(data.session?.user || null);
        setAuthReady(true);
      }).catch(() => {
        if (mounted) setAuthReady(true);
      });
      const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
        setUser(session?.user || null);
        syncReady.current = false;
      });
      subscription = listener.subscription;
    });
    return () => {
      mounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!supabaseEnabled || !user) {
      syncReady.current = false;
      return;
    }
    let cancelled = false;
    setSyncStatus('syncing');
    (async () => {
      const supabase = await getSupabase();
      if (!supabase || cancelled) return;
      const { data, error } = await supabase
        .from('progress')
        .select('data')
        .eq('user_id', user.id)
        .maybeSingle();
      if (cancelled) return;
      if (error) {
        setSyncStatus('error');
        syncReady.current = true;
        return;
      }
      if (data?.data && typeof data.data === 'object' && !Array.isArray(data.data)) {
        setProgress((local) => mergeProgress(local, data.data));
        syncReady.current = true;
        setSyncStatus('synced');
      } else {
        const { error: upsertError } = await supabase.from('progress').upsert({
          user_id: user.id,
          data: progressRef.current,
          updated_at: new Date().toISOString(),
        });
        if (cancelled) return;
        syncReady.current = true;
        setSyncStatus(upsertError ? 'error' : 'synced');
      }
    })();
    return () => { cancelled = true; };
  }, [user]);

  useEffect(() => {
    if (!supabaseEnabled || !user || !syncReady.current) return undefined;
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      const supabase = await getSupabase();
      if (!supabase) return;
      setSyncStatus('syncing');
      const { error } = await supabase.from('progress').upsert({
        user_id: user.id,
        data: progress,
        updated_at: new Date().toISOString(),
      });
      setSyncStatus(error ? 'error' : 'synced');
    }, 700);
    return () => clearTimeout(saveTimer.current);
  }, [progress, user]);

  const update = useCallback((recipe) => {
    setProgress((prev) => (typeof recipe === 'function' ? recipe(prev) : { ...prev, ...recipe }));
  }, []);

  const setLevel = useCallback((level) => update({ level }), [update]);
  const toggleTheme = useCallback(() => update((p) => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' })), [update]);
  const toggleScript = useCallback(() => update((p) => ({ ...p, script: p.script === 'romaji' ? 'jp' : 'romaji' })), [update]);
  const setSpeed = useCallback((speed) => update({ speed }), [update]);
  const setAutoRead = useCallback((autoRead) => update({ autoRead }), [update]);
  const toggleKanji = useCallback(() => update((p) => ({ ...p, showKanji: !p.showKanji })), [update]);
  const markKanjiLearned = useCallback((level, kanji) => update((p) => ({
    ...p,
    kanjiLearned: {
      ...p.kanjiLearned,
      [level]: { ...p.kanjiLearned?.[level], [kanji]: true },
    },
  })), [update]);

  const markVisited = useCallback((level, n) => {
    update((p) => ({
      ...p,
      visited: { ...p.visited, [level]: { ...p.visited[level], [n]: true } },
      last: { ...p.last, [level]: n },
    }));
  }, [update]);

  const saveQuiz = useCallback((level, n, score, picks) => {
    update((p) => ({
      ...p,
      quiz: { ...p.quiz, [level]: { ...p.quiz[level], [n]: score } },
      picks: { ...p.picks, [level]: { ...p.picks[level], [n]: picks } },
      visited: { ...p.visited, [level]: { ...p.visited[level], [n]: true } },
      last: { ...p.last, [level]: n },
    }));
  }, [update]);

  const setBookLesson = useCallback((level, n) => {
    update((p) => ({ ...p, book: { ...p.book, [level]: n } }));
  }, [update]);

  const toggleFav = useCallback((key, legacyKey = null) => {
    update((p) => {
      const fav = { ...p.fav };
      if (fav[key] || (legacyKey && fav[legacyKey])) {
        delete fav[key];
        if (legacyKey) delete fav[legacyKey];
      } else {
        fav[key] = true;
      }
      return { ...p, fav };
    });
  }, [update]);

  const setKnown = useCallback((key, value, legacyKey = null) => {
    update((p) => {
      const known = { ...p.known };
      if (value) {
        known[key] = true;
        if (legacyKey) delete known[legacyKey];
      } else {
        delete known[key];
        if (legacyKey) delete known[legacyKey];
      }
      return { ...p, known };
    });
  }, [update]);

  const touchStreak = useCallback(() => {
    update((p) => {
      const today = new Date().toDateString();
      const current = p.streak || { last: null, count: 0 };
      if (current.last === today) return p;
      const yesterday = new Date(Date.now() - 864e5).toDateString();
      return {
        ...p,
        streak: {
          last: today,
          count: current.last === yesterday ? (current.count || 0) + 1 : 1,
        },
      };
    });
  }, [update]);

  const resetProgress = useCallback(() => {
    setProgress((p) => ({ ...defaultProgress(), level: p.level, theme: p.theme }));
  }, []);

  const signInWithEmail = useCallback(async (email) => {
    if (!supabaseEnabled) return { error: new Error('Supabase is not configured') };
    const supabase = await getSupabase();
    if (!supabase) return { error: new Error('Supabase client could not load') };
    return supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth` },
    });
  }, []);

  const signInWithGoogle = useCallback(async () => {
    if (!supabaseEnabled) return { error: new Error('Supabase is not configured') };
    const supabase = await getSupabase();
    if (!supabase) return { error: new Error('Supabase client could not load') };
    return supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth` },
    });
  }, []);

  const signOut = useCallback(async () => {
    if (supabaseEnabled) {
      const supabase = await getSupabase();
      if (supabase) await supabase.auth.signOut();
    }
    setUser(null);
  }, []);

  const value = useMemo(() => ({
    progress,
    user,
    authReady,
    syncStatus,
    supabaseEnabled,
    setLevel,
    toggleTheme,
    toggleScript,
    setSpeed,
    setAutoRead,
    toggleKanji,
    markKanjiLearned,
    markVisited,
    saveQuiz,
    setBookLesson,
    toggleFav,
    setKnown,
    touchStreak,
    resetProgress,
    signInWithEmail,
    signInWithGoogle,
    signOut,
  }), [progress, user, authReady, syncStatus, setLevel, toggleTheme, toggleScript, setSpeed, setAutoRead, toggleKanji, markKanjiLearned, markVisited, saveQuiz, setBookLesson, toggleFav, setKnown, touchStreak, resetProgress, signInWithEmail, signInWithGoogle, signOut]);

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider');
  return ctx;
}
