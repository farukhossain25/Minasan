import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ONBOARDING_STORAGE_KEY } from './ContentContext';

const OnboardingContext = createContext(null);
const EMPTY = {
  version: 1,
  prefectureId: null,
  selectedAt: null,
  videoCompleted: false,
  completedAt: null,
  completionReason: null,
};

function readOnboarding() {
  try {
    const parsed = JSON.parse(localStorage.getItem(ONBOARDING_STORAGE_KEY) || 'null');
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return EMPTY;
    return {
      ...EMPTY,
      prefectureId: typeof parsed.prefectureId === 'string' && parsed.prefectureId ? parsed.prefectureId : null,
      selectedAt: typeof parsed.selectedAt === 'string' ? parsed.selectedAt : null,
      videoCompleted: parsed.videoCompleted === true,
      completedAt: typeof parsed.completedAt === 'string' ? parsed.completedAt : null,
      completionReason: ['video', 'no-video', 'video-error', 'disabled'].includes(parsed.completionReason)
        ? parsed.completionReason
        : null,
    };
  } catch {
    return EMPTY;
  }
}

function persist(value) {
  try {
    localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent('minasan-onboarding-updated'));
  } catch {
    /* the current session still works when storage is unavailable */
  }
}

export function OnboardingProvider({ children }) {
  const [state, setState] = useState(readOnboarding);

  useEffect(() => {
    const sync = () => setState(readOnboarding());
    window.addEventListener('storage', sync);
    window.addEventListener('minasan-onboarding-updated', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('minasan-onboarding-updated', sync);
    };
  }, []);

  const selectPrefecture = useCallback((prefectureId) => {
    if (!prefectureId) return;
    const next = {
      version: 1,
      prefectureId,
      selectedAt: new Date().toISOString(),
      videoCompleted: false,
      completedAt: null,
      completionReason: null,
    };
    setState(next);
    persist(next);
  }, []);

  const completeVideo = useCallback((reason = 'video') => {
    if (!state.prefectureId) return;
    const next = {
      ...state,
      videoCompleted: reason === 'video',
      completedAt: new Date().toISOString(),
      completionReason: reason,
    };
    setState(next);
    persist(next);
  }, [state]);

  const resetOnboarding = useCallback(() => {
    setState(EMPTY);
    try {
      localStorage.removeItem(ONBOARDING_STORAGE_KEY);
      window.dispatchEvent(new CustomEvent('minasan-onboarding-updated'));
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo(() => ({
    ...state,
    complete: Boolean(state.prefectureId && state.completedAt),
    selectPrefecture,
    completeVideo,
    resetOnboarding,
  }), [state, selectPrefecture, completeVideo, resetOnboarding]);

  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>;
}

export function useOnboarding() {
  const context = useContext(OnboardingContext);
  if (!context) throw new Error('useOnboarding must be used inside OnboardingProvider');
  return context;
}
