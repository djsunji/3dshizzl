// Auf dem Globus: 24-Stunden-Ring (Ortszeit, steht zur Sonne fest), Uhrzeiger am gewählten Ort, Mittags- und Mitternachtslinie, Datumsgrenze, Sonnenstrahlen, Orte.
const R0 = RE * 1.075, R1 = RE * 1.25, ringTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 2048; const g = c.getContext('2d'), k = 1024 / (R1 * 1.02), a = R0 * k, b = R1 * k; g.translate(1024, 1024);
  // Farbe nach der Stunde: Tag hell, Nacht dunkel (Tagundnachtgleiche)
  for (let i = 0; i < 720; i++) { const h = i / 30, p = -(h - 12) * 15 * DEG, d = Math.cos((h - 12) * 15 * DEG), u = smooth(d, -0.12, 0.12); g.strokeStyle = `rgb(${Math.round(lerp(20, 246, u))},${Math.round(lerp(32, 236, u))},${Math.round(lerp(66, 208, u))})`; g.lineWidth = b - a; g.beginPath(); g.arc(0, 0, (a + b) / 2, p - 0.0075, p + 0.0075); g.stroke(); }
  for (let i = 0; i < 96; i++) { const p = i / 96 * TAU, L = i % 4 ? 0.10 : 0.24; g.strokeStyle = i / 4 > 6 && i / 4 < 18 ? 'rgba(255,255,255,.75)' : 'rgba(30,40,70,.8)'; g.lineWidth = i % 4 ? 2 : 4; g.beginPath(); g.moveTo(Math.cos(p) * a, Math.sin(p) * a); g.lineTo(Math.cos(p) * (a + (b - a) * L), Math.sin(p) * (a + (b - a) * L)); g.stroke(); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; for (let h = 0; h < 24; h++) { const p = -(h - 12) * 15 * DEG, r = a + (b - a) * 0.6; g.save(); g.translate(Math.cos(p) * r, Math.sin(p) * r); g.rotate(Math.PI); g.fillStyle = h > 6 && h < 18 ? '#1b2a4a' : h === 6 || h === 18 ? '#fff' : '#cfdcf5'; g.font = `800 ${h % 6 ? 66 : 84}px Inter, "Segoe UI", sans-serif`; if (h === 6 || h === 18) { g.lineWidth = 7; g.strokeStyle = '#26365c'; g.strokeText(String(h).padStart(2, '0'), 0, 4); } g.fillText(String(h).padStart(2, '0'), 0, 4); g.restore(); }
  const t = new T.CanvasTexture(c); t.anisotropy = 8; return t;
})();
const ringG = new T.Group(); scene.add(ringG);   // dreht mit der Sonne: +x zeigt zum Mittag
const ringM = new T.Mesh(new T.PlaneGeometry(R1 * 2.04, R1 * 2.04).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: ringTex, transparent: true, side: T.DoubleSide, depthWrite: false })); ringM.renderOrder = 3; ringG.add(ringM);
const merid = (lon, h, a, b) => { const p = []; for (let i = 0; i <= 90; i++) p.push(ballOf([lerp(a === undefined ? -90 : a, b === undefined ? 90 : b, i / 90), lon], h)); return p; };
const noonL = lineMesh([{ p: merid(0, 0.02), c: '#ffd34d', w: 3 }], { to: ringG }), midL = lineMesh([{ p: merid(180, 0.02), c: '#a9b9e6', w: 3, dash: 0.3 }], { to: ringG });
const raysL = lineMesh([-5, -2.5, 0, 2.5, 5].map(y => ({ p: [V(13, y, 0), V(Math.sqrt(RE * RE - y * y) + 0.15, y, 0)], c: '#ffd34d', w: 3, dash: 0.5 })), { to: ringG, op: 0.8 });
// Uhrzeiger: Meridian des Orts vom Pol bis zum Ring
const handG = new T.Group(); scene.add(handG); const handL = lineMesh([{ p: merid(0, 0.03, 90, 0), c: COL.me, w: 4 }, { p: [ballOf([0, 0], 0.03), V(R1 * 1.03, 0, 0)], c: COL.me, w: 5 }], { to: handG });
const idlL = lineMesh(IDL.map(l => ({ p: l.map(q => ballOf(q, 0.025)), c: '#3b0a28', w: 8 })).concat(IDL.map(l => ({ p: l.map(q => ballOf(q, 0.026)), c: COL.idl, w: 4.5 }))));
// Stecknadeln
const mkDot = (c, s, h) => { const g = new T.Mesh(new T.SphereGeometry(1, 20, 14), new T.MeshBasicMaterial({ color: c })); g.userData = { s, h }; scene.add(g); return g; }, meDot = mkDot(COL.me, 0.0062), subDot = mkDot('#ffe680', 0.008);
const setDot = (d, ll) => { const p = ballOf(ll, 0); d.position.copy(p); d.scale.setScalar(clamp(camera.position.distanceTo(p) * d.userData.s, 0.01, 0.2)); };

/* ---------- Beschriftungen ---------- */
const isT = () => S.mode === 'time', cityL = {}, FEW = ['LON', 'NYC', 'LAX', 'NRT', 'SYD', 'DXB', 'DEL', 'KTM', 'GRU'], DATEL = ['HNL', 'APW', 'PPG', 'CXI', 'AKL', 'NRT', 'NYC', 'LON', 'SYD'];
for (const k in CITY) cityL[k] = mkLabel('', 'ap', () => ballOf(CITY[k].ll, 0.02), { pr: 4, c: '#ffffff', show: () => S.mode !== 'flight' && S.place !== k && (isT() && !S.quiz) && (S.idl ? DATEL : FEW).includes(k) });
const meL = mkLabel('', 'ap', () => ballOf([S.lat, S.lon], 0.03), { pr: 0, c: COL.me, keep: 1, show: () => S.mode !== 'flight' && S.mode !== 'year' });
const dotsC = {}; for (const k in CITY) { const d = mkDot('#ffffff', 0.004); d.visible = false; dotsC[k] = d; }
const subL = mkLabel('Sun overhead', 'tag', () => ballOf([cur.s.dec, cur.s.lon], 0.05), { pr: 3, c: '#ffd34d', show: () => S.view !== 'pole' && S.mode !== 'flight' });
const onRing = (h, r) => { const a = cur.s.lon + (h - 12) * 15, v = vOf([0, a]); return V(v[0] * r, 0, v[2] * r); };
mkLabel('Noon', 'tag', () => onRing(12, R1 * 1.05), { pr: 2, c: '#ffd34d', keep: 1, show: () => S.ring && S.view === 'pole' && !phone() }); mkLabel('Midnight', 'tag', () => onRing(0, R1 * 1.05), { pr: 2, c: '#8fa6d8', keep: 1, show: () => S.ring && S.view === 'pole' && !phone() });
mkLabel('Date line', 'tag', () => ballOf([30, 180], 0.05), { pr: 1, c: COL.idl, keep: 1, show: () => S.idl }); mkLabel('Midnight line', 'tag', () => ballOf([-28, cur.s.lon + 180], 0.05), { pr: 3, c: '#a9b9e6', show: () => S.idl });
for (let n = -11; n <= 12; n++) mkLabel((n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n), 'mer', () => ballOf([S.view === 'pole' ? 14 : cameraLat() > 25 ? 8 : -12, n * 15], 0.02), { pr: 6, keep: 1, edge: false, show: () => S.map === 'zones' && S.mode === 'time' });
const cameraLat = () => Math.asin(clamp(camera.position.y / camera.position.length(), -1, 1)) / DEG;
const BANDS = [[-3.4, 'Civil twilight', COL.civ, 'to 6° below'], [-9, 'Nautical twilight', COL.nau, 'to 12° below'], [-15, 'Astronomical twilight', COL.ast, 'to 18° below'], [6, 'Day', '#ffd34d', ''], [-30, 'Night', COL.night, 'more than 18° below']];
// Ort mit Sonnenhöhe a auf der Abendseite, bei der Breite la (nächster Punkt)
function atAlt(a, la) { const s = cur.s, c = (sinD(a) - sinD(la) * sinD(s.dec)) / (cosD(la) * cosD(s.dec)); return Math.abs(c) > 1 ? null : ballOf([la, s.lon + Math.acos(c) / RAD], 0.03); }
BANDS.forEach(([a, n, c, t], i) => mkLabel(n + (t ? `<small>${t}</small>` : ''), 'tag', () => atAlt(a, [-34, -14, 6, -30, 30][i]), { pr: 2, c, keep: 1, show: () => S.map === 'twi' && S.view === 'edge' }));
mkLabel('Sunset on the ground', 'tag', () => atAlt(-5 / 6, -22), { pr: 2, c: '#ffd34d', keep: 1, show: () => S.map === 'high' }); mkLabel('Sunset at FL 390', 'tag', () => atAlt(-4.33, -4), { pr: 2, c: '#ff7aa8', keep: 1, show: () => S.map === 'high' });
[[23.44, 'Tropic of Cancer'], [-23.44, 'Tropic of Capricorn'], [66.56, 'Arctic Circle'], [-66.56, 'Antarctic Circle'], [0, 'Equator']].forEach(([la, n]) => mkLabel(n, 'mer', () => { const c = llOf([camera.position.x, camera.position.y, camera.position.z]); return ballOf([la, c[1] + 24], 0.02); }, { pr: 4, edge: false, keep: 1, show: () => S.circ }));

const clockT = h => { const d = Math.floor(Math.round(h * 60) / 1440); return `${hhmm(h)} <small>${wdT(d + 1)}</small>`; };
function updRing() {
  const lon = cur.s.lon * DEG; ringG.rotation.y = lon; handG.rotation.y = S.lon * DEG; const T0 = S.mode === 'time';
  ringM.visible = S.ring && S.mode !== 'flight' || S.view === 'pole' && S.mode === 'flight'; ringM.material.opacity = 0.96; noonL.visible = midL.visible = T0 && (S.ring || S.idl); raysL.visible = S.view === 'edge'; handL.visible = S.ring && T0; idlL.visible = S.idl || S.mode === 'flight' && (S.route === 'NZ' || S.route === 'BACK');
  setDot(meDot, [S.lat, S.lon]); meDot.visible = S.mode !== 'flight'; setDot(subDot, [cur.s.dec, cur.s.lon]); subDot.visible = S.mode !== 'flight';
  const L = S.idl ? DATEL : FEW; for (const k in dotsC) { const d = dotsC[k]; d.visible = isT() && !S.quiz && S.place !== k && L.includes(k); if (d.visible) setDot(d, CITY[k].ll); }
}
function updLabelText() {
  if (sceneOf(S.view) === 'globe') {
    for (const k in cityL) if (cityL[k].show()) { const C = CITY[k], o = offMin(C.z, S.t); setLabel(cityL[k], `${C.n} ${hhmm(S.t + o / 60)}<small>${wdT(Math.floor(S.t / 24 + o / 1440) + 1)} · ${offT(o)}</small>`); }
    const a = Math.round(cur.alt), n = S.place ? CITY[S.place].n : latT(S.lat) + ' ' + lonT(S.lon);
    setLabel(meL, S.quiz ? n : S.mode === 'time' ? `${n} ${hhmm(S.t + cur.off / 60)}<small>${wdT(Math.floor(S.t / 24 + cur.off / 1440) + 1)} · ${offT(cur.off)} · LMT ${hhmm(cur.lmt)}</small>` : `${n}<small>Sun ${Math.abs(a)}° ${a < 0 ? 'below' : 'above'} the horizon</small>`);
  }
}
