window.STORY = (() => {
  const FPS = 30, END = 45.5, TOTAL = Math.round(END * FPS);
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
  const B = { stand: 0.3, candy: 1.88, pocket: 2.46, melted: 3.4, mess: 3.68, but: 4.56, suspect: 4.86, radar: 5.38, hold: 6.56, popcorn: 6.74, tube: 7.92, pop: 8.66, first: 9.86, test: 10.58, egg: 11.86, explodes: 12.1, face: 13.2, build: 14.04, box: 14.52, waves: 15.24, oven: 17.04, overheats: 18.1, plumb: 19.2, pipe: 19.86, cool: 20.2, radarange: 21.4, six: 22.42, tall: 22.72, pounds: 24.1, afford: 26.42, ships: 25.44, rest: 25.86, shrink: 27.32, counter: 28.38, y1967: 29.24, afraid: 30.86, invisible: 31.38, flip: 32.7, design: 33.04, notthere: 34.48, lunch: 35.2, there: 35.96, keep: 36.26, waves2: 36.52, add: 37.5, turn: 37.78, bulb: 38.52, bag: 39.46, beeps: 40.28, wrong: 40.76, congrats: 41.74, built: 42.86, bar: 44.52 };

  // ---------- cast ----------
  const C = {
    gus: { head: 'box', skin: '#f2c7a0', stubble: 'rgba(60,40,30,.42)', hat: 'flattop', hair: '#1e1714', outfit: 'overalls', top: '#e0574a', armCol: '#e0574a', legCol: '#3d5a80', handCol: '#f2c7a0', shoes: '#3b2a20', goldTooth: true, limbW: 18, bodyW: 88, bodyH: 215, legL: 200 },
    
    steve: { outfit: 'tee', top: '#e07a5f', pants: '#3b3f52', hairStyle: 'curly', hair: '#c9893a' },
    sci: { outfit: 'lab', hairStyle: 'curly', hair: '#6a4a32', glasses: 'round', moustache: '#4a3322' },
    captain: { outfit: 'suit', top: '#1f3a6e', tie: '#f4d35e', hat: 'cap', hatCol: '#f6f1e6', beard: '#8a8f98' },
    cook: { outfit: 'apron', top: '#ffffff', hat: 'beanie', hatCol: '#ffffff', moustache: '#2a1d17' },
    mom: { outfit: 'dress', top: '#3fa39a', hairStyle: 'bun', hair: '#5a3b2a' }, dad: { outfit: 'suit', top: '#6b3c8f', tie: '#f4d35e', hat: 'fedora', hatCol: '#5a3b2a' }, kid: { kid: true, outfit: 'tee', top: '#f4d35e', pants: '#3b3f52', hairStyle: 'spiky', hair: '#8a5a32' },
  };
  const SEED = { gus: 0.4, steve: 3.6, sci: 1.3, captain: 2.4, cook: 3.3, mom: 0.7, dad: 1.9, kid: 2.8 };
  const blinkAt = (t, s) => ((t + s * 1.9) % 3.3) < 0.11;
  const lookAt = (t, s, base = 0) => q(clamp(base + 0.45 * Math.sin(t * 0.8 + s) + 0.25 * Math.sin(t * 2.3 + s * 3), -1, 1), 0.1);
  const pick = (t, sched) => { let v = sched[0][1]; for (const [a, x] of sched) if (t >= a) v = x; return v; };
  const arm = (t, sched) => { let prev = sched[0][1], cur = sched[0][1], ta = -9; for (const [a, p] of sched) if (t >= a) { prev = cur; cur = p; ta = a; } const x = clamp((t - ta) / 0.3), u = q(back(x), 0.02); return x >= 1 || prev === cur ? cur : { a: prev, b: cur, t: u }; };
  let CAMP = [0, 0, 10];
  const S = 1.2;   // character scale: a 1.7 m person in a lab with 0.95 m benches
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
  const LIGHT = { dio: { sky: '#cfe0f0', ground: '#c9b58e', hemi: 1.2, sun: '#fff1d6', sunI: 1.5, az: -25, el: 62, fog: '#cfe6ff', bg: '#9fd0ff', fogNear: 45, fogFar: 170, sat: 1.1, fillI: 2.4, fillCol: '#ffe8c0', shadowExt: 14, expo: 1.6 } };

  // ---------- camera keys: { t, pos, look, fov, drift, dlook, roll } -- big re-aims become 0.14 s whips automatically ----------
  const K = [
    { t: 0.0, pos: [0.35, 1.3, 4.8], look: [0.45, 1.05, -0.4], fov: 48, drift: [0.3, 0.1, -0.6], roll: -1.5 },                                   // you stand by the tube, the candy bar melting
    { t: 2.9, whipIn: false, ein: 0.7, pos: [0.1, 1.3, 4.7], look: [0.2, 1.05, -0.3], fov: 48, drift: [0.1, 0.05, -0.3] },                        // a melted mess
    { t: 4.5, whipIn: false, reveal: true, ein: 0.8, pos: [1.1, 1.3, 3.9], look: [1.2, 1.05, -1.5], fov: 50, drift: [0.4, 0.0, -0.4], roll: 1.5 },            // you suspect the radar
    { t: 6.1, whipIn: false, reveal: true, ein: 0.8, pos: [2.3, 1.3, 3.8], look: [2.4, 1.05, -1.2], fov: 48, drift: [0.2, 0.1, -0.3] },                        // popcorn next to the tube
    { t: 8.4, whipIn: false, ein: 0.7, pos: [2.3, 1.3, 4.2], look: [2.4, 1.05, -1], fov: 50, drift: [-0.2, 0.2, 0.4] },                        // they pop
    { t: 9.3, whipIn: false, ein: 0.8, pos: [1.9, 1.3, 4.2], look: [2, 1.05, -0.8], fov: 48, drift: [0.1, 0.05, -0.3], roll: -1.5 },           // your first microwave test
    { t: 11.2, whipIn: false, reveal: true, ein: 0.9, pos: [2.4, 1.3, 5], look: [2.5, 1.05, -1], fov: 48, drift: [0.3, 0.05, -0.4] },                      // an egg explodes
    { t: 13.6, whipIn: false, reveal: true, ein: 0.9, pos: [6.9, 1.3, 4.5], look: [6.95, 1.05, -1.5], fov: 50, drift: [0.8, 0.1, -0.5] },                       // you build a metal box
    { t: 16.1, whipIn: false, reveal: true, ein: 0.7, pos: [6.95, 1.3, 5.6], look: [7.0, 1.05, -1.2], fov: 48, drift: [0.0, 0.05, 0.2], roll: 1.5 },           // your first oven
    { t: 17.6, whipIn: false, ein: 0.9, pos: [3.4, 1.3, 5.3], look: [3.45, 1.05, -1.5], fov: 50, drift: [0.3, 0.2, -0.4] },                       // the tube overheats
    { t: 18.9, whipIn: false, ein: 0.7, pos: [3.8, 1.3, 4.5], look: [3.9, 1.05, -2], fov: 50, drift: [7.6, 0.1, 0], dlook: [7.6, 0, 0] },     // plumb a water pipe: follow it along the wall
    { t: 20.75, whipIn: false, reveal: true, ein: 0.8, pos: [12.4, 1.3, 4.4], look: [12.45, 1.05, -1.6], fov: 50, drift: [0.2, 0.1, -0.4] },                    // your Radarange
    { t: 22.35, whipIn: false, reveal: true, ein: 0.8, pos: [12.2, 1.3, 5], look: [12.25, 1.05, -0.8], fov: 50, drift: [0.5, 0.1, -0.3], roll: -1.5 },        // six feet tall
    { t: 25.0, whipIn: true, pos: [20.7, 1.3, 4.8], look: [20.8, 1.05, -1], fov: 50, drift: [0.4, 0.05, -0.4] },                               // only ships ... (hard cut on the onset)
    { t: 25.84, whipIn: false, reveal: true, ein: 0.7, pos: [24.2, 1.3, 4.6], look: [24.3, 1.05, -1.2], fov: 50, drift: [0.3, 0.05, -0.3] },                    // ... and restaurants
    { t: 26.85, whipIn: false, reveal: true, ein: 0.9, pos: [29.4, 1.3, 4], look: [29.5, 1.05, -1.6], fov: 50, drift: [0.5, 0.05, -0.4] },                   // shrink the tube
    { t: 28.0, whipIn: false, ein: 0.7, pos: [30.9, 1.3, 4.2], look: [31, 1.05, -1.8], fov: 50, drift: [0.2, 0.05, -0.3] },                    // a countertop version
    { t: 30.3, whipIn: false, reveal: true, ein: 0.8, pos: [31.4, 1.3, 7], look: [31.5, 1.05, -1], fov: 50, drift: [0, 0.05, -0.5], roll: 1.5 },           // people are afraid of invisible waves
    { t: 32.25, whipIn: false, ein: 0.9, noGus: true, pos: [31.6, 1.7, 2.4], look: [31.5, 1.5, -1.9], fov: 50, drift: [0.05, 0.05, -0.3] },     // you flip the design (the door opens)
    { t: 33.7, whipIn: false, ein: 0.7, noGus: true, pos: [31.4, 1.6, 1.8], look: [31.4, 1.5, -1.9], fov: 48, drift: [0, 0.03, -0.2], roll: -1.5 }, // that metal box is not there to hold your lunch
    { t: 35.7, whipIn: false, ein: 0.7, noGus: true, pos: [31.6, 1.6, 2.7], look: [31.6, 1.45, -1.9], fov: 50, drift: [0.05, 0.03, -0.4] },     // it's there to keep the waves in
    { t: 37.45, whipIn: false, reveal: true, ein: 0.8, pos: [32, 1.3, 3.4], look: [32.1, 1.05, -1.8], fov: 50, drift: [-0.2, 0.05, -0.4], roll: 1.5 },       // a turntable, a glowing bulb
    { t: 39.4, whipIn: false, ein: 0.7, pos: [31.9, 1.3, 3.5], look: [32, 1.05, -1.9], fov: 48, drift: [0, 0.05, -0.4], roll: -1.5 },          // a popcorn bag that beeps at the wrong time
    { t: 41.7, whipIn: true, pos: [28.4, 2.8, 11.0], look: [30.2, 1.8, -1.5], fov: 50, drift: [0.8, 0.2, -0.8] },                              // Congratulations (hard cut on the onset)
    { t: 42.9, whipIn: false, ein: 0.9, pos: [30.6, 3.2, 14.5], look: [30.6, 1.8, -1.5], fov: 50, drift: [0.4, 0.2, 0.8] }, // the whole room, back along it
  ];
  K.forEach((k, i) => { k.set = 'dio'; k.t1 = i + 1 < K.length ? K[i + 1].t : END + 0.5; });
  const SHAKES = [[B.pop, 0.03], [B.explodes + 0.5, 0.05], [B.box, 0.03], [B.overheats, 0.03], [B.radarange, 0.05], [B.ships, 0.02], [B.counter, 0.03], [B.flip, 0.03], [B.keep, 0.03], [B.beeps, 0.04], [B.congrats, 0.04]];
  const IMPACTS = [B.explodes + 0.5, B.radarange, B.congrats];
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
  const burst = (bits, t, t0, c, n0, o = {}) => bits.forEach((m, i) => { const r = PAINT.rng(i + n0), u = t - t0, life = o.life || 0.7; if (u < 0 || u > life) { m.position.y = -50; return; } const a = r() * Math.PI * 2, sp = (0.7 + r() * 1.5) * (o.spread || 1); m.position.set(c[0] + Math.cos(a) * sp * u, c[1] + Math.abs(Math.sin(a)) * sp * u * (o.up || 1.4) - (o.g ?? 2.4) * u * u, c[2] + (r() - 0.5) * (o.zs || 0.4) + 0.2); m.scale.setScalar(Math.max(0.01, (o.sc || 1.3) * (1 - u / life))); m.rotation.set(u * 9 + i, u * 5, 0); });
  const popG = (o, t, a, until = 1e9) => { o.visible = t >= a && t < until; if (o.visible) o.scale.setScalar(Math.max(0.001, pop(t, a, 0.3))); };
  const ZB = Wd.ZB, TB = [1.2, 1.0, -1.95];
  const state = (t) => {
    // the radar tube: glow, waves while it runs, red-hot while overheating
    const hot = ramp(t, B.overheats - 0.2, B.cool) * (1 - ramp(t, 21.0, 22.0)); Wd.tubeGlow.emissiveIntensity = 0.5 + 0.4 * Math.sin(t * 8) * (t > B.but) + 2.0 * hot; Wd.tubeGlow.color.set(hot > 0 ? '#ff6a40' : '#ffb060');
    Wd.waves.forEach((r, i) => { const on = win(t, B.suspect - 0.1, 10.6) || win(t, 12.0, 14.0); const u = ((t * 0.9 + i / 6) % 1); if (!on) { r.position.y = -50; return; } r.position.set(TB[0], TB[1] + 0.5, TB[2]); r.rotation.y = Math.PI / 2; r.scale.set(0.25 + u * 2.4, 0.25 + u * 2.4, 0.25 + u * 2.4); r.material.opacity = 0.7 * (1 - u); });
    // frame 0: chocolate melts and drips from the candy bar in your hand; the puddle grows
    Wd.drips.forEach((m, i) => { const r = PAINT.rng(i + 2), u = ((t + 0.4) * 1.6 + r()) % 1; if (t > 4.4) { m.position.y = -50; return; } m.position.set(0.25 + (r() - 0.5) * 0.12, 1.1 - u * 1.0, -0.3 + (r() - 0.5) * 0.1); m.scale.set(1, 1 + u * 1.4, 1); });
    { const k = ramp(t, 0.0, B.mess); Wd.puddle.scale.set(0.2 + k * 1.0, 0.03, 0.2 + k * 0.7); Wd.puddle.position.set(0.25, 0.01, -0.25); Wd.puddle.visible = t < 12; }
    // popcorn: kernels vibrate, then pop into puffs that fly and settle
    Wd.kern.forEach((m, i) => { const a = B.pop - 0.1 + (i % 13) * 0.06 + (i > 12 ? 0.04 : 0); m.visible = t < a; m.position.y = 1.07 + (t > B.tube && t < a ? 0.012 * Math.sin(t * 60 + i) : 0); });
    Wd.puff.forEach((g, i) => { const r = PAINT.rng(i + 11), a = B.pop - 0.1 + (i % 13) * 0.06 + (i > 12 ? 0.04 : 0), u = t - a; if (u < 0) { g.position.y = -50; return; } const ang = r() * 6.28, sp = 0.8 + r() * 1.8, x0 = 2.45 + r() * 0.5, z0 = -1.8; let y = 1.1 + 2.6 * u - 4.9 * u * u, x = x0 + Math.cos(ang) * sp * Math.min(u, 0.9) * 0.9, z = z0 + Math.abs(Math.sin(ang)) * sp * Math.min(u, 0.9) * 1.2; const rest = 0.05 + (i % 3) * 0.01; if (y < rest) y = rest; g.position.set(x, y, z); g.scale.setScalar(Math.max(0.01, pop(t, a, 0.15) * 1.8)); g.rotation.set(u * 8, u * 5, i); });
    // the egg: shakes harder, then bursts on the coworker
    { const e = Wd.egg; const k = ramp(t, B.egg, B.explodes + 0.5); e.visible = t < B.explodes + 0.5; e.position.x = 2.0 + (t >= B.egg ? 0.02 * Math.sin(t * 70) * k : 0); e.rotation.z = 0.25 * Math.sin(t * 55) * k * k; Wd.eggBody.scale.set(1 + 0.2 * k, 1.3 + 0.35 * k, 1 + 0.2 * k); }
    burst(Wd.yolk, t, B.explodes + 0.5, [2.1, 1.3, -1.4], 70, { spread: 2.6, up: 1.0, g: 3, life: 1.0, sc: 1.4, zs: 1.0 });
    Wd.splat.visible = t >= B.explodes + 0.7 && t < 15.0; if (Wd.splat.visible) { Wd.splat.position.set(2.85, 1.58, -0.12); Wd.splat.scale.setScalar(Math.max(0.01, pop(t, B.explodes + 0.7, 0.2))); }
    // the metal box (pops on "box"), its cable, glowing window; microwaves bounce inside and cook nothing yet
    popG(Wd.oven1, t, B.build + 0.3); Wd.oven1.position.y = 1.0 + (1 - eout(ramp(t, B.build + 0.3, B.box))) * 0.6; Wd.cable.visible = t >= B.box + 0.4;
    Wd.box1Glow.opacity = 0.7 * ramp(t, B.waves - 0.1, B.waves + 0.3) * (t < 17.5 ? 1 : 0.4);
    Wd.rays1.forEach((m, i) => { if (!win(t, B.waves, 17.5)) { m.position.y = -50; return; } const r = PAINT.rng(i + 5), px = 7.4 + (tri((t + i * 0.31) * (1.4 + r())) - 0.5) * 0.7, py = 1.45 + (tri((t + i * 0.17) * (1.1 + r() * 1.2)) - 0.5) * 0.4; const vx = Math.cos((t + i) * 3), vy = Math.sin((t + i) * 2.3); m.position.set(px, py, -1.37); m.scale.set(0.22, 1, 1); m.rotation.z = Math.atan2(vy, vx); });
    // overheating: steam from the tube; the water pipe grows along the wall to the Radarange; water flows
    const steamOn = win(t, B.overheats - 0.1, 21.2); Wd.steam.forEach((m, i) => { const r = PAINT.rng(i + 20), u = ((t * 0.9 + r()) % 1); if (!steamOn || i > 12) { m.position.y = -50; return; } m.position.set(TB[0] + (r() - 0.5) * 0.6 + u * 0.3, 1.6 + u * 1.2, TB[2] + 0.2); const k = (0.3 + u * 1.3) * (t > B.pipe ? 1 - ramp(t, B.pipe, 21.2) : 1); m.scale.set(k, k, 1); m.material.opacity = 0.5 * (1 - u) * k; });
    { const k = ease(ramp(t, B.plumb, 21.0)); const L = Math.max(0.001, 12.0 * k); Wd.pipeH.visible = k > 0.001; Wd.pipeH.scale.y = L; Wd.pipeH.position.x = L / 2; Wd.pipe.visible = t >= B.plumb - 0.1; Wd.hose.visible = t >= B.radarange - 0.3; }
    Wd.water.forEach((m, i) => { const u = ((t - B.pipe) * 0.5 + i / 18) % 1; if (!win(t, B.pipe, 27)) { m.position.y = -50; return; } m.position.set(1.2 + u * 12.0, 2.05, ZB + 0.32); });
    // the Radarange pops up out of the floor; the glass lights; a height pole shows it is six feet
    { const rr = Wd.rr; rr.visible = t >= B.radarange - 0.3; const u = ramp(t, B.radarange - 0.3, B.radarange + 0.4), sc = Math.max(0.01, pop(t, B.radarange - 0.3, 0.5)); rr.scale.set(sc, sc, sc); rr.userData.glow && (rr.userData.glow.opacity = t > B.radarange ? 0.5 + 0.2 * Math.sin(t * 9) : 0, rr.userData.glow.emissiveIntensity = 0.8); }
    Wd.pole.visible = t >= B.six - 0.2 && t < 25.0; if (Wd.pole.visible) Wd.pole.scale.y = Math.max(0.01, eout(ramp(t, B.six - 0.2, B.six + 0.3)));
    // ship deck and diner (each with its own small Radarange)
    popG(Wd.ship, t, B.ships - 0.1); popG(Wd.rrShip, t, B.ships + 0.15); popG(Wd.diner, t, B.rest - 0.1); popG(Wd.rrDiner, t, B.rest + 0.15);
    // 1967: the big tube shrinks into a tiny one, then the countertop microwave pops onto the counter with the plate and lunch
    { const sh = Wd.shrunk; sh.visible = t >= B.shrink - 0.3 && t < B.counter + 0.5; sh.scale.setScalar(t < B.counter - 0.4 ? lerp(4.0, 0.7, ease(ramp(t, B.shrink - 0.2, B.counter - 0.3))) : 0.7); sh.position.y = 1.0 + (t < B.counter - 0.4 ? 0.5 * Math.sin(ramp(t, B.shrink, B.counter - 0.3) * Math.PI) : 0); }
    popG(Wd.mw, t, B.counter - 0.1); Wd.plate.visible = t >= B.counter + 0.2; Wd.lunch.visible = t >= B.counter + 0.2 && t < B.bag + 0.2;
    // you flip the design: the door swings open to show the interior (lit), waves bounce between the metal walls and stay in
    Wd.mwDoor.rotation.y = -1.75 * ease(ramp(t, B.flip - 0.2, B.flip + 0.5)) * (t < 37.5 ? 1 : 1 - ease(ramp(t, 41.0, 41.5)));
    Wd.mwLight.opacity = 0.9 * ramp(t, B.flip, B.flip + 0.6) * (t < 41.3 ? 1 : 0); Wd.bulb.intensity = (t >= B.flip ? 1.6 : 0) + 3.0 * ramp(t, B.bulb, B.bulb + 0.3);
    Wd.rays.forEach((m, i) => { const on = win(t, B.flip + 0.3, 41.3); if (!on) { m.position.y = -50; return; } const r = PAINT.rng(i + 90), W0 = 0.62, H0 = 0.34; const fx = (t + i * 0.37) * (0.9 + r() * 0.9), fy = (t + i * 0.21) * (0.7 + r() * 0.8); const x = 31.6 + (tri(fx) - 0.5) * 2 * (W0 + 0.12), y = 1.52 + (tri(fy) - 0.5) * 2 * H0; const vx = (Math.floor(fx * 2) % 2 ? -1 : 1), vy = (Math.floor(fy * 2) % 2 ? -1 : 1) * 0.7; m.position.set(x, y, -1.95 + (r() - 0.5) * 0.7); m.scale.set(0.2, 1, 1); m.rotation.z = Math.atan2(vy, vx);
      m.material.color.set(t > B.keep ? '#ff7a30' : '#ff9a4a'); });
    Wd.sparkS.forEach((m, i) => { if (!win(t, B.keep, 41.3)) { m.position.y = -50; return; } const r = PAINT.rng(i + 120), ph = ((t * 1.3 + r()) % 1); const wallx = i % 2 ? 32.4 : 30.8; m.position.set(wallx + (i % 2 ? -0.02 : 0.02), 1.15 + r() * 0.75, -1.9 + (r() - 0.5) * 0.6); m.scale.setScalar(ph < 0.3 ? 1.6 * (1 - ph / 0.3) + 0.2 : 0.01); });
    // turntable, popcorn bag, beep
    Wd.plate.rotation.y = win(t, B.turn, 41.3) ? (t - B.turn) * 2.6 : 0; popG(Wd.bag, t, B.bag - 0.1, 41.4); if (Wd.bag.visible) { const k = ramp(t, B.bag, 41.0); Wd.bag.scale.set(0.6 + 1.5 * k, 0.5 + 1.8 * k, 0.6 + 1.2 * k); Wd.bag.position.y = 1.08 + 0.2 * k + (t > B.beeps ? 0.015 * Math.sin(t * 45) : 0); }
    burst(Wd.puff.slice(0, 18), t, 41.3, [31.4, 1.3, -1.9], 140, { spread: 1.6, up: 1.6, life: 1.4, sc: 1.8 });
    Wd.confetti.forEach((m, i) => { const r = PAINT.rng(i + 300), u = t - B.congrats; if (u < 0 || u > 3.6) { m.position.y = -50; return; } m.position.set(24 + r() * 10 + Math.sin(u * 3 + i) * 0.3, 4.2 + r() * 1.0 - u * 1.8, -1 + r() * 2.5); m.rotation.set(u * 7 + i, u * 5, u * 3); m.scale.setScalar(2.4); });
    Wd.sweat.forEach((m, i) => { const r = PAINT.rng(i + 77), u = ((t * 2 + r()) % 1); if (!win(t, B.afraid - 0.3, B.flip)) { m.position.y = -50; return; } const cx = [30.2, 30.95, 32.6][i % 3]; m.position.set(cx + 0.28, 2.1 - u * 0.4, 0.4); m.scale.setScalar(1 - u * 0.5); });
  };
  const tri = (x) => { x = x - Math.floor(x); return x < 0.5 ? x * 2 : 2 - x * 2; };
  // ---------- actors ----------
  const actors = (t) => {
    const L = [];
    // GUS
    if (t < 4.5) L.push(A('gus', t, -0.15, 0, -0.1, { expr: [[0, 'grin'], [B.candy, 'nervous'], [B.melted, 'shock']], R: 'holdUp', propR: t < B.melted ? 'candybar' : null, L: 'hip', lookBase: 0.5, tilt: 4 }));
    else if (t < 11.2) L.push(A('gus', t, t < 6.0 ? 1.0 : 1.95, 0, -0.35, { expr: [[0, 'think'], [B.hold, 'smirk'], [B.pop, 'shock'], [B.first, 'grin'], [B.test, 'beam']], R: [[0, 'chin'], [B.hold, 'point'], [B.pop, 'up'], [B.first, 'thumb']], L: [[0, 'hip'], [B.pop, 'up'], [B.first, 'hip']], lookBase: 0.6 }));
    else if (t < 13.6) L.push(A('gus', t, 1.75, 0, -0.35, { expr: [[0, 'smirk'], [B.explodes, 'shock'], [13.0, 'angry']], R: [[0, 'point'], [B.explodes, 'up']], L: 'hip', lookBase: 0.8 }));
    else if (t < 17.6) L.push(A('gus', t, 6.3, 0, -0.2, { expr: [[0, 'smirk'], [B.box, 'grin'], [B.oven, 'smugsmile']], R: [[0, 'hold'], [B.box, 'point'], [B.oven, 'thumb']], propR: t < B.box ? 'wrench' : null, L: 'hip', lookBase: 0.6 }));
    else if (t < 20.75) L.push(A('gus', t, t < 19.0 ? 3.6 : lerp(3.6, 11.4, ease(ramp(t, 19.0, 20.6))), 0, -0.25, { expr: [[0, 'nervous'], [B.plumb, 'think'], [B.pipe, 'smirk']], R: [[0, 'mouth'], [B.plumb, 'point']], L: [[0, 'up'], [B.plumb, 'hip']], lookBase: 0.5, walk: t > 19.0 ? t * 1.5 : null, hop: 0 }));
    else if (t < 25.0) L.push(A('gus', t, 12.0, 0, 0.35, { expr: [[0, 'beam'], [B.six, 'smugsmile'], [B.pounds, 'nervous']], R: [[0, 'thumb'], [B.six, 'point'], [B.pounds, 'mouth']], L: 'hip', lookBase: 0.5 }));
    else if (t < 25.84) L.push(A('gus', t, 21.2, 0, 0.3, { expr: 'smirk', R: 'holdUp', propR: 'briefcase', L: 'hip', lookBase: -0.5, flip: true }));
    else if (t < 26.9) L.push(A('gus', t, 24.8, 0, 0.5, { expr: 'smirk', R: 'holdUp', propR: 'briefcase', L: 'hip', lookBase: -0.5, flip: true }));
    else if (t < 30.3) L.push(A('gus', t, lerp(28.6, 30.3, ease(ramp(t, 26.9, 29.2))), 0, -0.3, { expr: [[0, 'smirk'], [B.counter, 'grin']], R: [[0, 'up'], [B.counter, 'thumb']], L: 'hip', lookBase: 0.6, walk: t < 28.6 ? t * 1.4 : null }));
    else if (t < 32.25) L.push(A('gus', t, 31.65, 0, 0.3, { expr: 'nervous', R: 'mouth', L: 'hip', lookBase: -0.2 }));
    else if (t < 37.45) L.push(A('gus', t, 33.6, 0, -0.3, { expr: [[0, 'sly'], [B.keep, 'beam']], R: [[0, 'chin'], [B.keep, 'thumb']], L: 'hip', lookBase: -0.7, flip: true }));
    else if (t < 41.74) L.push(A('gus', t, 32.3, 0, -0.35, { expr: [[0, 'grin'], [B.beeps, 'shock'], [B.wrong, 'bored']], R: [[0, 'hold'], [B.beeps, 'up']], propR: t < B.beeps ? 'sandwich' : null, L: 'hip', lookBase: -0.6, flip: true }));
    else L.push(A('gus', t, 30.2, 0, 0.1, { expr: [[0, 'beam'], [B.bar, 'smugsmile']], R: 'up', L: 'up', lookBase: 0.3, hop: win(t, B.congrats, B.congrats + 0.6) ? Math.abs(Math.sin(t * 9)) * 0.06 : 0 }));
    // THE COWORKER (egg) and the lab coat who watches
    if (win(t, 11.2, 14.0)) L.push(A('sci', t, 3.0, 0, -0.35, { pop: t < 11.6 ? 11.2 : null, expr: [[0, 'think'], [B.explodes + 0.4, 'shock'], [B.face, 'angry']], R: 'chin', L: 'hip', flip: true, lookBase: -0.4, tilt: t < B.explodes + 0.5 ? -8 : 4 }));
    // CAPTAIN and COOK
    if (win(t, 24.95, 25.84)) L.push(A('captain', t, 20.0, 0, -0.2, { pop: B.ships - 0.1, expr: [[0, 'stern'], [B.afford, 'smirk']], R: 'holdUp', L: 'hip', lookBase: 0.5 }));
    if (win(t, 25.84, 26.9)) L.push(A('cook', t, 23.6, 0, -1.9, { pop: B.rest - 0.1, expr: 'grin', R: 'holdUp', propR: 'coffee', L: 'hip', lookBase: 0.6, flip: true }));
    // AFRAID: a family around the kitchen
    if (win(t, 30.3, 32.25)) [['mom', 30.2], ['dad', 30.95], ['kid', 32.6]].forEach(([id, x], i) => L.push(A(id, t, x, 0, 0.35, { pop: i ? B.afraid - 0.4 + i * 0.1 : null, expr: [[0, 'nervous'], [B.invisible, 'shock']], R: 'up', L: 'up', flip: i === 2, lookBase: i === 2 ? -0.7 : 0.7, hop: Math.abs(Math.sin(t * 9 + i * 2)) * 0.05, s: id === 'kid' ? 1.15 : null })));
    // FINALE: the room gathers
    if (t >= 41.74) [['sci', 27.9, 0.2], ['captain', 28.9, 0.35], ['cook', 31.4, 0.35], ['mom', 32.4, 0.15], ['dad', 33.1, 0.3], ['kid', 33.7, 0.1]].forEach(([id, x, z], i) => L.push(A(id, t, x, 0, z, { pop: B.congrats - 0.2 + i * 0.1, expr: i % 2 ? 'laugh' : 'beam', R: 'up', L: 'up', hop: Math.abs(Math.sin(t * 8 + i)) * 0.06, flip: x > 31, lookBase: 0.2 })));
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
  const SHOTS = [{ t: 0, n: 'Candy bar' }, { t: 4.5, n: 'Radar' }, { t: 6.1, n: 'Popcorn' }, { t: 11.2, n: 'Egg' }, { t: 13.6, n: 'Metal box' }, { t: 17.6, n: 'Overheat and pipe' }, { t: 20.75, n: 'Radarange' }, { t: 25.0, n: 'Ships and restaurants' }, { t: 26.85, n: '1967' }, { t: 30.3, n: 'Afraid' }, { t: 32.25, n: 'The twist' }, { t: 37.45, n: 'Dressing' }, { t: 41.7, n: 'Congratulations' }].map((x) => ({ ...x, set: 'dio' }));
  return { FPS, END, TOTAL, frame, drawCaption, K, SHOTS, CAPS, checkAt, actors, camAt, state };
})();
