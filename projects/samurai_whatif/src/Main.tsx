import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile } from 'remotion';
import { BEATS } from './beats';
import { SHOTS_C } from './Shots';
import { Caption, Fonts, Grain, FPS } from './stage';

export const TOTAL = Math.round(65.4 * FPS);
const caps = BEATS.captions as unknown as { t: number; e: number; txt: string }[];
export const Main: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <Fonts />
    {BEATS.shots.map((s: any, i: number) => { const from = Math.round(s.t0 * FPS); const to = i + 1 < BEATS.shots.length ? Math.round(BEATS.shots[i + 1].t0 * FPS) : TOTAL; const C = SHOTS_C[i]; return (<Sequence key={i} from={from} durationInFrames={to - from}><C D={to - from} /></Sequence>); })}
    <Grain />
    <Caption caps={caps} />
    <Audio src={staticFile('mix.mp3')} />
  </AbsoluteFill>
);
