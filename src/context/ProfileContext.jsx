import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useProgress } from './ProgressContext';
import { getSupabase, supabaseEnabled } from '../lib/supabase';

const STORAGE_KEY = 'minasan_profile_v1';
const ProfileContext = createContext(null);
const EMPTY = { displayName: '', avatarUrl: '', destinationId: '', avatarRemoved: false };
const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGES = new Set(['image/jpeg', 'image/png', 'image/webp']);

function safeAvatarUrl(value) {
  const url = String(value || '').trim();
  if (/^data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(url)) return url;
  return /^https:\/\//i.test(url) ? url : '';
}

function profileKey(user) {
  return user?.id ? `${STORAGE_KEY}:${user.id}` : STORAGE_KEY;
}

function isEmpty(profile) {
  return !profile.displayName && !profile.avatarUrl && !profile.destinationId && !profile.avatarRemoved;
}

function readProfile(key = STORAGE_KEY) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || 'null');
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return EMPTY;
    return {
      displayName: typeof parsed.displayName === 'string' ? parsed.displayName.slice(0, 80) : '',
      avatarUrl: safeAvatarUrl(parsed.avatarUrl),
      destinationId: typeof parsed.destinationId === 'string' ? parsed.destinationId : '',
      // Keep an explicit removal local so a stale provider photo cannot
      // reappear while an offline/failed cloud metadata update catches up.
      avatarRemoved: parsed.avatarRemoved === true,
    };
  } catch {
    return EMPTY;
  }
}

function persist(profile, key = STORAGE_KEY) {
  try {
    localStorage.setItem(key, JSON.stringify(profile));
    window.dispatchEvent(new CustomEvent('minasan-profile-updated', { detail: { key } }));
  } catch {
    /* in-memory profile still works when storage is full or unavailable */
  }
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => { URL.revokeObjectURL(url); resolve(image); };
    image.onerror = () => { URL.revokeObjectURL(url); reject(new Error('image')); };
    image.src = url;
  });
}

function canvasBlob(canvas) {
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.84));
}

async function resizeAvatar(file) {
  const image = await loadImage(file);
  const side = 420;
  const scale = Math.min(1, side / Math.max(image.naturalWidth || image.width, image.naturalHeight || image.height));
  const width = Math.max(1, Math.round((image.naturalWidth || image.width) * scale));
  const height = Math.max(1, Math.round((image.naturalHeight || image.height) * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('canvas');
  context.fillStyle = '#f5f6f8';
  context.fillRect(0, 0, width, height);
  context.drawImage(image, 0, 0, width, height);
  const blob = await canvasBlob(canvas);
  if (!blob) throw new Error('image');
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('image'));
    reader.readAsDataURL(blob);
  });
  return { blob, dataUrl };
}

export function ProfileProvider({ children }) {
  const { user } = useProgress();
  const [profile, setProfile] = useState(readProfile);
  const userRef = useRef(user);
  const profileRef = useRef(profile);
  userRef.current = user;
  profileRef.current = profile;

  useEffect(() => {
    const sync = () => setProfile(readProfile(profileKey(userRef.current)));
    window.addEventListener('storage', sync);
    window.addEventListener('minasan-profile-updated', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('minasan-profile-updated', sync);
    };
  }, []);

  useEffect(() => {
    const key = profileKey(user);
    let next = readProfile(key);
    if (user) {
      // A guest profile belongs to this device and can be adopted once. After
      // that, every account has its own key so shared devices do not leak one
      // learner's name or photo into another learner's session.
      if (isEmpty(next)) {
        const guest = readProfile();
        if (!isEmpty(guest)) next = guest;
      }
      const metadata = user.user_metadata || {};
      next = {
        displayName: next.displayName || String(metadata.full_name || metadata.name || '').slice(0, 80),
        // Provider photos stay a dynamic fallback instead of being copied into
        // device storage. If the account photo changes on another device, the
        // refreshed auth metadata is reflected here; a local upload still wins.
        avatarUrl: next.avatarUrl,
        destinationId: next.destinationId || (typeof metadata.destination_id === 'string' ? metadata.destination_id : ''),
        avatarRemoved: next.avatarRemoved === true,
      };
    }
    setProfile(next);
    if (user && !isEmpty(next)) persist(next, key);
  }, [user]);

  const saveProfile = useCallback(async (patch) => {
    const base = profileRef.current;
    const { cloudAvatarUrl: _cloudAvatarUrl, ...profilePatch } = patch;
    const nextAvatar = patch.avatarUrl !== undefined ? safeAvatarUrl(patch.avatarUrl) : safeAvatarUrl(base.avatarUrl);
    const next = {
      ...base,
      ...profilePatch,
      displayName: String(patch.displayName ?? base.displayName).trim().slice(0, 80),
      avatarUrl: nextAvatar,
      destinationId: String(patch.destinationId ?? base.destinationId ?? ''),
      avatarRemoved: patch.avatarUrl !== undefined ? !nextAvatar : base.avatarRemoved === true,
    };
    profileRef.current = next;
    setProfile(next);
    persist(next, profileKey(userRef.current));
    const currentUser = userRef.current;
    if (!currentUser || !supabaseEnabled) return { ok: true, source: 'local' };
    const supabase = await getSupabase();
    if (!supabase) return { ok: true, source: 'local', warning: 'Saved on this device; Supabase is unavailable.' };
    const metadata = {
      full_name: next.displayName,
      destination_id: next.destinationId,
    };
    // Null clears the old cloud photo when the learner removes it. A local
    // data URL is deliberately kept out of the auth metadata.
    if (patch.cloudAvatarUrl !== undefined) {
      metadata.avatar_url = patch.cloudAvatarUrl || null;
    } else if (patch.avatarUrl !== undefined) {
      metadata.avatar_url = next.avatarUrl && !next.avatarUrl.startsWith('data:') ? next.avatarUrl : null;
    } else if (base.avatarUrl && !base.avatarUrl.startsWith('data:')) {
      metadata.avatar_url = base.avatarUrl;
    }
    const { error } = await supabase.auth.updateUser({ data: metadata });
    if (error) return { ok: true, source: 'local', warning: `Saved on this device; profile sync failed: ${error.message}` };
    return { ok: true, source: 'cloud' };
  }, []);

  const uploadAvatar = useCallback(async (file) => {
    if (!file) return { ok: false, error: 'No image selected' };
    if (!ALLOWED_IMAGES.has(file.type)) return { ok: false, error: 'শুধু JPG, PNG বা WebP ছবি ব্যবহার করো' };
    if (file.size > MAX_AVATAR_BYTES) return { ok: false, error: 'ছবির আকার 5 MB-এর কম হতে হবে' };
    let resized;
    try {
      resized = await resizeAvatar(file);
    } catch {
      return { ok: false, error: 'ছবি আপলোড করা যায়নি' };
    }
    const localAvatarUrl = resized.dataUrl;
    let cloudAvatarUrl;
    let warning = '';
    const currentUser = userRef.current;
    if (currentUser && supabaseEnabled) {
      const supabase = await getSupabase();
      if (supabase) {
        const path = `${currentUser.id}/avatar.jpg`;
        const { error } = await supabase.storage.from('avatars').upload(path, resized.blob, {
          cacheControl: '3600',
          upsert: true,
          contentType: 'image/jpeg',
        });
        if (error) warning = 'ছবিটি এই ডিভাইসে সংরক্ষিত হয়েছে; ক্লাউড আপলোড ব্যর্থ হয়েছে।';
        else {
          const { data } = supabase.storage.from('avatars').getPublicUrl(path);
          cloudAvatarUrl = `${data.publicUrl}?v=${Date.now()}`;
        }
      }
    }
    // Keep a data URL locally so the selected photo remains visible offline;
    // the public URL is synced to the account for the learner's other devices.
    const result = await saveProfile({
      avatarUrl: localAvatarUrl,
      ...(cloudAvatarUrl ? { cloudAvatarUrl } : {}),
    });
    return { ok: true, avatarUrl: localAvatarUrl, warning: warning || result.warning || '' };
  }, [saveProfile]);

  const removeAvatar = useCallback(async () => {
    const currentUser = userRef.current;
    if (currentUser && supabaseEnabled) {
      const supabase = await getSupabase();
      if (supabase) {
        try { await supabase.storage.from('avatars').remove([`${currentUser.id}/avatar.jpg`]); } catch { /* metadata is still cleared */ }
      }
    }
    return saveProfile({ avatarUrl: '' });
  }, [saveProfile]);

  const providerAvatar = typeof user?.user_metadata?.avatar_url === 'string' && /^https:\/\//i.test(user.user_metadata.avatar_url)
    ? user.user_metadata.avatar_url
    : '';
  const displayName = profile.displayName
    || String(user?.user_metadata?.full_name || user?.user_metadata?.name || '').trim()
    || (user?.email ? user.email.split('@')[0] : '');
  const avatarUrl = profile.avatarUrl || (profile.avatarRemoved ? '' : providerAvatar);

  const value = useMemo(() => ({
    ...profile,
    displayName,
    avatarUrl,
    saveProfile,
    uploadAvatar,
    removeAvatar,
  }), [profile, displayName, avatarUrl, saveProfile, uploadAvatar, removeAvatar]);

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (!context) throw new Error('useProfile must be used inside ProfileProvider');
  return context;
}

export { STORAGE_KEY as PROFILE_STORAGE_KEY };
