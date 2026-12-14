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

/* ---------- Strömungskanal (Achse s in m; Fan-Nabe vorn bei s = 0; Spinnerspitze bei -0,419; Flansch A bei -0,28; hinterer Flansch bei 2,765: Flansch zu Flansch 3,045 m) ---------- */
const HUBF = [[-0.419, 0], [-0.413, 0.018], [-0.39, 0.046], [-0.34, 0.085], [-0.26, 0.135], [-0.17, 0.181], [-0.08, 0.219], [0, 0.245],
  [0.08, 0.268], [0.16, 0.292], [0.24, 0.316], [0.30, 0.333], [0.36, 0.345], [0.44, 0.351], [0.52, 0.353],
  [0.60, 0.355], [0.68, 0.358], [0.74, 0.359], [0.79, 0.352], [0.84, 0.328], [0.89, 0.288], [0.94, 0.240], [0.99, 0.190], [1.04, 0.145], [1.08, 0.120], [1.11, 0.112],
  [1.16, 0.117], [1.24, 0.131], [1.32, 0.146], [1.40, 0.158], [1.48, 0.168], [1.54, 0.174], [1.59, 0.178]];
const TIPF = [[0.33, 0.440], [0.345, 0.437], [0.40, 0.433], [0.46, 0.430], [0.52, 0.427],
  [0.58, 0.420], [0.66, 0.408], [0.74, 0.397], [0.79, 0.388], [0.84, 0.366], [0.89, 0.330], [0.94, 0.287], [0.99, 0.246], [1.04, 0.218], [1.08, 0.205], [1.11, 0.201],
  [1.16, 0.200], [1.24, 0.198], [1.32, 0.196], [1.40, 0.194], [1.48, 0.193], [1.54, 0.192], [1.59, 0.192]];
const HUBT = [[1.875, 0.214], [1.92, 0.214], [1.97, 0.213], [2.03, 0.212], [2.09, 0.216], [2.15, 0.223], [2.20, 0.230], [2.25, 0.236], [2.34, 0.244], [2.44, 0.251], [2.53, 0.256], [2.60, 0.256], [2.68, 0.252], [2.765, 0.245]];
const TIPT = [[1.875, 0.244], [1.92, 0.248], [1.97, 0.254], [2.03, 0.262], [2.09, 0.280], [2.15, 0.303], [2.20, 0.322], [2.25, 0.340], [2.34, 0.370], [2.44, 0.398], [2.53, 0.415], [2.60, 0.416], [2.68, 0.410], [2.765, 0.400]];
const PLUG = [[2.765, 0.245], [2.86, 0.238], [2.98, 0.205], [3.10, 0.158], [3.22, 0.105], [3.34, 0.058], [3.42, 0.030], [3.45, 0.018]];
const NOZI = [[2.765, 0.400], [2.88, 0.388], [3.0, 0.365], [3.12, 0.335]];
const BYI = [[0.33, 0.440], [0.342, 0.456], [0.38, 0.476], [0.46, 0.500], [0.58, 0.528], [0.74, 0.560], [0.95, 0.592], [1.2, 0.618], [1.5, 0.630], [1.8, 0.622], [2.08, 0.592], [2.35, 0.545], [2.6, 0.488], [2.765, 0.445], [2.95, 0.395], [3.12, 0.352]];
const BYO = [[-0.90, 0.985], [-0.888, 0.946], [-0.85, 0.910], [-0.78, 0.890], [-0.66, 0.891], [-0.50, 0.905], [-0.28, 0.929], [0, 0.929], [0.3, 0.929], [0.6, 0.931], [0.9, 0.940], [1.3, 0.955], [1.65, 0.945], [1.9, 0.905], [2.08, 0.862]];
const NAO = [[-0.90, 0.985], [-0.892, 1.03], [-0.85, 1.078], [-0.72, 1.128], [-0.50, 1.160], [-0.28, 1.173], [0.2, 1.178], [0.8, 1.176], [1.2, 1.152], [1.6, 1.07], [1.9, 0.955], [2.08, 0.876]];
const fHubF = curveFn(HUBF), fTipF = curveFn(TIPF), fHubT = curveFn(HUBT), fTipT = curveFn(TIPT), fPlug = curveFn(PLUG), fNozI = curveFn(NOZI);
const fByI = curveFn(BYI), fByO = curveFn(BYO), fNaO = curveFn(NAO);
/* Kernstrom innen/aussen über die ganze Länge */
function fHub(s) { return s <= 1.59 ? fHubF(s) : s < 1.875 ? lerp(0.178, 0.214, sstep(1.59, 1.875, s)) : s <= 2.765 ? fHubT(s) : fPlug(s); }
function fTip(s) { return s < 0.33 ? 0.44 : s <= 1.59 ? fTipF(s) : s < 1.875 ? lerp(0.192, 0.244, sstep(1.59, 1.875, s)) : s <= 2.765 ? fTipT(s) : fNozI(Math.min(s, 3.12)); }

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
/* ---------- Wälzlager: Ringe + Kugeln ('B'), Rollen ('R') oder Kegelrollen ('T', dir = Neigung) ---------- */
function bearing(c, rotG, s, rm, kind, size, mIn, mOut, mBall, dir) {
  const b = size || 0.011, w = kind === 'B' ? b * 2.0 : b * 2.6, t = kind === 'T' ? 0.26 * (dir || 1) : 0, d = Math.tan(t) * w / 2, e = Math.abs(d);
  rotG.add(new T.Mesh(revolve([[s - w / 2, rm - b * 1.75 - e], [s + w / 2, rm - b * 1.75 - e], [s + w / 2, rm - b * 0.75 + d], [s - w / 2, rm - b * 0.75 - d]], { seg: 48 }), mIn));
  c.stat.add(new T.Mesh(revolve([[s - w / 2, rm + b * 0.75 - d], [s + w / 2, rm + b * 0.75 + d], [s + w / 2, rm + b * 1.75 + e], [s - w / 2, rm + b * 1.75 + e]], { seg: 48 }), mOut));
  const n = Math.floor(TAU * rm / (b * 2.5));
  let g;
  if (kind === 'B') { g = new T.SphereGeometry(b * 0.82, 12, 8); g.translate(s, rm, 0); }
  else { g = new T.CylinderGeometry(b * 0.72, b * 0.72, w * 0.8, 10); g.rotateZ(PI / 2 + t); g.translate(s, rm, 0); }
  ring(rotG, g, mBall, n);
}
/* Schraubenkranz an einem Flansch */
function bolts(c, s, r, n, o) {
  o = o || {};
  if (!c._bm) c._bm = c.ms(0xd7dde2, { metal: 0.9, rough: 0.3 });
  return ring(c.stat, cylAt(o.size || 0.0042, o.len || 0.028, s, r, 0, { seg: 6 }), c._bm, n, 0.25);
}
