// Ort 2: die A321neo am Gate (Meter; x nach Osten, z nach Süden). Über dem Avionikraum schwebt die «gerechnete Plattform»
// des IRS: am Anfang schief und falsch nach Norden gedreht, beim Horizontieren wird sie waagrecht, beim Kreiselkompassieren
// dreht ihr Nordpfeil auf geographisch Nord. Dazu Schwerkraft, Erddrehung (parallel zur Erdachse) und ihre beiden Teile,
// und eine kleine Erde, deren Achse in dieselbe Richtung zeigt.
const GATE = group(scene);
const AC_HDG = 335;                                   // Steuerkurs am Gate (rechtweisend)
const ACG = group(GATE);                              // Flugzeugrahmen: Nase +x, rechts +z, y = 0 Radunterkante
ACG.rotation.y = (90 - AC_HDG) * DEG;
const NORTH = V(0, 0, -1), UP = V(0, 1, 0), EAST = V(1, 0, 0);
const acW = (x, y, z) => V(x, y, z).applyMatrix4(ACG.matrixWorld);
let A321 = null;
(function makeOwn() {
  try {
    A321 = window.makeA321(T, renderer, { srgb: false, shadow: false });
    A321.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; });
    ACG.add(A321.ROOT);
    A321.pose({ gear: 1, conf: 0 });
  } catch (e) {
    console.error('A321', e);
    const m = mStd('#f2f4f7'); mesh(new T.CylinderGeometry(2, 2, 40, 24), m, ACG, [1, 3.8, 0], [0, 0, Math.PI / 2]);
    mesh(new T.BoxGeometry(6, 0.4, 34), m, ACG, [-1, 3, 0]);
  }
})();
GATE.updateMatrixWorld(true);

/* ---------- Vorfeld: Beton mit Fugen, gelbe Leitlinie, Haltemarke; Gras weiter draussen ---------- */
{
  const c = canvasTex(2048, 2048), g = c.g, S2 = 2048 / 200;    // 200 m × 200 m um das Flugzeug
  g.fillStyle = '#b9bdc2'; g.fillRect(0, 0, 2048, 2048);
  for (let i = 0; i < 9000; i++) { const v = 170 + Math.random() * 40 | 0; g.fillStyle = `rgba(${v},${v + 3},${v + 6},.35)`; g.fillRect(Math.random() * 2048, Math.random() * 2048, 3, 3); }
  g.strokeStyle = 'rgba(90,96,104,.45)'; g.lineWidth = 2;
  for (let i = 0; i <= 2048; i += 7.5 * S2) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 2048); g.moveTo(0, i); g.lineTo(2048, i); g.stroke(); }
  // Leitlinie und Haltemarke in Richtung des Flugzeugs (Mitte = Flugzeugmitte)
  g.save(); g.translate(1024, 1024); g.rotate(AC_HDG * DEG);
  g.strokeStyle = '#f2c230'; g.lineWidth = 0.35 * S2; g.beginPath(); g.moveTo(0, 120 * S2); g.lineTo(0, -21 * S2); g.stroke();
  g.lineWidth = 0.5 * S2; g.beginPath(); g.moveTo(-3 * S2, -21 * S2); g.lineTo(3 * S2, -21 * S2); g.stroke();
  g.fillStyle = '#f2c230'; g.font = `800 ${5 * S2}px ${FONT}`; g.textAlign = 'center'; g.fillText('E27', 0, -26 * S2);
  // Sicherheitslinie (rot) um den Standplatz
  g.strokeStyle = '#c8323c'; g.lineWidth = 0.3 * S2; g.setLineDash([1.5 * S2, 1 * S2]); g.strokeRect(-22 * S2, -40 * S2, 44 * S2, 70 * S2); g.restore();
  const ap = mesh(new T.PlaneGeometry(200, 200), new T.MeshStandardMaterial({ map: c.t, roughness: 0.95, color: new T.Color(0.62, 0.62, 0.62), envMapIntensity: 0.35 }), GATE, [0, 0, 0], [-Math.PI / 2, 0, 0]);
  c.t.anisotropy = 8;
  const gc = canvasTex(256, 256), gg = gc.g; gg.fillStyle = '#7f9a62'; gg.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3000; i++) { gg.fillStyle = `rgba(${90 + Math.random() * 40 | 0},${120 + Math.random() * 40 | 0},70,.5)`; gg.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); }
  gc.t.wrapS = gc.t.wrapT = T.RepeatWrapping; gc.t.repeat.set(40, 40);
  mesh(new T.CircleGeometry(1800, 64), new T.MeshStandardMaterial({ map: gc.t, roughness: 1, color: new T.Color(0.62, 0.66, 0.6), envMapIntensity: 0.35 }), GATE, [0, -0.05, 0], [-Math.PI / 2, 0, 0]);
  // weicher Schatten unter dem Flugzeug
  const sc = canvasTex(256, 256), sg = sc.g, gr = sg.createRadialGradient(128, 128, 10, 128, 128, 128);
  gr.addColorStop(0, 'rgba(20,26,34,.42)'); gr.addColorStop(1, 'rgba(20,26,34,0)'); sg.fillStyle = gr; sg.fillRect(0, 0, 256, 256);
  const sh = mesh(new T.PlaneGeometry(46, 40), new T.MeshBasicMaterial({ map: sc.t, transparent: true, depthWrite: false }), ACG, [0, 0.03, 0], [-Math.PI / 2, 0, 0]);
  sh.renderOrder = 1;
}
/* ---------- Aussenstandplatz: Bodenstromgerät mit Kabel zur Nase (die Triebwerke laufen nicht) ---------- */
{
  const gpu = group(ACG, [24, 0, 6]);
  mesh(new T.BoxGeometry(3.2, 1.5, 1.7), mStd('#e8b923', { roughness: 0.6 }), gpu, [0, 1.05, 0]);
  mesh(new T.BoxGeometry(3.3, 0.25, 1.8), mStd('#3b4250'), gpu, [0, 0.35, 0]);
  for (const [x, z] of [[-1.1, -0.8], [1.1, -0.8], [-1.1, 0.8], [1.1, 0.8]]) mesh(new T.CylinderGeometry(0.3, 0.3, 0.2, 14), M.dark, gpu, [x, 0.3, z], [Math.PI / 2, 0, 0]);
  const cab = [V(22.6, 1.2, 5.4), V(21.5, 0.1, 4), V(19.5, 0.1, 1.5), V(18.6, 1.6, 0.6)];
  mesh(new T.TubeGeometry(new T.CatmullRomCurve3(cab), 30, 0.06, 6), M.dark, ACG);
}

/* ---------- Gerechnete Plattform über dem Avionikraum ---------- */
const PL_POS = acW(16.5, 11.5, 0);
const PLW = group(GATE); PLW.position.copy(PL_POS);            // Welt-ausgerichtet (Pfeile der Natur)
const PLAT = group(GATE); PLAT.position.copy(PL_POS);          // die gerechnete Plattform (schief, gedreht)
const compassTex = (() => {
  const c = canvasTex(1024, 1024), g = c.g;
  g.translate(512, 512);
  g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(0, 0, 500, 0, TAU); g.fill();
  g.strokeStyle = '#1d6fe0'; g.lineWidth = 10; g.beginPath(); g.arc(0, 0, 492, 0, TAU); g.stroke();
  g.lineWidth = 4; for (let k = 0; k < 72; k++) { const a = k * TAU / 72, r0 = k % 18 === 0 ? 400 : k % 2 ? 462 : 440; g.beginPath(); g.moveTo(Math.sin(a) * r0, -Math.cos(a) * r0); g.lineTo(Math.sin(a) * 488, -Math.cos(a) * 488); g.stroke(); }
  g.fillStyle = '#1d6fe0'; g.font = '800 96px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
  [['N', 0], ['E', 1], ['S', 2], ['W', 3]].forEach(([t, k]) => { const a = k * Math.PI / 2; g.fillText(t, Math.sin(a) * 345, -Math.cos(a) * 345); });
  return c.t;
})();
const PLATM = mesh(new T.CircleGeometry(5.2, 72), new T.MeshBasicMaterial({ map: compassTex, transparent: true, depthWrite: false, side: T.DoubleSide, opacity: 0.92 }), PLAT, [0, 0, 0], [-Math.PI / 2, 0, 0]);
PLATM.renderOrder = 6;
const PL_N = arrow('#1d6fe0', 0.07); PL_N.set(V(0, 0.05, 0), V(0, 0, -1), 5.0); PLAT.add(PL_N);
// Achsen der Plattform: senkrecht (gerechnet)
const PL_UP = arrow('#7c3aed', 0.05, 0.85); PL_UP.set(V(0, 0, 0), V(0, 1, 0), 2.2); PLAT.add(PL_UP);
// Natur: Schwerkraft (nach unten), Erddrehung und ihre beiden Teile, geographisch Nord
const AR_G = arrow('#334155', 0.08); PLW.add(AR_G);
const AR_E = arrow('#d6246e', 0.08), AR_EN = arrow('#f2a516', 0.065), AR_EU = arrow('#0f9fb0', 0.065);
[AR_E, AR_EN, AR_EU].forEach(a => PLW.add(a));
const ER_L = 6.5;                                               // Länge der Erddrehung im Bild (15,04°/h)
function placeEarthRate(lat) {
  const p = lat * DEG, d = NORTH.clone().multiplyScalar(Math.cos(p)).add(UP.clone().multiplyScalar(Math.sin(p)));
  AR_E.set(V(0, 0, 0), d, ER_L);
  AR_EN.set(V(0, 0, 0), NORTH, Math.max(0.02, ER_L * Math.cos(p)));
  AR_EU.set(NORTH.clone().multiplyScalar(ER_L * Math.cos(p)), UP, Math.max(0.02, ER_L * Math.sin(p)));
  AR_G.set(V(0, -0.2, 0), V(0, -1, 0), 4.6);
}
// gestrichelte Hilfslinien: geographisch Nord am Boden, Lot vom Avionikraum
const GL = tubes(2, { depthTest: true });
GATE.add(GL);
{
  const c0 = acW(16.5, 0.06, 0), lines = [{ p: seg(c0, c0.clone().add(V(0, 0, -45)), 30), c: '#ffffff', a: 0.95, dash: 22 }];
  tubeGeo(lines, GL.geometry);
}
const NMARK = (() => { const c0 = acW(16.5, 0.06, 0); return c0.clone().add(V(0, 0, -46)); })();

/* ---------- Kleine Erde neben dem Flugzeug: Achse parallel zur Erddrehung am Ort, der Flughafen oben ---------- */
const MINI = group(GATE, [0, 0, 0]);
MINI.position.copy(acW(-24, 13, -38));
const EARTH_TEX = new T.TextureLoader().load('../navigationsglobus/earth.webp', tx => { tx.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); dirty = true; });
const MINI_R = 7;
const MINI_E = group(MINI);
mesh(new T.SphereGeometry(MINI_R, 64, 32), new T.MeshStandardMaterial({ map: EARTH_TEX, roughness: 0.85, metalness: 0 }), MINI_E);
mesh(new T.CylinderGeometry(0.08, 0.08, MINI_R * 2.9, 10), mStd('#d6246e', { emissive: new T.Color('#d6246e'), emissiveIntensity: 0.3 }), MINI_E);
const MINI_PIN = group(MINI);                                   // oben auf der kleinen Erde: der Flughafen
mesh(new T.SphereGeometry(0.35, 16, 12), mStd('#e0364b', { emissive: new T.Color('#e0364b'), emissiveIntensity: 0.5 }), MINI_PIN, [0, MINI_R + 0.1, 0]);
const MINI_UP = arrow('#334155', 0.06); MINI_UP.set(V(0, MINI_R + 0.3, 0), V(0, 1, 0), 2.6); MINI_PIN.add(MINI_UP);
const MINI_ER = arrow('#d6246e', 0.06); MINI.add(MINI_ER);
// Ausrichtung der kleinen Erde: Ort → oben, Nordpol → (Nord · cos Breite + oben · sin Breite)
function placeMini(lat, lon) {
  const a = toVec(lat, lon), up = V(a[0], a[1], a[2]), pole = V(0, 1, 0);
  const north = pole.clone().sub(up.clone().multiplyScalar(up.dot(pole)));
  if (north.lengthSq() < 1e-6) north.set(-1, 0, 0); north.normalize();
  const east = north.clone().cross(up), south = north.clone().negate();
  const E = new T.Matrix4().makeBasis(east, up, south), R = E.clone().transpose();
  MINI_E.quaternion.setFromRotationMatrix(R);
  const p = lat * DEG, d = NORTH.clone().multiplyScalar(Math.cos(p)).add(UP.clone().multiplyScalar(Math.sin(p)));
  MINI_ER.set(d.clone().multiplyScalar(MINI_R * 1.45), d, 3);
}

/* ---------- Ausrichtung ablaufen lassen ---------- */
const AL = { st: null, mode: 'off', fault: 0, flash: false, msg: '', ok: false, att: false };
const TILT0 = 7, AZ0 = 64;                                     // Anfangsfehler (gezeichnet grösser als in Wirklichkeit)
function irMode() { const m = S.ir; return m.includes('nav') ? 'nav' : m.includes('att') ? 'att' : 'off'; }
function alignUpdate() {
  const a = apt(), md = irMode();
  AL.mode = md;
  if (md === 'off') { AL.st = null; AL.ok = false; AL.msg = 'IRS off'; AL.flash = false; return; }
  if (md === 'att') {
    const u = clamp(S.at / 30, 0, 1);
    AL.st = { f: u, ph: u < 1 ? 'level' : 'att', tilt: TILT0 * (1 - u) * Math.exp(-3 * u), az: AZ0, lat: null, T: 0.5, done: u >= 1 };
    AL.ok = u >= 1; AL.flash = false; AL.msg = u < 1 ? 'ATT: levelling' : 'ATT: enter heading';
    return;
  }
  const st = alignState(S.at, a.lat, TILT0, AZ0);
  AL.st = st;
  if (st.T === null) { AL.ok = false; AL.flash = S.at > 60; AL.msg = S.at > 60 ? 'Alignment not possible' : 'Levelling'; return; }
  const posOk = S.pos !== null && posCheck(S.pos, a.lat);
  AL.ok = st.done && posOk;
  AL.flash = S.moved > 0 || (st.done && !posOk);
  AL.msg = S.moved > 0 ? 'Aircraft moved: realign' : !st.done ? (st.ph === 'test' ? 'Self-test' : st.ph === 'level' ? 'Levelling' : 'Gyrocompassing') : S.pos === null ? 'Enter present position' : !posOk ? 'Check present position' : 'NAV ready';
}
function gateStep(dt) {
  const md = irMode();
  if (md !== 'off' && S.play) S.at += dt * S.arate;
  if (S.moved > 0) { S.moved -= dt; ACG.position.x = Math.sin(clamp(S.moved, 0, 3) / 3 * Math.PI) * 1.8 * Math.cos(AC_HDG * DEG); ACG.position.z = Math.sin(clamp(S.moved, 0, 3) / 3 * Math.PI) * 1.8 * Math.sin(AC_HDG * DEG); if (S.moved <= 0) { S.moved = 0; ACG.position.set(0, 0, 0); } }
  alignUpdate();
  const a = apt();
  placeEarthRate(a.lat); placeMini(a.lat, a.lon);
  const st = AL.st;
  PLAT.visible = !!st;
  if (st) {
    // Neigung um eine schräge Achse, Drehung um die Senkrechte (Nordfehler)
    const q = new T.Quaternion().setFromAxisAngle(V(0.8, 0, 0.6).normalize(), st.tilt * DEG).multiply(new T.Quaternion().setFromAxisAngle(UP, -st.az * DEG));
    PLAT.quaternion.copy(q);
  }
  const gy = st && AL.mode === 'nav' && (st.ph === 'gyro' || st.done || st.T === null);
  AR_E.visible = AR_EN.visible = AR_EU.visible = S.er && (gy || S.erAlways);
  AR_G.visible = !!st || S.erAlways;
  MINI.visible = S.mini && S.view !== 'plat';
  dirty = true;
}
