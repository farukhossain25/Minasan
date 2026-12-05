import { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ChevronRight, Film, Globe2, MapPin, Play, Sparkles } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { useOnboarding } from '../context/OnboardingContext';
import JapanScene3D from './JapanScene3D';
import PrefectureVideo from './PrefectureVideo';
import { NeuButton } from './ui';
import { cn } from '../lib/utils';
import { useLanguage } from '../i18n/LanguageContext';
import { LANGUAGE_OPTIONS } from '../i18n/translations';

function Step({ number, label, active, done }) {
  return (
    <div className={cn('flex min-w-0 items-center gap-2', active ? 'text-[var(--text)]' : 'subtext')}>
      <span className={cn(
        'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-extrabold',
        done ? 'border-success bg-success text-white' : active ? 'border-accent bg-accent-fill text-white' : 'border-[var(--line)] bg-[var(--surface)]',
      )}>
        {done ? <CheckCircle2 size={16} /> : number}
      </span>
      <span className="truncate text-xs font-extrabold">{label}</span>
    </div>
  );
}

function Selection({ prefectures, onPick }) {
  return (
    <div className="mx-auto max-w-6xl">
      <div className="text-center">
        <div className="badge badge-accent"><Sparkles size={14} /> <span className="jp">ようこそ、みなさん</span></div>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight md:text-[2.7rem]">জাপানে তোমার গন্তব্য বাছো</h1>
        <p className="subtext mx-auto mt-3 max-w-2xl text-sm leading-7 md:text-base">
          যে prefecture-তে যেতে চাও সেটি চাপো। তোমার গন্তব্যের cine-ভিডিও দেখানোর পরই Minasan-এর পড়াশোনা শুরু হবে।
        </p>
      </div>

      <div className="mt-7 grid gap-4 md:grid-cols-2">
        {prefectures.map((prefecture) => (
          <button
            key={prefecture.id}
            type="button"
            onClick={() => onPick(prefecture.id)}
            className="group overflow-hidden rounded-[24px] border border-[var(--line)] bg-[var(--surface)] text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:border-accent hover:shadow-dialog focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--ring)]"
            aria-label={`${prefecture.nameBn} গন্তব্য নির্বাচন করো`}
          >
            <JapanScene3D
              scene={prefecture.scene}
              name={prefecture.nameBn}
              className="destination-scene pointer-events-none"
              compact={prefectures.length > 2}
            />
            <span className="block p-5">
              <span className="flex items-start justify-between gap-3">
                <span className="min-w-0">
                  <span className="flex flex-wrap items-baseline gap-2">
                    <span className="text-2xl font-extrabold">{prefecture.nameBn}</span>
                    {prefecture.nameJp && <span className="jp text-lg font-bold text-accent">{prefecture.nameJp}</span>}
                  </span>
                  {prefecture.nameEn && <span className="subtext mt-0.5 block text-xs font-bold uppercase tracking-[0.14em]">{prefecture.nameEn}</span>}
                </span>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent transition group-hover:translate-x-1 group-hover:bg-accent-fill group-hover:text-white">
                  <ChevronRight size={20} />
                </span>
              </span>
              <span className="subtext mt-3 block text-sm leading-6">{prefecture.descriptionBn}</span>
              <span className="mt-4 flex flex-wrap gap-2">
                <span className="badge badge-accent"><MapPin size={12} /> তোমার গন্তব্য</span>
                <span className="badge"><Film size={12} /> {prefecture.videos?.length ? 'পরিচয় ভিডিও' : 'অ্যানিমেটেড ইন্ট্রো'}</span>
              </span>
            </span>
          </button>
        ))}
      </div>

      {!prefectures.length && (
        <div className="mx-auto mt-7 max-w-xl rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-6 text-center">
          <p className="font-extrabold">এখনো কোনো গন্তব্য যুক্ত করা হয়নি</p>
          <p className="subtext mt-2 text-sm">অ্যাডমিন প্যানেল থেকে prefecture ও ভিডিও যোগ করার পর এখানে দেখা যাবে।</p>
        </div>
      )}

      <p className="subtext mt-5 text-center text-xs">প্রথমবার শুধু একটি গন্তব্য বেছে নিতে হবে ・ あとで へんこうできます</p>
    </div>
  );
}

function VideoStep({ prefecture, onBack, onComplete }) {
  return (
    <div className="mx-auto max-w-5xl">
      <button type="button" onClick={onBack} className="mb-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl px-2 text-sm font-bold subtext transition hover:text-accent">
        <ArrowLeft size={17} /> অন্য গন্তব্য বাছো
      </button>
      <div className="grid gap-5 lg:grid-cols-[.82fr_1.18fr] lg:items-center">
        <div>
          <div className="badge badge-accent"><MapPin size={13} /> তোমার জাপান যাত্রা</div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight md:text-4xl">
            {prefecture.nameBn}-এ স্বাগতম
            {prefecture.nameJp && <span className="jp mt-1 block text-2xl text-accent">{prefecture.nameJp}</span>}
          </h1>
          <p className="subtext mt-3 text-sm leading-7">{prefecture.descriptionBn}</p>
          <div className="mt-4 rounded-[18px] border border-[var(--line)] bg-[var(--surface)] p-4">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent"><Play size={19} /></span>
              <div>
                <div className="font-extrabold">পরিচয় ভিডিও দেখো</div>
                <p className="subtext mt-0.5 text-xs leading-5">ভিডিও শেষ হলেই মূল অ্যাপ আনলক হবে।</p>
              </div>
            </div>
          </div>
          <div className="mt-4">
            <JapanScene3D scene={prefecture.scene} name={prefecture.nameBn} />
          </div>
        </div>
        <div>
          <PrefectureVideo prefecture={prefecture} onComplete={onComplete} />
          <p className="subtext mt-3 text-center text-xs">ভিডিওর শব্দ চালু আছে কি না দেখে নাও ・ どうぞ ごゆっくり</p>
        </div>
      </div>
    </div>
  );
}


function OnboardingLanguage() {
  const { language, setLanguage, t } = useLanguage();
  return (
    <label className="flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 text-xs font-extrabold text-[var(--text)] shadow-sm">
      <Globe2 size={16} className="text-accent" aria-hidden="true" />
      <span className="sr-only">{t('ভাষা')}</span>
      <select
        value={language}
        onChange={(event) => setLanguage(event.target.value)}
        aria-label={t('ভাষা')}
        className="min-h-[42px] cursor-pointer bg-transparent pr-1 outline-none"
      >
        {LANGUAGE_OPTIONS.map((item) => <option key={item.id} value={item.id}>{item.native}</option>)}
      </select>
    </label>
  );
}

export default function OnboardingGate({ children }) {
  const { pathname } = useLocation();
  const { settings, activePrefectures } = useContent();
  const onboarding = useOnboarding();
  const storedPrefecture = activePrefectures.find((item) => item.id === onboarding.prefectureId);
  const [choosing, setChoosing] = useState(!onboarding.prefectureId);
  const selected = useMemo(
    () => activePrefectures.find((item) => item.id === onboarding.prefectureId) || null,
    [activePrefectures, onboarding.prefectureId],
  );

  // The management URL stays reachable so an administrator can configure the
  // first-run destinations before a learner opens the app.
  if (/^\/foisal420\/?$/.test(pathname)) return children;
  if (!settings.onboardingEnabled) return children;
  if (onboarding.complete && selected) return children;
  if (onboarding.complete && !selected && !activePrefectures.length) return children;

  const pick = (id) => {
    onboarding.selectPrefecture(id);
    setChoosing(false);
  };

  return (
    <main className="min-h-screen overflow-x-clip bg-[var(--bg)] px-3 py-5 md:px-6 md:py-7" id="main-content">
      <div className="mx-auto mb-3 flex max-w-5xl justify-end">
        <OnboardingLanguage />
      </div>
      <div className="mx-auto mb-6 max-w-5xl rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-3 shadow-sm">
        <div className="grid grid-cols-3 gap-2">
          <Step number="1" label="গন্তব্য" active={choosing} done={!choosing} />
          <Step number="2" label="ভিডিও" active={!choosing} done={onboarding.complete} />
          <Step number="3" label="Minasan শুরু" active={onboarding.complete} done={onboarding.complete} />
        </div>
      </div>
      {choosing || !selected ? (
        <Selection prefectures={activePrefectures} onPick={pick} />
      ) : (
        <VideoStep
          prefecture={selected || storedPrefecture}
          onBack={() => setChoosing(true)}
          onComplete={onboarding.completeVideo}
        />
      )}
    </main>
  );
}
