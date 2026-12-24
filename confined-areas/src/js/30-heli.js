// Hubschrauber: Robinson R44 und Airbus H125 aus den Vollmodellen des Repos (gemeinsam/heli-auszug.js) mit gläsernem Piloten rechts, Lage und Rotor aus der Rechnung.
// Der R44 dreht von oben gesehen gegen den Uhrzeigersinn, der H125 im Uhrzeigersinn.
const HELIS = {}, HG = group(scene), GMENSCH = makeGlasmensch(T, { low: COARSE, linear: true }), PIV = 1.4;
const POSE = { r44: { tint: '#8fc0ff', headset: true, k: 0.86, at: [0.99, 0.99, 0.29], lean: -0.12, hands: [V(1.27, 0.86, 0.05), V(1.34, 1.12, 0.29)], feet: [V(1.72, 0.66, 0.2), V(1.72, 0.66, 0.38)] }, h125: { at: [1.6, 1.335, 0.42], k: 0.93, lean: -0.02, hands: [V(1.94, 1.21, 0.155), V(2.03, 1.53, 0.44)], feet: [V(2.62, 1.06, 0.32), V(2.62, 1.06, 0.52)] } };
function makeHeli(k) {
  if (HELIS[k]) return HELIS[k]; const M = (k === 'r44' ? window.makeR44 : window.makeH125)(T, { low: COARSE }), g = group(HG), kipp = group(g); kipp.rotation.order = 'YZX'; M.ROOT.position.y = -PIV; kipp.add(M.ROOT); const h = HELIS[k] = { M, g, kipp, glas: [], haut: [], lack: [] };
  M.ROOT.traverse(o => { const m = o.material; if (!m || Array.isArray(m)) return; if (m.transparent && m.opacity > 0.12 && m.opacity < 0.7 && !h.glas.includes(m)) { m.userData.op = m.opacity; m.userData.en = m.envMapIntensity; h.glas.push(m); } else if (k === 'h125' && m.map && m.color && m.roughness > 0.5 && !m.transparent && !h.haut.includes(m)) { m.userData.hell = m.color.clone(); m.userData.env = m.envMapIntensity; h.haut.push(m); } else if (k === 'r44' && m.clearcoat && !m.transparent && !h.lack.includes(m)) h.lack.push(m); });
  h.pilot = GMENSCH.sitz(POSE[k]); M.ROOT.add(h.pilot); return h;
}
// In der Pilotensicht sind die Scheiben klar und die Zelle des H125 ist innen dunkel ausgekleidet (wie in external-loads/src/js/30-heli.js)
function innen(H, an) {
  if (H.in === an) return; H.in = an; const M = H.M.MAT; H.glas.forEach(m => { m.opacity = an ? 0.05 : m.userData.op; m.envMapIntensity = an ? 0.25 : m.userData.en; }); H.haut.forEach(m => { m.envMapIntensity = an ? 0.1 : m.userData.env; m.color.copy(m.userData.hell).multiplyScalar(an ? 0.3 : 1); });
  H.lack.forEach(m => { if (!m.userData.aus) m.userData.aus = [m.envMapIntensity, m.clearcoat, m.roughness]; const a = m.userData.aus; m.envMapIntensity = an ? 0.08 : a[0]; m.clearcoat = an ? 0 : a[1]; m.roughness = an ? 1 : a[2]; });   // graue Verkleidung im R44 matt statt glänzend
  if (S.heli === 'h125') ['white', 'red', 'cred', 'liner'].forEach(k => { const m = M[k]; if (!m || !m.color) return; if (!m.userData.aus) m.userData.aus = [m.color.clone(), m.roughness, m.envMapIntensity, m.clearcoat]; const a = m.userData.aus; an ? m.color.set('#2c3036').convertSRGBToLinear() : m.color.copy(a[0]); m.roughness = an ? 1 : a[1]; m.envMapIntensity = an ? 0.12 : a[2]; if (a[3] !== undefined) m.clearcoat = an ? 0 : a[3]; });
}
/* ---------- Bahn → Welt ---------- */
const toW = (s, l, h, out) => { const k = siteOf(), p = siteW(k, s, l); return (out || V(0, 0, 0)).set(p[0], Y0[k] + h, p[1]); };
const bodyPt = (a, out) => makeHeli(S.heli).M.ROOT.localToWorld((out || V(0, 0, 0)).set(...a)), hdNow = () => SITE[siteOf()].hdg + S.h.psi / DEG, vorn = () => { const a = hdNow() * DEG; return V(Math.sin(a), 0, -Math.cos(a)); };
const HP0 = V(0, 0, 0); let rotA = 0, panT = 0;
const kaputt = () => FL && ['tree', 'tail', 'hard', 'slope'].includes(FL.end) && S.h.t >= FL.tEnd - 0.03;
function placeHeli(dt) {
  const h = S.h, H = makeHeli(S.heli), th = PI / 2 - hdNow() * DEG, cab = S.view === 'pilot'; for (const k in HELIS) HELIS[k].g.visible = k === S.heli; toW(h.s, h.l, h.h, HP0); H.kipp.position.set(HP0.x, HP0.y + PIV, HP0.z); H.kipp.rotation.set(h.rol, th, h.pit, 'YZX'); innen(H, cab); H.pilot.visible = !cab;
  const aus = kaputt(), lift = h.ph === 'ground' ? 0.1 : clamp((h.th || 0) / (S.m * G), 0.1, 1.4), a = clamp(-h.pit * 1.1, -0.35, 0.35); if (!aus) rotA += dt * 26; H.M.rotor((S.heli === 'r44' ? 1 : -1) * rotA, { nr: 100, lift, coll: clamp(0.14 + 0.42 * lift, 0, 1), lon: a, lat: clamp(h.rol, -0.3, 0.3), ped: 0.1, cone: 0.012 + 0.034 * lift, blur: aus ? 0.12 : cab ? 0.45 : 0.8, tt: rotA * 5.7 }); H.M.lights(performance.now() / 1000, true, false); H.g.updateMatrixWorld(true);
  if (H.M.panel && cab && performance.now() - panT > 90) { panT = performance.now(); H.M.panel({ eng: 100, rot: 100, V: h.as / KTM, h: Math.max(0, (h.h - FL.gr(h.s, h.l)) / FTM), vs: h.w * FPM, pit: h.pit / DEG, rol: h.rol / DEG, map: 10 + 15 * clamp(h.P / FL.pa, 0, 1.1), coll: lift * 0.5, lights: true }); }
}
