/* ====================== TRIEBWERKE ROLLS-ROYCE TRENT XWB ====================== */
/* Örtliche Achse x ab der Einlauflippe; Fan 3,00 m (118 in), 22 Titan-Hohlschaufeln, Nebenstromverhältnis ca. 9,3:1.
   Gondel nach dem Airbus-Handbuch (Bild 2-12-0): 6,06 m von der Lippe bis zur Fandüse, grösster Durchmesser 3,94 m, Kerndüse bei 6,65 m,
   Konusspitze bei 8,1 m; Unterkante 1,94 m unter der Triebwerksachse. */
const EG = { fan: 1.60, Rf: 1.50 };
const ENG = [];
const eTr = (g, side) => { g.translate(XE, YE, ZE * side); return g; };
const latheX = pts => lathe(pts.map(p => [p[0], p[1]]), 48, 'x');
const NAC_OUT = [[1.70, 0.0], [1.79, 0.09], [1.855, 0.38], [1.92, 0.9], [1.962, 1.7], [1.972, 2.5], [1.958, 3.3], [1.918, 4.0], [1.862, 4.6]];
const NAC_SLV = [[1.852, 4.66], [1.78, 5.2], [1.665, 5.65], [1.52, 6.06]];
const NAC_R = pchip(NAC_OUT.concat(NAC_SLV).map(p => [p[1], p[0]]));
const CORE_R = pchip([[2.2, 0.84], [2.6, 0.94], [3.4, 1.01], [4.8, 1.04], [5.8, 0.98], [6.3, 0.88], [6.65, 0.74]]);
c = comp({
  id: 'gondel', name: 'Engine nacelle', short: 'Nacelle', cat: 'Engines', ata: '54', color: 0xd7dce1, cast: true, recv: true, anchor: [XE + 2.4, YE + 1.2, ZE + 2.0],
  text: 'The Trent XWB nacelle is almost 4 m in diameter, nearly as much as the fuselage of an A320 (3.95 m). At the front the intake with its heated lip, then the fan cowls, which swing up for maintenance, at the rear the thrust reverser: a translating sleeve moves aft and exposes cascades, blocker doors close the bypass duct and turn the air forwards at an angle. Inside, the core cowl runs to the core nozzle, from which the central cone protrudes.',
  facts: [['Outer diameter', 'approx. 3.94 m'], ['Length', '6.06 m to the fan nozzle, 8.1 m to the tip of the cone'], ['Fan diameter', '3.00 m (118 in)'], ['Thrust reverser', 'Translating sleeve with cascades, bypass flow only'], ['Axis', '10.50 m from the fuselage centre line, 21.97 m behind the nose']],
  parts: ['Intake', 'Fan cowls', 'Thrust reverser translating sleeve', 'Cascades', 'Core cowl', 'Core nozzle']
});
/* Rotationskörper um die Triebwerksachse aus einem Profil [[Radius, x], ...]. Die sichtbare Seite liegt in Laufrichtung links:
   Aussenflächen von vorn nach hinten, Innenflächen von hinten nach vorn angeben. o.dx(x, a) verschiebt Punkte längs (schräger Einlauf),
   o.uv(x, a) Texturkoordinaten; a = 0 ist oben, PI/2 links. */
function revolve(prof, seg, o) {
  o = o || {};
  return gridGeo(prof.map((_, i) => i), range(0, TAU, seg || 64), (i, a) => { const r = prof[i][0], x = prof[i][1]; return [x + (o.dx ? o.dx(x, a) : 0), r * Math.cos(a), r * Math.sin(a)]; },
    { flip: true, seam: true, uv: o.uv ? (i, a) => o.uv(prof[i][1], a) : null });
}
/* Einlauf: Lippe mit rundem Querschnitt; die Einlaufebene ist rund 4° geneigt, die obere Lippe liegt vor der unteren (wie am Flugzeug,
   damit die Lippe im Steigflug sauber angeströmt wird). Hinter x = 1,25 m ist die Gondel wieder drehsymmetrisch. */
const NAC_RO = rootTab([[0, 1.70], [0.03, 1.752], [0.09, 1.79], [0.2, 1.826], [0.38, 1.855], [0.9, 1.92], [1.7, 1.962], [2.5, 1.972], [3.3, 1.958], [4.0, 1.918], [4.6, 1.862]]);
const NAC_RI = rootTab([[0, 1.70], [0.03, 1.652], [0.07, 1.632], [0.15, 1.606], [0.3, 1.578], [0.6, 1.548], [0.9, 1.53], [1.6, 1.51], [2.4, 1.54]]);
const DROOP = 0.12, nacDx = (x, a) => -DROOP * Math.cos(a) * (1 - sstep(0, 1.25, x));
const NAC_L = 6.2, nacUV = (x, a) => [x / NAC_L, a / TAU];
/* Haut der Gondel: Lack «Horizont» nachtblau mit Blechstössen, Verschlüssen und Wartungsklappen */
const NAC_TEX = (function () {
  const Wd = LOW ? 1024 : 2048, Hd = Wd / 2, cv = document.createElement('canvas'); cv.width = Wd; cv.height = Hd;
  const q = cv.getContext('2d'), X = x => x / NAC_L * Wd, Y = a => a / TAU * Hd, k = Wd / 2048;
  q.fillStyle = LIV.night; q.fillRect(0, 0, Wd, Hd);
  const vline = (x, w, col, a0, a1) => { q.fillStyle = col; q.fillRect(X(x) - w * k / 2, Y(a0 == null ? 0 : a0), w * k, Y(a1 == null ? TAU : a1) - Y(a0 == null ? 0 : a0)); };
  const hline = (a, x0, x1, w, col) => { q.fillStyle = col; q.fillRect(X(x0), Y(a) - w * k / 2, X(x1) - X(x0), w * k); };
  const DK = 'rgba(0,0,0,.55)', LT = 'rgba(190,205,230,.16)';
  [1.02, 4.62].forEach(x => { vline(x, 5, DK); vline(x + 0.012, 2, LT); });                     // Einlauf | Fanhauben | Schubumkehrer
  vline(5.36, 2.5, 'rgba(0,0,0,.35)');
  [PI, 0.13, TAU - 0.13].forEach(a => { hline(a, 1.02, 6.06, 4, DK); hline(a + 0.004, 1.02, 6.06, 1.5, LT); });   // Trennfuge unten, Scharniere oben
  /* Verschlüsse der Fanhauben und des Schubumkehrers an der Unterseite */
  [1.5, 2.3, 3.1, 3.9, 4.95, 5.6].forEach(x => { q.fillStyle = DK; q.fillRect(X(x) - 7 * k, Y(PI) - 16 * k, 14 * k, 32 * k); });
  /* Wartungsklappen: Öltank und Anlasserventil links, Druckentlastungsklappe */
  const door = (x0, x1, a0, a1) => { q.strokeStyle = 'rgba(0,0,0,.5)'; q.lineWidth = 2.2 * k; q.strokeRect(X(x0), Y(a0), X(x1) - X(x0), Y(a1) - Y(a0)); };
  door(2.5, 2.95, 2.05, 2.3); door(3.3, 3.62, 3.9, 4.08); door(2.0, 2.3, 4.5, 4.66); door(0.5, 0.78, 3.0, 3.28);
  /* weicher Schmutzschleier hinter den Fugen, kaum sichtbar */
  const g = q.createLinearGradient(X(4.62), 0, X(6.06), 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.18)'); q.fillStyle = g; q.fillRect(X(4.62), 0, X(6.06) - X(4.62), Hd);
  const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t;
})();
(function () {
  const mN = c.m(0xffffff, paint({ rough: 0.36, map: NAC_TEX })), mIn = c.m(0x7d858d, { metal: 0.25, rough: 0.72 }), mLip = c.m(0xd5d9dd, { metal: 1.0, rough: 0.16, side: T.FrontSide }), mC = c.m(0x8b8f94, { metal: 0.85, rough: 0.36 }), mCas = c.m(0x2b3036, { metal: 0.5, rough: 0.6 });
  const mRub = c.m(0x2a2d31, { metal: 0.1, rough: 0.8 }), mHotC = c.m(0x86786a, { metal: 0.9, rough: 0.34 }), mStr = c.m(NIGHT, paint({ side: T.DoubleSide }));
  mLip.envMapIntensity = 1.25;
  /* Logo auf den Fanhauben: weisser Ring mit AR, als Folie knapp über der Haut */
  const LOGO = (function () { const N = LOW ? 256 : 512, cv = document.createElement('canvas'); cv.width = cv.height = N; livMono(cv.getContext('2d'), N / 2, N / 2, N * 0.40, '#ffffff');
    const t = new T.CanvasTexture(cv); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI; return t; })();
  const mLogo = c.m(0xffffff, { map: LOGO, metal: 0, rough: 0.5, side: T.DoubleSide, env: 0.3 });
  mLogo.transparent = true; mLogo.depthWrite = false; mLogo.polygonOffset = true; mLogo.polygonOffsetFactor = -4; mLogo.polygonOffsetUnits = -4;
  const logoGeo = far => { const X0 = 1.55, S = 1.70, PH = 0.43;
    return gridGeo(range(0, 1, 10), range(0, 1, 10), (u, v) => { const x = X0 + S * u, r = NAC_R(x) + 0.008, a = (v * 2 - 1) * PH; return [x, r * Math.sin(a), (far ? -1 : 1) * r * Math.cos(a)]; }, { uv: (u, v) => [far ? 1 - u : u, v] }); };
  const SEG = LOW ? 56 : 80;
  const xLip = [0.30, 0.25, 0.2, 0.15, 0.11, 0.08, 0.055, 0.035, 0.02, 0.01, 0.004, 0.001, 0];
  const lipProf = xLip.slice(0, -1).filter(x => x <= 0.25).map(x => [NAC_RI(x), x]).concat(xLip.slice().reverse().map(x => [NAC_RO(x), x]));
  const outProf = uniq([0.30, 0.45, 0.6, 0.8, 1.02].concat(stepsBy(1.25, 4.6, 0.28))).map(x => [NAC_RO(x), x]);
  /* Wirbelblech (Chine): dünne, dreieckige Flosse; lenkt bei grossem Anstellwinkel einen Wirbel über den Flügel */
  const chine = a => { const us = range(0, 1, 12), h = u => 0.30 * Math.pow(Math.sin(PI * Math.pow(u, 0.62)), 1.25), th = 0.012;
    const P = (u, v, s) => { const x = lerp(1.55, 3.35, u), r = NAC_R(x) - 0.015 + v * (h(u) + 0.015), aa = a + s * th * (1 - 0.8 * v) / r; return [x, r * Math.cos(aa), r * Math.sin(aa)]; };
    return merge([gridGeo(us, [0, 0.5, 1], (u, v) => P(u, v, 1)), gridGeo(us, [0, 0.5, 1], (u, v) => P(u, v, -1), { flip: true })]); };
  SIDES.forEach((side, k) => {
    const E = { no: side > 0 ? 1 : 2, side, SPIN: [], sleeve: new T.Group() };
    [false, true].forEach(far => c.add(eTr(logoGeo(far), side), mLogo, null, 'Logo ATPLReady', { cast: false }));
    c.add(eTr(revolve(lipProf, SEG, { dx: nacDx }), side), mLip, null, 'Intake lip (heated, bare metal)');
    c.add(eTr(revolve(outProf, SEG, { dx: nacDx, uv: nacUV }), side), mN, null, 'Fan cowl');
    /* Einlaufkanal: schallschluckende Auskleidung (gelochte Platten), vor dem Fan ein dunkler Anlaufbelag */
    c.add(eTr(revolve([1.36, 1.2, 1.0, 0.8, 0.6, 0.45, 0.34, 0.25].map(x => [NAC_RI(x), x]), SEG, { dx: nacDx }), side), mIn, null, 'Intake duct, acoustic liner');
    c.add(eTr(revolve([2.02, 1.9, 1.7, 1.5, 1.36].map(x => [NAC_RI(x), x]), SEG, { dx: nacDx }), side), mRub, null, 'Fan case, abradable liner');
    c.add(eTr(revolve([[1.56, 4.6], [1.55, 3.6], [NAC_RI(2.4), 2.4], [NAC_RI(2.02), 2.02]], SEG), side), mIn, null, 'Bypass duct');
    c.add(eTr(revolve([[NAC_RO(4.6), 4.6], [1.60, 4.6]], SEG), side), mCas, null, 'Fan cowl, aft frame');
    c.g.add(E.sleeve);
    c.add(eTr(revolve(NAC_SLV, SEG, { uv: nacUV }), side), mN, E.sleeve, 'Thrust reverser translating sleeve');
    c.add(eTr(revolve([[1.48, 6.06], [1.55, 5.0], [1.58, 4.7], [1.80, 4.66], [1.852, 4.66]], SEG), side), mIn, E.sleeve, 'Thrust reverser, inside');
    c.add(eTr(revolve([[1.52, 6.06], [1.48, 6.06]], SEG), side), mCas, E.sleeve, 'Fan nozzle edge');
    /* Kaskaden: Gitter aus Umlenkschaufeln, liegt unter der Schiebehülse und wird erst mit offenem Schubumkehrer sichtbar */
    { const G = [cyl(1.70, 1.70, 0.62, 'x', 4.97, 0, 0, 48, true)];
      for (let i = 0; i < 9; i++) G.push(revolve([[1.705, 4.69 + i * 0.07], [1.76, 4.705 + i * 0.07]], 40));
      for (let i = 0; i < 32; i++) { const a = i / 32 * TAU; G.push(box(0.62, 0.07, 0.012, 4.97, 1.735 * Math.cos(a), 1.735 * Math.sin(a), { rx: a })); }
      c.add(eTr(merge(G), side), mCas, null, 'Cascades'); }
    const core = [], coreHot = [];
    stepsBy(2.2, 5.6, 0.2).forEach(x => core.push([CORE_R(x), x])); stepsBy(5.6, 6.65, 0.15).forEach(x => coreHot.push([CORE_R(x), x]));
    c.add(eTr(revolve([[0.80, 2.24], [0.835, 2.19], [0.85, 2.2]].concat(core.slice(1)), SEG), side), mC, null, 'Core cowl');
    c.add(eTr(revolve(coreHot, SEG), side), mHotC, null, 'Core cowl, aft part (titanium)');
    c.add(eTr(revolve([[0.74, 6.65], [0.715, 6.65], [0.70, 6.52], [0.66, 6.0]], SEG), side), mHotC, null, 'Core nozzle');
    /* Wirbelbleche beidseits oben an der Fanhaube */
    [0.92, TAU - 0.92].forEach(a => c.add(eTr(chine(a), side), mStr, null, 'Vortex strake (chine)'));
    /* Ablaufmast und Entlüftung unter der Gondel */
    c.add(eTr(merge([box(0.16, 0.14, 0.03, 3.55, -NAC_R(3.55) - 0.05, 0.12), box(0.10, 0.09, 0.025, 4.1, -NAC_R(4.1) - 0.03, -0.1)]), side), mC, null, 'Drain mast');
    E.setReverser = v => { E.sleeve.position.x = 0.80 * v; };
    ENG.push(E);
  });
})();

c = comp({
  id: 'triebwerk', name: 'Trent XWB engine', short: 'Trent XWB', cat: 'Engines', ata: '72', color: 0xe8a33d, cast: true, recv: true, anchor: [XE + 1.4, YE - 0.7, ZE - 1.1],
  text: 'The Rolls-Royce Trent XWB is the only engine for the A350. Like all Trents it has three shafts: the fan sits on the low-pressure shaft (6 turbine stages), behind it run an 8-stage intermediate-pressure compressor with 2 turbine stages and a 6-stage high-pressure compressor with a single turbine stage. Three shorter shafts instead of two long ones keep the engine stiff and let each group of stages run at its best speed. The 22 fan blades are hollow, diffusion-bonded titanium blades.',
  facts: [['Thrust (A350-900)', 'XWB-84: 84 200 lbf (375 kN)'], ['Fan', '3.00 m, 22 hollow titanium blades'], ['Compressor', '8 IP + 6 HP stages'], ['Turbine', '1 HD + 2 MD + 6 ND'], ['Overall pressure ratio', 'approx. 50:1'], ['Bypass ratio', 'approx. 9.3:1'], ['Shafts', 'three (fan, IP, HP)']],
  parts: ['Fan and spinner', 'Guide vanes', 'Intermediate-pressure compressor', 'High-pressure compressor', 'Combustor', 'High-pressure turbine', 'Intermediate-pressure turbine', 'Low-pressure turbine', 'Exhaust cone']
});
(function () {
  const mFan = c.m(0x2c3138, { metal: 0.55, rough: 0.35 }), mEdge = c.m(0xc7ccd1, { metal: 0.95, rough: 0.2 }), mSp = c.m(0xe9ebed, { metal: 0.3, rough: 0.3 });
  const mDisk = c.m(0xa7aeb5, { metal: 0.85, rough: 0.3 }), mHot = c.m(0xb6774a, { metal: 0.7, rough: 0.4 }), mCmc = c.m(0x9c8a74, { metal: 0.5, rough: 0.5 }), mShaft = c.m(0x7b838b, { metal: 0.9, rough: 0.3 }), mPlug = c.m(0x77716b, { metal: 0.8, rough: 0.42 });
  mFan.color.copy(lin(0x8f969d)); mFan.metalness = 0.92; mFan.roughness = 0.36; mSp.color.copy(lin(0x1d2024)); mSp.metalness = 0.2; mSp.roughness = 0.42;
  /* Fanschaufel: breite, gepfeilte Hohlschaufel aus Titan. An der Nabe steht das Profil fast in Achsrichtung und ist stark gewölbt,
     an der Spitze liegt es flach in Drehrichtung; die Vorderkante läuft S-förmig (unten vor, aussen zurückgepfeilt).
     Drehsinn von vorn gesehen gegen den Uhrzeigersinn: Die Vorderkante liegt bei kleinerem Umfangswinkel. */
  const R0 = 0.455, R1 = EG.Rf - 0.008;
  const BL = u => ({ r: lerp(R0, R1, u), ch: 0.40 + 0.26 * Math.sin(PI * Math.pow(u, 0.8) * 0.78) + 0.04 * u, st: lerp(0.42, 1.10, Math.pow(u, 0.85)), cam: lerp(0.75, 0.10, Math.pow(u, 0.7)),
    xc: EG.fan + 0.02 - 0.085 * Math.sin(PI * u) + 0.21 * Math.pow(u, 2.6), th: lerp(0.050, 0.014, Math.pow(u, 0.6)), lean: -0.10 * Math.sin(PI * u * 0.9) });
  const NV = 9, VV = range(0, 1, NV);
  /* Skelettlinie eines Schnitts: Winkel zur Achse fällt von der Vorder- zur Hinterkante um die Wölbung */
  function bladeSec(u) {
    const b = BL(u), P = [[0, 0]]; let sx = 0, st = 0;
    for (let i = 1; i <= NV; i++) { const v = (i - 0.5) / NV, be = b.st + b.cam * (0.5 - v), d = b.ch / NV; sx += d * Math.cos(be); st += d * Math.sin(be); P.push([sx, st]); }
    const mx = P[NV][0] / 2, mt = P[NV][1] / 2;
    return { b, P: P.map((p, i) => { const v = i / NV, be = b.st + b.cam * (0.5 - v); return { x: p[0] - mx, t: p[1] - mt, nx: -Math.sin(be), nt: Math.cos(be), h: b.th * (0.12 + 0.88 * Math.pow(Math.sin(PI * Math.pow(v, 0.72)), 0.8)) / 2 }; }) };
  }
  const US = range(0, 1, 16), SECS = US.map(bladeSec);
  function blade(a0) {
    const loop = []; for (let i = 0; i <= NV; i++) loop.push([i, 1]); for (let i = NV; i >= 0; i--) loop.push([i, -1]); loop.push([0, 1]);
    const g = gridGeo(US.map((_, i) => i), loop.map((_, k) => k), (i, k) => {
      const S = SECS[i], q = S.P[loop[k][0]], sg = loop[k][1], x = S.b.xc + q.x + sg * q.h * q.nx, t = q.t + sg * q.h * q.nt, th = a0 + S.b.lean + t / S.b.r;
      return [x, S.b.r * Math.cos(th), S.b.r * Math.sin(th)];
    });
    return g;
  }
  /* Vorderkante: schmaler, blanker Streifen (Erosionsschutz) */
  function bladeEdge(a0) {
    return gridGeo(US.map((_, i) => i), [1, 0, -1], (i, sg) => { const S = SECS[i], q = sg ? S.P[1] : S.P[0], qq = { x: q.x - (sg ? 0 : 0.004), t: q.t, h: sg ? q.h + 0.002 : 0, nx: q.nx, nt: q.nt };
      const x = S.b.xc + qq.x + sg * qq.h * qq.nx, t = qq.t + sg * qq.h * qq.nt, th = a0 + S.b.lean + t / S.b.r; return [x, S.b.r * Math.cos(th), S.b.r * Math.sin(th)]; });
  }
  const SPN = pchip([[0.80, 0.0], [0.84, 0.075], [0.93, 0.175], [1.12, 0.32], [1.38, 0.44], [1.65, 0.50], [1.95, 0.525]]);
  ENG.forEach(E => {
    const side = E.side, at = V(XE, YE, ZE * side);
    const fan = new T.Group(); fan.position.copy(at); c.g.add(fan); E.SPIN.push({ g: fan, spool: 1 });
    const hp = new T.Group(); hp.position.copy(at); c.g.add(hp); E.SPIN.push({ g: hp, spool: 2 });
    const B = [], ED = [];
    for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; B.push(blade(a)); ED.push(bladeEdge(a)); }
    c.add(merge(B), mFan, fan, 'Fan blades (22, hollow titanium)');
    c.add(merge(ED), mEdge, fan, 'Fan blade leading edges');
    const spx = [0.8, 0.803, 0.81, 0.825, 0.85, 0.89, 0.95, 1.03, 1.12, 1.24, 1.38, 1.52, 1.65, 1.8, 1.95];
    c.add(revolve(spx.map(x => [Math.max(1e-4, SPN(x)), x]), 40), mSp, fan, 'Spinner');
    c.add(revolve([[0.525, 1.95], [0.56, 2.22]], 40), mShaft, fan, 'Fan disc, rear seal');
    /* Spirale auf dem Spinner (Drehanzeige für das Bodenpersonal) */
    c.add(gridGeo(range(0, 1, 40), [0, 1], (u, v) => { const x = lerp(0.84, 1.50, u), r = SPN(x) + 0.004, a = u * 5.2 + v * (0.05 + 0.28 * (1 - u)) / Math.max(0.2, r) * 0.6; return [x, r * Math.cos(a), r * Math.sin(a)]; }), c.m(0xf2f3f4, { rough: 0.5, metal: 0 }), fan, 'Spinner spiral');
    /* Niederdruckwelle: Fan vorn, ND-Turbine (6 Stufen) hinten. Mittel- und Hochdruckwelle drehen schneller (zweite Gruppe). */
    const LP = [], IP = [], HP = [];
    for (let i = 0; i < 6; i++) { const x = 5.25 + i * 0.18, r = 0.56 + i * 0.03; LP.push(cyl(r, r, 0.07, 'x', x, 0, 0, 40)); }
    LP.push(cyl(0.10, 0.10, 4.9, 'x', 3.75, 0, 0, 16));
    c.add(merge(LP.slice(0, 6)), mHot, fan, 'Low-pressure turbine, 6 stages'); c.add(LP[6], mShaft, fan, 'Low-pressure shaft');
    for (let i = 0; i < 8; i++) { const x = 2.35 + i * 0.11, r = lerp(0.74, 0.56, i / 7); IP.push(cyl(r, r, 0.05, 'x', x, 0, 0, 36)); }
    IP.push(cyl(0.48, 0.42, 0.9, 'x', 2.75, 0, 0, 24, true));
    c.add(merge(IP), mDisk, hp, 'Intermediate-pressure compressor, 8 stages');
    for (let i = 0; i < 6; i++) { const x = 3.35 + i * 0.12, r = lerp(0.52, 0.40, i / 5); HP.push(cyl(r, r, 0.05, 'x', x, 0, 0, 36)); }
    HP.push(cyl(0.38, 0.46, 0.8, 'x', 3.65, 0, 0, 28, true));
    c.add(merge(HP), mDisk, hp, 'High-pressure compressor, 6 stages');
    c.add(merge([cyl(0.50, 0.50, 0.08, 'x', 4.62, 0, 0, 36), cyl(0.18, 0.18, 1.4, 'x', 3.9, 0, 0, 16)]), mHot, hp, 'High-pressure turbine, 1 stage');
    c.add(merge([cyl(0.53, 0.53, 0.07, 'x', 4.82, 0, 0, 36), cyl(0.55, 0.55, 0.07, 'x', 4.98, 0, 0, 36)]), mHot, hp, 'Intermediate-pressure turbine, 2 stages');
    c.add(eTr(lathe([[0.44, 4.15], [0.58, 4.22], [0.62, 4.42], [0.54, 4.56], [0.46, 4.56], [0.42, 4.40], [0.44, 4.15]].map(p => [p[0], p[1]]), 36, 'x'), side), mCmc, null, 'Annular combustor');
    c.add(eTr(latheX([[0.58, 6.3], [0.56, 6.75], [0.48, 7.2], [0.32, 7.65], [0.12, 7.98], [0.001, 8.1]]), side), mPlug, null, 'Exhaust cone');
    /* Leitschaufeln hinter dem Fan: richten den Drall des Nebenstroms gerade und tragen das Fangehäuse */
    c.add(eTr(merge(range(0, 47, 47).map(i => { const a = i / 48 * TAU; return gridGeo([0, 0.5, 1], range(0, 1, 5), (u, v) => { const x = 2.36 + 0.42 * v + 0.10 * u, r = lerp(CORE_R(Math.max(2.2, x)) - 0.01, NAC_RI(Math.min(2.4, x)) + 0.01, u), th = a + 0.16 * (1 - v) * (1 - v) + 0.05 * u; return [x, r * Math.cos(th), r * Math.sin(th)]; }); })), side), mDisk, null, 'Outlet guide vanes (OGV)');
    c.add(eTr(merge(range(0, 59, 59).map(i => { const a = i / 60 * TAU; return gridGeo([0, 1], [0, 1], (u, v) => { const x = 2.24 + 0.09 * v, r = lerp(0.57, 0.80, u), th = a + 0.07 * (1 - v); return [x, r * Math.cos(th), r * Math.sin(th)]; }); }).concat([revolve([[0.80, 2.36], [0.56, 2.36]], 40)])), side), c.m(0x30353b, { metal: 0.6, rough: 0.5 }), null, 'Core inlet stators');
  });
})();

c = comp({
  id: 'pylone', name: 'Engine mount (pylon)', short: 'Pylon', cat: 'Engines', ata: '54-50', color: 0xc9ced3, cast: true, recv: true, anchor: [XE + 5.4, YE + 2.7, ZE + 0.4],
  text: 'The pylon carries the engine, which weighs about 7.3 t, under the wing and transfers thrust, weight and gyroscopic loads into the wing box. Fuel, hydraulic and bleed air lines and cables run through it. To give the large fan enough ground clearance, the Trent XWB sits far ahead of the wing leading edge and high, closely coupled to the wing.',
  facts: [['Attachment', 'forward and aft fitting on the wing box'], ['Lines', 'Fuel, hydraulics, bleed air, electricity'], ['Firewall', 'separates engine and wing']], parts: ['Pylon box', 'Aerodynamic fairing', 'Firewall']
});
(function () {
  /* Der Pylon läuft von der Gondeloberseite in die Flügelnase: das Trent XWB sitzt so weit vorn und oben, dass der Gondelscheitel
     etwa auf Höhe der Flügeloberseite liegt. Unten folgt er der Kernverkleidung und läuft unter dem Flügel aus. */
  const xLE = W.le(ZE), fW = x => clamp((x - xLE) / W.ch(ZE), 0, 1), yTop = foilPt(W, ZE, 0.07, 1)[1] + 0.03, X0 = XE + 1.3, X1 = XE + 10.8 - 0.0;
  const yLow = x => x < XE + 5.9 ? YE + NAC_R(x - XE) - 0.3 : x < XE + 6.6 ? YE + CORE_R(x - XE) - 0.06 : lerp(YE + CORE_R(6.6) - 0.06, foilPt(W, ZE, fW(X1), -1)[1] + 0.02, sstep(XE + 6.6, X1, x));
  const yUp = x => x < xLE + 0.65 ? lerp(YE + NAC_R(x - XE) + 0.05, yTop, sstep(XE + 3.2, xLE + 0.65, x)) : foilPt(W, ZE, fW(x), -1)[1] + 0.22;
  const xs = uniq(stepsBy(X0, X1, 0.2).concat([xLE + 0.64, xLE + 0.66])), secs = xs.map(x => { const u = (x - X0) / (X1 - X0), yl = yLow(x); return { x, y0: yl - 0.05, y1: Math.max(yl + 0.1, yUp(x)), w: 0.36 * Math.sin(PI * clamp(u * 3.2, 0.12, 1) / 2) * (1 - 0.7 * sstep(0.8, 1, u)) + 0.035 }; });
  const g = loft(secs, 3.2, 20);
  c.add(merge([g.clone().translate(0, 0, ZE), g.clone().translate(0, 0, -ZE)]), c.m(0xe6e9ec, paint()), null, 'Pylon');
})();
