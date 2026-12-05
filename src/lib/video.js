function youtubeId(url) {
  const host = url.hostname.replace(/^www\./, '');
  if (host === 'youtu.be') return url.pathname.split('/').filter(Boolean)[0] || '';
  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
    if (url.pathname === '/watch') return url.searchParams.get('v') || '';
    const parts = url.pathname.split('/').filter(Boolean);
    if (['embed', 'shorts', 'live'].includes(parts[0])) return parts[1] || '';
  }
  return '';
}

function vimeoId(url) {
  const host = url.hostname.replace(/^www\./, '');
  if (host !== 'vimeo.com' && host !== 'player.vimeo.com') return '';
  const parts = url.pathname.split('/').filter(Boolean);
  return parts.find((part) => /^\d+$/.test(part)) || '';
}

export function videoInfo(value) {
  const text = String(value || '').trim();
  if (!text) return { kind: 'none', url: '' };
  if (text.startsWith('/') && !text.startsWith('//')) return { kind: 'file', url: text };
  try {
    const url = new URL(text);
    if (!['http:', 'https:'].includes(url.protocol)) return { kind: 'none', url: '' };
    const youtube = youtubeId(url);
    if (youtube) {
      return {
        kind: 'youtube',
        id: youtube,
        url: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtube)}?autoplay=1&rel=0&enablejsapi=1`,
      };
    }
    const vimeo = vimeoId(url);
    if (vimeo) {
      return {
        kind: 'vimeo',
        id: vimeo,
        url: `https://player.vimeo.com/video/${encodeURIComponent(vimeo)}?autoplay=1&title=0&byline=0`,
      };
    }
    return { kind: 'file', url: url.href };
  } catch {
    return { kind: 'none', url: '' };
  }
}
