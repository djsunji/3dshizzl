/* Piper Arrow, Teil 15: Verstellpropeller mit konstanter Drehzahl, McCauley B2D34C213: zwei Blätter, 74 Zoll. Die Blätter drehen sich in der Nabe.
   Öldruck vom Regler schiebt den Kolben und stellt auf grosse Steigung; Feder und das Zentrifugalmoment der Blätter stellen auf kleine Steigung.
   Fällt der Öldruck weg, geht der Propeller deshalb auf kleine Steigung (hohe Drehzahl). Regler (governor) vorn links am Motor. */
const PROPX = 0.985, BLADE = { lo: 12.5, hi: 27.5, mid: 20, R: 0.94 };          // Blattwinkel bei 30 Zoll Radius, nach dem Musterzulassungsblatt
const P_PROP = part('propeller', 'prop'), P_HUB = part('prop-hub', 'prop'), P_PIST = part('pitch-piston', 'prop'), P_SPIN = part('spinner', 'prop');
const propSpin = new T.Group(); P_PROP.g.add(propSpin); propSpin.position.set(PROPX, 0, 0);
const spinMates = [P_HUB, P_PIST, P_SPIN].map(p => { const g = new T.Group(); g.position.copy(propSpin.position); p.g.add(g); return g; });
const BL = [], pist = new T.Group();
MAT.spin = M(0xe9edf0, { roughness: 0.16, metalness: 0.9, side: T.DoubleSide });
(function () {
  const rs = [0.075, 0.12, 0.17, 0.235, 0.32, 0.42, 0.53, 0.65, 0.762, 0.85, 0.905, 0.932, BLADE.R], P0 = TAU * 0.762 * Math.tan(BLADE.mid * D2R);
  const chord = [[0.075, 0.07], [0.12, 0.072], [0.17, 0.088], [0.235, 0.118], [0.32, 0.142], [0.42, 0.156], [0.53, 0.158], [0.65, 0.15], [0.762, 0.132], [0.85, 0.112], [0.905, 0.09], [0.932, 0.064], [0.94, 0.03]];
  const thick = [[0.075, 1], [0.12, 0.96], [0.17, 0.62], [0.235, 0.34], [0.32, 0.21], [0.42, 0.155], [0.53, 0.125], [0.65, 0.105], [0.762, 0.09], [0.94, 0.07]];
  const ring = r => {
    const c = tab(chord, r), th = tab(thick, r), w = sstep(0.24, 0.12, r), be = Math.atan(P0 / (TAU * r)) , bb = lerp(be, 40 * D2R, sstep(0.3, 0.12, r)), f = { m: 0.035 * (1 - w), p: 0.4, t: th }, sb = Math.sin(bb), cb = Math.cos(bb), out = [], n = 9;
    const P = (xc, up) => { let u = 0.36 - xc, y = foilY(f, xc, up); const a = Math.acos(clamp(1 - 2 * xc, -1, 1)), cu = Math.cos(a) * 0.5, cy = (up ? 1 : -1) * Math.sin(a) * 0.5; u = lerp(u, cu, w); y = lerp(y, cy, w); return V(c * (u * sb + y * cb), r, c * (u * cb - y * sb)); };
    for (let k = 0; k <= n; k++) out.push(P((1 + Math.cos(k / n * PI)) / 2, true));
    for (let k = 1; k < n; k++) out.push(P((1 - Math.cos(k / n * PI)) / 2, false));
    return out;
  };
  const bg = loft(rs.slice(0, 10).map(ring), { capA: true, capB: true, solid: true }), tg = loft(rs.slice(9).map(ring), { capB: true, solid: true });          // Blatt schwarz, die äussersten 9 cm weiss
  const bm = M(0x1d2024, { roughness: 0.45, metalness: 0.35 }), pw = M(0xf1f3f5, { roughness: 0.3, metalness: 0.05, side: T.DoubleSide });
  [0, 1].forEach(i => {
    const o = new T.Group(); o.rotation.x = i * PI; propSpin.add(o); const b = new T.Group(); o.add(b); b.add(mesh(bg, bm)); BL.push(b);
    const t = mesh(tg, pw); b.add(t); 
    b.add(mesh(revolve([[0, 0.045], [0.041, 0.045], [0.041, 0.075], [0, 0.075]], { seg: 24 }), MAT.steel));      // Blattwurzel mit Lagerbund
    b.add(rod(V(0.026, 0.05, 0.0), V(0.026, 0.028, 0.0), 0.006, MAT.brass, 8));                              // Stift, an dem der Kolben das Blatt dreht
  });
  /* Nabe: geteiltes Gehäuse, Lagerringe, Flansch zur Kurbelwelle */
  const H = spinMates[0], hm = M(0xaab2ba, { roughness: 0.35, metalness: 0.9, transparent: true, opacity: 0.38, side: T.DoubleSide, depthWrite: false });
  H.add(mesh(revolve([[0.062, -0.032], [0.062, 0.05], [0.05, 0.062], [0.05, 0.155], [0, 0.162]], { axis: 'x', seg: 32, open: true }), hm));
  [0, PI].forEach(a => { const g = new T.Group(); g.rotation.x = a; g.add(mesh(revolve([[0.055, 0.035], [0.055, 0.10], [0.046, 0.10]], { seg: 28, open: true }), hm)); for (let k = 0; k < 18; k++) { const t = k / 18 * TAU; g.add(ball(0.0062, MAT.chrome, Math.cos(t) * 0.047, 0.083, Math.sin(t) * 0.047, 8)); } H.add(g); });
  H.add(mesh(revolve([[0.012, -0.034], [0.06, -0.034], [0.06, -0.022], [0.012, -0.022]], { axis: 'x', seg: 28 }), MAT.steel)); [0, 1, 2, 3, 4, 5].forEach(k => { const a = k / 6 * TAU; H.add(rod(V(-0.045, Math.cos(a) * 0.046, Math.sin(a) * 0.046), V(-0.02, Math.cos(a) * 0.046, Math.sin(a) * 0.046), 0.006, MAT.steel, 8)); });
  /* Kolben vor der Nabe, Kolbenstange nach hinten zum Stift der Blätter, Rückstellfeder */
  const Pg = spinMates[1]; Pg.add(pist);
  pist.add(mesh(revolve([[0.012, 0.066], [0.046, 0.066], [0.046, 0.082], [0.012, 0.082]], { axis: 'x', seg: 28 }), MAT.s_oil), rod(V(-0.018, 0, 0), V(0.075, 0, 0), 0.0085, MAT.chrome, 12), box(0.014, 0.075, 0.012, MAT.brass, 0.0, 0, 0));
  const coil = []; for (let k = 0; k <= 96; k++) { const a = k / 96 * TAU * 6; coil.push(V(0.082 + 0.066 * k / 96, Math.cos(a) * 0.031, Math.sin(a) * 0.031)); }
  const sp = mesh(sweep(coil, 0.0035, 6), MAT.spring); sp.userData.keep = true; Pg.add(sp); pist.spring = sp;
  const oil = mesh(new T.CylinderGeometry(0.0445, 0.0445, 1, 24).rotateZ(PI / 2), MAT.oilLiq); oil.userData.keep = true; Pg.add(oil); pist.oil = oil;
  /* Spinner: polierte Spitzbogenform wie am Vorbild; Rückplatte vor der Haube */
  const S = spinMates[2], pr = [[0.0, -0.024], [0.158, -0.024], [0.162, -0.014]], SL = 0.335; for (let i = 1; i <= 16; i++) { const s = i / 16; pr.push([0.162 * Math.pow(1 - Math.pow(s, 1.5), 0.74), -0.014 + s * SL]); }
  S.add(mesh(revolve(pr, { axis: 'x', seg: 44, crease: 60, open: true }), MAT.spin));
})();
/* Blattwinkel in Grad (bei 30 Zoll). Der Kolben geht mit: mehr Öl, mehr Steigung. */
const PITCH = { deg: BLADE.lo };
function setPitch(deg) {
  PITCH.deg = deg; const a = (deg - BLADE.mid) * D2R, t = (deg - BLADE.lo) / (BLADE.hi - BLADE.lo); BL.forEach(b => { b.rotation.y = a; });
  pist.position.x = 0.028 * t; const x0 = 0.082 + 0.028 * t; pist.spring.scale.x = (0.150 - x0) / 0.066; pist.spring.position.x = x0 - 0.082 * pist.spring.scale.x;
  const o0 = 0.052, o1 = 0.066 + 0.028 * t; pist.oil.scale.x = o1 - o0; pist.oil.position.x = (o0 + o1) / 2;
}
function setPropAngle(a) { propSpin.rotation.x = a; spinMates.forEach(g => { g.rotation.x = a; }); }
setPitch(BLADE.lo);
