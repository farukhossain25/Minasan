import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Cloud, LogIn, LogOut, Mail, ShieldCheck, User, UserCheck } from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import { useProfile } from '../context/ProfileContext';
import { useLanguage } from '../i18n/LanguageContext';
import { supabaseConfigError } from '../lib/supabase';
import { Breadcrumbs, NeuButton, NeuCard, SectionTitle } from '../components/ui';

function friendlyAuthError(error, provider = 'email') {
  const message = String(error?.message || '').toLowerCase();
  if (message.includes('rate') || message.includes('429') || message.includes('too many')) return 'অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করো।';
  if (message.includes('invalid') && message.includes('email')) return 'ইমেইল ঠিকানাটি সঠিক নয়। আবার দেখে নাও।';
  if (message.includes('network') || message.includes('fetch') || message.includes('failed to fetch')) return 'ইন্টারনেট সংযোগ যাচাই করে আবার চেষ্টা করো।';
  return provider === 'google'
    ? 'Google লগইন শুরু করা যায়নি। কিছুক্ষণ পরে আবার চেষ্টা করো।'
    : 'লগইন লিংক পাঠানো যায়নি। কিছুক্ষণ পরে আবার চেষ্টা করো।';
}

export default function Auth() {
  const { user, authReady, supabaseEnabled, syncStatus, signInWithEmail, signInWithGoogle, signOut } = useProgress();
  const { displayName: profileName, avatarUrl: profileAvatar } = useProfile();
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const accountEmail = typeof user?.email === 'string' ? user.email : '';
  const avatar = profileAvatar || null;
  const displayName = profileName || accountEmail.split('@')[0] || t('শিক্ষার্থী');

  const submit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setBusy(true);
    setMessage('');
    setError(false);
    const { error: authError } = await signInWithEmail(email.trim());
    setBusy(false);
    setError(Boolean(authError));
    setMessage(authError ? friendlyAuthError(authError) : 'ইমেইলে লগইন লিংক পাঠানো হয়েছে। ইনবক্স দেখো।');
  };

  const google = async () => {
    setBusy(true);
    setMessage('');
    setError(false);
    const { error: authError } = await signInWithGoogle();
    if (authError) {
      setBusy(false);
      setError(true);
      setMessage(friendlyAuthError(authError, 'google'));
    } else {
      setMessage('Google-এ নিয়ে যাওয়া হচ্ছে… ・ グーグルへいどう');
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Breadcrumbs items={[{ label: 'হোম', to: '/' }, { label: 'অ্যাকাউন্ট' }]} />
      <SectionTitle jp="アカウント" bn="অ্যাকাউন্ট ・ ログイン" sub="Google দিয়ে সাইন আপ বা লগইন — আর লগইন ছাড়াই সব পড়া ও শেখা যাবে" />

      <NeuCard className="flex items-start gap-3 !p-4">
        <span className="neu-inset flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-success"><UserCheck size={19} /></span>
        <div>
          <div className="font-extrabold">লগইন একদম ঐচ্ছিক ・ ログインはにんいです</div>
          <p className="subtext mt-1 text-sm leading-6">সাইন আপ না করলেও শব্দ, বই, কানা, কাঞ্জি, Auto-read ও কুইজ ব্যবহার করা যাবে। লগইন করলে প্রগ্রেস ক্লাউডে sync হয়।</p>
          <Link to="/" className="neu-btn mt-2 inline-flex min-h-[44px] items-center gap-1.5 px-3 text-sm font-extrabold text-accent">লগইন ছাড়াই পড়ি <ArrowRight size={15} /></Link>
        </div>
      </NeuCard>

      <NeuCard>
        {supabaseConfigError && (
          <div className="neu-inset mb-4 rounded-2xl p-4 text-sm leading-7 text-accent">
            ⚠️ Supabase কনফিগারেশন ঠিক নেই: {supabaseConfigError}<br />
            `.env`-এর URL ও anon key ঠিক করে আবার build করো। অ্যাপটি এখন লোকাল মোডে চলছে।
          </div>
        )}
        {!supabaseEnabled && !supabaseConfigError && (
          <div className="neu-inset mb-4 rounded-2xl p-4 text-sm leading-7">
            <Cloud className="mb-2 text-accent" />
            <b>ローカルモード ・ লোকাল মোড</b><br />
            Supabase এখনো কনফিগার করা হয়নি। প্রগ্রেস এই ডিভাইসেই সেভ হচ্ছে। ক্লাউড sync ও Google লগইন চালু করতে <code className="text-accent">.env</code> ফাইলে <code>VITE_SUPABASE_URL</code> ও <code>VITE_SUPABASE_ANON_KEY</code> দাও এবং Supabase-এ Google provider চালু করো।
          </div>
        )}
        {!authReady ? (
          <p className="subtext">লোড হচ্ছে… ・ よみこみちゅう</p>
        ) : user ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              {avatar ? (
                <img src={avatar} alt="" className="neu-inset h-14 w-14 rounded-2xl object-cover" referrerPolicy="no-referrer" />
              ) : (
                <div className="neu-inset flex h-14 w-14 items-center justify-center rounded-2xl text-success"><User /></div>
              )}
              <div className="min-w-0">
                <div className="font-extrabold">ログインちゅう ・ লগইন করা আছে</div>
                <div data-no-translate className="truncate font-semibold">{displayName}</div>
                <div data-no-translate className="subtext truncate text-xs">{accountEmail}</div>
              </div>
            </div>
            <div className="chip"><ShieldCheck size={14} className="text-success" /> {syncStatus === 'synced' ? 'সিঙ্ক হয়েছে' : syncStatus === 'syncing' ? 'সিঙ্ক হচ্ছে…' : syncStatus === 'error' ? 'সিঙ্ক সমস্যা' : 'লোকাল'}</div>
            <div className="grid gap-2 sm:grid-cols-2">
              <Link to="/profile" className="neu-btn inline-flex min-h-[44px] items-center justify-center gap-2 px-4 text-sm font-extrabold"><UserCheck size={17} /> আমার প্রোফাইল</Link>
              <NeuButton onClick={signOut}><LogOut size={17} /> ログアウト ・ লগআউট</NeuButton>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <button
              type="button"
              onClick={google}
              disabled={busy || !supabaseEnabled}
              className="neu-btn flex w-full items-center justify-center gap-3 !rounded-[20px] px-5 py-3.5 text-sm font-extrabold disabled:cursor-not-allowed disabled:opacity-50"
            >
              <GoogleIcon />
              <span>{busy ? 'অপেক্ষা করো…' : 'Google দিয়ে সাইন আপ / লগইন'}</span>
              <span className="jp hidden text-[10px] font-bold subtext sm:inline">グーグルでログイン</span>
            </button>

            <div className="flex items-center gap-3">
              <span className="h-px flex-1 bg-[var(--line)]" />
              <span className="subtext text-[11px] font-bold">অথবা ইমেইল ・ またはメール</span>
              <span className="h-px flex-1 bg-[var(--line)]" />
            </div>

            <form onSubmit={submit} className="space-y-4">
              <p className="subtext text-sm leading-7">ইমেইল দাও — পাসওয়ার্ড ছাড়াই magic link পাঠাবো। লগইন করলে তোমার প্রগ্রেস database-এ সেভ হবে।</p>
              <div className="neu-inset flex items-center gap-2 rounded-2xl px-4 py-1">
                <Mail size={18} className="subtext" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  inputMode="email"
                  maxLength={254}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tomar@email.com"
                  aria-label="ইমেইল ঠিকানা"
                  className="min-h-[44px] min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--muted)]"
                />
              </div>
              <NeuButton type="submit" disabled={busy || !supabaseEnabled} className="w-full !bg-accent-fill !text-white"><LogIn size={17} /> {busy ? 'পাঠানো হচ্ছে…' : 'লগইন লিংক পাঠাও'}</NeuButton>
            </form>

            {message && <p role={error ? 'alert' : 'status'} className={`rounded-xl border p-3 text-sm font-semibold ${error ? 'border-accent/25 bg-accent/10 text-accent' : 'border-success/25 bg-success/10 text-success'}`}>{message}</p>}
          </div>
        )}
      </NeuCard>

      <p className="subtext text-center text-xs leading-6">🔒 Google-এর পাসওয়ার্ড Minasan কখনো দেখবে না। Supabase Authentication শুধু তোমার নাম, ইমেইল ও প্রোফাইল ছবি দেবে।</p>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <path fill="#4285F4" d="M21.6 12.23c0-.68-.06-1.36-.19-2.02H12v3.83h5.38a4.6 4.6 0 0 1-2 3.02v2.48h3.23c1.9-1.74 2.99-4.31 2.99-7.31z" />
      <path fill="#34A853" d="M12 22c2.7 0 4.98-.9 6.63-2.43l-3.24-2.48c-.9.6-2.05.96-3.39.96-2.61 0-4.82-1.76-5.61-4.12H3.06v2.56A10 10 0 0 0 12 22z" />
      <path fill="#FBBC05" d="M6.39 13.93A6 6 0 0 1 6.07 12c0-.67.12-1.32.31-1.93V7.51H3.06A10 10 0 0 0 2 12c0 1.61.39 3.14 1.06 4.49l3.33-2.56z" />
      <path fill="#EA4335" d="M12 5.95c1.47 0 2.78.5 3.82 1.5l2.86-2.86A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.94 5.51l3.33 2.56C7.18 7.71 9.39 5.95 12 5.95z" />
    </svg>
  );
}