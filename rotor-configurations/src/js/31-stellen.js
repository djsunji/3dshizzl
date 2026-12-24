// Hubschrauber stellen: Fahrt und Leistung aus 05-rechnen.js, dazu die Steuereingabe (Schleife oder von Hand) und die Antwort des Rumpfs.
const PS = { single: 0.3, tandem: 0.5, coax: 0.2, mesh: 0.4 };                        // Drehwinkel der Rotoren je Muster
let XF = 0, PHASE = 0, CTL = 0;                                                      // Weg über Grund, Uhr der Vorführungen, Ausschlag jetzt
let CN = null; const CT = {};                                                        // Zustand des gezeigten Musters; bei quad je Muster
const HC = V(0, 0, 0), NAB = [V(0, 0, 0), V(0, 0, 0)], ACH = [V(0, 1, 0), V(0, 1, 0)];
const PLATZ = { single: [-19, 12.5], tandem: [-19, -13], coax: [10, 12.5], mesh: [10, -13] };   // vier nebeneinander: [x, z]
const ktOf = id => Math.min(S.kt, HD[id].vne);                                        // im Vergleich bleibt jedes Muster an seiner Grenze stehen
const ZUS = new Map();
function zustand(id, kt, cg) { const k = id + '|' + kt + '|' + (cg || 0); if (!ZUS.has(k)) { if (ZUS.size > 900) ZUS.clear(); ZUS.set(k, flug(id, kt, { cg })); } return ZUS.get(k); }
const puls = t => { const u = t % 6; return u < 1 ? 0 : u < 2.2 ? sstep(1, 2.2, u) : u < 3.8 ? 1 : u < 5 ? 1 - sstep(3.8, 5, u) : 0; };
// Steuereingabe jetzt: { pitch, roll, yaw, up }
const eingabe = () => S.hand ? STK : S.ctl ? { [S.ctl]: CTL } : {};
const paar = id => id === 'coax' || id === 'mesh';                                   // Muster, die über Differential Collective gieren
// Wirkung des Pedals: Ka-32 und K-MAX hängen von der Leistung ab. Kleiner Rest von Seitenrudern (und Cyclic beim K-MAX)
const pedalW = id => paar(id) ? clamp(gierU(id, S.pw, S.umk, id === 'mesh' ? 0.10 : 0.06), -1.2, 1.2) : 1;
const HANDL = { psi: 0, r: 0, p: 0, q: 0, h: 0 };                                     // Lage von Hand: Kurs, Gierrate, Nick, Roll, Höhe
function handStep(dt) { const w = pedalW(quad() ? 'coax' : S.id), k = 1 - Math.exp(-dt * 2.4); HANDL.r += (-0.75 * STK.yaw * w - HANDL.r) * k; HANDL.psi += HANDL.r * dt; HANDL.p += (-0.17 * STK.pitch - HANDL.p) * k; HANDL.q += (0.22 * STK.roll - HANDL.q) * k; HANDL.h += (3 * STK.up - HANDL.h) * k * 0.6; }
function stelleEin(id, c, x, y, z) {
  const o = flz(id), H = HD[id], e = eingabe(), q = stell(id, e), w = pedalW(id), n = H.nR, kon = [], blatt = [], klap = [], dh = id === 'coax' ? (1.4 - spalt(c.kt)) / 2 / H.R : 0; o.g.visible = true;
  for (let i = 0; i < n; i++) { const co = q.r[i][0]; blatt.push((7 + (S.klappe ? 9 : 4.5) * co) * DEG); klap.push(0.42 * co); kon.push(KONG + (id === 'coax' ? (i ? -dh : dh) : 0) + 0.014 * co); }
  const zz = { psi: PS[id], r: q.r, t: q.t, blatt, klap, kon, ph: S.ph, sr: -0.3 * (e.yaw || 0) };
  let rol = 0.2 * (e.roll || 0), gier = -0.5 * (e.yaw || 0) * w, nick = -c.th * 0.9 - 0.15 * (e.pitch || 0), hoch = 3 * (e.up || 0); if (S.hand) { rol = HANDL.q; gier = HANDL.psi; nick = -c.th * 0.9 + HANDL.p; hoch = HANDL.h; } if (S.gnd) { rol = gier = nick = hoch = 0; }
  if (id === 'tandem' && !S.gnd) nick -= 0.045 * S.cg * (1 - CTL);
  o.g.position.set(x, y + hoch, z || 0); o.kipp.position.set(...o.cg); o.kipp.rotation.set(rol, gier, nick, 'YZX'); o.stellen(zz); o.g.updateMatrixWorld(true); o.q = q; o.e = e; return o;
}
function placeAll() {
  CTL = S.ctl ? puls(PHASE) : 0; for (const k in FL_) if (quad() ? false : k !== S.id) FL_[k].g.visible = false;
  const x = ((XF + 9000) % 18000) - 9000, hov = S.kt < 1 && S.pw > 0.95, y0 = S.gnd ? 0 : hov ? (quad() ? 10 : 7) : ALT;
  if (quad()) { for (const id of IDS) { const c = zustand(id, ktOf(id)); CT[id] = c; stelleEin(id, c, x + PLATZ[id][0], y0, PLATZ[id][1]); } CN = CT.single; HC.set(x - 7, y0 + 2.4, 0); return; }
  CN = Object.assign({}, zustand(S.id, S.kt, S.cg)); stelleEin(S.id, CN, x, y0, 0); HC.set(x, y0 + 2.4, 0);
  const o = flz(S.id), w = pedalW(S.id), y = (o.e.yaw || 0); CN.P *= S.pw; CN.T1 = CN.T1.map((t, i) => t * (1 + 0.3 * o.q.r[i][0])); CN.Tt = (CN.Tt || 0) * (1 + 0.6 * o.q.t) * S.pw; CN.Q = CN.Q.map((t, i) => t * S.pw + (paar(S.id) ? CN.Q[i] * 0.35 * o.q.r[i][0] * gierW(S.id, S.pw) : 0)); CN.w = w; CN.y = y;
  for (let i = 0; i < CN.H.nR; i++) { o.nabe(i, NAB[i]); o.achse(i, ACH[i]); }
}
// Punkt fest am Hubschrauber (x vorn, y oben ab Boden, z rechts) → Welt
const amFz = (id, x, y, z, out) => flz(id).ROOT.localToWorld((out || V(0, 0, 0)).set(x, y, z));
/* ---------- Person am Boden (K-MAX): geht von vorn oder von der Seite heran ---------- */
let MANN = null; const MW = { front: [[13.5, 0], [5.6, 0]], side: [[0.2, 13.5], [0.2, 6.4]] };
function mannStep() {
  if (!S.man) { if (MANN) MANN.visible = false; return; } if (!MANN) { MANN = mensch({ visor: false }); scene.add(MANN); }
  const [a, b] = MW[S.man], u = Math.min(1, (PHASE % 9) / 5.5), geht = u < 1, s = geht ? Math.sin(PHASE * 5.2) : 0; MANN.visible = true; const x = lerp(a[0], b[0], u), z = lerp(a[1], b[1], u); MANN.position.set(HC.x + x, 0, z); MANN.rotation.y = Math.atan2(z, -x); MANN.pose({ hu: [26 * s, -26 * s], kn: [geht ? 16 + 14 * s : 0, geht ? 16 - 14 * s : 0], l: [-22 * s, 6, 12], r: [22 * s, 6, 12] });
}
