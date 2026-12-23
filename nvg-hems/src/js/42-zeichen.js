// Überlagerungen im Bild: Flugweg mit Abschnitten, Drähte hervorgehoben, Platzgrösse 2 D und 4 D, Beschriftungen.
const OW = tubes(3, { depthTest: false }), OP = tubes(3, { depthTest: false }), OA = tubes(3.4, { depthTest: false }); OV.add(OW, OP, OA);
tubeGeo(WIRES.map(p => ({ p, c: '#ff4a3c', a: 0.95 })), OW.geometry);
const PHC = { ready: '#ffffff', lift: '#ffffff', dep: '#5aa7ff', climb: '#5aa7ff', cruise: '#ffffff', descent: '#ffc233', recon: '#ff8a3c', base: '#ff8a3c', final: '#42e283', short: '#42e283', land: '#42e283', down: '#42e283', inside: '#ff5a6a', turn: '#42e283', home: '#42e283', dark: '#ff5a6a' };
let opKey = '', oaKey = '';
function zeichenSync() {
  OP.visible = has('path') && !inCab() && !inLab() && !S.hand; const pk = FL_KEY + S.view; if (OP.visible && opKey !== pk) { opKey = pk; const L = []; let cur = null, c = ''; for (let i = 0; i < FL.n; i += 6) { const k = PHC[FL.PH[i]] || '#fff', p = V(FL.x[i], FL.h[i] + 1.5, FL.z[i]); if (k !== c) { if (cur) cur.p.push(p); cur = { p: [], c: k, a: 0.9 }; c = k; L.push(cur); } if (!cur.p.length || p.distanceTo(cur.p[cur.p.length - 1]) > 2) cur.p.push(p); } tubeGeo(L.filter(l => l.p.length > 1), OP.geometry); }
  OW.visible = has('wire') && !inLab(); OA.visible = (has('area') || has('area2')) && !inLab(); const ak = S.ov; if (OA.visible && oaKey !== ak) { oaKey = ak; const box = (l, w) => [V(-l / 2, 0.3, -w / 2), V(l / 2, 0.3, -w / 2), V(l / 2, 0.3, w / 2), V(-l / 2, 0.3, w / 2)].map(p => p.add(V(SITE.x, 0, SITE.z))), a = siteSize(false), b = siteSize(true), L = []; if (has('area2')) L.push({ p: box(a[0], a[1]), c: '#ffc233', a: 1, closed: true }); if (has('area')) L.push({ p: box(b[0], b[1]), c: '#42e283', a: 1, closed: true }, { p: [V(SITE.x - b[0] / 2, 0.3, SITE.z), V(SITE.x + b[0] / 2, 0.3, SITE.z)], c: '#42e283', a: 0.5, dash: 9 }); tubeGeo(L, OA.geometry); }
}
/* ---------- Beschriftungen ---------- */
const nahe = (x, z, r) => { const p = camera.position; return Math.hypot(p.x - x, p.z - z) < r; }, draus = () => !inLab() && !S.quiz && !(S.kind === 'imc' && cloudK() > 0.05);
const M0 = MASTS[0], M1 = MASTS[1], at3 = (x, y, z) => { const p = V(x, y, z); return () => p; };
label('LED mast', 'Red LED lights', '#ff5a4a', at3(M0.x, 136, M0.z), () => draus() && S.st.x < 3350 && nahe(M0.x, M0.z, 2600), 2);
label('Bulb mast', 'Red light bulbs', '#ffb04a', at3(M1.x, 136, M1.z), () => draus() && S.st.x < 3350 && nahe(M1.x, M1.z, 2600), 2);
label('Power line', 'Across the valley, 150 ft', '#ff4a3c', at3(LINE.x, 50, -800), () => draus() && nahe(LINE.x, -800, 2400) && (S.st.x < 5600 || !inCab()), 2);
label('Wires behind the site', 'Wooden poles, 36 ft', '#ff4a3c', at3(POLES.x, 13, -720), () => draus() && nahe(POLES.x, -720, 900), 3);
label('Landing site', 'Field beside the road', '#42e283', at3(SITE.x, 1, SITE.z), () => draus() && nahe(SITE.x, SITE.z, 2600) && S.st.ph !== 'down' && S.st.ph !== 'land' && S.kind !== 'site' && S.kind !== 'imc', 3);
label('Accident', '', '#3a8bff', at3(SITE.x - 46, 3, SITE.z + rz(-46) + 3), () => draus() && nahe(SITE.x, SITE.z, 1500), 5);
label('Fire engine light', '', '#ffd9a0', at3(SITE.x + TLF[0] - 2, 7.4, SITE.z + TLF[1]), () => draus() && S.flut && nahe(SITE.x, SITE.z, 260), 5);
label('Hospital', 'Lit roof', '#d6246e', at3(-20, 36, 0), () => draus() && nahe(0, 0, 3000) && S.kind !== 'roof', 5);
label('City', '', '#ffb85c', at3(330, 40, 200), () => draus() && !inCab() && S.st.x > 1500 && nahe(330, 0, 9000), 6);
label('Cloud', 'No lights in it', '#a9cbff', at3(4960, 330, 0), () => draus() && S.kind === 'imc' && cloudK() < 0.05 && !onTop() && (S.st.x > 3000 || !inCab()), 2);
const _mo = V(0, 0, 0); label('Moon', '', '#e6ecf5', () => _mo.copy(camera.position).addScaledVector(SUN, 900), () => draus() && S.look !== 'day' && S.el > 0 && S.phase > 0.02, 6);
