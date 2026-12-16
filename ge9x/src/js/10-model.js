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

/* ---------- Strömungskanal (Achse s in m; Fan-Nabe vorn bei s = 0; Spinnerspitze bis hinterer Flansch 5,69 m) ----------
   Eckwerte aus öffentlichen Angaben: Fan 3,40 m, Länge 5,69 m, Gondel 4,67 m (184 in) an der breitesten Stelle, Abgassystem 2,2 m lang. Alle inneren Konturen sind angenähert. */
const X = {
  spin: -0.60, fanS: 0.27, split: 0.60, boo1: 1.10, hpc0: 1.72, hpc1: 2.90, hpt0: 3.38, hpt1: 3.64, lpt0: 4.02, lpt1: 4.82, trf1: 5.09, noz: 6.05, plug: 7.29,
  lip: -1.42, fcA: -0.22, fcB: 1.20, ogv1: 1.75, fnz: 4.10, RFAN: 1.702
};
const HUBF = [[-0.60, 0], [-0.592, 0.03], [-0.56, 0.082], [-0.49, 0.155], [-0.38, 0.238], [-0.24, 0.315], [-0.10, 0.374], [0, 0.41],
  [0.14, 0.458], [0.28, 0.502], [0.42, 0.545], [0.52, 0.576], [0.60, 0.60], [0.66, 0.616], [0.78, 0.638], [0.92, 0.650], [1.02, 0.654], [1.10, 0.654],
  [1.20, 0.636], [1.30, 0.585], [1.40, 0.498], [1.50, 0.39], [1.58, 0.30], [1.65, 0.236], [1.70, 0.21], [1.745, 0.204],
  [1.86, 0.218], [2.0, 0.242], [2.2, 0.27], [2.4, 0.292], [2.6, 0.308], [2.75, 0.316], [2.90, 0.32]];
const TIPF = [[0.60, 0.808], [0.63, 0.806], [0.78, 0.796], [0.92, 0.788], [1.02, 0.781], [1.10, 0.775],
  [1.20, 0.756], [1.30, 0.712], [1.40, 0.636], [1.50, 0.548], [1.58, 0.495], [1.65, 0.468], [1.70, 0.459], [1.745, 0.455],
  [1.86, 0.447], [2.0, 0.434], [2.2, 0.413], [2.4, 0.391], [2.6, 0.369], [2.75, 0.355], [2.90, 0.345]];
const HUBT = [[3.38, 0.396], [3.46, 0.394], [3.54, 0.392], [3.60, 0.398], [3.64, 0.405], [3.70, 0.432], [3.80, 0.515], [3.90, 0.60], [3.97, 0.645], [4.02, 0.665],
  [4.15, 0.69], [4.30, 0.715], [4.45, 0.737], [4.60, 0.755], [4.72, 0.766], [4.82, 0.772], [4.95, 0.765], [5.09, 0.75]];
const TIPT = [[3.38, 0.434], [3.46, 0.438], [3.54, 0.447], [3.60, 0.468], [3.64, 0.49], [3.70, 0.522], [3.80, 0.615], [3.90, 0.71], [3.97, 0.76], [4.02, 0.785],
  [4.15, 0.83], [4.30, 0.875], [4.45, 0.92], [4.60, 0.955], [4.72, 0.978], [4.82, 0.99], [4.95, 0.985], [5.09, 0.97]];
const PLUG = [[5.09, 0.75], [5.30, 0.742], [5.60, 0.685], [5.95, 0.545], [6.35, 0.36], [6.75, 0.20], [7.05, 0.10], [7.22, 0.058], [7.29, 0.045]];
const NOZI = [[5.09, 0.97], [5.35, 0.935], [5.65, 0.85], [5.90, 0.765], [6.05, 0.725]];
const BYI = [[0.60, 0.808], [0.616, 0.83], [0.68, 0.866], [0.85, 0.928], [1.10, 1.0], [1.40, 1.07], [1.80, 1.13], [2.4, 1.172], [3.0, 1.186], [3.6, 1.182], [4.1, 1.165], [4.6, 1.14], [5.0, 1.09], [5.4, 0.965], [5.75, 0.845], [6.05, 0.75]];
const BYO = [[-1.42, 1.775], [-1.4185, 1.755], [-1.413, 1.735], [-1.40, 1.712], [-1.37, 1.68], [-1.33, 1.657], [-1.20, 1.627], [-1.0, 1.633], [-0.65, 1.666], [-0.22, 1.708], [0, 1.708], [0.5, 1.708], [1.2, 1.716], [1.75, 1.726], [2.5, 1.735], [3.2, 1.725], [3.7, 1.70], [4.10, 1.66]];
const NAO = [[-1.42, 1.775], [-1.4185, 1.803], [-1.414, 1.832], [-1.405, 1.865], [-1.37, 1.931], [-1.33, 1.97], [-1.08, 2.124], [-0.65, 2.248], [-0.22, 2.313], [0.5, 2.333], [1.3, 2.333], [1.8, 2.300], [2.3, 2.225], [2.8, 2.113], [3.1, 2.032], [3.6, 1.874], [3.85, 1.785], [4.10, 1.69]];
const fHubF = curveFn(HUBF), fTipF = curveFn(TIPF), fHubT = curveFn(HUBT), fTipT = curveFn(TIPT), fPlug = curveFn(PLUG), fNozI = curveFn(NOZI);
const fByI = curveFn(BYI), fByO = curveFn(BYO, false, 640), fNaO = curveFn(NAO, false, 640);
/* Kernstrom innen/aussen über die ganze Länge */
function fHub(s) { return s <= X.hpc1 ? fHubF(s) : s < X.hpt0 ? lerp(0.32, 0.396, sstep(X.hpc1, X.hpt0, s)) : s <= X.trf1 ? fHubT(s) : fPlug(s); }
function fTip(s) { return s < X.split ? 0.808 : s <= X.hpc1 ? fTipF(s) : s < X.hpt0 ? lerp(0.345, 0.434, sstep(X.hpc1, X.hpt0, s)) : s <= X.trf1 ? fTipT(s) : fNozI(Math.min(s, X.noz)); }

/* ---------- Rotor mit Scheiben: rim = Aussenkontur [[s,r]...] (vorn -> hinten), discs = [{s, bore, web, wb}] ---------- */
function discRotorPts(rim, discs, t, neck) {
  const rimFn = curveFn(rim, true), s0 = rim[0][0], s1 = rim[rim.length - 1][0], rin = s => rimFn(s) - t;
  const out = rim.map(p => [p[0], p[1]]);
  const D = discs.slice().sort((a, b) => b.s - a.s);
  let cur = s1; out.push([s1, rin(s1)]);
  const walk = to => { const n = Math.max(1, Math.round((cur - to) / 0.032)); for (let i = 1; i <= n; i++) { const s = cur + (to - cur) * i / n; out.push([s, rin(s)]); } cur = to; };
  D.forEach(d => {
    const ww = d.web || 0.011, wb = d.wb || 0.04, wr = Math.max(ww * 2.4, 0.03), hb = d.hb || 0.042, nk = neck == null ? 0.022 : neck;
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
  const b = size || 0.018, w = kind === 'B' ? b * 2.0 : b * 2.6;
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
  return ring(c.stat, cylAt(o.size || 0.006, o.len || 0.04, s, r, 0, { seg: 6 }), c._bm, n, 0.25);
}
