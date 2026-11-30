import React from 'react';
export type Tone = 'day' | 'dusk';
export type Layer = 'far' | 'mid' | 'near' | 'fg';
const INK = '#1F1A1A';
const W = 1920, H = 1080;
const skyCol = (t: Tone) => (t === 'day' ? ['#7FC4F5', '#CDEBFF', '#F4FBFF'] : ['#5F78C8', '#C98FB0', '#FFC58E']);
const Sky: React.FC<{ t: Tone; h?: number }> = ({ t, h = 760 }) => { const c = skyCol(t); return (<><defs><linearGradient id={'sky' + t} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c[0]} /><stop offset="0.6" stopColor={c[1]} /><stop offset="1" stopColor={c[2]} /></linearGradient></defs><rect width={W} height={h} fill={`url(#sky${t})`} /></>); };
const Cloud: React.FC<{ x: number; y: number; s?: number; t: Tone }> = ({ x, y, s = 1, t }) => (<g transform={`translate(${x} ${y}) scale(${s})`} opacity={0.95}><path d="M0,60 Q-10,20 40,24 Q60,-14 110,12 Q160,-8 180,36 Q220,40 210,66 Z" fill={t === 'day' ? '#fff' : '#FFE3D0'} /><path d="M10,60 L206,60 Q214,44 200,40 L24,44 Z" fill={t === 'day' ? '#C6D6EA' : '#D9A9B8'} opacity={0.6} /></g>);
const Mountains: React.FC<{ t: Tone }> = ({ t }) => { const d = t === 'day'; return (<>
  <path d="M0,640 L220,340 L380,520 L620,250 L860,560 L1100,300 L1340,540 L1580,320 L1920,600 L1920,760 L0,760 Z" fill={d ? '#A9BCD8' : '#8A7AB8'} />
  <path d="M0,700 L260,470 L460,610 L700,400 L960,640 L1260,430 L1500,640 L1760,470 L1920,620 L1920,780 L0,780 Z" fill={d ? '#7F9DB8' : '#6A6AA8'} />
  <path d="M0,760 Q300,600 620,720 Q900,560 1240,720 Q1560,600 1920,740 L1920,820 L0,820 Z" fill={d ? '#6FA052' : '#4A7A6A'} />
  <circle cx={1500} cy={250} r={64} fill={d ? '#FFF6CC' : '#FFD9A0'} opacity={0.9} />
</>); };
const Tile: React.FC<{ x: number; y: number; w: number; h: number; fill?: string }> = ({ x, y, w, h, fill = '#3F4A58' }) => (<g><path d={`M${x - 30},${y + h} Q${x + w * 0.05},${y + h * 0.7} ${x + w * 0.2},${y + h * 0.1} L${x + w * 0.8},${y + h * 0.1} Q${x + w * 0.95},${y + h * 0.7} ${x + w + 30},${y + h} Z`} fill={fill} stroke={INK} strokeWidth={5} />{Array.from({ length: 8 }).map((_, i) => <line key={i} x1={x + w * 0.2 - i * 6} y1={y + h * 0.1 + i * (h * 0.11)} x2={x + w * 0.8 + i * 6} y2={y + h * 0.1 + i * (h * 0.11)} stroke="rgba(0,0,0,.25)" strokeWidth={3} />)}<rect x={x + w * 0.2 - 10} y={y + h * 0.04} width={w * 0.6 + 20} height={16} rx={6} fill="#2A313C" stroke={INK} strokeWidth={4} /></g>);
const Lantern: React.FC<{ x: number; y: number; s?: number; glow?: boolean }> = ({ x, y, s = 1, glow }) => (<g transform={`translate(${x} ${y}) scale(${s})`}>{glow && <circle r={120} fill="#FFD27A" opacity={0.35} />}<line x1={0} y1={-80} x2={0} y2={-40} stroke={INK} strokeWidth={5} /><rect x={-26} y={-44} width={52} height={10} fill="#2A2A2A" stroke={INK} strokeWidth={3} /><ellipse cx={0} cy={0} rx={38} ry={44} fill="#D6453D" stroke={INK} strokeWidth={5} /><path d="M-38,0 Q0,18 38,0 M-34,-20 Q0,-8 34,-20 M-34,22 Q0,34 34,22" fill="none" stroke="rgba(0,0,0,.3)" strokeWidth={3} /><rect x={-22} y={42} width={44} height={10} fill="#2A2A2A" stroke={INK} strokeWidth={3} /></g>);
const Katana: React.FC<{ x: number; y: number; len: number; rot?: number }> = ({ x, y, len, rot = 0 }) => (<g transform={`translate(${x} ${y}) rotate(${rot})`}><path d={`M-6,0 L6,0 L9,${len} L0,${len + 10} Z`} fill="#DDE6EE" stroke={INK} strokeWidth={4} /><rect x={-18} y={-8} width={36} height={10} rx={4} fill="#E5B93A" stroke={INK} strokeWidth={3} /><rect x={-7} y={-62} width={14} height={56} rx={4} fill="#C62F36" stroke={INK} strokeWidth={3} /></g>);

// ---------- HALL (interior) ----------
const HallFar: React.FC<{ t: Tone }> = ({ t }) => (<svg width={W} height={H}><Sky t={t} h={720} /><Mountains t={t} />{[200, 360, 520, 1380, 1560, 1720].map((x, i) => <g key={i}><rect x={x} y={300 + (i % 3) * 30} width={22} height={420} fill={t === 'day' ? '#5F9A3C' : '#3F7A5A'} stroke={INK} strokeWidth={3} />{[0, 1, 2, 3].map((k) => <line key={k} x1={x} y1={380 + k * 90} x2={x + 22} y2={380 + k * 90} stroke={INK} strokeWidth={3} />)}</g>)}</svg>);
const HallMid: React.FC<{ t: Tone }> = ({ t }) => { const d = t === 'day'; return (<svg width={W} height={H}>
  <path d="M0,0 H1920 V720 H0 Z M360,240 H1560 V690 H360 Z" fill={d ? '#EDE2C6' : '#D8C3B0'} fillRule="evenodd" />
  <rect x={0} y={0} width={W} height={80} fill="#4A3022" stroke={INK} strokeWidth={5} />
  {[0, 360, 780, 1200, 1560, 1860].map((x, i) => <rect key={i} x={x} y={80} width={36} height={650} fill="#5A3A24" stroke={INK} strokeWidth={5} />)}
  <rect x={0} y={690} width={W} height={36} fill="#4A3022" stroke={INK} strokeWidth={5} />
  {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <g key={i}><rect x={60 + i * 200} y={110} width={180} height={120} fill={d ? '#FBF6E6' : '#FFE9C4'} stroke="#5A3A24" strokeWidth={5} />{[1, 2, 3].map((k) => <line key={k} x1={60 + i * 200 + k * 45} y1={110} x2={60 + i * 200 + k * 45} y2={230} stroke="#8A6A44" strokeWidth={3} />)}</g>)}
  <rect x={640} y={420} width={420} height={14} fill="#4A3022" stroke={INK} strokeWidth={4} /><rect x={640} y={500} width={420} height={14} fill="#4A3022" stroke={INK} strokeWidth={4} />
  <rect x={640} y={420} width={12} height={110} fill="#4A3022" /><rect x={1048} y={420} width={12} height={110} fill="#4A3022" />
  <Katana x={720} y={436} len={230} /><Katana x={820} y={436} len={130} /><circle cx={930} cy={444} r={10} fill="#E5B93A" stroke={INK} strokeWidth={3} />
  <g transform="translate(1340 300)"><rect x={-120} y={-30} width={240} height={330} fill="#B03A36" stroke={INK} strokeWidth={6} /><circle r={78} cy={110} fill="#F6F1E6" stroke={INK} strokeWidth={5} /><circle r={36} cy={110} fill="#B03A36" stroke={INK} strokeWidth={4} /></g>
  <Lantern x={300} y={160} glow={!d} /><Lantern x={1580} y={160} glow={!d} />
  {!d && <rect width={W} height={720} fill="#FFB060" opacity={0.12} />}
</svg>); };
const HallNear: React.FC<{ t: Tone }> = ({ t }) => { const d = t === 'day'; return (<svg width={W} height={H}>
  <path d="M0,720 H1920 V1080 H0 Z" fill={d ? '#CFC890' : '#B8A878'} stroke={INK} strokeWidth={5} />
  {[0, 1, 2, 3, 4, 5, 6].map((i) => <line key={i} x1={640 + i * 106} y1={720} x2={-400 + i * 440} y2={1080} stroke="#8A8456" strokeWidth={4} />)}
  {[780, 860, 960].map((y) => <line key={y} x1={0} y1={y} x2={W} y2={y} stroke="#8A8456" strokeWidth={4} />)}
  {[[560, '#2A5FAE'], [920, '#D6453D'], [1280, '#6A9A5A']].map(([x, c], i) => <g key={i}><rect x={x as number} y={792} width={250} height={64} rx={14} fill={c as string} stroke={INK} strokeWidth={5} /></g>)}
  <path d="M440,830 H1500 L1540,930 H400 Z" fill="#7A5232" stroke={INK} strokeWidth={6} /><rect x={420} y={930} width={1100} height={54} fill="#5A3A24" stroke={INK} strokeWidth={6} />
  {[[640, '#F6F1E6'], [820, '#D6453D'], [1010, '#F4D35E'], [1200, '#8AA85C'], [1370, '#F6F1E6']].map(([x, c], i) => <g key={i}><path d={`M${(x as number) - 52},842 Q${x},900 ${(x as number) + 52},842 Z`} fill={c as string} stroke={INK} strokeWidth={5} /><ellipse cx={x as number} cy={842} rx={52} ry={14} fill={d ? '#E8B860' : '#D89A50'} stroke={INK} strokeWidth={4} /></g>)}
  {[700, 1090].map((x, i) => <g key={i} opacity={0.6}><path d={`M${x},800 q-16,-30 0,-60 q16,-30 0,-60`} fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" /></g>)}
</svg>); };
const HallFg: React.FC<{ t: Tone }> = ({ t }) => (<svg width={W} height={H}><Lantern x={140} y={170} s={1.7} glow={t === 'dusk'} /><g transform="translate(1760 1000)">{[-60, -20, 20, 60].map((a, i) => <path key={i} d={`M0,0 Q${a * 2},-160 ${a * 4},-300`} stroke={INK} strokeWidth={6} fill="none" />)}{[-60, -20, 20, 60].map((a, i) => <ellipse key={i} cx={a * 4} cy={-300} rx={46} ry={110} fill="#4F8A36" stroke={INK} strokeWidth={5} transform={`rotate(${a * 0.6} ${a * 4} -300)`} />)}</g></svg>);

// ---------- GATE + ROAD (exterior) ----------
const GateFar: React.FC<{ t: Tone }> = ({ t }) => (<svg width={W} height={H}><Sky t={t} /><Cloud x={160} y={140} t={t} s={1.3} /><Cloud x={900} y={90} t={t} s={1} /><Cloud x={1500} y={200} t={t} s={1.2} /><Mountains t={t} /></svg>);
const GateMid: React.FC<{ t: Tone }> = ({ t }) => { const d = t === 'day'; const wall = d ? '#EFE9D8' : '#E0CFC0'; return (<svg width={W} height={H}>
  <rect x={0} y={560} width={W} height={200} fill={wall} stroke={INK} strokeWidth={6} /><rect x={0} y={560} width={W} height={26} fill="#4A5560" stroke={INK} strokeWidth={5} />
  {Array.from({ length: 12 }).map((_, i) => (i > 4 && i < 8 ? null : <g key={i}><rect x={20 + i * 160} y={510} width={64} height={52} fill={wall} stroke={INK} strokeWidth={5} /><rect x={12 + i * 160} y={500} width={80} height={14} fill="#4A5560" stroke={INK} strokeWidth={4} /></g>))}
  <rect x={0} y={700} width={W} height={60} fill="#8A8A82" stroke={INK} strokeWidth={5} />
  <rect x={640} y={440} width={640} height={320} fill="#4A3022" stroke={INK} strokeWidth={6} /><rect x={700} y={310} width={520} height={150} fill={wall} stroke={INK} strokeWidth={6} /><rect x={690} y={420} width={540} height={26} fill="#4A3022" stroke={INK} strokeWidth={5} />
  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => <line key={i} x1={720 + i * 48} y1={420} x2={720 + i * 48} y2={446} stroke="#8A6A44" strokeWidth={4} />)}
  <rect x={770} y={330} width={380} height={70} fill="#2A2220" stroke={INK} strokeWidth={5} />
  <Tile x={650} y={180} w={620} h={150} />
  <path d="M800,760 V560 Q960,470 1120,560 V760 Z" fill="#5A3A24" stroke={INK} strokeWidth={6} /><line x1={960} y1={510} x2={960} y2={760} stroke={INK} strokeWidth={6} />
  {[0, 1, 2, 3].map((i) => [0, 1, 2].map((j) => <React.Fragment key={i + '-' + j}><circle cx={850 + i * 40} cy={600 + j * 55} r={7} fill="#2E2A33" /><circle cx={1070 - i * 40} cy={600 + j * 55} r={7} fill="#2E2A33" /></React.Fragment>))}
  <rect x={790} y={650} width={340} height={16} fill="#2E2A33" /><rect x={790} y={720} width={340} height={16} fill="#2E2A33" />
  <Lantern x={720} y={560} s={0.8} glow={!d} /><Lantern x={1200} y={560} s={0.8} glow={!d} />
</svg>); };
const GateNear: React.FC<{ t: Tone }> = ({ t }) => { const d = t === 'day'; return (<svg width={W} height={H}>
  <path d="M0,760 H1920 V1080 H0 Z" fill={d ? '#C9A978' : '#B89270'} stroke={INK} strokeWidth={5} />
  <path d="M700,760 L430,1080 H1490 L1220,760 Z" fill={d ? '#B99A6A' : '#A8845E'} opacity={0.8} />
  {[[300, 900], [620, 980], [1500, 940], [1700, 1010], [980, 1040]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={34} ry={14} fill={d ? '#A58A5E' : '#947652'} stroke={INK} strokeWidth={3} />)}
  <g transform="translate(240 760)"><path d="M-30,0 Q-20,-200 -10,-380 L30,-380 Q30,-200 40,0 Z" fill="#6A4A32" stroke={INK} strokeWidth={6} />{[[-150, -440, 150], [30, -540, 170], [170, -440, 140], [-40, -400, 130]].map(([x, y, r], i) => <circle key={i} cx={x as number} cy={y as number} r={r as number} fill={d ? '#FFB4C8' : '#F29AB4'} stroke={INK} strokeWidth={5} />)}</g>
  <g transform="translate(1680 770)"><rect x={-40} y={0} width={80} height={36} fill="#8A8A82" stroke={INK} strokeWidth={5} /><rect x={-22} y={-120} width={44} height={120} fill="#9A9A92" stroke={INK} strokeWidth={5} /><rect x={-54} y={-186} width={108} height={66} fill="#F4D35E" stroke={INK} strokeWidth={5} opacity={d ? 1 : 1} /><path d="M-76,-186 L0,-236 L76,-186 Z" fill="#6A6A64" stroke={INK} strokeWidth={5} />{!d && <circle cy={-150} r={110} fill="#FFD27A" opacity={0.35} />}</g>
</svg>); };
const GateFg: React.FC<{ t: Tone }> = ({ t }) => (<svg width={W} height={H}>{[[40, 1080], [220, 1080], [1640, 1080], [1820, 1080], [1000, 1080]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}>{[-30, -12, 6, 24].map((a, k) => <path key={k} d={`M0,0 Q${a},-80 ${a * 2},-${130 + k * 14}`} stroke={INK} strokeWidth={5} fill="none" />)}{[-30, -12, 6, 24].map((a, k) => <path key={k} d={`M0,0 Q${a},-80 ${a * 2},-${130 + k * 14} Q${a * 0.6},-70 ${a * 0.2},0`} fill={t === 'day' ? '#5F9A3C' : '#3F7A4A'} opacity={0.9} />)}</g>)}{Array.from({ length: 10 }).map((_, i) => <ellipse key={i} cx={200 + i * 170} cy={200 + (i * 97) % 700} rx={12} ry={7} fill="#FFC4D4" opacity={0.9} transform={`rotate(${i * 40} ${200 + i * 170} ${200 + (i * 97) % 700})`} />)}</svg>);

// ---------- FORGE (the smithy) ----------
const ForgeFar: React.FC<{ t: Tone }> = ({ t }) => (<svg width={W} height={H}><Sky t={t} /><Cloud x={300} y={120} t={t} /><Cloud x={1200} y={180} t={t} s={1.2} /><Mountains t={t} />{[1500, 1640, 1780, 1860].map((x, i) => <g key={i}><path d={`M${x},760 L${x - 70},${600 - i * 10} L${x - 30},${640 - i * 10} L${x - 90},${520 - i * 10} L${x},${470 - i * 10} L${x + 90},${520 - i * 10} L${x + 30},${640 - i * 10} L${x + 70},${600 - i * 10} Z`} fill={t === 'day' ? '#3F7A3C' : '#2F5A4A'} stroke={INK} strokeWidth={4} /></g>)}</svg>);
const ForgeMid: React.FC<{ t: Tone }> = ({ t }) => { const d = t === 'day'; return (<svg width={W} height={H}>
  <path d="M0,0 H1920 V1080 H0 Z M1280,170 H1920 V760 H1280 Z" fill={d ? '#E2CFA2' : '#CDB08A'} fillRule="evenodd" />
  <rect x={0} y={0} width={W} height={150} fill="#4A3022" stroke={INK} strokeWidth={5} />
  {[0, 1, 2].map((i) => <line key={i} x1={i * 500} y1={150} x2={i * 500 + 380} y2={760} stroke="#5A3A24" strokeWidth={26} />)}
  {[0, 1, 2].map((i) => <line key={i} x1={i * 500 + 380} y1={150} x2={i * 500} y2={760} stroke="#5A3A24" strokeWidth={22} />)}
  <rect x={0} y={150} width={36} height={620} fill="#5A3A24" stroke={INK} strokeWidth={5} /><rect x={1244} y={150} width={36} height={620} fill="#5A3A24" stroke={INK} strokeWidth={5} /><rect x={0} y={730} width={1280} height={40} fill="#4A3022" stroke={INK} strokeWidth={5} />
  <rect x={120} y={360} width={420} height={16} fill="#4A3022" stroke={INK} strokeWidth={4} />{[0, 1, 2, 3, 4].map((i) => <g key={i}><line x1={160 + i * 80} y1={376} x2={160 + i * 80} y2={470 + (i % 2) * 40} stroke={INK} strokeWidth={12} /><line x1={160 + i * 80} y1={376} x2={160 + i * 80} y2={470 + (i % 2) * 40} stroke="#9AA3AD" strokeWidth={7} /></g>)}
  <g><rect x={700} y={430} width={430} height={330} fill="#6A6A64" stroke={INK} strokeWidth={6} /><rect x={760} y={330} width={300} height={110} fill="#5A5A54" stroke={INK} strokeWidth={6} /><rect x={850} y={100} width={120} height={240} fill="#5A5A54" stroke={INK} strokeWidth={6} />
    <defs><radialGradient id={'fg' + t}><stop offset="0" stopColor="#FFE9A0" /><stop offset="0.5" stopColor="#FF9A40" /><stop offset="1" stopColor="#C0451A" /></radialGradient></defs><path d="M790,700 V560 Q915,470 1040,560 V700 Z" fill={`url(#fg${t})`} stroke={INK} strokeWidth={6} /><circle cx={915} cy={620} r={260} fill="#FF9A40" opacity={0.2} /></g>
  <Lantern x={560} y={250} glow={!d} />
  {!d && <rect width={W} height={760} fill="#FFB060" opacity={0.1} />}
</svg>); };
const ForgeNear: React.FC<{ t: Tone }> = ({ t }) => { const d = t === 'day'; return (<svg width={W} height={H}>
  <path d="M0,760 H1280 V1080 H0 Z" fill={d ? '#8A7456' : '#7A6448'} stroke={INK} strokeWidth={5} />
  <g transform="translate(360 760)"><rect x={-110} y={0} width={220} height={190} rx={20} fill="#7A5232" stroke={INK} strokeWidth={6} /><ellipse cx={0} cy={0} rx={110} ry={24} fill="#9A6A40" stroke={INK} strokeWidth={5} /><path d="M-170,-60 L-110,-90 L120,-90 L160,-60 L110,-40 L-110,-40 Z" fill="#5E6670" stroke={INK} strokeWidth={6} /><rect x={-80} y={-40} width={160} height={42} fill="#4A525C" stroke={INK} strokeWidth={5} /><path d="M160,-60 L230,-70 L160,-82 Z" fill="#5E6670" stroke={INK} strokeWidth={5} />
    <g transform="translate(-30 -90) rotate(-20)"><rect x={-6} y={-130} width={14} height={130} fill="#8A5A32" stroke={INK} strokeWidth={4} /><rect x={-34} y={-168} width={86} height={44} rx={6} fill="#6A7480" stroke={INK} strokeWidth={5} /></g></g>
  <g transform="translate(900 840)"><rect x={-110} y={0} width={220} height={100} rx={8} fill="#8A5A32" stroke={INK} strokeWidth={6} /><path d="M-100,0 L-60,-70 L60,-70 L100,0 Z" fill="#C9A571" stroke={INK} strokeWidth={5} />{[-60, -20, 20, 60].map((x) => <line key={x} x1={x} y1={-70} x2={x * 1.2} y2={0} stroke={INK} strokeWidth={3} />)}<rect x={110} y={-30} width={80} height={14} fill="#C62F36" stroke={INK} strokeWidth={4} /></g>
  <g transform="translate(130 900)">{Array.from({ length: 12 }).map((_, i) => <circle key={i} cx={(i % 6) * 26 - 60} cy={-(i > 5 ? 30 : 0)} r={20} fill="#2A2630" stroke={INK} strokeWidth={4} />)}</g>
  <g transform="translate(1150 800)"><ellipse cy={0} rx={70} ry={20} fill="#8A5A32" stroke={INK} strokeWidth={5} /><rect x={-70} y={0} width={140} height={190} fill="#7A5232" stroke={INK} strokeWidth={6} /><ellipse cy={0} rx={62} ry={15} fill="#4A90B8" stroke={INK} strokeWidth={4} /><rect x={-70} y={50} width={140} height={14} fill="#2A2A2A" /><rect x={-70} y={130} width={140} height={14} fill="#2A2A2A" /></g>
</svg>); };
const ForgeFg: React.FC<{ t: Tone }> = ({ t }) => (<svg width={W} height={H}><line x1={1740} y1={0} x2={1740} y2={320} stroke={INK} strokeWidth={8} /><path d="M1690,320 L1790,320 L1770,520 L1710,520 Z" fill="#5E6670" stroke={INK} strokeWidth={6} /><g>{Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={1860 - (i % 5) * 36} cy={1020 - Math.floor(i / 5) * 30} r={24} fill="#2A2630" stroke={INK} strokeWidth={4} />)}</g><rect x={0} y={0} width={110} height={1080} fill="#4A3022" opacity={0.9} /></svg>);

export const SETS: Record<string, Record<Layer, React.FC<{ t: Tone }>>> = {
  hall: { far: HallFar, mid: HallMid, near: HallNear, fg: HallFg },
  gate: { far: GateFar, mid: GateMid, near: GateNear, fg: GateFg },
  forge: { far: ForgeFar, mid: ForgeMid, near: ForgeNear, fg: ForgeFg },
};
export const BLUR: Record<Layer, number> = { far: 16, mid: 11, near: 0, fg: 12 };
export const Env: React.FC<{ kind: 'hall' | 'gate' | 'forge'; tone: Tone; only?: Layer[]; blur?: boolean }> = ({ kind, tone, only, blur = true }) => (
  <div style={{ position: 'relative', width: W, height: H, overflow: 'hidden', background: '#000' }}>
    {(['far', 'mid', 'near', 'fg'] as Layer[]).filter((l) => !only || only.includes(l)).map((l) => { const C = SETS[kind][l]; return (<div key={l} style={{ position: 'absolute', inset: 0, filter: blur && BLUR[l] ? `blur(${BLUR[l]}px)` : undefined }}><C t={tone} /></div>); })}
    <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.28) 100%)' }} />
  </div>
);
