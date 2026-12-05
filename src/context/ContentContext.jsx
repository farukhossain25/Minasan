import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { N5, N4 } from '../data/lessons';
import { KANJI } from '../data/kanji';
import { HIRAGANA, KATAKANA } from '../data/kana';
import { getSupabase, supabaseEnabled } from '../lib/supabase';
import { contentId, filterHiddenLesson, isContentHidden } from '../lib/contentVisibility';

export const CONTENT_CACHE_KEY = 'minasan_content_cache_v1';
export const CONTENT_STORAGE_KEY = 'minasan_admin_content_v1';
export const ONBOARDING_STORAGE_KEY = 'minasan_onboarding_v1';

export const DEFAULT_PREFECTURES = [
  {
    id: 'tokyo',
    slug: 'tokyo',
    nameBn: 'টোকিও',
    nameEn: 'Tokyo',
    nameJp: '東京',
    descriptionBn: 'নিয়ন আলো, ব্যস্ত শিনজুকু ও আধুনিক জাপানের প্রাণকেন্দ্র।',
    videoUrl: '',
    videos: [],
    scene: 'tokyo',
    accent: '#ef476f',
    sortOrder: 1,
    active: true,
  },
  {
    id: 'kyoto',
    slug: 'kyoto',
    nameBn: 'কিয়োটো',
    nameEn: 'Kyoto',
    nameJp: '京都',
    descriptionBn: 'টোরি গেট, প্যাগোডা, সাকুরা ও পুরোনো জাপানের শান্ত সৌন্দর্য।',
    videoUrl: '',
    videos: [],
    scene: 'kyoto',
    accent: '#e76f51',
    sortOrder: 2,
    active: true,
  },
];

export const DEFAULT_SETTINGS = {
  heroTitle: 'জাপানি শেখার\nনতুন অভিজ্ঞতা।',
  heroSubtitle: 'Minna no Nihongo-র N5 ও N4—বাংলা অর্থ, কানা, কাঞ্জি, অডিও ও অনুশীলন। তোমার লেভেল বেছে নাও, আজ থেকেই শুরু করো।',
  onboardingEnabled: true,
  mockTest: {
    questionCount: 30,
    durationMinutes: 30,
    passMark: 70,
    difficulty: 'hard',
  },
};

const DOCUMENT_KEYS = ['lessons', 'kana', 'kanji', 'prefectures', 'settings', 'mock_questions', 'hidden_content'];
const ContentContext = createContext(null);

const DEFAULT_KANA = { h: HIRAGANA, k: KATAKANA };

const bundled = {
  lessons: { N5, N4 },
  kana: DEFAULT_KANA,
  kanji: KANJI,
  prefectures: DEFAULT_PREFECTURES,
  settings: DEFAULT_SETTINGS,
  mockQuestions: [],
  hiddenItems: [],
};

function plainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function safeUrl(value) {
  const text = String(value || '').trim();
  if (!text) return '';
  if (/^\/(?!\/)/.test(text)) return text;
  try {
    const url = new URL(text);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

function safeAccent(value, fallback = '#ef476f') {
  const text = String(value || '').trim();
  return /^#[0-9a-f]{6}$/i.test(text) ? text : fallback;
}

function validLessons(value) {
  if (!plainObject(value)) return null;
  const result = {};
  let found = false;
  for (const level of ['N5', 'N4']) {
    if (!Array.isArray(value[level])) continue;
    found = true;
    result[level] = value[level].filter((lesson) => plainObject(lesson) && Number.isFinite(Number(lesson.n))).map((lesson) => ({
      ...lesson,
      n: Number(lesson.n),
      v: Array.isArray(lesson.v) ? lesson.v.filter((word) => Array.isArray(word)) : [],
      g: Array.isArray(lesson.g) ? lesson.g.filter((row) => Array.isArray(row)) : [],
      s: Array.isArray(lesson.s) ? lesson.s.filter((row) => Array.isArray(row)) : [],
      d: Array.isArray(lesson.d) ? lesson.d.filter((row) => Array.isArray(row)) : [],
      q: Array.isArray(lesson.q) ? lesson.q.filter((row) => Array.isArray(row) && Array.isArray(row[1])) : [],
    }));
  }
  return found ? result : null;
}

export function validKana(value) {
  if (!plainObject(value)) return null;
  const result = {};
  let found = false;
  for (const script of ['h', 'k']) {
    if (!Array.isArray(value[script])) continue;
    found = true;
    const seen = new Set();
    result[script] = value[script]
      .filter((entry) => Array.isArray(entry) && typeof entry[0] === 'string' && entry[0].trim())
      .map((entry) => [entry[0].trim(), String(entry[1] || '').trim()])
      .filter(([char]) => {
        if (seen.has(char)) return false;
        seen.add(char);
        return true;
      });
  }
  return found ? result : null;
}

function validKanji(value) {
  if (!plainObject(value)) return null;
  const result = {};
  let found = false;
  for (const level of ['N5', 'N4']) {
    if (!Array.isArray(value[level])) continue;
    found = true;
    result[level] = value[level]
      .filter((item) => plainObject(item) && typeof item.k === 'string' && item.k.trim())
      .map((item) => ({
        k: item.k.trim(),
        bn: String(item.bn || ''),
        en: Array.isArray(item.en) ? item.en.map(String) : [],
        kun: Array.isArray(item.kun) ? item.kun.map(String) : [],
        on: Array.isArray(item.on) ? item.on.map(String) : [],
        stroke: Math.max(0, Math.floor(Number(item.stroke) || 0)),
      }));
  }
  return found ? result : null;
}

function normalizeVideos(item) {
  const source = Array.isArray(item.videos) ? item.videos : [];
  const videos = source
    .filter(plainObject)
    .map((video, index) => ({
      id: String(video.id || `video-${index + 1}`),
      title: String(video.title || `ভিডিও ${index + 1}`),
      url: safeUrl(video.url),
    }))
    .filter((video) => video.url);
  const legacyUrl = safeUrl(item.videoUrl);
  if (legacyUrl && !videos.some((video) => video.url === legacyUrl)) {
    videos.unshift({ id: 'main', title: 'পরিচয় ভিডিও', url: legacyUrl });
  }
  return videos;
}

export function validPrefectures(value) {
  if (!Array.isArray(value)) return null;
  return value
    .filter((item) => plainObject(item) && typeof item.id === 'string' && item.id.trim())
    .map((item, index) => {
      const videos = normalizeVideos(item);
      return {
        id: item.id.trim(),
        slug: String(item.slug || item.id).trim() || item.id.trim(),
        nameBn: String(item.nameBn || item.nameEn || item.id).trim(),
        nameEn: String(item.nameEn || item.nameBn || item.id).trim(),
        nameJp: String(item.nameJp || '').trim(),
        descriptionBn: String(item.descriptionBn || '').trim(),
        videoUrl: videos[0]?.url || '',
        videos,
        scene: ['tokyo', 'kyoto', 'fuji', 'custom'].includes(item.scene) ? item.scene : 'fuji',
        accent: safeAccent(item.accent),
        sortOrder: Number.isFinite(Number(item.sortOrder)) ? Number(item.sortOrder) : index + 1,
        active: item.active !== false,
      };
    })
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function validSettings(value) {
  if (!plainObject(value)) return null;
  const mock = plainObject(value.mockTest) ? value.mockTest : {};
  return {
    ...DEFAULT_SETTINGS,
    ...value,
    heroTitle: String(value.heroTitle || DEFAULT_SETTINGS.heroTitle),
    heroSubtitle: String(value.heroSubtitle || DEFAULT_SETTINGS.heroSubtitle),
    onboardingEnabled: value.onboardingEnabled !== false,
    mockTest: {
      ...DEFAULT_SETTINGS.mockTest,
      ...mock,
      questionCount: Math.max(5, Math.min(100, Math.floor(Number(mock.questionCount)) || DEFAULT_SETTINGS.mockTest.questionCount)),
      durationMinutes: Math.max(1, Math.min(180, Math.floor(Number(mock.durationMinutes)) || DEFAULT_SETTINGS.mockTest.durationMinutes)),
      passMark: Math.max(1, Math.min(100, Math.floor(Number(mock.passMark)) || DEFAULT_SETTINGS.mockTest.passMark)),
      difficulty: ['standard', 'hard'].includes(mock.difficulty) ? mock.difficulty : 'hard',
    },
  };
}

export function validMockQuestions(value) {
  if (!Array.isArray(value)) return null;
  return value
    .filter((item) => plainObject(item) && typeof item.prompt === 'string' && item.prompt.trim() && Array.isArray(item.options))
    .map((item, index) => {
      const options = item.options.map(String).filter(Boolean).slice(0, 6);
      const answer = Math.max(0, Math.min(options.length - 1, Math.floor(Number(item.answer)) || 0));
      return {
        id: String(item.id || `custom-${index + 1}`),
        level: ['N5', 'N4', 'both'].includes(item.level) ? item.level : 'both',
        category: String(item.category || '特別'),
        prompt: item.prompt.trim(),
        options,
        answer,
        explanation: String(item.explanation || ''),
        source: String(item.source || 'Admin question bank'),
      };
    })
    .filter((item) => item.options.length >= 2);
}

export function validHiddenItems(value) {
  if (!Array.isArray(value)) return null;
  return [...new Set(value.map((item) => String(item || '').trim()).filter(Boolean))];
}

function applyDocuments(documents) {
  const lessons = validLessons(documents?.lessons);
  const kana = validKana(documents?.kana);
  const kanji = validKanji(documents?.kanji);
  const prefectures = validPrefectures(documents?.prefectures);
  const settings = validSettings(documents?.settings);
  const mockQuestions = validMockQuestions(documents?.mock_questions);
  const hiddenItems = validHiddenItems(documents?.hidden_content);
  return {
    lessons: {
      N5: lessons?.N5 ?? N5,
      N4: lessons?.N4 ?? N4,
    },
    kana: {
      h: kana?.h ?? HIRAGANA,
      k: kana?.k ?? KATAKANA,
    },
    kanji: {
      N5: kanji?.N5 ?? KANJI.N5,
      N4: kanji?.N4 ?? KANJI.N4,
    },
    prefectures: prefectures ?? DEFAULT_PREFECTURES,
    settings: settings ?? DEFAULT_SETTINGS,
    mockQuestions: mockQuestions ?? [],
    hiddenItems: hiddenItems ?? [],
  };
}

function normalizeDocument(key, value) {
  if (key === 'lessons') return validLessons(value);
  if (key === 'kana') return validKana(value);
  if (key === 'kanji') return validKanji(value);
  if (key === 'prefectures') return validPrefectures(value);
  if (key === 'settings') return validSettings(value);
  if (key === 'mock_questions') return validMockQuestions(value);
  if (key === 'hidden_content') return validHiddenItems(value);
  return null;
}

function readJson(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || 'null');
    return plainObject(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function readLocalOverrides() {
  const raw = readJson(CONTENT_STORAGE_KEY);
  if (!raw) return {};
  const source = plainObject(raw.documents) ? raw.documents : raw;
  const result = {};
  DOCUMENT_KEYS.forEach((key) => {
    if (source[key] !== undefined) {
      const normalized = normalizeDocument(key, source[key]);
      if (normalized !== null) result[key] = normalized;
    }
  });
  return result;
}

function readCloudCache() {
  const raw = readJson(CONTENT_CACHE_KEY);
  if (!raw) return {};
  const result = {};
  DOCUMENT_KEYS.forEach((key) => {
    if (raw[key] !== undefined) {
      const normalized = normalizeDocument(key, raw[key]);
      if (normalized !== null) result[key] = normalized;
    }
  });
  return result;
}

function persistLocalOverrides(overrides) {
  try {
    localStorage.setItem(CONTENT_STORAGE_KEY, JSON.stringify({ version: 1, updatedAt: new Date().toISOString(), documents: overrides }));
    window.dispatchEvent(new CustomEvent('minasan-content-updated'));
  } catch {
    // Large lesson edits can exceed a browser's localStorage quota. The
    // in-memory state still updates and the admin can export a JSON backup.
  }
}

export function cloudWriteWarning(error) {
  const message = String(error?.message || 'Unknown Supabase error');
  if (/permission denied|row-level security/i.test(message)) {
    return 'Saved on this device; cloud sync needs a signed-in Supabase admin (app_metadata.role = admin).';
  }
  return `Saved on this device; cloud sync failed: ${message}`;
}

function primaryVideo(prefecture) {
  if (!prefecture) return '';
  return prefecture.videos?.[0]?.url || safeUrl(prefecture.videoUrl);
}

export function ContentProvider({ children }) {
  const [remoteDocs, setRemoteDocs] = useState(readCloudCache);
  const [localDocs, setLocalDocs] = useState(readLocalOverrides);
  const [cloudLoading, setCloudLoading] = useState(supabaseEnabled);

  const refresh = useCallback(async () => {
    if (!supabaseEnabled) {
      setCloudLoading(false);
      return { ok: true, source: 'local' };
    }
    const supabase = await getSupabase();
    if (!supabase) {
      setCloudLoading(false);
      return { ok: false, error: 'Supabase client could not load' };
    }
    const { data, error } = await supabase.from('content_documents').select('key,data');
    if (error || !Array.isArray(data)) {
      setCloudLoading(false);
      return { ok: false, error: error?.message || 'Content could not be loaded' };
    }
    const documents = {};
    data.forEach((row) => {
      if (!DOCUMENT_KEYS.includes(row.key)) return;
      const normalized = normalizeDocument(row.key, row.data);
      if (normalized !== null) documents[row.key] = normalized;
    });
    setRemoteDocs(documents);
    setCloudLoading(false);
    try { localStorage.setItem(CONTENT_CACHE_KEY, JSON.stringify(documents)); } catch { /* cache is optional */ }
    return { ok: true, source: 'cloud' };
  }, []);
  useEffect(() => { refresh(); }, [refresh]);

  useEffect(() => {
    const sync = () => {
      setRemoteDocs(readCloudCache());
      setLocalDocs(readLocalOverrides());
    };
    window.addEventListener('storage', sync);
    window.addEventListener('minasan-content-updated', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('minasan-content-updated', sync);
    };
  }, []);

  const documents = useMemo(() => ({ ...remoteDocs, ...localDocs }), [remoteDocs, localDocs]);
  const content = useMemo(() => applyDocuments(documents), [documents]);

  const saveDocuments = useCallback(async (nextDocuments) => {
    const normalizedUpdates = {};
    Object.entries(nextDocuments || {}).forEach(([key, value]) => {
      if (!DOCUMENT_KEYS.includes(key)) return;
      const normalized = normalizeDocument(key, value);
      if (normalized !== null) normalizedUpdates[key] = normalized;
    });
    if (!Object.keys(normalizedUpdates).length) return { ok: false, error: 'No valid content supplied' };

    const nextLocal = { ...localDocs, ...normalizedUpdates };
    setLocalDocs(nextLocal);
    persistLocalOverrides(nextLocal);

    if (!supabaseEnabled) return { ok: true, source: 'local' };
    const supabase = await getSupabase();
    if (!supabase) return { ok: true, source: 'local', warning: 'Saved on this device; Supabase is unavailable' };
    const rows = Object.entries(normalizedUpdates).map(([key, data]) => ({ key, data, updated_at: new Date().toISOString() }));
    const { error } = await supabase.from('content_documents').upsert(rows);
    if (error) return { ok: true, source: 'local', warning: cloudWriteWarning(error) };
    const nextRemote = { ...remoteDocs, ...normalizedUpdates };
    setRemoteDocs(nextRemote);
    try { localStorage.setItem(CONTENT_CACHE_KEY, JSON.stringify(nextRemote)); } catch { /* cache is optional */ }
    return { ok: true, source: 'cloud' };
  }, [localDocs, remoteDocs]);

  const saveDocument = useCallback((key, data) => saveDocuments({ [key]: data }), [saveDocuments]);

  const resetDocument = useCallback(async (key) => {
    if (!DOCUMENT_KEYS.includes(key)) return { ok: false, error: 'Unknown document' };
    const nextLocal = { ...localDocs };
    delete nextLocal[key];
    setLocalDocs(nextLocal);
    persistLocalOverrides(nextLocal);
    return { ok: true };
  }, [localDocs]);

  const importDocuments = useCallback(async (value) => {
    const source = plainObject(value?.documents) ? value.documents : value;
    if (!plainObject(source)) return { ok: false, error: 'JSON must contain a documents object' };
    const accepted = {};
    DOCUMENT_KEYS.forEach((key) => {
      if (source[key] !== undefined) {
        const normalized = normalizeDocument(key, source[key]);
        if (normalized !== null) accepted[key] = normalized;
      }
    });
    if (!Object.keys(accepted).length) return { ok: false, error: 'No supported Minasan content found' };
    return saveDocuments(accepted);
  }, [saveDocuments]);

  const exportDocuments = useCallback(() => JSON.stringify({
    app: 'Minasan',
    version: 1,
    exportedAt: new Date().toISOString(),
    documents: { ...remoteDocs, ...localDocs },
  }, null, 2), [remoteDocs, localDocs]);

  const source = Object.keys(localDocs).length ? 'local' : (Object.keys(remoteDocs).length ? 'cloud' : 'bundled');
  const value = useMemo(() => ({
    ...content,
    documents,
    source,
    loading: cloudLoading,
    cloudEnabled: supabaseEnabled,
    refresh,
    saveDocument,
    saveDocuments,
    resetDocument,
    importDocuments,
    exportDocuments,
    activePrefectures: content.prefectures.filter((item) => item.active),
  }), [content, documents, source, cloudLoading, refresh, saveDocument, saveDocuments, resetDocument, importDocuments, exportDocuments]);

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent() {
  const context = useContext(ContentContext);
  if (!context) throw new Error('useContent must be used inside ContentProvider');
  return context;
}

export { bundled as BUNDLED_CONTENT, contentId, filterHiddenLesson, isContentHidden };
