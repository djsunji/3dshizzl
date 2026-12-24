// Die Airbus A350-900 des Repos im Flug: Flügel biegen sich nach der Rechnung, Querruder, äussere Spoiler und Höhenruder folgen dem System.
// Pfeile zeigen den Auftrieb, Bögen an der Wurzel das Biegemoment, der helle Geisterflügel den Flug ohne System.
const TWX = 3, X0 = 33, LEN = 66.8;                                    // Biegung dreifach gezeichnet; Nase 33 m vor dem Ursprung
const sin32 = Math.sin(32 * DEG);
const AC = group(scene); AC.rotation.order = 'YZX'; const U0 = flexU(AC), U1 = flexU(AC);
const J = window.makeA350(T, renderer, { low: LOW }), SP = J.setPivot; J.ROOT.position.x = X0; AC.add(J.ROOT);
J.ROOT.traverse(o => { if (o.isSprite) o.visible = false; }); for (const c of J.comps) if (c.vis === false) c.g.visible = false;
const under = (o, ids) => { for (let p = o; p; p = p.parent) if (ids.some(k => J.byId[k] && p === J.byId[k].g)) return true; return false; };
flexGroup(J.ROOT, U0, 'a', o => under(o, ['rumpf', 'radom', 'tueren', 'hoehenleitwerk', 'hoehenruder', 'seitenleitwerk', 'seitenruder']), o => under(o, ['gondel', 'pylone', 'triebwerk', 'verkleidung', 'antennen', 'hauptfahrwerk', 'bugfahrwerk']));
const SPO3 = J.ANIM.spoil.filter(p => p.n >= 5);
paintCtl([J.byId.querruder.g], CC.ail); paintCtl(SPO3.map(p => p.g), CC.spo); paintCtl([J.byId.hoehenruder.g], CC.ele);
J.ROOT.traverse(c => { for (const m of c.material ? [].concat(c.material) : []) if (m.envMapIntensity !== undefined && !m._e) { m._e = 1; m.envMapIntensity *= 0.85; } });
// Geisterflügel: dieselbe Haut, nach dem Flug ohne System gebogen
const GHOST = group(AC); { const src = []; AC.updateMatrixWorld(true); for (const id of ['fluegel', 'spitze']) if (J.byId[id]) J.byId[id].g.traverse(o => { if (o.isMesh) src.push(o); }); const m0 = flexMat(mStd(CC.ghost, { roughness: 0.6, metalness: 0, transparent: true, opacity: 0.42, depthWrite: false, emissive: CC.ghost, emissiveIntensity: 0.45 }), U1, 'g', true); for (const o of src) { const m = new T.Mesh(o.geometry, m0); m.matrixAutoUpdate = false; m.matrix.copy(o.matrixWorld); m.frustumCulled = false; m.renderOrder = 4; GHOST.add(m); } }
// Rand des Geisterflügels als rote Linie, damit er auch von hinten zu sehen ist
const GE = [2, 6, 10, 13, 16, 19, 21, 23], GRIM = new T.InstancedMesh(new T.CylinderGeometry(0.11, 0.11, 1, 8), new T.MeshBasicMaterial({ color: lin('#ff4d5e'), toneMapped: false }), 4 * (GE.length - 1)); GRIM.frustumCulled = false; GHOST.add(GRIM);
function placeRim() { let k = 0; const q = new T.Quaternion(); for (const sd of [-1, 1]) for (const f of [0, 1]) for (let i = 0; i < GE.length - 1; i++) { const a = wpt(sd, GE[i], f, U1), b = wpt(sd, GE[i + 1], f, U1), d = b.clone().sub(a), l = d.length(); q.setFromUnitVectors(V(0, 1, 0), d.divideScalar(l)); m4.compose(a.add(b).multiplyScalar(0.5), q, V(1, l, 1)); GRIM.setMatrixAt(k++, m4); } GRIM.instanceMatrix.needsUpdate = true; }

/* ---------- Pfeile und Bögen ---------- */
const NA = 10, LA = [], SA = []; for (const sd of [-1, 1]) for (let i = 0; i < NA; i++) { const q = arrow(CC.lift, 0.15); AC.add(q); LA.push({ q, sd, i: Math.round((i + 0.5) / NA * R.N - 0.5) }); }
const DOTS = new T.InstancedMesh(new T.SphereGeometry(0.34, 12, 8), new T.MeshBasicMaterial({ color: lin('#ff8a94'), toneMapped: false }), NA * 2); DOTS.frustumCulled = false; AC.add(DOTS);
// Bogen an der Wurzel: wie stark der Auftrieb den Flügel nach oben biegt
function bendArrow(sd) {
  const g = group(AC, [X0 - 31.5, -1.2, sd * R.Y0]), mat = mStd('#16a34a', { roughness: 0.4, emissive: '#16a34a', emissiveIntensity: 0.35 }), body = mesh(new T.BufferGeometry(), mat, g), tip = mesh(new T.ConeGeometry(0.62, 1.5, 16), mat, g), r = 6.6; let key = '';
  const P = u => V(0, Math.sin(u) * r, sd * Math.cos(u) * r), c0 = lin('#16a34a'), c1 = lin('#f2a516'), c2 = lin('#e0364b');
  g.set = m => { const q = Math.round(clamp(m, -0.3, 2.2) * 40) / 40; g.visible = Math.abs(q) > 0.05; if (!g.visible || key === q) return; key = q; const a0 = -0.35, a1 = a0 + q * 0.72, pts = []; for (let i = 0; i <= 20; i++) pts.push(P(lerp(a0, a1, i / 20))); body.geometry.dispose(); body.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 26, 0.23, 8, false); const t = P(a1), d = P(a1 + Math.sign(q) * 0.02).sub(t).normalize(); tip.position.copy(t).addScaledVector(d, 0.6); tip.quaternion.setFromUnitVectors(V(0, 1, 0), d); g.top = P(a1 + 0.12); mat.color.copy(q > 1.35 ? c1.clone().lerp(c2, clamp((q - 1.35) / 0.25, 0, 1)) : c0.clone().lerp(c1, clamp((q - 1.05) / 0.3, 0, 1))); mat.emissive.copy(mat.color); };
  g.top = V(0, 0, 0); return g;
}
const BA = [-1, 1].map(bendArrow);

/* ---------- Fühler, Rechner, Signale und Laser ---------- */
const SENS = group(AC), pip = (c, r) => mesh(new T.SphereGeometry(r, 18, 12), new T.MeshBasicMaterial({ color: lin(c), toneMapped: false, depthTest: false, transparent: true }), SENS);
const mk = { nose: [pip(CC.sen, 0.42), pip(CC.sen, 0.42)], acc: [pip(CC.sen, 0.5)], comp: [mesh(new T.BoxGeometry(1.7, 1.1, 1.7), new T.MeshBasicMaterial({ color: lin('#1d6fe0'), toneMapped: false, depthTest: false, transparent: true, opacity: 0.92 }), SENS)] };
for (const k in mk) mk[k].forEach(m => { m.renderOrder = 20; }); mk.nose.forEach((m, i) => m.position.set(X0 - R.XPROBE, -0.6, (i ? 1 : -1) * 2.6)); mk.acc[0].position.set(0, -1.2, 0); mk.comp[0].position.set(X0 - 9, -1.6, 0);
const NB = 13, BEADS = new T.InstancedMesh(new T.SphereGeometry(0.26, 10, 8), new T.MeshBasicMaterial({ color: lin(CC.sen), toneMapped: false, depthTest: false, transparent: true }), NB * 2 + 10); BEADS.frustumCulled = false; BEADS.renderOrder = 19; SENS.add(BEADS);
const BEAM = group(AC), bm = new T.MeshBasicMaterial({ color: lin('#35e07a'), transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide, toneMapped: false }), cone = mesh(new T.CylinderGeometry(1, 0.03, 1, 40, 1, true), bm, BEAM), ring = mesh(new T.TorusGeometry(1, 0.05, 10, 60), new T.MeshBasicMaterial({ color: lin('#35e07a'), toneMapped: false }), BEAM);
cone.rotation.z = -Math.PI / 2; ring.rotation.y = Math.PI / 2;

/* ---------- Augenblick aus den Reihen lesen ---------- */
const at0 = (r, k, t) => { const u = clamp((t + r.pre) / r.dt, 0, r.t.length - 1.001), i = Math.floor(u), f = u - i, a = r[k][i], b = r[k][i + 1]; return typeof a === 'number' ? a + (b - a) * f : a.map((v, j) => v + (b[j] - v) * f); };
const NOW = { n: 1, M: 0, a: 0, s: 0, el: 0, w: 0, e: 0 }; let RUN = null, REF = null;
function runs() { RUN = FL(); REF = S.on ? FL(false) : RUN; }
const m4 = new T.Matrix4(), q0 = new T.Quaternion(), s1 = V(1, 1, 1);
// Lage eines Punktes am Flügel wie gezeichnet: sd −1 links, Streifen j, f Anteil der Tiefe
function wpt(sd, j, f, U) { const P = RUN.P, q = (U || U0).uF.value, y = P.y[j], u = clamp((y - R.Y0) / (P.b - R.Y0), 0, 1) * (NW - 1), i = Math.min(NW - 2, Math.floor(u)), k = u - i, w = lerp(q[i].x, q[i + 1].x, k), t = lerp(q[i].y, q[i + 1].y, k), xq = X0 - P.x[j], x = xq + (0.25 - f) * P.c[j], y0 = J.W.yr(y <= 11 ? y : 11 + (y - 11) * (R.B - 11) / (P.b - 11)) + (y > 11 ? (y - 11) * (1 - (R.B - 11) / (P.b - 11)) * 0.098 : 0); return V(x, y0 + 0.05 * P.c[j] + w + Math.sin(t) * (x - (X0 - P.x[j])), sd * y); }
function setFlex(U, P, e, S1) { U.uB.value.set(R.Y0, P.b, 11, (P.b - 11) / (R.B - 11)); for (let i = 0; i < NW; i++) { const u = i / (NW - 1), y = lerp(R.Y0, P.b, u), j = clamp(Math.round(u * R.N - 0.5), 0, R.N - 1); U.uX.value[i] = X0 - P.x[j]; U.uF.value[i].set(TWX * e * u * u * (3 - u) / 2, -TWX * e * (3 * u - 1.5 * u * u) / (P.b - R.Y0) * sin32, S1 ? S1[clamp(Math.floor(u * R.N), 0, R.N - 1)] : 0); void y; } }
const KL = 7.5 / 45000;                                                // Pfeillänge: Meter je Newton und Meter Spannweite
function placeAc() {
  const r = RUN, o = REF, t = S.tm, P = r.P, fade = 1 - smooth(t, SHOW[S.gust] - 0.45, SHOW[S.gust]), g = k => at0(r, k, t), h = (k) => at0(o, k, t);
  Object.assign(NOW, { n: g('n'), M: 1 + g('M') / r.B0.M, Mo: 1 + h('M') / o.B0.M, a: g('a'), s: g('s'), el: g('el'), w: g('w'), e: g('e'), eo: h('e'), th: g('th'), no: h('n') });
  AC.position.y = clamp(g('h') * fade, -6, 6); AC.rotation.z = NOW.th * DEG * fade * (S.gust === 'pull' ? 1 : 2);
  for (const p of J.ANIM.ail) SP(p, NOW.a * DEG * p.side); for (const p of SPO3) SP(p, NOW.s * DEG * p.side); for (const p of J.ANIM.elev) SP(p, -NOW.el * DEG * p.side);
  setFlex(U0, P, NOW.e, g('S')); flexSync(U0); U0.uTint.value = S.stress ? 1 : 0;
  GHOST.visible = S.ghost && S.on; if (GHOST.visible) { setFlex(U1, P, NOW.eo, null); flexSync(U1); placeRim(); }
  const L = g('L'), Lo = h('L'), dy = P.dy; let k = 0; for (const a of LA) { const l = (r.B0.L[a.i] + L[a.i]) / dy * KL, p = wpt(a.sd, a.i, 0.3), up = l >= 0; a.q.visible = S.lift; if (S.lift) a.q.set(p.add(V(0, up ? 0.15 : -0.6, 0)), V(0, up ? 1 : -1, 0), Math.max(0.02, Math.abs(l))); const lo = (o.B0.L[a.i] + Lo[a.i]) / dy * KL; m4.compose(V(p.x, p.y + lo, p.z), q0, s1); DOTS.setMatrixAt(k++, m4); } DOTS.visible = S.lift && S.on; DOTS.instanceMatrix.needsUpdate = true;
  BA.forEach(b => b.set(NOW.M));
  SENS.visible = S.sig && S.on; if (SENS.visible) { mk.nose.forEach(m => { m.visible = S.sen === 'nose'; }); mk.acc[0].visible = S.sen === 'acc'; mk.comp[0].visible = S.view !== 'front'; const act = Math.max(Math.abs(NOW.a) / 10, NOW.s / 10); let b = 0; const ph = (performance.now() / 1400) % 1, c = mk.comp[0].position, put = (p, s) => { m4.compose(p, q0, V(s, s, s)); BEADS.setMatrixAt(b++, m4); };
    const src = S.sen === 'nose' ? mk.nose[0].position : S.sen === 'acc' ? mk.acc[0].position : V(X0 + 0.3, -1, 0); for (let i = 0; i < 8; i++) put(src.clone().lerp(c, (i + ph) / 8), Math.abs(sensed()) > 0.06 ? 1 : 0.35);
    for (const sd of [-1, 1]) for (let i = 0; i < NB; i++) { const u = (i + ph) / NB, root = V(X0 - 34.5, -1.4, sd * R.Y0); let p; if (u < 0.35) p = c.clone().lerp(root, u / 0.35); else { const v = (u - 0.35) / 0.65, j = clamp(v * (R.N - 4), 0, R.N - 2), i0 = Math.floor(j); p = wpt(sd, i0, 0.62).lerp(wpt(sd, i0 + 1, 0.62), j - i0); } put(p, 0.35 + 0.9 * Math.min(1, act * 1.4)); } BEADS.count = b; BEADS.instanceMatrix.needsUpdate = true; }
  BEAM.visible = S.sig && S.on && S.sen === 'lidar'; if (BEAM.visible) { const l = S.look, w = l * 0.055 + 0.6; cone.scale.set(w, l, w); cone.position.set(X0 + l / 2, -1, 0); ring.position.set(X0 + l, -1, 0); ring.scale.setScalar(w); const hot = Math.min(1, Math.abs(sensed()) * 2); ring.material.color.copy(lin('#35e07a')).lerp(lin('#ffffff'), hot); bm.opacity = 0.16 + 0.16 * hot; }
}
// was der Fühler gerade misst, −1 … 1 der stärksten Böe
const wAtX = (x, t) => { const r = RUN; if (S.gust === 'pull') return 0; const k = S.gust + S.H + '_' + S.k; if (wAtX.k !== k) { wAtX.k = k; wAtX.f = R.gustAt(r.o); } return wAtX.f(r.V * t - (X0 - x)) / Math.sqrt(R.SIG); };       // m/s wahr am Ort x im Bild
const sensed = () => S.sen === 'acc' ? (NOW.n - 1) / 0.9 : wAtX(S.sen === 'nose' ? X0 - R.XPROBE : X0 + S.look, S.tm) / 14;
