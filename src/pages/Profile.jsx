import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Camera, Check, CheckCircle2, Cloud, Globe2, ImagePlus, Languages, LogIn, LogOut,
  MapPin, Save, ShieldCheck, Trash2, User, UserRound,
} from 'lucide-react';
import { Breadcrumbs, NeuButton, NeuCard, SectionTitle } from '../components/ui';
import JapanScene3D from '../components/JapanScene3D';
import { useContent } from '../context/ContentContext';
import { useOnboarding } from '../context/OnboardingContext';
import { useProfile } from '../context/ProfileContext';
import { useProgress } from '../context/ProgressContext';
import { useLanguage } from '../i18n/LanguageContext';
import { cn } from '../lib/utils';

function Avatar({ src, name, className }) {
  const initial = String(name || '').trim().charAt(0).toUpperCase() || 'M';
  return src ? (
    <img src={src} alt="" className={cn('rounded-[24px] object-cover', className)} referrerPolicy="no-referrer" />
  ) : (
    <span className={cn('flex items-center justify-center rounded-[24px] bg-accent-fill font-extrabold text-white', className)} aria-hidden="true">{initial}</span>
  );
}

export default function Profile() {
  const { user, signOut } = useProgress();
  const { displayName, avatarUrl, saveProfile, uploadAvatar, removeAvatar } = useProfile();
  const { activePrefectures } = useContent();
  const onboarding = useOnboarding();
  const { language, languages, setLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const fileRef = useRef(null);
  const [name, setName] = useState(displayName);
  const [destinationId, setDestinationId] = useState(onboarding.prefectureId || activePrefectures[0]?.id || '');
  const [busy, setBusy] = useState('');
  const [notice, setNotice] = useState(null);
  const current = useMemo(
    () => activePrefectures.find((item) => item.id === (onboarding.prefectureId || destinationId)) || activePrefectures[0],
    [activePrefectures, onboarding.prefectureId, destinationId],
  );
  const email = typeof user?.email === 'string' ? user.email : '';

  useEffect(() => { setName(displayName); }, [displayName]);
  useEffect(() => {
    if (onboarding.prefectureId) setDestinationId(onboarding.prefectureId);
  }, [onboarding.prefectureId]);
  useEffect(() => {
    if (location.hash !== '#destination') return;
    const timer = window.setTimeout(() => document.getElementById('destination')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
    return () => window.clearTimeout(timer);
  }, [location.hash]);

  const notify = (message, warning = false) => setNotice({ message, warning });
  const saveName = async () => {
    if (!name.trim()) {
      notify(t('নাম লিখো'), true);
      return;
    }
    setBusy('name');
    const result = await saveProfile({ displayName: name });
    setBusy('');
    notify(result.warning || t('নাম সংরক্ষিত হয়েছে'), Boolean(result.warning));
  };
  const choosePhoto = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setBusy('photo');
    const result = await uploadAvatar(file);
    setBusy('');
    notify(result.ok ? (result.warning || t('ছবি সংরক্ষিত হয়েছে')) : result.error, !result.ok || Boolean(result.warning));
  };
  const clearPhoto = async () => {
    setBusy('photo');
    const result = await removeAvatar();
    setBusy('');
    notify(result.warning || t('ছবি সরানো হয়েছে'), Boolean(result.warning));
  };
  const changeDestination = async () => {
    if (!destinationId || destinationId === onboarding.prefectureId) {
      await saveProfile({ destinationId });
      notify(t('গন্তব্য সংরক্ষিত হয়েছে'));
      return;
    }
    setBusy('destination');
    await saveProfile({ destinationId });
    onboarding.selectPrefecture(destinationId);
    setBusy('');
    navigate('/');
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Breadcrumbs items={[{ label: t('হোম'), to: '/' }, { label: t('প্রোফাইল') }]} />
      <SectionTitle
        jp="プロフィール"
        bn={t('তোমার শেখার প্রোফাইল')}
        sub={t('এক জায়গা থেকে নাম, ছবি, ভাষা ও গন্তব্য নিয়ন্ত্রণ করো')}
      />
      {notice && (
        <div role={notice.warning ? 'alert' : 'status'} className={cn('rounded-[15px] border p-4 text-sm font-bold', notice.warning ? 'border-accent/30 bg-accent/10 text-accent' : 'border-success/30 bg-success/10 text-success')}>
          {notice.message}
        </div>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-[.95fr_1.05fr]">
        <NeuCard className="relative overflow-hidden">
          <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-accent/10 blur-3xl" />
          <div className="relative flex flex-col items-center text-center">
            <div className="relative">
              <Avatar src={avatarUrl} name={displayName} className="h-28 w-28 border-4 border-[var(--surface)] text-4xl shadow-dialog" />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="absolute -bottom-1 -right-1 flex h-11 w-11 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-accent shadow-sm transition hover:bg-accent-fill hover:text-white"
                aria-label={t('ছবি বদলাও')}
                title={t('ছবি বদলাও')}
              >
                <Camera size={19} />
              </button>
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={choosePhoto} aria-label={t('ছবি আপলোড')} />
            </div>
            <h2 data-no-translate className="mt-4 max-w-full truncate text-2xl font-extrabold">{displayName || t('শিক্ষার্থী')}</h2>
            <p data-no-translate className="subtext mt-1 max-w-full truncate text-sm">{email || t('লগইন ছাড়া এই প্রোফাইল শুধু এই ডিভাইসে থাকবে')}</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <span className="badge badge-accent"><ShieldCheck size={13} /> {user ? t('লগইন করা আছে') : t('লোকাল')}</span>
              {user && <span className="badge"><Cloud size={13} /> {t('সিঙ্ক হয়েছে')}</span>}
            </div>
            <div className="mt-5 grid w-full gap-2 sm:grid-cols-2">
              <NeuButton onClick={() => fileRef.current?.click()} disabled={busy === 'photo'}>
                <ImagePlus size={17} /> {busy === 'photo' ? t('অপেক্ষা করো…') : t('ছবি আপলোড')}
              </NeuButton>
              <NeuButton onClick={clearPhoto} disabled={!avatarUrl || busy === 'photo'} className="!text-[var(--danger)]">
                <Trash2 size={16} /> {t('ছবি সরাও')}
              </NeuButton>
            </div>
          </div>

          <div className="mt-6 border-t border-[var(--line)] pt-5 text-left">
            <label htmlFor="profile-name" className="mb-1.5 block text-xs font-extrabold">{t('তোমার নাম')}</label>
            <div className="flex items-center gap-2 rounded-[14px] border border-[var(--line)] bg-[var(--surface-subtle)] px-3">
              <UserRound size={18} className="subtext shrink-0" />
              <input
                id="profile-name"
                value={name}
                maxLength={80}
                onChange={(event) => setName(event.target.value)}
                className="min-h-[48px] min-w-0 flex-1 bg-transparent text-sm font-bold outline-none"
                placeholder={t('তোমার নাম')}
                autoComplete="name"
              />
            </div>
            <NeuButton onClick={saveName} disabled={busy === 'name'} className="mt-3 w-full !bg-accent-fill !text-white">
              <Save size={17} /> {busy === 'name' ? t('অপেক্ষা করো…') : t('নাম ও প্রোফাইল সংরক্ষণ')}
            </NeuButton>
          </div>
        </NeuCard>

        <div className="space-y-5">
          <NeuCard id="destination" className="scroll-mt-24">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-accent/10 text-accent"><MapPin size={21} /></span>
              <div>
                <h2 className="text-lg font-extrabold">{t('গন্তব্য বদলাও')}</h2>
                <p className="subtext text-xs">{t('গন্তব্য পরিবর্তন করলে তার ভিডিও দেখানোর পর অ্যাপে ফিরবে')}</p>
              </div>
            </div>
            {current && (
              <div className="mt-4 overflow-hidden rounded-[18px] border border-[var(--line)] bg-[var(--surface-subtle)]">
                <JapanScene3D scene={current.scene} name={current.nameBn} compact />
                <div className="p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="font-extrabold">{current.nameBn} <span className="jp text-accent">{current.nameJp}</span></div>
                      <div className="subtext text-xs">{current.nameEn}</div>
                    </div>
                    <span className="badge badge-accent">{t('বর্তমান গন্তব্য')}</span>
                  </div>
                </div>
              </div>
            )}
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {activePrefectures.map((prefecture) => {
                const selected = destinationId === prefecture.id;
                return (
                  <button
                    key={prefecture.id}
                    type="button"
                    onClick={() => setDestinationId(prefecture.id)}
                    aria-pressed={selected}
                    className={cn('flex min-h-[58px] items-center gap-3 rounded-[14px] border p-3 text-left transition', selected ? 'border-accent bg-accent/10 text-accent ring-2 ring-accent/15' : 'border-[var(--line)] bg-[var(--surface-subtle)] hover:border-accent/50')}
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent/10"><MapPin size={17} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-extrabold">{prefecture.nameBn}</span>
                      <span className="subtext block truncate text-[10px]">{prefecture.nameEn} · {prefecture.nameJp}</span>
                    </span>
                    {selected && <CheckCircle2 size={18} className="shrink-0" />}
                  </button>
                );
              })}
            </div>
            <NeuButton onClick={changeDestination} disabled={!destinationId || busy === 'destination'} className="mt-4 w-full !bg-accent-fill !text-white">
              <MapPin size={17} /> {busy === 'destination' ? t('অপেক্ষা করো…') : t('গন্তব্য বদলাও')}
            </NeuButton>
          </NeuCard>

          <NeuCard>
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-accent/10 text-accent"><Languages size={21} /></span>
              <div>
                <h2 className="text-lg font-extrabold">{t('শেখার ভাষা')}</h2>
                <p className="subtext text-xs">{t('ভাষা নির্বাচন করো')}</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2" role="group" aria-label={t('ভাষা নির্বাচন করো')}>
              {languages.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => { setLanguage(item.id); setNotice(null); }}
                  aria-pressed={language === item.id}
                  className={cn('min-h-[72px] rounded-[15px] border p-3 text-left transition', language === item.id ? 'border-accent bg-accent/10 ring-2 ring-accent/15' : 'border-[var(--line)] bg-[var(--surface-subtle)] hover:border-accent/50')}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-extrabold">{item.native}</span>
                    {language === item.id && <Check size={17} className="text-accent" />}
                  </span>
                  <span className="subtext mt-1 block text-[10px]">{item.sample}</span>
                </button>
              ))}
            </div>
            <p className="subtext mt-3 flex items-center gap-1.5 text-xs"><Globe2 size={14} /> {t('ভাষা')} · 4</p>
          </NeuCard>
        </div>
      </div>

      <NeuCard>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="neu-inset flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-accent"><User size={22} /></span>
            <div className="min-w-0">
              <h2 className="font-extrabold">{t('Account')}</h2>
              <p data-no-translate className="subtext truncate text-xs">{user ? email : t('লগইন করলে নাম, ছবি ও গন্তব্য ক্লাউডে sync হবে')}</p>
            </div>
          </div>
          {user ? (
            <NeuButton onClick={signOut}><LogOut size={17} /> {t('লগআউট')}</NeuButton>
          ) : (
            <Link to="/auth" className="neu-btn inline-flex min-h-[44px] items-center justify-center gap-2 px-4 text-sm font-extrabold"><LogIn size={17} /> {t('লগইন বা সাইন আপ')}</Link>
          )}
        </div>
      </NeuCard>
    </div>
  );
}
