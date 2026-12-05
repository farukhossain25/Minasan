import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { videoInfo } from '../lib/video';
import { NeuButton } from './ui';

export default function PrefectureVideo({ prefecture, onComplete }) {
  const info = videoInfo(prefecture?.videos?.[0]?.url || prefecture?.videoUrl || '');
  const [failed, setFailed] = useState(false);
  const frameRef = useRef(null);

  useEffect(() => {
    setFailed(false);
  }, [info.url]);

  useEffect(() => {
    if (!['youtube', 'vimeo'].includes(info.kind)) return undefined;
    const receive = (event) => {
      if (info.kind === 'youtube' && !/https?:\/\/([^/]*\.)?youtube(-nocookie)?\.com$/.test(event.origin)) return;
      if (info.kind === 'vimeo' && !/https?:\/\/([^/]*\.)?vimeo\.com$/.test(event.origin)) return;
      let data = event.data;
      if (typeof data === 'string') {
        try { data = JSON.parse(data); } catch { return; }
      }
      if (info.kind === 'youtube' && (data?.event === 'onStateChange' && Number(data.info) === 0)) onComplete?.('video');
      if (info.kind === 'youtube' && data?.event === 'infoDelivery' && Number(data.info?.playerState) === 0) onComplete?.('video');
      if (info.kind === 'vimeo' && data?.event === 'finish') onComplete?.('video');
    };
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, [info.kind, onComplete]);

  const listen = () => {
    const frame = frameRef.current;
    if (!frame?.contentWindow) return;
    try {
      if (info.kind === 'youtube') {
        frame.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 'minasan-prefecture-video' }), '*');
        frame.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'addEventListener', args: ['onStateChange'] }), '*');
      } else if (info.kind === 'vimeo') {
        frame.contentWindow.postMessage(JSON.stringify({ method: 'addEventListener', value: 'finish' }), '*');
      }
    } catch {
      /* the video itself remains usable even if the player API is blocked */
    }
  };

  if (info.kind === 'none') {
    return (
      <div className="rounded-[18px] border border-dashed border-[var(--line-strong)] bg-[var(--surface-subtle)] p-5 text-center">
        <AlertTriangle className="mx-auto text-warning" size={26} />
        <p className="mt-2 font-extrabold">এই গন্তব্যের ভিডিও এখনো যুক্ত হয়নি</p>
        <p className="subtext mt-1 text-sm">অ্যাডমিন <b>/foisal420</b> থেকে ভিডিও যোগ করলে পরেরবার এখানে দেখাবে।</p>
        <NeuButton className="mt-4 !bg-accent-fill !text-white" onClick={() => onComplete?.('no-video')}>
          অ্যাপে প্রবেশ করো
        </NeuButton>
      </div>
    );
  }

  if (info.kind === 'file') {
    return (
      <div className="overflow-hidden rounded-[20px] border border-[var(--line)] bg-black shadow-sm">
        <video
          id="prefecture-video"
          key={info.url}
          className="aspect-video w-full bg-black"
          src={info.url}
          controls
          autoPlay
          playsInline
          preload="metadata"
          aria-label={`${prefecture?.nameBn || 'গন্তব্য'}-এর পরিচয় ভিডিও`}
          onEnded={() => onComplete?.('video')}
          onError={() => setFailed(true)}
        />
        {failed && (
          <div className="bg-[var(--surface)] p-4 text-center">
            <p className="text-sm font-bold text-accent">ভিডিওটি লোড করা যায়নি। সংযোগ যাচাই করে আবার চেষ্টা করো।</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <NeuButton onClick={() => setFailed(false)}><RotateCcw size={16} /> আবার চেষ্টা</NeuButton>
              <span className="subtext self-center text-xs">ভিডিও শেষ না হওয়া পর্যন্ত অ্যাপ লক থাকবে।</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[20px] border border-[var(--line)] bg-black shadow-sm">
      <iframe
        id="prefecture-video"
        ref={frameRef}
        key={info.url}
        className="aspect-video w-full"
        src={info.url}
        title={`${prefecture?.nameBn || 'গন্তব্য'}-এর পরিচয় ভিডিও`}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        onLoad={listen}
      />
      <div className="flex flex-wrap items-center justify-between gap-2 bg-[var(--surface)] p-3">
        <span className="subtext text-xs">ভিডিও শেষ হলেই Minasan খুলে যাবে</span>
        <NeuButton onClick={() => setFailed(true)} aria-label="ভিডিও চালু হচ্ছে না">সমস্যা হচ্ছে?</NeuButton>
      </div>
      {failed && (
        <div className="border-t border-[var(--line)] bg-[var(--surface)] p-3 text-center">
          <p className="text-sm text-accent">Player-এ সমস্যা হলে সংযোগ/ভিডিও URL যাচাই করো। ভিডিও শেষ হলেই অ্যাপ খুলবে।</p>
        </div>
      )}
    </div>
  );
}
