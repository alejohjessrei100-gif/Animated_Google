import React from 'react';

export const INK = '#1F1A1A';
export type Expr = 'neutral' | 'happy' | 'angry' | 'sad' | 'shocked' | 'determined';
export type HandPose = 'open' | 'fist' | 'grip' | 'point';
export type Look = {
  name: string; kid: boolean; skin: string; hair: string; hairStyle: 'topknot' | 'spiky' | 'bun' | 'bald' | 'cap';
  kimono: string; inner: string; hakama: string; obi: string; accent: string; beard?: string; mustache?: string; goatee?: boolean;
  headband?: string; apron?: boolean; goldTooth?: boolean; bandages?: boolean; stubble?: boolean; shoes?: string; bare?: boolean; hat?: string; mask?: boolean;
};
const dk = (hex: string, k = 0.78) => { const n = parseInt(hex.replace('#', ''), 16); const r = Math.round(((n >> 16) & 255) * k), g = Math.round(((n >> 8) & 255) * k), b = Math.round((n & 255) * k); return `rgb(${r},${g},${b})`; };
let _id = 0; const nid = () => 'c' + (++_id);

// a flat shape: fill + hard cel shadow on the right side (same hue, darker) + ink outline
const Sh: React.FC<{ d: string; fill: string; bx: number; bw: number; sw?: number; shade?: boolean; sx?: number }> = ({ d, fill, bx, bw, sw = 4, shade = true, sx = 0.62 }) => {
  const id = React.useMemo(nid, []);
  return (
    <g>
      <path d={d} fill={fill} />
      {shade && (<><clipPath id={id}><path d={d} /></clipPath><rect x={bx + bw * sx} y={-2000} width={bw} height={4000} fill={dk(fill)} clipPath={`url(#${id})`} /></>)}
      <path d={d} fill="none" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
    </g>
  );
};
const E: React.FC<{ cx: number; cy: number; rx: number; ry: number; fill: string; sw?: number; rot?: number }> = ({ cx, cy, rx, ry, fill, sw = 4, rot = 0 }) => (
  <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={fill} stroke={INK} strokeWidth={sw} transform={`rotate(${rot} ${cx} ${cy})`} />
);

// ---------- faces ----------
const FaceReal: React.FC<{ expr: Expr; look: Look; yaw: number }> = ({ expr, look, yaw }) => {
  const ox = -30 * yaw, s = 1 - 0.18 * yaw; const ex = (side: number) => ox + side * 24 * s;
  const eye = (side: number, far: boolean) => {
    const x = ex(side), k = far ? 0.8 : 1;
    if (expr === 'happy') return <path key={side} d={`M${x - 14 * k},2 Q${x},-12 ${x + 14 * k},2`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />;
    if (expr === 'shocked') return <g key={side}><ellipse cx={x} cy={0} rx={13 * k} ry={15} fill="#fff" stroke={INK} strokeWidth={3.5} /><circle cx={x} cy={0} r={4.5} fill={INK} /></g>;
    const ry = expr === 'angry' || expr === 'determined' ? 6 : 9;
    return <g key={side}><path d={`M${x - 15 * k},0 Q${x},${-ry - 5} ${x + 15 * k},0 Q${x},${ry + 4} ${x - 15 * k},0 Z`} fill="#fff" stroke={INK} strokeWidth={3.5} /><circle cx={x + (yaw ? -2 : 0)} cy={0} r={5.6} fill={INK} /><circle cx={x + 1.5} cy={-1.8} r={1.8} fill="#fff" /></g>;
  };
  const brow = (side: number, far: boolean) => {
    const x = ex(side), k = far ? 0.8 : 1; const tilt = expr === 'angry' ? 11 : expr === 'determined' ? 5 : expr === 'sad' ? -10 : 0; const y = expr === 'shocked' ? -34 : -22;
    const a = x - side * -1 * 0; const inner = x - side * 14 * k, outer = x + side * 14 * k;
    return <line key={side} x1={inner} y1={y + tilt * 0.55} x2={outer} y2={y - tilt * 0.4 * (expr === 'sad' ? -1 : 1) * (expr === 'sad' ? 1 : 1) + (expr === 'sad' ? 6 : 0)} stroke={INK} strokeWidth={6} strokeLinecap="round" />;
  };
  const mx = ox + 0;
  const mouth = expr === 'happy' ? <g><path d={`M${mx - 18},34 Q${mx},56 ${mx + 18},34 Z`} fill="#7a2a2a" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />{look.goldTooth && <rect x={mx + 4} y={36} width={7} height={8} fill="#E5B93A" stroke={INK} strokeWidth={1.5} />}</g>
    : expr === 'shocked' ? <ellipse cx={mx} cy={42} rx={8} ry={11} fill="#6a2020" stroke={INK} strokeWidth={3.5} />
      : expr === 'sad' ? <path d={`M${mx - 14},46 Q${mx},34 ${mx + 14},46`} fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
        : expr === 'angry' ? <path d={`M${mx - 15},44 Q${mx},36 ${mx + 15},44`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
          : <path d={`M${mx - 13},40 L${mx + 13},${expr === 'determined' ? 40 : 41}`} fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />;
  return (
    <g>
      {[-1, 1].map((s) => brow(s, yaw > 0 && s === 1))}
      {[-1, 1].map((s) => eye(s, yaw > 0 && s === 1))}
      <path d={`M${ox + 1},12 Q${ox + 12 * (1 - yaw * 0.3)},24 ${ox - 2},28`} fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" opacity={0.8} />
      {look.stubble && <g opacity={0.35}>{[-22, -12, 0, 12, 22].map((x, i) => <circle key={i} cx={ox + x} cy={52 + (i % 2) * 4} r={2} fill={INK} />)}</g>}
      {look.mustache && <path d={`M${mx - 22},32 Q${mx},24 ${mx + 22},32 Q${mx},36 ${mx - 22},32 Z`} fill={look.mustache} stroke={INK} strokeWidth={2.5} />}
      {mouth}
      {look.goatee && <path d={`M${mx - 8},54 Q${mx},78 ${mx + 8},54 Z`} fill={look.mustache || look.hair} stroke={INK} strokeWidth={2.5} />}
      {expr === 'sad' && <path d={`M${ex(1) + 8},12 Q${ex(1) + 14},26 ${ex(1) + 8},34 Q${ex(1) + 2},26 ${ex(1) + 8},12`} fill="#9fd8ff" stroke={INK} strokeWidth={2.5} />}
    </g>
  );
};
const FaceChibi: React.FC<{ expr: Expr; look: Look; yaw: number }> = ({ expr, look, yaw }) => {
  const ox = -34 * yaw, s = 1 - 0.15 * yaw; const ex = (side: number) => ox + side * 42 * s;
  const eye = (side: number) => {
    const x = ex(side);
    if (expr === 'happy') return <path key={side} d={`M${x - 16},4 Q${x},-16 ${x + 16},4`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
    if (expr === 'shocked') return <g key={side}><circle cx={x} cy={0} r={17} fill="#fff" stroke={INK} strokeWidth={4} /><circle cx={x} cy={0} r={6} fill={INK} /></g>;
    if (expr === 'sad') return <g key={side}><ellipse cx={x} cy={2} rx={13} ry={15} fill={INK} /><circle cx={x - 4} cy={-3} r={5} fill="#fff" /><circle cx={x + 5} cy={7} r={2.5} fill="#fff" /></g>;
    const ry = expr === 'angry' || expr === 'determined' ? 11 : 15;
    return <g key={side}><ellipse cx={x} cy={0} rx={12} ry={ry} fill={INK} /><circle cx={x - 4} cy={-4} r={4.8} fill="#fff" /><circle cx={x + 4} cy={5} r={2.2} fill="#fff" /></g>;
  };
  const brow = (side: number) => { const x = ex(side), tilt = expr === 'angry' ? 12 : expr === 'determined' ? 6 : expr === 'sad' ? -10 : 0; const y = expr === 'shocked' ? -36 : -28; return <line key={side} x1={x - side * 16} y1={y + tilt} x2={x + side * 16} y2={y - tilt * 0.4} stroke={INK} strokeWidth={6} strokeLinecap="round" />; };
  const mx = ox;
  const mouth = expr === 'happy' ? <g><path d={`M${mx - 20},34 Q${mx},62 ${mx + 20},34 Z`} fill="#8a2a2a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />{look.goldTooth && <rect x={mx + 5} y={36} width={8} height={9} fill="#E5B93A" stroke={INK} strokeWidth={1.8} />}</g>
    : expr === 'shocked' ? <ellipse cx={mx} cy={46} rx={9} ry={13} fill="#7a2222" stroke={INK} strokeWidth={4} />
      : expr === 'sad' ? <path d={`M${mx - 13},50 Q${mx},36 ${mx + 13},50`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        : expr === 'angry' ? <path d={`M${mx - 16},48 Q${mx},38 ${mx + 16},48`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
          : <path d={`M${mx - 12},42 Q${mx},${expr === 'determined' ? 42 : 48} ${mx + 12},42`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />;
  return (
    <g>
      {[-1, 1].map(brow)}{[-1, 1].map(eye)}
      <circle cx={ex(-1) - 12} cy={30} r={11} fill="#F28C8C" opacity={0.65} /><circle cx={ex(1) + 12} cy={30} r={11} fill="#F28C8C" opacity={0.65} />
      {mouth}
      {expr === 'shocked' && <path d={`M${ex(1) + 40},-30 Q${ex(1) + 52},-6 ${ex(1) + 40},4 Q${ex(1) + 28},-6 ${ex(1) + 40},-30`} fill="#9fd8ff" stroke={INK} strokeWidth={3} />}
      {expr === 'angry' && <g stroke="#D6453D" strokeWidth={5} strokeLinecap="round"><path d={`M${ex(1) + 30},-62 l12,-12 M${ex(1) + 46},-58 l14,-4 M${ex(1) + 30},-76 l2,-16`} /></g>}
    </g>
  );
};

// ---------- hair ----------
const HairReal: React.FC<{ look: Look; yaw: number }> = ({ look, yaw }) => {
  const c = look.hair, ox = -8 * yaw;
  if (look.hairStyle === 'bald') return null;
  if (look.hairStyle === 'cap') return (<g><Sh d={`M${142 + ox},92 Q${142 + ox},34 ${200 + ox},30 Q${258 + ox},34 ${258 + ox},92 L${250 + ox},84 Q${200 + ox},62 ${150 + ox},84 Z`} fill={look.hat || '#C9A03A'} bx={140} bw={120} /><Sh d={`M${130 + ox},96 Q${200 + ox},70 ${270 + ox},96 L${268 + ox},108 Q${200 + ox},86 ${132 + ox},108 Z`} fill={dk(look.hat || '#C9A03A', 0.9)} bx={130} bw={140} /></g>);
  if (look.hairStyle === 'spiky') return (<g><Sh d={`M${144 + ox},96 L${138 + ox},58 L${160 + ox},68 L${164 + ox},32 L${186 + ox},56 L${204 + ox},22 L${222 + ox},56 L${246 + ox},34 L${248 + ox},70 L${264 + ox},58 L${258 + ox},96 Q${200 + ox},64 ${144 + ox},96 Z`} fill={c} bx={138} bw={126} /></g>);
  return (
    <g>
      <Sh d={`M${146 + ox},100 Q${140 + ox},46 ${200 + ox},40 Q${260 + ox},46 ${254 + ox},100 Q${252 + ox},76 ${236 + ox},66 Q${200 + ox},54 ${164 + ox},66 Q${148 + ox},76 ${146 + ox},100 Z`} fill={c} bx={140} bw={120} />
      {look.hairStyle === 'topknot' && <g><Sh d={`M${192 + ox},48 Q${190 + ox},22 ${204 + ox},14 Q${218 + ox},22 ${214 + ox},48 Z`} fill={c} bx={188} bw={30} /><rect x={194 + ox} y={42} width={20} height={7} fill="#C62F36" stroke={INK} strokeWidth={2} /></g>}
      {look.hairStyle === 'bun' && <E cx={200 + ox} cy={34} rx={30} ry={26} fill={c} />}
    </g>
  );
};
const HairChibi: React.FC<{ look: Look; yaw: number }> = ({ look, yaw }) => {
  const c = look.hair, ox = -10 * yaw;
  if (look.hairStyle === 'bald') return null;
  if (look.hairStyle === 'spiky') return (<g><Sh d={`M${88 + ox},150 L${80 + ox},96 L${112 + ox},112 L${118 + ox},56 L${156 + ox},96 L${198 + ox},40 L${240 + ox},96 L${284 + ox},58 L${288 + ox},112 L${320 + ox},96 L${312 + ox},150 Q${200 + ox},96 ${88 + ox},150 Z`} fill={c} bx={80} bw={240} /></g>);
  return (
    <g>
      <Sh d={`M${86 + ox},158 Q${80 + ox},58 ${200 + ox},50 Q${320 + ox},58 ${314 + ox},158 Q${310 + ox},110 ${272 + ox},98 Q${200 + ox},80 ${128 + ox},98 Q${90 + ox},110 ${86 + ox},158 Z`} fill={c} bx={80} bw={240} />
      {look.hairStyle === 'topknot' && <g><Sh d={`M${176 + ox},64 Q${174 + ox},24 ${200 + ox},16 Q${226 + ox},24 ${224 + ox},64 Z`} fill={c} bx={172} bw={56} /><rect x={178 + ox} y={56} width={44} height={10} fill="#C62F36" stroke={INK} strokeWidth={2.5} /></g>}
      {look.hairStyle === 'bun' && <E cx={200 + ox} cy={44} rx={40} ry={34} fill={c} />}
    </g>
  );
};

// ---------- hands ----------
export const Hand: React.FC<{ x: number; y: number; pose: HandPose; skin: string; r?: number; rot?: number; bandage?: boolean }> = ({ x, y, pose, skin, r = 22, rot = 0, bandage }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    {pose === 'open' && <g><E cx={0} cy={0} rx={r * 0.9} ry={r} fill={skin} />{[-2, -1, 0, 1, 2].map((i) => <rect key={i} x={i * r * 0.36 - r * 0.15} y={-r * 1.55} width={r * 0.3} height={r * 0.9} rx={r * 0.15} fill={skin} stroke={INK} strokeWidth={3} />)}<E cx={0} cy={0} rx={r * 0.88} ry={r * 0.98} fill={skin} sw={0} /></g>}
    {pose === 'fist' && <g><E cx={0} cy={0} rx={r} ry={r * 0.9} fill={skin} />{[-1, 0, 1].map((i) => <line key={i} x1={i * r * 0.4} y1={-r * 0.5} x2={i * r * 0.4} y2={r * 0.1} stroke={INK} strokeWidth={3} strokeLinecap="round" />)}</g>}
    {pose === 'grip' && <g><E cx={0} cy={0} rx={r} ry={r * 0.82} fill={skin} />{[-1, 0, 1].map((i) => <line key={i} x1={-r * 0.8} y1={i * r * 0.4} x2={r * 0.8} y2={i * r * 0.4} stroke={INK} strokeWidth={3} strokeLinecap="round" />)}</g>}
    {pose === 'point' && <g><E cx={0} cy={0} rx={r * 0.9} ry={r * 0.85} fill={skin} /><rect x={-r * 0.2} y={-r * 1.9} width={r * 0.4} height={r * 1.4} rx={r * 0.2} fill={skin} stroke={INK} strokeWidth={3} /></g>}
    {bandage && <g><rect x={-r * 1.05} y={-r * 0.2} width={r * 2.1} height={r * 0.55} fill="#EFE3C4" stroke={INK} strokeWidth={2.5} transform="rotate(-8)" /><rect x={-r * 1.0} y={r * 0.35} width={r * 2.0} height={r * 0.4} fill="#EFE3C4" stroke={INK} strokeWidth={2.5} transform="rotate(6)" /></g>}
  </g>
);

// ---------- props ----------
export const Katana: React.FC<{ x: number; y: number; rot?: number; len?: number; wrap?: string; broken?: boolean; rings?: boolean; scabbard?: boolean; scale?: number }> = ({ x, y, rot = 0, len = 300, wrap = '#C62F36', broken, rings, scabbard, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
    {!scabbard && <path d={broken ? `M-7,-8 L7,-8 L9,${-len * 0.42} L3,${-len * 0.4} L0,${-len * 0.47} L-5,${-len * 0.39} Z` : `M-7,-8 L7,-8 L11,${-len} L4,${-len - 12} Z`} fill="#DDE6EE" stroke={INK} strokeWidth={4} strokeLinejoin="round" />}
    {scabbard && <g><rect x={-9} y={-len} width={18} height={len - 10} rx={8} fill="#2E2A33" stroke={INK} strokeWidth={4} />{rings && [0.25, 0.4].map((k, i) => <rect key={i} x={-11} y={-len * k - 6} width={22} height={9} fill="#E5B93A" stroke={INK} strokeWidth={2.5} />)}</g>}
    <ellipse cx={0} cy={-6} rx={20} ry={7} fill="#E5B93A" stroke={INK} strokeWidth={3.5} />
    <rect x={-8} y={0} width={16} height={58} rx={5} fill={wrap} stroke={INK} strokeWidth={3.5} />
    {[8, 22, 36, 48].map((y2) => <line key={y2} x1={-8} y1={y2} x2={8} y2={y2 + 6} stroke={INK} strokeWidth={2} />)}
  </g>
);
export const Bow: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => (<g transform={`translate(${x} ${y}) scale(${scale})`}><path d="M0,-150 Q90,0 0,150" fill="none" stroke={INK} strokeWidth={12} strokeLinecap="round" /><path d="M0,-150 Q90,0 0,150" fill="none" stroke="#8A5A32" strokeWidth={7} strokeLinecap="round" /><line x1={0} y1={-150} x2={0} y2={150} stroke="#F6F1E6" strokeWidth={2.5} /></g>);
export const Tray: React.FC<{ x: number; y: number; scale?: number }> = ({ x, y, scale = 1 }) => (<g transform={`translate(${x} ${y}) scale(${scale})`}><path d="M-60,0 L60,0 L52,14 L-52,14 Z" fill="#6A4A32" stroke={INK} strokeWidth={4} /><E cx={-24} cy={-10} rx={22} ry={12} fill="#F6F1E6" sw={3.5} /><E cx={24} cy={-12} rx={20} ry={13} fill="#C62F36" sw={3.5} /></g>);
export const Letter: React.FC<{ x: number; y: number; scale?: number; rot?: number }> = ({ x, y, scale = 1, rot = 0 }) => (<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}><rect x={-44} y={-30} width={88} height={60} fill="#EFE3C4" stroke={INK} strokeWidth={4} /><path d="M-44,-30 L0,6 L44,-30" fill="none" stroke={INK} strokeWidth={3.5} /><circle cx={0} cy={6} r={9} fill="#5B3A8C" stroke={INK} strokeWidth={3} /></g>);

// ---------- the figures ----------
export type FigProps = { look: Look; expr?: Expr; yaw?: number; handL?: HandPose; handR?: HandPose; item?: React.ReactNode; itemHand?: 'L' | 'R'; sleeveUp?: boolean };

const Adult: React.FC<FigProps> = ({ look, expr = 'neutral', yaw = 0, handL = 'open', handR = 'open', item, itemHand = 'R' }) => {
  const bs = 1 - 0.42 * yaw, cx = 200, side = yaw >= 0.95;
  return (
    <g>
      <g transform={`translate(${cx} 0) scale(${bs} 1) translate(${-cx} 0)`}>
        {/* feet + hakama + torso */}
        {!look.bare ? <Sh d="M150,430 L250,430 L292,768 L108,768 Z" fill={look.hakama} bx={108} bw={184} /> : <g><Sh d="M158,430 L196,430 L190,760 L150,760 Z" fill={look.skin} bx={150} bw={46} /><Sh d="M204,430 L242,430 L250,760 L210,760 Z" fill={look.skin} bx={204} bw={46} /><Sh d="M150,430 L250,430 L252,520 L148,520 Z" fill="#F6F1E6" bx={148} bw={104} /></g>}
        {!look.bare && [168, 200, 232].map((x, i) => <line key={i} x1={x} y1={445} x2={x + (x - 200) * 0.55} y2={760} stroke={dk(look.hakama, 0.6)} strokeWidth={3} />)}
        <E cx={150} cy={780} rx={44} ry={15} fill={look.shoes || '#3A2A20'} /><E cx={250} cy={780} rx={44} ry={15} fill={look.shoes || '#3A2A20'} />
        <Sh d="M138,206 Q200,186 262,206 L254,440 L146,440 Z" fill={look.kimono} bx={138} bw={124} />
        <path d="M186,196 L200,282 L214,196 Z" fill={look.inner} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        <path d="M152,214 L200,330 M248,214 L200,330" fill="none" stroke={INK} strokeWidth={3} />
        {look.apron && <Sh d="M158,300 L242,300 L252,640 L148,640 Z" fill="#F6F1E6" bx={148} bw={104} />}
        <Sh d="M146,392 L254,392 L254,438 L146,438 Z" fill={look.obi} bx={146} bw={108} />
        <Sh d="M184,400 L216,400 L224,452 L176,452 Z" fill={dk(look.obi, 0.85)} bx={176} bw={48} sw={3} />
        {/* neck + sleeves + arms */}
        <Sh d="M184,150 L216,150 L218,204 L182,204 Z" fill={look.skin} bx={182} bw={36} sw={3.5} />
        {[-1, 1].map((s) => (<g key={s}>
          <Sh d={`M${cx + s * 56},206 Q${cx + s * 112},206 ${cx + s * 128},238 L${cx + s * 136},420 Q${cx + s * 100},446 ${cx + s * 72},400 L${cx + s * 62},262 Z`} fill={look.kimono} bx={cx + (s < 0 ? -136 : 56)} bw={80} sw={4} />
          <path d={`M${cx + s * 136},420 Q${cx + s * 100},446 ${cx + s * 72},400`} fill="none" stroke={look.inner} strokeWidth={8} strokeLinecap="round" />
        </g>))}
      </g>
      {item && <g>{item}</g>}
      {!side && <Hand x={cx - (cx - 98) * bs} y={470} pose={handL} skin={look.skin} bandage={look.bandages} />}
      <Hand x={cx + (cx - 98) * bs} y={470} pose={handR} skin={look.skin} bandage={look.bandages} />
      {/* head */}
      <g>
        {side ? <Sh d="M236,52 C268,60 270,112 256,142 C246,164 226,176 200,176 C188,176 178,170 172,160 L168,150 C160,148 158,140 164,134 L160,126 C148,122 148,114 156,104 L164,96 C168,78 182,54 236,52 Z" fill={look.skin} bx={150} bw={122} />
          : <><E cx={146 - 14 * yaw} cy={118} rx={10} ry={15} fill={look.skin} sw={3.5} />{yaw < 0.5 && <E cx={254} cy={118} rx={10} ry={15} fill={look.skin} sw={3.5} />}<Sh d={`M${200 + (-8 * yaw)},44 C${262},44 ${262},110 ${244},148 C${232},172 ${216},178 ${200 - 6 * yaw},178 C${184},178 ${168},172 ${156},148 C${138},110 ${140},44 ${200 + (-8 * yaw)},44 Z`} fill={look.skin} bx={146} bw={116} /></>}
        <g transform={`translate(${side ? 228 : 200} ${112})`}><FaceReal expr={expr} look={look} yaw={side ? 1 : yaw} /></g>
        {look.beard && <path d={`M${156 - 8 * yaw},118 C${150},170 ${180},196 ${200 - 8 * yaw},196 C${222},196 ${252},170 ${244},118 C${236},146 ${222},150 ${200 - 8 * yaw},150 C${178},150 ${164},146 ${156 - 8 * yaw},118 Z`} fill={look.beard} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />}
        <HairReal look={look} yaw={side ? 1 : yaw} />
        {look.headband && <g><rect x={144 - 6 * yaw} y={80} width={112} height={14} fill={look.headband} stroke={INK} strokeWidth={3.5} /><path d={`M${256 - 6 * yaw},84 l26,14 l-6,10 l-22,-12 Z`} fill={look.headband} stroke={INK} strokeWidth={3} /></g>}
        {look.mask && <path d="M150,118 Q200,100 250,118 L246,170 Q200,190 154,170 Z" fill="#2E2A33" stroke={INK} strokeWidth={3.5} />}
      </g>
    </g>
  );
};

const Chibi: React.FC<FigProps> = ({ look, expr = 'neutral', yaw = 0, handL = 'open', handR = 'open', item }) => {
  const bs = 1 - 0.35 * yaw, cx = 200, side = yaw >= 0.95;
  return (
    <g>
      <g transform={`translate(${cx} 0) scale(${bs} 1) translate(${-cx} 0)`}>
        {!look.bare ? <Sh d="M158,420 L242,420 L268,520 L132,520 Z" fill={look.hakama} bx={132} bw={136} /> : <g><Sh d="M166,420 L196,420 L194,520 L160,520 Z" fill={look.skin} bx={160} bw={36} /><Sh d="M204,420 L234,420 L240,520 L206,520 Z" fill={look.skin} bx={204} bw={36} /></g>}
        <E cx={160} cy={530} rx={34} ry={13} fill={look.shoes || '#3A2A20'} /><E cx={240} cy={530} rx={34} ry={13} fill={look.shoes || '#3A2A20'} />
        <Sh d="M150,322 Q200,306 250,322 L246,424 L154,424 Z" fill={look.kimono} bx={150} bw={100} />
        <path d="M186,314 L200,372 L214,314 Z" fill={look.inner} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        <Sh d="M152,396 L248,396 L248,428 L152,428 Z" fill={look.obi} bx={152} bw={96} />
        {[-1, 1].map((s) => (<Sh key={s} d={`M${cx + s * 46},328 Q${cx + s * 86},330 ${cx + s * 96},366 L${cx + s * 100},418 Q${cx + s * 76},434 ${cx + s * 56},410 L${cx + s * 50},366 Z`} fill={look.kimono} bx={cx + (s < 0 ? -100 : 46)} bw={54} />))}
      </g>
      {item && <g>{item}</g>}
      {!side && <Hand x={cx - (cx - 102) * bs} y={436} pose={handL} skin={look.skin} r={17} bandage={look.bandages} />}
      <Hand x={cx + (cx - 102) * bs} y={436} pose={handR} skin={look.skin} r={17} bandage={look.bandages} />
      <g>
        <rect x={184} y={290} width={32} height={34} fill={look.skin} stroke={INK} strokeWidth={4} />
        {!side && <><E cx={78 - 6 * yaw} cy={196} rx={18} ry={24} fill={look.skin} sw={4} />{yaw < 0.5 && <E cx={322} cy={196} rx={18} ry={24} fill={look.skin} sw={4} />}</>}
        <Sh d={side ? 'M200,70 C300,70 330,160 316,230 C304,290 250,312 200,312 C150,312 100,290 90,236 C86,226 80,214 84,204 C84,150 100,70 200,70 Z' : `M${200 - 6 * yaw},68 C${326},68 ${332},210 ${300},262 C${276},306 ${236},314 ${200 - 6 * yaw},314 C${164},314 ${124},306 ${100},262 C${68},210 ${74},68 ${200 - 6 * yaw},68 Z`} fill={look.skin} bx={80} bw={240} />
        <g transform={`translate(${side ? 150 : 200} ${214})`}><FaceChibi expr={expr} look={look} yaw={side ? 1 : yaw} /></g>
        <HairChibi look={look} yaw={side ? 1 : yaw} />
        {look.headband && <g><rect x={84 - 8 * yaw} y={120} width={232} height={22} fill={look.headband} stroke={INK} strokeWidth={4} /><path d={`M${316 - 8 * yaw},126 l36,20 l-8,14 l-30,-16 Z`} fill={look.headband} stroke={INK} strokeWidth={3.5} /></g>}
      </g>
    </g>
  );
};

export const Figure: React.FC<FigProps & { w?: number; h?: number; flip?: boolean }> = (p) => {
  const kid = p.look.kid;
  return (
    <svg width={p.w} height={p.h} viewBox={kid ? '0 0 400 560' : '0 0 400 820'} style={{ overflow: 'visible', transform: p.flip ? 'scaleX(-1)' : undefined }}>
      {kid ? <Chibi {...p} /> : <Adult {...p} />}
    </svg>
  );
};
export const Head: React.FC<{ look: Look; expr: Expr; size: number }> = ({ look, expr, size }) => {
  const kid = look.kid;
  return (
    <svg width={size} height={size} viewBox={kid ? '40 10 320 330' : '100 -10 200 220'}>
      {kid ? <g><E cx={78} cy={196} rx={18} ry={24} fill={look.skin} sw={4} /><E cx={322} cy={196} rx={18} ry={24} fill={look.skin} sw={4} /><Sh d="M200,68 C326,68 332,210 300,262 C276,306 236,314 200,314 C164,314 124,306 100,262 C68,210 74,68 200,68 Z" fill={look.skin} bx={80} bw={240} /><g transform="translate(200 214)"><FaceChibi expr={expr} look={look} yaw={0} /></g><HairChibi look={look} yaw={0} />{look.headband && <g><rect x={84} y={120} width={232} height={22} fill={look.headband} stroke={INK} strokeWidth={4} /></g>}</g>
        : <g><E cx={146} cy={118} rx={10} ry={15} fill={look.skin} sw={3.5} /><E cx={254} cy={118} rx={10} ry={15} fill={look.skin} sw={3.5} /><Sh d="M200,44 C262,44 262,110 244,148 C232,172 216,178 200,178 C184,178 168,172 156,148 C138,110 140,44 200,44 Z" fill={look.skin} bx={146} bw={116} /><g transform="translate(200 112)"><FaceReal expr={expr} look={look} yaw={0} /></g>{look.beard && <path d="M156,118 C150,170 180,196 200,196 C222,196 252,170 244,118 C236,146 222,150 200,150 C178,150 164,146 156,118 Z" fill={look.beard} stroke={INK} strokeWidth={3.5} />}<HairReal look={look} yaw={0} />{look.headband && <g><rect x={144} y={80} width={112} height={14} fill={look.headband} stroke={INK} strokeWidth={3.5} /></g>}</g>}
    </svg>
  );
};

export const Baby: React.FC<{ look: Look; w?: number }> = ({ look, w = 220 }) => (
  <svg width={w} height={w * 0.95} viewBox="0 0 400 380">
    <Sh d="M60,380 Q70,250 200,236 Q330,250 340,380 Z" fill="#D6453D" bx={60} bw={280} />
    <path d="M110,300 Q200,330 290,300" fill="none" stroke={INK} strokeWidth={4} />
    <g transform="translate(40 -22) scale(0.8)"><E cx={78} cy={196} rx={18} ry={24} fill={look.skin} sw={4} /><E cx={322} cy={196} rx={18} ry={24} fill={look.skin} sw={4} /><Sh d="M200,68 C326,68 332,210 300,262 C276,306 236,314 200,314 C164,314 124,306 100,262 C68,210 74,68 200,68 Z" fill={look.skin} bx={80} bw={240} /><g transform="translate(200 214)"><FaceChibi expr="happy" look={{ ...look, goldTooth: false }} yaw={0} /></g><path d="M184,70 Q176,24 206,18 Q196,44 214,70" fill={look.hair} stroke={INK} strokeWidth={5} strokeLinejoin="round" /></g>
  </svg>
);
