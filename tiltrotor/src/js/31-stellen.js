// Flugzeuge stellen: im stetigen Flug aus dem Gleichgewicht (TYP in 05-rechnen.js), sonst aus dem gerechneten oder selbst geflogenen Zeitlauf.
let PSI = 0.4, XF = 0, PHASE = 0;                                                    // Drehwinkel der Rotoren, Weg über Grund, Uhr der Vorführungen
let CN = null; const CT = {};                                                        // Zustand des gezeigten Musters; bei trio je Muster
const HC = V(0, 0, 0), NAB = [V(0, 0, 0), V(0, 0, 0)], ACH = [V(0, 1, 0), V(0, 1, 0)], REIHE = [['heli', -16.5], ['comp', -2.5], ['tilt', 15]];
const nacJ = () => S.nac === null ? nacOf(S.kt) : S.nac;
const ktOf = id => Math.min(S.kt, HD[id].vne);                                        // im Vergleich bleibt jedes Muster an seiner Grenze stehen
const ZUS = new Map();
function zustand(id, kt, nac, o) { const k = [id, kt, nac === undefined ? '' : Math.round(nac * 10), JSON.stringify(o || 0)].join(); if (!ZUS.has(k)) { if (ZUS.size > 900) ZUS.clear(); ZUS.set(k, TYP[id](kt, nac, o)); } return ZUS.get(k); }
// Einstellwinkel des Blatts bei 75 % Radius aus Durchströmung und Schub
const blattW = (V1, vi, vt, c) => Math.atan2(V1 + vi, vt * 0.75) + c;
/* Vorführungen: Steuerausschlag und Wirbelring laufen als Schleife ab */
const puls = t => { const u = t % 6; return u < 1 ? 0 : u < 2.2 ? sstep(1, 2.2, u) : u < 3.8 ? 1 : u < 5 ? 1 - sstep(3.8, 5, u) : 0; };
const VRST = 12, vrsZ = t => { const u = t % VRST, i = sstep(2.5, 5.5, u), r = u < 4 ? 0 : Math.min(1.1, 0.06 * (u - 4) * (u - 4)); return { u, I: i, rol: r, h: -5 * Math.max(0, u - 0) - 1.2 * Math.max(0, u - 5) * Math.max(0, u - 5), y: 0 }; };
let CTL = 0, VR = null;
function stelleEin(id, z0, x, y, zz) {
  const o = flz(id), c = z0; let th = c.th || 0, rol = 0, gier = 0; o.g.visible = true; const zz1 = { psi: PSI, neig: [[0, 0], [0, 0]], fw: 0 };
  if (id === 'tilt') {
    const nac = c.nac, hub = sstep(30, 80, nac), n = c.rpm, vt = HD.tilt.vt * n, b = nac * DEG + th, V1 = (c.V || 0) * Math.cos(b), t0 = blattW(Math.max(0, V1), c.vi || 0, vt, S.fall === 'glide' ? 0 : 0.055), k = CTL, kl = klapN(nac), hk = c.kt;
    zz1.nac = nac; zz1.th0 = [t0, t0]; zz1.kl = [kl, kl]; zz1.fw = hk < 90 ? 1 - sstep(70, 90, hk) : 0; zz1.glas = S.glas; zz1.aus = [S.out === 1 || S.out === 2, S.out === 2]; if (disc() && S.kt >= 90) zz1.fw = 0; if (S.kind === 'land') zz1.fw = 1 - sstep(95, 115, hk);
    if (S.ctl === 'roll') { rol = 0.22 * k * (hub > 0.5 ? 1 : 1.6); if (hub > 0.5) zz1.th0 = [t0 - 0.06 * k, t0 + 0.06 * k]; else zz1.kl = [kl + 0.3 * k, kl - 0.3 * k]; }
    if (S.ctl === 'pitch') { th -= 0.12 * k; if (hub > 0.5) zz1.neig = [[-0.14 * k, 0], [-0.14 * k, 0]]; else { zz1.hr = 0.3 * k; } }
    if (S.ctl === 'yaw') { gier = -0.35 * k * (hub > 0.5 ? 1 : 0.35); if (hub > 0.5) zz1.neig = [[0.14 * k, 0], [-0.14 * k, 0]]; else zz1.th0 = [t0 - 0.05 * k, t0 + 0.05 * k]; }
    if (VR) rol = VR.rol;
  } else if (id === 'comp') {
    const V1 = c.V, vp = 225, tp = T1 => Math.atan2(V1 + (T1 < 0 ? -12 : 12), vp * 0.75) + (T1 < 0 ? -0.24 : 0.05 + T1 / 90000), k = CTL; zz1.th0 = 0.1 + 0.05 * (1 - c.share); let dr = 0, dl = 0; if (S.ctl === 'yaw') { gier = -0.35 * k; dl = 3500 * k; dr = -3500 * k; } if (S.ctl === 'side') { dl = dr = 0; } zz1.pp = [tp(c.Tr + dr), tp(c.Tl + dl)]; zz1.pw = PSI * 5.2; zz1.fw = 1 - sstep(50, 75, S.kt); zz1.sr = S.ctl === 'yaw' ? -0.2 * k : 0; zz1.neig = [S.kt > 0 ? -0.02 : 0, 0]; c.TR = c.Tr + dr; c.TL = c.Tl + dl;
  } else { zz1.coll = clamp(0.35 + c.P / HD.heli.P * 0.4, 0, 1); }
  if (S.spit) th += 0;
  o.g.position.set(x, y, zz || 0); o.kipp.position.set(...o.cg); o.kipp.rotation.set(rol, gier, th, 'YZX'); o.stellen(zz1); o.g.updateMatrixWorld(true); return o;
}
const klapN = nac => (nac > 60 ? lerp(40, 66, sstep(60, 85, nac)) : lerp(0, 40, sstep(2, 60, nac))) * DEG;   // Flaperons: 66° im Schweben, eingefahren im Flugzeugmodus
const fallZ = {
  // Gleiten: Rotoren im Leerlauf, Bahn nach unten. Autorotation: Gondeln nach hinten, die Luft kommt von unten
  glide: () => { const g = glide(150), c = Object.assign({}, zustand('tilt', 150, 0)); c.gam = -Math.atan(1 / g.ld); c.T = 0; c.Fs = 0; c.P = 0; c.th = c.gam + 0.06; c.ld = g.ld; c.sink = g.sink; c.nac = 0; return c; },
  auto: () => { const c = Object.assign({}, zustand('tilt', AUTO.kt, 90)); c.nac = 95; c.th = 0.03; c.sink = AUTO.sink; c.gam = -Math.atan(AUTO.sink / (AUTO.kt * KTM)); c.P = 0; c.ld = AUTO.kt * KTM / AUTO.sink; c.rpm = 0.92; c.kt = AUTO.kt; return c; },
  vrs: () => { const c = Object.assign({}, zustand('tilt', 10, 90)); c.sink = 1600 / FPM; return c; },
};
function placeAll() {
  CTL = S.ctl ? puls(PHASE) : 0; VR = S.fall === 'vrs' ? vrsZ(PHASE) : null; H0 = null;
  for (const k in FL_) if (trio() ? false : k !== S.id) FL_[k].g.visible = false;
  const wrap = x => ((x + 9000) % 18000) - 9000;
  if (disc()) {
    const hov = S.kt < 1 && !S.fall, y0 = S.gnd ? 0 : hov ? (trio() ? 26 : 7) : ALT, x = wrap(XF);
    if (trio()) { for (const [id, z] of REIHE) { const kt = ktOf(id), c = zustand(id, kt); CT[id] = c; stelleEin(id, c, x + (id === 'tilt' ? 1 : 0), y0, z); } CN = CT.tilt; HC.set(x, y0 + 2.4, 0); return nabenLesen('tilt'); }
    CN = S.fall ? fallZ[S.fall]() : S.id === 'tilt' ? zustand('tilt', S.kt, nacJ()) : S.id === 'comp' ? Object.assign({}, zustand('comp', S.kt, undefined, { n: S.slow ? undefined : 1, push: S.push ? undefined : 0 })) : zustand('heli', S.kt);
    stelleEin(S.id, CN, x, y0 + (VR ? VR.h : 0), 0); HC.set(x, y0 + 2.4 + (VR ? VR.h : 0), 0);
  } else { S.id = 'tilt'; H0 = S.kind === 'hand' ? HAND.s : stateAt(FL, S.t); H0.V = Math.hypot(H0.u, H0.w); CN = Object.assign({ H: HD.tilt, W: HD.tilt.m * G }, H0, { T: H0.Fs === undefined ? H0.T : H0.Fs }); if (CN.rpm === undefined) CN.rpm = 1; stelleEin('tilt', CN, H0.x, H0.h, 0); HC.set(H0.x, H0.h + 2.4, 0); }
  nabenLesen(S.id);
}
function nabenLesen(id) { const o = flz(id); for (let i = 0; i < (id === 'tilt' ? 2 : 1); i++) { o.nabe(i, NAB[i]); o.achse(i, ACH[i]); } }
// Punkt fest am Flugzeug, in dessen Achsen (x vorn, y oben ab Boden, z rechts) → Welt
const amFz = (id, x, y, z, out) => flz(id).ROOT.localToWorld((out || V(0, 0, 0)).set(x, y, z));
// Selbst fliegen: Schalter -1 nach vorn, +1 nach hinten. Über 165 kt bleiben die Gondeln verriegelt, zuerst wird das Flugzeug langsamer
const HAND = { s: null, sw: 0, end: '', T: 0 };
function handNeu() { HAND.s = start0('take'); HAND.s.h = HAND.s.cap = 60; HAND.sw = 0; HAND.end = ''; HAND.zur = false; HAND.T = 0; HAND.spur = []; step(HAND.s, 0, 0.001, { kind: 'take' }); }
// Zielfahrt auf dem Rückweg: der Pilot nimmt die Fahrt unter die Mitte des Korridors, damit Platz für die nächsten Grad bleibt
const handZiel = (s, zu) => zu ? 150 : s.nac > 88 ? 0 : Math.max(0, vEq(Math.max(1, s.nac)) - 14);
function handStep(dt) { const s = HAND.s; if (HAND.end) { HAND.T += dt; return; } if (HAND.sw) HAND.zur = HAND.sw > 0; const n = Math.max(1, Math.round(dt / 0.02)); for (let i = 0; i < n; i++) { const zu = s.nac < 0.4 && s.kt > 165, sw = zu && HAND.sw > 0 ? 0 : HAND.sw; step(s, sw, dt / n, { kind: 'take', veq: HAND.zur ? handZiel(s, zu) : s.nac > 88 ? 0 : undefined }); if (HAND.sw < 0 && s.nac < 0.4) s.nac = 0; } if (!HAND.spur.length || Math.hypot(HAND.spur[HAND.spur.length - 1][0] - s.kt, HAND.spur[HAND.spur.length - 1][1] - s.nac) > 1.5) HAND.spur.push([s.kt, s.nac]);
  if (s.h <= 0) HAND.end = 'ground'; else if (s.stall && s.nac < 85 && s.kt < vMin(s.nac) && s.w < -4) HAND.end = 'stall'; else if (s.ko > 0 && s.kt > vMax(s.nac) + 6) HAND.end = 'fast'; }
