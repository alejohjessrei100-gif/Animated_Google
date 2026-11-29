window.STORY = (() => {
  const FPS = 30, END = 47.1, TOTAL = Math.round(END * FPS);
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
  const B = { spoon: 0.68, digger: 3.66, but: 4.42, drop: 4.7, soap: 7.6, tp: 8.08, hair: 9.04, floor: 10.0, decoy: 10.76, flash: 12.52, place: 13.4, hole: 15.46, cardboard: 16.0, painted: 16.7, wall: 17.52, listen: 18.6, vac: 20.32, motor: 20.92, run: 22.08, quiet: 23.78, putdown: 24.7, island: 25.38, steal: 27.88, coats: 28.44, seal: 29.38, raftT: 30.04, boat: 30.68, dawn: 32.14, flip: 34.6, that: 35.58, notthere: 36.14, buy: 37.54, add: 39.42, seagull: 41.34, leave: 41.84, congrats: 43.0, solved: 45.62 };

  // ---------- cast ----------
  const GD = { outfit: 'uniform', hat: 'flatcap', hatCol: '#26304d', moustache: '#3a2a20' };
  const C = {
    gus: { head: 'box', skin: '#f2c7a0', stubble: 'rgba(60,40,30,.42)', hat: 'flattop', hair: '#1e1714', outfit: 'overalls', top: '#e0574a', armCol: '#e0574a', legCol: '#3d5a80', handCol: '#f2c7a0', shoes: '#3b2a20', goldTooth: true, limbW: 18, bodyW: 88, bodyH: 215, legL: 200 },
    steve: { outfit: 'stripes', top: '#2e2a33', pants: '#3b3f52', hairStyle: 'curly', hair: '#c9893a' },
    g1: { ...GD }, g2: { ...GD, moustache: '#8a8f98' }, g3: { ...GD, moustache: '#5a3b2a' },
  };
  const SEED = { gus: 0.4, steve: 3.6, g1: 1.2, g2: 2.6, g3: 0.9 };
  const blinkAt = (t, s) => ((t + s * 1.9) % 3.3) < 0.11;
  const lookAt = (t, s, base = 0) => q(clamp(base + 0.45 * Math.sin(t * 0.8 + s) + 0.25 * Math.sin(t * 2.3 + s * 3), -1, 1), 0.1);
  const pick = (t, sched) => { let v = sched[0][1]; for (const [a, x] of sched) if (t >= a) v = x; return v; };
  const arm = (t, sched) => { let prev = sched[0][1], cur = sched[0][1], ta = -9; for (const [a, p] of sched) if (t >= a) { prev = cur; cur = p; ta = a; } const x = clamp((t - ta) / 0.3), u = q(back(x), 0.02); return x >= 1 || prev === cur ? cur : { a: prev, b: cur, t: u }; };
  let CAMP = [0, 0, 10];
  const S = 1.1;   // character scale: a 1.7 m person in a cell block with 3.6 m ceilings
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
    return { key: id + JSON.stringify(opts), x: x + sway, y: y + (o.hop || 0), z, s: (o.s || S) * pin, flip: o.flip, sq: (o.sq || 0) + breath, roll: (o.roll || 0) + lean, ground: o.ground ?? y,
      draw: (g) => { g.translate(300, 975); g.scale(1.1, 1.1); rick(g, C[id], opts); } };
  };

  // ---------- light ----------
  const LIGHT = { dio: { sky: '#cfe0f0', ground: '#b9ae94', hemi: 1.45, sun: '#fff1d6', sunI: 1.7, az: -25, el: 62, fog: '#cfe6ff', bg: '#9fd0ff', fogNear: 45, fogFar: 170, sat: 1.05, fillI: 2.5, fillCol: '#ffe8c0', shadowExt: 16, expo: 1.65 } };

  // ---------- camera keys: { t, pos, look, fov, drift, dlook, roll } -- big re-aims become 0.14 s whips automatically ----------
  const K = [
    { t: 0.0, pos: [3.5, 0.95, 3.6], look: [3.2, 0.7, -1.8], fov: 46, drift: [-0.4, 0.15, -0.5], roll: -1.5 },                                     // you scrape a spoon
    { t: 2.0, whipIn: false, ein: 0.8, pos: [2.8, 1.5, 4.8], look: [3.2, 1.3, -2.0], fov: 50, drift: [0.6, 0.1, -0.5] },                            // for months
    { t: 3.1, whipIn: false, ein: 0.6, pos: [3.0, 0.7, 3.1], look: [3.0, 0.5, -2.0], fov: 46, drift: [0.2, 0.1, -0.4] },                           // a digger
    { t: 4.3, whipIn: false, reveal: true, ein: 0.8, pos: [2.2, 1.5, 5.2], look: [2.8, 1.2, 0.0], fov: 54, drift: [1.4, 0, -0.2] },                 // the guards count heads
    { t: 5.5, whipIn: false, ein: 0.8, pos: [5.4, 1.4, 4.4], look: [6.0, 1.0, -1.4], fov: 52, drift: [2.6, 0, 0], dlook: [2.4, 0, 0] },             // so you build... (follow Gus)
    { t: 7.5, whipIn: false, ein: 0.7, pos: [8.6, 1.3, 3.6], look: [8.7, 1.1, -1.7], fov: 48, drift: [1.0, 0.05, -0.2], dlook: [1.0, 0, 0] },                           // soap, toilet paper
    { t: 8.85, whipIn: false, ein: 0.7, pos: [9.9, 1.2, 4.0], look: [10.0, 0.75, -1.0], fov: 52, drift: [0.3, 0.1, -0.2] },                           // hair from the floor
    { t: 10.35, whipIn: false, ein: 0.7, pos: [9.2, 1.25, 3.6], look: [9.5, 1.2, -1.8], fov: 50, drift: [0.2, 0.05, -0.3], roll: 1.5 },             // your first decoy
    { t: 11.1, whipIn: false, ein: 0.7, pos: [8.8, 1.4, 4.4], look: [8.6, 1.0, -1.0], fov: 50, drift: [-1.0, 0, 0], dlook: [-1.2, 0, 0] },                              // carry it to the bunk
    { t: 12.45, whipIn: false, reveal: true, noGus: true, ein: 0.8, pos: [15.5, 1.5, 4.6], look: [9.0, 1.2, 0.5], fov: 52, drift: [-2.2, 0, 0], dlook: [-2.2, 0, 0] },  // flashlights down the block
    { t: 14.5, whipIn: false, reveal: true, ein: 1.3, pos: [4.8, 1.3, 3.6], look: [4.4, 1.0, -1.9], fov: 48, drift: [-0.7, 0, -0.3] },                            // hide the hole
    { t: 16.0, whipIn: false, ein: 0.7, pos: [4.2, 1.25, 3.3], look: [4.3, 1.0, -2.0], fov: 48, drift: [-0.3, 0, -0.2] },                            // a cardboard grille
    { t: 17.35, whipIn: false, ein: 0.7, pos: [3.3, 1.3, 3.2], look: [3.6, 1.0, -2.0], fov: 46, drift: [-0.2, 0.05, -0.2], roll: -1.5 },            // painted to match the wall
    { t: 18.0, whipIn: false, reveal: true, ein: 0.9, pos: [0.2, 1.4, 4.4], look: [1.8, 1.1, 0.6], fov: 52, drift: [0.3, 0, -0.2] },                 // they listen for drilling
    { t: 19.5, whipIn: false, ein: 0.8, pos: [1.9, 1.3, 3.6], look: [1.8, 1.0, -1.8], fov: 48, drift: [0.2, 0, -0.2] },                             // a drill from a vacuum
    { t: 20.8, whipIn: false, ein: 0.6, pos: [1.6, 1.0, 2.3], look: [1.5, 0.9, -1.9], fov: 44, drift: [0.4, 0.1, -0.1] },                           // the motor
    { t: 21.6, whipIn: false, reveal: true, ein: 1.0, pos: [1.4, 1.7, 10.8], look: [1.4, 1.2, -1.5], fov: 54, drift: [0.3, 0.1, -0.6] },             // during accordion practice
    { t: 23.7, whipIn: false, ein: 0.8, pos: [2.2, 1.4, 5.0], look: [3.1, 1.1, -1.8], fov: 48, drift: [0.5, 0, -0.3] },                             // your quiet drill
    { t: 25.38, whipIn: true, noGus: true, pos: [23.8, 1.2, 5.8], look: [28.0, 0.1, -3.0], fov: 52, drift: [1.0, 0.2, -0.6] },                                   // the freezing water (hard cut on the beat)
    { t: 27.1, whipIn: false, reveal: true, ein: 1.0, pos: [17.4, 1.4, 3.8], look: [17.4, 1.0, -1.6], fov: 50, drift: [0.5, 0.05, -0.3] },          // steal the raincoats
    { t: 28.6, whipIn: false, ein: 0.8, pos: [18.9, 1.4, 4.0], look: [19.3, 1.2, -1.4], fov: 50, drift: [0.6, 0, -0.3] },                           // heat-seal
    { t: 29.9, whipIn: false, ein: 0.7, pos: [20.6, 1.1, 3.5], look: [20.8, 0.5, -0.6], fov: 48, drift: [0.3, 0.1, -0.2] },                         // a raft
    { t: 30.55, whipIn: false, ein: 0.8, pos: [24.0, 1.0, 4.8], look: [24.0, 0.2, -0.6], fov: 52, drift: [1.2, 0.1, -0.3] },                        // your escape boat
    { t: 32.1, whipIn: false, noGus: true, ein: 1.5, pos: [11.5, 1.7, 5.0], look: [8.5, 1.3, 0.2], fov: 54, drift: [-3.5, 0, 0], dlook: [-3.5, 0, 0] },    // the guards check every cell at dawn
    { t: 33.9, whipIn: false, noGus: true, ein: 0.9, pos: [4.4, 1.4, 4.2], look: [5.0, 1.1, -1.0], fov: 50, drift: [0.5, 0, -0.2] },                // so you flip the plan
    { t: 35.45, whipIn: false, noGus: true, ein: 0.7, pos: [5.7, 1.0, 2.4], look: [5.5, 0.85, -2.0], fov: 44, drift: [0.2, 0.05, -0.2], roll: 1.5 },  // that dummy head
    { t: 36.7, whipIn: false, noGus: true, ein: 0.7, pos: [3.9, 1.3, 2.8], look: [3.5, 0.9, -2.2], fov: 46, drift: [-0.3, 0, -0.2] },               // is not there to hide the hole
    { t: 37.45, whipIn: false, noGus: true, ein: 0.7, pos: [5.2, 2.1, 3.2], look: [5.8, 2.4, -2.3], fov: 48, drift: [0.3, 0, -0.2] },               // it buys you eight hours
    { t: 39.42, whipIn: true, pos: [27.0, 1.1, 5.6], look: [31.5, 0.6, -3.5], fov: 52, drift: [0.6, 0.1, -0.4] },                                   // a foggy bay (hard cut on the beat)
    { t: 41.2, whipIn: false, noGus: true, ein: 0.8, pos: [26.2, 1.5, 3.4], look: [24.9, 1.1, 1.4], fov: 42, drift: [0.2, 0.05, -0.2] },            // a seagull
    { t: 42.1, whipIn: false, ein: 0.8, pos: [23.2, 1.25, 3.0], look: [32.0, 0.5, -2.5], fov: 40, drift: [0.4, 0, -0.1] },                          // who watches you leave
    { t: 43.0, whipIn: false, ein: 0.8, pos: [27.0, 2.0, 7.5], look: [35.0, 0.8, -4.0], fov: 50, drift: [1.2, 0.2, 0.4] },                          // Congratulations
    { t: 44.7, whipIn: false, ein: 0.9, pos: [29.0, 2.4, 8.5], look: [37.0, 0.8, -5.5], fov: 52, drift: [0.8, 0.2, 0.4], roll: -1.0 },
  ];
  K.forEach((k, i) => { k.set = 'dio'; k.t1 = i + 1 < K.length ? K[i + 1].t : END + 0.5; });
  const SHAKES = [[7.6, 0.01], [22.6, 0.03], [24.7, 0.02], [30.3, 0.03], [37.54, 0.02], [43.0, 0.03]];
  const IMPACTS = [30.68, 43.0];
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
  const burst = (bits, t, t0, c, n0, o = {}) => bits.forEach((m, i) => { const r = PAINT.rng(i + n0), u = t - t0, life = o.life || 0.7; if (u < 0 || u > life) { m.position.y = -50; return; } const a = r() * Math.PI * 2, sp = (0.7 + r() * 1.5) * (o.spread || 1); m.position.set(c[0] + Math.cos(a) * sp * u, c[1] + Math.abs(Math.sin(a)) * sp * u * (o.up || 1.4) - (o.g ?? 2.4) * u * u, c[2] + (r() - 0.5) * (o.zs || 0.4) + 0.2); m.scale.setScalar(Math.max(0.01, (o.sc || 1.3) * (1 - u / life))); });
  // ---------- paths: every character walks along waypoints [t, x, z] (jumps only across the two hard cuts at 25.38 and 39.42) ----------
  const GUS_WP = [[0, 2.6, -1.65], [4.42, 2.6, -1.65], [4.7, 3.2, -1.1], [5.6, 5.5, -0.3], [6.3, 6.7, 0.5], [6.7, 7.4, 0.55], [7.2, 8.1, -0.4], [7.55, 8.2, -1.2], [8.1, 8.6, -1.3], [8.9, 9.2, -0.9], [10.0, 10.2, -0.8], [10.5, 9.3, -1.35], [11.2, 9.3, -1.35], [12.0, 8.0, -0.3], [12.45, 7.2, 0.55], [12.9, 6.4, 0.55], [13.4, 5.9, -1.1], [14.78, 5.9, -1.15], [16.0, 4.0, -1.15], [17.4, 4.0, -1.15], [17.95, 3.0, -1.15], [18.9, 3.0, -1.15], [20.0, 1.9, -1.3], [21.7, 1.9, -1.3], [22.6, 3.4, -1.0], [25.37, 3.4, -1.0],
    [25.38, 17.4, -1.15], [28.8, 17.4, -1.15], [29.3, 19.0, -1.3], [30.1, 19.7, -0.6], [30.2, 19.7, -0.6], [32.0, 24.3, -0.6], [32.7, 25.7, -0.6], [33.6, 25.7, -0.6], [47.1, 41.7, -9.0]];
  const RAFT_WP = [[0, 21.3, -0.6], [30.2, 21.3, -0.6], [32.0, 26.0, -0.6], [33.6, 26.0, -0.6], [47.1, 42.0, -9.0]];
  const STEVE_WP = [[0, -1.3, -1.3], [47.1, -1.3, -1.3]];
  const G1_WP = [[0, -1.0, 1.3], [4.2, -1.0, 1.3], [4.4, -0.8, 1.3], [5.9, 2.6, 1.3], [10.0, 12.0, 1.3], [14.4, 12.2, 1.3], [18.9, 3.6, 0.8], [24.7, 3.6, 0.8], [29.8, -8.2, 1.3], [31.2, -8.4, 1.3], [36.0, 4.6, 1.2], [39.4, 4.6, 1.2], [41.5, 11.0, 1.3], [47.1, 22.0, 1.3]];
  const G2_WP = [[0, -8.8, 1.3], [31.8, -8.8, 1.3], [36.4, 3.0, 1.3], [39.4, 3.0, 1.3], [41.5, 9.0, 1.3], [47.1, 20.0, 1.3]];
  const G3_WP = [[0, 23.3, 1.15], [47.1, 23.3, 1.15]];
  const rampE = (t, a, b) => ease(ramp(t, a, b));
  const gusP = (t) => { const p = pathAt(GUS_WP, t); const onRaft = t >= 32.7; const y = onRaft ? 0.12 : p.x > 22.6 ? lerp(0.06, 0.12, ramp(t, 32.3, 32.7)) : 0; return { x: p.x, z: p.z, y, mv: p.mv, flip: p.mv < 0 }; };
  const raftP = (t) => { const p = pathAt(RAFT_WP, t); const sl = rampE(t, 30.2, 32.0); const x = t < 32.0 ? lerp(21.3, 26.0, sl) : p.x; const inW = ramp(x, 23.6, 25.2); const rise = tri(t * 0.37) * 0.0; const y = 0.02 - 0.09 * inW + (inW > 0.5 ? Math.sin(t * 1.7) * 0.02 : 0); const yaw = Math.atan2(8.4, 16) * rampE(t, 33.6, 36) * (t < 40 ? 1 : 1); return { x, z: p.z, y, yaw, roll: inW > 0.5 ? Math.sin(t * 1.3) * 0.035 : 0 }; };
  const handP = (P, dx = 0.34, y = 0.95) => [P.x + dx * (P.flip ? -1 : 1), y, P.z + 0.2];
  const place = (m, a, b, u, arc = 0.3) => m.position.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * arc, lerp(a[2], b[2], u));
  const state = (t) => {
    const G = gusP(t), G1 = pathAt(G1_WP, t), G2 = pathAt(G2_WP, t), G3 = pathAt(G3_WP, t), RF = raftP(t);
    // the hole grows as the spoon digs, then the drill widens it; dust and chips fly while digging
    { const k = ramp(t, 0, 4.4), d = ramp(t, 22.4, 24.7); Wd.hole.scale.setScalar(0.35 + 0.65 * k + 0.35 * d); Wd.dustPile.scale.set(0.2 + 0.6 * k + 0.3 * d, 0.06 + 0.1 * k + 0.05 * d, 0.12 + 0.3 * k + 0.1 * d);
      const on = win(t, 0.1, 4.4) || win(t, 22.5, 24.7);
      Wd.bits.forEach((m, i) => { if (!on) { m.position.y = -50; return; } const r = PAINT.rng(i + 5), u = (t * 2.2 + r()) % 1, a = r() * 2 - 1; m.position.set(3.4 + (r() - 0.5) * 0.4 + a * u * 0.9, 0.12 + u * (1 - u) * 1.3 * (0.6 + r()), -1.95 + u * 0.5); m.scale.setScalar(1.0 * (1 - u) + 0.2); });
      Wd.dust.forEach((m, i) => { if (!on) { m.position.y = -50; return; } const r = PAINT.rng(i + 30), u = (t * 0.9 + r()) % 1, k2 = 0.25 + u * 0.8; m.position.set(3.4 + (r() - 0.5) * 0.7, 0.1 + u * 0.35, -2.2 + u * 0.2); m.scale.set(k2 * 0.4, k2 * 0.4, 1); m.material.opacity = 0.35 * (1 - u); });
      Wd.sparkle.position.set(3.2, 0.45, -1.4); Wd.sparkle.material.opacity = win(t, 3.3, 4.4) ? 0.9 * Math.abs(Math.sin(t * 9)) : 0; Wd.sparkle.scale.setScalar(0.5); }
    Wd.spoon3d.visible = t >= B.drop; Wd.accord3d.visible = t >= 24.8;
    // soap and the paper roll are lifted off the barbershop counter; the scooped hair; all of it becomes the dummy head
    { const hs = handP(G); const s0 = [8.1, 1.05, -2.2], sd = [9.5, 1.45, -2.25];
      Wd.soap.visible = t < 10.72; if (t < B.soap) Wd.soap.position.set(...s0); else if (t < B.soap + 0.25) place(Wd.soap, s0, hs, ramp(t, B.soap, B.soap + 0.25)); else if (t < 10.35) Wd.soap.position.set(hs[0], hs[1], hs[2]); else place(Wd.soap, hs, sd, ramp(t, 10.35, 10.7), 0.15);
      const t0 = [8.7, 1.1, -2.25], ts = [9.5, 1.5, -2.25]; Wd.tp.visible = t < 10.74; if (t < B.tp) Wd.tp.position.set(...t0); else if (t < B.tp + 0.25) place(Wd.tp, t0, [hs[0] - 0.12, hs[1], hs[2]], ramp(t, B.tp, B.tp + 0.25)); else if (t < 10.4) Wd.tp.position.set(hs[0] - 0.12, hs[1], hs[2]); else place(Wd.tp, [hs[0] - 0.12, hs[1], hs[2]], ts, ramp(t, 10.4, 10.72), 0.2);
      let n = 0; Wd.hairClumps.forEach((c, i) => { if (i % 3 === 0) return; const ta = B.hair + n * 0.065; n++; const hh = [G.x + 0.3 * (G.flip ? -1 : 1), 0.4, G.z + 0.1]; if (t < ta) { c.visible = true; c.position.set(c.userData.h[0], 0.03, c.userData.h[1]); } else if (t < ta + 0.3) { c.visible = true; place(c, [c.userData.h[0], 0.03, c.userData.h[1]], hh, ramp(t, ta, ta + 0.3), 0.3); c.scale.setScalar(Math.max(0.2, 1 - ramp(t, ta, ta + 0.3))); } else c.visible = false; });
      Wd.hairFly.forEach((m, i) => { const ta = 10.3 + i * 0.04; if (t < ta || t > ta + 0.4) { m.position.y = -50; return; } place(m, [hs[0] + 0.1, hs[1] - 0.1, hs[2]], [9.5, 1.6, -2.25], ramp(t, ta, ta + 0.4), 0.25); }); }
    // the dummy head: built on the wig stand, carried to the bunk, set on the pillow; then the blanket body fills out
    { const d = Wd.dummy; d.visible = t >= 10.7; const hs = handP(G, 0.3, 0.75); if (t < 11.2) d.position.set(9.5, 1.4, -2.25); else if (t < B.place) d.position.set(hs[0], hs[1], hs[2] + 0.1); else d.position.set(...L3([hs[0], hs[1], hs[2] + 0.1], [5.45, 0.69, -2.2], rampE(t, B.place, 13.9)));
      if (t < 11.2) d.scale.setScalar(Math.max(0.01, pop(t, 10.7, 0.3))); else d.scale.setScalar(1);
      const k = ramp(t, 13.9, 14.5); Wd.hump.visible = k > 0; Wd.hump.scale.set(2.3 * Math.max(k, 0.01), 0.55 * Math.max(k, 0.01), 1.35 * Math.max(k, 0.01)); }
    // the cardboard grille is painted with a sweep, then pulled across the hole
    { const gx = lerp(4.9, 3.4, rampE(t, 17.4, 17.95)); Wd.grille.position.x = gx; const s = ramp(t, B.painted, 17.3); Wd.paint.scale.x = Math.max(0.001, s); Wd.paint.position.x = -0.575 * (1 - s); Wd.paintDeco.visible = t >= 17.3; }
    // the vacuum: its lid lifts off and clatters on the floor, the motor comes out into Gus's hand
    { const L = Wd.vacLid; if (t < B.vac) L.position.set(1.0, 0.7, -1.95); else if (t < 20.9) { const u = ramp(t, B.vac, 20.9); L.position.set(lerp(1.0, 0.6, u), 0.7 + Math.sin(u * Math.PI * 0.5) * 1.0, -1.95 + u * 0.6); L.rotation.set(u * 2, 0, u * 1.2); } else { const u = ramp(t, 20.9, 21.25); L.position.set(lerp(0.6, 0.25, u), lerp(1.7, 0.05, u * u), lerp(-1.35, -1.1, u)); L.rotation.set(lerp(2, 1.5, u), 0, lerp(1.2, 0.3, u)); }
      const M = Wd.motor3d; M.visible = t < B.motor; if (t < 20.6) M.position.set(1.0, 0.72, -1.95); else { const hs = handP(G, 0.3, 1.0); place(M, [1.0, 0.72, -1.95], hs, ramp(t, 20.6, B.motor), 0.25); }
      Wd.drillDown.visible = t >= B.putdown; }
    // the clock: eight hours in one second
    { const k = rampE(t, 37.54, 38.75); Wd.hHand.rotation.z = -2.0 - k * Math.PI * 2 / 3; Wd.mHand.rotation.z = -k * Math.PI * 16; }
    // 50 raincoats leave the rack, land on the press table, get heat-sealed into raft tubes
    { Wd.rack.forEach((c, i) => { const h = c.userData.h, ta = B.steal + i * 0.03, tb = ta + 0.55, r = PAINT.rng(i + 77); if (t < ta) { c.visible = true; c.position.set(h[0], h[1], h[2]); c.rotation.set(0, 0, 0); } else if (t < tb) { const u = ramp(t, ta, tb); c.visible = true; place(c, h, [20.0 + (r() - 0.5) * 0.4, 1.1, -2.1 + (r() - 0.5) * 0.2], u, 0.9); c.rotation.set(u * 5, u * 3, u * 6); } else c.visible = false; });
      const up = ramp(t, 28.0, 29.5), dn = ramp(t, 29.4, 30.5); Wd.pile.visible = t >= 28.1 && t < 30.55; Wd.pile.scale.set(1, Math.max(0.01, up * (1 - dn)), 1);
      Wd.pressHead.position.y = 0.9 - (win(t, 29.2, 30.6) ? 0.5 * Math.max(0, Math.sin((t - 29.2) * 8)) : 0);
      Wd.steam.forEach((m, i) => { const r = PAINT.rng(i + 9), u = (t * 1.4 + r()) % 1, on = win(t, 29.2, 30.9); if (!on) { m.position.y = -50; return; } m.position.set(20.0 + (r() - 0.5) * 0.8, 1.2 + u * 1.0, -1.75); const k = 0.3 + u * 0.9; m.scale.set(k, k, 1); m.material.opacity = 0.5 * (1 - u); });
      Wd.raftTubes.forEach((g, i) => { const a = 29.25 + i * 0.35; g.scale.x = Math.max(0.001, ramp(t, a, a + 0.4)); }); const fk = ramp(t, 30.4, 30.75); Wd.raftFloor.scale.set(Math.max(0.001, fk), 1, Math.max(0.001, fk));
      Wd.raft.position.set(RF.x, RF.y, RF.z); Wd.raft.rotation.set(0, RF.yaw, RF.roll); }
    // fog over the bay, the seagull, the beams
    { const fk = 0.1 * ramp(t, 24, 26) + 0.2 * ramp(t, 38.5, 42); Wd.fog.forEach((m, i) => { const p = m.userData.p; m.position.set(p[0] + Math.sin(t * 0.2 + p[4]) * 1.5, p[1], p[2] + Math.cos(t * 0.15 + p[4]) * 0.8); m.scale.set(p[3], p[3] * 0.55, 1); m.material.opacity = fk * (0.55 + 0.45 * Math.sin(t * 0.3 + p[4])); }); }
    { const gl = Wd.gull; gl.rotation.y = Math.PI / 2; const ang = Math.atan2(RF.x - 24.9, RF.z - 1.45); Wd.gullHead.rotation.y = clamp(ang - Math.PI / 2, -1.1, 1.1) * ramp(t, 24.5, 26) * 0 + clamp(ang - Math.PI / 2, -1.1, 1.1) * (t > 40.5 ? 1 : 0.0); gl.position.y = 0.64 + Math.abs(Math.sin(t * 2.2)) * (t > B.congrats ? 0.03 : 0); Wd.gullWing.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (t > B.congrats ? 0.5 * Math.abs(Math.sin(t * 9)) : 0.05); }); }
    { const hG = (P, dx, y) => [P.x + dx, y, P.z + 0.1];
      const b0 = Wd.beams[0], b1 = Wd.beams[1], b2 = Wd.beams[2];
      if (win(t, 4.7, 7.2)) Wd.aim(b0, hG(G1, 0.3, 1.15), [G1.x + 0.8, 0.5, -1.9], 1); else if (win(t, 12.4, 14.4)) Wd.aim(b0, hG(G1, -0.3, 1.2), [-9, 1.0, 1.1], 1); else if (win(t, 36.0, 38.3)) Wd.aim(b0, hG(G1, 0.3, 1.15), [5.7, 0.7, -2.0], 1); else Wd.aim(b0, [0, -50, 0], [1, -50, 0], 0);
      if (win(t, 31.9, 36.2)) Wd.aim(b1, hG(G2, 0.3, 1.15), [G2.x + 6, 1.0, 1.1], 1); else if (win(t, 36.2, 38.3)) Wd.aim(b1, hG(G2, 0.3, 1.15), [5.2, 0.6, -2.1], 1); else Wd.aim(b1, [0, -50, 0], [1, -50, 0], 0);
      if (t >= B.add) Wd.aim(b2, [23.6, 1.3, 1.2], [33 + Math.sin(t * 0.9) * 6, 0.5, -3 + Math.cos(t * 0.9) * 3], pop(t, B.add, 0.4)); else Wd.aim(b2, [0, -50, 0], [1, -50, 0], 0); }
  };
  // ---------- actors ----------
  const actors = (t) => {
    const L = []; const G = gusP(t), RF = raftP(t); const gw = G.mv ? { walk: t * 1.7 } : {}; let go = {}, pose = 'stand';
    const ph = (a, b) => win(t, a, b);
    if (t < B.but) { pose = 'sit'; go = { expr: [[0, 'smirk'], [2.54, 'think'], [B.digger, 'beam']], L: 'hip', R: 'hold', propR: 'spoon', lookBase: 0.5, reach: { to: [3.45, 0.12, -2.35], k: 0.8 + 0.12 * Math.sin(t * 15), prop: 'spoon' } }; }
    else if (t < 4.7) go = { expr: 'nervous', L: 'hip', R: 'hold', propR: t < B.drop ? 'spoon' : null, lookBase: -0.7 };
    else if (t < 7.45) go = { expr: [[0, 'smirk'], [6.3, 'sly']], L: 'hip', R: 'point', lookBase: 0.5 };
    else if (t < 8.6) { const tp = t >= 8.0; go = { expr: 'sly', L: 'hip', R: 'hold', lookBase: -0.3, reach: { to: tp ? [8.7, 1.1, -2.25] : [8.1, 1.05, -2.2], k: tp ? ramp(t, 7.95, 8.1) * (1 - ramp(t, 8.35, 8.55)) : ramp(t, 7.55, 7.68) * (1 - ramp(t, 7.9, 8.0)) } }; }
    else if (t < 10.5) go = { expr: [[0, 'sly'], [9.7, 'smirk']], L: 'hip', R: 'hold', propR: t >= 9.4 ? 'hairbag' : null, lookBase: 0.3, reach: { to: [G.x + 0.45 * (G.flip ? -1 : 1), 0.12, G.z + 0.3], k: ramp(t, 8.95, 9.1) * (1 - ramp(t, 10.2, 10.45)) * (0.8 + 0.15 * Math.sin(t * 8)) } };
    else if (t < 11.2) go = { expr: [[0, 'smirk'], [B.decoy, 'beam']], L: [[0, 'hip'], [B.decoy, 'up']], R: [[0, 'hold'], [B.decoy, 'thumb']], lookBase: 0.4 };
    else if (t < B.place) go = { expr: 'grin', L: 'hold', R: 'hold', lookBase: 0.2 };
    else if (t < 14.78) go = { expr: [[0, 'smugsmile'], [14.0, 'smirk']], L: 'hip', R: 'hold', lookBase: 0.4, reach: { to: [6.1, 0.8, -2.2], k: ramp(t, 13.6, 13.8) * (1 - ramp(t, 14.3, 14.5)) * (0.85 + 0.1 * Math.sin(t * 10)) } };
    else if (t < 17.4) go = { expr: [[0, 'think'], [B.painted, 'smirk']], L: 'hip', R: 'point', lookBase: 0.5, reach: { to: [4.9, 0.9, -2.5], k: ramp(t, 16.1, 16.3) * (0.9 + 0.08 * Math.sin(t * 12)) } };
    else if (t < 18.0) go = { expr: 'grin', L: 'hip', R: 'hold', lookBase: 0.3, reach: { to: [Wd.grille.position.x + 0.4, 0.9, -2.5], k: 0.9 } };
    else if (t < 19.9) go = { expr: [[0, 'nervous'], [19.2, 'sly']], L: 'hip', R: 'mouth', lookBase: 0.7 };
    else if (t < B.motor) go = { expr: 'grin', L: 'hip', R: 'hold', lookBase: 0.2, reach: { to: [1.0, 0.7, -1.95], k: ramp(t, 20.0, 20.25) * 0.95 } };
    else if (t < 22.6) go = { expr: 'beam', L: 'up', R: 'hold', propR: 'vacmotor', lookBase: 0.2 };
    else if (t < B.putdown) go = { expr: [[0, 'shock'], [23.0, 'beam']], L: 'hip', R: 'hold', propR: 'vacmotor', lookBase: 0.4, reach: { to: [3.4, 0.85, -2.5], k: 0.93 + 0.05 * Math.sin(t * 30), prop: 'vacmotor' }, hop: Math.abs(Math.sin(t * 28)) * 0.012 };
    else if (t < B.island + 0.0 + 1e-6) go = { expr: 'smugsmile', L: 'hip', R: 'thumb', lookBase: 0.3 };
    else if (t < B.steal) go = { expr: [[0, 'nervous'], [26.6, 'bored']], L: 'hip', R: 'mouth', lookBase: -0.6 };
    else if (t < 29.2) { const i = Math.floor((t - B.steal) / 0.12) % 25; go = { expr: 'sly', L: 'up', R: 'hold', lookBase: -0.3, reach: { to: [clamp(15.1 + i * 0.145, 16.0, 18.8), 1.3, -2.4], k: 0.9 } }; }
    else if (t < 30.2) go = { expr: [[0, 'smirk'], [B.raftT, 'beam']], L: 'hip', R: 'point', lookBase: 0.4 };
    else if (t < 32.7) go = { expr: 'grin', L: 'hold', R: 'hold', lookBase: 0.5, reach: { to: [RF.x - 1.25, 0.4, -0.6], k: t < 32.0 ? 0.95 : 0 } };
    else go = { expr: [[0, 'grin'], [B.congrats, 'beam'], [B.solved, 'smugsmile']], L: 'hip', R: 'hold', propR: 'shovel', lookBase: -0.3, hop: 0 };
    L.push(A('gus', t, G.x, G.y, G.z, { ...go, ...gw, pose, flip: G.flip, ground: G.y }));
    // STEVE: waits in the next cell, plays the accordion to cover the noise, then puts it on the stool
    { const sp = pathAt(STEVE_WP, t), play = win(t, 21.9, B.putdown); L.push(A('steve', t, sp.x, 0, sp.z, { expr: [[0, 'bored'], [18.0, 'nervous'], [21.9, 'beam'], [B.putdown, 'smugsmile'], [35.5, 'sly']], L: play ? 'hold' : 'hip', R: play ? 'hold' : t >= B.putdown ? 'thumb' : 'hip', propR: play ? 'accordion' : null, flip: true, lookBase: 0.3, tilt: play ? 7 * Math.sin(t * 5) : 3, hop: play ? Math.abs(Math.sin(t * 5)) * 0.03 : 0 })); }
    // GUARDS
    { const gm = (id, wp, o) => { const p = pathAt(wp, t); L.push(A(id, t, p.x, 0, p.z, { flip: p.mv < 0 ? true : p.mv > 0 ? false : o.flip, walk: p.mv ? t * 1.5 : null, ...o.o })); };
      const beam1 = win(t, 4.7, 7.2) || win(t, 12.4, 14.4) || win(t, 36.0, 38.3);
      gm('g1', G1_WP, { flip: win(t, 12.4, 14.4) ? true : false, o: { expr: [[0, 'stern'], [18.9, 'bored'], [24.7, 'stern'], [36.0, 'smirk']], R: beam1 ? 'point' : 'hold', propR: 'flashlight', L: win(t, 4.4, 9.0) ? 'hold' : 'hip', propL: win(t, 4.4, 9.0) ? 'notepad' : null, lookBase: -0.3, tilt: win(t, 18.9, 24.7) ? -9 : 3 } });
      const beam2 = win(t, 31.9, 38.3);
      gm('g2', G2_WP, { flip: false, o: { expr: [[0, 'stern'], [36.4, 'smirk']], R: beam2 ? 'point' : 'hold', propR: 'flashlight', L: 'hip', lookBase: 0.3 } });
      gm('g3', G3_WP, { flip: true, o: { expr: [[0, 'bored'], [B.add, 'stern']], R: t >= B.add ? 'point' : 'hold', propR: t >= B.add ? 'flashlight' : null, L: 'hip', lookBase: 0.8 } }); }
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
    const lt = { ...LIGHT.dio }; { const fk = ramp(t, 39.4, 44); lt.fogNear = lerp(45, 30, fk); lt.fogFar = lerp(170, 120, fk); }
    return { t, cam: Cm, light: lt, dof: dofAt(Cm), actors: actors(t), whip: Cm.whip, flash: 0, ca: caAt(t) };
  };
  const SHOTS = [{ t: 0, n: 'Spoon', set: 'dio' }, { t: 25.38, n: 'Pier', set: 'dio' }, { t: 39.42, n: 'Bay', set: 'dio' }];
  return { FPS, END, TOTAL, frame, drawCaption, K, SHOTS, CAPS, checkAt, actors, camAt, state };
})();
