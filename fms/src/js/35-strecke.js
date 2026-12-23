// Marken im Raum: Flugplan des FMS (grün), vorläufiger Plan (gelb), geplante Strecke aus dem OFP (weiss), geflogene Spur (orange),
// Lücken (rot), Wegpunkte mit Lot zum Boden, Steig- und Sinkpunkt. Auf der Erdkugel derselbe Plan und Funkfeuer mit gleicher Kennung.
const TB = {}; for (const [k, w] of [['ofp', 3], ['past', 5], ['act', 5], ['tmp', 4.5], ['gap', 4], ['drop', 1.4]]) { TB[k] = tubes(w); TB[k].renderOrder = 6 + Object.keys(TB).length * 0.1; scene.add(TB[k]); } TB.gap.material.depthTest = false;
const GT = {}; for (const [k, w] of [['ofp', 3], ['act', 4.5], ['tmp', 4]]) { GT[k] = tubes(w); GT[k].renderOrder = 6; glS.add(GT[k]); }
const WPN = 40, WPM = [], WPGEO = new T.OctahedronGeometry(1), wpMat = {}; for (const [k, c] of [['act', COL.act], ['tmp', COL.tmp], ['cst', COL.cst], ['ap', '#ffffff'], ['past', '#9aa7b5']]) wpMat[k] = new T.MeshBasicMaterial({ color: c, depthTest: false, transparent: true });
const wpG = group(scene), glG = group(glS); let NODES = [], GNODES = [], TCD = [], GAPS = [], MKS = '';
for (let i = 0; i < WPN; i++) { const m = mesh(WPGEO, wpMat.act, wpG); m.renderOrder = 8; m.visible = false; m.frustumCulled = false; WPM.push(m); label('', '', COL.act, () => NODES[i].p, () => !inAc() && S.view !== 'world' && !!NODES[i], 3).i = i; }
const LBN = LB.slice(-WPN);
for (let i = 0; i < 12; i++) { const m = mesh(new T.SphereGeometry(0.55, 18, 12), new T.MeshBasicMaterial({ color: '#fff' }), glG); m.renderOrder = 8; m.visible = false; m.userData.i = i; label('', '', COL.dup, () => GNODES[i].p, () => S.view === 'world' && !!GNODES[i] && GNODES[i].p.clone().normalize().dot(camera.position.clone().normalize()) > 0.12, i < 2 ? 1 : 3); }
const LBG = LB.slice(-12);
for (const [k, n] of [[0, 'T/C'], [1, 'T/D']]) label(n, k ? 'top of descent' : 'top of climb', '#ffffff', () => TCD[k], () => !inAc() && S.view !== 'world' && !!TCD[k], 4);
label('F-PLN discontinuity', 'no route here', COL.disc, () => GAPS[0], () => !inAc() && S.view !== 'world' && !!GAPS[0], 0);
label('RDY321', 'A321neo', COL.past, () => AC.position, () => !inAc() && S.view !== 'world' && AC.visible, 1);
// Bahn mit Höhe: Punkte der Rechnung {x, z, d} und die vorhergesagte Höhe bei d
const pathP = (lane, r) => lane.map(q => V(q.x, Math.max(yh(r.at(q.d).h), gy(q.x, q.z) + 0.02), q.z));
// Neben der Kamera dichter teilen: die Linienbreite wird je Punkt aus dem Abstand zur Kamera gerechnet
function fine(P_, c) { if (!c || P_.length < 2) return P_; const o = [P_[0]]; for (let i = 1; i < P_.length; i++) { const a = P_[i - 1], b = P_[i], L = a.distanceTo(b), u = c.clone().sub(a).dot(b.clone().sub(a)) / (L || 1); if (u > -8 && u < L + 8) [-6, -3, -1.5, -0.8, -0.4, -0.2, -0.1, -0.05, 0, 0.05, 0.1, 0.2, 0.4, 0.8, 1.5, 3, 6].forEach(q => { const s = u + q; if (s > 0.01 && s < L - 0.01) o.push(a.clone().lerp(b, s / L)); }); o.push(b); } return o; }
let RT = { act: null, tmp: null };   // zuletzt gezeichnete Pläne: { r, P: [[Vector3]] }
const planPaths = p => { if (!p) return null; const r = pred(S.f, p), q = S.f.air && p.L[0].k === 'org' ? { L: [Object.assign({}, p.L[0], { la: S.f.air.la, lo: S.f.air.lo, h: S.f.air.h, d: 0 })].concat(p.L.slice(1)) } : p; return { r, p, P: lanes(q).filter(l => l.length > 1).map(l => pathP(l, r)) }; };
const REFP = (() => { const p = cl(REF.act), r = predict(p, qOf(REF)); return { r, p, P: lanes(p).map(l => pathP(l, r)) }; })();
const planOff = p => !!p && p.L.some(e => isW(e) && !onMap(e));
const showOfp = () => S.ofp && !(S.find && !S.find.hint && !S.find.done) && !S.quiz;
function drawRoute() {
  const f = S.f, sec = f.which === 'sec' && f.sec, a = planPaths(f.act), t = f.tmp ? planPaths(f.tmp) : sec ? planPaths(f.sec) : null, near_ = S.view === 'chase' ? AC.position : null; RT = { act: a, tmp: t };
  const C = compare(f), diff = !C.find(q => q.k === 'rte').ok || !C.find(q => q.k === 'dep').ok || !C.find(q => q.k === 'arr').ok || !C.find(q => q.k === 'dist').ok;
  tubeGeo(showOfp() && (diff && !fl || !f.act) ? REFP.P.map(p => ({ p, c: COL.ofp, a: 0.6, dash: 110 })) : [], TB.ofp.geometry);
  tubeGeo(a ? a.P.map(p => ({ p: fine(p, near_), c: COL.act, a: t ? 0.55 : 0.95 })) : [], TB.act.geometry); tubeGeo(t ? t.P.map(p => ({ p: fine(p, near_), c: sec && !f.tmp ? '#e8eef6' : COL.tmp, a: 1, dash: 90 })) : [], TB.tmp.geometry);
  const cur = t || a, gaps = []; GAPS = []; if (cur) for (let i = 1; i < cur.P.length; i++) { const u = cur.P[i - 1], v = cur.P[i], A = u[u.length - 1], B = v[0]; gaps.push({ p: seg(A, B, 24), c: COL.disc, a: 0.9, dash: 14 }); GAPS.push(A.clone().lerp(B, 0.5)); } if (cur) { const L = cur.p.L; L.forEach((e, i) => { if (e.k !== 'disc') return; const A = L[i - 1], B = L[i + 1]; if (GAPS.length < L.filter(x => x.k === 'disc').length && A && B && cur.P.length < 2) { const u = W3(A, A.h || A.el || 0), v = W3(B, B.h || B.el || 0); gaps.push({ p: seg(u, v, 40), c: COL.disc, a: 0.9, dash: 24 }); GAPS.push(u.lerp(v, 0.5)); } }); }
  tubeGeo(gaps, TB.gap.geometry);
  NODES = []; const seen = new Set(), add = (e, k, p) => { const key = e.id + Math.round(e.la * 50); if (seen.has(key) || NODES.length >= WPN || !onMap(e)) return; seen.add(key); const q = W3(e, e.k ? e.el || 0 : e.h || 0); NODES.push({ p: q, e, k, s: e.k ? APT[e.ap] ? APT[e.ap].n : '' : e.alt ? cstS(e.alt).replace(/^\+/, 'at or above ').replace(/^-/, 'at or below ') : '' }); };
  if (t) t.p.L.filter(isW).forEach(e => add(e, e.k ? 'ap' : e.alt ? 'cst' : 'tmp')); if (a) a.p.L.filter(isW).forEach(e => { if (!(f.air && e.k === 'org')) add(e, e.k ? 'ap' : e.alt ? 'cst' : 'act'); });
  if (!f.act) { add(Object.assign({ k: 'org', ap: 'LSZH' }, APT.LSZH, { id: 'LSZH' }), 'ap'); add(Object.assign({ k: 'dest', ap: 'LEBL' }, APT.LEBL, { id: 'LEBL' }), 'ap'); } if (f.altn && APT[f.altn]) add(Object.assign({ k: 'dest', ap: f.altn }, APT[f.altn], { id: f.altn }), 'ap');
  tubeGeo(NODES.filter(n => !n.e.k).map(n => ({ p: seg(n.p, V(n.p.x, gy(n.p.x, n.p.z), n.p.z), 6), c: '#ffffff', a: 0.45, a1: 0.15 })), TB.drop.geometry);
  WPM.forEach((m, i) => { const n = NODES[i]; m.visible = !!n; if (n) { m.position.copy(n.p); m.material = wpMat[n.k]; setLabel(LBN[i], n.e.id.replace(/^(LSZH|LEBL)(\d.*)$/, '$1 $2'), n.s + (n.e.k === 'dest' && n.e.ap === f.altn ? ' · alternate' : '')); LBN[i].d.style.setProperty('--c', '#' + wpMat[n.k].color.getHexString()); } });
  TCD = []; if (cur && cur.r.ok && !f.air) { const pt = d => { for (const l of lanes(cur.p)) { const i = l.findIndex(q => q.d >= d); if (i > 0) { const u = (d - l[i - 1].d) / Math.max(1e-6, l[i].d - l[i - 1].d); return V(lerp(l[i - 1].x, l[i].x, u), yh(cur.r.at(d).h), lerp(l[i - 1].z, l[i].z, u)); } } return null; }; if (cur.r.tc > 0) TCD[0] = pt(cur.r.tc); if (cur.r.td < cur.r.D) TCD[1] = pt(cur.r.td); }
  drawGlobe(a, t); dirty = true;
}
const gcL = L => { const o = []; for (let i = 1; i < L.length; i++) { const A = gv(L[i - 1], 0.35), B = gv(L[i], 0.35), an = A.angleTo(B), n = Math.max(2, Math.ceil(an / 0.03)); for (let k = i > 1 ? 1 : 0; k <= n; k++) o.push(A.clone().lerp(B, k / n).setLength(RG + 0.35)); } return o; };
function drawGlobe(a, t) {
  const L = p => p.L.filter(isW); tubeGeo([{ p: gcL(L(REFP.p)), c: COL.ofp, a: showOfp() || S.f.dup ? 0.8 : 0 }], GT.ofp.geometry); tubeGeo(a && L(a.p).length > 1 ? [{ p: gcL(L(a.p)), c: COL.act }] : [], GT.act.geometry); tubeGeo(t ? [{ p: gcL(L(t.p)), c: COL.tmp }] : [], GT.tmp.geometry);
  GNODES = []; const dup = S.f.dup ? S.f.dup.L : [], ids = {}; dup.forEach(q => { GNODES.push({ p: gv(q, 0.4), n: q.id, s: q.n + (q.c ? ', ' + q.c : ''), c: COL.dup }); ids[q.id] = 1; });
  const far_ = (t || a || { p: { L: [] } }).p.L.filter(e => isW(e) && !onMap(e)); far_.forEach(e => { if (!ids[e.id]) { const q = vor(e.id).find(x => near(x, e)); GNODES.push({ p: gv(e, 0.4), n: e.id, s: q ? q.n + ', ' + q.c : cooS(e), c: COL.disc }); } });
  GNODES.push({ p: gv(APT.LSZH, 0.4), n: 'Zurich', s: '', c: '#fff' }, { p: gv(APT.LEBL, 0.4), n: 'Barcelona', s: '', c: '#fff' }); GNODES.length = Math.min(12, GNODES.length);
  glG.children.forEach((m, i) => { const n = GNODES[i]; m.visible = !!n; if (n) { m.position.copy(n.p); m.material.color.set(n.c); setLabel(LBG[i], n.n, n.s); LBG[i].d.style.setProperty('--c', n.c); } });
}
// Grösse der Marken nach Abstand
function placeMarks() { for (const m of WPM) if (m.visible) m.scale.setScalar(camera.position.distanceTo(m.position) * PX.k * (phone() ? 5 : 6.5)); for (const m of glG.children) if (m.visible) m.scale.setScalar(camera.position.distanceTo(m.position) * PX.k * 9); }
