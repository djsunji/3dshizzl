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

/* ---------- Strömungskanal (Achse s in m; Fan-Nabe vorn bei s = 0; Flansch-zu-Flansch 3,328 m) ---------- */
const HUBF = [[-0.50, 0], [-0.492, 0.022], [-0.46, 0.053], [-0.40, 0.095], [-0.30, 0.152], [-0.18, 0.209], [-0.06, 0.254], [0, 0.275],
  [0.10, 0.297], [0.20, 0.317], [0.31, 0.337], [0.36, 0.352], [0.47, 0.359], [0.58, 0.364], [0.70, 0.368],
  [0.78, 0.355], [0.85, 0.315], [0.92, 0.255], [0.99, 0.185], [1.045, 0.130], [1.085, 0.108],
  [1.16, 0.118], [1.26, 0.135], [1.38, 0.153], [1.50, 0.168], [1.62, 0.178], [1.72, 0.184], [1.78, 0.187]];
const TIPF = [[0.345, 0.443], [0.36, 0.440], [0.47, 0.436], [0.58, 0.432], [0.70, 0.428],
  [0.78, 0.418], [0.85, 0.382], [0.92, 0.330], [0.99, 0.275], [1.045, 0.248], [1.085, 0.240],
  [1.16, 0.235], [1.26, 0.228], [1.38, 0.220], [1.50, 0.213], [1.62, 0.208], [1.72, 0.205], [1.78, 0.204]];
const HUBT = [[2.08, 0.226], [2.16, 0.224], [2.24, 0.222], [2.29, 0.236], [2.37, 0.295], [2.44, 0.352], [2.50, 0.378], [2.62, 0.398], [2.76, 0.424], [2.90, 0.446], [3.03, 0.465], [3.12, 0.455], [3.20, 0.440]];
const TIPT = [[2.08, 0.254], [2.16, 0.260], [2.24, 0.266], [2.29, 0.280], [2.37, 0.335], [2.44, 0.394], [2.50, 0.422], [2.62, 0.456], [2.76, 0.497], [2.90, 0.538], [3.03, 0.575], [3.12, 0.566], [3.20, 0.555]];
const PLUG = [[3.20, 0.440], [3.30, 0.432], [3.44, 0.385], [3.62, 0.270], [3.80, 0.165], [3.95, 0.085], [4.04, 0.040], [4.08, 0.022]];
const NOZI = [[3.20, 0.555], [3.34, 0.520], [3.48, 0.462], [3.62, 0.400]];
const BYI = [[0.345, 0.443], [0.357, 0.457], [0.40, 0.478], [0.50, 0.510], [0.65, 0.548], [0.85, 0.590], [1.05, 0.625], [1.5, 0.675], [2.0, 0.705], [2.45, 0.700], [2.8, 0.668], [3.0, 0.648], [3.2, 0.598], [3.42, 0.500], [3.62, 0.420]];
const BYO = [[-0.853, 1.030], [-0.84, 0.990], [-0.80, 0.955], [-0.72, 0.940], [-0.60, 0.944], [-0.40, 0.962], [-0.13, 0.997], [0, 0.995], [0.3, 0.995], [0.75, 1.0], [1.05, 1.0], [1.5, 0.990], [2.0, 0.975], [2.45, 0.955]];
const NAO = [[-0.853, 1.030], [-0.845, 1.075], [-0.80, 1.125], [-0.65, 1.200], [-0.40, 1.262], [-0.13, 1.292], [0.3, 1.300], [0.9, 1.300], [1.4, 1.272], [1.9, 1.172], [2.2, 1.072], [2.45, 0.975]];
const fHubF = curveFn(HUBF), fTipF = curveFn(TIPF), fHubT = curveFn(HUBT), fTipT = curveFn(TIPT), fPlug = curveFn(PLUG), fNozI = curveFn(NOZI);
const fByI = curveFn(BYI), fByO = curveFn(BYO), fNaO = curveFn(NAO);
/* Kernstrom innen/aussen über die ganze Länge */
function fHub(s) { return s <= 1.78 ? fHubF(s) : s < 2.08 ? lerp(0.187, 0.226, sstep(1.78, 2.08, s)) : s <= 3.20 ? fHubT(s) : fPlug(s); }
function fTip(s) { return s < 0.345 ? 0.443 : s <= 1.78 ? fTipF(s) : s < 2.08 ? lerp(0.204, 0.254, sstep(1.78, 2.08, s)) : s <= 3.20 ? fTipT(s) : fNozI(Math.min(s, 3.62)); }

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
function bearing(c, rotG, s, rm, kind, size, mIn, mOut, mBall) {
  const b = size || 0.011, w = kind === 'B' ? b * 2.0 : b * 2.6;
  rotG.add(new T.Mesh(revolve([[s - w / 2, rm - b * 1.75], [s + w / 2, rm - b * 1.75], [s + w / 2, rm - b * 0.75], [s - w / 2, rm - b * 0.75]], { seg: 48 }), mIn));
  c.stat.add(new T.Mesh(revolve([[s - w / 2, rm + b * 0.75], [s + w / 2, rm + b * 0.75], [s + w / 2, rm + b * 1.75], [s - w / 2, rm + b * 1.75]], { seg: 48 }), mOut));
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
