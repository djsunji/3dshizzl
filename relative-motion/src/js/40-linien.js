// Was die Bewegung zeigt: Wege über Grund, Sichtlinien zu gleichen Zeiten (parallel = Kollisionskurs), Weg des anderen von dir aus gesehen,
// Pfeile (Geschwindigkeit des anderen minus deine), kleinster Abstand, Peilscheibe um dein Flugzeug, Gradmarken im Blick aus dem Fenster.
const FUT = tubes(2.2), PAST = tubes(4.2), RUNG = tubes(1.7), SIGHT = tubes(3), REL = tubes(3.4), DROP = tubes(1.4), POST = tubes(2.4), CIRC = tubes(2.2), AZ = tubes(1.8), CPAL = tubes(3.6);
[DROP, POST, CIRC, FUT, RUNG, PAST, REL, SIGHT, CPAL, AZ].forEach((m, i) => { m.renderOrder = 8 + i; scene.add(m); });
const put = (m, L) => { m.visible = L.length > 0; if (L.length) tubeGeo(L, m.geometry); };
const part = (P, t0, t1, n) => { const L = []; for (let i = 0; i <= n; i++) L.push(pV(at(P, lerp(t0, t1, i / n)))); return L; };
const relP = t => { const a = AC[0].position, p = at(FL.P, t), q = at(FL.Q, t); return V(a.x + q.x - p.x, a.y + Y(hB(q)) - Y(hB(p)), a.z + q.z - p.z); };   // Lage des anderen zur Zeit t, an deinem heutigen Ort angehängt
const RN = 9, tEnd = () => FL.hit ? FL.T : Math.min(FL.T, FL.cpa.t), rungT = i => tEnd() * i / RN;
/* ---------- Pfeile ---------- */
const mkArr = c => { const a = arrow(c, 1); const m = new T.MeshBasicMaterial({ color: new T.Color(c), depthTest: false, transparent: true }); a.traverse(o => { if (o.isMesh) { o.renderOrder = 22; o.material = m; } }); scene.add(a); return a; };
const AB = mkArr(COL.oth), AA = mkArr(COL.own), AR = mkArr(COL.rel);
function setArr(A, p, d, w) { const L = d.length(); if (L < w * 3) { A.visible = false; return; } const { sh, hd } = A.userData, hl = Math.min(w * 6, L * 0.5); A.visible = true; A.position.copy(p); A.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); sh.scale.set(w, L - hl, w); sh.position.y = (L - hl) / 2; hd.scale.set(w, hl / 6, w); hd.position.y = L - hl / 2; }
/* ---------- Peilscheibe ---------- */
const DT = canvasTex(1024, 1024), DIAL = mesh(new T.CircleGeometry(1, 96), new T.MeshBasicMaterial({ map: DT.t, transparent: true, depthWrite: false, depthTest: false, side: T.DoubleSide }), group(scene), null, [-Math.PI / 2, 0, 0]); DIAL.renderOrder = 7;
(function scheibe() {
  const g = DT.g, c = 512; g.fillStyle = 'rgba(8,16,34,.5)'; g.beginPath(); g.arc(c, c, 506, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 7; g.beginPath(); g.arc(c, c, 500, 0, TAU); g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let a = 0; a < 360; a += 10) { const r = (a - 90) * DEG, k = a % 30 ? 474 : 452; g.lineWidth = a % 30 ? 4 : 9; g.beginPath(); g.moveTo(c + Math.cos(r) * k, c + Math.sin(r) * k); g.lineTo(c + Math.cos(r) * 498, c + Math.sin(r) * 498); g.stroke(); if (a % 30 === 0) { g.fillStyle = a ? '#fff' : '#ff9cc8'; g.font = '700 58px Inter, system-ui, sans-serif'; g.fillText(a > 180 ? 360 - a : a, c + Math.cos(r) * 400, c + Math.sin(r) * 400); } } DT.t.needsUpdate = true;
})();
/* ---------- Treffpunkt ---------- */
const PIN = group(scene); { const c = mStd('#ffffff', { emissive: new T.Color('#ffffff'), emissiveIntensity: 0.25 }), r = mStd(COL.red, { emissive: new T.Color(COL.red), emissiveIntensity: 0.35, side: T.DoubleSide }); mesh(new T.CylinderGeometry(0.03, 0.03, 1, 10), c, PIN, [0, 0.5, 0]); mesh(new T.BoxGeometry(0.42, 0.26, 0.02), r, PIN, [0.22, 0.86, 0]); }
const axisP = (al, h) => { const p = ahead(FL.o, FL.o.trk, al); return V(p.x, Y(h), p.z); };
// feste Punkte der Fälle auf einer Linie: Treffpunkt, Ort zum Bremsen, gleiche Höhe
let MARK = { pin: null, txt: '', cut: null, lev: null };
flHooks.push(F => {
  const m = MARK = { pin: null, txt: '', cut: null, lev: null }, h = F.P[0].h;
  if (F.g === 'line') { const x = F.k === 'gap' || F.k === 'slow' ? F.fix : F.k === 'vert' ? F.x : isFinite(F.x) && !F.far ? F.x : null; if (x !== null) { const hh = hB(at(F.P, Math.min(F.T, F.tm))); m.pin = axisP(x, hh); m.txt = F.short; } if (F.k === 'slow') m.cut = axisP(F.cut, h); if (F.k === 'vert' && isFinite(F.tv) && F.tv < F.T) { const a = at(F.P, F.tv), b = at(F.Q, F.tv); m.lev = [pV(a), pV(b)]; } }
});
/* ---------- je Bild ---------- */
let lineK = '';
function drawLines() {
  const F = FL, rv = S.view === 'rel', eye = S.view === 'eye', cr = F.g === 'cross', bl = S.blind, a = AC[0].position, b = pV(at(F.Q, S.t)), k = [FL_KEY, S.t.toFixed(2), S.view, bl, S.frz].join('|'), DN = camera.position.distanceTo(a) * PX.k;
  // Pfeile und Scheibe hängen an der Kameraentfernung: jedes Bild
  DIAL.parent.visible = rv && cr && !bl && !(FL.oth === 'cb' && NOW.d < 14); if (DIAL.parent.visible) { DIAL.parent.position.copy(a); DIAL.parent.rotation.y = -NOW.a.trk * DEG; DIAL.parent.scale.setScalar(DN * (phone() ? 66 : 96)); }
  const tri = rv && cr && !bl && !S.done; if (tri) { const s = F.span * 0.24 / Math.max(NOW.a.gs, NOW.b.gs, F.vr || 0) * NMK, w = camera.position.distanceTo(b) * PX.k * (phone() ? 1.8 : 2.4), vb = V(_s(NOW.b.trk), 0, -_c(NOW.b.trk)).multiplyScalar(NOW.b.gs * s), va = V(_s(NOW.a.trk), 0, -_c(NOW.a.trk)).multiplyScalar(-NOW.a.gs * s); setArr(AB, b, vb, w); setArr(AA, b.clone().add(vb), va, w); setArr(AR, b, vb.clone().add(va), w * 1.15); } else AB.visible = AA.visible = AR.visible = false;
  PIN.visible = !!MARK.pin && !bl && !eye && !rv; if (PIN.visible) { PIN.position.copy(MARK.pin); PIN.scale.setScalar(clamp(camera.position.distanceTo(PIN.position) * PX.k * (phone() ? 40 : 54), 0.05, 40)); }
  if (k === lineK) return; lineK = k; const own = COL.own, oth = F.ghost ? COL.plan : COL.oth, g = !eye && !rv;
  put(FUT, g && !bl && !S.done ? [{ p: part(F.P, S.t, F.T, 60), c: own, a: 0.55, dash: 34 }, { p: part(F.Q, S.t, F.T, 60), c: oth, a: 0.55, dash: 34 }] : []);
  put(PAST, g && S.t > 0 ? [{ p: part(F.P, 0, S.t, 90), c: own }, { p: part(F.Q, 0, S.t, 90), c: oth }] : []);
  put(DROP, eye || F.oth === 'cb' && rv ? [] : [a, b].slice(0, F.oth === 'cb' ? 1 : 2).map((p, i) => ({ p: seg(p, V(p.x, hY(p.x, p.z), p.z), 6), c: i ? oth : own, a: 0.5 })));
  // Sichtlinien zu gleichen Zeiten
  const R = []; if (g && cr && !bl) for (let i = 0; i < RN; i++) { const t = rungT(i); if (t < S.t - 1e-6) R.push({ p: seg(pV(at(F.P, t)), pV(at(F.Q, t)), 8), c: COL.white, a: 0.62 }); } put(RUNG, R);
  put(SIGHT, eye || bl ? [] : [{ p: seg(a, b, 12), c: cr ? (F.hit && !F.icpt ? COL.red : COL.white) : COL.rel, a: 0.95 }]);
  // Weg des anderen von dir aus gesehen
  const L = []; if (rv && !bl) { const A = [], B = []; for (let i = 0; i <= 80; i++) A.push(relP(S.t * i / 80)); for (let i = 0; i <= 60; i++) B.push(relP(lerp(S.t, F.T, i / 60))); if (S.t > 0) L.push({ p: A, c: COL.rel }); if (S.t < F.T) L.push({ p: B, c: COL.rel, a: 0.85, dash: 26 }); } put(REL, L);
  // kleinster Abstand
  const C = []; if (cr && !F.hit && !bl && !eye) { if (rv) C.push({ p: seg(a, relP(F.cpa.t), 10), c: F.cpa.d < (F.sep || 0) ? COL.red : COL.ok }); else if (S.t >= F.cpa.t) C.push({ p: seg(pV(at(F.P, F.cpa.t)), pV(at(F.Q, F.cpa.t)), 10), c: F.cpa.d < (F.sep || 0) ? COL.red : COL.ok }); } put(CPAL, C);
  // Ring: 5 NM um dich, beim Gewitter 20 NM um die Wolke
  const o = F.cell ? b : a, ring = F.sep && !bl && !eye && (rv || F.cell) ? [{ p: [...Array(72)].map((_, i) => V(o.x + Math.cos(i / 72 * TAU) * F.sep * NMK, a.y, o.z + Math.sin(i / 72 * TAU) * F.sep * NMK)), c: COL.red, a: 0.85, closed: true, dash: 40 }] : []; put(CIRC, ring);
  // Minutenpfosten und Marken auf der Linie
  const Q = []; if (F.g === 'line' && g && !bl) { const st = F.T > 1500 ? 300 : F.T > 240 ? 60 : 30, up = F.span * 0.011; for (const [P, c] of [[F.P, own], [F.Q, oth]]) for (let t = st; t <= S.t; t += st) { const p = pV(at(P, t)); Q.push({ p: [p, V(p.x, p.y + up, p.z)], c }); }
    if (MARK.cut) Q.push({ p: seg(MARK.cut, V(MARK.cut.x, hY(MARK.cut.x, MARK.cut.z), MARK.cut.z), 6), c: own }); if (MARK.lev) Q.push({ p: seg(MARK.lev[0], MARK.lev[1], 20), c: COL.red, a: 0.9, dash: 18 }); } put(POST, Q);
  // Gradmarken am Horizont, fest zu deiner Nase
  const Z = []; if (eye) { const r = 3; for (let d = -180; d < 180; d += 5) { const h = (NOW.a.trk + d) * DEG, x = a.x + Math.sin(h) * r, z = a.z - Math.cos(h) * r, m = d % 10 ? 0.025 : 0.05; Z.push({ p: [V(x, a.y - 0.13, z), V(x, a.y - 0.13 + m, z)], c: d === 0 ? COL.own : COL.white, a: 0.9 }); } } put(AZ, Z);
}
