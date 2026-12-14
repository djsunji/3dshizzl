/* ====================== GONDEL ====================== */
const V3 = (s, y, z) => new T.Vector3(s, y, z);
/* Einlaufkanal: Mittellinie [s, y, halbe Höhe, halbe Breite]. Mund unter dem Spinner, Abzweig nach oben ins Lufteintrittsgehäuse (s 0,80 bis 0,99), dahinter Bypasskanal */
const DUCT = [[0.25, -0.32, 0.15, 0.26], [0.45, -0.325, 0.145, 0.26], [0.65, -0.36, 0.125, 0.26], [0.80, -0.405, 0.115, 0.255], [0.99, -0.425, 0.125, 0.25], [1.12, -0.50, 0.075, 0.22], [1.30, -0.535, 0.065, 0.21], [1.55, -0.565, 0.06, 0.20], [1.75, -0.62, 0.055, 0.19]];
function rrLoop(s, yc, hh, hw, n) {
  const row = [];
  for (let k = 0; k < n; k++) { const th = k / n * TAU, cs = Math.cos(th), sn = Math.sin(th); row.push(new T.Vector3(s, yc + hh * Math.sign(sn) * Math.pow(Math.abs(sn), 0.45), hw * Math.sign(cs) * Math.pow(Math.abs(cs), 0.45))); }
  return row;
}
c = comp({
  id: 'intake', name: 'Air intake with bypass duct', ata: '71-60', color: 0xcdd4da, anchor: [0.30, 0.12, 6], lift: 30,
  text: 'The air intake of the nacelle lies directly behind the propeller, below the spinner. The duct leads the air aft under the gearbox to the air inlet case of the engine, where it turns upwards. Heavy particles such as water, ice or small stones cannot follow this bend. They fly straight on into the bypass duct and leave the nacelle at the underside. Bypass doors at the end of the duct open this path, for example in icing conditions. Routing and cross-sections of the duct are approximated in the model.',
  facts: [['Position', 'below the spinner, behind the propeller plane'], ['Principle', 'Inertial separator with bypass duct'], ['Bypass doors', 'open for example in icing conditions'], ['Temperature sensor T1.8', 'in the intake, dual']],
  parts: ['Intake lip', 'Intake duct', 'Duct to the engine', 'Bypass duct']
});
(function () {
  const mD = c.ms(c.color, { metal: 0.25, rough: 0.45 }), N = 40, q = DUCT[0];
  c.add(shellGeo(ductGrid(DUCT, N, 32), -0.005, { holes: [{ i0: 12, i1: 16, k0: 6, k1: 14 }] }), mD);
  const lip = [[0.44, 0.048], [0.36, 0.05], [0.30, 0.048], [0.265, 0.04], [0.248, 0.026], [0.2415, 0.012], [0.243, 0.004], [0.25, 0]].map(p => rrLoop(p[0], q[1], q[2] + p[1], q[3] + p[1], N));
  c.add(shellGeo(lip, 0.004), c.ms(0xdfe4e8, { metal: 0.9, rough: 0.25 }));
  c.add(merge([boxS(0.206, 0.085, 0.006, 0.895, -0.2575, 0.203), boxS(0.206, 0.085, 0.006, 0.895, -0.2575, -0.203), boxS(0.006, 0.085, 0.412, 0.789, -0.2575, 0), boxS(0.006, 0.085, 0.412, 1.001, -0.2575, 0)]), mD);
})();

/* Gondelspanten: [s, Mitte y, Höhe oben, Höhe unten, halbe Breite, Formexponent, Verjüngung unten] */
const COWL = [[0.30, 0.30, 0.54, 0.86, 0.46, 0.80, 0.08], [0.60, 0.26, 0.58, 0.835, 0.49, 0.72, 0.07], [1.00, 0.18, 0.65, 0.78, 0.52, 0.66, 0.05], [1.50, 0.10, 0.72, 0.74, 0.54, 0.62, 0.03], [2.10, 0.06, 0.76, 0.76, 0.55, 0.60, 0], [2.75, 0.04, 0.78, 0.78, 0.55, 0.60, 0]];
const cowlAt = (function () { const f = [1, 2, 3, 4, 5, 6].map(j => curveFn(COWL.map(q => [q[0], q[j]]))); return s => f.map(fn => fn(s)); })();
c = comp({
  id: 'cowl', name: 'Nacelle cowling', ata: '71-10', color: 0xc8cfd6, anchor: [1.3, 0.83, 0], lift: 40,
  text: 'The nacelle under the wing encloses the engine. Its cowl doors open for maintenance. At the front a bulkhead meets the spinner, with the air intake below it. Behind the engine the nacelle becomes the bay of the main landing gear, which on the Dash 8-400 retracts into the nacelle. The model shows only the front part around the engine. The shape is approximated and the door joints are only suggested.',
  facts: [['Aircraft', 'De Havilland Canada Dash 8-400 (Q400)'], ['Engines', '2, one per wing'], ['Behind it', 'main landing gear bay'], ['Fire zones', 'watched by detector loops']],
  parts: ['Cowl doors', 'Front bulkhead']
});
(function () {
  const mS = c.ms(c.color, { metal: 0.15, rough: 0.42 }), n = 72, L = [];
  for (let i = 0; i <= 24; i++) { const s = 0.30 + 2.45 * i / 24, q = cowlAt(s); L.push(eggLoop(s, q[0], q[1], q[2], q[3], q[4], n, q[5])); }
  c.add(shellGeo(L, 0.012), mS);
  /* Trennfugen der Verkleidungsklappen: nur angedeutet, Lage angenommen */
  const cp = (s, th) => { const q = cowlAt(s), cs = Math.cos(th), sn = Math.sin(th), f = Math.sign(sn) * Math.pow(Math.abs(sn), q[4]); return V3(s, q[0] + (sn >= 0 ? q[1] : q[2]) * f, q[3] * Math.sign(cs) * Math.pow(Math.abs(cs), q[4]) * (1 - q[5] * Math.pow(Math.max(0, -f), 1.5))); };
  const seams = [], line = (s0, s1, deg) => { const P = []; for (let i = 0; i <= 20; i++) P.push(cp(lerp(s0, s1, i / 20), deg * PI / 180)); seams.push(pipeGeo(P, 0.0035, { rs: 6, seg: 40 })); };
  const hoop = (s, d0, d1) => { const P = []; for (let i = 0; i <= 48; i++) P.push(cp(s, lerp(d0, d1, i / 48) * PI / 180)); seams.push(pipeGeo(P, 0.0035, { rs: 6, seg: 96 })); };
  line(0.34, 2.72, 60); line(0.34, 2.72, 120); line(1.04, 2.72, 270);
  hoop(1.04, -90, 270); hoop(1.98, -90, 270);
  c.add(merge(seams), c.mp(0x7d868e, { metal: 0.2, rough: 0.6 }));
  /* Stirnwand hinter dem Spinner mit Ausschnitten für die Propellerwelle und den Einlauf */
  const shp = new T.Shape(), q0 = cowlAt(0.30), h1 = new T.Path(), h2 = new T.Path();
  eggLoop(0, q0[0], q0[1] - 0.006, q0[2] - 0.006, q0[3] - 0.006, q0[4], n, q0[5]).forEach((p, i) => { if (i) shp.lineTo(p.z, p.y); else shp.moveTo(p.z, p.y); });
  rrLoop(0, DUCT[0][1], DUCT[0][2] + 0.047, DUCT[0][3] + 0.047, 40).forEach((p, i) => { if (i) h1.lineTo(p.z, p.y); else h1.moveTo(p.z, p.y); });
  h2.absarc(0, HP, 0.135, 0, TAU, true);
  shp.holes.push(h1, h2);
  const bh = new T.ExtrudeGeometry(shp, { depth: 0.008, bevelEnabled: false, curveSegments: 24 }); bh.rotateY(PI / 2); bh.translate(0.292, 0, 0);
  c.add(bh, mS);
})();

c = comp({
  id: 'jet', name: 'Exhaust duct', ata: '78-10', color: 0x7e7872, anchor: [3.0, 0.293, 0], lift: 30,
  text: 'The exhaust duct of the nacelle begins at the rear flange of the engine. It leads the exhaust jet aft into the open. The model shows only the front piece as a stub.',
  facts: [['Belongs to', 'the aircraft nacelle'], ['Exhaust temperature', 'several hundred degrees']]
});
c.add(revolve(casePts(curveFn([[2.62, 0.300], [2.9, 0.294], [3.3, 0.276]], true), 2.624, 3.30, 0.004, [[2.632, 0.016, 0.012]], 10), {}), c.ms(c.color, { metal: 0.7, rough: 0.5 }));

c = comp({
  id: 'mounts', name: 'Engine mount', ata: '71-20', color: 0xc9a25a, anchor: [1.3, 0.72, 0.9], lift: 30, label: false,
  text: 'A tubular frame connects the engine to the nacelle structure and carries propeller thrust, weight and torque into the wing. Rubber-metal elements at the attachment points keep propeller and engine vibration away from the airframe. The mount is strongly simplified in the model: the position of the attachment points and tubes is assumed.',
  facts: [['Task', 'carry propeller thrust, weight and torque'], ['Vibration damping', 'elastic mounts'], ['Shown', 'simplified, layout assumed']],
  parts: ['Attachment points on the gearbox', 'Tubes', 'Rear frame']
});
(function () {
  const L = [], tube = (a, b, r) => L.push(pipeGeo([a, b], r || 0.02, { seg: 2, rs: 10 }));
  [1, -1].forEach(k => {
    L.push(cylS(0.045, 0.05, 0.70, 0.30, 0.335 * k, 16));
    tube(V3(0.70, 0.30, 0.36 * k), V3(1.95, 0.50, 0.40 * k)); tube(V3(0.70, 0.30, 0.36 * k), V3(1.95, -0.15, 0.42 * k)); tube(V3(0.70, 0.725, 0), V3(1.95, 0.66, 0.2 * k));
    tube(P3(1.70, 0.36, 12 - 2 * k), V3(1.70, 0.46, 0.389 * k), 0.014);
    L.push(boxAt(0.05, 0.03, 0.06, 1.70, 0.365, 12 - 2 * k));
  });
  L.push(cylS(0.04, 0.05, 0.70, 0.715, 0, 16));
  L.push(pipeGeo([V3(1.95, -0.15, 0.42), V3(1.95, 0.2, 0.44), V3(1.95, 0.50, 0.40), V3(1.95, 0.66, 0.2), V3(1.95, 0.69, 0), V3(1.95, 0.66, -0.2), V3(1.95, 0.50, -0.40), V3(1.95, 0.2, -0.44), V3(1.95, -0.15, -0.42)], 0.022, { rs: 10, seg: 40 }));
  c.add(merge(L), c.ms(c.color, { metal: 0.85, rough: 0.35 }));
})();
