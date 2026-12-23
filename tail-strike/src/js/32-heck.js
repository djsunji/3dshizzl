// Heck von innen (Spanten, Druckschott, Schleifstelle), Vergleich mit zwei anderen Flugzeugen und die Bildfolge von der Seite.
/* ---------- Heck von innen ---------- */
const INS = { on: false, skin: [], g: new T.Group() }; body.add(INS.g); INS.g.visible = false;
const ST0 = 21.97, stX = s => ST0 - s;                       // Station (m ab der Nase) in den Rahmen des Flugzeugs
{
  if (A321) for (const id of ['rumpf', 'verkleidung', 'tueren', 'hoehenleitwerk', 'hoehenruder', 'seitenleitwerk', 'seitenruder']) { const c = A321.byId[id]; if (c) c.g.traverse(o => { if (o.isMesh) INS.skin.push({ o, m: o.material, t: /leitwerk|ruder/.test(id), sh: o.castShadow }); }); }
  // Unterseite des Rumpfs abtasten: tiefster Punkt je Station
  const low = {}; if (A321) { body.updateMatrixWorld(true); const inv = new T.Matrix4().copy(body.matrixWorld).invert(), m = new T.Matrix4(), p = V(0, 0, 0); A321.byId.rumpf.g.traverse(o => { if (!o.isMesh) return; const a = o.geometry.attributes.position; m.multiplyMatrices(inv, o.matrixWorld); for (let i = 0; i < a.count; i++) { p.fromBufferAttribute(a, i).applyMatrix4(m); if (Math.abs(p.z) > 0.25) continue; const k = Math.round(p.x * 2); if (low[k] === undefined || p.y < low[k]) low[k] = p.y; } }); }
  const bel = x => { const k = x * 2, a = Math.floor(k), f = k - a, A = low[a], B = low[a + 1]; return A === undefined || B === undefined ? 2.09 + (LW.TAILP[0] - x) * 0.17 : lerp(A, B, f); };
  const P = [], I = [], nx = 18, nz = 10, x0 = -10.4, x1 = -14.0; for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const u = i / nx, x = lerp(x0, x1, u), w = 0.95 * Math.sqrt(Math.max(0, 1 - Math.pow(2 * u - 1, 2))) + 0.02, z = lerp(-w, w, j / nz), r = 1.75; P.push(x, bel(x) - 0.025 + r - Math.sqrt(r * r - z * z), z); if (i && j) { const a = (i - 1) * (nz + 1) + j - 1, b = a + nz + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  const patch = new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color('#ff2b3d'), side: T.DoubleSide, transparent: true, opacity: 1, depthWrite: false, depthTest: false, toneMapped: false })); patch.renderOrder = 12; INS.g.add(patch);
}
const ghostT = new T.MeshStandardMaterial({ color: 0xbfd2e6, transparent: true, opacity: 0.05, depthWrite: false, roughness: 0.6 });
const ghostM = new T.MeshStandardMaterial({ color: 0xbfd2e6, transparent: true, opacity: 0.13, depthWrite: false, roughness: 0.4, side: T.DoubleSide });
function inside(on) {
  if (on === INS.on || !A321) return; INS.on = on; INS.g.visible = on; for (const s of INS.skin) { s.o.material = on ? s.t ? ghostT : ghostM : s.m; s.o.castShadow = on ? false : s.sh; }
  const c = A321.byId.struktur; if (c) { c.g.visible = on; if (!INS.dome) c.g.traverse(o => { if (o.isMesh && o.userData.sub === 'Aft pressure dome') { INS.dome = o; o.material = new T.MeshStandardMaterial({ color: new T.Color('#0a50c8'), roughness: 0.45, metalness: 0.1, side: T.DoubleSide, emissive: new T.Color('#0a4fc0'), emissiveIntensity: 1, transparent: true, depthTest: false }); o.renderOrder = 11; } }); }
}

/* ---------- Vergleich: A320neo, A321neo, Dash 8-400 drehen um ihr Hauptfahrwerk, bis das Heck aufsetzt ---------- */
// Der A320neo ist der A321neo ohne die beiden Rumpfstücke (4,27 m vor und 2,67 m hinter dem Flügel); seine Grenze ist der veröffentlichte
// Wert. Die Grenze der Dash 8-400 ist am Modell gemessen (steht auf den Rädern).
const FLEET = [{ n: 'Airbus A320neo', x: 377, lim: 11.7 }, { n: 'Dash 8-400', x: 465, lim: 0 }], FLT = new T.Group(); scene.add(FLT); FLT.visible = false;
const PLUG = { a0: 9.9, a1: 14.17, b0: 28.2, b1: 30.87 }, cutX = x => { const q = PLUG, s = ST0 - x; return ST0 - (s < q.a0 ? s + (q.a1 - q.a0) : s < q.a1 ? q.a1 : s < q.b0 ? s : s < q.b1 ? q.b0 : s - (q.b1 - q.b0)); };
function buildA320() {
  A321.pose({ gear: 1, conf: 0, spoiler: 0, roll: 0, pitch: 0, yaw: 0 }); for (const k of ['l', 'r', 'n']) for (const m of LEG[k]) m.o.position.y = m.y; const b = bakeStatic(A321.ROOT), white = new T.MeshStandardMaterial({ color: 0xf1f4f8, roughness: 0.42, metalness: 0.05 });
  b.children.forEach(m => { const a = m.geometry.attributes.position; let lo = 9, hi = -9; for (let i = 0; i < a.count; i++) { const x = a.getX(i); lo = Math.min(lo, x); hi = Math.max(hi, x); a.setX(i, cutX(x)); } if (m.material.map && hi - lo > 25) m.material = white; m.geometry.computeBoundingSphere(); }); return b;
}
function buildDash(f) {
  const M = window.makeDash8(T, renderer, { low: true, spin: false }), r = M.ROOT, p = V(0, 0, 0), all = []; M.ANIM.gearM.forEach(g => M.setPivot(g.p, 0)); if (M.ANIM.gearN) M.setPivot(M.ANIM.gearN, 0); r.updateMatrixWorld(true);
  r.traverse(o => { if (!o.isMesh) return; for (let q = o; q; q = q.parent) if (!q.visible) return; o.castShadow = true; const a = o.geometry.attributes.position, w = /yre|heel/.test(o.userData.sub || ''), n = Math.max(1, Math.floor(a.count / 8000)); for (let i = 0; i < a.count; i += n) { p.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld); all.push([p.x, p.y, p.z, w]); } });
  const main = all.filter(q => q[3] && Math.abs(q[2]) > 2), gy = Math.min(...[0, 1, 2, 3, 4, 5, 6, 7].map(k => main.reduce((m, q, i) => i % 8 === k && q[1] < m ? q[1] : m, 1e9))), wh = main.filter(q => q[1] < gy + 0.08), gx = wh.reduce((s, q) => s + q[0], 0) / Math.max(1, wh.length);
  let lim = 40; for (const q of all) if (q[0] < gx - 6 && Math.abs(q[2]) < 0.8) lim = Math.min(lim, Math.atan2(q[1] - gy, gx - q[0]) / DEG); f.lim = lim; r.position.set(-gx, -gy, 0); return r;
}
function fleetBuild() { if (FLEET.built || !A321) return; FLEET.built = true; FLEET.forEach((f, i) => { try { const h = new T.Group(); h.add(i ? buildDash(f) : buildA320()); h.position.set(f.x, 0, 0); FLT.add(h); f.h = h; } catch (e) { console.error(f.n, e); } }); }
function fleet(on) { if (on) fleetBuild(); FLT.visible = on; if (on) for (const f of FLEET) if (f.h) f.h.rotation.z = Math.min(S.pitch, f.lim) * DEG; }

/* ---------- Bildfolge: fünf Bilder des Flugzeugs nebeneinander, Abstand gerafft, Flugrichtung nach rechts ---------- */
const SEQ = { g: new T.Group(), L: [], mid: 0, wide: 300, tex: null, run: null }; scene.add(SEQ.g); SEQ.g.visible = false; const SQ = { w: 52, h: 18, n: 5, d: 47 };
function seqTex() {
  if (SEQ.tex || !A321) return; const rt = new T.WebGLRenderTarget(1024, Math.round(1024 * SQ.h / SQ.w), { encoding: T.sRGBEncoding, samples: 4 }), sc = new T.Scene(), cam = new T.OrthographicCamera(-SQ.w / 2, SQ.w / 2, SQ.h - 2, -2, 1, 200), par = body.parent, vis = body.visible;
  sc.environment = scene.environment; sc.add(new T.HemisphereLight(0xdfeaff, 0x6d7a58, 0.9)); const l = new T.DirectionalLight(0xfff2dd, 2); l.position.set(0.3, 0.7, 0.75); sc.add(l); A321.pose({ gear: 1, conf: 4, spoiler: 0, roll: 0, pitch: 0.1, yaw: 0 }); const sp = ACL.map(c => c.visible); ACL.forEach(c => { c.visible = false; });
  body.visible = true; sc.add(body); cam.position.set(0, 0, 100); const cc = renderer.getClearColor(new T.Color()).clone(), ca = renderer.getClearAlpha(), sh = renderer.shadowMap.enabled; renderer.setClearColor(0, 0); renderer.shadowMap.autoUpdate = false; renderer.setRenderTarget(rt); renderer.clear(); renderer.render(sc, cam); renderer.setRenderTarget(null); renderer.shadowMap.autoUpdate = true; renderer.setClearColor(cc, ca); void sh;
  par.add(body); body.visible = vis; ACL.forEach((c, i) => { c.visible = sp[i]; }); rt.texture.generateMipmaps = false; SEQ.tex = rt.texture;
  const geo = new T.PlaneGeometry(SQ.w, SQ.h); geo.translate(0, SQ.h / 2 - 2, 0);
  for (let i = 0; i < SQ.n; i++) { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ map: SEQ.tex, transparent: true, depthWrite: false, side: T.DoubleSide })); m.renderOrder = 9 + i; SEQ.g.add(m); SEQ.L.push({ m, t: 0, o: null }); }
}
// Zeitpunkte: kurz vor dem ersten Ereignis bis kurz nach dem letzten; Abstand mindestens eine Flugzeuglänge
function seqBuild(R) {
  if (!R) return; seqTex(); if (SEQ.run === R) return; SEQ.run = R; const to = S.scene === 'to', a = to ? R.e('rot') : R.td[0], e = R.e('tail') || (to ? R.e('lift') : R.ga ? R.e('climb') || R.e('ga') : R.td[1] || R.e('nose')) || a; if (!a) return;
  const t0 = a.t - (to ? 0.2 : 1), t1 = Math.min(R.T, Math.max(e.t + 1, t0 + 4.7)), d = (t1 - t0) / (SQ.n - 1); SEQ.mid = LW.at(R.tr, (t0 + t1) / 2).x; SEQ.wide = SQ.n * SQ.d + 8; SEQ.L.forEach((q, i) => { q.t = t0 + i * d; const o = q.o = LW.at(R.tr, q.t); q.x = SEQ.mid + (i - (SQ.n - 1) / 2) * SQ.d; q.m.position.set(q.x, o.h, 0); q.m.rotation.z = o.th; });
}
function seq(on, t) { SEQ.g.visible = on; if (!on) return; seqBuild(RUN); for (const q of SEQ.L) q.m.material.opacity = t >= q.t - 0.02 ? 1 : 0.32; }
