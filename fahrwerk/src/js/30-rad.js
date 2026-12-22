// Hauptrad des A321neo im echten Mass (1270 x 455 R22), mit Bremse. Achse z, aussen +z, Mitte im Ursprung. Der Schnitt nimmt das Viertel vorn oben weg.
// makeWheel({ cut, brake, peel }): Reifen aus Lagen, Felge aus zwei Hälften, Schmelzsicherungen, Bremspaket mit 4 Rotoren und 14 Kolben.
const WR = { R: 6.35, rb: 3.1, half: 2.27 };
/* Verformung am Boden: Punkte des Reifens rücken so ein, dass die Lauffläche flach aufliegt und die Flanke sich ausbaucht */
function tyreU(R0, rb) { return { uC: { value: V(0, 0, 0) }, uAx: { value: V(0, 0, 1) }, uDef: { value: 0 }, uR0: { value: R0 || WR.R }, uRb: { value: rb || WR.rb }, uBias: { value: 0 }, uHot: { value: 0 } }; }
const TDEF = `uniform vec3 uC, uAx; uniform float uDef, uR0, uRb;
vec3 tyDef(vec3 p) { vec3 d = p - uC; float a = dot(d, uAx); vec3 q = d - uAx * a; float r = length(q); if (r > uRb && q.y < 0.0) { float c = -q.y / r, H = uR0 - uDef, rm = min(uR0, H / max(c, 0.05)), s = (r - uRb) / (uR0 - uRb), k = 1.0 - rm / uR0; q *= (uRb + s * (rm - uRb)) / r; a *= 1.0 + 3.6 * k * s * (1.0 - s) * (1.0 + 0.4 * s); } return uC + q + uAx * a; }
`;
function patchTyre(mat, U, cord) {
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + TDEF + 'varying vec3 vOb;').replace('#include <project_vertex>', 'vOb = position; vec4 wpT = modelMatrix * vec4(transformed, 1.0); wpT.xyz = tyDef(wpT.xyz); vec4 mvPosition = viewMatrix * wpT; gl_Position = projectionMatrix * mvPosition;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOb; uniform float uBias;');
    // Cordfäden: im Drehkörper liegt die Radachse auf y
    if (cord) sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { float th = atan(vOb.z, vOb.x), r = length(vOb.xz), w; ${cord === 'belt' ? 'float q = vOb.y * 9.0 + th * 5.0; w = abs(fract(q) - 0.5) * 2.0;' : 'float s = (abs(vOb.y) + (5.6 - r)) * 0.95, sg = vOb.y < 0.0 ? -1.0 : 1.0; float a = th * 36.0, b1 = th * 26.0 + sg * s * 4.0; w = mix(abs(fract(a) - 0.5) * 2.0, max(abs(fract(b1) - 0.5) * 2.0, abs(fract(th * 26.0 - sg * s * 4.0) - 0.5) * 2.0 * 0.96), uBias);'}
      diffuseColor.rgb *= 0.5 + 0.7 * smoothstep(0.15, 0.75, w); }`);
  };
  mat.customProgramCacheKey = () => 'ty' + (cord || ''); return mat;
}
/* Profil: Kurven von der Mitte bis zum Wulst, gespiegelt zu einem geschlossenen Ring */
function curveOf(P) { const c = new T.CatmullRomCurve3(P.map(p => V(p[0], p[1], 0)), false, 'centripetal'); return c.getSpacedPoints(26).map(p => [p.x, p.y]); }
const T_IN = curveOf([[0, 5.5], [0.8, 5.46], [1.5, 5.22], [1.9, 4.75], [1.97, 4.0], [1.74, 3.3], [1.36, 2.82]]), T_OUT = curveOf([[0, 6.35], [0.8, 6.335], [1.5, 6.2], [1.98, 5.75], [2.2, 5.05], [2.27, 4.2], [2.1, 3.3], [1.96, 2.82]]);
function offC(C, d) { return C.map((p, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(C.length - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y), k = i === 0 ? [0, 1] : [-y / l, x / l]; return [p[0] + k[0] * d, p[1] + k[1] * d]; }); }
const ringOf = (A, B) => [...A.slice().reverse().map(p => [p[1], -p[0]]), ...A.slice(1).map(p => [p[1], p[0]]), ...B.slice().reverse().map(p => [p[1], p[0]]), ...B.slice(1).map(p => [p[1], -p[0]])];   // [r, z]
function grooved(C) { const G = [0.42, 1.15], w = 0.085, dep = 0.27, out = []; const yAt = x => { for (let i = 1; i < C.length; i++) if (C[i][0] >= x) return lerp(C[i - 1][1], C[i][1], (x - C[i - 1][0]) / (C[i][0] - C[i - 1][0])); return 0; }; let gi = 0; for (const p of C) { while (gi < G.length && p[0] > G[gi] - w) { const x = G[gi], y = yAt(x); out.push([x - w, y], [x - w * 0.6, y - dep], [x + w * 0.6, y - dep], [x + w, y]); gi++; } if (!G.some(x => Math.abs(p[0] - x) <= w * 1.05)) out.push(p); } return out; }
const T_CA = offC(T_IN, -0.05).map((p, i) => i ? p : [0, 5.55]);
const LAY = (function () {
  const mk = off => T_IN.map((p, i) => { const q = offC(T_IN, 1)[i], s = Math.sign(Math.hypot(q[0], q[1]) - Math.hypot(p[0], p[1])) || 1; return [p[0] + (q[0] - p[0]) * s * off, p[1] + (q[1] - p[1]) * s * off]; });
  const a = mk(0.05), b = mk(0.24), belt = b.slice(0, b.findIndex(p => p[0] > 1.72)), beltO = mk(0.46).slice(0, belt.length), bb = mk(0.42), rb = [...beltO, b[belt.length - 1], ...b.slice(belt.length)];
  return { liner: ringOf(T_IN, a), carc: ringOf(a, b), belt: ringOf(belt, beltO), rub: ringOf(rb, grooved(T_OUT)), carcB: ringOf(a, bb), rubB: ringOf(bb.map((p, i) => i > 22 ? b[i] : p), grooved(T_OUT)) };
})();
const TCOL = { rub: '#5a616c', belt: '#e0a81e', carc: '#23988f', liner: '#eadfc6', bead: '#f3f5f8' };
const mCarc = mStd('#2aa79d', { roughness: 0.75, metalness: 0 }), mBelt = mStd('#e6b02a', { roughness: 0.6, metalness: 0.1 }), mLin = mStd('#e9dfc8', { roughness: 0.8, metalness: 0 });
const RIMC = { I: [[2.55, 0.45], [2.55, -1.1], [2.79, -1.3], [2.79, -1.98], [3.12, -2.06], [3.12, -2.28], [2.85, -2.28], [2.55, -2.05], [2.44, -1.3], [2.4, 0.15], [2.4, 0.45]], O: [[2.55, 0.45], [2.55, 1.1], [2.79, 1.3], [2.79, 1.98], [3.12, 2.06], [3.12, 2.28], [2.85, 2.28], [2.55, 2.05], [2.42, 1.3], [2.38, 0.75], [2.38, 0.45]] };
const lampAt = (r, a, z) => [r * Math.cos(a), r * Math.sin(a), z];
const FUSE_A = [90, 210, 330].map(a => a * DEG);
let markTex = null;
function sideText() {                                                       // Schrift auf der Flanke
  if (markTex) return markTex; const c = canvasTex(2048, 2048), g = c.g; g.clearRect(0, 0, 2048, 2048); g.translate(1024, 1024); g.fillStyle = '#dfe3e8'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const arc = (s, r, a0, px, w) => { g.font = `${w || 700} ${px}px ${FONT}`; const W = [...s].map(x => g.measureText(x).width + px * 0.08), tot = W.reduce((a, b) => a + b, 0); let a = a0 - tot / 2 / r; [...s].forEach((x, i) => { a += W[i] / 2 / r; g.save(); g.rotate(a); g.fillText(x, 0, -r); g.restore(); a += W[i] / 2 / r; }); };
  const k = 1024 / 6.4; arc('1270x455R22', 5.05 * k, 0, 118, 800); arc('225 MPH', 5.05 * k, Math.PI * 0.5, 104); arc('32 PR', 5.05 * k, Math.PI * 1.5, 104); arc('TUBELESS', 5.05 * k, Math.PI, 104); arc('LOAD RATING  ·  SERIAL No.  ·  BALANCE MARK', 4.2 * k, Math.PI * 1.0, 50, 600); arc('AIRCRAFT RADIAL', 4.2 * k, 0, 56, 600);
  g.fillStyle = '#ff4d5a'; g.beginPath(); g.arc(4.2 * k * Math.cos(-2.2), 4.2 * k * Math.sin(-2.2), 26, 0, TAU); g.fill(); return markTex = c.t;
}
function makeWheel(o) {
  o = o || {}; const g = new T.Group(), spin = group(g), fix = group(g), U = tyreU(), W = { g, spin, fix, U, caps: {}, plugs: [], tyre: group(spin), rim: group(spin) }, CS = o.cut, ty = (m, c) => patchTyre(m.clone(), U, c), dcap = c => { return new T.MeshBasicMaterial({ color: lin(c), polygonOffset: true, polygonOffsetFactor: -0.4, polygonOffsetUnits: -40 }); };
  const sl = (ob, col, tyreCap) => { if (CS) { const m = dcap(col); slice(CS, ob, m, tyreCap ? x => patchTyre(x, U) : null); return m; } return null; };
  /* Reifen */
  const mR = ty(MATS.tyre), mB = ty(mBelt, 'belt'), mC = ty(mCarc, 'carc'), mL = ty(mLin); W.mR = mR;
  if (CS) {
    const part = (prof, mat, col, name) => { const r = zsolid(W.tyre, prof, mat, { seg: 128, crease: 26 }); r.children.forEach(m => { m.frustumCulled = false; }); W.caps[name] = sl(r, col, true); return r; };
    const set = (A) => { const G = group(); W.tyre.add(G); for (const a of A) { const r = part(...a); G.add(r); } return G; };
    W.full = set([[LAY.rub, mR, TCOL.rub, 'rub'], [LAY.belt, mB, TCOL.belt, 'belt'], [LAY.carc, mC, TCOL.carc, 'carc'], [LAY.liner, mL, TCOL.liner, 'liner']]);
    W.bias = set([[LAY.rubB, mR, TCOL.rub, 'rubB'], [LAY.carcB, mC, TCOL.carc, 'carcB'], [LAY.liner, mL, TCOL.liner, 'linB']]); W.bias.visible = false;
    // abgeschält: hinter dem Schnitt enden Gummi, Gürtel und Karkasse nacheinander
    W.peel = set([]); W.peelB = set([]); const pe = (G, prof, mat, col, off) => G.add(peelRing(prof, mat, off, col, U)); pe(W.peel, LAY.rub, mR, TCOL.rub, 62); pe(W.peel, LAY.belt, mB, TCOL.belt, 34); pe(W.peel, LAY.carc, mC, TCOL.carc, 8); pe(W.peel, LAY.liner, mL, TCOL.liner, 0); pe(W.peelB, LAY.rubB, mR, TCOL.rub, 48); pe(W.peelB, LAY.carcB, mC, TCOL.carc, 8); pe(W.peelB, LAY.liner, mL, TCOL.liner, 0); W.peel.visible = W.peelB.visible = false;
  } else { const r = zsolid(W.tyre, LAY.rub, mR, { seg: 96, crease: 26 }); r.children.forEach(m => { m.frustumCulled = false; }); }
  W.beads = group(fix);                                                       // Drahtkerne als Scheiben in den beiden Schnittebenen
  for (const s of [-1, 1]) { const b = new T.Mesh(new T.TorusGeometry(3.04, 0.2, 14, 90), ty(MATS.chrome)); b.position.z = s * 1.68; W.tyre.add(b); if (CS) { b.material = clipM(CS, b.material); for (const q of [[0.02, 3.04, 0, Math.PI / 2], [3.04, 0.02, -Math.PI / 2, 0]]) { const d = new T.Mesh(new T.CircleGeometry(0.19, 28), new T.MeshBasicMaterial({ color: lin(TCOL.bead) })); d.position.set(q[0], q[1], s * 1.68); d.rotation.set(q[2], q[3], 0); W.beads.add(d); } } }
  const mk = new T.Mesh(new T.RingGeometry(3.5, 5.6, 128, 8), new T.MeshBasicMaterial({ map: sideText(), transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
  { const p = mk.geometry.attributes.position, uv = mk.geometry.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), r = Math.hypot(x, y); let z = 0; for (let k = 1; k < T_OUT.length; k++) if (T_OUT[k][1] <= r) { const a = T_OUT[k - 1], b = T_OUT[k]; z = lerp(a[0], b[0], (r - a[1]) / (b[1] - a[1])); break; } p.setZ(i, z + 0.025); uv.setXY(i, 0.5 + x / 12.8, 0.5 + y / 12.8); } patchTyre(mk.material, U); if (CS) { mk.material.clippingPlanes = CS.planes; mk.material.clipIntersection = true; CS.mats.set(mk.material, mk.material); } mk.frustumCulled = false; W.tyre.add(mk); W.text = mk; }
  /* Rutschmarken (Creep): je ein Strich auf Reifen und Felge */
  W.creepT = group(spin); rbox(W.creepT, 0.2, 0.62, 0.05, MATS.red, [0, 3.58, 2.2], [-0.2, 0, 0], 0.02, 0.01); W.creepR = group(W.rim); rbox(W.creepR, 0.2, 0.3, 0.05, MATS.red, [0, 2.97, 2.31], null, 0.02, 0.01); W.creepT.rotation.z = W.creepR.rotation.z = -0.95; W.creepT.visible = W.creepR.visible = false;
  /* Felge: zwei Hälften */
  const holes = [...Array(9)].map((_, i) => [1.68, (i + 0.5) / 9 * TAU, 0.27, 1.0]), rg = { seg: 96, crease: 20 }, hub = { seg: 48 };
  const RI = group(W.rim), RO = group(W.rim); W.RI = RI; W.RO = RO;
  zsolid(RI, RIMC.I, MATS.rimB, rg); zsolid(RI, [[0.72, -0.25], [0.95, -0.25], [0.95, 0.449], [0.72, 0.449]], MATS.rimB, hub); add(RI, new T.Mesh(plateGeo(0.952, 2.398, holes, 0.3), MATS.rimB), [0, 0, 0.15]);
  zsolid(RO, RIMC.O, MATS.rim, rg); zsolid(RO, [[0.72, 0.45], [0.95, 0.45], [0.95, 1.5], [0.72, 1.5]], MATS.rim, hub); add(RO, new T.Mesh(plateGeo(0.952, 2.378, holes, 0.3), MATS.rim), [0, 0, 0.45]);
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU; rbox(RI, 0.15, 0.17, 2.0, MATS.shaft, [2.29 * Math.cos(a), 2.29 * Math.sin(a), -0.95], [0, 0, a], 0.02, 0.01); }
  RI.traverse(shadow); RO.traverse(shadow); W.caps.rimI = sl(RI, '#e27f22'); W.caps.rimO = sl(RO, '#f5bd63');
  const bt = [...Array(12)].map((_, i) => lampAt(2.16, i / 12 * TAU + 0.13, 0.86)); bolts(RO, bt, [0, 0, 1], 0.1, 0.22, MATS.bolt); bolts(RI, bt.map(p => [p[0], p[1], 0.08]), [0, 0, 1], 0.1, 0.14, MATS.bolt);
  const ring = new T.Mesh(new T.TorusGeometry(2.5, 0.055, 12, 90), MATS.seal); ring.position.z = 0.45; W.rim.add(ring); if (CS) sl(ring, '#ff3d8f'); W.oring = ring;
  /* Schmelzsicherungen: Messing mit farbigem Kern, in der inneren Hälfte über der Bremse */
  for (const a of FUSE_A) { const p = group(W.rim); p.rotation.z = a - Math.PI / 2; const bod = solid(p, [[0.075, 2.36], [0.17, 2.36], [0.17, 2.44], [0.13, 2.44], [0.13, 2.6], [0.075, 2.6]], MATS.brass, { seg: 20 }), core = solid(p, [[0, 2.36], [0.075, 2.36], [0.075, 2.6], [0, 2.6]], MATS.pin, { seg: 16 }); bod.position.z = core.position.z = -0.35; if (CS) { sl(bod, '#c99a3c'); core.userData.m = sl(core, '#ff2f6d'); } W.plugs.push({ g: p, core, a }); }
  { const v = group(W.rim); v.rotation.z = 40 * DEG; rod(v, [0, 2.3, 0.95], [0, 2.25, 1.5], 0.07, MATS.brass, 12); rod(v, [0, 2.25, 1.5], [0, 2.25, 1.62], 0.1, MATS.hose, 12); W.valve = v; const r = group(W.rim); r.rotation.z = -140 * DEG; rod(r, [0, 2.3, 0.95], [0, 2.25, 1.35], 0.12, MATS.green, 8); W.relief = r; if (CS) { slice(CS, v, '#c99a3c'); slice(CS, r, '#1f9d57'); } }
  /* Achse, Lager, Drehzahlgeber */
  const ax = group(fix); W.axle = ax; zsolid(ax, [[0.3, o.axIn || -4.4], [0.52, o.axIn || -4.4], [0.52, 1.34], [0.44, 1.34], [0.44, 1.62], [0.3, 1.62]], MATS.shaft, { seg: 40 }); zsolid(ax, [[0.44, 1.35], [0.66, 1.35], [0.66, 1.55], [0.44, 1.55]], MATS.hyd, { seg: 6, crease: 10 }); if (CS) sl(ax, '#93a3b8');
  W.sens = group(fix); zsolid(W.sens, [[0, 0.9], [0.24, 0.9], [0.24, 1.6], [0.1, 1.6], [0.1, 1.78], [0, 1.78]], M.mag, { seg: 28 }); if (CS) sl(W.sens, '#d6246e');
  const cap = zsolid(W.rim, [[0, 1.8], [0.5, 1.8], [0.84, 1.68], [0.9, 1.5], [0.8, 1.5], [0.76, 1.62], [0.46, 1.72], [0, 1.72]], MATS.rim, { seg: 40 }); if (CS) sl(cap, '#f5bd63'); W.hubcap = cap;
  for (const z of [-0.08, 1.14]) { const ro = [...Array(18)].map((_, i) => lampAt(0.62, i / 18 * TAU, z)); const im = bolts(W.rim, ro, [0, 0, 1], 0.09, 0.3, MATS.chrome); if (CS) slice(CS, im, '#dfe6ee'); }
  if (o.brake) makeBrake(W, CS); return W;
}
/* Reifenlage, die off Grad hinter der oberen Schnittkante beginnt und vorn an der waagrechten Schnittkante endet (Bildwinkel 90° + off … 360°) */
function peelRing(prof, mat, off, col, U) {
  const c = patchTyre(new T.MeshStandardMaterial({ color: lin(col), roughness: 0.75, side: T.DoubleSide }), U), len = (270 - off) * DEG, r = rev(prof, mat, { seg: 128, crease: 26, a0: 0, len, cut: c });
  // Drehkörper: Punkt (r sin φ, y, r cos φ), nach rotation.x = 90° liegt er bei (r sin φ, −r cos φ, y): Bildwinkel = φ − 90°. Ende φ = 90° + 360° → 0°
  const G = group(); r.rotation.x = Math.PI / 2; G.add(r); r.rotation.order = 'XYZ'; const h = group(); h.add(G); h.rotation.z = (90 + off) * DEG + Math.PI / 2; r.traverse(m => { m.frustumCulled = false; }); return h;
}
/* ---------- Bremse ---------- */
const BR = { z1: 0.05, th: 0.2, gap: 0.025, n: 9, hz: -2.22 };                // Ende des Pakets, Dicke neu, Spiel, Scheiben: Druckplatte R S R S R S R Stützplatte
const mRot = mStd('#4b443f', { roughness: 0.75, metalness: 0.05, emissive: '#000000' }), mSta = mStd('#39434f', { roughness: 0.75, metalness: 0.05, emissive: '#000000' });
function makeBrake(W, CS) {
  const B = W.brake = { discs: [], pist: [], pins: [], spin: group(W.spin), fix: group(W.fix) }, geoR = discGeo(1.34, 2.22, 8, 'out', 0.12, 0.17), geoS = discGeo(1.13, 2.06, 8, 'in', 0.12, 0.16);
  B.mr = mRot.clone(); B.ms = mSta.clone(); B.cr = new T.MeshBasicMaterial({ color: lin('#d2452f'), polygonOffset: true, polygonOffsetFactor: -0.4, polygonOffsetUnits: -40 }); B.cs = new T.MeshBasicMaterial({ color: lin('#4d7fd6'), polygonOffset: true, polygonOffsetFactor: -0.4, polygonOffsetUnits: -40 });
  for (let i = 0; i < BR.n; i++) { const rot = i % 2 === 1, m = new T.Mesh(rot ? geoR : geoS, rot ? B.mr : B.ms), h = group(rot ? B.spin : B.fix); if (rot) h.rotation.z = 0; m.castShadow = m.receiveShadow = true; h.add(m); if (CS) slice(CS, m, rot ? B.cr : B.cs); B.discs.push({ h, m: h.children[0], rot }); }
  if (CS) { B.mr = CS.mats.get(B.mr); B.ms = CS.mats.get(B.ms); }
  const tt = B.tube = group(B.fix); zsolid(tt, [[0.72, -2.4], [1.6, -2.4], [1.6, -2.22], [1.0, -2.22], [1.0, 0.1], [0.82, 0.1], [0.82, -2.2], [0.72, -2.2]], MATS.legD, { seg: 56 }); for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU; rbox(tt, 0.2, 0.2, 2.1, MATS.legD, [1.07 * Math.cos(a), 1.07 * Math.sin(a), -0.97], [0, 0, a], 0.02, 0.01); } tt.traverse(shadow); if (CS) slice(CS, tt, '#2f5fae');
  const hs = B.house = group(B.fix); zsolid(hs, [[0.6, -3.0], [2.02, -3.0], [2.12, -2.9], [2.12, BR.hz], [1.62, BR.hz], [1.62, -2.42], [0.6, -2.42]], MATS.house, { seg: 72, crease: 20 }); if (CS) slice(CS, hs, '#8494a8');
  // 14 Kolben: abwechselnd System grün und gelb
  for (let i = 0; i < 14; i++) { const a = (i + 0.25) / 14 * TAU, h = group(B.fix); h.rotation.z = a; const p = zsolid(h, [[0, -0.75], [0.17, -0.75], [0.17, 0], [0, 0]], i % 2 ? MATS.yellow : MATS.green, { seg: 24 }); p.position.x = 1.84; const cu = zsolid(h, [[0.17, BR.hz - 0.4], [0.24, BR.hz - 0.4], [0.24, BR.hz + 0.07], [0.17, BR.hz + 0.07]], MATS.hyd, { seg: 24 }); cu.position.x = 1.84; if (CS) { slice(CS, p, i % 2 ? '#f0c93a' : '#2fbf6b'); slice(CS, cu, '#8494a8'); } const km = (i % 2 ? MATS.yellow : MATS.green).clone(), cp = zsolid(h, [[0, -3.24], [0.17, -3.24], [0.23, -3.18], [0.23, -2.96], [0, -2.96]], km, { seg: 28 }); cp.position.x = 1.84; if (CS) slice(CS, cp, i % 2 ? '#f0c93a' : '#2fbf6b'); B.pist.push({ g: p, sys: i % 2 ? 'y' : 'g', a, km: CS ? CS.mats.get(km) : km, cp }); }
  for (const a of [118, 298]) { const h = group(B.fix); h.rotation.z = a * DEG; const p = zsolid(h, [[0, -0.66], [0.07, -0.66], [0.07, 0], [0, 0]], MATS.pin, { seg: 14 }); p.position.x = 1.42; const gd = zsolid(h, [[0.075, -3.14], [0.17, -3.14], [0.17, -2.99], [0.075, -2.99]], MATS.bolt, { seg: 18 }); gd.position.x = 1.42; B.pins.push({ g: p, a: a * DEG, h }); }
  const ln = B.lines = group(B.fix); hose(ln, [[-0.7, 1.75, -2.95], [-0.7, 1.75, -3.5], [-0.75, 3.4, -4.3], [-0.6, 7.5, -4.4]], 0.085, MATS.green, 0.5); hose(ln, [[-1.15, 1.45, -2.95], [-1.15, 1.45, -3.6], [-1.15, 3.4, -4.5], [-1.0, 7.5, -4.6]], 0.085, MATS.yellow, 0.5);
}
// p: 0 … 1 Druck, wear: 0 … 1, ex: 0 … 1 auseinandergezogen, sys: 'g' | 'y' | 'b' (beide)
function setBrake(W, o) {
  const B = W.brake, th = BR.th * lerp(1, R.B.worn, o.wear || 0), gap = BR.gap * (1 - smooth(o.p || 0, 0, 0.05)), ex = o.ex || 0; let z = BR.z1;
  for (let i = BR.n - 1; i >= 0; i--) { const d = B.discs[i], zc = z - th / 2; d.m.scale.z = th; d.h.position.z = zc + ex * (i + 1) * 1.02; z -= th + gap; } z += gap;   // z: innere Fläche der Druckplatte
  const act = s => o.sys === 'b' || !o.sys || s === o.sys, on = (o.p || 0) > 0.01;
  for (const p of B.pist) { const h = act(p.sys) && on; p.g.position.z = h ? z : z - 0.04; p.km.emissive.copy(p.km.color).multiplyScalar(h && o.sys ? 0.75 : 0); } B.pins.forEach(p => { p.g.position.z = z - 0.01;  });
  // Stift: ragt neu 0.58 dm aus der Führung, abgenutzt ist er bündig
  const total = BR.th * BR.n * (1 - R.B.worn), zN = BR.z1 - BR.n * BR.th - (BR.n - 1) * BR.gap; B.pins.forEach(p => { const tip = -3.14 - total * (1 - (o.wear || 0)), len = z - tip; p.g.scale.y = len / 0.66; });
  B.zP = z; B.th = th; W.rim.position.z = ex * 11.6; W.hubcap.position.z = 0; return z;
}
/* Farben: Glühen der Scheiben und Wärmebild der Schnittflächen */
const TR = [[0, '#2e6fd8'], [80, '#23a6c9'], [140, '#4cc38a'], [177, '#f2d13a'], [300, '#f28c28'], [600, '#e2402b'], [1000, '#ff9a5a'], [1300, '#fff1d6']].map(a => [a[0], lin(a[1])]);
function thermo(t, c) { c = c || new T.Color(); let i = 0; while (i < TR.length - 1 && t > TR[i + 1][0]) i++; const a = TR[i], b = TR[Math.min(i + 1, TR.length - 1)]; return c.copy(a[1]).lerp(b[1], b[0] > a[0] ? clamp((t - a[0]) / (b[0] - a[0]), 0, 1) : 0); }
const thermoCss = t => '#' + thermo(t).convertLinearToSRGB().getHexString();
const glowC = new T.Color(); function glow(t) { const k = smooth(t, 420, 1150); return glowC.setRGB(1.6 * k, 0.42 * k * k * 1.3, 0.12 * k * k * k); }
const DEFC = { rub: TCOL.rub, belt: TCOL.belt, carc: TCOL.carc, liner: TCOL.liner, rubB: TCOL.rub, carcB: TCOL.carc, linB: TCOL.liner, rimI: '#e27f22', rimO: '#f5bd63' };
function heatCols(W, h) {                                                     // h: null = Bauteilfarben, sonst { T, W, G }
  const c = W.caps, B = W.brake; for (const k in DEFC) if (c[k]) { if (!h) c[k].color.copy(lin(DEFC[k])); else thermo(k === 'rimI' ? h.W : k === 'rimO' ? lerp(h.G, h.W, 0.75) : /rub|belt/.test(k) ? lerp(15, h.G, 0.5) : h.G, c[k].color); }
  if (!h) { B.cr.color.copy(lin(S.mat === 'steel' ? '#b9862f' : '#d2452f')); B.cs.color.copy(lin('#4d7fd6')); } else { thermo(h.T, B.cr.color); thermo(h.T * 0.96, B.cs.color); }
  const e = glow(h ? h.T : 20); B.mr.emissive.copy(e); B.ms.emissive.copy(e);
}
