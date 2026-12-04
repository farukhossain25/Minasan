import { useState } from 'react';
import { Cloud, LogIn, LogOut, Mail, ShieldCheck, User } from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import { supabaseConfigError } from '../lib/supabase';
import { NeuButton, NeuCard, SectionTitle } from '../components/ui';

export default function Auth() {
  const { user, authReady, supabaseEnabled, syncStatus, signInWithEmail, signOut } = useProgress();
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setBusy(true);
    setMessage('');
    const { error } = await signInWithEmail(email.trim());
    setBusy(false);
    setMessage(error ? `সমস্যা: ${error.message}` : 'ইমেইলে লগইন লিংক পাঠানো হয়েছে। ইনবক্স দেখো।');
  };

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <SectionTitle jp="アカウント" bn="অ্যাকাউন্ট ・ ログイン" sub="Supabase auth দিয়ে প্রгреস সব ডিভাইসে sync করো" />
      <NeuCard>
        {supabaseConfigError && (
          <div className="neu-inset mb-4 rounded-2xl p-4 text-sm leading-7 text-accent">
            ⚠️ Supabase কনফিগারেশন ঠিক নেই: {supabaseConfigError}<br />
            `.env`-এর URL ও anon key ঠিক করে আবার build করো। অ্যাপটি এখন লোকাল মোডে চলছে।
          </div>
        )}
        {!supabaseEnabled && (
          <div className="neu-inset mb-4 rounded-2xl p-4 text-sm leading-7">
            <Cloud className="mb-2 text-accent" />
            <b>ローカルモード ・ লোকাল মোড</b><br />
            Supabase এখনো কনফিগার করা হয়নি। প্রগ্রেস এই ডিভাইসেই সেভ হচ্ছে। ক্লাউড sync চালু করতে <code className="text-accent">.env</code> ফাইলে <code>VITE_SUPABASE_URL</code> ও <code>VITE_SUPABASE_ANON_KEY</code> দাও।
          </div>
        )}
        {!authReady ? (
          <p className="subtext">লোড হচ্ছে… ・ よみこみちゅう</p>
        ) : user ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="neu-inset flex h-14 w-14 items-center justify-center rounded-2xl text-success"><User /></div>
              <div className="min-w-0">
                <div className="font-extrabold">ログインちゅう ・ লগইন করা আছে</div>
                <div className="subtext truncate text-sm">{user.email}</div>
              </div>
            </div>
            <div className="chip"><ShieldCheck size={14} className="text-success" /> {syncStatus === 'synced' ? 'সিঙ্ক হয়েছে' : syncStatus === 'syncing' ? 'সিঙ্ক হচ্ছে…' : syncStatus === 'error' ? 'সিঙ্ক সমস্যা' : 'লোকাল'}</div>
            <NeuButton className="w-full" onClick={signOut}><LogOut size={17} /> ログアウト ・ লগআউট</NeuButton>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <p className="subtext text-sm leading-7">ইমেইল দাও — পাসওয়ার্ড ছাড়াই magic link পাঠাবো। লগইন করলে তোমার প্রগ্রেস database-এ সেভ হবে।</p>
            <div className="neu-inset flex items-center gap-2 rounded-2xl px-4 py-3">
              <Mail size={18} className="subtext" />
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tomar@email.com" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--muted)]" />
            </div>
            <NeuButton type="submit" disabled={busy || !supabaseEnabled} className="w-full !bg-accent !text-white"><LogIn size={17} /> {busy ? 'পাঠানো হচ্ছে…' : 'লগইন লিংক পাঠাও'}</NeuButton>
            {message && <p className="text-sm font-semibold text-success">{message}</p>}
          </form>
        )}
      </NeuCard>
    </div>
  );
}
