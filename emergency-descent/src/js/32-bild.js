// Im Bild: geflogener Weg mit Vorhang bis zum Boden, gefärbt nach Kabinenhöhe (grün bis 10,000 ft, gelb bis 14,000 ft, rot darüber),
// Grid MORA als Stufen mit Zahlen wie auf der Streckenkarte, Verkehr auf der Strecke, Lot zum Boden.
const COL = { ok: '#3ddc7f', mid: '#ffb21e', red: '#ff3b4a', own: '#ff4fa0', floor: '#ff9a3c', traf: '#5aa9ff', route: '#ffffff' };
const rgb = c => { const q = new T.Color(c); return [q.r, q.g, q.b]; }, CS = { ok: rgb(COL.ok), mid: rgb(COL.mid), red: rgb(COL.red) };
const caCol = ca => ca > CAB.drop ? CS.red : ca > CAB.warn + 150 ? CS.mid : CS.ok;
const serP = (R, i) => V(R.A.x[i], Y(R.A.h[i]), R.A.z[i]);
const FUT = tubes(2.2), PAST = tubes(4.4), DROP = tubes(1.6), ROUTE = tubes(2.2); FUT.renderOrder = 12; PAST.renderOrder = 13; DROP.renderOrder = 11; ROUTE.renderOrder = 6; scene.add(FUT, PAST, DROP, ROUTE);
const CURTM = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide }), CURT = mesh(new T.BufferGeometry(), CURTM, scene); CURT.frustumCulled = false; CURT.renderOrder = 5;
tubeGeo([{ p: [...Array(161)].map((_, i) => { const p = rtAt(RLEN * i / 160); return V(p.x, hY(p.x, p.z) + 0.35, p.z); }), c: COL.route, a: 0.7, dash: 60 }], ROUTE.geometry);
// Ende des gezeigten Stücks: 10,000 ft erreicht, sonst fünf Minuten nach dem Loch
const shownEnd = R => { const r = R.r; return S.mode === 'game' && !GAME.over ? Math.max(Math.min(R.n - 1, 420), 1) : r && r.t10 > 0 ? Math.min(R.n - 1, r.t10 + 20) : r && r.crash ? R.n - 1 : Math.min(R.n - 1, r && r.out && r.i0 < 0 ? Math.max(r.out + 60, 240) : r && r.i0 > 0 ? r.i0 + 600 : TEV + 330); };
let pastK = '', pastT = 0, dropK = '';
flHooks.push(R => {
  const pos = [], col = [], ST = 3, v = (p, y, c, a) => { pos.push(p.x, y, p.z); col.push(...c, a); }, n = S.mode === 'game' && !GAME.over ? 0 : R.n - 1;
  for (let i = 0; i < n; i += ST) { const j = Math.min(R.n - 1, i + ST), a = serP(R, i), b = serP(R, j), ca = caCol(R.A.ca[i]), cb = caCol(R.A.ca[j]), ga = hY(a.x, a.z), gb = hY(b.x, b.z); v(a, a.y, ca, 0.26); v(b, b.y, cb, 0.26); v(a, ga, ca, 0.03); v(b, b.y, cb, 0.26); v(b, gb, cb, 0.03); v(a, ga, ca, 0.03); }
  CURT.geometry.dispose(); CURT.geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); CURT.geometry.setAttribute('color', new T.Float32BufferAttribute(col, 4));
  const F = []; for (let i = 0; i < n; i += 4) F.push(i); if (n) F.push(n); tubeGeo(F.length < 2 ? [] : [{ p: F.map(i => serP(R, i)), cs: F.map(i => caCol(R.A.ca[i])), a: 0.55 }], FUT.geometry); pastK = '';
});
function drawPast(now) {
  const i1 = Math.floor(clamp(S.t, 0, FL.n - 1)), k = i1 + '|' + FL_KEY; if (k === pastK || now - pastT < 90 && pastK) return; pastK = k; pastT = now;
  const F = []; for (let i = 0; i < i1; i += 3) F.push(i); F.push(i1); const P = F.map(i => serP(FL, i)); P.push(V(S.ac.x, Y(S.ac.h), S.ac.z)); F.push(i1); tubeGeo(F.length < 3 ? [] : [{ p: P, cs: F.map(i => caCol(FL.A.ca[i])) }], PAST.geometry);
}
function drawDrop() { const a = S.ac, k = a.x.toFixed(2) + a.z.toFixed(2) + a.h.toFixed(0); if (k === dropK) return; dropK = k; tubeGeo([{ p: seg(V(a.x, Y(a.h), a.z), V(a.x, Y(a.g), a.z), 8), c: '#ffffff', a: 0.6 }], DROP.geometry); }

/* ---------- Grid MORA ---------- */
// Zwei Gruppen: die Felder unter der Strecke (von der Seite nur diese) und die Nachbarn
const MORA = group(scene), MSIDE = group(MORA), MNUM = [], MC = a => a <= 10000 ? COL.ok : a <= 14000 ? COL.mid : COL.red;
for (const own of [true, false]) (function stufen(G0) {
  const pos = [], col = [], L = [], v = (x, y, z, c, a) => { pos.push(x, y, z); col.push(...c, a); }, all = GRID.L.filter(c => c.lo >= 7 && c.lo < 9), cells = all.filter(c => (c.lo === 7.5) === own), at = (la, lo) => all.find(c => c.la === la && c.lo === lo);
  for (const c of cells) {
    const y = Y(c.alt), k = rgb(MC(c.alt)), wall = (x0, z0, x1, z1, o) => { const y2 = o ? Y(o.alt) : 0; if (y <= y2) return; v(x0, y, z0, k, 0.2); v(x1, y, z1, k, 0.2); v(x0, y2, z0, k, 0.04); v(x1, y, z1, k, 0.2); v(x1, y2, z1, k, 0.04); v(x0, y2, z0, k, 0.04); };
    v(c.x0, y, c.z0, k, 0.26); v(c.x1, y, c.z0, k, 0.26); v(c.x0, y, c.z1, k, 0.26); v(c.x1, y, c.z0, k, 0.26); v(c.x1, y, c.z1, k, 0.26); v(c.x0, y, c.z1, k, 0.26);
    wall(c.x0, c.z0, c.x1, c.z0, at(c.la + 0.5, c.lo)); wall(c.x0, c.z1, c.x1, c.z1, at(c.la - 0.5, c.lo)); wall(c.x0, c.z0, c.x0, c.z1, at(c.la, c.lo - 0.5)); wall(c.x1, c.z0, c.x1, c.z1, at(c.la, c.lo + 0.5));
    const q = [[c.x0, c.z0], [c.x1, c.z0], [c.x1, c.z1], [c.x0, c.z1]], P = []; q.forEach((a, i) => { const b = q[(i + 1) % 4]; for (let s = 0; s < 16; s++) P.push(V(lerp(a[0], b[0], s / 16), y, lerp(a[1], b[1], s / 16))); }); L.push({ p: P, c: MC(c.alt), a: 0.95, closed: true });
    const K = canvasTex(200, 110), g = K.g, big = String(Math.floor(c.alt / 1000)), sm = String(c.alt % 1000 / 100); g.textBaseline = 'middle'; g.lineJoin = 'round'; g.font = '800 84px Inter, system-ui, sans-serif'; const w1 = g.measureText(big).width; g.font = '800 52px Inter, system-ui, sans-serif'; const w2 = g.measureText(sm).width, x0 = 100 - (w1 + w2 + 4) / 2; g.strokeStyle = 'rgba(8,14,26,.85)'; g.fillStyle = '#fff'; g.lineWidth = 14;
    for (const [t, x, yy, f] of [[big, x0, 58, 84], [sm, x0 + w1 + 4, 42, 52]]) { g.font = `800 ${f}px Inter, system-ui, sans-serif`; g.strokeText(t, x, yy); g.fillText(t, x, yy); } K.t.needsUpdate = true;
    const s = new T.Sprite(new T.SpriteMaterial({ map: K.t, transparent: true, depthTest: false, depthWrite: false, sizeAttenuation: false })); s.position.set((c.x0 + c.x1) / 2, y, (c.z0 + c.z1) / 2); s.renderOrder = 12; s.userData.c = c; G0.add(s); MNUM.push(s);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 4)); const m = mesh(g, CURTM.clone(), G0); m.renderOrder = 4; m.frustumCulled = false; const l = tubes(1.8); l.renderOrder = 4.5; tubeGeo(L, l.geometry); G0.add(l);
})(own ? group(MORA) : MSIDE);
MORA.visible = false;
