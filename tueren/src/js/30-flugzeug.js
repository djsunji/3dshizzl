// Der A321neo mit Kabine und Cockpit (a321neo/src/a321-auszug.js): Türen und Frachttüren öffnen, Cockpittür, eigene Scheibenwischer.
// Rahmen: x = OX − Station (m ab der Nase), y ab Boden, z nach rechts.
let A321;
try { A321 = window.makeA321Kabine(T, renderer); } catch (e) { console.error('A321', e); fail('The aircraft could not be built.'); throw e; }
const ACG = group(scene); ACG.add(A321.ROOT);
const SK = A321.skin, OX = A321.OX, CYF = A321.CY, PT = p => V(OX - p.x, CYF + p.y, -p.z), P3 = A321.PK;
for (const k of ['cargo', 'fc', 'fuel', 'hyd', 'elec', 'pneu', 'ac', 'oxy', 'water', 'fire', 'lights', 'nav', 'apu', 'dims', 'glow']) if (A321.G[k]) A321.G[k].visible = k === 'cargo';
A321.ROOT.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
A321.G.struct.each(o => { if (o.isLineSegments) o.visible = false; });
A321.pose({ gear: 1, conf: 0 });
/* ---------- Türen ---------- */
const PAX = A321.ANIM.doors.map((d, i) => ({ g: d.g, w: d.w, sd: d.side, n: Math.floor(i / 2) + 1, u: 0 }));
const CDS = A321.doorsArr.map((d, i) => ({ d, i, u: 0 }));
const paxP = (n, sd) => { const d = SK.DOORS[n - 1]; return A321.surfFrame(d.x, A321.tAtY(d.x, CYF + d.y1 - 0.25, sd), 0.1).p; };
const cdP = i => { const d = SK.CARGO[i], x = (d.x0 + d.x1) / 2; return A321.surfFrame(x, A321.tAtY(x, CYF + d.y1, 1), 0.1).p; };
function placeDoors(dt) {
  for (const p of PAX) { const t = S.open && p.sd > 0 && (p.n === 1 || p.n === 4) ? 1 : 0; p.u = dt > 0 ? lerp(p.u, t, 1 - Math.exp(-dt * 2.2)) : t; const q = R.doorPose(p.u); p.g.position.set(-q.fwd * (p.w + 0.12), q.up, p.sd * q.out); }
  for (const c of CDS) { const t = S.open ? 1 : 0; c.u = dt > 0 ? lerp(c.u, t, 1 - Math.exp(-dt * 1.4)) : t; if (c.i < 2) c.d.piv.quaternion.setFromAxisAngle(V(1, 0, 0), c.u * 118 * DEG); else SK.setPivot(A321.ANIM.cargo[2], -c.u * 80 * DEG); }   // die Bulk-Tür klappt nach innen
}
/* Farbmarken an den Türen */
const DMK = [];
function doorMark(i, col, pts) { const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts, true, 'catmullrom', 0.05), 120, 0.035, 8, true), new T.MeshBasicMaterial({ color: lin(col), toneMapped: false })); m.userData.k = i; ACG.add(m); DMK.push(m); }
const rim = (x0, x1, y0, y1, sd) => { const L = [], e = (x, y) => L.push(A321.surfFrame(x, A321.tAtY(x, CYF + y, sd), 0.035).p); for (let i = 0; i < 6; i++) e(lerp(x0, x1, i / 6), y0); for (let i = 0; i < 12; i++) e(x1, lerp(y0, y1, i / 12)); for (let i = 0; i < 6; i++) e(lerp(x1, x0, i / 6), y1); for (let i = 0; i < 12; i++) e(x0, lerp(y1, y0, i / 12)); return L; };
SK.DOORS.forEach(d => { for (const sd of [-1, 1]) doorMark(d.n === 1 || d.n === 4 ? 'pax' : 'exit', d.n === 1 || d.n === 4 ? '#1d6fe0' : '#16a34a', rim(d.x - d.w / 2, d.x + d.w / 2, d.y0, d.y1, sd)); });
SK.CARGO.forEach((d, i) => doorMark(i < 2 ? 'cargo' : 'bulk', i < 2 ? '#e8590c' : '#7c3aed', rim(d.x0, d.x1, d.y0, d.y1, 1)));
/* ---------- Cockpittür: Netz in einen Gelenkknoten hängen, sie öffnet zum Cockpit ---------- */
const FDD = group(null); let fdU = 0;
{ const m = A321.sub('Cockpit door')[0]; const bb = new T.Box3().setFromObject(m), p = m.parent, h = p.worldToLocal(V(bb.max.x, bb.min.y, bb.max.z)); FDD.position.copy(h); p.add(FDD); FDD.add(m); m.position.sub(h); }
/* ---------- Frontscheiben in der Scheibenebene: a nach aussen, b am Mittelpfosten nach oben (m) ---------- */
A321.sub('Windshield wipers').forEach(o => { o.visible = false; });
const WS = {};
for (const sd of [1, -1]) {                                                   // sd wie im A321-Modell: +1 links
  const W0 = SK.CWIN[0], pl = SK.cwPlane(W0, sd), wb = SK.cwPt(W0[0], sd), e = SK.cwPt(W0[3], sd).sub(wb).normalize(), o = pl.nr.clone().cross(e); if (o.z * sd < 0) o.negate();
  const ring = SK.cwRing(W0, sd, 0.02, 14), q = ring.map(p => { const r = p.clone().sub(wb); return [r.dot(o), r.dot(e)]; });
  const dir = v => V(-v.x, v.y, -v.z), O = PT(wb), A = dir(o), B = dir(e), N = dir(pl.nr);
  WS[sd] = { ring: q, O, A, B, N, at: (a, b, h) => O.clone().addScaledVector(A, a).addScaledVector(B, b).addScaledVector(N, h || 0), pts: ring.map(PT) };
}
A321.ROOT.traverse(o => { if (o.isMesh) o.receiveShadow = true; });
