import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { defaultProgress, loadProgress, saveProgress } from '../lib/utils';
import { getSupabase, supabaseEnabled } from '../lib/supabase';

const ProgressContext = createContext(null);

function mergeProgress(local, remote) {
  if (!remote) return local;
  const mergeMap = (a = {}, b = {}) => ({ ...a, ...b });
  const streak = (remote.streak?.count || 0) >= (local.streak?.count || 0) ? remote.streak : local.streak;
  return {
    ...local,
    ...remote,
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
    fav: mergeMap(local.fav, remote.fav),
    known: mergeMap(local.known, remote.known),
    kanjiLearned: {
      N5: mergeMap(local.kanjiLearned?.N5, remote.kanjiLearned?.N5),
      N4: mergeMap(local.kanjiLearned?.N4, remote.kanjiLearned?.N4),
    },
    streak,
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
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', progress.theme === 'dark' ? '#202631' : '#e3e8ef');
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
      if (data?.data) {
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

  const toggleFav = useCallback((key) => {
    update((p) => {
      const fav = { ...p.fav };
      if (fav[key]) delete fav[key];
      else fav[key] = true;
      return { ...p, fav };
    });
  }, [update]);

  const setKnown = useCallback((key, value) => {
    update((p) => {
      const known = { ...p.known };
      if (value) known[key] = true;
      else delete known[key];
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
      options: { emailRedirectTo: window.location.origin },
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
