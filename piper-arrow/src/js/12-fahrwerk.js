/* Piper Arrow, Teil 12: Einziehfahrwerk. Das Hauptfahrwerk klappt nach innen in die Flügel, das Bugfahrwerk nach hinten unter den Motor.
   An jedem Hauptfahrwerksbein sitzt eine Klappe; das Rad selbst bleibt eingefahren teilweise frei. Die Bugradklappen werden vom Fahrwerk mitgezogen.
   Alle Beine haben Öl-Stickstoff-Federbeine (oleo) mit Federbeinschere. setGear(n, l, r) stellt die Beine: 0 = eingefahren, 1 = ausgefahren und verriegelt. */
function tyreGeo(R, w, rim) {
  /* halber Querschnitt von der Felge bis zur Laufflächenmitte, mit zwei Längsrillen; dann gespiegelt */
  const h = [[rim, -w * 0.40], [lerp(rim, R, 0.35), -w * 0.47], [R * 0.8, -w * 0.5], [R * 0.9, -w * 0.47], [R * 0.955, -w * 0.39], [R * 0.985, -w * 0.28], [R * 0.997, -w * 0.2], [R * 0.997 - 0.004, -w * 0.185], [R * 0.997 - 0.004, -w * 0.15], [R, -w * 0.135], [R, -w * 0.03], [R - 0.004, -w * 0.02]];
  return revolve(h.concat(h.slice().reverse().map(q => [q[0], -q[1]])), { axis: 'z', seg: 40, crease: 40 });
}
function wheel(R, w, rim) {
  const g = new T.Group();
  g.add(mesh(tyreGeo(R, w, rim), MAT.rubber));
  g.add(mesh(revolve([[0.016, -w * 0.2], [rim * 0.45, -w * 0.2], [rim * 0.8, -w * 0.33], [rim * 0.94, -w * 0.41], [rim * 1.03, -w * 0.41], [rim * 1.03, w * 0.41], [rim * 0.94, w * 0.41], [rim * 0.8, w * 0.33], [rim * 0.45, w * 0.2], [0.016, w * 0.2]], { axis: 'z', seg: 28, crease: 30 }), MAT.alu));
  [1, -1].forEach(s => { g.add(mesh(revolve([[0, w * 0.27], [rim * 0.26, w * 0.26], [rim * 0.3, w * 0.2], [0, w * 0.2]], { axis: 'z', seg: 16 }), MAT.steel).rotateX(s > 0 ? 0 : PI)); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; g.add(rod(V(Math.cos(a) * rim * 0.6, Math.sin(a) * rim * 0.6, s * w * 0.24), V(Math.cos(a) * rim * 0.6, Math.sin(a) * rim * 0.6, s * w * 0.275), 0.006, MAT.steel, 6)); } });
  return g;
}
MAT.door = paint(PAINT_W); SKINS.push(MAT.door);                     // Fahrwerksklappen: werden mit der Aussenhaut durchsichtig
MAT.oil2 = M(SYS.hyd, { roughness: 0.3, transparent: true, opacity: 0.75, depthWrite: false }); MAT.gas2 = M(0x9fd8ff, { roughness: 0.3, transparent: true, opacity: 0.4, depthWrite: false });
const MAINW = [V(WHEEL.mx, WHEEL.my, WHEEL.mz), V(WHEEL.mx, WHEEL.my, -WHEEL.mz)], NOSEW = V(WHEEL.nx, WHEEL.ny, 0);
const P_MAIN = part('main-gear', 'gear'), P_NOSE = part('nose-gear', 'gear'), P_GDOOR = part('gear-doors', 'gear'), P_BRAKE = part('brakes', 'gear'), P_DLOCK = part('downlocks', 'hyd');
const GEAR = { legs: {}, nose: null, doors: [], brace: {}, piv: { y: -0.472, z: 1.68 }, up: 82 * D2R, npiv: V(0.655, -0.50, 0), nup: 93 * D2R, oleo: { l: 0, r: 0, n: 0 } };
/* Bauteile, die an einem Bein hängen, aber eigene Teile sind (Bremse, Klappe): Gruppe im selben Gelenk */
function onLeg(p, leg) { const g = new T.Group(); p.g.add(g); leg.mates.push(g); return g; }
const oleoLen = 0.27;
/* Federbein in lokalen Koordinaten: Drehpunkt im Ursprung, Bein zeigt nach -y. L = Abstand Drehpunkt bis Achse, r = Zylinderradius, d = Seite der Schere */
function strut(leg, L, r, d, o) {
  const U = leg.fix, S = leg.slide, y1 = -L * 0.50;                              // U fest am Drehpunkt, S federt
  U.add(mesh(revolve([[0, 0.03], [r * 1.25, 0.03], [r * 1.25, -0.05], [r, -0.08], [r, y1], [r * 1.12, y1], [r * 1.12, y1 - 0.02], [0, y1 - 0.02]], { seg: 20 }), MAT.white));
  S.add(rod(V(0, y1 + 0.12, 0), V(0, -L + 0.055, 0), r * 0.74, MAT.chrome, 16));
  S.add(rod(V(0, -L + 0.07, 0), V(0, -L - 0.005, 0), r * 0.95, MAT.white, 14));
  /* Federbeinschere */
  leg.sc = [new T.Group(), new T.Group()]; const a = V(d * r * 1.1, y1 + 0.01, 0), l = L * 0.21;
  leg.scA = a; leg.scL = l; leg.scD = d; leg.scB = V(d * r * 0.95, -L + 0.045, 0);
  leg.sc.forEach(g => { g.add(box(0.012, l, 0.034, MAT.steel, 0, -l / 2, 0), rod(V(0, 0, -0.02), V(0, 0, 0.02), 0.008, MAT.steel, 8)); leg.g.add(g); });
}
/* Lage der Schere nach dem Federweg s */
function setScissor(leg, s) {
  const a = leg.scA, b = leg.scB.clone(); b.y += s; const dy = b.y - a.y, dx = b.x - a.x, dd = Math.hypot(dx, dy) / 2, h = Math.sqrt(Math.max(leg.scL * leg.scL - dd * dd, 0)), m = V((a.x + b.x) / 2 + leg.scD * h, (a.y + b.y) / 2, 0);
  const set = (g, p, q) => { g.position.copy(p); g.rotation.z = Math.atan2(q.x - p.x, -(q.y - p.y)); }; set(leg.sc[0], a, m); set(leg.sc[1], b, m);
}
function mkLeg(p, pivot, order) { const g = new T.Group(); g.position.copy(pivot); p.g.add(g); const fix = new T.Group(), slide = new T.Group(); g.add(fix, slide); return { g: g, fix: fix, slide: slide, mates: [], slides: [] }; }

/* ---------- Hauptfahrwerk ---------- */
[1, -1].forEach(s => {
  const pv = V(WHEEL.mx, GEAR.piv.y, s * GEAR.piv.z), leg = mkLeg(P_MAIN, pv), L = GEAR.piv.y - WHEEL.my, off = -s * (GEAR.piv.z - WHEEL.mz); GEAR.legs[s] = leg;
  leg.fix.add(rod(V(0.12, 0, 0), V(-0.12, 0, 0), 0.02, MAT.steel, 12));                                    // Drehzapfen, liegt in Flugrichtung
  strut(leg, L, 0.031, 1);
  leg.slide.add(rod(V(0, -L, 0), V(0, -L, off * 1.35), 0.018, MAT.steel, 10));                              // Achse
  const w = wheel(WHEEL.mr, 0.155, 0.08); w.position.set(0, -L, off); leg.slide.add(w); leg.wheel = w;
  /* Scheibenbremse innen am Rad */
  const bg = onLeg(P_BRAKE, leg), bs = new T.Group(); bg.add(bs); leg.slides.push(bs);
  bs.add(rod(V(0, -L, off + s * 0.068), V(0, -L, off + s * 0.077), 0.088, MAT.steel, 24), box(0.075, 0.07, 0.045, MAT.s_hyd, -0.082, -L + 0.02, off + s * 0.073));
  /* Klappe aussen am Bein: deckt eingefahren den Schlitz im Flügel */
  const dg = onLeg(P_GDOOR, leg), sh = new T.Shape(); sh.absarc(0.088, 0.0, 0.022, 0, PI / 2); sh.absarc(-0.088, 0.0, 0.022, PI / 2, PI); sh.absarc(-0.088, -0.275, 0.022, PI, 1.5 * PI); sh.absarc(0.088, -0.275, 0.022, 1.5 * PI, TAU);          // nur so lang wie der Schlitz für das Federbein: das Rad bleibt wie am Vorbild frei
  const dgeo = new T.ExtrudeGeometry(sh, { depth: 0.01, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.003, bevelSegments: 1 }); const dm = mesh(dgeo, MAT.door, 0, 0, s * 0.062 - 0.005); dm.rotation.x = 0; dg.add(dm);
  [-0.12, -0.24].forEach(y => dg.add(rod(V(0, y, 0), V(0, y, s * 0.062), 0.008, MAT.steel, 6)));
  /* Seitenstrebe: zwei Glieder, die ausgefahren gestreckt sind (über die Mitte), mit Haken und Feder als Verriegelung */
  const br = { a: V(pv.x + 0.055, -0.415, s * (GEAR.piv.z - 0.33)), b: V(0.055, -0.20, -s * 0.03), u: new T.Group(), l: new T.Group(), s: s }; GEAR.brace[s] = br;
  P_MAIN.g.add(br.u, br.l); const d0 = br.a.distanceTo(br.b.clone().add(pv)); br.len = d0 / 2 + 0.0015;
  [br.u, br.l].forEach(g => g.add(rod(V(0, 0, 0), V(0, -br.len, 0), 0.011, MAT.steel, 8), rod(V(-0.018, 0, 0), V(0.018, 0, 0), 0.014, MAT.steel, 10)));
  br.lock = new T.Group(); br.lock.add(box(0.022, 0.05, 0.03, MAT.brass, 0, 0, 0), rod(V(0, 0.02, 0), V(0, 0.09, 0), 0.007, MAT.spring, 8)); P_DLOCK.g.add(br.lock);
});

/* ---------- Bugfahrwerk ---------- */
(function () {
  const leg = mkLeg(P_NOSE, GEAR.npiv), L = GEAR.npiv.y - WHEEL.ny; GEAR.nose = leg;
  P_NOSE.g.add(rod(V(GEAR.npiv.x, GEAR.npiv.y, -0.1), V(GEAR.npiv.x, GEAR.npiv.y, 0.1), 0.016, MAT.steel, 10));
  leg.steer = new T.Group(); leg.g.add(leg.steer); leg.steer.add(leg.fix, leg.slide);
  strut(leg, L, 0.029, 1); leg.sc.forEach(g => leg.steer.add(g));
  [1, -1].forEach(s => leg.slide.add(rod(V(0, -L + 0.215, s * 0.012), V(-0.012, -L + 0.2, s * 0.075), 0.013, MAT.white, 8), rod(V(-0.012, -L + 0.2, s * 0.075), V(-0.02, -L, s * 0.082), 0.013, MAT.white, 8)));
  leg.slide.add(rod(V(-0.02, -L, -0.09), V(-0.02, -L, 0.09), 0.012, MAT.steel, 8));
  const w = wheel(WHEEL.nr, 0.125, 0.065); w.position.set(-0.02, -L, 0); leg.slide.add(w); leg.wheel = w;
  leg.fix.add(box(0.02, 0.02, 0.17, MAT.steel, -0.03, -0.07, 0));                                          // Lenkhorn: greift ausgefahren in die Lenkstangen
  /* Knickstrebe nach hinten */
  const br = { a: V(0.45, -0.45, 0), b: V(-0.03, -0.10, 0), u: new T.Group(), l: new T.Group(), n: true }; GEAR.brace.n = br; P_NOSE.g.add(br.u, br.l);
  br.len = br.a.distanceTo(br.b.clone().add(GEAR.npiv)) / 2 + 0.0015;
  [br.u, br.l].forEach(g => [1, -1].forEach(s => g.add(rod(V(0, 0, s * 0.05), V(0, -br.len, s * 0.05), 0.008, MAT.steel, 8))));
  br.lock = new T.Group(); br.lock.add(box(0.03, 0.03, 0.12, MAT.brass, 0, 0, 0)); P_DLOCK.g.add(br.lock);
  br.spring = new T.Group(); P_NOSE.g.add(br.spring); br.spring.add(mesh(new T.CylinderGeometry(0.011, 0.011, 1, 10), MAT.spring, 0, -0.5, 0));          // Federn helfen beim Notausfahren gegen den Fahrtwind
  /* Zwei Klappen unter dem Schacht: lange Scharniere links und rechts, vom Bein über Stangen bewegt */
  [1, -1].forEach(s => {
    const xs = [0.76, 0.68, 0.55, 0.4, 0.25, 0.1, -0.085], ed = x => fusUnder(x, NWELL.z);
    const h = hinge(V(xs[xs.length - 1], ed(-0.085), s * NWELL.z), V(xs[0], ed(xs[0]), s * NWELL.z), V(0, 1, 0)); 
    const g = loft(xs.map(x => { const z0 = s * NWELL.z, y0 = ed(x), y1 = fusBot(x) - 0.03; return [V(x, y0, z0), V(x, lerp(y0, y1, 0.6), s * 0.055), V(x, y1, s * 0.002), V(x, y1 + 0.006, s * 0.002), V(x, lerp(y0, y1, 0.6) + 0.006, s * 0.055), V(x, y0 + 0.006, z0)]; }), { capA: true, capB: true });
    h.pivot.add(mesh(h.add(g), MAT.door)); P_GDOOR.g.add(h.g); h.s = s; GEAR.doors.push(h);
  });
})();

/* Knickstrebe zwischen festem Punkt a und Punkt b am Bein: beim Hauptfahrwerk knickt sie nach hinten, beim Bugfahrwerk nach unten */
function setBrace(br, b, nx) {
  const d = b.clone().sub(br.a), dl = d.length() / 2, h = Math.sqrt(Math.max(br.len * br.len - dl * dl, 0)), m = br.a.clone().addScaledVector(d, 0.5), n = br.n ? V(-d.y, d.x, 0).normalize() : V(-1, 0, 0); if (br.n && n.y > 0) n.negate(); m.addScaledVector(n, h);
  const set = (g, p, q) => { g.position.copy(p); const v = q.clone().sub(p).normalize(); g.quaternion.setFromUnitVectors(V(0, -1, 0), v); }; set(br.u, br.a, m); set(br.l, m, b);
  br.lock.position.copy(m).add(V(br.n ? 0 : -0.02, br.n ? 0.012 : 0, 0)); return m;
}
/* n, l, r: Stellung der Beine, 0 eingefahren bis 1 ausgefahren; st: Federwege in Metern (0 = ganz ausgefedert), yaw: Lenkung */
function setGear(n, l, r, st, yaw) {
  st = st || GEAR.oleo;
  [[1, r, st.r], [-1, l, st.l]].forEach(q => {
    const s = q[0], leg = GEAR.legs[s], a = s * (1 - q[1]) * GEAR.up, br = GEAR.brace[s];
    leg.g.rotation.x = a; leg.mates.forEach(m => { m.position.copy(leg.g.position); m.rotation.x = a; }); leg.slide.position.y = q[2]; leg.slides.forEach(o => { o.position.y = q[2]; }); setScissor(leg, q[2]);
    const b = br.b.clone().applyAxisAngle(V(1, 0, 0), a).add(leg.g.position); setBrace(br, b);
  });
  const leg = GEAR.nose, a = -(1 - n) * GEAR.nup, br = GEAR.brace.n; leg.g.rotation.z = a; leg.slide.position.y = st.n; setScissor(leg, st.n);
  leg.steer.rotation.y = -(yaw || 0) * 30 * D2R * sstep(0.85, 1, n);                                        // eingefahren von den Pedalen getrennt und mittig gehalten
  const b = br.b.clone().applyAxisAngle(V(0, 0, 1), a).add(GEAR.npiv); setBrace(br, b);
  const sa = V(0.42, -0.43, 0), sv = b.clone().sub(sa); br.spring.position.copy(sa); br.spring.scale.y = sv.length(); br.spring.quaternion.setFromUnitVectors(V(0, -1, 0), sv.normalize());
  const o = sstep(0.0, 0.42, n); GEAR.doors.forEach(h => { h.pivot.rotation.z = -h.s * o * 98 * D2R; });
}
setGear(1, 1, 1, null, 0);
