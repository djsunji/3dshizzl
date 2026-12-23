// Das «Tal»: die Oberfläche steht so hoch, wie der Schub (oder die Leistung), den der waagrechte Flug braucht; nach rechts nimmt die Fahrt zu. Links
// bricht es an der Überziehfahrt ab. Rot die Rückseite der Kurve, blau die Vorderseite; vorn die zwei Schichten schädlicher und induzierter Widerstand.
// Die grüne Scheibe steht auf der Höhe des eingestellten Schubs: liegt sie über dem Boden des Tals, bleibt Schub übrig, sonst fehlt er.
const KC = { back: '#e5533d', front: '#3f7fd8', par: '#2f9fd0', ind: '#a05be0', thr: '#1fbf5b', md: '#ffffff', path: '#ff4fa3', gp: '#ffd43b', lift: '#4aa3ff', wgt: '#c7ced8', drag: '#f0413c' };
const WALL = group(scene), xOf = (k, v) => { const A = AC[k]; return ((v - A.vLo) / (A.vHi - A.vLo) - 0.5) * GEO[k].W; };
// Zahl auf der senkrechten Achse → Höhe im Bild (oben begrenzt)
const yOf = (k, c, v, mode) => { const G = GEO[k], y = mode === 'P' ? power(c, v) / G.pmax : need(c, v) / G.ymax; return clamp(y, 0, 1.22) * G.H; };
const yThr = (k, c, lv, v, mode) => { const G = GEO[k], t = thrust(c, lv, v); return clamp((mode === 'P' ? t * tasOf(v, c.h) / 1000 / G.pmax : t / G.ymax), 0, 1.3) * G.H; };
const lam = o => new T.MeshLambertMaterial(Object.assign({ vertexColors: true, side: T.DoubleSide }, o));
const topM = new T.Mesh(new T.BufferGeometry(), lam()), faceM = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, toneMapped: false }));
const sheet = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: lin(KC.thr), transparent: true, opacity: 0.34, side: T.DoubleSide, depthWrite: false, toneMapped: false })); sheet.renderOrder = 4;
const grid = tubes(1.1), edge = tubes(4), sLine = tubes(3.4), mark = tubes(3.2), vLine = tubes(2.6); [topM, faceM, sheet, grid, edge, sLine, mark, vLine].forEach(m => { m.frustumCulled = false; WALL.add(m); });
const plinth = {}; const TP = {}; ['md', 'mp', 'stall', 'thr', 'par', 'ind', 'back', 'front', 'gap', 'slow', 'fast'].forEach(k => { TP[k] = V(0, 0, 0); }); TP.on = {};
// Sockel mit den Fahrten
for (const k in GEO) {
  const G = GEO[k], A = AC[k], h = G.H * 0.11, K = canvasTex(2048, 128), g = K.g, X = v => (v - A.vLo) / (A.vHi - A.vLo) * 2048; K.t.encoding = T.sRGBEncoding; g.fillStyle = '#13233b'; g.fillRect(0, 0, 2048, 128); g.fillStyle = g.strokeStyle = '#ffffff'; g.font = `700 62px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let v = Math.ceil(A.vLo / G.sub) * G.sub; v <= A.vHi; v += G.sub) { const big = v % G.tick === 0 && (k === 'a321' || v % 20 === 0); g.fillRect(X(v) - 2, 0, 4, big ? 34 : 20); if (big && X(v) > 60 && X(v) < 1980) g.fillText(v + (v === (k === 'a321' ? 300 : 120) ? ' kt' : ''), X(v), 82); } K.t.needsUpdate = true;
  const side = new T.MeshLambertMaterial({ color: lin('#13233b') }), fr = new T.MeshBasicMaterial({ map: K.t, toneMapped: false }), m = new T.Mesh(new T.BoxGeometry(G.W, h, G.dz * 2), [side, side, side, side, fr, side]); m.position.y = -h / 2; plinth[k] = m; WALL.add(m);
}
const aGap = { a321: arrow(KC.thr, 1.5), c172: arrow(KC.thr, 0.28) }, aGo = { a321: arrow('#ffffff', 1.5), c172: arrow('#ffffff', 0.28) }; for (const o of [aGap, aGo]) for (const k in o) { o[k].userData.mat.toneMapped = false; o[k].userData.mat.emissiveIntensity = 0.7; WALL.add(o[k]); }
const cA = new T.Color(), cB = new T.Color();
let wallKey = '', WC = null;
function buildWall(k, c, mode, split) {
  const G = GEO[k], z = G.dz, N = 84, vs = Math.max(AC[k].vLo, vStall(c)), v1 = vEnd(c), vm = mode === 'P' ? vmp(c) : vmd(c), pos = [], col = [], idx = [], fp = [], fc = [], fi = [], line = [], back = [], cb = lin(KC.back), cf = lin(KC.front), cp = lin(KC.par), ci = lin(KC.ind), dk = lin('#24344f');
  const pts = [...Array(N + 1)].map((_, i) => { const v = lerp(vs, v1, i / N), y = yOf(k, c, v, mode), d = drag(c, v), x = xOf(k, v); return { v, x, y, p: split ? y * d.p / d.d : 0 }; });
  pts.forEach((p, i) => {
    const w = smooth(p.v, vm * 0.94, vm * 1.06), st = Math.abs(p.v - vm) / vm; cA.copy(cb).lerp(cf, w); cB.set('#ffffff').lerp(cA, clamp(0.55 + st * 1.6, 0, 1)); for (const q of [-z, z]) { pos.push(p.x, p.y, q); col.push(cB.r, cB.g, cB.b); } if (i) { const o = i * 2; idx.push(o - 2, o - 1, o, o - 1, o + 1, o); } line.push(V(p.x, p.y, z)); back.push(V(p.x, p.y, -z));
  });
  const quad = (a, b, c_, d, m) => { const o = fp.length / 3; for (const q of [a, b, c_, d]) { fp.push(...q); fc.push(m.r, m.g, m.b); } fi.push(o, o + 1, o + 2, o, o + 2, o + 3); };
  for (let i = 1; i <= N; i++) { const a = pts[i - 1], b = pts[i]; for (const q of [z, -z]) if (split) { quad([a.x, 0, q], [b.x, 0, q], [b.x, b.p, q], [a.x, a.p, q], cp); quad([a.x, a.p, q], [b.x, b.p, q], [b.x, b.y, q], [a.x, a.y, q], ci); } else quad([a.x, 0, q], [b.x, 0, q], [b.x, b.y, q], [a.x, a.y, q], dk); }
  for (const p of [pts[0], pts[N]]) if (split) { quad([p.x, 0, -z], [p.x, 0, z], [p.x, p.p, z], [p.x, p.p, -z], cp); quad([p.x, p.p, -z], [p.x, p.p, z], [p.x, p.y, z], [p.x, p.y, -z], ci); } else quad([p.x, 0, -z], [p.x, 0, z], [p.x, p.y, z], [p.x, p.y, -z], dk);
  const put = (m, P, C_, I, n) => { m.geometry.dispose(); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); if (C_) g.setAttribute('color', new T.Float32BufferAttribute(C_, 3)); g.setIndex(I); if (n) g.computeVertexNormals(); m.geometry = g; };
  put(topM, pos, col, idx, true); put(faceM, fp, fc, fi);
  const gl = []; for (let v = Math.ceil(vs / G.sub) * G.sub; v <= v1; v += G.sub) { const x = xOf(k, v), y = yOf(k, c, v, mode) + 0.004 * G.H; gl.push({ p: seg(V(x, y, -z), V(x, y, z), 8), c: '#ffffff', a: 0.34 }); } gl.push({ p: back, c: '#ffffff', a: 0.4 }); tubeGeo(gl, grid.geometry);
  const nb = line.findIndex((_, i) => pts[i].v > vm); tubeGeo([{ p: line.slice(0, nb + 1), c: '#ffb3a6' }, { p: line.slice(nb), c: '#cfe2ff' }], edge.geometry);
  const vl = [], vx = (v, key, on, m2) => { TP.on[key] = on; if (!on) return; const x = xOf(k, v), y = yOf(k, c, v, m2) + 0.006 * G.H; vl.push({ p: [...seg(V(x, 0, z * 1.06), V(x, y, z * 1.06), 10), ...seg(V(x, y, z), V(x, y, -z), 16)], c: '#ffffff' }); TP[key].set(x, y, -z * 0.6); };
  vx(vmd(c), 'md', mode !== 'P' || has('vmp'), mode); vx(vmp(c), 'mp', mode === 'P' || has('vmp'), mode); tubeGeo(vl.length ? vl : [{ p: [V(0, -1, 0), V(0, -1.01, 0)], c: '#fff', a: 0 }], vLine.geometry);
  TP.stall.set(pts[0].x, pts[0].y, 0); const xb = xOf(k, (vs + vm) / 2), xf = xOf(k, lerp(vm, v1, 0.62)); TP.back.set(xb, yOf(k, c, (vs + vm) / 2, mode), -z); TP.front.set(xf, yOf(k, c, lerp(vm, v1, 0.62), mode), -z); TP.on.split = split;
  { const q = pts[Math.round(N * 0.8)], r = pts[Math.round(N * 0.1)]; TP.par.set(q.x, q.p * 0.45, z); TP.ind.set(r.x, lerp(r.p, r.y, 0.5), z); }
}
let sheetKey = '';
function buildSheet(k, c, lv, mode) {
  const G = GEO[k], z = G.dz * 1.12, N = 40, P = [], I = [], L = [], a = AC[k].vLo, b = AC[k].vHi; for (let i = 0; i <= N; i++) { const v = lerp(a, b, i / N), x = xOf(k, v), y = yThr(k, c, lv, v, mode); P.push(x, y, -z, x, y, z); L.push(V(x, y, z)); if (i) { const o = i * 2; I.push(o - 2, o - 1, o, o - 1, o + 1, o); } }
  sheet.geometry.dispose(); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); sheet.geometry = g; tubeGeo([{ p: L, c: KC.thr }], sLine.geometry); TP.thr.copy(L[Math.round(N * 0.9)]);
}
// Ort des Flugzeugs auf dem Tal, dazu Säule bis zum Sockel und die zwei Pfeile
const wallMode = () => S.mode === 'bal' ? BAL.y : 'D', wallPos = V(0, 0, 0), WSC = 1.45, wallOn = () => S.view === 'wall', blind = () => PR.on && PR.kind === 'find' && !PR.shown;
function drawWall(s) {
  const on = wallOn(); WALL.visible = on; if (!on) { TP.on.gap = false; return; } const k = s.ac, G = GEO[k], c = s.c, mode = wallMode(), hid = blind(), q = v => Math.round(v * 1000) / 1000, sp = has('split') && !c.slope;
  const key = [k, mode, sp, has('vmp'), q(c.m / 1000), q(c.cf), Math.round(c.h / 20), q(c.bank), c.eng, q(c.ge === undefined ? 1 : c.ge), c.slope].join(); if (key !== wallKey) { wallKey = key; sheetKey = ''; for (const g in plinth) plinth[g].visible = g === k; buildWall(k, c, mode, sp); }
  const sk = Math.round(s.lv * 2000) + ''; if (sk !== sheetKey) { sheetKey = sk; buildSheet(k, c, s.lv, mode); } [topM, faceM, grid, edge, vLine, sheet, sLine].forEach(m => { m.visible = !hid; });
  const v = clamp(s.kt, AC[k].vLo, AC[k].vHi), vs = vStall(c), x = xOf(k, v), y = hid ? G.H * 0.5 : yOf(k, c, Math.max(v, vs), mode), yt = yThr(k, c, s.lv, v, mode), z = G.dz; wallPos.set(x, y + (s.A.ha + G.len * 0.10) * WSC, 0);
  tubeGeo([{ p: [...seg(V(x, 0, z * 1.09), V(x, y, z * 1.09), 12), ...seg(V(x, y + 0.01 * G.H, z), V(x, y + 0.01 * G.H, 0), 12)], c: '#ffe14a' }], mark.geometry); mark.visible = !hid;
  for (const o of [aGap, aGo]) for (const j in o) o[j].visible = false; const df = yt - y, A = aGap[k], show = !hid && Math.abs(df) > G.H * 0.02 && v > vs - 1; TP.on.gap = show;
  if (show) { const u = A.userData, cl = df > 0 ? KC.thr : KC.drag; if (u.cl !== cl) { u.cl = cl; u.mat.color.copy(lin(cl)); u.mat.emissive.copy(lin(cl)); } A.set(V(x, y, z * 1.12), V(0, Math.sign(df), 0), Math.abs(df)); TP.gap.set(x, Math.max(y, yt), z * 1.12);
    if (S.mode === 'bal') { const f = clamp(Math.abs(df) / (G.H * 0.25), 0.3, 1) * G.len * 1.6; aGo[k].set(V(x + (df > 0 ? G.nose * 1.5 * WSC : -(G.len - G.nose) * 1.12 * WSC), wallPos.y, 0), V(Math.sign(df), 0, 0), f); } }
}

/* ---------- Kräfte, Wirbel, Spur und Gleitweg in den anderen Ansichten ---------- */
const mkF = c => { const a = {}; for (const k in GEO) { a[k] = arrow(c, GEO[k].r); const m = a[k].userData.mat; m.toneMapped = false; m.color.set('#000000'); m.emissive.copy(lin(c)); m.emissiveIntensity = 1; a[k].visible = false; scene.add(a[k]); } return a; };
const aL = mkF(KC.lift), aW = mkF(KC.wgt), aT = mkF(KC.thr), aD1 = mkF(KC.par), aD2 = mkF(KC.ind), F5 = [aL, aW, aT, aD1, aD2], TIP = { on: {} }; ['lift', 'wgt', 'thr', 'par', 'ind', 'gp', 'path', 'vort', 'h0'].forEach(k => { TIP[k] = V(0, 0, 0); });
const vort = flowTubes(2.2, 0.9), trail = tubes(3.4), gpL = tubes(3); scene.add(vort, trail, gpL); let flowT = 0;
CU.list.forEach(c => { c.y += 1500; });
function drawForces(s, dt) {
  const k = s.ac, G = GEO[k], v = S.view, near = v === 'side' || v === 'behind', p = ACP.position, W = s.c.m * G0, on = TIP.on = {}, q = ACP.quaternion, gam = s.gam || 0, dir = V(Math.cos(gam), Math.sin(gam), 0), up = V(-Math.sin(gam), Math.cos(gam), 0);
  F5.forEach(a => { for (const j in a) a[j].visible = false; });
  if (v === 'side') {
    const at = l => l.clone().applyQuaternion(q).add(p), Ls = G.len * 0.42, sT = Ls * 1.9 / (W * 0.16), L = clamp(s.n || 1, 0, 2.5) * Ls, r0 = at(V(G.len * 0.02, G.len * 0.09, 0)); aL[k].set(r0, up, L); TIP.lift.copy(r0).addScaledVector(up, L); const c0 = at(V(0, -G.len * 0.05, 0)); aW[k].set(c0, V(0, -1, 0), Ls); TIP.wgt.copy(c0).add(V(0, -Ls, 0)); on.lift = on.wgt = true;
    const n = at(V(G.nose + G.len * 0.03, 0, 0)), nd = V(1, 0, 0).applyQuaternion(q), Lt = Math.max(0, s.T) * sT; aT[k].set(n, nd, Lt); TIP.thr.copy(n).addScaledVector(nd, Lt); on.thr = Lt > G.len * 0.04;
    const b = at(V(-(G.len - G.nose) - G.len * 0.02, 0, 0)), bd = dir.clone().negate(), L1 = s.dr.p * sT, L2 = s.dr.i * sT; aD1[k].set(b, bd, L1); const b2 = b.clone().addScaledVector(bd, L1); aD2[k].set(b2, bd, L2); TIP.par.copy(b).addScaledVector(bd, L1 * 0.6); TIP.ind.copy(b2).addScaledVector(bd, L2); on.par = L1 > G.len * 0.05; on.ind = L2 > G.len * 0.05;
  }
  // Wirbel an den Flügelspitzen: je grösser der Auftriebsbeiwert, desto stärker
  vort.visible = near || v === 'path'; if (vort.visible) {
    const cl = s.dr.cl, str = clamp((cl * cl) / (s.c.cf > 0.5 ? 4 : 2), 0.02, 1.15), R = G.len * 0.085 * (0.35 + 0.65 * Math.sqrt(str)), Lg = G.len * 2.6, P = []; flowT += dt * (S.play ? 1 : 0); vort.material.uniforms.uT.value = flowT;
    for (const z of [-1, 1]) { const o = G.tip(z).applyQuaternion(q).add(p); for (let j = 0; j < 3; j++) { const l = []; for (let i = 0; i <= 90; i++) { const u = i / 90, w = -z * (j / 3 * TAU + u * TAU * (2 + 5 * str)), r = R * (0.12 + smooth(u, 0, 0.35)) * (0.55 + 0.45 * j / 2); l.push(o.clone().addScaledVector(dir, -u * Lg).add(V(0, Math.sin(w) * r - u * G.len * 0.22 * str, Math.cos(w) * r - z * 0))); } P.push({ p: l, c: '#ffffff', a: clamp(0.12 + 0.95 * str, 0, 1), a1: 0, dash: 5 }); } } tubeGeo(P, vort.geometry); on.vort = v === 'side' && str > 0.25 || v === 'behind'; TIP.vort.copy(G.tip(1)).applyQuaternion(q).add(p).addScaledVector(dir, -Lg * 0.3);
  }
  const H = s.hist || [], pts = []; if (S.mode === 'fly' && v !== 'wall' && v !== 'seat' && H.length > 3) { for (let i = 0; i < H.length; i += 2) pts.push(V(H[i].x - s.x, H[i].hm - s.h, 0)); pts.push(V(0, 0, 0)); } trail.visible = pts.length > 3; if (trail.visible) { tubeGeo([{ p: pts, c: KC.path, a: 0.25, a1: 0.95 }], trail.geometry); TIP.path.copy(pts[Math.max(0, pts.length - 12)]); on.path = v === 'path'; }
  gpL.visible = S.mode === 'fly' && v !== 'wall'; if (gpL.visible) { const sc = SCN[S.scn] || {}, y0 = -s.h, L = []; if (sc.slope) { const x1 = Math.min(0, s.x + 900 * (k === 'a321' ? 5 : 1)), x0 = s.x - 260 * (k === 'a321' ? 5 : 1), y = x => gpH(x) + s.A.ha + y0; L.push({ p: seg(V(x0 - s.x, y(x0), 0), V(x1 - s.x, y(x1), 0), 90), c: KC.gp, a: 0.95, dash: 40 }); const xl = Math.min(0, s.x + G.len * 5); TIP.gp.set(xl - s.x, y(xl), 0); on.gp = true; } else if (S.scn === 'mush') { const y = s.h0 - s.h; L.push({ p: seg(V(-260, y, 0), V(320, y, 0), 80), c: KC.gp, a: 0.95, dash: 36 }); TIP.h0.set(G.len * 5, y, 0); on.h0 = true; } gpL.visible = L.length > 0; if (L.length) tubeGeo(L, gpL.geometry); }
}
