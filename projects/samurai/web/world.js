// "What If You Were Born as a Samurai's Son" (Gus). One long dollhouse set the camera flies along (open front, roofs on everything):
// the lord's hall (x -13..-1) with a painted folding screen, the walled gatehouse with stairs and archers' walkway (x -1..7),
// and the smithy (x 8..13.5) on the road, with seasons trees beyond. No text signs; only painted story props.
window.WORLD = (() => {
  const E = ENGINE, { add, box, group, toon, texM, scene } = E;
  const S = SCENERY.create(23), Wd = { S, life: S.life }; const R = S.R, { cyl, sph, cv, tex } = S;
  S.backdrop(); S.clouds({ n: 26, y0: 9, dy: 1.6, spread: 130 });
  const ZB = -2.7, vc = S.vcM; Wd.ZB = ZB; const FH = 0.35;      // hall floor height
  // ---------- ground: grass, an earth road along the front of the wall, far trees ----------
  const grassM = texM(PAINT.grass(6), 1, 1); grassM.map.wrapS = grassM.map.wrapT = THREE.RepeatWrapping;
  { const g = new THREE.BoxGeometry(220, 1, 90); const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 2.4, p.getZ(i) / 2.4); add(g, grassM, 20, -0.52, -22, scene, { cast: false }); }
  const roadM = toon({ color: '#b99a6a', roughness: 1 }); add(new THREE.BoxGeometry(60, 0.04, 4.2), roadM, 14, 0.0, -0.1, scene, { cast: false });
  { const P = S.parts(); for (let k = 0; k < 60; k++) P.add(sph(0.06 + R() * 0.07, 6, 5), -1 + R() * 56, 0.03, -2.1 + R() * 3.9, ['#a58a5e', '#c9aa78', '#9a7f56'][k % 3]); add(P.build(), vc, 0, 0, 0, scene); }
  for (let k = 0; k < 16; k++) S.tree(-14 + k * 4.6 + R(), -8 - R() * 5, scene);
  // seasons trees (the canopy colour is animated: green, blossom, autumn, snow, green)
  Wd.seasonM = toon({ color: '#5f9a3c', roughness: 0.9 }); Wd.trees = [];
  for (const [x, z, s] of [[15.6, -2.6, 1.0], [18.2, -1.6, 1.2], [21.0, -3.0, 1.1], [24.0, -1.8, 1.25], [27.0, -3.2, 1.0]]) { const t = group(x, 0, z); add(cyl(0.16 * s, 0.24 * s, 2.0 * s, 8), '#6a4a32', 0, 1.0 * s, 0, t); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28; add(sph(0.7 * s, 12, 10), Wd.seasonM, Math.cos(a) * 0.5 * s, (2.1 + (k % 3) * 0.28) * s, Math.sin(a) * 0.45 * s, t); } add(sph(0.8 * s, 12, 10), Wd.seasonM, 0, 2.7 * s, 0, t); Wd.trees.push(t); }
  Wd.petals = []; for (let i = 0; i < 40; i++) Wd.petals.push(add(sph(0.045, 5, 4), toon({ color: '#ffc4d4', roughness: 1 }), 0, -50, 0, scene, { cast: false }));
  Wd.snow = []; for (let i = 0; i < 50; i++) Wd.snow.push(add(sph(0.04, 5, 4), toon({ color: '#ffffff', roughness: 1 }), 0, -50, 0, scene, { cast: false }));
  Wd.snowCap = add(new THREE.BoxGeometry(60, 0.06, 4.2), toon({ color: '#f4f8ff', roughness: 1 }), 14, 0.03, -0.1, scene, { cast: false }); Wd.snowCap.visible = false;

  // ---------- helpers ----------
  const wallBox = (x0, x1, y0, y1, z0, z1, mat) => { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), p = g.attributes.position, uv = g.attributes.uv, n = g.attributes.normal; const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2; for (let i = 0; i < p.count; i++) { const wx = p.getX(i) + cx, wy = p.getY(i) + cy, wz = p.getZ(i) + cz, nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i)); if (nx > 0.5) uv.setXY(i, wz / 3, wy / 3); else if (ny > 0.5) uv.setXY(i, wx / 3, wz / 3); else uv.setXY(i, wx / 3, wy / 3); } return add(g, mat, cx, cy, cz, scene); };
  const tileM = toon({ color: '#3f4a58', roughness: 0.7 }), tileTex = S.roofMat ? S.roofMat('#3f4a58') : tileM;
  const roofSlab = (x0, x1, zE, zR, yE, yR, m) => { const dz = zR - zE, dy = yR - yE, len = Math.hypot(dz, dy), g = new THREE.BoxGeometry(x1 - x0, 0.16, len); const r = add(g, m, (x0 + x1) / 2, (yE + yR) / 2 + 0.08, (zE + zR) / 2, scene); r.rotation.x = Math.atan2(-dy, dz); return r; };
  const gableRoof = (x0, x1, zF, zBk, yE, yR, m) => { const zM = (zF + zBk) / 2; roofSlab(x0, x1, zF, zM, yE, yR, m); roofSlab(x0, x1, zBk, zM, yE, yR, m); const P = S.parts(); P.box(x1 - x0 + 0.3, 0.18, 0.3, (x0 + x1) / 2, yR + 0.14, zM, '#2a313c'); for (const x of [x0 + 0.1, x1 - 0.1]) { P.box(0.16, 0.34, 0.34, x, yE + 0.02, zF, '#2a313c'); P.box(0.16, 0.34, 0.34, x, yE + 0.02, zBk, '#2a313c'); } add(P.build(), vc, 0, 0, 0, scene); };

  // ---------- A: the lord's hall (x -13..-1): raised wood floor, tatami, shoji back wall, sword rack, banner, dinner table, crib, the painted screen ----------
  const woodM = toon({ color: '#8a5a32', roughness: 0.8 }), plasterM = S.wallMat('plaster', '#e8dfc8');
  add(new THREE.BoxGeometry(12, FH, 5.2), woodM, -7, FH / 2, -0.1, scene);
  { const [c, g] = cv(256, 256); g.fillStyle = '#c8c28a'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#8a8456'; g.lineWidth = 3; for (let i = 0; i <= 256; i += 128) { g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke(); } for (let k = 0; k < 300; k++) { g.fillStyle = `rgba(110,100,50,${0.05 + Math.random() * 0.1})`; g.fillRect(Math.random() * 256, Math.random() * 256, 1.5, 6); } const tm = texM(c, 6, 2.2); add(new THREE.BoxGeometry(11.6, 0.03, 4.8), tm, -7, FH + 0.015, -0.1, scene, { cast: false }); }
  wallBox(-13, -1, FH, 3.7, ZB - 0.1, ZB + 0.1, plasterM);
  { const P = S.parts(); const wd = '#4a3022';
    for (let x = -13; x <= -1; x += 1.5) P.box(0.16, 3.4, 0.2, x, FH + 1.7, ZB + 0.15, wd); P.box(12, 0.18, 0.22, -7, 3.6, ZB + 0.15, wd).box(12, 0.14, 0.22, -7, FH + 0.07, ZB + 0.15, wd).box(12, 0.1, 0.22, -7, 2.5, ZB + 0.15, wd);
    for (let x = -12.25; x < -1; x += 1.5) { P.box(1.34, 1.0, 0.04, x, FH + 2.1, ZB + 0.11, '#f7f2e2'); for (let k = -3; k <= 3; k++) P.box(0.02, 1.0, 0.05, x + k * 0.19, FH + 2.1, ZB + 0.12, '#8a6a44'); P.box(1.34, 0.02, 0.05, x, FH + 2.1, ZB + 0.12, '#8a6a44'); }
    // lower shoji doors (two sliding panels open on the left half)
    for (let x = -12.25; x < -7; x += 1.5) { P.box(1.3, 1.5, 0.04, x, FH + 0.85, ZB + 0.11, '#f7f2e2'); for (let k = -2; k <= 2; k++) P.box(0.02, 1.5, 0.05, x + k * 0.26, FH + 0.85, ZB + 0.12, '#8a6a44'); for (let k = -2; k <= 2; k++) P.box(1.3, 0.02, 0.05, x, FH + 0.85 + k * 0.3, ZB + 0.12, '#8a6a44'); }
    // the sword rack (two swords hang; one hook is empty), a crest banner, lanterns, cushions, the dinner table, a crib
    P.box(1.8, 0.1, 0.1, -4.5, FH + 1.0, ZB + 0.3, '#4a3022').box(1.8, 0.1, 0.1, -4.5, FH + 1.5, ZB + 0.3, '#4a3022').box(0.1, 1.3, 0.1, -5.35, FH + 1.2, ZB + 0.3, '#4a3022').box(0.1, 1.3, 0.1, -3.65, FH + 1.2, ZB + 0.3, '#4a3022');
    P.box(1.5, 0.04, 0.05, -4.9, FH + 1.62, ZB + 0.3, '#c9a03a', [0, 0, 0.0]); P.box(0.05, 0.04, 0.05, -4.1, FH + 1.62, ZB + 0.3, '#c9a03a');
    P.box(1.0, 1.4, 0.04, -2.6, FH + 2.3, ZB + 0.18, '#a8302c'); P.add(cyl(0.3, 0.3, 0.05, 20), -2.6, FH + 2.3, ZB + 0.21, '#f6f1e6', [Math.PI / 2, 0, 0]); P.add(cyl(0.15, 0.15, 0.06, 20), -2.6, FH + 2.3, ZB + 0.23, '#a8302c', [Math.PI / 2, 0, 0]);
    for (const x of [-9, -5.3]) { P.add(cyl(0.02, 0.02, 0.5, 6), x, 3.4, ZB + 0.6, '#4a3022'); P.add(cyl(0.25, 0.25, 0.5, 14), x, 3.0, ZB + 0.6, '#c62f36'); }
    for (const [x, z, c] of [[-4.1, -1.95, '#2a5fae'], [-3.2, -1.95, '#a8302c'], [-2.3, -1.95, '#6a7a5a']]) P.box(0.7, 0.1, 0.7, x, FH + 0.05, z, c);
    P.box(3.0, 0.4, 1.0, -3.2, FH + 0.4, -1.1, '#5a3a24').box(3.1, 0.06, 1.1, -3.2, FH + 0.63, -1.1, '#7a5232');
    
    add(P.build(), vc, 0, 0, 0, scene); }
  Wd.swordRack = group(0, 0, 0); { const m = toon({ color: '#2e2a33' }); for (const [x, len, c] of [[-5.1, 0.95, '#dfe6ee'], [-4.6, 0.55, '#c9a571']]) { const s = group(x, FH + 1.45, ZB + 0.36, Wd.swordRack); if (len < 0.6) Wd.rackSmall = s; add(box(0.05, len, 0.05), c, 0, -len / 2 - 0.1, 0, s); add(box(0.09, 0.16, 0.07), m, 0, -0.05, 0, s); add(box(0.1, 0.03, 0.08), '#c9a03a', 0, -0.14, 0, s); } }
  Wd.dishes = group(-3.2, FH + 0.66, -1.1); { for (const [x, z, c] of [[-1.0, 0.15, '#f6f1e6'], [-0.45, -0.1, '#c62f36'], [0.1, 0.12, '#f4d35e'], [0.7, -0.05, '#8aa85c'], [1.2, 0.1, '#f6f1e6']]) { add(cyl(0.16, 0.1, 0.1, 14), c, x, 0.05, z, Wd.dishes); add(sph(0.12, 8, 6), ['#e8b860', '#8a3a2a', '#f6f1e6'][Math.abs(Math.round(x * 3)) % 3], x, 0.12, z, Wd.dishes).scale.y = 0.6; } Wd.dishes.visible = false; }
  Wd.hammer3d = group(10.2, 1.02, -2.45); { add(box(0.07, 0.5, 0.07), '#8a5a32', 0, 0, 0, Wd.hammer3d).rotation.z = Math.PI / 2; add(box(0.14, 0.12, 0.14), '#6a7480', 0.22, 0, 0, Wd.hammer3d); }
  Wd.katDrop = group(4.5, 0.05, 0.9); { add(box(1.0, 0.03, 0.05), '#dfe6ee', 0.5, 0, 0, Wd.katDrop); add(box(0.3, 0.05, 0.06), '#2e2a33', -0.1, 0, 0, Wd.katDrop); add(box(0.04, 0.1, 0.1), '#c9a03a', 0.03, 0, 0, Wd.katDrop); Wd.katDrop.rotation.y = 0.4; Wd.katDrop.visible = false; }
  Wd.crib = group(-7.4, FH, -0.6); { const P = S.parts(); P.add(sph(0.62, 14, 8), 0, 0.2, 0, '#c9a571', [0, 0, 0], [1, 0.55, 0.8]); P.box(0.9, 0.12, 0.6, 0, 0.1, 0, '#e8d8b8'); P.box(0.7, 0.06, 0.4, 0.0, 0.2, 0.05, '#2a5fae'); for (const s of [-1, 1]) P.box(0.06, 0.5, 0.06, s * 0.55, 0.28, 0, '#8a5a32'); add(P.build(), vc, 0, 0, 0, Wd.crib); }
  // the prophecy screen: three painted panels on a folding screen (a sword that snaps, burned hands, a dark figure with a sword)
  const scr = (() => { const [c, g] = cv(1536, 768); const bg = (x0, col) => { g.fillStyle = col; g.fillRect(x0, 0, 512, 768); const r = PAINT.rng(x0); for (let k = 0; k < 700; k++) { g.fillStyle = `rgba(120,90,40,${0.04 + r() * 0.07})`; g.fillRect(x0 + r() * 512, r() * 768, 6, 1.5); } };
    bg(0, '#e9d7a0'); bg(512, '#e9d7a0'); bg(1024, '#e9d7a0'); g.lineCap = 'round'; g.lineJoin = 'round';
    // panel 1: lord with a snapped sword under a moon
    g.fillStyle = '#d8b878'; g.beginPath(); g.arc(380, 160, 80, 0, 7); g.fill(); g.fillStyle = '#2e2a33'; g.beginPath(); g.moveTo(180, 740); g.lineTo(210, 360); g.lineTo(300, 340); g.lineTo(330, 740); g.fill(); g.beginPath(); g.arc(255, 290, 60, 0, 7); g.fill(); g.fillStyle = '#a8302c'; g.fillRect(185, 470, 140, 26);
    g.strokeStyle = '#6a7480'; g.lineWidth = 14; g.beginPath(); g.moveTo(330, 520); g.lineTo(420, 380); g.stroke(); g.lineWidth = 9; g.beginPath(); g.moveTo(440, 340); g.lineTo(470, 230); g.stroke(); g.strokeStyle = '#a8302c'; g.lineWidth = 5; g.beginPath(); g.moveTo(425, 372); g.lineTo(445, 345); g.stroke();
    // panel 2: burned hands gripping a glowing blade over an anvil, sparks
    g.fillStyle = '#c0553a'; g.beginPath(); g.arc(768, 360, 230, 0, 7); g.fill(); g.fillStyle = '#e8903a'; g.beginPath(); g.arc(768, 360, 160, 0, 7); g.fill(); g.fillStyle = '#2e2a33'; g.fillRect(640, 560, 260, 70); g.fillRect(690, 630, 160, 110); g.strokeStyle = '#ffd23a'; g.lineWidth = 22; g.beginPath(); g.moveTo(600, 540); g.lineTo(940, 500); g.stroke(); g.fillStyle = '#e0b090'; g.beginPath(); g.ellipse(740, 530, 50, 36, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(850, 520, 50, 36, 0, 0, 7); g.fill(); g.strokeStyle = '#3a2a24'; g.lineWidth = 6; g.stroke();
    for (let k = 0; k < 26; k++) { g.fillStyle = k % 2 ? '#ffd23a' : '#fff4c8'; g.beginPath(); g.arc(640 + (k * 83 % 260), 220 + (k * 47 % 280), 6 + k % 5, 0, 7); g.fill(); }
    // panel 3: a dark figure with a raised sword before a gate
    g.fillStyle = '#4a4f58'; g.fillRect(1090, 520, 80, 230); g.fillRect(1370, 520, 80, 230); g.fillStyle = '#3a2a24'; g.fillRect(1060, 500, 420, 36); g.fillStyle = '#5a1f1c'; g.fillRect(1170, 560, 200, 190);
    g.fillStyle = '#1e1714'; g.beginPath(); g.moveTo(1230, 740); g.lineTo(1250, 400); g.lineTo(1320, 400); g.lineTo(1340, 740); g.fill(); g.beginPath(); g.arc(1285, 350, 48, 0, 7); g.fill(); g.strokeStyle = '#dfe6ee'; g.lineWidth = 10; g.beginPath(); g.moveTo(1330, 430); g.lineTo(1420, 170); g.stroke(); g.fillStyle = '#c62f36'; g.beginPath(); g.arc(1270, 346, 8, 0, 7); g.fill(); g.beginPath(); g.arc(1300, 346, 8, 0, 7); g.fill();
    g.strokeStyle = 'rgba(70,40,20,.5)'; g.lineWidth = 5; for (const x of [0, 512, 1024]) g.strokeRect(x + 14, 14, 484, 740); return tex(c, 1, 1); })();
  Wd.screen = group(-10.6, FH, ZB + 0.55); { for (let k = 0; k < 3; k++) { const p = group(-1.0 + k * 1.0, 0, 0, Wd.screen); p.rotation.y = (k % 2 ? 1 : -1) * 0.38; const m = toon({ color: '#ffffff', map: null }); const pm = new THREE.MeshStandardMaterial({ map: scr, roughness: 0.9 }); const geo = new THREE.BoxGeometry(1.0, 1.9, 0.05); const uv = geo.attributes.uv, nrm = geo.attributes.normal; for (let i = 0; i < uv.count; i++) if (nrm.getZ(i) > 0.5) uv.setXY(i, (uv.getX(i) + k) / 3, uv.getY(i)); else uv.setXY(i, 0.01, 0.01); const mesh = add(geo, pm, 0, 0.99, 0, p); add(box(1.06, 0.06, 0.08), '#4a3022', 0, 1.94, 0, p); add(box(1.06, 0.06, 0.08), '#4a3022', 0, 0.04, 0, p); } }
  // hall walls + roof: left/right wall, ceiling, gable roof (tiles), eaves
  wallBox(-13.1, -12.9, FH, 3.7, ZB, 2.5, plasterM); wallBox(-1.1, -0.9, FH, 3.7, ZB, 1.0, plasterM);
  add(new THREE.BoxGeometry(12.6, 0.2, 5.4), woodM, -7, 3.8, -0.1, scene);
  gableRoof(-13.6, -0.4, 3.0, -3.2, 3.8, 5.2, tileTex);
  { const P = S.parts(); P.box(12.6, 0.4, 0.2, -7, 3.5, 2.5, '#4a3022').box(12.6, 0.14, 0.24, -7, 3.2, 2.5, '#8a5a32'); for (const x of [-12.9, -1.0]) P.box(0.22, 3.4, 0.22, x, FH + 1.7, 2.5, '#4a3022'); add(P.build(), vc, 0, 0, 0, scene); }
  Wd.lanternLights = [];
  // ---------- B: the walled gatehouse (x -1..7.4): wall, gate leaves, stairs, walkway with merlons, balcony tower ----------
  const wallM = S.wallMat('plaster', '#efe9d8'), stoneM = S.wallMat('plaster', '#8a8a82');
  wallBox(-1, 2.3, 0, 2.4, -2.85, -2.35, wallM); wallBox(5.7, 7.4, 0, 2.4, -2.85, -2.35, wallM); wallBox(2.3, 5.7, 2.8, 3.1, -2.85, -2.35, wallM);
  { const P = S.parts(); P.box(8.6, 0.12, 0.7, 3.2, 2.46, -2.6, '#4a5560'); for (let x = -0.8; x < 7.3; x += 0.55) { if (x > 2.0 && x < 5.9) continue; P.box(0.34, 0.45, 0.3, x, 2.72, -2.42, '#efe9d8').box(0.4, 0.07, 0.36, x, 2.97, -2.42, '#4a5560'); }
    P.box(0.34, 3.1, 0.55, 2.15, 1.55, -2.6, '#4a3022').box(0.34, 3.1, 0.55, 5.85, 1.55, -2.6, '#4a3022'); P.box(4.2, 0.3, 0.7, 4.0, 3.1, -2.6, '#4a3022');
    // gatehouse tower: second floor with a balcony and a roof
    P.box(4.6, 1.5, 0.7, 4.0, 3.9, -2.6, '#efe9d8'); for (const x of [1.9, 6.1]) P.box(0.2, 1.7, 0.3, x, 3.9, -2.2, '#4a3022'); P.box(4.8, 0.1, 0.9, 4.0, 3.16, -2.3, '#4a3022'); for (let x = 1.9; x <= 6.1; x += 0.35) P.box(0.05, 0.45, 0.05, x, 3.45, -1.8, '#4a3022'); P.box(4.4, 0.07, 0.07, 4.0, 3.7, -1.8, '#4a3022');
    P.box(1.8, 1.0, 0.04, 4.0, 4.05, -2.2, '#2a2220');
    // stairs up to the wall top (front of the left wall), planks on the walkway
    for (let k = 0; k < 8; k++) P.box(0.5, 0.3 * (k + 1), 0.8, -0.7 + k * 0.4, 0.15 * (k + 1), -1.9, '#8a7a5a');
    add(P.build(), vc, 0, 0, 0, scene); }
  gableRoof(1.2, 6.8, -1.6, -3.4, 4.6, 5.8, tileTex);
  Wd.gateL = group(2.3, 0, -2.5); Wd.gateR = group(5.7, 0, -2.5);
  for (const [g, s] of [[Wd.gateL, 1], [Wd.gateR, -1]]) { const m = toon({ color: '#5a3a24', roughness: 0.8 }); add(box(1.7, 2.8, 0.14), m, s * 0.85, 1.4, 0, g); const P = S.parts(); for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) P.add(sph(0.045, 6, 5), s * (0.2 + i * 0.4), 0.3 + j * 0.55, 0.09, '#2e2a33'); P.box(1.7, 0.1, 0.18, s * 0.85, 0.6, 0, '#2e2a33').box(1.7, 0.1, 0.18, s * 0.85, 2.2, 0, '#2e2a33'); add(P.build(), vc, 0, 0, 0, g); }
  Wd.gateOpen = 1; Wd.setGate = (k) => { Wd.gateL.rotation.y = Math.PI / 2 * k; Wd.gateR.rotation.y = -Math.PI / 2 * k; };
  // courtyard seen through the open gate: a stone path + a lantern so it isn't empty
  { const P = S.parts(); P.box(3.2, 0.06, 4, 4, 0.03, -4.6, '#a89a7a'); P.box(0.3, 1.6, 0.3, 2.6, 0.8, -4.4, '#8a8a82').box(0.5, 0.4, 0.5, 2.6, 1.7, -4.4, '#f4d35e'); P.box(0.6, 0.12, 0.6, 2.6, 2.0, -4.4, '#4a5560'); add(P.build(), vc, 0, 0, 0, scene); }
  // ---------- C: the smithy (x 8..13.8): dirt floor, back wall, side walls, tiled roof; furnace, anvil, bellows, barrel, rack ----------
  { const wd = S.wallMat('timber', '#cdb48a'); wallBox(8, 13.8, 0, 3.2, ZB - 0.1, ZB + 0.1, wd);  add(new THREE.BoxGeometry(6.2, 0.2, 4.6), toon({ color: '#4a3022' }), 10.9, 3.3, -0.55, scene); }
  add(new THREE.BoxGeometry(5.8, 0.1, 4.3), toon({ color: '#6a5a44', roughness: 1 }), 10.9, 0.02, -0.55, scene, { cast: false });
  gableRoof(7.5, 14.3, 2.2, -3.2, 3.4, 4.7, tileTex);
  { const P = S.parts(); for (const x of [8.1, 13.6]) P.box(0.22, 3.1, 0.22, x, 1.55, 1.55, '#4a3022').box(0.22, 3.1, 0.22, x, 1.55, -2.6, '#4a3022'); P.box(5.8, 0.3, 0.2, 10.9, 3.0, 1.55, '#4a3022');
    P.box(0.9, 0.6, 0.9, 9.2, 0.3, -2.0, '#6a6f7a');  // anvil log (stone) placed below with the anvil group
    P.box(1.8, 1.5, 0.9, 12.3, 0.75, -2.2, '#6a6a64').box(1.3, 0.3, 0.7, 12.3, 1.6, -2.2, '#4a4a46').box(0.5, 2.0, 0.5, 12.3, 2.6, -2.35, '#4a4a46'); P.box(1.0, 0.6, 0.05, 12.3, 0.9, -1.72, '#1e1714');
    P.add(cyl(0.38, 0.34, 0.8, 14), 13.3, 0.4, -1.4, '#7a5232').add(cyl(0.38, 0.38, 0.05, 14), 13.3, 0.82, -1.4, '#4a90b8'); P.box(1.6, 0.06, 0.4, 10.2, 1.55, ZB + 0.3, '#4a3022'); for (let k = 0; k < 5; k++) P.box(0.06, 0.5 + (k % 2) * 0.2, 0.06, 9.5 + k * 0.3, 1.2, ZB + 0.28, '#6a7480');
    P.box(0.8, 0.5, 0.6, 8.6, 0.25, -1.2, '#2e2a33'); for (let k = 0; k < 8; k++) P.add(sph(0.08, 6, 5), 8.4 + (k % 4) * 0.15, 0.55, -1.3 + (k % 2) * 0.2, '#1e1714'); P.box(1.2, 0.08, 0.7, 10.2, 0.95, ZB + 0.5, '#8a5a32').box(0.1, 0.9, 0.1, 9.7, 0.45, ZB + 0.6, '#4a3022').box(0.1, 0.9, 0.1, 10.7, 0.45, ZB + 0.6, '#4a3022');
    add(P.build(), vc, 0, 0, 0, scene); }
  Wd.anvil = group(9.2, 0.6, -2.0); { const m = toon({ color: '#9aa3ad', metalness: 0.6, roughness: 0.35 }); add(box(0.9, 0.22, 0.4), m, 0, 0.3, 0, Wd.anvil); add(box(0.5, 0.2, 0.3), m, 0, 0.1, 0, Wd.anvil); add(new THREE.ConeGeometry(0.15, 0.3, 8), m, 0.6, 0.3, 0, Wd.anvil).rotation.z = -Math.PI / 2; }
  Wd.bellows = group(11.2, 0.5, -2.1); { add(box(0.9, 0.3, 0.5), '#8a5a32', 0, 0.15, 0, Wd.bellows); Wd.bellowsTop = add(box(0.85, 0.2, 0.45), '#c9a571', 0, 0.42, 0, Wd.bellows); }
  const glowM = toon({ color: '#ff9a40', emissive: '#ff5a20', emissiveIntensity: 0.0 }); glowM.userData.bloomK = 0.5; Wd.glowM = glowM; add(box(0.9, 0.35, 0.04), glowM, 12.3, 0.95, -1.69, scene, { cast: false, noink: true });
  Wd.forgeLight = new THREE.PointLight('#ff8a40', 0, 6, 2); Wd.forgeLight.position.set(11.6, 1.3, -1.0); scene.add(Wd.forgeLight);
  // the hot blade on the anvil: a long blade box whose colour glows; and the pieces on the ground
  Wd.hotM = toon({ color: '#dfe6ee', emissive: '#ff6a20', emissiveIntensity: 0.0, metalness: 0.5, roughness: 0.4 }); Wd.hotM.userData.bloomK = 0.5;
  Wd.pieceA = group(9.2, 0.97, -2.0); add(box(0.55, 0.045, 0.06), Wd.hotM, -0.15, 0.0, 0, Wd.pieceA); add(box(0.2, 0.06, 0.07), '#2e2a33', -0.5, 0.0, 0, Wd.pieceA); Wd.pieceA.visible = false;
  Wd.pieceB = group(9.2, 0.97, -2.0); add(box(0.45, 0.045, 0.06), Wd.hotM, 0.35, 0.0, 0, Wd.pieceB); Wd.pieceB.visible = false;
  Wd.newBlade = group(9.2, 0.97, -2.0); add(box(1.15, 0.045, 0.06), Wd.hotM, 0.0, 0.0, 0, Wd.newBlade); add(box(0.25, 0.06, 0.07), '#2e2a33', -0.7, 0.0, 0, Wd.newBlade); add(box(0.05, 0.12, 0.12), '#c9a03a', -0.58, 0.0, 0, Wd.newBlade); Wd.newBlade.visible = false;
  // father's sword: a shard (the tip) and the stub (hilt part) that land on the road
  Wd.tipShard = group(1.5, 0.05, 0.4); add(box(0.5, 0.03, 0.05), '#dfe6ee', 0, 0, 0, Wd.tipShard); Wd.tipShard.visible = false;
  Wd.stubFather = group(1.0, 0.05, 0.6); add(box(0.22, 0.05, 0.06), '#2e2a33', -0.2, 0, 0, Wd.stubFather); add(box(0.3, 0.03, 0.05), '#dfe6ee', 0.0, 0, 0, Wd.stubFather); Wd.stubFather.visible = false;
  Wd.shardD = group(0, -50, 0); add(box(0.6, 0.03, 0.05), '#dfe6ee', 0, 0, 0, Wd.shardD); Wd.shardD.visible = false;
  Wd.pants = []; for (let i = 0; i < 6; i++) { const g = group(0, -50, 0); add(box(0.34, 0.05, 0.3), ['#6a4a32', '#3b3f52', '#5a6a4a', '#7a3a3a', '#4a4a5a', '#8a7a4a'][i], 0, 0.02, 0, g); add(box(0.13, 0.05, 0.3), ['#6a4a32', '#3b3f52', '#5a6a4a', '#7a3a3a', '#4a4a5a', '#8a7a4a'][i], 0.12, 0.02, 0.18, g).rotation.y = 0.5; g.visible = false; Wd.pants.push(g); }
  Wd.sparks = []; for (let i = 0; i < 34; i++) Wd.sparks.push(add(sph(0.035, 6, 4), toon({ color: '#ffd23a', emissive: '#ffb020', emissiveIntensity: 2 }), 0, -50, 0, scene, { cast: false }));
  Wd.dust = []; Wd.letter = null;
  const smokeTex = (() => { const [c, g] = cv(128, 128); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.5, 'rgba(240,244,248,0.55)'); gr.addColorStop(1, 'rgba(236,240,244,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return tex(c); })();
  const sprite = (op, col = '#f4f6f8') => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, opacity: op, color: col })); sp.position.set(0, -50, 0); scene.add(sp); return sp; };
  Wd.sprite = sprite; Wd.smoke = []; for (let i = 0; i < 14; i++) Wd.smoke.push(sprite(0.4, '#cfd3d8')); Wd.steam = []; for (let i = 0; i < 10; i++) Wd.steam.push(sprite(0.5, '#ffffff'));
  Wd.hit = []; for (let i = 0; i < 3; i++) { const m = new THREE.MeshBasicMaterial({ color: '#fff4c8', transparent: true, opacity: 0, depthWrite: false, toneMapped: false }); Wd.hit.push(add(new THREE.TorusGeometry(1, 0.03, 6, 28), m, 0, -50, 0, scene, { cast: false, noink: true })); }
  Wd.tick = (t) => S.tick(t);
  return Wd;
})();
