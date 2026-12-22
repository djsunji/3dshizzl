// Gegenstände: Dejans A321neo mit Cockpit (Drehpunkt am Hauptfahrwerk), das blaue Vergleichsflugzeug, Schatten und Lichter,
// die Streifen neben der Piste (gebraucht und verfügbar), Tore für V1, VR, Abheben und 35 ft.
const craft = new T.Group(); craft.rotation.order = 'YZX'; scene.add(craft);
let A321 = null; const FANS = [], ACL = [], INNER = ['cabin', 'interior', 'cargo', 'fuel', 'hyd', 'elec', 'pneu', 'ac', 'oxy', 'water', 'fire', 'nav', 'apu', 'struct'];
try {
  A321 = window.makeA321Kabine(T, renderer);
  for (const k of INNER) if (A321.G[k]) A321.G[k].visible = false;
  A321.ROOT.traverse(c => {
    if (c.isSprite && c.userData && /^(nav|strobe|land|beaconT|beaconB)$/.test(c.userData.kind)) { ACL.push(c); c.material.toneMapped = false; c.material.depthWrite = false; }
    else if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; });
  if (A321.G.glow) A321.G.glow.visible = true;
  A321.ROOT.position.set(-(A321.OX - 21.97), 0, 0); craft.add(A321.ROOT);
  for (const f of A321.fans) FANS.push({ set: v => f.set(v), a: 0, w: 0.2, target: 0.2 });
} catch (e) { console.error('A321', e); craft.add(makeJet(44.5, '#d6246e')); }
craft.traverse(o => o.layers.set(1)); sunL.layers.enable(1); hemiL.layers.enable(1); camera.layers.enable(1);   // eigene Ebene: im Cockpit wird das Flugzeug in einem zweiten Durchgang gezeichnet
let cfgNow = '';
function setCfg(g, c, spd, yaw) { const key = [g, c, spd, yaw || 0].map(v => v.toFixed(2)).join('/'); if (!A321 || key === cfgNow) return; cfgNow = key; A321.pose({ gear: g < 0.5 ? 4 * g ** 3 : 1 - Math.pow(-2 * g + 2, 3) / 2, conf: c, spoiler: spd, yaw: yaw || 0 }); }
const shTex = cnvT(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,0.42)'); g.addColorStop(0.6, 'rgba(0,0,0,0.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }, false);
const blobs = [0, 1].map(() => { const b = new T.Mesh(new T.PlaneGeometry(44, 38), new T.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -9, polygonOffsetUnits: -40, toneMapped: false })); b.rotation.x = -Math.PI / 2; b.renderOrder = 8; scene.add(b); return b; });
function acLights(time) {
  const d = U.uDark.value > 0.5, ph = time % 1.2, strobe = ph < 0.05 || (ph > 0.15 && ph < 0.2), b = time % 1.0, off = S.view === 'cockpit';
  for (const c of ACL) { const k = c.userData.kind, z = c.userData.size || 1; let sc = 0.001;
    if (!off) { if (k === 'nav') sc = z * (d ? 1.25 : 0.55); else if (k === 'land') sc = d ? 3.2 : 1.5; else if (k === 'strobe') sc = strobe ? (d ? 6 : 3) : 0.001;
      else if (k === 'beaconT') sc = b < 0.12 ? (d ? 3.4 : 1.6) : 0.001; else if (k === 'beaconB') sc = b > 0.5 && b < 0.62 ? (d ? 3.4 : 1.6) : 0.001; }
    c.scale.setScalar(sc); }
}

/* ---------- Linien und Streifen neben der Piste ---------- */
const OV = new T.Group(); scene.add(OV);
const LANE = { tod: { z: 47, c: '#2f7de1', n: 'TOD' }, tor: { z: 57, c: '#7c3aed', n: 'TOR' }, asd: { z: 67, c: '#0d9488', n: 'ASD' } };
const flatM = (c, a) => new T.MeshBasicMaterial({ color: new T.Color(c), transparent: true, opacity: a, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -10, polygonOffsetUnits: -60, toneMapped: false });
const unit = new T.PlaneGeometry(1, 1); unit.rotateX(-Math.PI / 2); unit.translate(0.5, 0, 0);
for (const k in LANE) { const l = LANE[k]; l.av = new T.Mesh(unit, flatM('#ffffff', 0.42)); l.nd = new T.Mesh(unit, flatM(l.c, 0.95)); l.ov = new T.Mesh(unit, flatM('#ff1f3d', 0.95));
  [l.av, l.nd, l.ov].forEach((m, i) => { m.position.set(0, 0.12, l.z); m.renderOrder = 9 + i; m.scale.z = 7; m.frustumCulled = false; OV.add(m); });
  l.lab = label('dim', () => V(l.x1 || 0, 3, l.zz || l.z), () => laneOn(), 2); l.lab.d.setAttribute('data-lane', k); }
const laneOn = () => /^(over|side|end|chase)$/.test(S.view) && S.lanes;
function setLanes() {
  const x0 = RT.startX(S.c), av = { tod: PL.d.toda, tor: PL.d.tora, asd: PL.d.asda };
  for (const k in LANE) { const l = LANE[k], n = Math.min(PL.need[k], 5200), a = av[k], bad = n > a; l.av.position.x = l.nd.position.x = x0; l.av.scale.x = a; l.nd.scale.x = Math.min(n, a); l.ov.visible = bad; l.ov.position.x = x0 + a; l.ov.scale.x = Math.max(1, n - a); l.x1 = x0 + n; l.bad = bad;
    setLabel(l.lab, `${l.n} ${fmt(Math.round(n / 10) * 10)} m <small>of ${fmt(a)}</small>`, bad ? C.bad : l.c); }
}
/* Tore quer zur Piste: dünner Rahmen mit Schild, je Flugzeug eine Farbe */
const markL = tubes(3); markL.renderOrder = 23; OV.add(markL);
const MARKS = [...Array(12)].map((_, i) => ({ o: label('v', () => MARKS[i].p, () => MARKS[i].on && /^(over|side|end|chase|mast)$/.test(S.view), 3), p: V(), on: false }));
const pathL = tubes(3); pathL.renderOrder = 22; OV.add(pathL);
