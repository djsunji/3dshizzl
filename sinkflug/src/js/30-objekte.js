// Gegenstände im Bild: Dejans A321neo (aus a321neo/src, nach Bildschirmgrösse vergrössert), Sollprofil mit Vorhang bis zum Boden,
// geflogener Weg (rosa, gelb = zu hoch, blau = zu tief, rot = unter der Mindesthöhe), TOD, Dreieck der Faustregel, Zahlen je 20 NM.
const COL = { plan: '#3ddc7f', own: '#ff4fa0', cut: '#c79bff', high: '#ffb21e', low: '#5aa9ff', red: '#ff3b4a', min: '#ff9a3c', gp: '#9ad0ff', wind: '#bfe3ff' };
const OWN = group(scene); OWN.rotation.order = 'YXZ'; const OWNL = 0.0445; let A321 = null;
(function makeOwn() {
  try {
    A321 = window.makeA321(T, renderer, { srgb: false }); A321.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; });
    const k = 0.001; A321.ROOT.scale.setScalar(k); A321.ROOT.position.set(-(A321.OX - 21.5) * k, -A321.CY * k, 0); OWN.add(A321.ROOT); A321.pose({ gear: 0, conf: 0 });
  } catch (e) { console.error('A321', e); fail('The aircraft could not be built. Please reload the page.'); }
})();
const headRot = t => (90 - t) * DEG;
let fanA = 0; function spinFans(dt) { if (A321 && A321.fans) { fanA += dt * 9; for (const f of A321.fans) f.set(fanA); } }
// Klappen, Fahrwerk und Speedbrakes laufen weich in ihre Stellung
const POSE = { gear: 0, conf: 0, sb: 0, k: '' };
function poseOwn(dt) {
  const a = S.ac, mv = (k, v, r) => { POSE[k] += clamp(v - POSE[k], -r * dt, r * dt); }; mv('gear', a.gear, 0.5); mv('conf', a.conf, 1.2); mv('sb', a.sb, 1.6);
  const k = [POSE.gear, POSE.conf, POSE.sb].map(v => v.toFixed(3)).join(); if (k !== POSE.k && A321) { POSE.k = k; A321.pose({ gear: POSE.gear, conf: POSE.conf, speedbrake: POSE.sb }); }
}
const PLANL = tubes(3.2), FUT = tubes(2), PAST = tubes(4), DROP = tubes(1.6), TRI = tubes(2.4), TODL = tubes(2.4), TICKS = tubes(1.5);
PLANL.renderOrder = 11; FUT.renderOrder = 12; PAST.renderOrder = 13; DROP.renderOrder = 11; TRI.renderOrder = 12; TODL.renderOrder = 14; TICKS.renderOrder = 10; scene.add(PLANL, FUT, PAST, DROP, TRI, TODL, TICKS);
const CURT = mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide }), scene); CURT.frustumCulled = false; CURT.renderOrder = 5;
const todD = R => R.o.tod ? R.o.tod - (R.o.cut ? RT.std.L - RT.dir.L : 0) : 0;   // TOD in NM auf der geflogenen Strecke
const planH = d => FL.pr.h(d), rtNow = () => RT[FL.o.rt], pt = (d, h) => { const p = rtNow().at(rtNow().L - d); return V(p.x, Y(h), p.z); };
// Raute am TOD: weiss = gewählter Beginn, grün = Sollpunkt
const gem = c => { const m = mesh(new T.OctahedronGeometry(1), new T.MeshStandardMaterial({ color: new T.Color(c), emissive: new T.Color(c), emissiveIntensity: 0.55, roughness: 0.4 }), scene); m.renderOrder = 15; return m; };
const GEM_P = gem(COL.plan), GEM_O = gem('#ffffff');
// Zahlen je 20 NM am Boden: Schilder, immer gleich gross
const NUMS = group(scene), numT = {};
for (let d = 20; d <= 140; d += 20) { const K = canvasTex(160, 80), g = K.g; g.font = '800 50px Inter, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = 'rgba(8,14,26,.8)'; g.strokeText(d + ' NM', 80, 42); g.fillStyle = '#fff'; g.fillText(d + ' NM', 80, 42); K.t.needsUpdate = true; const s = new T.Sprite(new T.SpriteMaterial({ map: K.t, transparent: true, depthTest: false, depthWrite: false, sizeAttenuation: false })); s.center.set(0.5, 1.15); s.renderOrder = 12; NUMS.add(s); numT[d] = s; }
let ghost = '';
flHooks.push(R => {
  const L = RT[R.o.rt].L, d0 = Math.min(L - 1, S.mode === 'game' ? 150 : Math.max(R.pr.tod, todD(R) || 0) + 14), dE = S.mode === 'geo' || S.mode === 'vs' ? R.o.at : 0, Q = [], pos = [], col = [], tk = []; R.d0 = d0;
  for (let d = d0; d > dE; d -= 0.5) Q.push(d); Q.push(dE); const add = R.pr.tod; if (add < d0) { const i = Q.findIndex(d => d < add); if (i > 0) Q.splice(i, 0, add); }
  tubeGeo([{ p: Q.map(d => pt2(R, d, R.pr.h(d))), c: COL.plan, a: 0.95 }], PLANL.geometry);
  const v = (p, y, c, a) => { pos.push(p.x, y, p.z); col.push(...c, a); }, c1 = [0.24, 0.86, 0.5], c0 = [0.55, 0.8, 0.95];
  for (let i = 0; i < Q.length - 1; i++) { const a = pt2(R, Q[i], R.pr.h(Q[i])), b = pt2(R, Q[i + 1], R.pr.h(Q[i + 1])), ga = hY(a.x, a.z), gb = hY(b.x, b.z); v(a, a.y, c1, 0.3); v(b, b.y, c1, 0.3); v(a, ga, c0, 0.05); v(b, b.y, c1, 0.3); v(b, gb, c0, 0.05); v(a, ga, c0, 0.05); }
  CURT.geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); CURT.geometry.setAttribute('color', new T.Float32BufferAttribute(col, 4));
  for (let d = 10; d < d0; d += 10) { if (d < dE) continue; const a = pt2(R, d, R.pr.h(d)); tk.push({ p: seg(a, V(a.x, hY(a.x, a.z), a.z), 4), c: '#ffffff', a: d % 20 ? 0.3 : 0.75 }); } tubeGeo(tk, TICKS.geometry);
  for (const d in numT) { const p = pt2(R, +d, 0); numT[d].position.set(p.x, hY(p.x, p.z) + 0.2, p.z); numT[d].userData.on = +d < d0 && +d >= dE; }
  const F = []; let f0 = 0; while (f0 < R.n - 1 && R.A.s[f0] < L - d0) f0++; for (let i = f0; i < R.n; i += 6) F.push(i); if (R.n) F.push(R.n - 1); tubeGeo(S.mode === 'game' || F.length < 2 ? [] : [{ p: F.map(i => serP(R, i)), cs: F.map(i => devCol(R, i)), a: 0.5 }], FUT.geometry);
  R.off = maxDev(R); drawTri(R); pastK = '';
});
const pt2 = (R, d, h) => { const r = RT[R.o.rt], p = r.at(r.L - d); return V(p.x, Y(h), p.z); };
const serP = (R, i) => { const p = RT[R.o.rt].at(R.A.s[i]); return V(p.x, Y(R.A.h[i]) + 0.06, p.z); };
const rgb = c => { const q = new T.Color(c); return [q.r, q.g, q.b]; }, CS = { own: rgb(COL.own), high: rgb(COL.high), low: rgb(COL.low), red: rgb(COL.red) };
function devCol(R, i) { if (!showPlan() && S.mode === 'game') return CS.own; if (S.min) { const m = RT[R.o.rt].minAt(R.A.s[i]); if (m && R.A.h[i] < m - 1) return CS.red; } if (R.PH[i] === 'crz' && Math.abs(R.DH[i]) < 60) return CS.own; if (S.mode === 'geo') return CS.own; return R.DH[i] > 350 ? CS.high : R.DH[i] < -350 ? CS.low : CS.own; }
function maxDev(R) { let a = 0; for (let i = 0; i < R.n; i += 5) a = Math.max(a, Math.abs(R.DH[i])); return a; }
let pastK = '', pastT = 0;
function drawPast(now) {   // der geflogene Teil, kräftig
  const i1 = Math.floor(clamp(S.t, 0, FL.n - 1)), k = i1 + '|' + S.min + showPlan(); if (k === pastK || now - pastT < 120 && pastK) return; pastK = k; pastT = now; let i0 = 0; while (i0 < i1 && FL.A.s[i0] < rtNow().L - FL.d0) i0++;
  const F = []; for (let i = i0; i < i1; i += 6) F.push(i); F.push(i1); tubeGeo(F.length < 2 ? [] : [{ p: F.map(i => serP(FL, i)), cs: F.map(i => devCol(FL, i)) }], PAST.geometry);
}
let dropK = '';
function drawDrop() { const a = S.ac, k = a.x.toFixed(2) + a.z.toFixed(2) + a.h.toFixed(0); if (k === dropK) return; dropK = k; tubeGeo([{ p: seg(V(a.x, Y(a.h), a.z), V(a.x, Y(a.g), a.z), 6), c: '#ffffff', a: 0.65 }], DROP.geometry); }
// Dreieck: Höhe abbauen (senkrecht) und Weg (waagrecht), dazu das ebene Stück zum Bremsen
let triI = null;
function drawTri(R) {
  triI = null; const L = []; if (S.tri) { const d1 = R.pr.tod, d2 = R.o.at !== undefined && S.mode !== 'idle' ? R.o.at : 0, h1 = R.pr.top, h2 = R.pr.h(d2), Q = []; for (let d = d1; d > d2; d -= 1) Q.push(d); Q.push(d2);
    L.push({ p: Q.map(d => pt2(R, d, h1)), c: '#ffffff', a: 0.95, dash: Math.round(Q.length / 3) }, { p: seg(pt2(R, d2, h1), pt2(R, d2, h2), 10), c: '#ffd34d' }); triI = { d1, d2, h1, h2 };
    if (S.lvl > 0.1) L.push({ p: [...Array(9)].map((_, i) => pt2(R, d2 - S.lvl * i / 8, h2)), c: COL.high }); }
  tubeGeo(L, TRI.geometry);
}
function drawTod() {
  const p = FL.pr.tod, o = S.mode === 'game' ? GAME.tod : todD(FL), L = [], same = o && Math.abs(o - p) < 1; GEM_P.visible = S.mode === 'game' ? showPlan() : S.plan && !same; GEM_O.visible = !!o;
  if (GEM_P.visible) { const q = pt(p, FL.pr.top); GEM_P.position.copy(q); L.push({ p: seg(q, V(q.x, hY(q.x, q.z), q.z), 6), c: COL.plan, a: 0.8 }); } if (o) { const q = pt(o, FL.pr.top); GEM_O.position.copy(q); L.push({ p: seg(q, V(q.x, hY(q.x, q.z), q.z), 6), c: '#ffffff', a: 0.9 }); }
  const k = [p.toFixed(1), o ? o.toFixed(1) : '', FL.o.rt, GEM_P.visible].join(); if (k !== ghost) { ghost = k; tubeGeo(L, TODL.geometry); }
}
