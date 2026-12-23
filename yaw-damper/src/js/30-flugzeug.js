// Die Flugzeuge: Dejans Boeing 747-8 (Gierdämpfer) und Boeing 737-200 (Mach trim), beide über gemeinsam/flugzeug-auszug.js. Jedes wird erst
// gebaut, wenn es gebraucht wird. Ruder folgen der Rechnung; Seitenruder und Höhenruder sind vergrössert gezeichnet (RK), sonst sähe man sie kaum.
const RK = 4, CG = { yd: 38, mt: 13.9 }, SPANW = { yd: 68.4, mt: 28.35 }, AP = { yd: null, mt: null };
const quatE = (() => { const e = new T.Euler(0, 0, 0, 'YZX'); return (q, ph, ps, th) => q.setFromEuler(e.set(ph, -ps, th, 'YZX')); })();
function plane(ac) {
  if (AP[ac]) return AP[ac]; let B; const G = group(scene);
  try { B = ac === 'yd' ? window.makeB7478(T, renderer, {}) : window.makeB732(T, renderer, {}); } catch (e) { console.error(ac, e); fail('The aircraft could not be built. Please reload the page.'); throw e; }
  B.ROOT.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; }); for (const c of B.comps) if (c.vis === false) c.g.visible = false;
  B.ROOT.position.set(CG[ac], 0, 0); G.add(B.ROOT); const o = AP[ac] = { ac, B, G, key: '', at: (X, y, z) => V(CG[ac] - X, y, z || 0) }; G.updateMatrixWorld(true); return o;
}
/* ---------- Ruder ---------- */
function pose747(A, dU, dL, da, app) {
  const k = [dU, dL, da].map(v => Math.round(v / DEG * 40)).join() + app; if (k === A.key) return; A.key = k; const N = A.B.ANIM, sp = A.B.setPivot, r = v => clamp(v * RK, -32 * DEG, 32 * DEG);
  // Hinterkante links (δr +) = Drehung um die nach oben zeigende Achse; oberes Ruder ist das zweite
  N.rud.forEach((p, i) => sp(p, (i ? r(dU) : r(dL)) * RSGN)); const a = clamp(da / DEG * 1.0, -20, 20);
  N.flaperon.forEach(p => sp(p, -(p.side > 0 ? a : -a) * DEG * p.side)); N.ail.forEach(p => sp(p, app ? -(p.side > 0 ? a : -a) * DEG * p.side : 0)); N.spoil.forEach(p => sp(p, p.n >= 3 ? Math.max(0, p.side < 0 ? a : -a) * 1.2 * DEG * p.side : 0));
  if (A.app !== app) { A.app = app; const f = app ? 25 : 0, q = f / 30; N.kru.forEach(p => sp(p, -(app ? 1 : 0) * (p.vc ? 2.15 : 1.95) * p.side)); N.flaps.forEach(p => { sp(p, -f * (p.aft ? 0.62 : 0.9) * DEG * p.side, V(0.62 * p.cf * q, -0.10 * p.cf * q, 0)); if (p.aft) sp(p.aft, -f * 0.6 * DEG * p.side); }); A.B.poseGear(app ? 1 : 0); }
}
const RSGN = -1;
function pose737(A, de, tu) { const k = Math.round(de * 40) + '|' + Math.round(tu * 40); if (k === A.key) return; A.key = k; A.B.ANIM.ths.forEach(p => A.B.setPivot(p, tu * DEG)); A.B.ANIM.elev.forEach(p => A.B.setPivot(p, clamp(de * RK, -26, 26) * DEG * p.side)); }

/* ---------- Abzüge für den Vergleich: sichtbare Netze mit fester Lage, Geometrie und Werkstoff geteilt ---------- */
const TW = { yd: [], mt: [] };
function flatCopy(ac) {
  const A = plane(ac), g = new T.Group(), vis = A.G.visible; A.G.visible = true; A.G.position.set(0, 0, 0); A.G.quaternion.identity(); A.G.updateMatrixWorld(true); const skip = new Set(ac === 'yd' ? [GY.g] : []);
  const walk = o => { if (!o.visible || skip.has(o)) return; if (o.isMesh && !o.isInstancedMesh) { const m = new T.Mesh(o.geometry, o.material); m.matrixAutoUpdate = false; m.matrix.copy(o.matrixWorld); m.renderOrder = o.renderOrder; g.add(m); } o.children.forEach(walk); }; walk(A.B.ROOT); A.G.visible = vis; return g;
}
function twin(ac, i) { if (!TW[ac][i]) { const h = group(scene), f = TW[ac].find(Boolean); if (ac === 'yd') pose747(plane(ac), 0, 0, 0, false); else pose737(plane(ac), 0, 0); h.add(f ? f.children[0].clone() : flatCopy(ac)); TW[ac][i] = h; } return TW[ac][i]; }

/* ---------- Lage ---------- */
const calmMotion = matchMedia('(prefers-reduced-motion: reduce)');
function placePlane(s, x, y, z) {
  const A = plane(s.k), O = AP[s.k === 'yd' ? 'mt' : 'yd']; if (O) O.G.visible = false; A.G.visible = true; A.G.position.set(x, y, z); quatE(A.G.quaternion, s.ph, s.ps, s.th);
  if (s.k === 'yd') { pose747(A, s.dU, s.dL, s.da, s.fc === 'app'); GY.pose(s); } else pose737(A, s.de + s.mt, s.tu); A.G.updateMatrixWorld(true); return A;
}
const acOf = () => S.mode === 'yd' ? 'yd' : S.mode === 'cmp' ? CMP[S.cmp].ac : 'mt', PG = () => AP[acOf()].G;
