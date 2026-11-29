// "How a Pile of Iron Becomes the Eiffel Tower" (Gus). The Champ de Mars at the 1889 world's fair: solid ground,
// the lattice tower (built in sections that bolt into place), fair pavilions, Paris houses, the antenna, the crane. No text signs
// (the artists' letter, the permit and the demolition order are story props).
window.WORLD = (() => {
  const E = ENGINE, { add, box, group, toon, texM, scene } = E;
  const S = SCENERY.create(23), Wd = { S, life: S.life }; const R = S.R, { cyl, sph, cv, tex } = S;
  S.backdrop(); S.clouds({ n: 30, y0: 10, dy: 1.8 }); S.farTown();
  const TZ = -3.0; Wd.TZ = TZ;

  // ---------- ground: lawn, gravel walks, the Champ de Mars ----------
  const grassM = texM(PAINT.grass(6), 1, 1); grassM.map.wrapS = grassM.map.wrapT = THREE.RepeatWrapping;
  { const g = new THREE.BoxGeometry(120, 1, 80); const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 2.4, p.getZ(i) / 2.4); add(g, grassM, 0, -0.5, -20, scene, { cast: false }); }
  const gravC = () => { const [c, g] = cv(256, 256); g.fillStyle = '#d8c8a4'; g.fillRect(0, 0, 256, 256); for (let k = 0; k < 1600; k++) { g.fillStyle = ['#c8b894', '#e4d6b4', '#b8a888', '#ece0c4'][k % 4]; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); } return c; };
  const gravM = texM(gravC(), 6, 6);
  add(new THREE.BoxGeometry(14, 0.04, 12), gravM, 0, 0.02, TZ, scene, { cast: false });
  add(new THREE.BoxGeometry(3.2, 0.04, 30), gravM, 0, 0.02, TZ + 15, scene, { cast: false });
  for (const s of [-1, 1]) { add(new THREE.BoxGeometry(5, 0.3, 10), '#5f9a3c', s * 10, 0.15, TZ - 1, scene); for (let k = 0; k < 9; k++) add(sph(0.06, 6, 5), ['#e0574a', '#f4d35e', '#c0306a', '#ffffff'][k % 4], s * 10 + (k % 3 - 1) * 1.4, 0.34, TZ - 5 + k * 1.1, scene, { cast: false }); }
  // Paris: two rows of houses behind, trees, chimney smoke
  S.houseRow([[-17, 3.0], [-13.7, 2.9], [-10.4, 3.1], [10.4, 3.0], [13.7, 2.9], [17, 3.1], [20.3, 2.8], [-20.3, 2.9]], -11, 5);
  S.houseRow([[-15.4, 3.0], [-12.0, 2.8], [-8.6, 3.1], [-5.2, 2.9], [-1.8, 3.0], [1.6, 2.8], [5.0, 3.1], [8.4, 2.9], [11.8, 3.0], [15.2, 2.8]], -18, 40, 1.2); S.smoke();
  for (let k = 0; k < 14; k++) { const x = -22 + k * 3.4; if (Math.abs(x) < 6.5) continue; S.tree(x, -7.5 - (k % 2) * 1.2, scene); }
  for (let k = 0; k < 3; k++) { const z = TZ + 4 + k * 2.4; for (const s of [-1, 1]) S.tree(s * (5.2 + (k % 2) * 0.3), z, scene); }
  // the street in front (cobbles, lamps, fence, bench), on a group
  Wd.front = group(0, 0, 0); S.street(Wd.front, 4.2, { gaps: [[-2.2, 2.2]] });

  // ---------- the world's fair: striped pavilions + bunting ----------
  const pavilion = (x, z, c) => { const g = group(x, 0, z); const n = 12; for (let k = 0; k < n; k++) add(new THREE.CylinderGeometry(1.6, 1.6, 1.8, 2, 1, true, k / n * Math.PI * 2, Math.PI * 2 / n), k % 2 ? '#ffffff' : c, 0, 0.9, 0, g, { cast: false }).material.side = THREE.DoubleSide;
    for (let k = 0; k < n; k++) add(new THREE.ConeGeometry(1.9, 1.3, 2, 1, true, k / n * Math.PI * 2, Math.PI * 2 / n), k % 2 ? c : '#ffffff', 0, 2.45, 0, g).material.side = THREE.DoubleSide;
    add(cyl(0.03, 0.03, 0.8, 6), '#3b3f4a', 0, 3.3, 0, g); const fl = add(new THREE.PlaneGeometry(0.5, 0.3, 4, 1), toon({ color: c, side: THREE.DoubleSide }), 0.25, 3.55, 0, g); fl.userData.base = fl.geometry.attributes.position.array.slice();
    Wd.life.push((t) => { const p = fl.geometry.attributes.position, b = fl.userData.base; for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin(t * 6 + b[k * 3] * 12 + x) * 0.05 * (b[k * 3] + 0.25)); p.needsUpdate = true; }); return g; };
  pavilion(-8.2, TZ + 1.5, '#c62f36'); pavilion(8.2, TZ + 1.5, '#2a5fae'); pavilion(-11.4, TZ - 2.2, '#2f8a5a'); pavilion(11.4, TZ - 2.2, '#e07a5f');
  { const P = S.parts(); for (const [x0, x1, y] of [[-8.2, -3.0, 3.2], [3.0, 8.2, 3.2]]) { const n = 14; for (let k = 0; k <= n; k++) { const u = k / n, x = x0 + (x1 - x0) * u, yy = y - Math.sin(u * Math.PI) * 0.6; if (k < n) P.add(new THREE.ConeGeometry(0.12, 0.26, 3), x + (x1 - x0) / n / 2, yy - 0.16, TZ + 1.5, ['#c62f36', '#ffffff', '#2a5fae'][k % 3], [Math.PI, 0, 0]); } }
    add(P.build(), S.vcM, 0, 0, 0, scene, { cast: false }); }

  // ---------- THE TOWER: lattice built from merged sections (they bolt into place one after another) ----------
  const W = (y) => 0.2 + 3.1 * Math.exp(-y / 4.8);          // half-width of the tower at height y
  const IRON = '#6e4a32', IRON2 = '#86593a', H1 = 3.4, H2 = 7.0, HT = 14.6;
  const strut = (P, a, b, th, col) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = d.length(); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); const e = new THREE.Euler().setFromQuaternion(q); P.add(new THREE.BoxGeometry(th, L, th), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, col, [e.x, e.y, e.z]); };
  const levels = []; for (let y = 0; y < HT - 0.01; y += 0.62) levels.push([y, Math.min(HT, y + 0.62)]);
  Wd.tower = group(0, 0, TZ); Wd.towerM = toon({ vertexColors: true, roughness: 0.55, metalness: 0.25 });
  Wd.sections = []; const SEC = 4;
  for (let s0 = 0; s0 < levels.length; s0 += SEC) { const P = S.parts(); for (const [y0, y1] of levels.slice(s0, s0 + SEC)) { const w0 = W(y0), w1 = W(y1), th = 0.09 + 0.12 * Math.exp(-y0 / 6);
      const C0 = [[-w0, -w0], [w0, -w0], [w0, w0], [-w0, w0]], C1 = [[-w1, -w1], [w1, -w1], [w1, w1], [-w1, w1]];
      for (let k = 0; k < 4; k++) { strut(P, [C0[k][0], y0, C0[k][1]], [C1[k][0], y1, C1[k][1]], th * 2.2, IRON);
        // the leg's inner post (legs are lattice boxes below the first platform)
        if (y1 <= H1 + 0.01) { const f = 0.72; strut(P, [C0[k][0] * f, y0, C0[k][1] * f], [C1[k][0] * f, y1, C1[k][1] * f], th * 1.6, IRON); strut(P, [C0[k][0], y0, C0[k][1]], [C1[k][0] * f, y1, C1[k][1] * f], th * 0.8, IRON2); strut(P, [C0[k][0] * f, y0, C0[k][1]], [C1[k][0], y1, C1[k][1] * f], th * 0.8, IRON2); }
        const n = (k + 1) % 4; if (y0 >= H1 - 0.01 || y1 > H1 + 0.3) { strut(P, [C0[k][0], y0, C0[k][1]], [C1[n][0], y1, C1[n][1]], th * 0.8, IRON2); strut(P, [C0[n][0], y0, C0[n][1]], [C1[k][0], y1, C1[k][1]], th * 0.8, IRON2); strut(P, [C1[k][0], y1, C1[k][1]], [C1[n][0], y1, C1[n][1]], th, IRON); } } }
    const m = add(P.build(), Wd.towerM, 0, 0, 0, Wd.tower); m.userData.y0 = levels[s0][0]; Wd.sections.push(m); }
  // decorative arches under the first platform, the platforms with railings, the top cabin and spire
  { const P = S.parts(); const wa = W(1.4); for (let k = 0; k < 4; k++) { const ry = k * Math.PI / 2; const off = (dx, dz) => [Math.cos(ry) * dx + Math.sin(ry) * dz, -Math.sin(ry) * dx + Math.cos(ry) * dz]; for (let j = 0; j < 14; j++) { const a0 = j / 14 * Math.PI, a1 = (j + 1) / 14 * Math.PI, r = W(0.4) * 0.72; const p0 = off(Math.cos(a0) * r, W(1.8)), p1 = off(Math.cos(a1) * r, W(1.8)); strut(P, [p0[0], 0.4 + Math.sin(a0) * 2.4, p0[1]], [p1[0], 0.4 + Math.sin(a1) * 2.4, p1[1]], 0.12, IRON2); } }
    for (const [y, w] of [[H1, W(H1) + 0.35], [H2, W(H2) + 0.28]]) { P.box(w * 2, 0.22, w * 2, 0, y, 0, '#5a3a28'); for (let k = 0; k < 4; k++) { const ry = k * Math.PI / 2; for (let j = -6; j <= 6; j++) { const x = j * w / 6.5; P.box(0.04, 0.4, 0.04, Math.cos(ry) * x + Math.sin(ry) * w, y + 0.3, -Math.sin(ry) * x + Math.cos(ry) * w, '#3b2a20'); } } P.box(w * 2, 0.04, 0.04, 0, y + 0.5, w, '#3b2a20').box(w * 2, 0.04, 0.04, 0, y + 0.5, -w, '#3b2a20').box(0.04, 0.04, w * 2, w, y + 0.5, 0, '#3b2a20').box(0.04, 0.04, w * 2, -w, y + 0.5, 0, '#3b2a20'); }
    P.box(1.1, 0.7, 1.1, 0, HT + 0.35, 0, '#5a3a28').box(1.2, 0.08, 1.2, 0, HT + 0.72, 0, '#3b2a20').add(cyl(0.18, 0.3, 0.5, 8), 0, HT + 1.0, 0, '#6e4a32');
    for (const [x, z] of [[-0.56, 0], [0.56, 0], [0, -0.56], [0, 0.56]]) P.box(Math.abs(x) > 0 ? 0.02 : 0.6, 0.3, Math.abs(x) > 0 ? 0.6 : 0.02, x, HT + 0.4, z, '#f4e0a0');
    Wd.decor = add(P.build(), Wd.towerM, 0, 0, 0, Wd.tower); }
  Wd.W = W; Wd.H1 = H1; Wd.H2 = H2; Wd.HT = HT;
  // the radio antenna (pops on "antenna") + its broadcast rings
  Wd.antenna = group(0, HT + 1.2, 0, Wd.tower); { const A = Wd.antenna; add(cyl(0.035, 0.06, 2.4, 8), '#3b3f4a', 0, 1.2, 0, A); for (let k = 0; k < 4; k++) add(box(0.6 - k * 0.12, 0.03, 0.03), '#3b3f4a', 0, 0.5 + k * 0.5, 0, A); const tm = toon({ color: '#ff5050', emissive: '#ff3030', emissiveIntensity: 2 }); tm.userData.bloomK = 0.8; Wd.antTip = add(sph(0.09, 10, 8), tm, 0, 2.45, 0, A, { cast: false }); }
  Wd.waves = []; const wm = new THREE.MeshBasicMaterial({ color: '#9fe0ff', transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }); wm.userData.bloomK = 0.6;
  for (let i = 0; i < 4; i++) { const r = add(new THREE.TorusGeometry(1, 0.03, 6, 48), wm.clone(), 0, -50, 0, scene, { cast: false, noink: true }); r.material.userData.bloomK = 0.6; Wd.waves.push(r); }
  // rust patches (eaten away by the painters' sweep)
  Wd.rust = []; { const r = PAINT.rng(8); for (let i = 0; i < 46; i++) { const y = 0.4 + r() * 12, w = W(y), side = Math.floor(r() * 4), u = (r() - 0.5) * 1.6 * w; const ry = side * Math.PI / 2; const x = Math.cos(ry) * u + Math.sin(ry) * (w + 0.06), z = -Math.sin(ry) * u + Math.cos(ry) * (w + 0.06);
    const m = add(sph(0.12 + r() * 0.16, 8, 6), toon({ color: ['#c86a2a', '#b0552a', '#d8823a'][i % 3], roughness: 1 }), x, y, z, Wd.tower, { cast: false }); m.scale.set(1.3, 1, 0.35); m.rotation.y = ry; m.userData.y = y; Wd.rust.push(m); } }
  // the painters' hanging scaffold (rises up the front face)
  Wd.scaffold = group(0, 0, TZ + 0.1); { const Sg = Wd.scaffold; add(box(1.8, 0.08, 0.5), '#9a6a3e', 0, 0, 0, Sg); add(box(1.8, 0.05, 0.05), '#6a4a32', 0, 0.45, 0.24, Sg); for (const s of [-1, 1]) { add(box(0.05, 0.45, 0.05), '#6a4a32', s * 0.88, 0.22, 0.24, Sg); add(cyl(0.01, 0.01, 6, 4), '#d8c08a', s * 0.85, 3.0, 0, Sg, { cast: false }); } add(cyl(0.12, 0.1, 0.18, 10), '#f4f1e8', 0.5, 0.13, 0.05, Sg); }
  Wd.paintBand = add(new THREE.BoxGeometry(1, 0.12, 1), toon({ color: '#8a5a3a', emissive: '#6a3a1a', emissiveIntensity: 0.3 }), 0, -50, TZ, scene, { cast: false });
  // elevators: two cabs riding the legs, one up the middle
  Wd.lifts = [0, 1, 2].map((i) => { const g = group(0, -50, 0); add(box(0.55, 0.6, 0.5), i === 2 ? '#c9a03a' : '#9a3a2a', 0, 0.3, 0, g); add(box(0.4, 0.3, 0.02), '#ffe9a0', 0, 0.36, 0.26, g); add(box(0.6, 0.05, 0.55), '#3b2a20', 0, 0.62, 0, g); return g; });
  // the ticket booth (Gus charges by the floor)
  Wd.booth = group(-2.6, 0, 0.2); { const B = Wd.booth; add(box(1.1, 1.0, 0.7), '#2f6b4f', 0, 0.5, 0, B); add(box(1.2, 0.06, 0.76), '#f4f1e8', 0, 1.02, 0, B); for (const s of [-1, 1]) add(box(0.06, 0.7, 0.06), '#2f6b4f', s * 0.52, 1.37, 0.3, B); for (let j = 0; j < 6; j++) add(box(0.2, 0.03, 0.5), j % 2 ? '#ffffff' : '#c62f36', -0.5 + j * 0.2 + 0.1, 1.76, 0.2, B).rotation.x = -0.35; Wd.coinStack = add(cyl(0.08, 0.08, 1, 12), toon({ color: '#f4c430', metalness: 0.6, roughness: 0.3 }), 0.25, 1.05, 0.15, B); }
  // the crowd of visitors (merged little 3D people) and the wrecking-ball crane
  Wd.crowd = group(0, -50, 0); { const P = S.parts(); const r = PAINT.rng(5); for (let i = 0; i < 70; i++) { const x = (r() - 0.5) * 9, z = TZ + 2.4 + r() * 3.2; if (Math.abs(x) < 1.2 && z > TZ + 3.8) continue; const c = ['#c62f36', '#2a5fae', '#3fa39a', '#e07a5f', '#6b3c8f', '#f4d35e', '#2b2f3d'][i % 7]; P.add(cyl(0.1, 0.14, 0.42, 8), x, 0.3, z, c).add(sph(0.09, 8, 6), x, 0.62, z, '#f2c7a0'); if (i % 3 === 0) P.add(cyl(0.1, 0.1, 0.12, 8), x, 0.74, z, '#2b1f1c'); else if (i % 3 === 1) P.add(cyl(0.14, 0.14, 0.02, 10), x, 0.7, z, '#e8d8a0'); } add(P.build(), S.vcM, 0, 0, 0, Wd.crowd); }
  Wd.crane = group(7.5, 0, TZ + 1.8); { const C = Wd.crane; add(box(2.2, 0.8, 1.4), '#d8a030', 0, 0.7, 0, C); for (const [x, z] of [[-0.8, -0.7], [0.8, -0.7], [-0.8, 0.7], [0.8, 0.7]]) add(cyl(0.3, 0.3, 0.2, 14), '#2b2f3d', x, 0.3, z, C).rotation.x = Math.PI / 2; add(box(0.9, 0.8, 0.9), '#c8902a', -0.4, 1.5, 0, C); add(box(0.5, 0.35, 0.02), '#bfe4f6', -0.4, 1.6, 0.46, C);
    Wd.boom = group(0.3, 1.3, 0, C); { const P = S.parts(); for (let k = 0; k < 8; k++) { P.box(0.08, 0.08, 0.5, k * 0.6, 0, 0, '#d8a030').box(0.6, 0.06, 0.06, k * 0.6 + 0.3, 0.2, 0.22, '#d8a030').box(0.6, 0.06, 0.06, k * 0.6 + 0.3, 0.2, -0.22, '#d8a030'); } add(P.build(), S.vcM, 0, 0, 0, Wd.boom); } Wd.boom.rotation.z = 0.9;
    Wd.ballRope = add(cyl(0.012, 0.012, 1, 4), '#2b2f3d', 0, 0, 0, scene, { cast: false }); Wd.ball = add(sph(0.45, 18, 14), toon({ color: '#3b3f4a', metalness: 0.6, roughness: 0.4 }), 0, -50, 0, scene); }
  // story props with text: the artists' letter, the permit, the demolition order
  const scroll = (lines, w, h, ink) => { const g = group(0, -50, 0); const t = E.label(lines, { w: 1024, h: Math.round(1024 * h / w), bg: '#f6ecd0', border: '#8a5734' }); add(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, side: THREE.DoubleSide }), 0, 0, 0, g, { cast: false, noink: true }); for (const y of [-h / 2 - 0.03, h / 2 + 0.03]) add(cyl(0.035, 0.035, w + 0.1, 10), '#c9a571', 0, y, 0, g).rotation.z = Math.PI / 2; return g; };
  Wd.letter = scroll([{ t: 'A USELESS', c: '#2b1f1c' }, { t: 'BLACK LADDER!', c: '#c62f36' }, { t: '- 300 ARTISTS', c: '#2b1f1c' }], 1.3, 1.0);
  Wd.permit = scroll([{ t: 'PERMIT', c: '#2b1f1c' }, { t: '20 YEARS', c: '#c62f36' }, { t: 'THEN DOWN IT COMES', c: '#2b1f1c' }], 1.1, 0.9);
  Wd.order = scroll([{ t: 'DEMOLISH', c: '#c62f36' }, { t: 'THE TOWER', c: '#2b1f1c' }], 1.0, 0.7);
  // the pigeon (lands on the top)
  Wd.pigeon = group(0, -50, 0); { const p = Wd.pigeon, gm = toon({ color: '#8a93a6' }); const bd = add(sph(0.14, 14, 10), gm, 0, 0, 0, p); bd.scale.set(1.3, 0.9, 0.9); const hd = group(0.15, 0.12, 0, p); add(sph(0.08, 12, 10), toon({ color: '#6b7488' }), 0, 0, 0, hd); add(new THREE.ConeGeometry(0.028, 0.07, 6), '#f4c430', 0.09, -0.01, 0, hd).rotation.z = -Math.PI / 2; for (const s of [-1, 1]) add(sph(0.018, 6, 5), '#1e1714', 0.05, 0.03, s * 0.055, hd); Wd.pw1 = add(box(0.16, 0.02, 0.3), gm, -0.02, 0.06, 0.18, p); Wd.pw2 = add(box(0.16, 0.02, 0.3), gm, -0.02, 0.06, -0.18, p); }
  // sunset sky (a warm gradient that fades in over the day sky)
  { const [c, g] = cv(16, 512); const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#3a3a8a'); gr.addColorStop(0.45, '#c86a8a'); gr.addColorStop(0.75, '#ff9a4a'); gr.addColorStop(1, '#ffd27a'); g.fillStyle = gr; g.fillRect(0, 0, 16, 512); Wd.sunset = add(new THREE.PlaneGeometry(520, 300), new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, opacity: 0, fog: false, depthWrite: false }), 0, 70, -138, scene, { cast: false, noink: true }); }
  // FX pools: flying iron pieces, sparks, leaves, confetti, fireworks, paper bits
  Wd.pieces = []; for (let i = 0; i < 40; i++) Wd.pieces.push(add(box(0.08, 0.6, 0.08), IRON, 0, -50, 0, scene, { cast: false }));
  Wd.sparks = []; for (let i = 0; i < 30; i++) Wd.sparks.push(add(sph(0.04, 6, 4), toon({ color: '#fff6c8', emissive: '#ffe9a0', emissiveIntensity: 1.8 }), 0, -50, 0, scene, { cast: false }));
  Wd.leaves = []; for (let i = 0; i < 26; i++) Wd.leaves.push(add(box(0.14, 0.02, 0.1), ['#6fae45', '#c9893a', '#e0574a'][i % 3], 0, -50, 0, scene, { cast: false }));
  Wd.confetti = []; for (let i = 0; i < 70; i++) Wd.confetti.push(add(box(0.1, 0.06, 0.01), ['#c62f36', '#f4d35e', '#2a5fae', '#3fa39a', '#ffffff'][i % 5], 0, -50, 0, scene, { cast: false }));
  Wd.fw = []; for (let i = 0; i < 72; i++) { const m = toon({ color: ['#ff6a6a', '#ffd86a', '#8ad8ff', '#ff9ae0'][i % 4], emissive: ['#ff3a3a', '#ffc030', '#40b0ff', '#ff60c0'][i % 4], emissiveIntensity: 2.4 }); m.userData.bloomK = 0.9; Wd.fw.push(add(sph(0.08, 6, 4), m, 0, -50, 0, scene, { cast: false })); }
  Wd.paper = []; for (let i = 0; i < 16; i++) Wd.paper.push(add(box(0.14, 0.18, 0.01), '#f6ecd0', 0, -50, 0, scene, { cast: false }));
  Wd.tick = (t) => S.tick(t);
  return Wd;
})();
