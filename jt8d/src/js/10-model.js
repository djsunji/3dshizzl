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

/* ---------- Bauteil-Register ---------- */
const comps = [], byId = {};
function comp(d) {
  const c = Object.assign({ vis: true, ghost: false, mats: [], spool: 0, ex: [0, 0, 0], lift: 30, label: true, facts: [], parts: [] }, d);
  c.g = new T.Group(); c.stat = new T.Group(); c.rot = new T.Group(); c.g.add(c.stat, c.rot); root.add(c.g);
  c.ms = (col, o) => { const m = makeMat(col, Object.assign({ clip: true }, o)); c.mats.push(m); return m; };              // stehend, wird geschnitten
  c.mr = (col, o) => { const m = makeMat(col, Object.assign({ rotor: true }, o)); c.mats.push(m); return m; };             // drehend
  c.mp = (col, o) => { const m = makeMat(col, Object.assign({ clip: true, solid: false, metal: .55, rough: .45 }, o)); c.mats.push(m); return m; }; // Rohre
  c.spin = sp => { const g = new T.Group(); c.g.add(g); SPIN.push({ g, spool: sp }); return g; };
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

/* ---------- Strömungskanal (Achse s in m; s = 0 am vorderen Flansch des Eintrittsgehäuses; bis zur Spitze des Abgaskonus 3,138 m) ----------
   Radien aus der NASA-Schnittzeichnung des Serien-JT8D-9 abgenommen, Schubrohr und Gondel der Boeing 737-200 angenähert */
const DOME = [[-0.36, 0], [-0.357, 0.016], [-0.34, 0.040], [-0.30, 0.072], [-0.22, 0.111], [-0.12, 0.139], [-0.04, 0.151], [0, 0.154]];
const HUBF = DOME.concat([[0.06, 0.166], [0.13, 0.180], [0.167, 0.186], [0.21, 0.196], [0.254, 0.205], [0.31, 0.216], [0.359, 0.226], [0.425, 0.236], [0.459, 0.242],
  [0.50, 0.246], [0.58, 0.246], [0.66, 0.246], [0.76, 0.246], [0.83, 0.248], [0.908, 0.250], [1.0, 0.251], [1.1, 0.252], [1.2, 0.2535], [1.325, 0.255]]);
const FANO = [[0, 0.524], [0.07, 0.524], [0.135, 0.522], [0.17, 0.518], [0.21, 0.515], [0.25, 0.512], [0.30, 0.506], [0.36, 0.499], [0.41, 0.497], [0.459, 0.498]];
const TIPF = [[0.459, 0.360], [0.50, 0.356], [0.56, 0.348], [0.62, 0.3395], [0.68, 0.331], [0.74, 0.322], [0.783, 0.316], [0.83, 0.314], [0.867, 0.313],
  [0.908, 0.313], [0.98, 0.3075], [1.05, 0.302], [1.12, 0.2965], [1.19, 0.291], [1.26, 0.2855], [1.325, 0.280]];
const BYO = [[0.459, 0.498], [0.52, 0.492], [0.60, 0.482], [0.70, 0.472], [0.78, 0.466], [0.90, 0.466], [1.05, 0.466], [1.20, 0.466], [1.34, 0.466], [1.40, 0.472], [1.456, 0.482],
  [1.52, 0.496], [1.57, 0.506], [1.65, 0.510], [1.9, 0.510], [2.2, 0.510], [2.5, 0.510], [2.822, 0.510]];
const BYI = [[0.459, 0.366], [0.48, 0.3695], [0.52, 0.373], [0.60, 0.376], [0.70, 0.369], [0.78, 0.360], [0.865, 0.353], [0.95, 0.354], [1.1, 0.360], [1.25, 0.367], [1.4, 0.375],
  [1.54, 0.383], [1.58, 0.393], [1.62, 0.399], [1.8, 0.399], [2.0, 0.399], [2.196, 0.399], [2.29, 0.409], [2.4, 0.413], [2.515, 0.416], [2.65, 0.415], [2.76, 0.413], [2.822, 0.409]];
const HUBT = [[2.196, 0.246], [2.234, 0.2445], [2.276, 0.242], [2.31, 0.237], [2.355, 0.229], [2.40, 0.221], [2.442, 0.212], [2.49, 0.202], [2.531, 0.193], [2.548, 0.190],
  [2.62, 0.178], [2.70, 0.161], [2.76, 0.146], [2.822, 0.130]];
const TIPT = [[2.196, 0.321], [2.234, 0.324], [2.276, 0.328], [2.31, 0.334], [2.355, 0.344], [2.40, 0.354], [2.442, 0.3625], [2.49, 0.372], [2.531, 0.380], [2.548, 0.382],
  [2.62, 0.382], [2.70, 0.381], [2.76, 0.380], [2.822, 0.378]];
const PLUG = [[2.822, 0.130], [2.88, 0.122], [2.946, 0.110], [3.0, 0.094], [3.058, 0.066], [3.10, 0.040], [3.128, 0.016], [3.138, 0]];
const TPI = [[2.822, 0.510], [3.0, 0.506], [3.3, 0.494], [3.6, 0.478], [3.9, 0.460], [4.2, 0.441], [4.5, 0.420], [4.75, 0.402], [4.9, 0.391], [5.0, 0.385]];
const INL = [[-1.02, 0.545], [-1.0, 0.520], [-0.96, 0.505], [-0.88, 0.499], [-0.75, 0.500], [-0.5, 0.508], [-0.25, 0.517], [0, 0.524]];
const S_SPLIT = 0.459, S_AFT = 2.822, S_NOZ = 5.0, S_LIP = -1.02;
const fHubF = curveFn(HUBF), fFanO = curveFn(FANO), fTipF = curveFn(TIPF), fHubT = curveFn(HUBT), fTipT = curveFn(TIPT), fPlug = curveFn(PLUG);
const fByI = curveFn(BYI), fByO = curveFn(BYO), fTpI = curveFn(TPI), fInl = curveFn(INL);
/* Aussenwand des Fan-Stroms über die ganze Länge: Einlauf, Fan-Gehäuse, Nebenstromkanal, Schubrohr */
function fOut(s) { return s < 0 ? fInl(s) : s < S_SPLIT ? fFanO(s) : s <= S_AFT ? fByO(s) : fTpI(Math.min(s, S_NOZ)); }
/* Kernstrom innen/aussen: zwischen Diffusor und Turbine führen ihn die neun Brennkammern */
function fHub(s) { return s <= 1.325 ? fHubF(s) : s < 1.60 ? lerp(0.255, 0.198, sstep(1.325, 1.60, s)) : s < 2.05 ? 0.198 : s < 2.196 ? lerp(0.198, 0.246, sstep(2.05, 2.196, s)) : s <= S_AFT ? fHubT(s) : s < 3.138 ? fPlug(s) : 0; }
function fTip(s) { return s < S_SPLIT ? fFanO(s) : s <= 1.325 ? fTipF(s) : s < 1.60 ? lerp(0.280, 0.358, sstep(1.325, 1.60, s)) : s < 2.05 ? 0.358 : s < 2.196 ? lerp(0.358, 0.321, sstep(2.05, 2.196, s)) : fTipT(Math.min(s, S_AFT)); }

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
/* ---------- Wälzlager: Ringe + Kugeln/Rollen. outG: Gruppe des Aussenrings (Standard: steht) ---------- */
function bearing(c, rotG, s, rm, kind, size, mIn, mOut, mBall, outG) {
  const b = size || 0.011, w = kind === 'B' ? b * 2.0 : b * 2.6;
  rotG.add(new T.Mesh(revolve([[s - w / 2, rm - b * 1.75], [s + w / 2, rm - b * 1.75], [s + w / 2, rm - b * 0.75], [s - w / 2, rm - b * 0.75]], { seg: 48 }), mIn));
  (outG || c.stat).add(new T.Mesh(revolve([[s - w / 2, rm + b * 0.75], [s + w / 2, rm + b * 0.75], [s + w / 2, rm + b * 1.75], [s - w / 2, rm + b * 1.75]], { seg: 48 }), mOut));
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
