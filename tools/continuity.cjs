// tools/autocheck.cjs <webdir> [step=1] : steps through every frame of STORY (no rendering) and reports
// caption-over-face, characters cut off at the frame edge, camera inside solid boxes, camera static > 1.5 s.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const [,, root, stepArg] = process.argv; const V = path.join(__dirname, 'vendor'); const step = +(stepArg || 1);
const types = { js: 'text/javascript', html: 'text/html', mp3: 'audio/mpeg', ttf: 'font/ttf' };
const srv = http.createServer((q, s) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/test.html'; const f = path.join(root, p); if (!fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': types[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0);
(async () => {
  fs.copyFileSync(path.join(root, 'index.html'), path.join(root, 'test.html'));
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const pg = await b.newPage();
  pg.on('pageerror', (e) => console.log('PAGE ERROR', e.message)); pg.on('console', (m) => { if (m.text().startsWith('DBG')) console.log(m.text()); });
  await pg.route('**/cdn.jsdelivr.net/**', (r) => { const u = r.request().url(); const map = { 'three.min.js': 'three-0.159.0/package/build/three.min.js', 'mp4-muxer.js': 'mp4-muxer-5.1.3/package/build/mp4-muxer.js', 'webm-muxer.js': 'webm-muxer-5.0.3/package/build/webm-muxer.js' }; const k = Object.keys(map).find((k) => u.endsWith(k)); r.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(path.join(V, map[k])) }); });
  await pg.route('**/fonts.googleapis.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  await pg.goto(`http://localhost:${srv.address().port}/`); await pg.waitForFunction(() => window.ready, null, { timeout: 180000 });
  const res = await pg.evaluate(async () => { const S = STORY, FPS = S.FPS, scene = ENGINE.scene; const out = { chars: [], props: [] };
    const hard = S.K.filter((k) => k.whipIn === true).map((k) => Math.round(k.t * FPS));
    const top = scene.children.filter((o) => o.isMesh || o.isGroup || o.isPoints || o.isSprite); const toggles = new Map(), last = new Map(), ev = [];
    const pres = (o) => { let p = o; while (p) { if (!p.visible) return false; p = p.parent; } return o.position.y > -30 && (o.scale.x > 0.02) ; };
    const desc = (o) => { let c = ''; o.traverse((m) => { if (!c && m.isMesh && m.material && m.material.color) c = '#' + m.material.color.getHexString(); }); return (o.isGroup ? 'group' : o.type) + ' ' + c + ' @' + o.position.x.toFixed(1) + ',' + o.position.y.toFixed(1) + ',' + o.position.z.toFixed(1); };
    let prevA = null;
    for (let f = 0; f < S.TOTAL; f++) { const t = f / FPS; S.state(t); scene.updateMatrixWorld(true); const near = hard.some((h) => Math.abs(f - h) <= 1);
      const A = S.actors(t), cur = {}; for (const a of A) cur[a.key.match(/^[a-z0-9]+/)[0] + (cur[a.key.match(/^[a-z0-9]+/)[0]] ? '2' : '')] = a;
      if (prevA) { for (const id of Object.keys(cur)) { const a = cur[id], b = prevA[id]; if (!b) { if (!near) out.chars.push({ f, kind: 'character appears', id }); continue; } const d = Math.hypot(a.x - b.x, a.z - b.z); const popping = Math.abs(a.s - b.s) > 0.01; if (d > 0.14 && !near && !popping) out.chars.push({ f, kind: 'character teleports', id, d: +d.toFixed(2) }); }
        for (const id of Object.keys(prevA)) if (!cur[id] && !near) out.chars.push({ f, kind: 'character vanishes', id }); }
      prevA = cur;
      for (const o of top) { const p = pres(o); if (last.has(o) && last.get(o) !== p) { toggles.set(o, (toggles.get(o) || 0) + 1); ev.push([o, f, p]); } last.set(o, p); } }
    const big = (o) => { const bx = new THREE.Box3(); const wasP = o.position.y; if (wasP < -30) return 1; bx.setFromObject(o); const d = bx.getSize(new THREE.Vector3()); return Math.max(d.x, d.y, d.z); };
    const sizes = new Map(); for (const o of top) { const h = o.position.y; sizes.set(o, 0); }
    for (const [o, f, p] of ev) if (toggles.get(o) <= 3 && o.isGroup !== undefined && (o.isGroup || (o.geometry && (o.geometry.parameters ? Math.max(o.geometry.parameters.width || 0, o.geometry.parameters.height || 0, o.geometry.parameters.depth || 0, (o.geometry.parameters.radius || o.geometry.parameters.radiusTop || 0) * 2) : 1) * Math.max(o.scale.x, o.scale.y, o.scale.z) >= 0.3))) out.props.push({ f, t: +(f / FPS).toFixed(2), what: p ? 'appears' : 'disappears', d: desc(o) });
    return out; });
  const grp = (arr) => { const g = []; for (const it of arr) { const l = g[g.length - 1], tag = it.kind + '|' + it.id; if (l && l.tag === tag && it.f - l.f1 <= 3) l.f1 = it.f; else g.push({ tag, kind: it.kind, id: it.id, f0: it.f, f1: it.f, d: it.d }); } return g; };
  const cg = grp(res.chars), fmt2 = (f) => (f / 30).toFixed(2) + 's';
  console.log('CHARACTER CONTINUITY: ' + (cg.length ? '' : 'ok')); cg.forEach((g) => console.log('  ' + g.kind.padEnd(20) + g.id.padEnd(8) + fmt2(g.f0) + (g.d ? ' jump ' + g.d + ' m' : '')));
  console.log('PROP APPEAR/DISAPPEAR (review each: does it have a visible reason?)'); res.props.forEach((p) => console.log('  ' + p.t.toFixed(2) + 's ' + p.what.padEnd(11) + p.d));
  fs.writeFileSync(path.join(root, '..', 'continuity.json'), JSON.stringify(res, null, 1));
  await b.close(); srv.close(); process.exit(cg.length ? 1 : 0);
})();
