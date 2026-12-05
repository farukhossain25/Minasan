import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen, Cloud, Database, Download, ExternalLink, Eye, EyeOff, Film, FileText, Image,
  LayoutDashboard, LogIn, MapPin, Plus, RefreshCw, RotateCcw, Save, Settings,
  ShieldCheck, Trash2, Upload, Wifi, WifiOff,
} from 'lucide-react';
import { contentId, useContent } from '../context/ContentContext';
import { useOnboarding } from '../context/OnboardingContext';
import { useProgress } from '../context/ProgressContext';
import { getSupabase } from '../lib/supabase';
import { useOnlineStatus } from '../lib/pwa';
import { Breadcrumbs, NeuButton, NeuCard, SectionTitle } from '../components/ui';
import JapanScene3D from '../components/JapanScene3D';
import { cn } from '../lib/utils';

const clone = (value) => JSON.parse(JSON.stringify(value));

const TABS = [
  { id: 'overview', label: 'ড্যাশবোর্ড', jp: 'かんり', icon: LayoutDashboard },
  { id: 'prefectures', label: 'গন্তব্য ও ভিডিও', jp: 'りょこう', icon: MapPin },
  { id: 'mock', label: 'মক টেস্ট', jp: 'もぎしけん', icon: FileText },
  { id: 'questions', label: 'প্রশ্ন ব্যাংক', jp: 'もんだい', icon: BookOpen },
  { id: 'lessons', label: 'লেসন ও শব্দ', jp: 'レッスン', icon: BookOpen },
  { id: 'kana', label: 'কানা', jp: 'かな', icon: FileText },
  { id: 'kanji', label: 'কাঞ্জি', jp: 'かんじ', icon: FileText },
  { id: 'visibility', label: 'কনটেন্ট দৃশ্যমানতা', jp: 'ひょうじ', icon: Eye },
  { id: 'settings', label: 'সাইট সেটিংস', jp: 'せってい', icon: Settings },
  { id: 'data', label: 'ব্যাকআপ ও ডেটা', jp: 'データ', icon: Database },
];

function Field({ label, hint, children, className }) {
  return (
    <label className={cn('block min-w-0', className)}>
      <span className="mb-1.5 block text-xs font-extrabold">{label}</span>
      {children}
      {hint && <span className="subtext mt-1 block text-[11px] leading-5">{hint}</span>}
    </label>
  );
}

function TextField({ label, value, onChange, hint, type = 'text', ...props }) {
  return (
    <Field label={label} hint={hint}>
      <input
        type={type}
        value={value ?? ''}
        onChange={(event) => onChange(type === 'number' ? Number(event.target.value) : event.target.value)}
        className="admin-input"
        {...props}
      />
    </Field>
  );
}

function TextArea({ label, value, onChange, hint, rows = 4, mono = false, ...props }) {
  return (
    <Field label={label} hint={hint}>
      <textarea
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value)}
        rows={rows}
        className={cn('admin-input resize-y leading-6', mono && 'font-mono text-xs')}
        spellCheck={!mono}
        {...props}
      />
    </Field>
  );
}

function SelectField({ label, value, onChange, options, hint }) {
  return (
    <Field label={label} hint={hint}>
      <select value={value} onChange={(event) => onChange(event.target.value)} className="admin-input">
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </Field>
  );
}

function CheckField({ label, checked, onChange, hint }) {
  return (
    <label className="flex min-h-[48px] cursor-pointer items-start gap-3 rounded-[14px] border border-[var(--line)] bg-[var(--surface-subtle)] p-3">
      <input type="checkbox" checked={Boolean(checked)} onChange={(event) => onChange(event.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-[var(--accent)]" />
      <span className="min-w-0">
        <span className="block text-sm font-extrabold">{label}</span>
        {hint && <span className="subtext mt-0.5 block text-[11px] leading-5">{hint}</span>}
      </span>
    </label>
  );
}

function SaveRow({ onClick, busy, label = 'পরিবর্তন সংরক্ষণ', children }) {
  return (
    <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[var(--line)] pt-4">
      <NeuButton className="!bg-accent-fill !text-white" onClick={onClick} disabled={busy}>
        <Save size={16} /> {busy ? 'সংরক্ষণ হচ্ছে…' : label}
      </NeuButton>
      {children}
    </div>
  );
}

function useDraft(value) {
  const [draft, setDraft] = useState(() => clone(value));
  useEffect(() => { setDraft(clone(value)); }, [value]);
  return [draft, setDraft];
}


const CONTENT_COLLECTIONS = [
  { id: 'vocab', label: 'শব্দ', key: 'v' },
  { id: 'grammar', label: 'ব্যাকরণ', key: 'g' },
  { id: 'sentence', label: 'উদাহরণ', key: 's' },
  { id: 'dialogue', label: 'সংলাপ', key: 'd' },
  { id: 'quiz', label: 'কুইজ', key: 'q' },
];

function VisibilityEditor({ notify }) {
  const { lessons, kana, kanji, hiddenItems, saveDocument } = useContent();
  const [draft, setDraft] = useDraft(hiddenItems);
  const [level, setLevel] = useState('N5');
  const [collection, setCollection] = useState('vocab');
  const [lessonNo, setLessonNo] = useState(1);
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const current = CONTENT_COLLECTIONS.find((item) => item.id === collection) || CONTENT_COLLECTIONS[0];
  const lesson = (lessons[level] || []).find((item) => Number(item.n) === Number(lessonNo)) || (lessons[level] || [])[0];
  const toggle = (id) => setDraft((items) => (items.includes(id) ? items.filter((item) => item !== id) : [...items, id]));
  const save = async () => {
    setBusy(true);
    const result = await saveDocument('hidden_content', draft);
    setBusy(false);
    notify(result.warning || 'কনটেন্ট দৃশ্যমানতা সংরক্ষিত হয়েছে।', Boolean(result.warning));
  };
  const lessonItems = (lesson?.[current.key] || []).map((item, index) => {
    const id = contentId(level, lesson.n, current.id, index);
    return { id, title: Array.isArray(item) ? item[0] : item.prompt, sub: Array.isArray(item) ? item.slice(1).filter(Boolean).join(' ・ ') : item.explanation };
  }).filter((item) => !query.trim() || `${item.title} ${item.sub}`.toLowerCase().includes(query.trim().toLowerCase()));
  const kanjiList = (kanji[level] || []).filter((item) => !query.trim() || `${item.k} ${item.bn} ${item.on?.join(' ')} ${item.kun?.join(' ')}`.toLowerCase().includes(query.trim().toLowerCase()));
  const kanaItems = [
    ...(kana.h || []).map(([kana, romaji]) => ({ id: contentId('ALL', 'kana', 'h', kana), title: `ひらがな ${kana}`, sub: romaji })),
    ...(kana.k || []).map(([kana, romaji]) => ({ id: contentId('ALL', 'kana', 'k', kana), title: `カタカナ ${kana}`, sub: romaji })),
  ].filter((item) => !query.trim() || `${item.title} ${item.sub}`.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <div className="space-y-4">
      <NeuCard>
        <h2 className="text-xl font-extrabold">কনটেন্ট লুকানো ও দেখানো</h2>
        <p className="subtext mt-1 text-sm">অপ্রয়োজনীয় বা ভুল লেখা temporarily hide করো। মুছে ফেলা ছাড়াই শব্দ, ব্যাকরণ, কাঞ্জি, কানা, সংলাপ ও কুইজ থেকে সরাতে পারবে।</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <SelectField label="লেভেল" value={level} onChange={(value) => { setLevel(value); setLessonNo(1); }} options={[{ value: 'N5', label: 'N5' }, { value: 'N4', label: 'N4' }]} />
          <SelectField label="কনটেন্ট ধরন" value={collection} onChange={(value) => { setCollection(value); setLessonNo(1); }} options={[...CONTENT_COLLECTIONS.map((item) => ({ value: item.id, label: item.label })), { value: 'kanji', label: 'কাঞ্জি' }, { value: 'kana', label: 'কানা' }]} />
          {!['kanji', 'kana'].includes(collection) && (
            <SelectField label="লেসন" value={lesson?.n || 1} onChange={setLessonNo} options={(lessons[level] || []).map((item) => ({ value: item.n, label: `${item.n} ・ ${item.tb || item.t}` }))} />
          )}
          <Field label="খোঁজো">
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} className="admin-input" placeholder="শব্দ বা অর্থ…" aria-label="দৃশ্যমানতা কনটেন্ট খুঁজুন" />
          </Field>
        </div>
        <p className="subtext mt-3 text-xs">বর্তমানে {draft.length}টি কনটেন্ট লুকানো আছে।</p>
      </NeuCard>

      <NeuCard>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-extrabold">
            {collection === 'kana' ? 'হিরাগানা ও কাতাকানা' : collection === 'kanji' ? `${level} কাঞ্জি` : `${level} ・ ${lesson?.n} ・ ${current.label}`}
          </h3>
          <span className="badge">{collection === 'kana' ? kanaItems.length : collection === 'kanji' ? kanjiList.length : lessonItems.length}টি</span>
        </div>
        <div className="grid gap-2 md:grid-cols-2">
          {collection === 'kana' && kanaItems.map((item) => <VisibilityRow key={item.id} item={item} hidden={draft.includes(item.id)} onToggle={() => toggle(item.id)} />)}
          {collection === 'kanji' && kanjiList.map((item) => {
            const id = contentId(level, 'kanji', 'kanji', item.k);
            return <VisibilityRow key={id} item={{ id, title: `${item.k} ・ ${item.bn}`, sub: [...(item.on || []), ...(item.kun || [])].join(' ・ ') }} hidden={draft.includes(id)} onToggle={() => toggle(id)} />;
          })}
          {!['kana', 'kanji'].includes(collection) && lessonItems.map((item) => <VisibilityRow key={item.id} item={item} hidden={draft.includes(item.id)} onToggle={() => toggle(item.id)} />)}
          {((collection === 'kana' && !kanaItems.length) || (collection === 'kanji' && !kanjiList.length) || (!['kana', 'kanji'].includes(collection) && !lessonItems.length)) && <p className="subtext text-sm">এই ফিল্টারে কোনো কনটেন্ট নেই।</p>}
        </div>
      </NeuCard>
      <SaveRow onClick={save} busy={busy} label="দৃশ্যমানতা সংরক্ষণ" />
    </div>
  );
}

function VisibilityRow({ item, hidden, onToggle }) {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-[14px] border border-[var(--line)] bg-[var(--surface-subtle)] p-3">
      <div className="min-w-0 flex-1">
        <div className={cn('truncate text-sm font-extrabold', hidden && 'line-through opacity-60')}>{item.title || 'শিরোনামহীন'}</div>
        {item.sub && <div className="subtext mt-0.5 line-clamp-2 text-[11px]">{item.sub}</div>}
      </div>
      <NeuButton onClick={onToggle} aria-label={`${item.title} ${hidden ? 'দেখাও' : 'লুকাও'}`} className={hidden ? '!text-success' : '!text-[var(--danger)]'}>
        {hidden ? <Eye size={15} /> : <EyeOff size={15} />} {hidden ? 'দেখাও' : 'লুকাও'}
      </NeuButton>
    </div>
  );
}

function SettingsEditor({ notify }) {
  const { settings, saveDocument } = useContent();
  const [draft, setDraft] = useDraft(settings);
  const [busy, setBusy] = useState(false);
  const update = (key, value) => setDraft((current) => ({ ...current, [key]: value }));
  const updateMock = (key, value) => setDraft((current) => ({ ...current, mockTest: { ...current.mockTest, [key]: value } }));
  const save = async () => {
    setBusy(true);
    const result = await saveDocument('settings', draft);
    setBusy(false);
    notify(result.warning || 'সাইট সেটিংস সংরক্ষিত হয়েছে।', Boolean(result.warning));
  };
  return (
    <NeuCard>
      <h2 className="text-xl font-extrabold">সাইট ও পরীক্ষার সেটিংস</h2>
      <p className="subtext mt-1 text-sm">প্রথম পর্দার লেখা, onboarding এবং টাইমড মক টেস্ট নিয়ন্ত্রণ করো।</p>
      <div className="mt-5 grid gap-4">
        <TextArea label="Hero-র প্রধান শিরোনাম" value={draft.heroTitle} onChange={(value) => update('heroTitle', value)} rows={3} hint="নতুন লাইনে যা লিখবে, তা accent রঙে দেখাবে।" />
        <TextArea label="Hero-র বিবরণ" value={draft.heroSubtitle} onChange={(value) => update('heroSubtitle', value)} rows={3} />
        <CheckField label="নতুন ব্যবহারকারীর গন্তব্য ও ভিডিও ইন্ট্রো" checked={draft.onboardingEnabled} onChange={(value) => update('onboardingEnabled', value)} hint="বন্ধ করলে প্রথম দিন থেকেই মূল অ্যাপ খুলবে।" />
      </div>
      <div className="mt-6 border-t border-[var(--line)] pt-5">
        <h3 className="font-extrabold">মক টেস্ট কনফিগারেশন</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <TextField label="প্রশ্ন সংখ্যা" type="number" min="5" max="100" value={draft.mockTest.questionCount} onChange={(value) => updateMock('questionCount', value)} />
          <TextField label="সময় (মিনিট)" type="number" min="1" max="180" value={draft.mockTest.durationMinutes} onChange={(value) => updateMock('durationMinutes', value)} />
          <TextField label="পাস মার্ক (%)" type="number" min="1" max="100" value={draft.mockTest.passMark} onChange={(value) => updateMock('passMark', value)} />
          <SelectField
            label="কঠিনতা"
            value={draft.mockTest.difficulty}
            onChange={(value) => updateMock('difficulty', value)}
            options={[{ value: 'hard', label: 'Hard — কাছাকাছি অপশন' }, { value: 'standard', label: 'Standard' }]}
          />
        </div>
      </div>
      <SaveRow onClick={save} busy={busy} />
    </NeuCard>
  );
}

function PrefectureEditor({ notify }) {
  const { prefectures, saveDocument, cloudEnabled } = useContent();
  const { user } = useProgress();
  const cloudAdmin = user?.app_metadata?.role === 'admin';
  const [draft, setDraft] = useDraft(prefectures);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState('');

  const update = (index, key, value) => setDraft((current) => current.map((item, i) => (i === index ? { ...item, [key]: value } : item)));
  const updateVideo = (prefectureIndex, videoIndex, key, value) => setDraft((current) => current.map((item, i) => {
    if (i !== prefectureIndex) return item;
    const videos = item.videos.map((video, j) => (j === videoIndex ? { ...video, [key]: value } : video));
    return { ...item, videos, videoUrl: videos[0]?.url || '' };
  }));
  const addPrefecture = () => setDraft((current) => [...current, {
    id: `pref-${Date.now().toString(36)}`,
    slug: `destination-${current.length + 1}`,
    nameBn: 'নতুন গন্তব্য',
    nameEn: 'New destination',
    nameJp: '',
    descriptionBn: '',
    videoUrl: '',
    videos: [],
    scene: 'fuji',
    accent: '#ef476f',
    sortOrder: current.length + 1,
    active: true,
  }]);
  const removePrefecture = (index) => setDraft((current) => current.filter((_, i) => i !== index));
  const addVideo = (index) => setDraft((current) => current.map((item, i) => (i === index ? {
    ...item,
    videos: [...(item.videos || []), { id: `video-${Date.now().toString(36)}`, title: `ভিডিও ${(item.videos?.length || 0) + 1}`, url: '' }],
  } : item)));
  const removeVideo = (prefectureIndex, videoIndex) => setDraft((current) => current.map((item, i) => {
    if (i !== prefectureIndex) return item;
    const videos = item.videos.filter((_, j) => j !== videoIndex);
    return { ...item, videos, videoUrl: videos[0]?.url || '' };
  }));

  const uploadVideo = async (prefectureIndex, videoIndex, file) => {
    if (!file) return;
    if (!cloudEnabled) {
      notify('সরাসরি ফাইল আপলোড করতে Supabase Storage কনফিগার করো; অথবা ভিডিওর URL বসাও।', true);
      return;
    }
    if (!cloudAdmin) {
      notify('Cloud ভিডিও আপলোড করতে admin account-এ sign in করে app_metadata.role = admin সেট করো।', true);
      return;
    }
    const allowedTypes = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime'];
    if (file.type && !allowedTypes.includes(file.type)) {
      notify('শুধু MP4, WebM, Ogg বা MOV ভিডিও আপলোড করা যাবে।', true);
      return;
    }
    if (file.size > 104857600) {
      notify('ভিডিওর আকার 100 MB-এর বেশি। ছোট ফাইল ব্যবহার করো বা সরাসরি ভিডিও URL বসাও।', true);
      return;
    }
    setUploading(`${prefectureIndex}-${videoIndex}`);
    const supabase = await getSupabase();
    if (!supabase) {
      setUploading('');
      notify('Supabase Storage পাওয়া যায়নি।', true);
      return;
    }
    const prefecture = draft[prefectureIndex];
    const extension = (file.name.split('.').pop() || 'mp4').replace(/[^a-z0-9]/gi, '').toLowerCase();
    const path = `${prefecture.id}/${Date.now()}.${extension}`;
    const { error } = await supabase.storage.from('videos').upload(path, file, { cacheControl: '3600', upsert: false, contentType: file.type || 'video/mp4' });
    if (error) {
      setUploading('');
      const message = /row-level security|permission denied/i.test(error.message)
        ? 'Supabase admin অনুমতি পাওয়া যায়নি। Admin হিসেবে sign in করে role ও schema আবার যাচাই করো।'
        : /too large|exceeded|payload/i.test(error.message)
          ? 'ফাইলটি Storage-এর অনুমোদিত আকারের চেয়ে বড়।'
          : error.message;
      notify(`আপলোড ব্যর্থ: ${message}`, true);
      return;
    }
    const { data } = supabase.storage.from('videos').getPublicUrl(path);
    updateVideo(prefectureIndex, videoIndex, 'url', data.publicUrl);
    if (!draft[prefectureIndex].videos[videoIndex].title) updateVideo(prefectureIndex, videoIndex, 'title', file.name);
    setUploading('');
    notify('ভিডিও আপলোড হয়েছে। এখন পরিবর্তন সংরক্ষণ করো।');
  };

  const save = async () => {
    setBusy(true);
    const result = await saveDocument('prefectures', draft);
    setBusy(false);
    notify(result.warning || 'গন্তব্য ও ভিডিও সংরক্ষণ হয়েছে।', Boolean(result.warning));
  };

  return (
    <div className="space-y-4">
      <NeuCard>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold">গন্তব্য ও ভিডিও ম্যানেজার</h2>
            <p className="subtext mt-1 text-sm">নতুন prefecture যোগ/মুছে ফেলো; প্রতিটির একাধিক ভিডিও ও 3D দৃশ্য নিয়ন্ত্রণ করো। প্রথম ভিডিওটিই ইন্ট্রোতে বাজবে।</p>
          </div>
          <NeuButton onClick={addPrefecture}><Plus size={16} /> গন্তব্য যোগ</NeuButton>
        </div>
      </NeuCard>

      {draft.map((prefecture, index) => (
        <NeuCard key={prefecture.id}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-[15px] bg-accent/10 text-accent"><MapPin size={22} /></span>
              <div>
                <h3 className="text-lg font-extrabold">{prefecture.nameBn || 'নতুন গন্তব্য'}</h3>
                <p className="subtext text-xs">ID: {prefecture.id}</p>
              </div>
            </div>
            <NeuButton className="!text-[var(--danger)]" onClick={() => removePrefecture(index)} aria-label={`${prefecture.nameBn} মুছে ফেলো`}><Trash2 size={16} /> মুছে ফেলো</NeuButton>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <TextField label="বাংলা নাম" value={prefecture.nameBn} onChange={(value) => update(index, 'nameBn', value)} />
            <TextField label="English name" value={prefecture.nameEn} onChange={(value) => update(index, 'nameEn', value)} />
            <TextField label="জাপানি নাম" value={prefecture.nameJp} onChange={(value) => update(index, 'nameJp', value)} />
            <TextField label="Slug" value={prefecture.slug} onChange={(value) => update(index, 'slug', value)} />
            <SelectField
              label="3D দৃশ্য"
              value={prefecture.scene}
              onChange={(value) => update(index, 'scene', value)}
              options={[
                { value: 'tokyo', label: 'Tokyo —neon city' },
                { value: 'kyoto', label: 'Kyoto — torii & pagoda' },
                { value: 'fuji', label: 'Fuji — mountain' },
                { value: 'custom', label: 'Custom — torii & Fuji' },
              ]}
            />
            <TextField label="ক্রম" type="number" value={prefecture.sortOrder} onChange={(value) => update(index, 'sortOrder', value)} />
            <Field label="Accent color">
              <input type="color" value={prefecture.accent} onChange={(event) => update(index, 'accent', event.target.value)} className="admin-input h-[48px] p-1" aria-label={`${prefecture.nameBn} accent color`} />
            </Field>
            <div className="flex items-end"><CheckField label="সক্রিয় গন্তব্য" checked={prefecture.active} onChange={(value) => update(index, 'active', value)} /></div>
          </div>
          <div className="mt-4">
            <TextArea label="বাংলা বিবরণ" value={prefecture.descriptionBn} onChange={(value) => update(index, 'descriptionBn', value)} rows={2} />
          </div>

          <div className="mt-5 rounded-[18px] border border-[var(--line)] bg-[var(--surface-subtle)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="flex items-center gap-2 font-extrabold"><Film size={17} /> যুক্ত ভিডিও</h4>
                <p className="subtext mt-1 text-xs">MP4/WebM/Google-hosted direct URL, YouTube বা Vimeo লিংক দেওয়া যাবে। প্রথম ভিডিওটি ইন্ট্রোতে ব্যবহার হবে।</p>
              </div>
              <NeuButton onClick={() => addVideo(index)}><Plus size={15} /> ভিডিও যোগ</NeuButton>
            </div>
            <div className="mt-3 space-y-3">
              {(prefecture.videos || []).map((video, videoIndex) => (
                <div key={video.id} className="rounded-[15px] border border-[var(--line)] bg-[var(--surface)] p-3">
                  <div className="grid gap-3 lg:grid-cols-[.7fr_1.5fr_auto]">
                    <TextField label={`ভিডিও ${videoIndex + 1}-এর নাম`} value={video.title} onChange={(value) => updateVideo(index, videoIndex, 'title', value)} />
                    <TextField label="ভিডিও URL" type="url" value={video.url} onChange={(value) => updateVideo(index, videoIndex, 'url', value)} placeholder="https://…/intro.mp4" />
                    <div className="flex items-end gap-2">
                      <label className="neu-btn inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 px-3 text-xs font-bold">
                        <Upload size={15} /> {uploading === `${index}-${videoIndex}` ? 'আপলোড…' : 'ফাইল'}
                        <input type="file" accept="video/mp4,video/webm,video/ogg,video/quicktime" className="sr-only" onChange={(event) => uploadVideo(index, videoIndex, event.target.files?.[0])} />
                      </label>
                      <NeuButton className="!text-[var(--danger)]" onClick={() => removeVideo(index, videoIndex)} aria-label={`${video.title} মুছে ফেলো`}><Trash2 size={16} /></NeuButton>
                    </div>
                  </div>
                </div>
              ))}
              {!prefecture.videos?.length && <p className="subtext py-3 text-center text-sm">এখনো ভিডিও নেই—অ্যানিমেটেড 3D ইন্ট্রো দেখানো হবে।</p>}
            </div>
          </div>

          <details className="mt-4 rounded-[16px] border border-[var(--line)] p-3">
            <summary className="cursor-pointer min-h-[44px] py-2 text-sm font-extrabold">3D দৃশ্য প্রিভিউ</summary>
            <JapanScene3D scene={prefecture.scene} name={prefecture.nameBn} compact className="mt-2 max-w-md" />
          </details>
        </NeuCard>
      ))}
      <SaveRow onClick={save} busy={busy} label="সব গন্তব্য ও ভিডিও সংরক্ষণ" />
    </div>
  );
}

function QuestionBankEditor({ notify }) {
  const { mockQuestions, saveDocument } = useContent();
  const [draft, setDraft] = useDraft(mockQuestions);
  const [busy, setBusy] = useState(false);
  const update = (index, key, value) => setDraft((current) => current.map((item, i) => (i === index ? { ...item, [key]: value } : item)));
  const updateOption = (index, optionIndex, value) => setDraft((current) => current.map((item, i) => {
    if (i !== index) return item;
    const options = [...item.options];
    options[optionIndex] = value;
    return { ...item, options };
  }));
  const add = () => setDraft((current) => [...current, {
    id: `question-${Date.now().toString(36)}`,
    level: 'both',
    category: '特別',
    prompt: '',
    options: ['', '', '', ''],
    answer: 0,
    explanation: '',
    source: 'Admin question bank',
  }]);
  const save = async () => {
    const invalid = draft.find((question) => !question.prompt.trim() || question.options.filter(Boolean).length < 2);
    if (invalid) {
      notify('প্রতিটি প্রশ্নে প্রশ্ন ও অন্তত দুটি অপশন দিতে হবে।', true);
      return;
    }
    setBusy(true);
    const result = await saveDocument('mock_questions', draft);
    setBusy(false);
    notify(result.warning || 'প্রশ্ন ব্যাংক সংরক্ষিত হয়েছে।', Boolean(result.warning));
  };
  return (
    <div className="space-y-4">
      <NeuCard>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold">কাস্টম মক প্রশ্ন</h2>
            <p className="subtext mt-1 text-sm">এখানে যোগ করা প্রশ্ন মক টেস্টে generated প্রশ্নের সঙ্গে মিশে যাবে।</p>
          </div>
          <NeuButton onClick={add}><Plus size={16} /> প্রশ্ন যোগ</NeuButton>
        </div>
      </NeuCard>
      {draft.map((question, index) => (
        <NeuCard key={question.id}>
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-extrabold">প্রশ্ন {index + 1}</h3>
            <NeuButton className="!text-[var(--danger)]" onClick={() => setDraft((current) => current.filter((_, i) => i !== index))} aria-label={`প্রশ্ন ${index + 1} মুছে ফেলো`}><Trash2 size={16} /></NeuButton>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <SelectField label="লেভেল" value={question.level} onChange={(value) => update(index, 'level', value)} options={[{ value: 'both', label: 'N5 + N4' }, { value: 'N5', label: 'N5' }, { value: 'N4', label: 'N4' }]} />
            <TextField label="বিভাগ" value={question.category} onChange={(value) => update(index, 'category', value)} />
            <TextField label="উৎস" value={question.source} onChange={(value) => update(index, 'source', value)} />
          </div>
          <div className="mt-4"><TextArea label="প্রশ্ন" value={question.prompt} onChange={(value) => update(index, 'prompt', value)} rows={2} /></div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {[0, 1, 2, 3].map((optionIndex) => (
              <TextField key={optionIndex} label={`অপশন ${String.fromCharCode(65 + optionIndex)}`} value={question.options[optionIndex] || ''} onChange={(value) => updateOption(index, optionIndex, value)} />
            ))}
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <SelectField label="সঠিক উত্তর" value={String(question.answer)} onChange={(value) => update(index, 'answer', Number(value))} options={[0, 1, 2, 3].map((option) => ({ value: String(option), label: String.fromCharCode(65 + option) }))} />
            <TextField label="ব্যাখ্যা" value={question.explanation} onChange={(value) => update(index, 'explanation', value)} />
          </div>
        </NeuCard>
      ))}
      {!draft.length && <NeuCard className="subtext text-center">এখনো কাস্টম প্রশ্ন নেই। Generated প্রশ্ন থেকেই মক টেস্ট হবে।</NeuCard>}
      <SaveRow onClick={save} busy={busy} label="প্রশ্ন ব্যাংক সংরক্ষণ" />
    </div>
  );
}

function JsonField({ label, value, onChange, hint }) {
  const [text, setText] = useState(() => JSON.stringify(value, null, 2));
  const [error, setError] = useState('');
  useEffect(() => setText(JSON.stringify(value, null, 2)), [value]);
  const apply = () => {
    try {
      onChange(JSON.parse(text));
      setError('');
    } catch {
      setError('JSON সঠিক নয়। কমা, ব্র্যাকেট ও কোটেশন যাচাই করো।');
    }
  };
  return (
    <div>
      <TextArea label={label} value={text} onChange={setText} rows={8} mono hint={hint} />
      {error && <p role="alert" className="mt-1 text-xs font-bold text-[var(--danger)]">{error}</p>}
      <NeuButton className="mt-2" onClick={apply}><Save size={15} /> {label} প্রয়োগ</NeuButton>
    </div>
  );
}

function LessonsEditor({ notify }) {
  const { lessons, saveDocument } = useContent();
  const [draft, setDraft] = useDraft(lessons);
  const [level, setLevel] = useState('N5');
  const [selected, setSelected] = useState(1);
  const [busy, setBusy] = useState(false);
  const list = draft[level] || [];
  const lesson = list.find((item) => Number(item.n) === Number(selected)) || list[0];
  const updateLesson = (key, value) => setDraft((current) => ({
    ...current,
    [level]: current[level].map((item) => (item.n === lesson.n ? { ...item, [key]: value } : item)),
  }));
  const addLesson = () => {
    const nextNumber = Math.max(0, ...list.map((item) => Number(item.n) || 0)) + 1;
    const next = { n: nextNumber, t: 'New lesson', tb: 'নতুন লেসন', jp: '', jr: '', descriptionBn: '', estimatedMinutes: 20, v: [], g: [], s: [], q: [], d: [] };
    setDraft((current) => ({ ...current, [level]: [...current[level], next] }));
    setSelected(nextNumber);
  };
  const removeLesson = () => {
    if (!lesson) return;
    setDraft((current) => ({ ...current, [level]: current[level].filter((item) => item.n !== lesson.n) }));
    setSelected(1);
  };
  const save = async () => {
    setBusy(true);
    const result = await saveDocument('lessons', draft);
    setBusy(false);
    notify(result.warning || 'লেসন, শব্দ, ব্যাকরণ ও অনুশীলন সংরক্ষিত হয়েছে।', Boolean(result.warning));
  };
  return (
    <div className="space-y-4">
      <NeuCard>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold">লেসন, শব্দ ও বইয়ের কনটেন্ট</h2>
            <p className="subtext mt-1 text-sm">শিরোনাম, vocabulary, ব্যাকরণ, উদাহরণ, সংলাপ ও কুইজ—সবকিছু edit/add/remove করা যাবে।</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {['N5', 'N4'].map((item) => <NeuButton key={item} active={level === item} onClick={() => { setLevel(item); setSelected(1); }}>{item}</NeuButton>)}
            <NeuButton onClick={addLesson}><Plus size={16} /> লেসন</NeuButton>
          </div>
        </div>
        <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto pb-2">
          {list.map((item) => (
            <button key={item.n} type="button" onClick={() => setSelected(item.n)} className={cn('neu-btn shrink-0 px-3 text-xs font-bold', lesson?.n === item.n && 'pressed text-accent')}>
              {item.n}. {item.tb || item.t}
            </button>
          ))}
        </div>
      </NeuCard>

      {lesson ? (
        <NeuCard>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-extrabold">লেসন {lesson.n} ・ {lesson.tb}</h3>
            <NeuButton className="!text-[var(--danger)]" onClick={removeLesson}><Trash2 size={16} /> লেসন মুছে ফেলো</NeuButton>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <TextField label="লেসন নম্বর" type="number" value={lesson.n} onChange={(value) => updateLesson('n', value)} />
            <TextField label="ইংরেজি শিরোনাম" value={lesson.t} onChange={(value) => updateLesson('t', value)} />
            <TextField label="বাংলা শিরোনাম" value={lesson.tb} onChange={(value) => updateLesson('tb', value)} />
            <TextField label="জাপানি শিরোনাম" value={lesson.jp} onChange={(value) => updateLesson('jp', value)} />
            <TextField label="Romaji" value={lesson.jr} onChange={(value) => updateLesson('jr', value)} />
            <TextField label="আনুমানিক সময় (মিনিট)" type="number" min="1" max="300" value={lesson.estimatedMinutes ?? 20} onChange={(value) => updateLesson('estimatedMinutes', value)} />
            <div className="sm:col-span-2 xl:col-span-3">
              <TextArea label="লেসনের বাংলা বিবরণ" value={lesson.descriptionBn || ''} onChange={(value) => updateLesson('descriptionBn', value)} rows={2} />
            </div>
          </div>
          <div className="mt-5 grid gap-4 xl:grid-cols-2">
            {[
              { key: 'v', label: 'শব্দ (v)', hint: 'প্রতিটি শব্দ: [জাপানি, Romaji, English, বাংলা]', blank: ['', '', '', ''] },
              { key: 'g', label: 'ব্যাকরণ (g)', hint: '[প্যাটার্ন, বাংলা ব্যাখ্যা, জাপানি উদাহরণ, বাংলা অর্থ, Romaji, উচ্চারণ]', blank: ['', '', '', '', '', ''] },
              { key: 's', label: 'উদাহরণ (s)', hint: '[জাপানি, Romaji, বাংলা]', blank: ['', '', ''] },
              { key: 'd', label: 'সংলাপ (d)', hint: '[জাপানি, Romaji, বাংলা]', blank: ['', '', ''] },
              { key: 'q', label: 'কুইজ (q)', hint: '[প্রশ্ন, অপশন-array, সঠিক index, ব্যাখ্যা]', blank: ['', ['', ''], 0, ''] },
            ].map((collection) => (
              <div key={collection.key} className="min-w-0">
                <JsonField
                  label={collection.label}
                  value={lesson[collection.key] || []}
                  onChange={(value) => updateLesson(collection.key, value)}
                  hint={collection.hint}
                />
                <div className="mt-2 flex flex-wrap gap-2">
                  <NeuButton onClick={() => updateLesson(collection.key, [...(lesson[collection.key] || []), collection.blank])}>
                    <Plus size={14} /> নতুন সারি যোগ
                  </NeuButton>
                  <NeuButton
                    className="!text-[var(--danger)]"
                    disabled={!(lesson[collection.key] || []).length}
                    onClick={() => updateLesson(collection.key, (lesson[collection.key] || []).slice(0, -1))}
                  >
                    <Trash2 size={14} /> শেষ সারি মুছে ফেলো
                  </NeuButton>
                </div>
              </div>
            ))}
          </div>
        </NeuCard>
      ) : <NeuCard className="subtext">এই লেভেলে লেসন নেই। নতুন লেসন যোগ করো।</NeuCard>}
      <SaveRow onClick={save} busy={busy} label="লেসন কনটেন্ট সংরক্ষণ" />
    </div>
  );
}

function KanaEditor({ notify }) {
  const { kana, saveDocument } = useContent();
  const [draft, setDraft] = useDraft(kana);
  const [script, setScript] = useState('h');
  const [busy, setBusy] = useState(false);
  const list = draft[script] || [];
  const update = (index, field, value) => setDraft((current) => ({
    ...current,
    [script]: current[script].map((entry, i) => (i === index ? (field === 0 ? [value, entry[1]] : [entry[0], value]) : entry)),
  }));
  const add = () => setDraft((current) => ({ ...current, [script]: [...current[script], ['', '']] }));
  const remove = (index) => setDraft((current) => ({ ...current, [script]: current[script].filter((_, i) => i !== index) }));
  const save = async () => {
    const entries = list.map(([char, romaji]) => [char.trim(), romaji.trim()]);
    if (entries.some(([char, romaji]) => !char || !romaji)) {
      notify('প্রতিটি কানা সারিতে অক্ষর ও Romaji দিতে হবে।', true);
      return;
    }
    if (new Set(entries.map(([char]) => char)).size !== entries.length) {
      notify('একই কানা অক্ষর দুবার আছে। একটি মুছে বা বদলে আবার সংরক্ষণ করো।', true);
      return;
    }
    setBusy(true);
    const result = await saveDocument('kana', { ...draft, [script]: entries });
    setBusy(false);
    notify(result.warning || 'কানা কনটেন্ট সংরক্ষিত হয়েছে।', Boolean(result.warning));
  };
  return (
    <div className="space-y-4">
      <NeuCard>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold">কানা ম্যানেজার</h2>
            <p className="subtext mt-1 text-sm">হিরাগানা/কাতাকানা অক্ষর ও Romaji যোগ, সম্পাদনা ও মুছে ফেলো। Standard অক্ষরের stroke ও অনুশীলন data সংরক্ষিত থাকে।</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {['h', 'k'].map((item) => (
              <NeuButton key={item} active={script === item} onClick={() => setScript(item)}>{item === 'h' ? 'হিরাগানা' : 'কাতাকানা'}</NeuButton>
            ))}
            <NeuButton onClick={add}><Plus size={16} /> কানা</NeuButton>
          </div>
        </div>
        <p className="subtext mt-3 text-xs">মোট {list.length}টি অক্ষর</p>
      </NeuCard>

      <NeuCard>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {list.map(([char, romaji], index) => (
            <div key={`${script}-${index}`} className="flex min-w-0 items-end gap-2 rounded-[15px] border border-[var(--line)] bg-[var(--surface-subtle)] p-3">
              <div className="jp flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-[13px] bg-accent/10 text-2xl font-extrabold text-accent">{char || '?'}</div>
              <TextField label="অক্ষর" value={char} onChange={(value) => update(index, 0, value)} />
              <TextField label="Romaji" value={romaji} onChange={(value) => update(index, 1, value)} />
              <NeuButton className="!h-11 !w-11 !shrink-0 !px-0 !text-[var(--danger)]" onClick={() => remove(index)} aria-label={`${char || 'নতুন'} কানা মুছে ফেলো`}><Trash2 size={15} /></NeuButton>
            </div>
          ))}
        </div>
        {!list.length && <p className="subtext py-5 text-center text-sm">এই তালিকায় কোনো কানা নেই। «কানা» চাপে নতুন যোগ করো।</p>}
      </NeuCard>
      <SaveRow onClick={save} busy={busy} label="কানা পরিবর্তন সংরক্ষণ" />
    </div>
  );
}

function KanjiEditor({ notify }) {
  const { kanji, saveDocument } = useContent();
  const [draft, setDraft] = useDraft(kanji);
  const [level, setLevel] = useState('N5');
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(20);
  const [busy, setBusy] = useState(false);
  const list = draft[level] || [];
  const filtered = useMemo(() => list.filter((item) => `${item.k} ${item.bn} ${item.on?.join(' ')} ${item.kun?.join(' ')}`.toLowerCase().includes(query.trim().toLowerCase())), [list, query]);
  const update = (target, key, value) => setDraft((current) => ({
    ...current,
    [level]: current[level].map((item) => (item.k === target ? { ...item, [key]: value } : item)),
  }));
  const add = () => {
    let suffix = list.length + 1;
    let k = `新${suffix}`;
    while (list.some((item) => item.k === k)) {
      suffix += 1;
      k = `新${suffix}`;
    }
    setDraft((current) => ({ ...current, [level]: [...current[level], { k, bn: '', en: [], kun: [], on: [], stroke: 0 }] }));
    setQuery('');
    setLimit((value) => value + 20);
  };
  const save = async () => {
    const characters = (draft[level] || []).map((item) => item.k.trim()).filter(Boolean);
    if (new Set(characters).size !== characters.length) {
      notify('একই কাঞ্জি অক্ষর দুবার আছে। একটি মুছে বা বদলে আবার সংরক্ষণ করো।', true);
      return;
    }
    setBusy(true);
    const result = await saveDocument('kanji', draft);
    setBusy(false);
    notify(result.warning || 'কাঞ্জি কনটেন্ট সংরক্ষিত হয়েছে।', Boolean(result.warning));
  };
  return (
    <div className="space-y-4">
      <NeuCard>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold">কাঞ্জি ম্যানেজার</h2>
            <p className="subtext mt-1 text-sm">অর্থ, on/kun পড়া, stroke সংখ্যা ও ইংরেজি keyword যোগ/edit/remove করো।</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {['N5', 'N4'].map((item) => <NeuButton key={item} active={level === item} onClick={() => { setLevel(item); setLimit(20); }}>{item}</NeuButton>)}
            <NeuButton onClick={add}><Plus size={16} /> কাঞ্জি</NeuButton>
          </div>
        </div>
        <input type="search" value={query} onChange={(event) => { setQuery(event.target.value); setLimit(20); }} placeholder="কাঞ্জি, বাংলা বা পড়া দিয়ে খোঁজো…" aria-label="কাঞ্জি খুঁজুন" className="admin-input mt-4" />
        <p className="subtext mt-2 text-xs">মোট {list.length}টি ・ ফলাফল {filtered.length}টি</p>
      </NeuCard>

      {filtered.slice(0, limit).map((item) => (
        <NeuCard key={item.k}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="jp flex h-14 w-14 items-center justify-center rounded-[16px] bg-accent/10 text-3xl font-extrabold text-accent">{item.k}</div>
            <NeuButton className="!text-[var(--danger)]" onClick={() => setDraft((current) => ({ ...current, [level]: current[level].filter((entry) => entry.k !== item.k) }))} aria-label={`${item.k} কাঞ্জি মুছে ফেলো`}><Trash2 size={16} /></NeuButton>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <TextField label="কাঞ্জি অক্ষর" value={item.k} onChange={(value) => update(item.k, 'k', value.trim())} />
            <TextField label="বাংলা অর্থ" value={item.bn} onChange={(value) => update(item.k, 'bn', value)} />
            <TextField label="Stroke" type="number" min="0" value={item.stroke} onChange={(value) => update(item.k, 'stroke', value)} />
            <TextField label="On’yomi (কমা দিয়ে)" value={(item.on || []).join(', ')} onChange={(value) => update(item.k, 'on', value.split(',').map((part) => part.trim()).filter(Boolean))} />
            <TextField label="Kun’yomi (কমা দিয়ে)" value={(item.kun || []).join(', ')} onChange={(value) => update(item.k, 'kun', value.split(',').map((part) => part.trim()).filter(Boolean))} />
            <div className="sm:col-span-2 xl:col-span-4"><TextField label="English keywords (কমা দিয়ে)" value={(item.en || []).join(', ')} onChange={(value) => update(item.k, 'en', value.split(',').map((part) => part.trim()).filter(Boolean))} /></div>
          </div>
        </NeuCard>
      ))}
      {filtered.length > limit && <div className="text-center"><NeuButton onClick={() => setLimit((value) => value + 20)}>আরও {Math.min(20, filtered.length - limit)}টি দেখাও</NeuButton></div>}
      <SaveRow onClick={save} busy={busy} label="কাঞ্জি পরিবর্তন সংরক্ষণ" />
    </div>
  );
}

function DataManager({ notify }) {
  const { exportDocuments, importDocuments, resetDocument, refresh, source, cloudEnabled, loading } = useContent();
  const onboarding = useOnboarding();
  const inputRef = useRef(null);
  const download = () => {
    const blob = new Blob([exportDocuments()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `minasan-backup-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const upload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const result = await importDocuments(JSON.parse(await file.text()));
      notify(result.ok ? (result.warning || 'JSON backup imported.') : result.error, !result.ok || Boolean(result.warning));
    } catch {
      notify('JSON ফাইলটি পড়া যায়নি।', true);
    }
    event.target.value = '';
  };
  return (
    <div className="space-y-4">
      <NeuCard>
        <h2 className="text-xl font-extrabold">ব্যাকআপ, Import ও Restore</h2>
        <p className="subtext mt-1 text-sm">সব admin পরিবর্তন JSON-এ export করে অন্য ডিভাইসে import করা যাবে। Supabase যুক্ত থাকলে content_documents table-এও sync হয়।</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <NeuButton onClick={download}><Download size={16} /> JSON ডাউনলোড</NeuButton>
          <NeuButton onClick={() => inputRef.current?.click()}><Upload size={16} /> JSON Import</NeuButton>
          <input ref={inputRef} type="file" accept="application/json,.json" className="sr-only" onChange={upload} />
          <NeuButton onClick={async () => { const result = await refresh(); notify(result.ok ? 'ক্লাউড কনটেন্ট রিফ্রেশ হয়েছে।' : 'ক্লাউড থেকে আনা যায়নি; লোকাল কনটেন্ট ব্যবহার হচ্ছে।', !result.ok); }}><RefreshCw size={16} /> ক্লাউড রিফ্রেশ</NeuButton>
        </div>
        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <span className="badge">সক্রিয় উৎস: {source}</span>
          <span className="badge">{cloudEnabled ? 'Supabase connected' : 'Local-only mode'}</span>
          {loading && <span className="badge">লোড হচ্ছে…</span>}
        </div>
      </NeuCard>

      <NeuCard>
        <h3 className="font-extrabold">রিসেট অপশন</h3>
        <p className="subtext mt-1 text-sm">নিচের কাজগুলো লোকাল admin override মুছে built-in/ক্লাউড কনটেন্ট ফিরিয়ে আনে।</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {[
            ['settings', 'সাইট সেটিংস'],
            ['prefectures', 'গন্তব্য'],
            ['mock_questions', 'প্রশ্ন ব্যাংক'],
            ['lessons', 'লেসন'],
            ['kana', 'কানা'],
            ['kanji', 'কাঞ্জি'],
          ].map(([key, label]) => (
            <NeuButton key={key} onClick={async () => { await resetDocument(key); notify(`${label} রিসেট হয়েছে।`); }}><RotateCcw size={15} /> {label}</NeuButton>
          ))}
          <NeuButton className="!text-[var(--danger)]" onClick={() => { onboarding.resetOnboarding(); notify('প্রথম-use onboarding রিসেট হয়েছে। হোম খুললে গন্তব্য বাছাই দেখা যাবে।'); }}><RotateCcw size={15} /> Onboarding রিসেট</NeuButton>
        </div>
      </NeuCard>
    </div>
  );
}

function Overview({ setTab }) {
  const { lessons, kana, kanji, prefectures, settings, mockQuestions, source } = useContent();
  const online = useOnlineStatus();
  const words = [...(lessons.N5 || []), ...(lessons.N4 || [])].reduce((sum, lesson) => sum + (lesson.v?.length || 0), 0);
  const stats = [
    ['লেসন', (lessons.N5?.length || 0) + (lessons.N4?.length || 0)],
    ['শব্দ', words],
    ['কানা', (kana.h?.length || 0) + (kana.k?.length || 0)],
    ['কাঞ্জি', (kanji.N5?.length || 0) + (kanji.N4?.length || 0)],
    ['গন্তব্য', prefectures.length],
    ['কাস্টম প্রশ্ন', mockQuestions.length],
  ];
  return (
    <div className="space-y-4">
      <NeuCard>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="badge badge-accent"><ShieldCheck size={14} /> সুরক্ষিত ম্যানেজমেন্ট রুট</div>
            <h2 className="mt-3 text-2xl font-extrabold">সব কনটেন্ট এক জায়গা থেকে নিয়ন্ত্রণ</h2>
            <p className="subtext mt-2 max-w-2xl text-sm leading-7">/foisal420 ছাড়া অন্য কোনো admin URL নেই। পরিবর্তন এই ডিভাইসে local-ভাবে সংরক্ষিত হয়; Supabase কনফিগার থাকলে ক্লাউডেও sync হয়।</p>
          </div>
          <span className="badge"><span className={cn('h-2 w-2 rounded-full', online ? 'bg-success' : 'bg-warning')} /> {online ? <Wifi size={13} /> : <WifiOff size={13} />} {online ? 'Online' : 'Offline mode'}</span>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {stats.map(([label, value]) => (
            <div key={label} className="rounded-[16px] border border-[var(--line)] bg-[var(--surface-subtle)] p-4 text-center">
              <div className="text-2xl font-extrabold text-accent">{Number(value).toLocaleString('bn-BD')}</div>
              <div className="subtext mt-1 text-xs font-bold">{label}</div>
            </div>
          ))}
        </div>
      </NeuCard>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {TABS.filter((tab) => !['overview', 'data'].includes(tab.id)).map((tab) => {
          const Icon = tab.icon;
          return (
            <button key={tab.id} type="button" onClick={() => setTab(tab.id)} className="neu flex min-h-[100px] items-center gap-4 p-5 text-left card-hover">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[15px] bg-accent/10 text-accent"><Icon size={22} /></span>
              <span><span className="block font-extrabold">{tab.label}</span><span className="jp subtext mt-1 block text-xs">{tab.jp}</span></span>
            </button>
          );
        })}
      </div>
      <NeuCard className="!p-4">
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="badge">Content source: {source}</span>
          <span className="badge">Mock: {settings.mockTest.questionCount} questions / {settings.mockTest.durationMinutes} min</span>
          <span className="badge">Pass: {settings.mockTest.passMark}%</span>
        </div>
      </NeuCard>
    </div>
  );
}

function CloudAdminStatus({ cloudEnabled }) {
  const { user, authReady } = useProgress();
  if (!cloudEnabled) {
    return (
      <div className="rounded-[16px] border border-[var(--line)] bg-[var(--surface-subtle)] p-4 text-sm leading-6">
        <b>লোকাল-অনলি মোড:</b> পরিবর্তন এই browser-এ সংরক্ষিত হবে। সব ডিভাইসে ভিডিও আপলোড ও কনটেন্ট প্রকাশ করতে Supabase সেটআপ ও admin লগইন প্রয়োজন।
      </div>
    );
  }
  if (!authReady) {
    return <div className="rounded-[16px] border border-[var(--line)] p-4 text-sm font-bold">Admin session যাচাই হচ্ছে…</div>;
  }
  if (user?.app_metadata?.role === 'admin') {
    return (
      <div className="flex flex-wrap items-center gap-2 rounded-[16px] border border-success/30 bg-success/10 p-4 text-sm font-bold text-success" role="status">
        <ShieldCheck size={18} /> Cloud admin session সক্রিয় — কনটেন্ট সংরক্ষণ ও ভিডিও আপলোড অনুমোদিত।
        <span className="subtext font-semibold">{user.email}</span>
      </div>
    );
  }
  const email = typeof user?.email === 'string' ? user.email : 'YOUR_LOGIN_EMAIL';
  return (
    <div className="rounded-[16px] border border-warning/35 bg-warning/10 p-4 text-sm leading-6" role="alert">
      <div className="flex items-start gap-2 font-extrabold text-warning">
        <ShieldCheck className="mt-0.5 shrink-0" size={18} />
        <div>
          <p>Cloud admin লগইন প্রয়োজন</p>
          <p className="mt-1 font-semibold text-[var(--text)]">
            {user
              ? `বর্তমান account (${email}) admin নয়। নিচের SQL চালিয়ে role দিন, তারপর sign out/in করুন।`
              : '`/foisal420` জানা মানেই database admin হওয়া নয়। আগে একটি Supabase account-এ sign in করুন।'}
          </p>
        </div>
      </div>
      {!user && <Link to="/auth" className="neu-btn mt-3 inline-flex min-h-[44px] items-center gap-2 px-4 text-sm font-extrabold"><LogIn size={16} /> Admin account-এ sign in</Link>}
      {user && (
        <pre className="mt-3 overflow-x-auto rounded-[12px] bg-[var(--surface)] p-3 text-left text-[11px] leading-5 text-[var(--text)]"><code>{`update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
where email = '${email.replace(/'/g, "''")}';`}</code></pre>
      )}
    </div>
  );
}

export default function Admin() {
  const [tab, setTab] = useState('overview');
  const { cloudEnabled } = useContent();
  const [notice, setNotice] = useState(null);
  const notify = (message, warning = false) => {
    setNotice({ message, warning });
    window.clearTimeout(notify.timer);
    notify.timer = window.setTimeout(() => setNotice(null), 6000);
  };
  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'হোম', to: '/' }, { label: 'অ্যাডমিন প্যানেল' }]} />
      <SectionTitle jp="かんりパネル" bn="Minasan অ্যাডমিন প্যানেল" sub="গন্তব্য, ভিডিও, লেসন, কাঞ্জি, প্রশ্ন, মক টেস্ট ও সাইট সেটিংস—সবকিছু এখান থেকে পরিচালনা করো।" />
      <CloudAdminStatus cloudEnabled={cloudEnabled} />
      {notice && (
        <div role={notice.warning ? 'alert' : 'status'} className={cn('rounded-[15px] border p-4 text-sm font-bold', notice.warning ? 'border-accent/30 bg-accent/10 text-accent' : 'border-success/30 bg-success/10 text-success')}>
          {notice.message}
        </div>
      )}
      <div className="grid items-start gap-5 lg:grid-cols-[230px_minmax(0,1fr)]">
        <nav aria-label="অ্যাডমিন বিভাগ" className="neu flex gap-2 overflow-x-auto p-2 lg:sticky lg:top-24 lg:flex-col lg:overflow-visible">
          {TABS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                aria-pressed={tab === item.id}
                className={cn('flex min-h-[48px] shrink-0 items-center gap-3 rounded-[13px] px-3 text-left text-sm font-extrabold transition lg:w-full', tab === item.id ? 'bg-accent/10 text-accent' : 'subtext hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]')}
              >
                <Icon size={18} className="shrink-0" />
                <span className="whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="min-w-0">
          {tab === 'overview' && <Overview setTab={setTab} />}
          {tab === 'prefectures' && <PrefectureEditor notify={notify} />}
          {tab === 'mock' && <SettingsEditor notify={notify} />}
          {tab === 'questions' && <QuestionBankEditor notify={notify} />}
          {tab === 'lessons' && <LessonsEditor notify={notify} />}
          {tab === 'kana' && <KanaEditor notify={notify} />}
          {tab === 'kanji' && <KanjiEditor notify={notify} />}
          {tab === 'visibility' && <VisibilityEditor notify={notify} />}
          {tab === 'settings' && <SettingsEditor notify={notify} />}
          {tab === 'data' && <DataManager notify={notify} />}
        </div>
      </div>
      <p className="subtext flex flex-wrap items-center gap-2 text-xs"><ExternalLink size={13} /> পাবলিক অ্যাপে ফিরতে উপরের মেনু থেকে হোম-এ যাও। এই পাতার URL সার্চ ইঞ্জিনে index হয় না।</p>
    </div>
  );
}
