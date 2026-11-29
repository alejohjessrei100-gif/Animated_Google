// "How a Spoon Becomes the Escape From Alcatraz" (Gus). One long dollhouse (open front) the camera flies along:
// Gus's cell + Steve's cell + corridor, the barbershop, the laundry workshop, then the pier, the foggy bay, a seagull.
// Every room has floor, back wall, side walls and a ceiling slab. No text signs.
window.WORLD = (() => {
  const E = ENGINE, { add, box, group, toon, texM, scene } = E;
  const S = SCENERY.create(17), Wd = { S, life: S.life }; const R = S.R, { cyl, sph, cv, tex } = S;
  S.backdrop(); S.clouds({ n: 24, y0: 9, dy: 1.7, spread: 120 });
  const ZB = -2.7, XL = -9, XR = 22.6, WH = 3.6, ZF = 1.9, ZC = 0.25;
  Wd.ZB = ZB;
  const vc = S.vcM;
  // ---------- outside: the rock island, the bay (animated), ice, a far searchlight tower ----------
  const rockM = toon({ color: '#8d9078', roughness: 0.95 });
  add(new THREE.BoxGeometry(90, 1, 30), rockM, -20, -0.52, -8, scene, { cast: false });
  for (let k = 0; k < 18; k++) { const b = add(sph(0.5 + R() * 0.7, 10, 8), ['#6f8a4a', '#7d9a52', '#8aa85c'][k % 3], -30 + k * 3.2 + R(), 0.1, -7 - R() * 6, scene, { cast: false }); b.scale.y = 0.6; }
  const wg = new THREE.PlaneGeometry(300, 170, 80, 48); wg.rotateX(-Math.PI / 2); const wb = wg.attributes.position.array.slice();
  Wd.waterM = toon({ color: '#3f86b4', roughness: 0.22, metalness: 0.1 }); add(wg, Wd.waterM, 40, -0.32, -30, scene, { cast: false });
  Wd.life.push((t) => { const p = wg.attributes.position; for (let i = 0; i < p.count; i++) { const x = wb[i * 3] + 40, z = wb[i * 3 + 2] - 30; p.setY(i, Math.sin(x * 0.5 + t * 1.2) * 0.05 + Math.cos(z * 0.4 + t * 0.9) * 0.05); } p.needsUpdate = true; wg.computeVertexNormals(); });
  Wd.floes = []; for (let k = 0; k < 12; k++) { const f = add(sph(0.5 + R() * 0.5, 10, 6), toon({ color: '#eaf6ff', roughness: 0.3 }), 27.5 + k * 3.3 + R() * 2, -0.25, -9 + R() * 11, scene, { cast: false }); f.scale.set(1.5, 0.28, 1.1); f.userData.b = [f.position.x, f.position.z, k]; Wd.floes.push(f); }
  Wd.life.push((t) => { for (const f of Wd.floes) { const [x, z, k] = f.userData.b; f.position.y = -0.24 + Math.sin(t * 1.1 + k) * 0.03; f.rotation.y = k + Math.sin(t * 0.3 + k) * 0.1; } });
  // searchlight tower on a far rock
  { const T = group(33, 0, -13); add(sph(2.2, 12, 8), '#7a7d6a', 0, -0.4, 0, T).scale.y = 0.6; const P = S.parts(); for (const [x, z] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) P.box(0.12, 5.0, 0.12, x * 0.9, 2.5, z * 0.9, '#6a6f7a'); for (const y of [1.2, 2.6, 4.0]) P.box(1.5, 0.08, 1.5, 0, y, 0, '#6a6f7a'); P.box(2.0, 0.9, 2.0, 0, 5.4, 0, '#8a8f98').box(2.3, 0.14, 2.3, 0, 5.95, 0, '#4a4f58').box(2.1, 0.5, 0.05, 0, 5.4, 1.03, '#bfe4f6'); add(P.build(), vc, 0, 0, 0, T);
    const lm = toon({ color: '#fff4c8', emissive: '#ffe9a0', emissiveIntensity: 1.6 }); lm.userData.bloomK = 0.5; add(sph(0.3, 10, 8), lm, 0, 5.4, 1.15, T, { cast: false }); }
  // a beam is a long soft cone (additive); aim it with Wd.aim(beam, from, to)
  const beamGeo = (len, rad) => { const g = new THREE.ConeGeometry(rad, len, 20, 1, true); g.translate(0, -len / 2, 0); return g; };
  const mkBeam = (len, rad, op) => { const g = new THREE.Group(); const m = new THREE.Mesh(beamGeo(len, rad), new THREE.MeshBasicMaterial({ color: '#fff4c8', transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.userData.noink = true; g.add(m); g.position.set(0, -50, 0); scene.add(g); g.userData.m = m; return g; };
  Wd.aim = (b, a, c, k = 1) => { b.position.set(a[0], a[1], a[2]); b.lookAt(c[0], c[1], c[2]); b.userData.m.material.opacity = b.userData.op * k; b.visible = k > 0.01; };
  Wd.tower = mkBeam(14, 2.6, 0.12); Wd.tower.userData.op = 0.12; Wd.beams = [mkBeam(16, 0.9, 0.08), mkBeam(9, 0.7, 0.07), mkBeam(18, 1.4, 0.09)]; Wd.beams.forEach((b, i) => { b.userData.op = [0.08, 0.07, 0.09][i]; });
  Wd.life.push((t) => { const a = t * 0.35; Wd.aim(Wd.tower, [33, 5.4, -11.9], [33 + Math.sin(a) * 10, 0.3, -12 + 3 + Math.cos(a) * 8], 1); });

  // ---------- the building: concrete floor, back wall with barred windows, side walls, ceiling slab ----------
  const conc = (base, line) => { const [c, g] = cv(256, 256); g.fillStyle = base; g.fillRect(0, 0, 256, 256); const r = PAINT.rng(base.length + 3); for (let k = 0; k < 420; k++) { g.fillStyle = `rgba(${r() < 0.5 ? '40,40,36' : '240,238,226'},${0.05 + r() * 0.1})`; g.fillRect(r() * 256, r() * 256, 2 + r() * 4, 2 + r() * 3); } g.strokeStyle = line; g.lineWidth = 2; g.strokeRect(0, 0, 256, 256); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.stroke(); return c; };
  const floorM = texM(conc('#9d9a90', 'rgba(40,40,36,.35)'), 16, 3.2);
  add(new THREE.BoxGeometry(XR - XL, 0.2, ZF - ZB + 0.3), floorM, (XL + XR) / 2, -0.1, (ZF + ZB) / 2, scene);
  const wallBox = (x0, x1, y0, y1, mat, z = ZB, d = 0.24) => { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, d), p = g.attributes.position, uv = g.attributes.uv, n = g.attributes.normal; const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; for (let i = 0; i < p.count; i++) { const wx = p.getX(i) + cx, wy = p.getY(i) + cy, wz = p.getZ(i) + z, nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i)); if (nx > 0.5) uv.setXY(i, wz / 3, wy / 3); else if (ny > 0.5) uv.setXY(i, wx / 3, wz / 3); else uv.setXY(i, wx / 3, wy / 3); } return add(g, mat, cx, cy, z, scene); };
  const wCell = S.wallMat('plaster', '#aaa79a'), wBarb = S.wallMat('plaster', '#9bb7a4'), wWork = S.wallMat('plaster', '#b9a98a');
  const zoneOf = (x) => (x < 7.2 ? wCell : x < 14.5 ? wBarb : wWork);
  const WIN = [-5.0, 1.6, 10.8, 17.2]; { let x = XL; const cuts = [...WIN, XR + 5]; for (const wx of cuts) { const x1 = wx > XR ? XR : wx - 0.55; const slices = [XL, 7.2, 14.5, XR].filter((s) => s > x && s < x1); const edges = [x, ...slices, x1]; for (let k = 0; k < edges.length - 1; k++) wallBox(edges[k], edges[k + 1], 0, WH, zoneOf((edges[k] + edges[k + 1]) / 2)); if (wx > XR) break; wallBox(wx - 0.55, wx + 0.55, 0, 2.1, zoneOf(wx)); wallBox(wx - 0.55, wx + 0.55, 3.1, WH, zoneOf(wx)); x = wx + 0.55; } }
  { const P = S.parts(); for (const wx of WIN) { P.box(1.3, 0.08, 0.3, wx, 2.1, ZB + 0.1, '#7a7d72').box(1.3, 0.08, 0.3, wx, 3.1, ZB + 0.1, '#7a7d72'); for (let k = -2; k <= 2; k++) P.box(0.04, 1.0, 0.04, wx + k * 0.2, 2.6, ZB + 0.02, '#3b3f4a'); P.box(1.1, 0.04, 0.04, wx, 2.6, ZB + 0.02, '#3b3f4a'); }
    // skirting, ceiling beams, cell front bars (two door gaps), a bar partition between the cells
    P.box(XR - XL, 0.14, 0.1, (XL + XR) / 2, 0.07, ZB + 0.18, '#5a5a56'); for (let x = XL + 1.5; x < XR; x += 4.0) P.box(0.2, 0.22, ZF - ZB, x, WH - 0.12, (ZB + ZF) / 2, '#6a6a64');
    for (let x = XL + 0.14; x <= -0.2; x += 0.28) { if (x > -6.5 && x < -5.3) continue; P.box(0.035, 3.3, 0.035, x, 1.7, ZC, '#2f333c'); }
    P.box(16.2, 0.07, 0.07, -0.9, 3.35, ZC, '#2f333c').box(8.8, 0.07, 0.07, -4.6, 0.1, ZC, '#2f333c').box(8.8, 0.05, 0.05, -4.6, 1.0, ZC, '#2f333c');
    for (let z = ZB + 0.14; z < ZC; z += 0.28) P.box(0.035, 3.3, 0.035, 0.0, 1.7, z, '#2f333c'); P.box(0.07, 0.07, ZC - ZB, 0.0, 3.35, (ZB + ZC) / 2, '#2f333c').box(0.07, 0.05, ZC - ZB, 0.0, 1.0, (ZB + ZC) / 2, '#2f333c');
    add(P.build(), vc, 0, 0, 0, scene); }
  add(new THREE.BoxGeometry(0.24, WH, ZF - ZB + 0.3), wCell, XL, WH / 2, (ZB + ZF) / 2, scene);
  add(new THREE.BoxGeometry(0.2, WH, ZC - ZB), wCell, 7.2, WH / 2, (ZB + ZC) / 2, scene);                          // solid wall between Gus's cell and the barbershop
  { const m = wWork; add(new THREE.BoxGeometry(0.24, WH, 0.5), m, XR, WH / 2, ZB + 0.25, scene); add(new THREE.BoxGeometry(0.24, WH, 0.7), m, XR, WH / 2, ZF - 0.35, scene); add(new THREE.BoxGeometry(0.24, 0.6, ZF - ZB), m, XR, WH - 0.3, (ZB + ZF) / 2, scene); }   // big doorway to the pier
  add(new THREE.BoxGeometry(XR - XL + 0.5, 0.22, ZF - ZB + 0.5), wCell, (XL + XR) / 2, WH + 0.11, (ZB + ZF) / 2, scene);   // ceiling slab (the roof)
  { const P = S.parts(); P.box(XR - XL + 0.5, 0.5, 0.18, (XL + XR) / 2, WH - 0.1, ZF + 0.2, '#8a8a82').box(XR - XL + 0.5, 0.1, 0.24, (XL + XR) / 2, WH - 0.38, ZF + 0.2, '#4a4a46'); add(P.build(), vc, 0, 0, 0, scene); }
  Wd.lamps = []; for (let x = -7; x < XR; x += 4.2) { const l = group(x, WH - 0.1, 0.7); add(cyl(0.02, 0.02, 0.4, 6), '#3b3f4a', 0, 0.2, 0, l); add(new THREE.ConeGeometry(0.34, 0.24, 14, 1, true), toon({ color: '#3b4a42', side: THREE.DoubleSide }), 0, -0.1, 0, l); const bm = toon({ color: '#fff4c8', emissive: '#ffd27a', emissiveIntensity: 1.2 }); bm.userData.bloomK = 0.4; add(sph(0.09, 10, 8), bm, 0, -0.13, 0, l, { cast: false }); }

  // ---------- ZONE A: Gus's cell (x 0 .. 7.2) and Steve's cell (x -9 .. 0) ----------
  { const P = S.parts();
    // bunk against the back wall (x 5.2..7.0), shelf, clock bracket
    P.box(1.9, 0.06, 0.9, 6.1, 0.42, -2.2, '#4a4f58'); for (const [x, z] of [[5.2, -2.6], [7.0, -2.6], [5.2, -1.8], [7.0, -1.8]]) P.box(0.06, 0.42, 0.06, x, 0.21, z, '#4a4f58'); P.box(1.8, 0.14, 0.8, 6.1, 0.52, -2.2, '#8a8f7a').box(1.2, 0.07, 0.82, 6.5, 0.62, -2.2, '#6a7a5a').box(0.42, 0.1, 0.55, 5.45, 0.62, -2.2, '#f1ece0');
    P.box(1.5, 0.05, 0.3, 6.1, 1.8, ZB + 0.2, '#6a4a32'); for (let k = 0; k < 4; k++) P.box(0.1, 0.24 + (k % 2) * 0.06, 0.2, 5.6 + k * 0.28, 1.95, ZB + 0.2, ['#7a3a3a', '#3a5a7a', '#6a7a3a', '#8a6a3a'][k]);
    // sink and toilet on the back wall (x 1.5 and 2.5), a stool, a bucket
    P.box(0.6, 0.18, 0.4, 1.6, 1.0, ZB + 0.3, '#f4f1e8').box(0.1, 0.8, 0.1, 1.6, 0.5, ZB + 0.25, '#e8e4d8'); P.add(cyl(0.04, 0.04, 0.2, 8), 1.6, 1.25, ZB + 0.18, '#aab4c0'); P.add(cyl(0.2, 0.17, 0.4, 14), 2.7, 0.2, ZB + 0.45, '#f4f1e8'); P.box(0.4, 0.3, 0.2, 2.7, 0.65, ZB + 0.2, '#f4f1e8');
    P.add(cyl(0.2, 0.17, 0.3, 12), 4.4, 0.15, -0.3, '#7a8088'); P.box(0.4, 0.04, 0.4, 4.4, 0.34, -0.3, '#6a4a32');
    // tally marks on the wall: months of scratches
    for (let g = 0; g < 14; g++) { const gx = 3.0 + (g % 7) * 0.34, gy = 2.35 - Math.floor(g / 7) * 0.4; for (let k = 0; k < 4; k++) P.box(0.015, 0.22, 0.01, gx + k * 0.05, gy, ZB + 0.13, '#3a3a36'); P.box(0.22, 0.015, 0.01, gx + 0.08, gy, ZB + 0.14, '#3a3a36', [0, 0, 0.9]); }
    // Steve's cell: a cot, a stool, a blanket roll, a small rug
    P.box(1.9, 0.06, 0.9, -7.4, 0.4, -2.2, '#4a4f58'); for (const [x, z] of [[-8.3, -2.6], [-6.5, -2.6], [-8.3, -1.8], [-6.5, -1.8]]) P.box(0.06, 0.4, 0.06, x, 0.2, z, '#4a4f58'); P.box(1.8, 0.14, 0.8, -7.4, 0.5, -2.2, '#8a8f7a').box(1.2, 0.07, 0.82, -7.0, 0.6, -2.2, '#a05a4a').box(0.42, 0.1, 0.55, -8.0, 0.6, -2.2, '#f1ece0');
    P.add(cyl(0.2, 0.2, 0.46, 14), -3.8, 0.23, -1.0, '#6a4a32'); P.box(1.4, 0.02, 0.9, -4.0, 0.01, -1.2, '#7a4a3a');
    // the vacuum cleaner body (canister, wheels, hose); its lid is separate
    P.add(cyl(0.3, 0.3, 0.55, 16), 1.0, 0.42, -1.95, '#b03a36'); P.add(cyl(0.05, 0.05, 0.06, 8), 0.75, 0.05, -1.7, '#2b2f3d', [Math.PI / 2, 0, 0]); P.add(cyl(0.05, 0.05, 0.06, 8), 1.25, 0.05, -1.7, '#2b2f3d', [Math.PI / 2, 0, 0]); P.box(0.7, 0.06, 0.5, 1.0, 0.12, -1.9, '#4a4f58'); P.add(new THREE.TorusGeometry(0.28, 0.035, 8, 20, 3.8), 1.35, 0.4, -1.55, '#2b2f3d', [0, 1.2, 0]);
    add(P.build(), vc, 0, 0, 0, scene); }
  Wd.vacLid = group(1.0, 0.7, -1.95); { add(cyl(0.31, 0.31, 0.06, 16), '#c0443f', 0, 0.0, 0, Wd.vacLid); add(cyl(0.05, 0.05, 0.08, 8), '#2b2f3d', 0, 0.06, 0, Wd.vacLid); }
  Wd.motor3d = group(1.0, 0.72, -1.95); { const m = toon({ color: '#8a8f98', metalness: 0.5, roughness: 0.4 }); add(cyl(0.18, 0.18, 0.3, 14), m, 0, 0.1, 0, Wd.motor3d); add(cyl(0.2, 0.2, 0.05, 14), '#c62f36', 0, 0.28, 0, Wd.motor3d); add(cyl(0.04, 0.04, 0.2, 8), '#d8dde6', 0, -0.08, 0, Wd.motor3d); }
  Wd.drillDown = group(3.0, 0.08, -1.4); { const m = toon({ color: '#8a8f98', metalness: 0.5, roughness: 0.4 }); add(cyl(0.12, 0.12, 0.28, 12), m, 0, 0.1, 0, Wd.drillDown).rotation.z = Math.PI / 2; add(cyl(0.02, 0.02, 0.4, 6), '#d8dde6', 0.32, 0.1, 0, Wd.drillDown).rotation.z = Math.PI / 2; add(cyl(0.13, 0.13, 0.05, 12), '#c62f36', -0.16, 0.1, 0, Wd.drillDown).rotation.z = Math.PI / 2; Wd.drillDown.visible = false; }
  // the hole (grows as the spoon digs) and the cardboard grille (painted to match the wall)
  Wd.hole = group(3.4, 0, ZB + 0.12); { const P = S.parts(); for (let k = 0; k < 11; k++) { const a = k / 11 * Math.PI; P.add(sph(0.08 + (k % 3) * 0.03, 6, 5), Math.cos(a) * 0.42, 0.04 + Math.sin(a) * 0.5, 0.0, ['#8a867a', '#9d9a90', '#757266'][k % 3]); } add(P.build(), vc, 0, 0, 0, Wd.hole);
    const dm = new THREE.MeshBasicMaterial({ color: '#0d0b0c' }); const d = add(new THREE.CircleGeometry(0.46, 20), dm, 0, 0.1, 0.02, Wd.hole, { cast: false, noink: true }); d.scale.set(1, 0.9, 1); Wd.holeDark = d; }
  Wd.grille = group(4.9, 0, ZB + 0.14); { const cm = toon({ color: '#b48a56', roughness: 0.9 }); add(box(1.15, 1.15, 0.05), cm, 0, 0.62, 0, Wd.grille); for (let k = 0; k < 5; k++) add(box(1.0, 0.03, 0.02), '#8a6a3c', 0, 0.25 + k * 0.2, 0.03, Wd.grille);
    const pm = toon({ color: '#aaa79a', roughness: 0.95 }); Wd.paint = add(box(1.15, 1.15, 0.055), pm, 0, 0.62, 0.003, Wd.grille); Wd.paint.scale.x = 0.001; const pv = S.parts(); for (let k = 0; k < 5; k++) pv.box(0.95, 0.045, 0.02, 0, 0.25 + k * 0.2, 0.04, '#6f6c62'); for (const [x, y] of [[-0.5, 0.1], [0.5, 0.1], [-0.5, 1.12], [0.5, 1.12]]) pv.add(sph(0.025, 6, 5), x, y, 0.04, '#58574f'); Wd.paintDeco = add(pv.build(), vc, 0, 0, 0, Wd.grille); Wd.paintDeco.visible = false; }
  Wd.spoon3d = group(3.15, 0.03, -1.55); { const m = toon({ color: '#d8dde6', metalness: 0.8, roughness: 0.3 }); add(cyl(0.012, 0.012, 0.3, 6), m, 0, 0, 0, Wd.spoon3d).rotation.z = Math.PI / 2; add(sph(0.045, 8, 6), m, 0.17, 0, 0, Wd.spoon3d).scale.set(1.3, 0.35, 0.9); Wd.spoon3d.rotation.y = 0.5; Wd.spoon3d.visible = false; }
  Wd.accord3d = group(-3.8, 0.5, -1.0); { add(box(0.12, 0.34, 0.26), '#c62f36', -0.26, 0.17, 0, Wd.accord3d); add(box(0.12, 0.34, 0.26), '#c62f36', 0.26, 0.17, 0, Wd.accord3d); for (let k = 0; k < 6; k++) add(box(0.07, 0.3, 0.22), k % 2 ? '#f6f1e6' : '#d8d0c0', -0.18 + k * 0.072, 0.17, 0, Wd.accord3d); Wd.accord3d.visible = false; }
  Wd.dust = []; for (let i = 0; i < 14; i++) Wd.dust.push(null);   // filled below once sprites exist
  Wd.dustPile = add(sph(1, 10, 6), toon({ color: '#b9b6a8', roughness: 1 }), 3.4, 0.0, -2.1, scene, { cast: false }); Wd.dustPile.scale.set(0.2, 0.06, 0.12);
  Wd.bits = []; for (let i = 0; i < 28; i++) Wd.bits.push(add(sph(0.035, 6, 5), toon({ color: '#b9b6a8', roughness: 1 }), 0, -50, 0, scene, { cast: false }));
  // the wall clock: no numerals, just ticks; the hands spin on "eight hours"
  Wd.clock = group(6.0, 2.75, ZB + 0.16); { add(cyl(0.38, 0.38, 0.06, 28), '#3b3f4a', 0, 0, 0, Wd.clock).rotation.x = Math.PI / 2; add(cyl(0.33, 0.33, 0.07, 28), '#f6f1e6', 0, 0, 0.005, Wd.clock).rotation.x = Math.PI / 2; const P = S.parts(); for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; P.box(0.025, k % 3 ? 0.05 : 0.09, 0.02, Math.sin(a) * 0.28, Math.cos(a) * 0.28, 0.06, '#2b2f3d', [0, 0, -a]); } add(P.build(), vc, 0, 0, 0, Wd.clock);
    Wd.hHand = group(0, 0, 0.08, Wd.clock); add(box(0.04, 0.2, 0.02), '#2b2f3d', 0, 0.09, 0, Wd.hHand); Wd.mHand = group(0, 0, 0.1, Wd.clock); add(box(0.025, 0.3, 0.02), '#c62f36', 0, 0.13, 0, Wd.mHand); }
  // the dummy head: wrapped toilet paper, a soap nose, real hair; a lumpy blanket body. Shown in Gus's hands, then on the pillow.
  Wd.dummy = group(5.45, 0.69, -2.2); { const hd = add(sph(0.17, 16, 12), toon({ color: '#efe9dc', roughness: 0.9 }), 0, 0.17, 0, Wd.dummy); hd.scale.y = 1.15; add(box(0.07, 0.07, 0.1), '#f4f6f2', 0, 0.16, 0.16, Wd.dummy); const hr = add(new THREE.SphereGeometry(0.18, 14, 8, 0, Math.PI * 2, 0, 1.3), toon({ color: '#3b2a20', roughness: 1 }), 0, 0.2, -0.01, Wd.dummy); hr.scale.y = 1.15; for (const s of [-1, 1]) add(sph(0.025, 6, 5), '#2b2f3d', s * 0.06, 0.2, 0.15, Wd.dummy, { cast: false }); }
  Wd.hump = add(sph(0.3, 14, 10), toon({ color: '#6a7a5a', roughness: 1 }), 6.15, 0.66, -2.2, scene); Wd.hump.scale.set(2.3, 0.55, 1.35); Wd.hump.visible = false;
  // the barbershop soap / paper roll, and the scooped hair
  Wd.soap = add(box(0.18, 0.07, 0.11), toon({ color: '#f4f6f2', roughness: 0.4 }), 8.1, 1.05, -2.2, scene);
  Wd.tp = group(8.7, 1.1, -2.25); { add(cyl(0.1, 0.1, 0.12, 14), '#f6f1e6', 0, 0, 0, Wd.tp).rotation.x = Math.PI / 2; add(cyl(0.03, 0.03, 0.14, 8), '#8a6a3c', 0, 0, 0, Wd.tp).rotation.x = Math.PI / 2; }
  Wd.hairClumps = []; for (let i = 0; i < 24; i++) { const r = PAINT.rng(i + 40); const c = add(sph(0.07 + r() * 0.05, 8, 6), toon({ color: ['#3b2a20', '#1e1714', '#6a4a32', '#8a6a3a'][i % 4], roughness: 1 }), 8.9 + r() * 1.9, 0.03, -1.5 + r() * 1.2, scene, { cast: false }); c.scale.set(1.6, 0.4, 1.2); c.rotation.y = r() * 6; c.userData.h = [c.position.x, c.position.z]; Wd.hairClumps.push(c); }
  Wd.hairFly = []; for (let i = 0; i < 10; i++) Wd.hairFly.push(add(sph(0.05, 6, 5), toon({ color: '#3b2a20', roughness: 1 }), 0, -50, 0, scene, { cast: false }));

  // ---------- ZONE B: the barbershop (x 7.2 .. 14.5) ----------
  { const P = S.parts();
    P.box(2.6, 0.88, 0.6, 8.9, 0.46, -2.3, '#7a5232').box(2.7, 0.06, 0.7, 8.9, 0.93, -2.28, '#d8c8a0'); for (let k = 0; k < 3; k++) P.box(0.7, 0.5, 0.02, 8.1 + k * 0.8, 0.5, -1.99, '#5a3a24').add(sph(0.03, 6, 5), 8.1 + k * 0.8, 0.5, -1.96, '#c9a03a');
    P.box(2.4, 0.05, 0.3, 8.9, 2.0, ZB + 0.18, '#6a4a32'); for (let k = 0; k < 7; k++) P.add(cyl(0.07, 0.07, 0.22 + (k % 3) * 0.06, 10), 7.9 + k * 0.33, 2.15, ZB + 0.2, ['#9fe0ff', '#ffd27a', '#c0e0a0', '#f0a0a0'][k % 4]);
    // the barber chair: red leather, chrome post, footrest
    P.box(0.8, 0.14, 0.7, 12.0, 0.7, -1.4, '#a8302c').box(0.8, 0.8, 0.14, 12.0, 1.15, -1.75, '#a8302c').box(0.1, 0.1, 0.7, 11.55, 0.95, -1.4, '#c9ced6').box(0.1, 0.1, 0.7, 12.45, 0.95, -1.4, '#c9ced6'); P.add(cyl(0.07, 0.07, 0.6, 10), 12.0, 0.36, -1.4, '#c9ced6'); P.add(cyl(0.3, 0.34, 0.06, 16), 12.0, 0.03, -1.4, '#3b3f4a'); P.box(0.7, 0.05, 0.3, 12.0, 0.22, -0.9, '#c9ced6');
    // big mirror on the back wall behind the chair, a towel rail, a broom and a dustpan
    P.box(1.8, 1.5, 0.05, 12.0, 1.9, ZB + 0.15, '#6a4a32'); P.box(0.4, 1.0, 0.03, 13.4, 1.8, ZB + 0.14, '#f6f1e6'); P.add(cyl(0.015, 0.015, 1.3, 6), 13.9, 0.65, -2.4, '#6a4a32', [0, 0, 0.15]); P.box(0.4, 0.14, 0.06, 13.65, 0.08, -2.4, '#c9a03a', [0, 0, 0.15]);
    add(P.build(), vc, 0, 0, 0, scene); }
  { const gl = toon({ color: '#cfe8f2', emissive: '#7ab0c8', emissiveIntensity: 0.35, metalness: 0.5, roughness: 0.1 }); add(box(1.6, 1.3, 0.03), gl, 12.0, 1.9, ZB + 0.19, scene, { cast: false }); }
  Wd.dStand = group(9.5, 0.96, -2.25); { add(cyl(0.18, 0.2, 0.05, 14), '#3b3f4a', 0, 0.02, 0, Wd.dStand); add(cyl(0.03, 0.03, 0.4, 8), '#c9ced6', 0, 0.22, 0, Wd.dStand); add(sph(0.05, 8, 6), '#c9a03a', 0, 0.44, 0, Wd.dStand); }
  { const [c, g] = cv(64, 256); g.fillStyle = '#f6f1e6'; g.fillRect(0, 0, 64, 256); g.fillStyle = '#c62f36'; for (let y = -64; y < 320; y += 64) { g.beginPath(); g.moveTo(0, y + 0); g.lineTo(64, y + 32); g.lineTo(64, y + 64); g.lineTo(0, y + 32); g.fill(); } g.fillStyle = '#2a5fae'; for (let y = -32; y < 320; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(64, y + 32); g.lineTo(64, y + 48); g.lineTo(0, y + 16); g.fill(); }
    const t = tex(c, 1, 1); Wd.poleTex = t; const pole = group(14.1, 0, 0.9); add(cyl(0.17, 0.17, 1.6, 18), toon({ map: t, roughness: 0.4 }), 0, 1.0, 0, pole); add(cyl(0.2, 0.2, 0.12, 18), '#c9ced6', 0, 1.86, 0, pole); add(cyl(0.2, 0.2, 0.12, 18), '#c9ced6', 0, 0.14, 0, pole); add(sph(0.14, 12, 8), '#c9ced6', 0, 1.96, 0, pole); Wd.life.push((tt) => { t.offset.y = tt * 0.25; }); }

  // ---------- ZONE C: the laundry workshop (x 14.5 .. 22.6): raincoat rack, heat-seal press, launch rails ----------
  { const P = S.parts(); P.box(3.7, 0.06, 0.06, 16.9, 1.95, -2.5, '#6a6f7a').box(0.08, 2.0, 0.08, 15.0, 1.0, -2.5, '#6a6f7a').box(0.08, 2.0, 0.08, 18.8, 1.0, -2.5, '#6a6f7a').box(3.7, 0.06, 0.06, 16.9, 1.95, -2.2, '#6a6f7a'); for (let k = 0; k < 2; k++) P.box(3.7, 0.04, 0.5, 16.9, 0.18, -2.35, '#7a5232');
    P.box(1.6, 0.9, 0.9, 20.0, 0.45, -2.1, '#4a4f58').box(1.7, 0.08, 1.0, 20.0, 0.94, -2.1, '#c9ced6'); P.box(0.2, 1.9, 0.2, 20.7, 1.0, -2.45, '#6a6f7a').box(0.9, 0.18, 0.3, 20.35, 2.0, -2.45, '#6a6f7a');
    for (const z of [-0.9, -0.3]) P.box(5.6, 0.05, 0.08, 22.2, 0.025, z, '#6a4a32'); for (let x = 19.6; x < 25.0; x += 0.45) P.box(0.08, 0.04, 0.9, x, 0.02, -0.6, '#7a5232');
    add(P.build(), vc, 0, 0, 0, scene); }
  Wd.press = group(20.0, 0.98, -2.1); { const hm = toon({ color: '#d8dde6', metalness: 0.7, roughness: 0.3 }); Wd.pressHead = group(0, 0.9, 0.15, Wd.press); add(box(0.9, 0.12, 0.5), hm, 0, 0, 0, Wd.pressHead); add(box(0.08, 0.9, 0.08), '#6a6f7a', 0.35, 0.45, -0.1, Wd.pressHead); const hot = toon({ color: '#ff9a4a', emissive: '#ff5a20', emissiveIntensity: 1.2 }); hot.userData.bloomK = 0.3; add(box(0.86, 0.03, 0.46), hot, 0, -0.075, 0, Wd.pressHead, { cast: false }); }
  Wd.rack = []; { const col = ['#f2c230', '#e8b420', '#f6cc40']; for (let i = 0; i < 50; i++) { const row = i < 25 ? 0 : 1, k = row ? i - 25 : i; const c = group(15.1 + k * 0.145, 1.5, row ? -2.2 : -2.5); const m = toon({ color: col[i % 3], roughness: 0.55 }); add(box(0.15, 0.9, 0.06), m, 0, 0, 0, c); add(sph(0.075, 8, 6), m, 0, 0.45, 0, c).scale.set(1, 0.9, 0.9); c.userData.h = [c.position.x, c.position.y, c.position.z]; Wd.rack.push(c); } }
  Wd.raft = group(21.3, 0.02, -0.6); { const m = toon({ color: '#f2c230', roughness: 0.45 }), seam = toon({ color: '#c9902a', roughness: 0.6 }); Wd.raftTubes = [];
    const tube = (len, x, z, rotY, i) => { const g = group(x, 0.17, z, Wd.raft); g.rotation.y = rotY; const c = add(cyl(0.17, 0.17, len, 14), m, 0, 0, 0, g); c.rotation.z = Math.PI / 2; add(sph(0.17, 10, 8), m, len / 2, 0, 0, g); add(sph(0.17, 10, 8), m, -len / 2, 0, 0, g); for (let k = -3; k <= 3; k++) add(cyl(0.175, 0.175, 0.03, 14), seam, k * len / 7, 0, 0, g).rotation.z = Math.PI / 2; g.userData.i = i; Wd.raftTubes.push(g); return g; };
    tube(2.5, 0, -0.62, 0, 0); tube(2.5, 0, 0.62, 0, 1); tube(1.25, 1.25, 0, Math.PI / 2, 2); tube(1.25, -1.25, 0, Math.PI / 2, 3);
    Wd.raftFloor = add(box(2.4, 0.04, 1.2), toon({ color: '#e8b420', roughness: 0.6 }), 0, 0.07, 0, Wd.raft); Wd.raftTubes.forEach((g) => { g.scale.set(0.001, 1, 1); }); Wd.raftFloor.scale.set(0.001, 1, 0.001); Wd.raft.visible = true; }
  Wd.pile = group(20.0, 1.0, -2.1); { for (let i = 0; i < 6; i++) { const c = add(box(0.55, 0.05, 0.4), toon({ color: ['#f2c230', '#e8b420', '#f6cc40'][i % 3], roughness: 0.55 }), 0, i * 0.05, 0, Wd.pile); c.rotation.y = i * 0.35; } Wd.pile.visible = false; }
  // ---------- the pier, bollard, and the seagull ----------
  { const P = S.parts(); P.box(2.6, 0.08, 4.0, 23.9, 0.02, -0.4, '#7a5232'); for (let z = -2.3; z < 1.6; z += 0.4) P.box(2.6, 0.01, 0.015, 23.9, 0.065, z, '#4a3220'); for (const [x, z] of [[22.8, -2.3], [25.0, -2.3], [22.8, 1.5], [25.0, 1.5]]) P.add(cyl(0.1, 0.1, 1.0, 8), x, 0.2, z, '#5a3a24'); add(P.build(), vc, 0, 0, 0, scene); }
  Wd.gull = group(24.9, 0.64, 1.45); { add(cyl(0.1, 0.12, 0.56, 12), '#3b3f4a', 0, -0.28, 0, Wd.gull); add(sph(0.12, 12, 8), '#6a6f7a', 0, 0.0, 0, Wd.gull).scale.y = 0.4;
    const wm = toon({ color: '#f4f6f8', roughness: 0.8 }), gm = toon({ color: '#b6bcc6', roughness: 0.8 }); const body = add(sph(0.2, 14, 10), wm, 0, 0.2, 0, Wd.gull); body.scale.set(0.8, 0.8, 1.3); add(new THREE.ConeGeometry(0.1, 0.3, 8), wm, 0, 0.22, -0.28, Wd.gull).rotation.x = -1.2;
    Wd.gullWing = []; for (const s of [-1, 1]) { const w = group(s * 0.14, 0.26, -0.02, Wd.gull); add(sph(0.16, 10, 8), gm, 0, 0, -0.05, w).scale.set(0.3, 0.35, 1.5); Wd.gullWing.push(w); }
    Wd.gullHead = group(0, 0.42, 0.18, Wd.gull); add(sph(0.11, 12, 8), wm, 0, 0.0, 0.0, Wd.gullHead); const bk = add(new THREE.ConeGeometry(0.035, 0.18, 8), '#f2a02a', 0, -0.01, 0.15, Wd.gullHead); bk.rotation.x = Math.PI / 2; for (const s of [-1, 1]) add(sph(0.022, 6, 5), '#0e0e12', s * 0.07, 0.03, 0.08, Wd.gullHead, { cast: false }); add(sph(0.025, 6, 5), '#c62f36', 0, -0.03, 0.22, Wd.gullHead, { cast: false });
    for (const s of [-1, 1]) add(cyl(0.012, 0.012, 0.16, 5), '#f2a02a', s * 0.05, 0.02, 0.0, Wd.gull); Wd.gull.scale.setScalar(1.5); }
  // ---------- sprites: fog over the bay, dust, steam ----------
  const smokeTex = (() => { const [c, g] = cv(128, 128); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.5, 'rgba(240,244,248,0.55)'); gr.addColorStop(1, 'rgba(236,240,244,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return tex(c); })();
  const sprite = (op, col = '#f4f6f8') => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, opacity: op, color: col })); sp.position.set(0, -50, 0); scene.add(sp); return sp; };
  Wd.sprite = sprite; Wd.dust = Wd.dust.map(() => sprite(0.5, '#cfcabc')); Wd.steam = []; for (let i = 0; i < 12; i++) Wd.steam.push(sprite(0.5));
  Wd.fog = []; for (let i = 0; i < 34; i++) { const s = sprite(0.0, '#eef3f7'); s.userData.p = [31 + R() * 34, 0.0 + R() * 1.2, -14 + R() * 16, 3 + R() * 3.5, R() * 6]; Wd.fog.push(s); }
  Wd.sparkle = sprite(0.0, '#fff8d0');
  Wd.tick = (t) => S.tick(t);
  return Wd;
})();
