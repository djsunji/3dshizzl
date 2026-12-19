/* ---------- Werkstoffe: Standardmaterial mit schraffierten Schnittflächen ---------- */
const U_PX = { value: DPR };
const WEDGE = [new T.Plane(new T.Vector3(0, 0, -1), 0), new T.Plane(new T.Vector3(0, -1, 0), 0)];
const AXCUT = new T.Plane(new T.Vector3(1, 0, 0), 0);
const lin = hex => new T.Color(hex).convertSRGBToLinear();
function hatchShader(sh) {
  const u = this.userData.u;
  sh.uniforms.uCutA = u.uCutA; sh.uniforms.uCutB = u.uCutB; sh.uniforms.uHatch = u.uHatch; sh.uniforms.uPx = u.uPx;
  sh.fragmentShader = 'uniform vec3 uCutA;\nuniform vec3 uCutB;\nuniform float uHatch;\nuniform float uPx;\n' +
    sh.fragmentShader.replace('#include <dithering_fragment>',
      '#include <dithering_fragment>\n\tif ( ! gl_FrontFacing && uHatch > 0.5 ) {\n\t\tfloat st = step( 0.5, fract( ( gl_FragCoord.x + gl_FragCoord.y ) / ( 8.0 * uPx ) ) );\n\t\tgl_FragColor = vec4( mix( uCutA, uCutB, st ), gl_FragColor.a );\n\t}');
}
function makeMat(color, o) {
  o = o || {};
  const m = new T.MeshStandardMaterial({
    color: o.vc ? 0xffffff : lin(color), metalness: o.metal == null ? 0.72 : o.metal, roughness: o.rough == null ? 0.42 : o.rough,
    side: T.DoubleSide, vertexColors: !!o.vc, map: o.map || null
  });
  if (o.glow) { m.emissive = lin(o.glow); m.emissiveIntensity = o.gi == null ? 1 : o.gi; }
  const cc = new T.Color(o.cut != null ? o.cut : color);
  m.userData = {
    clip: !!o.clip, rotor: !!o.rotor, solid: o.solid !== false, glow: m.emissive.clone(),
    u: { uCutA: { value: cc.clone().lerp(new T.Color(0x0b1118), 0.5) }, uCutB: { value: cc.clone().lerp(new T.Color(0xffffff), 0.18) }, uHatch: { value: o.solid === false ? 0 : 1 }, uPx: U_PX }
  };
  m.onBeforeCompile = hatchShader;
  return m;
}

/* ---------- Bauteil-Register ----------
   spool: 1 = Niederdruckläufer (NL), 2 = Hochdruckläufer (NH), 3 = Arbeitsturbine mit Getriebe-Eingang (NPT), 4 = Propeller, 5 = Vorgelegewellen
   axis: [y, z] der Drehachse von c.rot (Standard: Triebwerksachse); Geometrie in c.rot liegt relativ zu dieser Achse */
const comps = [], byId = {};
function comp(d) {
  const c = Object.assign({ vis: true, ghost: false, mats: [], spool: 0, ex: [0, 0, 0], lift: 30, label: true, facts: [], parts: [], axis: [0, 0] }, d);
  c.g = new T.Group(); c.stat = new T.Group(); c.rot = new T.Group(); c.rot.position.set(0, c.axis[0], c.axis[1]); c.g.add(c.stat, c.rot); root.add(c.g);
  c.ms = (col, o) => { const m = makeMat(col, Object.assign({ clip: true }, o)); c.mats.push(m); return m; };              // stehend, wird geschnitten
  c.mr = (col, o) => { const m = makeMat(col, Object.assign({ rotor: true }, o)); c.mats.push(m); return m; };             // drehend
  c.mp = (col, o) => { const m = makeMat(col, Object.assign({ clip: true, solid: false, metal: .55, rough: .45 }, o)); c.mats.push(m); return m; }; // Rohre
  c.spin = (sp, y, z) => { const g = new T.Group(); g.position.set(0, y || 0, z || 0); c.g.add(g); SPIN.push({ g, spool: sp }); return g; };
  c.add = (geo, mat, parent) => { const me = new T.Mesh(geo, mat); (parent || (mat.userData.rotor ? c.rot : c.stat)).add(me); return me; };
  comps.push(c); byId[c.id] = c; return c;
}
const _m4 = new T.Matrix4();
/* n Kopien gleichmässig um die Achse */
function ring(parent, geo, mat, n, phase, a0, span) {
  const im = new T.InstancedMesh(geo, mat, n);
  for (let i = 0; i < n; i++) { _m4.makeRotationX(-((a0 || 0) + (i + (phase || 0)) / n * (span || TAU))); im.setMatrixAt(i, _m4); }
  im.frustumCulled = false; parent.add(im); return im;
}
/* Kopien an beliebigen Uhrpositionen (Stunden) */
function ringAt(parent, geo, mat, hours) {
  const im = new T.InstancedMesh(geo, mat, hours.length);
  hours.forEach((h, i) => { _m4.makeRotationX(-h * H2R); im.setMatrixAt(i, _m4); });
  im.frustumCulled = false; parent.add(im); return im;
}

/* ---------- Hauptmasse (Achse s in m, nach hinten positiv; s = 0 in der Propellerebene; Triebwerksachse y = 0) ----------
   Länge Propellerflansch (s = 0,20) bis Abgasflansch (s = 2,62): 2,42 m. Propellerachse HP über der Triebwerksachse (angenähert) */
const HP = 0.38;
const GEAR = { z1: 23, z2: 86, z3: 22, z4: 101, ly: 0.088, lz: 0.135, s1: 0.64, s2: 0.42 };   // Zähnezahlen angenähert: 86/23 x 101/22 = 17,17
GEAR.r1 = Math.hypot(GEAR.ly, GEAR.lz) * GEAR.z1 / (GEAR.z1 + GEAR.z2); GEAR.r2 = GEAR.r1 * GEAR.z2 / GEAR.z1;
GEAR.r3 = Math.hypot(HP - GEAR.ly, GEAR.lz) * GEAR.z3 / (GEAR.z3 + GEAR.z4); GEAR.r4 = GEAR.r3 * GEAR.z4 / GEAR.z3;
GEAR.iL = GEAR.z1 / GEAR.z2; GEAR.iP = GEAR.iL * GEAR.z3 / GEAR.z4;
/* ---------- Strömungskanal ---------- */
/* Einlaufgehäuse: Luft tritt aus dem Ringraum radial nach innen ein und biegt in den Verdichter um */
const INI = [[0.800, 0.292], [0.800, 0.205], [0.814, 0.152], [0.86, 0.116], [0.93, 0.096], [1.0, 0.087], [1.04, 0.085]];
const INO = [[1.04, 0.178], [1.005, 0.180], [0.982, 0.190], [0.972, 0.212], [0.980, 0.250], [0.992, 0.292]];
/* Verdichter: drei Axialstufen, Übergangskanal, Eintritt Radialverdichter */
const HUBC = [[1.04, 0.085], [1.08, 0.090], [1.14, 0.104], [1.20, 0.118], [1.26, 0.130], [1.33, 0.136], [1.38, 0.128], [1.44, 0.098], [1.49, 0.070], [1.52, 0.062]];
const TIPC = [[1.04, 0.178], [1.10, 0.177], [1.20, 0.174], [1.33, 0.170], [1.38, 0.166], [1.44, 0.145], [1.49, 0.124], [1.52, 0.118]];
const IMPH = [[1.52, 0.062], [1.56, 0.064], [1.60, 0.074], [1.635, 0.098], [1.655, 0.140], [1.664, 0.200]];
const IMPS = [[1.52, 0.118], [1.55, 0.120], [1.585, 0.132], [1.615, 0.155], [1.640, 0.180], [1.652, 0.200]];
/* Flammrohr der Umkehrbrennkammer als Wandmittellinie: Mantelring der HP-Turbine -> innere Wand -> Dom (hinten) -> äussere Wand -> Umlenkung -> Nabe der HP-Turbine */
const LINER = [[1.772, 0.172], [1.752, 0.180], [1.745, 0.198], [1.760, 0.212], [1.80, 0.216], [1.88, 0.217], [1.955, 0.219], [1.979, 0.235], [1.985, 0.266], [1.979, 0.297], [1.955, 0.313], [1.88, 0.315], [1.80, 0.314], [1.745, 0.300], [1.705, 0.262], [1.695, 0.215], [1.708, 0.168], [1.735, 0.138], [1.772, 0.128]];
/* Turbinen und Abgas */
const HUBT = [[1.772, 0.128], [1.80, 0.128], [1.86, 0.130], [1.92, 0.133], [1.965, 0.137], [2.02, 0.150], [2.07, 0.163], [2.10, 0.166], [2.18, 0.168], [2.28, 0.170], [2.36, 0.166], [2.45, 0.150], [2.55, 0.118], [2.62, 0.085]];
const TIPT = [[1.772, 0.172], [1.80, 0.172], [1.86, 0.176], [1.90, 0.181], [1.965, 0.190], [1.99, 0.196], [2.03, 0.225], [2.075, 0.255], [2.10, 0.262], [2.18, 0.274], [2.28, 0.286], [2.36, 0.292], [2.50, 0.298], [2.62, 0.300]];
const fInI = curveFn(INI), fHubC = curveFn(HUBC), fTipC = curveFn(TIPC), fHubT = curveFn(HUBT), fTipT = curveFn(TIPT);
const fImpH = curveFn(IMPH), fImpS = curveFn(IMPS);

/* ---------- Rotor mit Scheiben: rim = Aussenkontur [[s,r]...] (vorn -> hinten), discs = [{s, bore, web, wb}] ---------- */
function discRotorPts(rim, discs, t, neck) {
  const rimFn = curveFn(rim, true), s0 = rim[0][0], s1 = rim[rim.length - 1][0], rin = s => rimFn(s) - t;
  const out = rim.map(p => [p[0], p[1]]);
  const D = discs.slice().sort((a, b) => b.s - a.s);
  let cur = s1; out.push([s1, rin(s1)]);
  const walk = to => { const n = Math.max(1, Math.round((cur - to) / 0.02)); for (let i = 1; i <= n; i++) { const s = cur + (to - cur) * i / n; out.push([s, rin(s)]); } cur = to; };
  D.forEach(d => {
    const ww = d.web || 0.007, wb = d.wb || 0.024, wr = Math.max(ww * 2.4, 0.018), hb = d.hb || 0.026, nk = neck == null ? 0.014 : neck;
    const sa = Math.min(d.s + wr / 2, cur), sb = Math.max(d.s - wr / 2, s0);
    walk(sa);
    out.push([d.s + ww / 2, rin(d.s) - nk], [d.s + ww / 2, d.bore + hb], [d.s + wb / 2, d.bore + hb * 0.45], [d.s + wb / 2, d.bore],
      [d.s - wb / 2, d.bore], [d.s - wb / 2, d.bore + hb * 0.45], [d.s - ww / 2, d.bore + hb], [d.s - ww / 2, rin(d.s) - nk], [sb, rin(sb)]);
    cur = sb;
  });
  walk(s0);
  return out;
}
/* ---------- Wälzlager: Ringe + Kugeln/Rollen ---------- */
function bearing(c, rotG, s, rm, kind, size, mIn, mOut, mBall, statG) {
  const b = size || 0.011, w = kind === 'B' ? b * 2.0 : b * 2.6;
  rotG.add(new T.Mesh(revolve([[s - w / 2, rm - b * 1.75], [s + w / 2, rm - b * 1.75], [s + w / 2, rm - b * 0.75], [s - w / 2, rm - b * 0.75]], { seg: 48 }), mIn));
  (statG || c.stat).add(new T.Mesh(revolve([[s - w / 2, rm + b * 0.75], [s + w / 2, rm + b * 0.75], [s + w / 2, rm + b * 1.75], [s - w / 2, rm + b * 1.75]], { seg: 48 }), mOut));
  const n = Math.floor(TAU * rm / (b * 2.5));
  let g;
  if (kind === 'B') { g = new T.SphereGeometry(b * 0.82, 12, 8); g.translate(s, rm, 0); }
  else { g = new T.CylinderGeometry(b * 0.72, b * 0.72, w * 0.8, 10); g.rotateZ(PI / 2); g.translate(s, rm, 0); }
  ring(rotG, g, mBall, n);
}
/* Schraubenkranz an einem Flansch */
function bolts(c, s, r, n, o) {
  o = o || {};
  if (!c._bm) c._bm = c.ms(0xd7dde2, { metal: 0.9, rough: 0.3 });
  return ring(c.stat, cylAt(o.size || 0.0042, o.len || 0.028, s, r, 0, { seg: 6 }), c._bm, n, 0.25);
}
