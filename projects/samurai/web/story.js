window.STORY = (() => {
  const FPS = 30, END = 64.8, TOTAL = Math.round(END * FPS);
  const Wd = WORLD, { rick } = TOON;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = (u) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  const eout = (u) => 1 - Math.pow(1 - clamp(u), 3);
  const back = (u) => { u = clamp(u); return 1 + 2.70158 * Math.pow(u - 1, 3) + 1.70158 * Math.pow(u - 1, 2); };
  const lerp = (a, b, u) => a + (b - a) * u;
  const L3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  const q = (v, s = 0.02) => Math.round(v / s) * s;
  const ramp = (t, a, b) => clamp((t - a) / (b - a));
  const pop = (t, a, d = 0.28) => (t < a ? 0 : back((t - a) / d));
  const win = (t, a, b) => t >= a && t < b;

  // ---------- word beats (fill from words.js) ----------
  const B = { snap: 2.74, reforge: 3.9, kill: 6.14, baby: 8.56, nosword: 10.66, dinner: 12.2, mom: 13.9, dad: 14.76, daigo: 15.86, notfam: 18.04, tap: 20.0, remember: 22.88, twelve: 23.42, raiders: 24.9, snap2: 26.56, falls: 27.46, accuse: 28.7, run: 30.36, years: 32.34, gone: 33.54, smith: 35.38, reforge2: 36.88, burns: 38.14, letgo: 39.54, bandits: 40.8, pants: 42.7, letter: 43.8, itsD: 45.28, ago: 48.08, slam: 49.32, rise: 50.46, who: 51.6, wants: 53.7, tap1: 55.4, tap2: 55.82, first: 57.34, snap3: 58.8, home: 59.68, hand: 61.94, up: 62.62, spared: 63.68 };

  // ---------- cast ----------
  const GUS = { head: 'box', skin: '#f2c7a0', stubble: 'rgba(60,40,30,.42)', hat: 'flattop', hair: '#1e1714', outfit: 'overalls', top: '#e0574a', armCol: '#e0574a', legCol: '#3d5a80', handCol: '#f2c7a0', shoes: '#3b2a20', goldTooth: true };
  const BAN = (i) => ({ outfit: 'tee', top: ['#8a3a2a', '#3a5a7a', '#6a7a3a', '#7a3a7a', '#c9893a', '#5a5a6a'][i], pants: ['#4a3a2a', '#2a3a4a', '#3a4a2a', '#4a2a4a', '#5a4a2a', '#3a3a4a'][i], hairStyle: ['spiky', 'curly', 'bun', 'spiky', 'curly', 'bun'][i], hair: '#1e1714', moustache: i % 2 ? '#1e1714' : null });
  const C = {
    gus: { ...GUS, limbW: 18, bodyW: 88, bodyH: 215, legL: 200 }, gusK: { ...GUS, kid: true }, daigoK: { kid: true, outfit: 'robe', hairStyle: 'bun', hair: '#1e1714' },
    daigo: { outfit: 'robe', hairStyle: 'bun', hair: '#1e1714', moustache: '#1e1714', goatee: '#1e1714' }, father: { outfit: 'robe', hairStyle: 'bun', hair: '#9aa3ad', beard: '#9aa3ad', moustache: '#9aa3ad' },
    mom: { outfit: 'dress', top: '#3fa39a', hairStyle: 'bun', hair: '#5a3b2a' }, raider: { outfit: 'tee', top: '#2e2a33', pants: '#2e2a33', hairStyle: 'spiky', hair: '#1e1714', moustache: '#1e1714' },
    archer: { outfit: 'robe', hat: 'flatcap', hatCol: '#26304d' }, cour: { outfit: 'suit', top: '#3a5a7a', tie: '#c9a03a', hat: 'flatcap', hatCol: '#c9a03a' },
  };
  for (let i = 0; i < 6; i++) { C['b' + i] = BAN(i); C['b' + i + 'x'] = { ...BAN(i), pants: '#f2c7a0' }; }
  const SEED = { gus: 0.4, daigo: 3.6, father: 1.9, mom: 0.7, r0: 1.1, r1: 2.3, r2: 3.1, r3: 0.2, a0: 1.5, a1: 2.6, a2: 3.7, a3: 0.9, cour: 2.2, b0: 0.3, b1: 1.2, b2: 2.1, b3: 2.9, b4: 3.4, b5: 0.8 };
  const blinkAt = (t, s) => ((t + s * 1.9) % 3.3) < 0.11;
  const lookAt = (t, s, base = 0) => q(clamp(base + 0.45 * Math.sin(t * 0.8 + s) + 0.25 * Math.sin(t * 2.3 + s * 3), -1, 1), 0.1);
  const pick = (t, sched) => { let v = sched[0][1]; for (const [a, x] of sched) if (t >= a) v = x; return v; };
  const arm = (t, sched) => { let prev = sched[0][1], cur = sched[0][1], ta = -9; for (const [a, p] of sched) if (t >= a) { prev = cur; cur = p; ta = a; } const x = clamp((t - ta) / 0.3), u = q(back(x), 0.02); return x >= 1 || prev === cur ? cur : { a: prev, b: cur, t: u }; };
  let CAMP = [0, 0, 10];
  const S = 1.1;   // adult scale (a 1.7 m person); kids and the baby are scaled down per call
  const A = (id, t, x, y, z, o = {}) => {
    const s0 = SEED[id];
    const opts = { pose: o.pose || 'stand', expr: o.expr ? (Array.isArray(o.expr) ? pick(t, o.expr) : o.expr) : 'neutral', look: o.look ?? lookAt(t, s0, o.lookBase || 0),
      L: o.L ? (Array.isArray(o.L) ? arm(t, o.L) : o.L) : 'hang', R: o.R ? (Array.isArray(o.R) ? arm(t, o.R) : o.R) : 'hang', propL: o.propL || null, propR: o.propR || null,
      blink: !o.noBlink && blinkAt(t, s0), talk: o.talk ? (Math.sin(t * 21) > 0 ? 1 : 0.4) : 0, headTilt: q(o.tilt ?? 3 * Math.sin(t * 0.9 + s0), 0.5) };
    if (o.walk != null) opts.walk = q(o.walk % 1, 0.02);
    if (o.reach && o.reach.k > 0.001) { const r = o.reach, yaw = Math.atan2(CAMP[0] - x, CAMP[2] - z), rxv = Math.cos(yaw), rzv = -Math.sin(yaw);
      const mpu = 2.25 / 1000 * 1.1 * (o.s || S); let ux = ((r.to[0] - x) * rxv + (r.to[2] - z) * rzv) / mpu, uy = -(r.to[1] - y) / mpu; if (o.flip) ux = -ux;
      const side = ux >= 0 ? 'R' : 'L', pose = { to: [q(ux, 2), q(uy, 2)], k: q(r.k, 0.02), from: (side === 'R' ? (typeof opts.R === 'string' ? opts.R : 'hang') : (typeof opts.L === 'string' ? opts.L : 'hang')), bend: r.bend ?? 0.16, wob: q(Math.sin(t * 9) * 6 * (1 - r.k), 1) };
      opts[side] = pose; if (r.prop !== undefined) opts['prop' + side] = r.prop; }
    const sway = o.still ? 0 : Math.sin(t * 1.3 + s0) * 0.008, breath = o.still ? 0 : 0.012 * Math.sin(t * 2.3 + s0), lean = o.still ? 0 : 0.035 * Math.sin(t * 0.9 + s0 * 2);
    const pin = o.pop != null ? Math.max(0.02, pop(t, o.pop, 0.3)) : 1;
    return { key: id + '_' + (o.cfg || '') + JSON.stringify(opts), x: x + sway, y: y + (o.hop || 0), z, s: (o.s || S) * pin, flip: o.flip, sq: (o.sq || 0) + breath, roll: (o.roll || 0) + lean, ground: o.ground ?? y,
      draw: (g) => { g.translate(300, 975); g.scale(1.1, 1.1); rick(g, C[o.cfg || id], opts); } };
  };

  // ---------- light ----------
  const LIGHT = { dio: { sky: '#cfe0f0', ground: '#c9b58e', hemi: 1.5, sun: '#fff1d6', sunI: 1.8, az: -25, el: 60, fog: '#cfe6ff', bg: '#9fd0ff', fogNear: 55, fogFar: 190, sat: 1.08, fillI: 2.6, fillCol: '#ffe8c0', shadowExt: 16, expo: 1.65 } };

  // ---------- camera keys: { t, pos, look, fov, drift, dlook, roll } -- big re-aims become 0.14 s whips automatically ----------
  const K = [
    { t: 0.0, noGus: true, pos: [-10.6, 1.3, 3.5], look: [-10.6, 1.1, -2.2], fov: 46, drift: [0.3, 0.05, -0.4], roll: -1.5 },
    { t: 1.7, whipIn: false, noGus: true, ein: 0.7, pos: [-11.8, 1.2, 2.4], look: [-11.7, 1.15, -2.1], fov: 40, drift: [0.4, 0, -0.2] },
    { t: 3.75, whipIn: false, noGus: true, ein: 0.7, pos: [-10.6, 1.15, 2.3], look: [-10.6, 1.1, -2.0], fov: 40, drift: [0.0, 0.05, -0.2], roll: 1.5 },
    { t: 6.0, whipIn: false, noGus: true, ein: 0.7, pos: [-9.4, 1.2, 2.4], look: [-9.5, 1.1, -2.1], fov: 40, drift: [0.3, 0, -0.2] },
    { t: 8.45, whipIn: false, ein: 0.8, pos: [-8.4, 1.0, 3.3], look: [-7.2, 0.7, -0.4], fov: 46, drift: [0.3, 0.05, -0.2] },
    { t: 10.5, whipIn: false, noGus: true, ein: 0.9, pos: [-5.3, 1.3, 3.4], look: [-4.7, 1.0, -2.2], fov: 44, drift: [0.4, 0, -0.1] },
    { t: 12.5, whipIn: false, noGus: true, ein: 0.8, pos: [-4.3, 1.3, 3.5], look: [-4.1, 0.9, -1.3], fov: 48, drift: [0.5, 0, -0.2] },
    { t: 15.5, whipIn: false, noGus: true, ein: 0.8, pos: [-3.4, 1.2, 3.2], look: [-3.4, 0.9, -1.4], fov: 46, drift: [-0.6, 0, -0.1] },
    { t: 17.9, whipIn: false, ein: 0.7, pos: [-4.9, 1.0, 3.3], look: [-4.4, 0.75, -0.6], fov: 46, drift: [0.2, 0, -0.2] },
    { t: 20.0, whipIn: false, noGus: true, ein: 0.6, pos: [-4.4, 0.7, 2.6], look: [-4.3, 0.45, -0.4], fov: 42, drift: [0.2, 0.05, -0.1] },
    { t: 22.7, whipIn: false, ein: 0.6, pos: [-4.1, 0.9, 3.3], look: [-4.2, 0.7, -0.4], fov: 46, drift: [0.1, 0, -0.2] },
    { t: 23.42, whipIn: true, pos: [4.0, 1.3, 4.8], look: [4.7, 1.2, -1.0], fov: 52, drift: [0.3, 0.05, -0.3] },
    { t: 24.6, whipIn: false, ein: 0.6, pos: [4.6, 1.3, 5.0], look: [5.2, 1.2, -0.8], fov: 52, drift: [0.5, 0, -0.2] },
    { t: 26.2, whipIn: false, ein: 0.6, pos: [4.8, 1.2, 3.8], look: [4.9, 1.1, -0.6], fov: 46, drift: [0.0, 0.05, -0.2] },
    { t: 27.4, whipIn: false, ein: 0.6, pos: [4.9, 1.1, 3.9], look: [5.0, 0.6, 0.0], fov: 49, drift: [-0.2, 0, -0.1] },
    { t: 28.55, whipIn: false, ein: 0.6, pos: [4.4, 1.3, 4.4], look: [4.8, 1.2, -0.4], fov: 52, drift: [0.4, 0, -0.2] },
    { t: 30.2, whipIn: false, ein: 0.6, pos: [5.4, 1.2, 4.2], look: [5.6, 0.8, 0.2], fov: 50, drift: [3.6, 0, 0], dlook: [3.6, 0, 0] },
    { t: 32.34, whipIn: true, noGus: true, pos: [9.0, 1.3, 5.2], look: [10.2, 1.2, -1.0], fov: 54, drift: [0.8, 0.1, -0.3] },
    { t: 33.6, whipIn: false, noGus: true, ein: 0.7, pos: [7.0, 1.1, 4.6], look: [6.2, 0.5, 0.4], fov: 46, drift: [-0.5, 0, 0] },
    { t: 34.85, whipIn: false, ein: 0.7, pos: [10.4, 1.4, 4.8], look: [10.6, 1.1, -0.8], fov: 50, drift: [0.3, 0, -0.3] },
    { t: 36.4, whipIn: false, ein: 0.7, pos: [9.5, 1.2, 2.8], look: [9.4, 0.9, -1.8], fov: 44, drift: [0.3, 0.05, -0.2] },
    { t: 38.0, whipIn: false, ein: 0.6, pos: [9.6, 1.1, 3.3], look: [9.3, 0.95, -1.8], fov: 46, drift: [0.1, 0.05, -0.2] },
    { t: 39.45, whipIn: false, ein: 0.6, pos: [9.8, 1.3, 3.3], look: [9.5, 1.1, -1.6], fov: 44, drift: [0.2, 0, -0.2] },
    { t: 40.7, whipIn: false, reveal: true, ein: 0.7, pos: [11.2, 1.4, 4.6], look: [11.8, 1.1, -0.6], fov: 52, drift: [-0.4, 0, -0.2] },
    { t: 42.0, whipIn: false, ein: 0.6, pos: [11.0, 1.1, 3.5], look: [11.4, 0.9, 0.0], fov: 46, drift: [0.3, 0, -0.2] },
    { t: 43.1, whipIn: false, reveal: true, ein: 0.6, pos: [10.0, 0.9, 4.2], look: [8.5, 0.6, 0.5], fov: 46, drift: [-1.0, 0, 0], dlook: [-1.0, 0, 0] },
    { t: 43.75, whipIn: false, reveal: true, ein: 0.7, pos: [11.6, 1.3, 4.0], look: [11.8, 1.2, -0.2], fov: 48, drift: [-0.3, 0, -0.2] },
    { t: 45.2, whipIn: false, ein: 0.6, pos: [11.3, 1.2, 3.5], look: [11.3, 1.1, -0.3], fov: 46, drift: [0.1, 0.05, -0.2] },
    { t: 46.0, whipIn: false, ein: 0.6, pos: [10.8, 1.3, 3.9], look: [11.0, 1.2, -0.3], fov: 48, drift: [-0.4, 0, -0.2] },
    { t: 47.0, whipIn: false, ein: 0.7, pos: [10.6, 1.3, 4.8], look: [10.4, 1.1, 0.0], fov: 50, drift: [-4.6, 0, 0], dlook: [-4.6, 0, 0] },
    { t: 49.0, whipIn: false, ein: 0.6, pos: [3.6, 1.4, 5.2], look: [4.0, 1.5, -2.0], fov: 52, drift: [0.2, 0.05, -0.3] },
    { t: 50.3, whipIn: false, ein: 0.7, pos: [3.8, 2.2, 5.6], look: [3.8, 2.4, -2.2], fov: 52, drift: [0.3, 0.1, -0.4] },
    { t: 51.5, whipIn: false, noGus: true, ein: 0.7, pos: [5.0, 3.0, 4.6], look: [6.0, 3.9, -2.55], fov: 46, drift: [0.3, 0, -0.2] },
    { t: 53.1, whipIn: false, ein: 0.7, pos: [5.6, 1.4, 5.4], look: [5.6, 1.2, -0.5], fov: 56, drift: [0.4, 0, -0.2] },
    { t: 54.7, whipIn: false, noGus: true, ein: 0.5, pos: [5.6, 1.1, 3.9], look: [6.1, 0.9, -0.4], fov: 48, drift: [0.2, 0, -0.1] },
    { t: 56.3, whipIn: false, ein: 0.6, pos: [4.0, 1.3, 3.4], look: [4.8, 1.25, 0.3], fov: 49, drift: [0.2, 0, -0.1] },
    { t: 57.2, whipIn: false, ein: 0.5, pos: [5.4, 1.2, 4.4], look: [5.3, 1.0, 0.3], fov: 50, drift: [0.2, 0, -0.2] },
    { t: 58.3, whipIn: false, ein: 0.5, pos: [5.6, 1.2, 3.6], look: [5.8, 1.1, 0.3], fov: 44, drift: [0.1, 0, -0.1] },
    { t: 59.6, whipIn: false, ein: 0.6, pos: [5.4, 1.3, 3.6], look: [5.6, 1.15, 0.4], fov: 46, drift: [0.2, 0, -0.1] },
    { t: 60.9, whipIn: false, ein: 0.6, pos: [5.8, 1.0, 3.4], look: [5.9, 0.85, 0.5], fov: 46, drift: [0.1, 0, -0.1] },
    { t: 62.5, whipIn: false, ein: 0.6, pos: [5.9, 1.15, 4.4], look: [6.0, 0.95, 0.5], fov: 48, drift: [0.1, 0, -0.2] },
    { t: 63.6, whipIn: false, ein: 0.7, pos: [5.9, 1.4, 5.6], look: [6.0, 1.1, 0.0], fov: 50, drift: [0.4, 0.2, 0.8] },
  ];
  K.forEach((k, i) => { k.set = 'dio'; k.t1 = i + 1 < K.length ? K[i + 1].t : END + 0.5; });
  const SHAKES = [[2.78, 0.03], [21.28, 0.02], [21.68, 0.02], [26.56, 0.04], [27.46, 0.03], [32.34, 0.0], [38.0, 0.02], [49.32, 0.05], [54.4, 0.03], [55.4, 0.03], [55.82, 0.03], [58.8, 0.05]];
  const IMPACTS = [26.56, 49.32, 58.8];
  const caAt = (t) => { let c = 0; for (const a of IMPACTS) if (t >= a && t < a + 0.35) c = Math.max(c, 0.018 * Math.exp(-(t - a) * 11)); return c; };
  const compAt = (t) => { let i = 0; for (let k = 0; k < K.length; k++) if (t >= K[k].t) i = k; return i; };
  const compState = (k, t) => { const u = ease(clamp((t - k.t) / Math.max(0.6, k.t1 - k.t))) * 0.85 + clamp((t - k.t) / (k.t1 - k.t)) * 0.15; const d = k.drift || [0, 0, 0], dl = k.dlook || [0, 0, 0]; const oy = 0;
    return { pos: [k.pos[0] + d[0] * u, k.pos[1] + d[1] * u + oy, k.pos[2] + d[2] * u], look: [k.look[0] + dl[0] * u, k.look[1] + dl[1] * u + oy, k.look[2] + dl[2] * u], fov: k.fov, roll: k.roll || 0 }; };
  const WHIP = new Map(); const isWhip = (a, b) => { if (!a || !b) return false; if (b.whipIn !== undefined) return b.whipIn; const key = a.t + ':' + b.t; if (WHIP.has(key)) return WHIP.get(key); const pa = compState(a, b.t), pb = compState(b, b.t); const da = [pa.look[0] - pa.pos[0], pa.look[1] - pa.pos[1], pa.look[2] - pa.pos[2]], db = [pb.look[0] - pb.pos[0], pb.look[1] - pb.pos[1], pb.look[2] - pb.pos[2]]; const cs = (da[0] * db[0] + da[1] * db[1] + da[2] * db[2]) / (Math.hypot(...da) * Math.hypot(...db)); const w = cs < 0.72 || Math.hypot(pa.pos[0] - pb.pos[0], pa.pos[1] - pb.pos[1], pa.pos[2] - pb.pos[2]) > 2.6; WHIP.set(key, w); return w; };
  const camAt = (t) => {
    const i = compAt(t), k = K[i]; let s = compState(k, t), whip = [0, 0]; const prev = K[i - 1];
    const ein = k.ein || 0.45, WH = 0.14;
    const swing = (st, a, b, u, sgn) => { const dy = b.pos[1] - a.pos[1], dx = b.pos[0] - a.pos[0]; if (Math.abs(dy) > Math.abs(dx)) { st.look = [st.look[0], st.look[1] + 2.6 * u * u * Math.sign(dy) * sgn, st.look[2]]; return [0, 0.09 * u * Math.sign(dy) * sgn]; } st.look = [st.look[0] + 2.6 * u * u * Math.sign(dx) * sgn, st.look[1], st.look[2]]; return [0.09 * u * Math.sign(dx) * sgn, 0]; };
    if (prev && !isWhip(prev, k) && t - k.t < ein) { const p = compState(prev, k.t), u = ease((t - k.t) / ein); s = { pos: L3(p.pos, s.pos, u), look: L3(p.look, s.look, u), fov: lerp(p.fov, s.fov, u), roll: lerp(p.roll, s.roll, u) }; whip = [0.012 * Math.sin(u * Math.PI) * Math.sign(s.pos[0] - p.pos[0] || 1), 0]; }
    if (prev && isWhip(prev, k) && t - k.t < WH) { const u = 1 - (t - k.t) / WH; whip = swing(s, compState(prev, k.t), s, u, -1); }
    const next = K[i + 1]; if (next && isWhip(k, next) && next.t - t < WH) { const u = 1 - (next.t - t) / WH; whip = swing(s, s, compState(next, next.t), u, 1); }
    const hn = [Math.sin(t * 1.7) * 0.006 + Math.sin(t * 3.9) * 0.003, Math.sin(t * 2.3 + 1) * 0.005, Math.sin(t * 1.3 + 2) * 0.004];
    let sh = 0; for (const [a, amp] of SHAKES) if (t >= a && t < a + 0.5) sh += amp * Math.exp(-(t - a) * 9);
    const sx = Math.sin(t * 61) * sh, sy = Math.cos(t * 53) * sh;
    return { pos: [s.pos[0] + hn[0] + sx, s.pos[1] + hn[1] + sy, s.pos[2] + hn[2]], look: [s.look[0] + sx * 0.5, s.look[1] + sy * 0.5, s.look[2]], fov: s.fov, roll: s.roll + Math.sin(t * 0.55) * 1.2, set: 'dio', whip };
  };
  const dofAt = (C) => { const d = Math.hypot(C.pos[0] - C.look[0], C.pos[1] - C.look[1], C.pos[2] - C.look[2]); return { focus: d, cinf: d < 1.2 ? 10 : d > 7 ? 3 : 6 }; };

  // ---------- world state (animate set pieces per beat here) ----------
  // waypoint paths: [t, x, z] linear segments; walking while between two different waypoints. Characters ALWAYS move along a path (never pop or teleport).
  const pathAt = (w, t) => { if (t <= w[0][0]) return { x: w[0][1], z: w[0][2], mv: 0 }; for (let i = 0; i < w.length - 1; i++) { const a = w[i], b = w[i + 1]; if (t < b[0]) { const u = (t - a[0]) / Math.max(1e-6, b[0] - a[0]); const dx = b[1] - a[1], dz = b[2] - a[2]; return { x: a[1] + dx * u, z: a[2] + dz * u, mv: (Math.abs(dx) + Math.abs(dz)) > 0.01 ? Math.sign(dx || 1) : 0 }; } } const l = w[w.length - 1]; return { x: l[1], z: l[2], mv: 0 }; };
  const tri = (x) => { x = x - Math.floor(x); return x < 0.5 ? x * 2 : 2 - x * 2; };
  const rampE = (t, a, b) => ease(ramp(t, a, b));
  const FH = 0.35;
  const burst = (bits, t, t0, c, n0, o = {}) => bits.forEach((m, i) => { const r = PAINT.rng(i + n0), u = t - t0, life = o.life || 0.7; if (u < 0 || u > life) { m.position.y = -50; return; } const a = r() * Math.PI * 2, sp = (0.7 + r() * 1.5) * (o.spread || 1); m.position.set(c[0] + Math.cos(a) * sp * u, c[1] + Math.abs(Math.sin(a)) * sp * u * (o.up || 1.4) - (o.g ?? 2.4) * u * u, c[2] + (r() - 0.5) * (o.zs || 0.4) + 0.2); m.scale.setScalar(Math.max(0.01, (o.sc || 1.3) * (1 - u / life))); });
  const ringAt = (m, t, t0, c, big = 1.2) => { const u = (t - t0) / 0.35; if (u < 0 || u > 1) { m.position.y = -50; m.material.opacity = 0; return; } m.position.set(c[0], c[1], c[2]); m.scale.setScalar(0.1 + u * big); m.material.opacity = 0.9 * (1 - u); };
  // ---------- waypoint paths [t, x, z]; characters only jump across the two hard cuts (23.42 and 32.34) ----------
  const WP = {
    babyG: [[0, -7.0, 0.1], [13.4, -7.0, 0.1], [17.2, -4.9, 0.0], [23.41, -4.9, 0.0]],
    gus12: [[23.42, 5.2, 0.6], [29.8, 5.4, 0.8], [30.4, 5.0, 0.8], [30.9, 6.1, 0.8], [31.2, 6.3, 0.5], [32.33, 9.4, 0.5]],
    gusA: [[32.34, 18.0, 0.4], [35.2, 11.0, 0.3], [35.9, 10.4, -0.6], [36.4, 10.0, -1.4], [40.4, 10.0, -1.4], [40.8, 10.9, -0.3], [47.0, 10.9, -0.3], [49.4, 4.7, 0.6], [57.34, 4.7, 0.6], [57.7, 5.6, 0.6], [64.8, 5.6, 0.6]],
    momW: [[0, -8.0, 0.1], [12.4, -8.0, 0.1], [14.4, -4.5, 0.3], [64.8, -4.5, 0.3]],
    dK: [[0, -2.3, -1.9], [16.0, -2.3, -1.9], [16.8, -4.3, -1.6], [17.7, -4.1, -0.2], [23.41, -4.1, -0.2]],
    d12: [[23.42, 2.6, 0.4], [23.7, 2.6, 0.4], [24.8, 2.8, -1.8], [25.0, 2.8, -1.8], [26.4, 2.4, 0.4], [28.2, 2.4, 0.4], [28.9, 3.6, 0.7], [32.33, 3.6, 0.7]],
    dA: [[32.34, 6.2, -2.55], [53.7, 6.2, -2.55], [54.3, 6.8, -0.9], [54.8, 6.4, 0.5], [64.8, 6.4, 0.5]],
    fa: [[0, -4.1, -1.9], [23.41, -4.1, -1.9]], fb: [[23.42, 4.4, 0.1], [32.33, 4.4, 0.1]],
    cour: [[0, 19.5, -1.1], [41.2, 19.5, -1.1], [44.2, 12.4, -1.0], [45.4, 12.4, -1.0], [48.0, 19.5, -1.1], [64.8, 19.5, -1.1]],
  };
  const RAID = [[9.8, 0.2, 6.2, 0.0], [10.5, 0.8, 6.9, 0.7], [9.3, 0.4, 5.7, 0.9], [11.1, 0.0, 7.5, 0.2]];
  const RAIDP = RAID.map(([x0, z0, x1, z1]) => [[23.42, x0, z0], [25.2, x1, z1], [27.4, x1, z1], [32.33, x1 + 10.5, z1 + 0.3]]);
  const BANP = [0, 1, 2, 3, 4, 5].map((i) => [[0, 24 + i * 1.1, 0.7 + (i % 2) * 0.2], [33.0, 24 + i * 1.1, 0.7 + (i % 2) * 0.2], [41.5, 12.6 + i * 0.55, 0.4 + (i % 3) * 0.3], [42.9, 12.6 + i * 0.55, 0.4 + (i % 3) * 0.3], [46.6, 22.5 + i * 0.9, 0.7 + (i % 2) * 0.2], [64.8, 22.5 + i * 0.9, 0.7 + (i % 2) * 0.2]]);
  const ARC = [[-0.3, 2.46], [1.0, 2.46], [1.9, 2.46], [7.1, 2.46]];
  const daigoY = (t) => (t < 53.7 ? 2.46 : t < 54.3 ? lerp(2.46, 0, ramp(t, 53.7, 54.3)) + 0.7 * Math.sin(ramp(t, 53.7, 54.3) * Math.PI) : 0);
  const gateK = (t) => (t < 24.9 ? 0 : t < 25.4 ? ramp(t, 24.9, 25.4) : t < 49.0 ? 1 : 1 - rampE(t, 49.0, 49.34));
  const bonusP = (t) => pathAt(WP.gusA, t);
  const state = (t) => {
    // gate: closed, kicked open for the raid, stays open, slams shut when you arrive
    Wd.setGate(gateK(t));
    const Gp = t < 23.42 ? pathAt(WP.babyG, t) : t < 32.34 ? pathAt(WP.gus12, t) : pathAt(WP.gusA, t);
    const Dp = t < 23.42 ? pathAt(WP.dK, t) : t < 32.34 ? pathAt(WP.d12, t) : pathAt(WP.dA, t);
    const gh = (dx, y) => [Gp.x + dx * (Gp.mv < 0 ? -1 : 1), y, Gp.z + 0.2];
    // prophecy screen: a flash on the snap, sparks on the burned hands, a faint glow
    ringAt(Wd.hit[0], t, B.snap + 0.04, [-11.5, 1.45, -1.95], 0.9);
    ringAt(Wd.hit[1], t, 26.56, [4.9, 1.5, -0.05], 1.0); ringAt(Wd.hit[2], t, 58.8, [6.0, 1.4, 0.4], 1.1);
    // sparks: the prophecy anvil panel, the forge hammering, the duel taps and snap
    const sparkOn = win(t, 4.2, 5.2) ? [-10.6, 1.0, -1.9] : win(t, 37.3, 38.1) ? [9.2, 1.1, -1.9] : null;
    Wd.sparks.forEach((m, i) => { if (sparkOn) { const r = PAINT.rng(i + 3), u = (t * 3 + r()) % 1, a = r() * 6.28; m.position.set(sparkOn[0] + Math.cos(a) * u * 0.6, sparkOn[1] + Math.abs(Math.sin(a)) * u * 0.8 - u * u * 0.4, sparkOn[2] + (r() - 0.5) * 0.2); m.scale.setScalar(1.2 * (1 - u) + 0.2); } else m.position.y = -50; });
    burst(Wd.sparks.slice(0, 14), t, 26.56, [4.9, 1.5, 0.0], 40, { spread: 1.3, up: 1.1, life: 0.6, sc: 1.1 }); burst(Wd.sparks.slice(14, 28), t, 58.8, [6.0, 1.4, 0.4], 70, { spread: 1.3, up: 1.1, life: 0.6, sc: 1.1 });
    // forge: furnace glow, hot pieces, hammer, smoke, steam at the burning hands
    { const on = ramp(t, 35.5, 36.8); Wd.glowM.emissiveIntensity = 0.1 + 1.8 * on * (0.85 + 0.15 * Math.sin(t * 9)); Wd.forgeLight.intensity = 3.5 * on;
      const heat = (win(t, 36.7, 38.0) ? 1 : win(t, 38.0, 40.6) ? 1 - ramp(t, 38.6, 40.6) * 0.8 : 0); Wd.hotM.emissiveIntensity = 1.6 * heat;
      Wd.pieceA.visible = Wd.pieceB.visible = win(t, 36.7, 38.0); Wd.newBlade.visible = win(t, 38.0, 40.12);
      const ham = win(t, 37.3, 38.0); Wd.hammer3d.visible = true; if (t < 36.9) Wd.hammer3d.position.set(10.2, 1.02, -2.45); else if (t < 38.1) Wd.hammer3d.position.set(10.0, 1.3, -1.2); else Wd.hammer3d.position.set(9.6, 1.15, -1.95);
      Wd.hammer3d.visible = t < 36.9 || t >= 38.1; Wd.bellowsTop.position.y = 0.42 + (t > 35.6 && t < 38 ? 0.08 * Math.sin(t * 8) : 0);
      Wd.smoke.forEach((m, i) => { const r = PAINT.rng(i + 51), u = (t * 0.5 + r()) % 1; if (t < 35.5) { m.position.y = -50; return; } m.position.set(12.3 + Math.sin(u * 6 + i) * 0.15, 3.6 + u * 2.4, -2.35); const k = 0.4 + u * 1.2; m.scale.set(k, k, 1); m.material.opacity = 0.35 * (1 - u); });
      Wd.steam.forEach((m, i) => { const r = PAINT.rng(i + 61), u = (t * 1.6 + r()) % 1; if (!win(t, 38.14, 40.1)) { m.position.y = -50; return; } const hg = gh(0.3, 1.0); m.position.set(hg[0] + (r() - 0.5) * 0.3, 1.0 + u * 0.7, -1.3 + (r() - 0.5) * 0.2); const k = 0.2 + u * 0.4; m.scale.set(k, k, 1); m.material.opacity = 0.5 * (1 - u); }); }
    // father's snapped sword: the tip flies, the stub drops; Gus picks both up
    { const ft = Wd.tipShard; ft.visible = t >= 26.56 && t < 30.9; if (ft.visible) { const u = ramp(t, 26.56, 27.1); ft.position.set(lerp(4.9, 6.2, u), Math.max(0.05, 1.5 + 1.8 * u - 6 * u * u + 0 * u), lerp(-0.1, 0.7, u)); ft.rotation.set(0, u * 5, u * 9 * (1 - u)); if (u >= 1) ft.rotation.set(0, 0.6, 0); }
      const sf = Wd.stubFather; sf.visible = t >= 27.46 && t < 30.4; if (sf.visible) { const u = ramp(t, 27.46, 27.8); sf.position.set(lerp(4.4, 5.0, u), Math.max(0.05, 0.9 - 0.85 * u * u), 0.7); sf.rotation.set(0, 0.3, 0); } }
    { const d = Wd.shardD; d.visible = t >= 58.8; if (d.visible) { const u = ramp(t, 58.8, 59.4); d.position.set(lerp(6.0, 3.8, u), Math.max(0.05, 1.4 + 1.2 * u - 6 * u * u), lerp(0.4, 0.2, u)); d.rotation.set(0, u * 6, u * 10 * (1 - u)); } }
    Wd.katDrop.visible = t >= 61.4;
    // bandits' pants: where each bandit stood when the blade passed, they drop to the ground
    Wd.pants.forEach((g, i) => { const ts = 42.5 + i * 0.06; g.visible = t >= ts; if (!g.visible) return; const p = pathAt(BANP[i], ts); const u = ramp(t, ts, ts + 0.3); g.position.set(p.x, lerp(0.9, 0.02, u * u), p.z + 0.1); g.rotation.y = i * 0.9; });
    // hall: the dinner appears when the tray is set down; the little wooden sword leaves the rack when Daigo takes it
    Wd.dishes.visible = t >= 14.6; Wd.rackSmall.visible = t < 16.9;
    // seasons: green, blossom, autumn, snow, green again (the "years pass" shots)
    { const sc = (t < 32.34 || t > 35.6) ? '#5f9a3c' : t < 33.0 ? '#5f9a3c' : t < 33.9 ? '#ffb4c8' : t < 34.6 ? '#d8782a' : '#f4f8ff'; if (t >= 32.34 && t <= 35.6) { const k = (cols) => cols; Wd.seasonM.color.set(sc); } else Wd.seasonM.color.set('#5f9a3c');
      Wd.petals.forEach((m, i) => { const r = PAINT.rng(i + 11), u = ((t - 32.6) * 0.8 + r()) % 1; if (!win(t, 32.6, 34.0)) { m.position.y = -50; return; } m.position.set(14 + r() * 14 + Math.sin(u * 8 + i) * 0.4, 3.4 - u * 3.3, -2 + r() * 3); });
      Wd.snow.forEach((m, i) => { const r = PAINT.rng(i + 91), u = ((t - 34.2) * 1.0 + r()) % 1; if (!win(t, 34.2, 35.4)) { m.position.y = -50; return; } m.position.set(5 + r() * 24, 4.0 - u * 3.9, -2 + r() * 3.4); });
      Wd.snowCap.visible = win(t, 34.4, 35.3); }
  };
  // ---------- actors ----------
  const actors = (t) => {
    const L = []; const ph = (a, b) => win(t, a, b);
    // --- GUS: baby, boy, adult (one id; changes at the two hard cuts) ---
    { const hall = t < B.twelve, boy = t >= B.twelve && t < B.years, p = hall ? pathAt(WP.babyG, t) : boy ? pathAt(WP.gus12, t) : pathAt(WP.gusA, t); const mv = p.mv ? { walk: t * 1.7 } : {}; let go = {}, cfg = hall || boy ? 'gusK' : undefined, sc = hall ? 0.5 : boy ? 0.85 : S, y = hall ? FH : 0;
      if (t < B.nosword) go = { expr: [[0, 'smile'], [B.baby, 'smile']], L: 'hang', R: 'hang', lookBase: 0.2, pose: 'sit' };
      else if (t < 13.4) go = { expr: [[0, 'think'], [B.dinner, 'sad' in {} ? 'sad' : 'nervous']], L: 'hang', R: 'hang', lookBase: 0.4, pose: 'sit' };
      else if (t < 17.2) go = { expr: 'nervous', L: 'hang', R: 'hang', lookBase: 0.5 };
      else if (t < 20.0) go = { expr: [[0, 'shock'], [B.notfam + 1.0, 'nervous']], L: 'up', R: 'up', lookBase: -0.5, flip: true };
      else if (t < B.twelve) go = { expr: 'shock', L: 'up', R: 'hang', lookBase: -0.6, flip: true };
      else if (t < B.raiders) go = { expr: 'nervous', L: 'hang', R: 'hang', lookBase: 0.5 };
      else if (t < B.accuse) go = { expr: 'shock', L: 'up', R: 'up', lookBase: 0.3 };
      else if (t < B.run) go = { expr: [[0, 'shock'], [29.3, 'nervous']], L: 'up', R: 'hang', lookBase: -0.5, flip: true };
      else if (t < B.years) go = { expr: 'nervous', L: 'hold', R: 'hold', propR: t >= 30.4 ? 'stub' : null, propL: t >= 30.9 ? 'tip' : null, lookBase: 0.4, flip: false, reach: t < 30.4 ? { to: [5.0, 0.1, 0.8], k: ramp(t, 29.9, 30.2) } : t < 30.9 ? { to: [6.2, 0.1, 0.8], k: ramp(t, 30.5, 30.75) } : undefined };
      else if (t < B.smith) go = { expr: 'smirk', L: 'hip', R: 'hold', propR: 'stub', propL: 'tip', lookBase: -0.2, flip: true };
      else if (t < 36.7) go = { expr: 'smirk', L: 'hold', R: 'hold', propR: 'stub', propL: 'tip', lookBase: -0.5, flip: true };
      else if (t < 38.0) go = { expr: [[0, 'think'], [37.3, 'angry']], L: 'hip', R: 'hold', propR: t >= 36.9 ? 'hammer' : null, lookBase: -0.6, flip: true, reach: { to: [9.2, 1.1, -1.95], k: 0.6 + 0.35 * Math.abs(Math.sin(t * 8)) * (t >= 37.3 ? 1 : 0), prop: t >= 36.9 ? 'hammer' : undefined }, hop: 0 };
      else if (t < B.burns) go = { expr: 'smirk', L: 'hold', R: 'hip', lookBase: -0.6, flip: true };
      else if (t < 40.12) go = { expr: [[0, 'shock'], [B.letgo, 'angry']], L: 'hold', R: 'hold', lookBase: -0.6, flip: true, reach: { to: [9.2, 0.95, -1.95], k: 0.95 }, hop: 0 };
      else if (t < 43.8) go = { expr: [[0, 'beam'], [B.bandits, 'smugsmile']], L: 'hip', R: ph(41.9, 42.5) ? 'up' : 'hold', propR: 'katana', lookBase: 0.4, flip: false, tilt: 3 };
      else if (t < 44.7) go = { expr: 'smirk', L: [[0, 'hip'], [44.2, 'hold']], R: 'hold', propR: 'katana', lookBase: 0.5, flip: false, reach: { to: [12.4, 1.0, -1.0], k: ramp(t, 44.2, 44.55) } };
      else if (t < B.ago - 0.9) go = { expr: [[0, 'think'], [B.itsD, 'stern'], [46.12, 'angry']], L: 'hold', propL: 'envelope', R: 'hold', propR: 'katana', lookBase: -0.1 };
      else if (t < 49.4) go = { expr: 'stern', L: 'hold', propL: 'envelope', R: 'hold', propR: 'katana', lookBase: -0.5, flip: true };
      else if (t < B.first) go = { expr: [[0, 'stern'], [B.rise, 'nervous'], [B.who, 'stern'], [B.wants, 'angry'], [56.4, 'stern']], L: 'hip', R: 'hold', propR: 'katana', lookBase: 0.4, flip: false };
      else if (t < B.snap3) go = { expr: 'angry', L: 'hip', R: 'up', propR: 'katana', lookBase: 0.7, flip: false };
      else if (t < B.hand - 0.3) go = { expr: [[0, 'stern'], [B.home, 'sad' in {} ? 'sad' : 'stern']], L: 'hip', R: 'hold', propR: t < 61.4 ? 'katana' : null, lookBase: 0.5, flip: false };
      else go = { expr: [[0, 'smile'], [B.up, 'beam']], L: 'hold', R: 'hip', lookBase: 0.7, flip: false, reach: { to: [6.0, 0.5, 0.5], k: ramp(t, 61.94, 62.3) } };
      const { flip, pose, ...rest } = go;
      L.push(A('gus', t, p.x, y, p.z, { ...rest, ...mv, pose: pose || 'stand', cfg, s: sc, flip: flip ?? (p.mv < 0) }));
    }
    // --- DAIGO: little half-brother at the table, the boy at the gate, the lord on the wall ---
    { const hall = t < B.twelve, boy = t >= B.twelve && t < B.years; const p = hall ? pathAt(WP.dK, t) : boy ? pathAt(WP.d12, t) : pathAt(WP.dA, t); const mv = p.mv ? { walk: t * 1.8 } : {}; let go = {};
      const y = hall ? FH : boy ? 0 : daigoY(t);
      if (t < 16.0) go = { pose: 'sit', expr: [[0, 'smugsmile'], [B.daigo, 'grin']], L: 'hip', R: 'hold', lookBase: 0.3, flip: false };
      else if (t < 17.0) go = { expr: 'grin', L: 'hip', R: 'hold', propR: t >= 16.9 ? 'woodsword' : null, lookBase: 0.2, flip: p.mv < 0 };
      else if (t < B.twelve) { const tp1 = win(t, 21.2, 21.45), tp2 = win(t, 21.6, 21.85); go = { expr: [[0, 'angry'], [B.tap, 'smugsmile']], L: 'hip', R: tp1 || tp2 ? 'hold' : 'up', propR: 'woodsword', lookBase: -0.6, flip: true, hop: tp1 || tp2 ? 0.03 : 0 }; }
      else if (t < B.raiders) go = { expr: 'sly', L: 'hip', R: 'hip', lookBase: 0.4, flip: false };
      else if (t < 25.6) go = { expr: 'smugsmile', L: 'hold', R: 'hold', reach: { to: [2.4, 1.0, -2.3], k: 0.9 }, lookBase: 0.3, flip: false };
      else if (t < B.accuse) go = { expr: 'nervous', L: 'hip', R: 'hip', lookBase: 0.4, flip: false };
      else if (t < B.years) go = { expr: 'angry', L: 'hip', R: 'point', lookBase: 0.8, flip: false };
      else if (t < 53.7) go = { pose: 'stand', expr: [[0, 'stern'], [B.who, 'sly'], [53.14, 'smugsmile']], L: 'hip', R: 'hold', propR: 'katana', lookBase: -0.3, flip: true };
      else if (t < 54.8) go = { expr: 'angry', L: 'up', R: 'up', propR: 'katana', lookBase: -0.4, flip: true };
      else if (t < B.snap3) { const k1 = win(t, 55.3, 55.55), k2 = win(t, 55.74, 55.98); go = { expr: 'angry', L: 'hip', R: k1 || k2 ? 'hold' : 'up', propR: 'katana', lookBase: -0.4, flip: true, hop: k1 || k2 ? 0.04 : 0 }; }
      else if (t < 59.1) go = { expr: 'shock', L: 'up', R: 'hold', propR: 'stub', lookBase: -0.4, flip: true };
      else if (t < 63.3) go = { pose: 'sit', expr: [[0, 'shock'], [B.home, 'nervous'], [B.up, 'sad' in {} ? 'sad' : 'nervous']], L: 'hang', R: t >= 62.9 ? 'up' : 'hang', lookBase: -0.3, flip: true };
      else go = { pose: 'sit', expr: 'smile', L: 'hang', R: 'up', lookBase: -0.3, flip: true };
      const { flip, pose, ...rest } = go;
      L.push(A('daigo', t, p.x, y, p.z, { ...rest, ...mv, pose: pose || 'stand', cfg: hall ? 'daigoK' : boy ? 'daigoK' : undefined, s: hall ? 0.75 : boy ? 0.95 : 0.95, flip: flip ?? (p.mv < 0) }));
    }
    // --- FATHER (hall, then the gate fight; he falls and stays down) ---
    { if (t < B.twelve) L.push(A('father', t, -4.1, FH, -1.9, { s: 0.9, pose: 'sit', expr: [[0, 'stern'], [B.dad, 'smugsmile']], L: 'hip', R: 'hip', lookBase: 0.3 }));
      else if (t < B.years) { const fall = rampE(t, 27.4, 27.75); const stand = t < B.falls; L.push(A('father', t, 4.4 - 0.4 * fall, 0, 0.1, { s: 0.9, expr: [[0, 'stern'], [B.falls, 'shock']], L: 'hip', R: t < B.snap2 ? 'up' : t < B.falls ? 'hold' : 'hang', propR: t < B.snap2 ? 'katana' : t < B.falls ? 'stub' : null, lookBase: 0.5, flip: false, roll: -84 * fall, hop: 0, still: !stand })); } }
    // --- MOM: the maid who serves the table ---
    { const p = pathAt(WP.momW, t); if (t < B.twelve) L.push(A('mom', t, p.x, FH, p.z, { s: 0.9, expr: [[0, 'smile'], [B.dad, 'neutral']], L: 'hip', R: 'hold', propR: t < 14.6 ? 'tray' : null, walk: p.mv ? t * 1.5 : null, flip: p.mv > 0 ? false : p.mv < 0 ? true : (t < 12.4), lookBase: t < 12.4 ? -0.6 : 0.2 })); }
    // --- RAIDERS (the gate attack) ---
    if (t >= B.twelve && t < B.years) RAIDP.forEach((wp, i) => { const p = pathAt(wp, t), fight = win(t, 25.2, 27.4); L.push(A('r' + i, t, p.x, 0, p.z, { cfg: 'raider', s: 0.95, expr: fight ? 'angry' : 'smugsmile', L: 'hip', R: fight ? (Math.sin(t * 8 + i) > 0 ? 'up' : 'hold') : 'hold', propR: 'katana', walk: p.mv ? t * 2 : null, flip: p.mv > 0 ? false : true, lookBase: -0.5 })); });
    // --- ARCHERS (they crouch on the wall, then rise) ---
    if (t >= B.years) ARC.forEach(([x, y], i) => { const up = t >= B.rise + i * 0.08; L.push(A('a' + i, t, x, y, -2.62, { cfg: 'archer', pose: up ? 'stand' : 'sit', s: 0.9, expr: up ? 'stern' : 'bored', L: up ? 'hold' : 'hang', R: up ? 'hold' : 'hang', propL: up ? 'bow' : null, flip: x > 4, lookBase: 0.6 })); });
    // --- BANDITS (six test the sword and lose their pants) ---
    BANP.forEach((wp, i) => { const p = pathAt(wp, t), bare = t >= 42.5 + i * 0.06, fled = t > 42.9; L.push(A('b' + i, t, p.x, 0, p.z, { cfg: 'b' + i + (bare ? 'x' : ''), s: 0.95, expr: t < 42.5 ? 'smugsmile' : 'shock', L: bare ? 'up' : 'hip', R: bare ? 'up' : 'hold', walk: p.mv ? t * 2.2 : null, flip: p.mv > 0 ? false : p.mv < 0 ? true : true, lookBase: -0.4 })); });
    // --- COURIER ---
    { const p = pathAt(WP.cour, t); L.push(A('cour', t, p.x, 0, p.z, { s: 0.95, expr: 'smile', L: 'hip', R: 'hold', propR: t < 44.7 ? 'envelope' : null, walk: p.mv ? t * 2.0 : null, flip: p.mv < 0 ? true : p.mv > 0 ? false : t < 44.7, lookBase: 0.3 })); }
    return L;
  };

  // ---------- captions ----------
  const CAPS = (() => { const out = []; const W = window.WORDS; for (let i = 0; i < W.length;) { const a = W[i], b = W[i + 1]; const clean = (s) => s.replace(/,(?!\d)/g, '').replace(/\.$/, ''); const short = (s) => clean(s).length <= 4; if (b && short(a[0]) && clean(a[0] + b[0]).length <= 11 && !/[.?!,]$/.test(a[0]) && b[1] - a[2] < 0.25) { out.push({ t: a[1], txt: clean(a[0]) + ' ' + clean(b[0]) }); i += 2; } else { out.push({ t: a[1], txt: clean(a[0]) }); i += 1; } } out.forEach((c, k) => { c.e = k + 1 < out.length ? out[k + 1].t : END; }); return out; })();
  // captions never cover a face: each caption is tested against every character's head (projected through that moment's camera)
  // and takes the first free slot: 1300 (default), 1580 (lower), 1060, 380 (top). Decided once per caption, so it never jumps mid-word.
  const capCam = new THREE.PerspectiveCamera(40, 9 / 16, 0.05, 800), SLOTS = [1300, 1580, 1060, 380, 1740, 760, 220];
  const faceBoxes = (ts, W, H_) => { state(ts); const cm = camAt(ts); CAMP = cm.pos; capCam.fov = cm.fov; capCam.aspect = W / H_; capCam.updateProjectionMatrix(); capCam.position.set(...cm.pos); capCam.up.set(0, 1, 0); capCam.lookAt(...cm.look); capCam.rotateZ((cm.roll || 0) * Math.PI / 180); capCam.updateMatrixWorld();
    const out = []; for (const a of actors(ts)) { const s = a.s, hc = (a.key.startsWith('gus') ? 1.27 : 1.4) * s; const v = new THREE.Vector3(a.x, a.y + hc, a.z).project(capCam); if (v.z > 1 || v.z < -1) continue; const top = new THREE.Vector3(a.x, a.y + hc + 0.36 * s, a.z).project(capCam);
      const cx = (v.x * 0.5 + 0.5) * W, cy = (0.5 - v.y * 0.5) * H_, hh = Math.abs(cy - (0.5 - top.y * 0.5) * H_), hw = hh * 0.85; out.push({ id: a.key.match(/^[a-z0-9]+/)[0], box: [cx - hw, cy - hh, cx + hw, cy + hh] }); } return out; };
  const capBox = (g, c, W, H_, slot) => { const fs = Math.round(61 * W / 1080); g.save(); g.font = `${fs}px "Lilita One", Impact, sans-serif`; const mw = Math.min(g.measureText(c.txt).width, W * 0.86); g.restore(); const y = H_ * slot / 1920; return [W / 2 - mw / 2 - fs * 0.2, y - fs * 0.75, W / 2 + mw / 2 + fs * 0.2, y + fs * 0.75]; };
  const ovl = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  const slotOf = (g, c, W, H_) => { const key = W + 'x' + H_; c.slots = c.slots || {}; if (c.slots[key] != null) return c.slots[key]; const t1 = Math.min(c.e, c.t + 1.2);
    const faces = Array.from({ length: Math.max(3, Math.round((t1 - c.t) * 30)) }, (_, k) => c.t + 0.01 + k / 30).flatMap((ts) => faceBoxes(ts, W, H_)); let best = SLOTS[0], bestO = Infinity;
    for (const sl of SLOTS) { const b = capBox(g, c, W, H_, sl); const o = faces.reduce((acc, f) => acc + ovl(b, f.box) * (f.id === 'gus' ? 3 : 1), 0); if (o === 0) { best = sl; bestO = 0; break; } if (o < bestO) { bestO = o; best = sl; } }
    c.slots[key] = best; return best; };
  const capAt = (t) => CAPS.find((c) => t >= c.t && t < c.e && t < c.t + 1.2);
  const drawCaption = (g, t, W, H_) => {
    const c = capAt(t); if (!c) return; const slot = slotOf(g, c, W, H_); state(t); CAMP = camAt(t).pos;
    const u = clamp((t - c.t) / 0.09), s = 0.88 + 0.12 * eout(u); const fs = Math.round(61 * W / 1080);
    g.save(); g.translate(W / 2, H_ * slot / 1920); g.scale(s, s); g.font = `${fs}px "Lilita One", Impact, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    let f = 1; const mw = g.measureText(c.txt).width; if (mw > W * 0.86) f = W * 0.86 / mw; g.scale(f, f);
    g.lineJoin = 'round'; g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = fs * 0.18; g.shadowOffsetY = fs * 0.06; g.lineWidth = fs * 0.24; g.strokeStyle = '#000'; g.strokeText(c.txt, 0, 0); g.shadowColor = 'transparent'; g.fillStyle = '#fff'; g.fillText(c.txt, 0, 0); g.restore();
  };
  // for tools/autocheck: the caption box and every face box at time t
  const checkAt = (g, t, W, H_) => { const c = capAt(t); const faces = faceBoxes(t, W, H_); return { cap: c ? { txt: c.txt, box: capBox(g, c, W, H_, slotOf(g, c, W, H_)) } : null, faces, cam: camAt(t) }; };

  const frame = (f) => {
    const t = f / FPS; state(t); const Cm = camAt(t); Wd.tick(t); CAMP = Cm.pos;
    return { t, cam: Cm, light: { ...LIGHT.dio }, dof: dofAt(Cm), actors: actors(t), whip: Cm.whip, flash: 0, ca: caAt(t) };
  };
  const SHOTS = [{ t: 0, n: 'Hall', set: 'dio' }, { t: 23.42, n: 'Gate', set: 'dio' }, { t: 32.34, n: 'Years', set: 'dio' }];
  return { FPS, END, TOTAL, frame, drawCaption, K, SHOTS, CAPS, checkAt, actors, camAt, state };
})();
