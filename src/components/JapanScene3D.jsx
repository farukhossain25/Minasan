import { useEffect, useId, useRef, useState } from 'react';
import { cn } from '../lib/utils';

function Mountain({ id, x = 0, y = 0, scale = 1, snow = '#fff7ed' }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M0 150 L92 18 Q98 8 105 18 L198 150 Z" fill={`url(#${id}-rock)`} />
      <path d="M57 67 L92 18 Q98 8 105 18 L141 68 L120 58 L107 71 L92 52 L79 72 L68 61 Z" fill={snow} />
      <path d="M0 150 L92 18 Q98 8 105 18 L198 150 Z" fill={`url(#${id}-shade)`} opacity=".32" />
    </g>
  );
}

function Cloud({ x, y, scale = 1, className = '' }) {
  return (
    <g className={className} transform={`translate(${x} ${y}) scale(${scale})`} opacity=".82">
      <ellipse cx="48" cy="24" rx="45" ry="16" fill="#fff" />
      <circle cx="35" cy="14" r="20" fill="#fff" />
      <circle cx="62" cy="10" r="25" fill="#fff" />
      <ellipse cx="55" cy="29" rx="53" ry="12" fill="#e9f2f7" opacity=".55" />
    </g>
  );
}

function Torii({ x = 0, y = 0, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="72" cy="132" rx="82" ry="17" fill="#301d2b" opacity=".2" />
      <path d="M19 24h110v13H19z" fill="#d94135" />
      <path d="M9 13q63-24 127 0v13H9z" fill="#b92e2a" />
      <path d="M20 12q52-16 105 0" fill="none" stroke="#f0644f" strokeWidth="4" strokeLinecap="round" />
      <rect x="29" y="31" width="13" height="96" rx="4" fill="#d94135" />
      <rect x="104" y="31" width="13" height="96" rx="4" fill="#c73731" />
      <rect x="25" y="43" width="119" height="10" rx="3" fill="#d94135" />
      <rect x="34" y="119" width="27" height="8" rx="3" fill="#6b2830" />
      <rect x="91" y="119" width="27" height="8" rx="3" fill="#6b2830" />
      <rect x="66" y="34" width="13" height="24" rx="2" fill="#2a2730" />
      <path d="M69 40h7M69 47h7" stroke="#f5c76c" strokeWidth="2" />
    </g>
  );
}

function Pagoda({ x = 0, y = 0, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="70" cy="202" rx="68" ry="15" fill="#2a2030" opacity=".2" />
      {[0, 1, 2].map((level) => {
        const top = 18 + level * 56;
        const width = 55 + level * 12;
        return (
          <g key={level}>
            <path d={`M${70 - width} ${top + 27} Q70 ${top - 3} ${70 + width} ${top + 27} L${70 + width - 8} ${top + 35} L${70 - width + 8} ${top + 35}Z`} fill="#33303d" />
            <path d={`M${70 - width + 5} ${top + 25} Q70 ${top + 2} ${70 + width - 5} ${top + 25}`} fill="none" stroke="#62586b" strokeWidth="3" />
            <rect x={70 - width + 15} y={top + 34} width={width * 2 - 30} height="31" rx="2" fill="#f0d5b0" />
            <rect x={70 - width + 23} y={top + 41} width="10" height="24" fill="#593e3a" />
            <rect x={70 + width - 33} y={top + 41} width="10" height="24" fill="#593e3a" />
            <rect x="66" y={top + 30} width="8" height="39" fill="#a84539" />
          </g>
        );
      })}
      <path d="M70 0v21" stroke="#6d5141" strokeWidth="4" />
      <circle cx="70" cy="3" r="4" fill="#e7b759" />
    </g>
  );
}

function TokyoSkyline({ x = 0, y = 0, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="164" cy="204" rx="173" ry="22" fill="#171a2c" opacity=".25" />
      <path d="M2 198h320v15H2z" fill="#273447" />
      <path d="M20 198v-81h47v81M73 198v-122h62v122M143 198v-93h42v93M194 198v-147h57v147M260 198v-70h47v70" fill="#35455a" />
      <path d="M20 198v-81h17v81M143 198v-93h13v93M260 198v-70h15v70" fill="#27364a" />
      <g fill="#ffd68a">
        {[0, 1, 2, 3].map((row) => [0, 1, 2].map((col) => (
          <rect key={`${row}-${col}`} x={82 + col * 16} y={91 + row * 23} width="8" height="10" rx="1" className="scene-window" style={{ animationDelay: `${(row + col) * 0.35}s` }} />
        )))}
        {[0, 1, 2, 3].map((row) => <rect key={`t${row}`} x={206 + (row % 2) * 19} y={68 + row * 25} width="9" height="11" rx="1" className="scene-window" />)}
      </g>
      <g transform="translate(305 10)">
        <path d="M45 0v185M27 185h37L57 96H34ZM12 185h67" stroke="#ed6654" strokeWidth="6" strokeLinecap="round" />
        <path d="M31 88h29M25 116h41M20 147h51M37 46h17" stroke="#ed6654" strokeWidth="4" />
        <path d="M45 0v185" stroke="#ffb199" strokeWidth="2" />
        <circle cx="45" cy="19" r="5" fill="#ffd2a1" className="scene-beacon" />
      </g>
      <g className="scene-train">
        <rect x="-86" y="172" width="76" height="18" rx="8" fill="#e8edf2" />
        <rect x="-86" y="181" width="76" height="7" rx="3" fill="#dd524c" />
        <rect x="-73" y="176" width="12" height="6" rx="1" fill="#74a5ba" />
        <rect x="-54" y="176" width="12" height="6" rx="1" fill="#74a5ba" />
        <circle cx="-70" cy="192" r="4" fill="#18212e" />
        <circle cx="-27" cy="192" r="4" fill="#18212e" />
      </g>
    </g>
  );
}

function Petals() {
  const petals = [
    [74, 76, 0], [130, 132, 1.2], [207, 68, 2.3], [288, 116, 0.6],
    [385, 70, 1.8], [484, 120, 2.8], [556, 78, 0.9], [440, 174, 3.4],
  ];
  return (
    <g fill="#ffb7c9">
      {petals.map(([x, y, delay], index) => (
        <path
          key={index}
          className="scene-petal"
          style={{ animationDelay: `${delay}s`, animationDuration: `${5 + (index % 3)}s` }}
          transform={`translate(${x} ${y}) rotate(${index * 31})`}
          d="M0 0c5-7 12-5 10 2-1 5-8 8-10 2Z"
        />
      ))}
    </g>
  );
}

export default function JapanScene3D({ scene = 'fuji', name = 'জাপান', className, compact = false, webgl = !compact }) {
  const rawId = useId();
  const id = `scene-${rawId.replace(/[:]/g, '')}`;
  const frameRef = useRef(null);
  const webglHostRef = useRef(null);
  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    setWebglReady(false);
    if (!webgl || typeof window === 'undefined' || !('WebGLRenderingContext' in window)) return undefined;
    let disposed = false;
    let cleanup = () => {};
    import('./JapanWebGLScene')
      .then((module) => {
        if (disposed || !webglHostRef.current) return;
        try {
          cleanup = module.mountJapanWebGL(webglHostRef.current, {
            scene,
            onReady: () => setWebglReady(true),
            onError: () => setWebglReady(false),
          });
        } catch {
          setWebglReady(false);
          webglHostRef.current.replaceChildren();
        }
      })
      .catch(() => setWebglReady(false));
    return () => {
      disposed = true;
      cleanup();
    };
  }, [scene, webgl]);

  const move = (event) => {
    const frame = frameRef.current;
    if (!frame || event.pointerType === 'touch') return;
    const rect = frame.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    frame.style.setProperty('--scene-ry', `${x * 7}deg`);
    frame.style.setProperty('--scene-rx', `${-y * 5}deg`);
  };

  const reset = () => {
    frameRef.current?.style.setProperty('--scene-ry', '0deg');
    frameRef.current?.style.setProperty('--scene-rx', '0deg');
  };

  return (
    <div
      className={cn('japan-scene', compact && 'japan-scene--compact', className)}
      role="img"
      aria-label={`${name}-এর অ্যানিমেটেড ত্রি-মাত্রিক দৃশ্য`}
      onPointerMove={move}
      onPointerLeave={reset}
    >
      <div ref={frameRef} className="japan-scene__frame">
        <div ref={webglHostRef} className={cn('japan-scene__webgl', webglReady && 'is-ready')} aria-hidden="true" />
        <svg viewBox="0 0 640 420" preserveAspectRatio="xMidYMid meet" aria-hidden="true" style={webglReady ? { opacity: 0 } : undefined}>
          <defs>
            <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#7cc8df" />
              <stop offset=".52" stopColor="#c4e4e5" />
              <stop offset="1" stopColor="#ffe1c2" />
            </linearGradient>
            <linearGradient id={`${id}-rock`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#8d819e" />
              <stop offset=".55" stopColor="#675b7b" />
              <stop offset="1" stopColor="#443c5c" />
            </linearGradient>
            <linearGradient id={`${id}-shade`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#fff" stopOpacity=".15" />
              <stop offset=".5" stopColor="#241e35" stopOpacity="0" />
              <stop offset="1" stopColor="#241e35" stopOpacity=".55" />
            </linearGradient>
            <linearGradient id={`${id}-water`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#71c4cf" />
              <stop offset="1" stopColor="#387f9d" />
            </linearGradient>
            <radialGradient id={`${id}-sun`}>
              <stop offset="0" stopColor="#fff9d9" />
              <stop offset=".55" stopColor="#ffd49a" />
              <stop offset="1" stopColor="#ffb28f" stopOpacity="0" />
            </radialGradient>
            <filter id={`${id}-shadow`} x="-30%" y="-30%" width="160%" height="180%">
              <feDropShadow dx="0" dy="12" stdDeviation="11" floodColor="#243246" floodOpacity=".24" />
            </filter>
            <clipPath id={`${id}-clip`}><rect width="640" height="420" rx="28" /></clipPath>
          </defs>
          <g clipPath={`url(#${id}-clip)`}>
            <rect width="640" height="420" fill={`url(#${id}-sky)`} />
            <circle cx="515" cy="82" r="71" fill={`url(#${id}-sun)`} className="scene-sun" />
            <circle cx="515" cy="82" r="29" fill="#fff3cf" opacity=".9" />
            <Cloud x={54} y={54} scale={0.8} className="scene-cloud scene-cloud--one" />
            <Cloud x={394} y={124} scale={0.58} className="scene-cloud scene-cloud--two" />
            <path d="M0 275 Q116 240 233 274 T469 263 T700 272 V420 H0Z" fill="#91b9a4" opacity=".56" />
            <path d="M0 302 Q133 267 266 304 T518 284 T720 300 V420 H0Z" fill="#6d9f8c" opacity=".55" />

            {scene !== 'tokyo' && <Mountain id={id} x={330} y={79} scale={1.05} />}
            {scene === 'tokyo' && <Mountain id={id} x={400} y={118} scale={0.68} />}

            <g filter={`url(#${id}-shadow)`}>
              <path d="M66 326 Q92 290 172 288 L476 286 Q551 290 580 326 L548 367 Q510 397 318 397 Q124 395 79 363Z" fill="#416a68" />
              <path d="M72 318 Q113 276 191 281 L467 276 Q548 281 572 320 L545 347 Q487 371 318 367 Q148 367 87 344Z" fill="#82ad78" />
              <path d="M87 344 Q154 367 318 367 Q487 371 545 347 L534 367 Q488 397 318 397 Q154 394 96 369Z" fill="#375753" />
              <path d="M116 336 Q243 311 412 329 T541 331 L530 348 Q409 347 281 354 T111 353Z" fill={`url(#${id}-water)`} className="scene-water" />
              <path d="M132 339 Q250 326 386 341" fill="none" stroke="#d4f2ec" strokeWidth="3" strokeLinecap="round" opacity=".65" className="scene-waterline" />
            </g>

            {scene === 'tokyo' ? <TokyoSkyline x={144} y={102} scale={0.83} /> : null}
            {scene === 'kyoto' ? (
              <g>
                <Pagoda x={348} y={82} scale={0.74} />
                <Torii x={130} y={169} scale={0.91} />
                <circle cx="119" cy="260" r="40" fill="#e998a4" opacity=".85" />
                <circle cx="146" cy="241" r="32" fill="#f3b2ba" opacity=".85" />
                <circle cx="511" cy="240" r="43" fill="#e998a4" opacity=".8" />
                <rect x="113" y="282" width="8" height="38" fill="#6b4b3d" />
                <rect x="505" y="274" width="8" height="37" fill="#6b4b3d" />
              </g>
            ) : null}
            {(scene === 'fuji' || scene === 'custom') ? (
              <g>
                <Torii x={234} y={176} scale={0.83} />
                <circle cx="137" cy="273" r="33" fill="#efb3ba" />
                <circle cx="156" cy="252" r="28" fill="#f7c6c7" />
                <rect x="134" y="289" width="7" height="30" fill="#6d4c3e" />
                <path d="M270 317q38-16 76 0" fill="none" stroke="#e9d1ab" strokeWidth="9" strokeLinecap="round" />
              </g>
            ) : null}

            <Petals />
            <g className="scene-sparkles" fill="#fff9d9">
              <circle cx="93" cy="100" r="2" />
              <circle cx="257" cy="60" r="2.5" />
              <circle cx="580" cy="176" r="2" />
              <circle cx="340" cy="123" r="1.8" />
            </g>
          </g>
        </svg>
        <span className="japan-scene__shine" aria-hidden="true" />
      </div>
    </div>
  );
}
