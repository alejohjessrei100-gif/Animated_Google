window.STORY = (() => {
  const FPS = 30, END = 44.4, TOTAL = Math.round(END * FPS);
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
  const B = { bolt: 0.3, pieces: 1.46, fair: 3.08, tower: 4.0, artists: 5.12, letter: 6.12, useless: 6.84, black: 7.16, ladder: 7.52, prove: 8.58, wind: 9.68, lattice: 10.88, permit: 12.2, down: 13.26, y20: 13.66,
    bolt2: 14.92, radio: 15.22, antenna: 15.48, top: 16.1, broadcast: 17.2, rust: 18.58, eating: 19.04, painters: 21.04, repaint: 21.56, y7: 22.32, millions: 23.42, visitors: 24.04, climb: 24.64, install: 25.96, elevators: 26.22, charge: 26.96, floor: 27.44,
    city: 28.28, tear: 28.98, down2: 29.26, flip: 30.04, plan: 30.68, antenna2: 31.56, not: 32.1, talk: 32.62, world: 33.0, save: 34.24, tower2: 34.52, sunset: 35.74, pigeon: 36.44, top2: 37.72, critic: 38.42, asking: 39.02, coming: 39.72, congrats: 40.64, built: 41.98, temporary: 43.72 };

  // ---------- cast ----------
  const C = {
    gus: { head: 'box', skin: '#f2c7a0', stubble: 'rgba(60,40,30,.42)', hat: 'flattop', hair: '#1e1714', outfit: 'overalls', top: '#e0574a', armCol: '#e0574a', legCol: '#3d5a80', handCol: '#f2c7a0', shoes: '#3b2a20', goldTooth: true, limbW: 18, bodyW: 88, bodyH: 215, legL: 200 },
    
    steve: { outfit: 'tee', top: '#e07a5f', pants: '#3b3f52', hairStyle: 'curly', hair: '#c9893a' },
    critic: { outfit: 'school', top: '#2b1f3d', tie: '#c62f36', hat: 'beret', hatCol: '#2b1f3d', moustache: '#2a1d17', goatee: '#2a1d17' },
    art2: { outfit: 'school', top: '#5a3b5a', tie: '#f4d35e', hat: 'beret', hatCol: '#c62f36' }, art3: { outfit: 'school', top: '#3d5a80', tie: '#ffffff', hat: 'beret', hatCol: '#2f6b4f', glasses: 'round' },
    official: { outfit: 'suit', top: '#3b3f52', tie: '#2a5fae', shirt: '#f6f3ee', hat: 'bowler', hatCol: '#2a2428', moustache: '#9a958c' },
    painter: { outfit: 'overalls', top: '#f6f1e6', hat: 'cap', hatCol: '#f6f1e6' },
    v1: { outfit: 'dress', top: '#c0306a', hairStyle: 'bun', hair: '#5a3b2a' }, v2: { outfit: 'suit', top: '#2a5fae', tie: '#f4d35e', hat: 'tophat' }, v3: { kid: true, outfit: 'tee', top: '#f4d35e', pants: '#3b3f52', hairStyle: 'spiky', hair: '#8a5a32' },
  };
  const SEED = { gus: 0.4, steve: 3.6, critic: 1.2, art2: 2.2, art3: 2.9, official: 4.4, painter: 5.1, v1: 0.9, v2: 1.7, v3: 3.1 };
  const blinkAt = (t, s) => ((t + s * 1.9) % 3.3) < 0.11;
  const lookAt = (t, s, base = 0) => q(clamp(base + 0.45 * Math.sin(t * 0.8 + s) + 0.25 * Math.sin(t * 2.3 + s * 3), -1, 1), 0.1);
  const pick = (t, sched) => { let v = sched[0][1]; for (const [a, x] of sched) if (t >= a) v = x; return v; };
  const arm = (t, sched) => { let prev = sched[0][1], cur = sched[0][1], ta = -9; for (const [a, p] of sched) if (t >= a) { prev = cur; cur = p; ta = a; } const x = clamp((t - ta) / 0.3), u = q(back(x), 0.02); return x >= 1 || prev === cur ? cur : { a: prev, b: cur, t: u }; };
  let CAMP = [0, 0, 10];
  const S = 0.62;   // character scale for this stage (floors are 1.25 m)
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
  const LIGHT = { dio: { sky: '#b4d8f4', ground: '#8a9458', hemi: 1.3, sun: '#fff4dc', sunI: 2.25, az: -35, el: 58, fog: '#cfe6ff', bg: '#9fd0ff', fogNear: 45, fogFar: 170, sat: 1.1, fillI: 1.35, fillCol: '#fff0dc', shadowExt: 16, expo: 1.55 } };

  // ---------- camera keys: { t, pos, look, fov, drift, dlook, roll } -- big re-aims become 0.14 s whips automatically ----------
  const TZ = Wd.TZ, HT = Wd.HT, TOPY = HT + 0.76;
  const K = [
    { t: 0.0, pos: [-1.4, 1.3, 5.4], look: [-2.4, 1.9, -0.6], fov: 48, drift: [0.3, 0.3, 0.5], roll: -1.5 },                       // bolting, pieces flying in
    { t: 1.42, whipIn: false, ein: 0.9, noGus: true, pos: [0.4, 2.2, 17.0], look: [0.0, 4.2, -3.0], fov: 50, drift: [0, 4.0, 4.0], dlook: [0, 3.6, 0] },                // the tower climbs
    { t: 3.6, whipIn: false, ein: 0.59, noGus: true, pos: [0.0, 7.4, 28.0], look: [0.0, 7.6, -3.0], fov: 50, drift: [0.6, 0.2, -1.0] },                                  // you have a tower
    { t: 4.58, whipIn: false, ein: 0.9, pos: [0.2, 1.5, 7.4], look: [0.3, 1.25, 0.8], fov: 48, drift: [-0.2, 0.05, -0.6] },                               // 300 artists sign a letter
    { t: 6.74, whipIn: false, ein: 0.71, pos: [0.2, 1.0, 10.0], look: [0.0, 6.5, -3.0], fov: 50, drift: [0, 0.4, -0.5], roll: 2 },                         // a useless black ladder
    { t: 7.92, whipIn: false, ein: 0.9, noGus: true, pos: [6.0, 4.2, 19.0], look: [0.0, 6.4, -3.0], fov: 50, drift: [-1.4, 0.2, -0.6] },                               // stand up to the wind
    { t: 10.2, whipIn: false, ein: 0.9, noGus: true, pos: [3.0, 6.2, 4.6], look: [1.0, 6.4, -2.2], fov: 46, drift: [-0.4, 0.4, -0.2], roll: -2 },                      // your lattice tower
    { t: 11.88, whipIn: false, ein: 0.9, pos: [0.1, 1.5, 6.6], look: [0.2, 1.25, 0.8], fov: 48, drift: [-0.1, 0.05, -0.5] },                              // the permit: 20 years
    { t: 14.26, whipIn: true, pos: [1.8, TOPY + 1.4, TZ + 5.6], look: [0.2, TOPY + 0.9, TZ], fov: 48, drift: [-0.3, 0.2, -0.5] },             // bolt a radio antenna to the top
    { t: 16.56, whipIn: false, ein: 0.9, noGus: true, pos: [-4.0, 11.5, 22.0], look: [0.0, 10.5, -3.0], fov: 50, drift: [0.8, 0.3, -0.8] },                            // your broadcast tower
    { t: 18.3, whipIn: false, ein: 0.9, noGus: true, pos: [-1.0, 2.0, 4.2], look: [-2.1, 2.2, -0.6], fov: 46, drift: [-0.2, 0.2, -0.3], roll: 1.5 },                   // the rust eats the iron
    { t: 19.94, whipIn: false, ein: 0.9, noGus: true, pos: [2.4, 1.6, 6.4], look: [0.6, 1.8, -0.4], fov: 48, drift: [0, 5.6, 0.6], dlook: [0, 5.6, 0] },              // painters repaint it
    { t: 22.1, whipIn: false, ein: 0.68, noGus: true, pos: [4.5, 7.5, 24.0], look: [0.0, 7.5, -3.0], fov: 50, drift: [-0.8, 0.2, -0.6] },                              // every 7 years
    { t: 23.24, whipIn: false, ein: 0.9, pos: [0.0, 3.0, 12.6], look: [0.0, 1.4, -0.5], fov: 50, drift: [0, 0.2, -1.0] },                                 // millions of visitors
    { t: 25.48, whipIn: false, ein: 0.85, pos: [-0.6, 1.8, 7.6], look: [-1.6, 2.4, -0.8], fov: 48, drift: [0.2, 1.2, -0.4], dlook: [0.2, 1.2, 0] },        // install elevators
    { t: 26.9, whipIn: false, ein: 0.64, pos: [-2.2, 1.45, 3.9], look: [-2.5, 1.2, 0.2], fov: 46, drift: [0.05, 0.02, -0.3] },                             // charge by the floor
    { t: 27.96, whipIn: false, ein: 0.9, noGus: true, pos: [4.2, 3.2, 13.0], look: [3.6, 2.8, -0.6], fov: 50, drift: [-0.6, 0.1, -0.6] },                             // the city wants to tear it down
    { t: 29.48, whipIn: false, ein: 0.9, pos: [-0.2, 1.45, 4.6], look: [-0.4, 1.2, 0.8], fov: 46, drift: [-0.05, 0.03, -0.3], roll: -1.5 },              // so you flip the whole plan
    { t: 31.4, whipIn: false, ein: 0.9, noGus: true, pos: [2.2, TOPY + 3.4, TZ + 6.6], look: [0.0, TOPY + 2.6, TZ], fov: 48, drift: [-0.4, 0.2, -0.4] },             // that antenna
    { t: 33.58, whipIn: false, ein: 0.9, pos: [0.9, 1.7, 8.2], look: [1.0, 1.3, 0.6], fov: 48, drift: [0.4, 0.05, -0.5] },                                 // it's there to save the tower
    { t: 35.4, whipIn: false, ein: 0.6, noGus: true, reveal: true, pos: [-4.5, 6.4, 26.0], look: [0.0, 7.4, -3.0], fov: 50, drift: [1.0, 0.2, -0.8] },                                // add a sunset
    { t: 36.4, whipIn: false, ein: 0.9, noGus: true, pos: [1.6, TOPY + 0.7, TZ + 3.6], look: [0.3, TOPY + 0.35, TZ], fov: 46, drift: [-0.2, 0.05, -0.3] }, // a pigeon who refuses to leave
    { t: 38.08, whipIn: false, ein: 0.9, pos: [0.3, 1.5, 7.0], look: [0.3, 1.25, 0.9], fov: 48, drift: [-0.1, 0.05, -0.4], roll: 1.5 },                   // a critic who keeps asking
    { t: 40.6, whipIn: true, noGus: true, pos: [0.0, 8.5, 30.0], look: [0.0, 9.0, -3.0], fov: 50, drift: [0, 0.3, -1.2] },                                   // Congratulations
    { t: 41.56, whipIn: false, ein: 0.9, noGus: true, pos: [1.2, 0.7, 7.4], look: [0.0, 4.8, -2.0], fov: 50, drift: [-0.3, 0.1, -0.6] },                               // the tower that was only supposed to be temporary
  ];
  K.forEach((k, i) => { k.set = 'dio'; k.t1 = i + 1 < K.length ? K[i + 1].t : END + 0.5; });
  const SHAKES = [[B.tower, 0.04], [B.letter, 0.015], [B.black, 0.03], [B.wind, 0.03], [B.permit, 0.015], [B.antenna, 0.03], [B.rust, 0.015], [B.elevators, 0.02], [B.charge, 0.015], [B.tear, 0.04], [29.6, 0.06], [B.save, 0.04], [B.pigeon, 0.01], [B.congrats, 0.03], [41.2, 0.02], [41.8, 0.02]];
  const IMPACTS = [B.tower, B.black, B.tear, B.save];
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
  const popG = (o, t, a, until = 1e9) => { o.visible = t >= a && t < until; if (o.visible) o.scale.setScalar(Math.max(0.001, pop(t, a, 0.28))); };
  const nSec = Wd.sections.length, secAt = (i) => -0.6 + i * (4.0 / nSec);
  const buildY = (t) => { let y = 0; Wd.sections.forEach((m, i) => { if (t >= secAt(i)) y = m.userData.y0 + 2.4; }); return Math.min(y, HT); };
  const W = Wd.W, legPt = (k, y) => { const w = W(y), sx = k % 2 ? 1 : -1; return [sx * w, y, TZ + w]; };
  const SUN = (t) => ease(ramp(t, B.sunset - 0.2, B.sunset + 1.0));
  const paintY = (t) => lerp(-0.5, HT + 0.5, ease(ramp(t, B.painters - 0.4, 22.9)));
  const craneX = (t) => t < B.city - 0.2 ? 16 : t < B.save + 0.2 ? lerp(16, 6.6, eout(ramp(t, B.city - 0.2, 29.0))) : lerp(6.6, 17, ease(ramp(t, B.save + 0.2, 35.8)));
  const state = (t) => {
    // the tower bolts together section by section (frame 0 is mid-build), then sways in the wind
    Wd.sections.forEach((m, i) => { const a = secAt(i); m.visible = t >= a; if (!m.visible) return; const u = ramp(t, a, a + 0.25); m.position.y = 1.6 * (1 - eout(u)); });
    Wd.decor.visible = t >= 2.6; if (Wd.decor.visible) Wd.decor.position.y = 1.2 * (1 - eout(ramp(t, 2.6, 2.9)));
    Wd.tower.rotation.z = win(t, 8.0, 10.6) ? 0.018 * Math.sin(t * 5.5) * Math.sin(ramp(t, 8.0, 10.6) * Math.PI) : 0;
    // iron pieces fly from the pile up to the build front
    const by = buildY(t); Wd.pieces.forEach((m, i) => { const r = PAINT.rng(i + 3), u = ((t + 0.6) * 1.3 + r()) % 1; if (t > 3.9) { m.position.y = -50; return; } const s0 = [-4 + r() * 1.2, 0.3, 1.6 + r() * 0.8], k = Math.floor(r() * 4), e = legPt(k, Math.max(0.3, by - 0.4)); e[2] = TZ + (k > 1 ? -1 : 1) * W(by) * (r() < 0.5 ? 1 : -1); m.position.set(lerp(s0[0], e[0], u), lerp(s0[1], e[1], u) + Math.sin(u * Math.PI) * 1.2, lerp(s0[2], e[2], u)); m.rotation.set(u * 8 + i, u * 4, i); });
    burst(Wd.sparks.slice(0, 12), t, B.tower, [0, HT + 0.6, TZ + 0.6], 3, { spread: 2.4, life: 0.9 });
    // tower colour: black on "useless black ladder", rusty, then freshly painted; warm at sunset
    { const c = new THREE.Color('#ffffff'); if (win(t, B.black - 0.1, B.prove)) c.lerp(new THREE.Color('#2a2a30'), ramp(t, B.black - 0.1, B.black + 0.2) * (1 - ramp(t, B.prove - 0.5, B.prove))); if (win(t, B.rust - 0.2, 23.2)) c.lerp(new THREE.Color('#e8a070'), ramp(t, B.rust - 0.2, B.rust + 0.4) * (1 - ramp(t, 22.4, 23.0))); if (t >= B.sunset) c.lerp(new THREE.Color('#ffd0a0'), 0.35 * SUN(t)); Wd.towerM.color.copy(c); }
    // the antenna + its broadcast rings (and again on "that antenna")
    popG(Wd.antenna, t, B.radio); Wd.antTip.material.emissiveIntensity = 1.4 + Math.sin(t * 10) * 0.8;
    const tip = [0, HT + 1.2 + 2.45, TZ]; const ringsOn = (win(t, 15.6, 18.2) || win(t, 31.5, 35.2));
    Wd.waves.forEach((r, i) => { const u = ((t * 0.7 + i / 4) % 1); if (!ringsOn) { r.position.y = -50; return; } r.position.set(...tip); r.rotation.x = Math.PI / 2; r.scale.setScalar(0.3 + u * (t > 31 ? 3.2 : 2.6)); r.material.opacity = 0.55 * (1 - u) * (1 - u); });
    // rust patches, eaten by the painters' band as it rises
    const py = paintY(t); Wd.rust.forEach((m, i) => { m.visible = t >= B.rust - 0.1 + (i % 9) * 0.05 && m.userData.y > py && t < 23.2; if (m.visible) m.scale.set(1.3 * pop(t, B.rust - 0.1 + (i % 9) * 0.05, 0.25), pop(t, B.rust - 0.1 + (i % 9) * 0.05, 0.25), 0.35); });
    { const v = win(t, B.painters - 0.5, 23.2); Wd.scaffold.visible = v; Wd.paintBand.visible = v && py > 0; if (v) { const y = Math.max(0.15, py - 0.6); Wd.scaffold.position.set(0, y, TZ + W(y + 0.6) + 0.25); const w = W(Math.max(0, py)); Wd.paintBand.position.set(0, Math.max(0, py), TZ); Wd.paintBand.scale.set(w * 2 + 0.12, 1, w * 2 + 0.12); } }
    // visitors: the crowd, the elevators, the coins
    Wd.crowd.visible = t >= B.millions - 0.1; if (Wd.crowd.visible) { Wd.crowd.position.set(0, (1 - eout(ramp(t, B.millions - 0.1, B.millions + 0.3))) * -1 + Math.abs(Math.sin(t * 6)) * 0.02, 0); }
    Wd.lifts.forEach((l, i) => { if (t < B.install - 0.2) { l.position.y = -50; return; } const u = ((t - B.install) * 0.22 + i * 0.37) % 1, pp = Math.sin(u * Math.PI); if (i < 2) { const p = legPt(i, 0.2 + pp * (Wd.H1 - 0.8)); l.position.set(p[0] * 0.86, p[1], p[2] - 0.15); } else l.position.set(0, Wd.H1 + 0.15 + pp * (Wd.H2 - Wd.H1 - 0.8), TZ); l.scale.setScalar(Math.max(0.01, pop(t, B.install + i * 0.1, 0.3))); });
    Wd.coinStack.visible = t >= B.charge - 0.2; { const h = 0.05 + 0.5 * ramp(t, B.charge - 0.2, 28.5); Wd.coinStack.scale.y = h; Wd.coinStack.position.y = 1.05 + h / 2; }
    // the crane with the wrecking ball rolls in, swings, then leaves
    { const cx = craneX(t); Wd.crane.position.x = cx; Wd.crane.visible = cx < 16; const a = lerp(0.6, 1.05, ramp(t, B.city, B.tear)); Wd.boom.rotation.z = a; const tipC = [cx + 0.3 + 4.8 * Math.cos(a), 1.3 + 4.8 * Math.sin(a), Wd.crane.position.z]; const phi = win(t, B.tear - 0.2, B.save) ? -0.5 * Math.sin((t - B.tear) * 2.4) - 0.15 : 0.08 * Math.sin(t * 1.5), L = 2.6;
      const ball = [tipC[0] - L * Math.sin(phi), tipC[1] - L * Math.cos(phi), tipC[2]]; Wd.ball.position.set(...(Wd.crane.visible ? ball : [0, -50, 0])); Wd.ballRope.visible = Wd.crane.visible; if (Wd.crane.visible) { const dx = ball[0] - tipC[0], dy = ball[1] - tipC[1], len = Math.hypot(dx, dy); Wd.ballRope.position.set((ball[0] + tipC[0]) / 2, (ball[1] + tipC[1]) / 2, tipC[2]); Wd.ballRope.scale.set(1, len, 1); Wd.ballRope.rotation.set(0, 0, Math.atan2(dx, -dy) + Math.PI); } }
    // story props: the artists' letter, the permit, the demolition order (torn on "save")
    const prop = (o, on, p) => { o.visible = on; if (on) { o.position.set(...p); o.scale.setScalar(Math.max(0.01, pop(t, o.userData.a ?? 0, 0.25))); } };
    Wd.letter.userData.a = B.letter; prop(Wd.letter, win(t, B.letter - 0.05, 7.9), [1.45, 1.35, 1.6]); Wd.letter.rotation.z = 0.06 * Math.sin(t * 3);
    Wd.permit.userData.a = B.permit; prop(Wd.permit, win(t, B.permit - 0.05, 14.2), [1.5, 1.4, 1.6]);
    Wd.order.userData.a = B.tear; prop(Wd.order, win(t, B.tear - 0.05, B.save + 0.05), [2.85, 1.35, 1.6]);
    burst(Wd.paper, t, B.save + 0.05, [2.85, 1.4, 1.5], 40, { spread: 1.6, up: 1.0, g: 1.6, life: 1.4, sc: 1.0 });
    // wind: leaves
    Wd.leaves.forEach((m, i) => { const r = PAINT.rng(i + 7), u = ((t - 8) * 0.55 + r()) % 1; if (!win(t, 8.0, 10.8)) { m.position.y = -50; return; } m.position.set(-9 + u * 18, 0.5 + r() * 8 + Math.sin(u * 9 + i) * 0.6, -1 + r() * 4); m.rotation.set(u * 14, u * 8, i); });
    burst(Wd.sparks.slice(12, 30), t, B.lattice, [0.8, 6.4, TZ + 1.2], 20, { spread: 2.2, life: 0.9 });
    // sunset, the pigeon, confetti, fireworks
    Wd.sunset.material.opacity = 0.88 * SUN(t);
    { const p = Wd.pigeon; if (t < B.pigeon - 0.6) p.position.y = -50; else { const u = eout(ramp(t, B.pigeon - 0.6, 37.2)); p.position.set(lerp(5, 0.35, u), lerp(TOPY + 3, TOPY + 0.12, u), lerp(TZ + 2, TZ + 0.3, u)); const f = u < 1 ? Math.sin(t * 22) * 0.9 : 0; Wd.pw1.rotation.x = f; Wd.pw2.rotation.x = -f; p.rotation.y = u < 1 ? 0 : 0.4 + 0.2 * Math.sin(t * 1.3); } }
    Wd.confetti.forEach((m, i) => { const r = PAINT.rng(i + 300), u = t - B.congrats; if (u < 0 || u > 3.4) { m.position.y = -50; return; } m.position.set(-5 + r() * 10 + Math.sin(u * 3 + i) * 0.3, 6 + r() * 6 - u * 2.6, TZ + 1 + r() * 3); m.rotation.set(u * 7 + i, u * 5, u * 3); m.scale.setScalar(2.6); });
    [[40.7, [-3.4, 16.5, TZ - 2]], [41.2, [3.2, 18.0, TZ - 2]], [41.8, [-1.2, 20.0, TZ - 3]], [42.4, [2.0, 15.0, TZ - 2]]].forEach(([a, c], k) => burst(Wd.fw.slice(k * 18, k * 18 + 18), t, a, c, 100 + k * 20, { spread: 4.2, up: 1.0, g: 1.2, life: 1.2, sc: 1.6, zs: 1.4 }));
  };
  // ---------- actors ----------
  const actors = (t) => {
    const L = [];
    // GUS
    if (t < 4.58) { const rk = t < 3.7 ? 0.5 + 0.5 * Math.sin(t * 9) : 0; L.push(A('gus', t, -2.2, 0, 0.9, { expr: [[0, 'grin'], [B.tower, 'beam']], R: t < 3.7 ? 'hold' : 'thumb', L: 'hip', lookBase: -0.5, reach: rk > 0.05 ? { to: [-2.95, 1.3, 0.35], k: rk, prop: 'wrench', bend: 0.12 } : null, hop: win(t, B.tower, B.tower + 0.5) ? Math.abs(Math.sin(t * 9)) * 0.05 : 0 })); }
    else if (t < 14.26) L.push(A('gus', t, -0.6, 0, 1.2, { expr: [[0, 'smirk'], [B.letter, 'shock'], [B.black, 'angry'], [B.prove, 'smirk'], [B.wind, 'grin'], [B.lattice, 'smugsmile'], [B.permit, 'nervous'], [B.y20, 'shock']], R: [[0, 'hip'], [B.letter, 'mouth'], [B.prove, 'point'], [B.lattice, 'thumb'], [B.permit, 'mouth']], L: [[0, 'hip'], [B.prove, 'hip']], lookBase: 0.6, roll: win(t, 8.2, 10.4) ? 5 * Math.sin(t * 5) : 0 }));
    else if (t < 18.3) L.push(A('gus', t, 0.35, TOPY, TZ + 0.45, { expr: [[0, 'smirk'], [B.antenna, 'grin'], [B.broadcast, 'beam']], R: [[0, 'up'], [B.top, 'thumb']], propR: t < B.top ? 'wrench' : null, L: 'hip', lookBase: -0.4, s: 0.5 }));
    else if (t < 23.2) L.push(A('gus', t, -1.6, 0, 1.3, { expr: [[0, 'shock'], [B.painters, 'smirk'], [B.y7, 'grin']], R: [[0, 'mouth'], [B.painters, 'point'], [B.y7, 'thumb']], L: 'hip', lookBase: 0.4 }));
    else if (t < 27.96) L.push(A('gus', t, -2.6, 0, -0.65, { expr: [[0, 'grin'], [B.elevators, 'beam'], [B.charge, 'laugh']], R: [[0, 'thumb'], [B.charge, 'holdUp']], propR: t >= B.charge ? 'coin' : null, L: 'hip', lookBase: 0.6 }));
    else if (t < 35.4) L.push(A('gus', t, t < 33.4 ? -0.6 : 0.3, 0, 1.2, { expr: [[0, 'shock'], [B.flip, 'think'], [B.plan, 'sly'], [B.save, 'beam']], R: [[0, 'mouth'], [B.flip, 'chin'], [B.antenna2, 'up'], [B.save, 'thumb']], L: [[0, 'mouth'], [B.flip, 'hip']], lookBase: 0.5 }));
    else L.push(A('gus', t, -0.6, 0, 1.25, { expr: [[0, 'smugsmile'], [B.critic, 'bored'], [B.congrats, 'beam'], [B.temporary, 'smirk']], R: [[0, 'thumb'], [B.critic, 'hip'], [B.congrats, 'up']], L: [[0, 'hip'], [B.congrats, 'up'], [42.6, 'hip']], lookBase: t > B.critic && t < B.congrats ? 0.8 : 0.2, hop: win(t, B.congrats, B.congrats + 0.6) ? Math.abs(Math.sin(t * 9)) * 0.05 : 0 }));
    // THE ARTISTS (with their letter)
    if (win(t, 4.58, 10.2)) [['critic', 1.0, 1.3], ['art2', 2.0, 0.6], ['art3', 2.8, 1.1]].forEach(([id, x, z], i) => L.push(A(id, t, x, 0, z, { pop: i ? B.artists + i * 0.12 : null, expr: [[0, 'stern'], [B.useless, 'angry'], [B.prove, 'shock']], R: i === 0 ? 'holdUp' : 'point', L: 'hip', flip: true, lookBase: -0.6, roll: win(t, 8.2, 10.2) ? 8 * Math.sin(t * 6 + i) : 0, hop: win(t, 8.4, 10.2) ? Math.abs(Math.sin(t * 7 + i)) * 0.06 : 0 })));
    // THE OFFICIAL (permit; later the demolition order)
    if (win(t, 11.88, 14.26)) L.push(A('official', t, 1.0, 0, 1.3, { pop: B.permit - 0.25, expr: [[0, 'stern'], [B.y20, 'smirk']], R: 'holdUp', L: 'hip', flip: true, lookBase: -0.6 }));
    if (win(t, 27.96, 35.4)) L.push(A('official', t, 2.2, 0, 1.3, { expr: [[0, 'stern'], [B.tear, 'angry'], [B.antenna2, 'think'], [B.save, 'shock'], [34.8, 'grin']], R: t < B.save ? 'holdUp' : 'thumb', L: 'hip', flip: true, lookBase: -0.6 }));
    // THE PAINTERS: cousin Steve and a painter on the hanging scaffold
    if (Wd.scaffold.visible) { const p = Wd.scaffold.position; [['steve', -0.55], ['painter', 0.55]].forEach(([id, dx], i) => L.push(A(id, t, dx, p.y + 0.04, p.z + 0.1, { s: 0.5, expr: i ? 'stern' : 'grin', R: Math.sin(t * 9 + i) > 0 ? 'up' : 'point', propR: 'brush', L: 'hip', lookBase: i ? -0.3 : 0.3 }))); }
    // VISITORS queueing at the booth
    if (win(t, 23.24, 28.0)) [['v1', -1.6, 1.0], ['v2', -0.9, 1.3], ['v3', -0.3, 1.0]].forEach(([id, x, z], i) => L.push(A(id, t, x, 0, z, { pop: B.visitors + i * 0.1, expr: i === 2 ? 'beam' : 'grin', R: [[0, 'hang'], [B.climb, 'up']], L: 'hip', flip: true, lookBase: -0.5, hop: Math.abs(Math.sin(t * 5 + i)) * 0.03 })));
    // THE CRITIC who keeps asking (at sunset)
    if (t >= B.critic - 0.3) L.push(A('critic', t, 1.3, 0, 1.2, { pop: t < 39.5 ? B.critic - 0.3 : null, expr: [[0, 'stern'], [B.coming, 'angry'], [B.congrats, 'shock'], [B.temporary, 'sleepy']], R: [[0, 'point'], [B.congrats, 'mouth']], L: 'hip', flip: true, talk: win(t, B.critic, B.congrats), lookBase: -0.7 }));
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
    const L = { ...LIGHT.dio }, su = SUN(t);   // sunset: warm low sun, rosy sky bounce
    if (su > 0) { L.sun = '#' + new THREE.Color('#fff4dc').lerp(new THREE.Color('#ffa060'), su).getHexString(); L.sky = '#' + new THREE.Color(L.sky).lerp(new THREE.Color('#f0b8a0'), su).getHexString(); L.el = lerp(58, 22, su); L.sunI = lerp(2.25, 1.9, su); L.fog = '#' + new THREE.Color(L.fog).lerp(new THREE.Color('#f8c8a0'), su).getHexString(); L.gain = '#' + new THREE.Color('#ffffff').lerp(new THREE.Color('#ffe6d0'), su).getHexString(); }
    return { t, cam: Cm, light: L, dof: dofAt(Cm), actors: actors(t), whip: Cm.whip, flash: 0, ca: caAt(t) };
  };
  const SHOTS = [{ t: 0, n: 'Bolting iron' }, { t: 4.58, n: '300 artists' }, { t: 7.92, n: 'The wind' }, { t: 11.88, n: 'The permit' }, { t: 14.26, n: 'The antenna' }, { t: 18.3, n: 'Rust and paint' }, { t: 23.24, n: 'Visitors' }, { t: 27.96, n: 'Tear it down' }, { t: 31.4, n: 'The real purpose' }, { t: 35.4, n: 'Sunset' }, { t: 40.6, n: 'Congratulations' }].map((x) => ({ ...x, set: 'dio' }));
  return { FPS, END, TOTAL, frame, drawCaption, K, SHOTS, CAPS, checkAt, actors, camAt, state };
})();
