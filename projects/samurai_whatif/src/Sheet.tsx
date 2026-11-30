import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Figure, Head, Hand, Expr, HandPose, Look, INK, Baby} from './rig';

const F = '"Rubik","Arial Black",Impact,sans-serif';
export const Pill: React.FC<{text: string; sub?: string; x: number; y: number; rot?: number; size?: number}> = ({text, sub, x, y, rot = -2, size = 44}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: `rotate(${rot}deg)`, background: '#fff', borderRadius: 999, padding: '10px 34px', boxShadow: '0 6px 14px rgba(0,0,0,.25)', fontFamily: F, fontWeight: 800, fontSize: size, color: INK, letterSpacing: 2, textTransform: 'uppercase', whiteSpace: 'nowrap'}}>
    {text}{sub && <div style={{fontSize: size * 0.38, fontWeight: 600, letterSpacing: 1, textTransform: 'none', marginTop: -4}}>{sub}</div>}
  </div>
);
const Swatch: React.FC<{c: string; l: string}> = ({c, l}) => (<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', width: 86}}><div style={{width: 44, height: 44, borderRadius: 22, background: c, border: `3px solid ${INK}`}} /><div style={{fontFamily: 'monospace', fontSize: 14, color: INK, marginTop: 4}}>{c.toUpperCase()}</div><div style={{fontFamily: F, fontSize: 12, color: '#5a524a'}}>{l}</div></div>);
export type View = {yaw: number; expr?: Expr; lab?: string; hand?: HandPose; handL?: HandPose; item?: React.ReactNode};
export type Ver = {label: string; look: Look; views: View[]; h?: number; exprs?: Expr[]};
const EXPR: Expr[] = ['neutral', 'happy', 'angry', 'sad', 'shocked', 'determined'];
const half = (v: Ver, x0: number) => {
  const kid = v.look.kid; const h = v.h || (kid ? 420 : 590); const w = h * (400 / (kid ? 560 : 820));
  const sw = [['skin', v.look.skin], ['hair', v.look.hair], ['clothes', v.look.kimono], ['hakama', v.look.hakama], ['signature', v.look.accent]] as [string, string][];
  return (
    <>
      <div style={{position: 'absolute', left: x0, top: 150, fontFamily: F, fontWeight: 700, fontSize: 22, color: '#5a524a', letterSpacing: 3}}>{v.label}</div>
      {v.views.map((vw, i) => (
        <div key={i} style={{position: 'absolute', left: x0 + i * 305 + (300 - w) / 2, top: 170 + (590 - h), width: w, height: h}}>
          <Figure look={v.look} yaw={vw.yaw} w={w} h={h} expr={vw.expr || 'neutral'} handR={vw.hand || 'open'} handL={vw.handL || 'open'} item={vw.item} />
          <div style={{position: 'absolute', left: 0, right: 0, bottom: -28, textAlign: 'center', fontFamily: F, fontSize: 14, color: '#8a8278', letterSpacing: 3}}>{vw.lab}</div>
        </div>
      ))}
      <div style={{position: 'absolute', left: x0, top: 790, display: 'flex', gap: 6}}>{(v.exprs || EXPR).map((e) => (<div key={e} style={{textAlign: 'center'}}><Head look={v.look} expr={e} size={130} /><div style={{fontFamily: F, fontSize: 12, color: '#8a8278', letterSpacing: 2, marginTop: -8}}>{e.toUpperCase()}</div></div>))}</div>
      <div style={{position: 'absolute', left: x0, top: 960, display: 'flex', alignItems: 'center', gap: 22}}>
        <svg width={230} height={100} viewBox="-30 -50 250 110">{(['open', 'fist', 'grip'] as HandPose[]).map((p, i) => <Hand key={p} x={i * 84 + 20} y={10} pose={p} skin={v.look.skin} r={24} bandage={v.look.bandages} />)}</svg>
        <div style={{display: 'flex', gap: 2}}>{sw.map(([l, c]) => <Swatch key={l} c={c} l={l} />)}</div>
      </div>
    </>
  );
};
export const CharacterSheet: React.FC<{title: string; role: string; vers: Ver[]; baby?: Look}> = ({title, role, vers, baby}) => (
  <AbsoluteFill style={{background: 'linear-gradient(#EDEAE4,#DAD6CE)'}}>
    <Pill text={title} sub={role} x={40} y={22} size={42} />
    {vers.map((v, i) => half(v, 40 + i * 950))}
    {baby && <div style={{position: 'absolute', left: 60, top: 185}}><Baby look={baby} w={170} /><div style={{fontFamily: F, fontSize: 14, color: '#8a8278', letterSpacing: 3, textAlign: 'center'}}>BABY</div></div>}
    <div style={{position: 'absolute', left: 953, top: 150, width: 2, height: 880, background: 'rgba(31,26,26,.18)'}} />
  </AbsoluteFill>
);
// supporting cast: one column per character (front + 3/4), a short expression strip and a swatch row
export type Col = {look: Look; label: string; item?: React.ReactNode; hand?: HandPose};
export const CastSheet: React.FC<{title: string; role: string; cols: Col[]}> = ({title, role, cols}) => (
  <AbsoluteFill style={{background: 'linear-gradient(#EDEAE4,#DAD6CE)'}}>
    <Pill text={title} sub={role} x={40} y={22} size={42} />
    {cols.map((c, i) => { const h = 600, w = h * 400 / 820, x = 30 + i * 376; return (
      <React.Fragment key={i}>
        <div style={{position: 'absolute', left: x, top: 170, width: 360, textAlign: 'center', fontFamily: F, fontWeight: 800, fontSize: 26, color: INK, letterSpacing: 3}}>{c.label}</div>
        <div style={{position: 'absolute', left: x + (360 - w) / 2 - 40, top: 210, width: w, height: h}}><Figure look={c.look} yaw={0} w={w} h={h} expr="neutral" item={c.item} handR={c.hand || 'open'} /></div>
        <div style={{position: 'absolute', left: x + 190, top: 330, width: w * 0.8, height: h * 0.8}}><Figure look={c.look} yaw={0.55} w={w * 0.8} h={h * 0.8} expr="determined" item={undefined} /></div>
        <div style={{position: 'absolute', left: x + 20, top: 830, display: 'flex'}}>{(['neutral', 'angry', 'shocked'] as Expr[]).map((e) => <Head key={e} look={c.look} expr={e} size={112} />)}</div>
        <div style={{position: 'absolute', left: x + 14, top: 960, display: 'flex'}}>{([['skin', c.look.skin], ['cloth', c.look.kimono], ['sign.', c.look.accent]] as [string, string][]).map(([l, col]) => <Swatch key={l} c={col} l={l} />)}</div>
      </React.Fragment>); })}
  </AbsoluteFill>
);
import {Env, Tone, Layer} from './sets';
const frame = (kind: 'hall' | 'gate' | 'forge', tone: Tone, only: Layer[] | undefined, x: number, y: number, s: number, label: string) => (
  <div style={{position: 'absolute', left: x, top: y, width: 1920 * s, height: 1080 * s, border: `4px solid ${INK}`, boxShadow: '0 8px 18px rgba(0,0,0,.3)', overflow: 'hidden'}}>
    <div style={{transform: `scale(${s})`, transformOrigin: '0 0', width: 1920, height: 1080}}><Env kind={kind} tone={tone} only={only} /></div>
    <div style={{position: 'absolute', left: 10, bottom: 8, background: '#fff', borderRadius: 999, padding: '2px 14px', fontFamily: F, fontWeight: 800, fontSize: 18, color: INK, letterSpacing: 2}}>{label}</div>
  </div>
);
export const EnvSheet: React.FC<{title: string; role: string; kind: 'hall' | 'gate' | 'forge'}> = ({title, role, kind}) => (
  <AbsoluteFill style={{background: 'linear-gradient(#EDEAE4,#DAD6CE)'}}>
    <Pill text={title} sub={role} x={40} y={22} size={42} />
    {frame(kind, 'day', undefined, 40, 140, 0.48, 'DAY')}
    {frame(kind, 'dusk', undefined, 980, 140, 0.48, 'DUSK (blue-hour bright)')}
    {(['far', 'mid', 'near', 'fg'] as Layer[]).map((l, i) => frame(kind, 'day', [l], 40 + i * 465, 700, 0.23, ({far: 'FAR · blur 16', mid: 'MID · blur 11', near: 'NEAR · sharp', fg: 'FOREGROUND · blur 12'} as any)[l]))}
    <div style={{position: 'absolute', left: 40, top: 982, fontFamily: F, fontSize: 18, color: '#5a524a', letterSpacing: 2}}>Characters stay sharp; the background layers carry the ~55% blur. Parallax: far 0.2 · mid 0.5 · near 0.8 · characters 1.0 · foreground 1.3</div>
  </AbsoluteFill>
);
