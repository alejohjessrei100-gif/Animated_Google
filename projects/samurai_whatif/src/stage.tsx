import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, spring, useVideoConfig, staticFile, delayRender, continueRender } from 'remotion';
import { SETS, BLUR, Tone, Layer } from './sets';
import { Figure, Head, Hand, Look, Expr, HandPose, INK, Baby, Katana } from './rig';

export const FPS = 30;
export const LILITA = '"Lilita One","Arial Black",Impact,sans-serif';
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const ease = (u: number) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
export const eout = (u: number) => 1 - Math.pow(1 - clamp(u), 3);
export const back = (u: number) => { u = clamp(u); return 1 + 2.70158 * Math.pow(u - 1, 3) + 1.70158 * Math.pow(u - 1, 2); };
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export const Fonts: React.FC = () => {
  const [h] = React.useState(() => delayRender('fonts'));
  React.useEffect(() => { const f = new FontFace('Lilita One', `url(${staticFile('fonts/LilitaOne.ttf')})`); f.load().then((ff) => { (document as any).fonts.add(ff); continueRender(h); }).catch(() => continueRender(h)); }, [h]);
  return null;
};

// ---------- tall background: the wide painted sets, scaled to the tall frame with parallax layers and the ~55% blur ----------
const LW = 3413;
const PAR: Record<Layer, number> = { far: 0.2, mid: 0.5, near: 0.8, fg: 1.3 };
export const Bg: React.FC<{ kind: 'hall' | 'gate' | 'forge'; tone: Tone; pan?: number; blurK?: number; dim?: number; only?: Layer[] }> = ({ kind, tone, pan = 0, blurK = 1.78, dim = 0, only }) => (
  <AbsoluteFill style={{ overflow: 'hidden', background: '#000' }}>
    {(['far', 'mid', 'near', 'fg'] as Layer[]).filter((l) => !only || only.includes(l)).map((l) => { const C = SETS[kind][l]; return (
      <div key={l} style={{ position: 'absolute', top: 0, left: -(LW - 1080) / 2 - pan * 420 * PAR[l], width: LW, height: 1920, filter: BLUR[l] ? `blur(${BLUR[l] * blurK}px)` : undefined }}>
        <div style={{ width: 1920, height: 1080, transform: 'scale(1.7778)', transformOrigin: '0 0' }}><C t={tone} /></div>
      </div>); })}
    {dim > 0 && <AbsoluteFill style={{ background: `rgba(0,0,0,${dim})` }} />}
  </AbsoluteFill>
);

// ---------- a character standing on a point (feet at x,y), height h ----------
export type CharP = { look: Look; x: number; y: number; h: number; yaw?: number; expr?: Expr; hand?: HandPose; handL?: HandPose; item?: React.ReactNode; flip?: boolean; rot?: number; op?: number; bob?: number; sq?: number; dx?: number; dy?: number; sil?: boolean };
export const Char: React.FC<CharP> = ({ look, x, y, h, yaw = 0, expr = 'neutral', hand = 'open', handL = 'open', item, flip, rot = 0, op = 1, bob = 1, sq = 0, dx = 0, dy = 0, sil }) => {
  const f = useCurrentFrame(); const kid = look.kid; h = h * 1.15; const w = h * (400 / (kid ? 560 : 820));
  const br = 1 + 0.012 * Math.sin(f * 0.15) * bob;
  return (
    <div style={{ position: 'absolute', left: x - w / 2 + dx, top: y - h + dy, width: w, height: h, opacity: op, transformOrigin: '50% 100%', transform: `rotate(${rot}deg) scale(${(flip ? -1 : 1) * (1 + sq)}, ${br - sq})`, filter: sil ? 'brightness(0)' : undefined }}>
      <Figure look={look} yaw={yaw} w={w} h={h} expr={expr} handR={hand} handL={handL} item={item} />
    </div>
  );
};

// ---------- fx ----------
export const Flash: React.FC<{ at: number; len?: number; color?: string }> = ({ at, len = 5, color = '#fff' }) => { const f = useCurrentFrame(); const u = (f - at) / len; return u < 0 || u > 1 ? null : <AbsoluteFill style={{ background: color, opacity: 0.9 * (1 - u) }} />; };
export const Shake: React.FC<{ at: number[]; amp?: number; children: React.ReactNode }> = ({ at, amp = 14, children }) => {
  const f = useCurrentFrame(); let a = 0; for (const t of at) { const u = f - t; if (u >= 0 && u < 6) a = Math.max(a, amp * (1 - u / 6)); }
  return <AbsoluteFill style={{ transform: `translate(${(rnd(f) - 0.5) * 2 * a}px, ${(rnd(f + 9) - 0.5) * 2 * a}px)` }}>{children}</AbsoluteFill>;
};
export const Zoom: React.FC<{ z0?: number; z1?: number; dur: number; ox?: number; oy?: number; children: React.ReactNode }> = ({ z0 = 1, z1 = 1.08, dur, ox = 540, oy = 1000, children }) => {
  const f = useCurrentFrame(); const z = lerp(z0, z1, clamp(f / Math.max(1, dur)));
  return <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${ox}px ${oy}px` }}>{children}</AbsoluteFill>;
};
export const Sparks: React.FC<{ x: number; y: number; from: number; to: number; n?: number; col?: string; spread?: number }> = ({ x, y, from, to, n = 22, col = '#FFD23A', spread = 1 }) => {
  const f = useCurrentFrame(); if (f < from || f > to) return null;
  return (<>{Array.from({ length: n }).map((_, i) => { const u = (((f - from) * 0.09 + rnd(i)) % 1), a = rnd(i + 5) * Math.PI * 2, d = (80 + rnd(i + 9) * 260) * u * spread; return <div key={i} style={{ position: 'absolute', left: x + Math.cos(a) * d, top: y + Math.sin(a) * d * 0.8 + u * u * 120, width: 14 * (1 - u) + 4, height: 14 * (1 - u) + 4, borderRadius: 8, background: i % 3 ? col : '#FFF4C8', boxShadow: `0 0 14px ${col}`, opacity: 1 - u }} />; })}</>);
};
export const Dust: React.FC<{ x: number; y: number; from: number; col?: string }> = ({ x, y, from, col = '#D8C8A8' }) => { const f = useCurrentFrame(); const u = (f - from) / 28; if (u < 0 || u > 1) return null; return <>{Array.from({ length: 9 }).map((_, i) => <div key={i} style={{ position: 'absolute', left: x + (i - 4) * 70 * u * 1.2 - 60, top: y - u * 120 - rnd(i) * 40, width: 150 + 120 * u, height: 110 + 90 * u, borderRadius: '50%', background: col, opacity: 0.55 * (1 - u) }} />)}</>; };
export const SpeedLines: React.FC<{ cx: number; cy: number; col?: string }> = ({ cx, cy, col = 'rgba(255,255,255,.7)' }) => { const f = useCurrentFrame(); return <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>{Array.from({ length: 32 }).map((_, i) => { const a = (i / 32) * Math.PI * 2 + rnd(Math.floor(f / 2) + i) * 0.05, r0 = 330 + rnd(i) * 60, r1 = 1500; return <line key={i} x1={cx + Math.cos(a) * r0} y1={cy + Math.sin(a) * r0} x2={cx + Math.cos(a) * r1} y2={cy + Math.sin(a) * r1} stroke={col} strokeWidth={3 + rnd(i + 3) * 5} />; })}</svg>; };
export const Vignette: React.FC = () => (<AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.34) 100%)', pointerEvents: 'none' }} />);
export const Grain: React.FC = () => { const f = useCurrentFrame(); return <AbsoluteFill style={{ opacity: 0.05, mixBlendMode: 'overlay', backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' seed='${f % 7}'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>")` }} />; };
export const Scan: React.FC<{ tear?: boolean }> = ({ tear }) => { const f = useCurrentFrame(); return (<AbsoluteFill style={{ pointerEvents: 'none' }}><AbsoluteFill style={{ backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,.28) 0 3px, rgba(0,0,0,0) 3px 7px)' }} />{tear && [0, 1, 2].map((i) => <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: ((f * 37 + i * 640) % 1900), height: 26 + rnd(f + i) * 40, background: 'rgba(255,255,255,.22)', transform: `translateX(${(rnd(f + i * 3) - 0.5) * 120}px)` }} />)}</AbsoluteFill>); };

// ---------- overlays (one large at a time) ----------
const pop = (f: number, at: number, d = 7) => (f < at ? 0 : back((f - at) / d));
export const NameTitle: React.FC<{ at?: number }> = ({ at = 6 }) => { const f = useCurrentFrame(); const s = pop(f, at); const s2 = clamp((f - at - 12) / 8);
  const st: React.CSSProperties = { fontFamily: LILITA, color: '#F3E3C3', WebkitTextStroke: '10px #2A1A10', paintOrder: 'stroke fill', textShadow: '0 10px 0 rgba(0,0,0,.35)', lineHeight: 0.95, textAlign: 'center' };
  return (<div style={{ position: 'absolute', left: 60, right: 160, top: 330, transform: `scale(${s})`, ...st }}><div style={{ fontSize: 170 }}>SAMURAI'S</div><div style={{ fontSize: 210 }}>SON</div><div style={{ fontSize: 66, fontStyle: 'italic', WebkitTextStroke: '6px #2A1A10', opacity: s2, marginTop: 14 }}>(that's you)</div></div>); };
export const Pill: React.FC<{ text: string; at?: number; x?: number; y?: number; rot?: number; sub?: string }> = ({ text, at = 0, x = 80, y = 340, rot = -3, sub }) => { const f = useCurrentFrame(); const s = pop(f, at); if (s <= 0) return null;
  return (<div style={{ position: 'absolute', left: x, top: y, transform: `rotate(${rot}deg) scale(${s})`, transformOrigin: '0 50%', background: '#fff', borderRadius: 999, padding: '14px 44px', boxShadow: '0 10px 18px rgba(0,0,0,.35)', fontFamily: LILITA, fontSize: 62, color: INK, letterSpacing: 2, whiteSpace: 'nowrap' }}>{text}{sub && <div style={{ fontSize: 30, letterSpacing: 1, marginTop: -6, color: '#5a524a' }}>{sub}</div>}</div>); };
export const Bubble: React.FC<{ text: string; at?: number; x?: number; y?: number; tail?: 'l' | 'r' }> = ({ text, at = 0, x = 90, y = 360, tail = 'l' }) => { const f = useCurrentFrame(); const s = pop(f, at); if (s <= 0) return null;
  return (<div style={{ position: 'absolute', left: x, top: y, width: 760, transform: `scale(${s})`, transformOrigin: tail === 'l' ? '10% 100%' : '90% 100%', background: '#fff', border: `8px solid ${INK}`, borderRadius: 50, padding: '26px 36px', fontFamily: LILITA, fontSize: 84, color: INK, textAlign: 'center', lineHeight: 1.05 }}>{text}<div style={{ position: 'absolute', bottom: -52, [tail === 'l' ? 'left' : 'right']: 90, width: 0, height: 0, borderLeft: '36px solid transparent', borderRight: '36px solid transparent', borderTop: `56px solid ${INK}` }} /><div style={{ position: 'absolute', bottom: -34, [tail === 'l' ? 'left' : 'right']: 98, width: 0, height: 0, borderLeft: '28px solid transparent', borderRight: '28px solid transparent', borderTop: '44px solid #fff' }} /></div>); };
export const Calendar: React.FC<{ big: string; head: string; at?: number }> = ({ big, head, at = 0 }) => { const f = useCurrentFrame(); const s = pop(f, at); return (<div style={{ position: 'absolute', left: 190, top: 340, width: 600, height: 560, transform: `scale(${s}) rotate(-3deg)`, background: '#fff', border: `10px solid ${INK}`, borderRadius: 36, overflow: 'hidden', boxShadow: '0 20px 30px rgba(0,0,0,.4)' }}><div style={{ background: '#D6453D', height: 150, fontFamily: LILITA, fontSize: 96, color: '#fff', textAlign: 'center', lineHeight: '150px', borderBottom: `10px solid ${INK}` }}>{head}</div><div style={{ fontFamily: LILITA, fontSize: 270, color: INK, textAlign: 'center', lineHeight: '360px' }}>{big}</div></div>); };
export const Polaroid: React.FC<{ at?: number; children: React.ReactNode; x?: number; y?: number; rot?: number; s?: number }> = ({ at = 0, children, x = 700, y = 330, rot = 9, s = 1 }) => { const f = useCurrentFrame(); const u = clamp((f - at) / 8); if (u <= 0) return null; return (<div style={{ position: 'absolute', left: x, top: y - (1 - eout(u)) * 260, transform: `rotate(${rot}deg) scale(${s})`, width: 250, background: '#fff', padding: '14px 14px 40px', boxShadow: '0 12px 20px rgba(0,0,0,.45)' }}><div style={{ width: 222, height: 222, overflow: 'hidden', background: '#E8DFCB' }}>{children}</div></div>); };
export const Emph: React.FC<{ text: string; at?: number; y?: number; col?: string; size?: number; rot?: number }> = ({ text, at = 0, y = 520, col = '#F5C842', size = 190, rot = -5 }) => { const f = useCurrentFrame(); const s = pop(f, at, 9); if (s <= 0) return null; return <div style={{ position: 'absolute', left: 0, right: 140, top: y, textAlign: 'center', transform: `rotate(${rot}deg) scale(${s * (1 + 0.04 * Math.sin(f * 0.5))})`, fontFamily: LILITA, fontSize: size, color: col, WebkitTextStroke: '12px #1F1A1A', paintOrder: 'stroke fill', lineHeight: 0.95 }}>{text}</div>; };
export const Tag: React.FC<{ text: string; at?: number; x?: number; y?: number; bg?: string; fg?: string; size?: number }> = ({ text, at = 0, x = 640, y = 330, bg = '#1F1A1A', fg = '#fff', size = 56 }) => { const f = useCurrentFrame(); const s = pop(f, at); if (s <= 0) return null; return <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})`, transformOrigin: '0 0', background: bg, color: fg, fontFamily: LILITA, fontSize: size, padding: '8px 30px', borderRadius: 14, letterSpacing: 4, whiteSpace: 'nowrap' }}>{text}</div>; };
export const Caption: React.FC<{ caps: { t: number; e: number; txt: string }[] }> = ({ caps }) => {
  const f = useCurrentFrame(); const t = f / FPS + 0; const c = caps.find((c) => t >= c.t && t < c.e + 0.08); if (!c) return null;
  const s = 0.88 + 0.12 * eout((t - c.t) / 0.09); const fs = 74;
  return (<div style={{ position: 'absolute', left: 60, right: 160, top: 1290, textAlign: 'center', fontFamily: LILITA, fontSize: fs, color: '#fff', WebkitTextStroke: `${fs * 0.24}px #000`, paintOrder: 'stroke fill', lineHeight: 1.0, transform: `scale(${s})`, textShadow: '0 6px 10px rgba(0,0,0,.45)' }}>{c.txt}</div>);
};
export { Head, Hand, Baby, Katana, INK };
