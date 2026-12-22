// Windkanal: Flosse mit Ruder und Hilfsruder, Strömung (Wirbelverfahren aus 05-rechnen.js), Druckpfeile, Gestänge, Steuerknüppel mit Kraftanzeige.
// Schnitt in Profiltiefen (x nach hinten, y nach oben) → Bild: x = BX0 − xs·c, y = BY + ys·c. Die Kamera steht bei −z: Nase links.
const BEN = group(scene); BEN.visible = false;
const Bc = R.TUN.c, BX0 = 0.75, BY = 2.2, HX = BX0 - R.TUN.xh * Bc, ZH = R.TUN.b / 2, NZ = -ZH;     // NZ: nahe Seite
const TABX = R.TUN.xt - R.TUN.xh, TZ0 = NZ, TZ1 = NZ + R.TUN.b * R.TUN.tabSpan;
const BM = { skin: mStd('#dfe5ea', { metalness: 0.35, roughness: 0.38 }), cut: mStd('#8fa0b2', { metalness: 0.5, roughness: 0.55 }), el: mStd('#1c5fb8', { metalness: 0.15, roughness: 0.4 }), elC: mStd('#174a8c', { roughness: 0.55 }), tab: mStd('#0f7d38', { metalness: 0.15, roughness: 0.4 }), tabC: mStd('#0c6b34', { roughness: 0.55 }), rod: mStd('#5b6672', { metalness: 0.9, roughness: 0.3 }), link: mStd('#d6246e', { roughness: 0.4, metalness: 0.2 }), horn: mStd('#30373f', { metalness: 0.7, roughness: 0.4 }), spring: mStd('#c9ced4', { metalness: 1, roughness: 0.25 }), seal: mStd('#e09a1c', { roughness: 0.7 }), hyd: mStd('#b3262b', { roughness: 0.35, metalness: 0.3 }) };
// Körper aus einem Schnitt (Punkte im Uhrzeigersinn oder umgekehrt), von z0 bis z1, runde Flächen glatt, Deckel in eigener Farbe
function prism(pts, z0, z1, mat, cap, parent) {
  const n = pts.length, pos = [], nor = [], idx = [], N = pts.map((p, i) => { const q = pts[(i + 1) % n]; const d = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(d[0], d[1]) || 1; return [d[1] / l, -d[0] / l]; });
  let ar = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % n]; ar += p[0] * q[1] - q[0] * p[1]; }); const sg = ar > 0 ? 1 : -1;
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = N[(i + n - 1) % n], b = N[i], c = N[j], sm = (u, w) => { if (u[0] * w[0] + u[1] * w[1] < 0.75) return b; const v = [u[0] + w[0], u[1] + w[1]], l = Math.hypot(v[0], v[1]); return [v[0] / l, v[1] / l]; }, n0 = sm(a, b), n1 = sm(b, c), k = pos.length / 3;
    for (const [p, m, z] of [[pts[i], n0, z0], [pts[j], n1, z0], [pts[j], n1, z1], [pts[i], n0, z1]]) { pos.push(p[0], p[1], z); nor.push(m[0] * sg, m[1] * sg, 0); } sg > 0 ? idx.push(k, k + 1, k + 2, k, k + 2, k + 3) : idx.push(k, k + 2, k + 1, k, k + 3, k + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  const m = mesh(g, mat, parent); m.castShadow = m.receiveShadow = true;
  const sh = new T.Shape(pts.map(p => new T.Vector2(p[0], p[1]))), c0 = new T.ShapeGeometry(sh), c1 = c0.clone(); c0.translate(0, 0, z1); c1.scale(1, 1, 1); { const q = c1.index.array; for (let i = 0; i < q.length; i += 3) { const t = q[i]; q[i] = q[i + 1]; q[i + 1] = t; } const nn = c1.attributes.normal; for (let i = 0; i < nn.count; i++) nn.setZ(i, -1); } c1.translate(0, 0, z0);
  mesh(c0, cap, parent); mesh(c1, cap, parent); return m;
}
const yT = x => R.yt(x) * Bc, xs2 = x => -(x - R.TUN.xh) * Bc;           // relativ zum Scharnier, x nach vorn
const PART = group(BEN), STAB = group(PART, [HX, BY, 0]), ELG = group(PART, [HX, BY, 0]), TBG = group(ELG, [-TABX * Bc, 0, 0]);
let BK = '';
function clearG(g, keep) { for (const c of g.children.slice()) if (c !== keep) { g.remove(c); c.traverse(o => { if (o.geometry) o.geometry.dispose(); }); } }
const span = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
function buildSection() {
  const kd = S.kind, back = kd === 'inset' ? S.back : 0, key = kd + '|' + back.toFixed(3); if (key === BK) return; BK = key;
  clearG(STAB); clearG(ELG, TBG); clearG(TBG);
  const xh = R.TUN.xh, h0 = yT(xh), rad = Math.max(back * Bc, h0 * 0.92), Rr = rad + 0.014, hasTab = !!R.KIND[kd].tab, zN = NZ;
  // Flosse: Oberseite von hinten nach vorn, Unterseite zurück, hinten hohl um die Rudernase
  const xE = y => xh - Math.sqrt(Math.max(0, 1 - (y / (h0 * 1.02)) ** 2)) * Rr / Bc, yEnd = h0 * 0.97, xEnd = xE(yEnd);
  const U = span(0, 1, 34).map(u => xEnd * (1 - u) * (1 - u) + 0 * u), hollow = span(-1, 1, 12).map(v => [xs2(xE(v * yEnd)), v * yEnd]);
  if (kd !== 'internal') prism(U.map(x => [xs2(x), yT(x)]).concat(U.slice(0, -1).reverse().map(x => [xs2(x), -yT(x)])).concat(hollow.slice(1, -1)), NZ, ZH, BM.skin, BM.cut, STAB);
  else {                                                                // offene Kammer vor dem Scharnier, Platte am Ruder, Dichtung
    const x1 = 0.41, U1 = span(0, 1, 30).map(u => x1 * (1 - u) * (1 - u)); prism(U1.map(x => [xs2(x), yT(x)]).concat(U1.slice(0, -1).reverse().map(x => [xs2(x), -yT(x)])), NZ, ZH, BM.skin, BM.cut, STAB);
    for (const s of [1, -1]) { const L = span(x1, xh - 0.012, 8); prism(L.map(x => [xs2(x), s * yT(x)]).concat(L.slice().reverse().map(x => [xs2(x), s * (yT(x) - 0.012)])), NZ, ZH, BM.skin, BM.cut, STAB); }
  }
  for (const z of [-0.45, 0.45]) { const p = mesh(new T.CylinderGeometry(0.035, 0.05, BY - 0.1, 16), BM.rod, STAB, [0.62, -BY / 2 - 0.02, z]); p.scale.z = 0.5; p.castShadow = true; mesh(new T.CylinderGeometry(0.16, 0.18, 0.05, 24), BM.horn, STAB, [0.62, -BY + 0.03, z]); }
  // Ruder: runde oder vorgezogene Nase, Hinterteil bis zum Hilfsruder oder bis zur Hinterkante
  const nose = span(-90, 90, 16).map(d => [Math.cos(d * DEG) * rad, Math.sin(d * DEG) * h0 * 0.94]);
  const body = xe => { const X = span(xh, xe, 14); const up = X.map(x => [xs2(x), Math.max(0.0015, yT(x) * 0.96)]), dn = X.slice().reverse().map(x => [xs2(x), -Math.max(0.0015, yT(x) * 0.96)]); return up.concat(dn, nose.slice(1, -1)); };
  if (hasTab) { prism(body(R.TUN.xt - 0.006), TZ0 - 0.004, TZ1, BM.el, BM.elC, ELG); prism(body(1), TZ1 + 0.006, ZH, BM.el, BM.elC, ELG); const X = span(R.TUN.xt, 1, 8), f = x => -(x - R.TUN.xt) * Bc, h = yT(R.TUN.xt) * 0.96; prism(X.map(x => [f(x), Math.max(0.0015, yT(x) * 0.96)]).concat(X.slice().reverse().map(x => [f(x), -Math.max(0.0015, yT(x) * 0.96)]), span(-80, 80, 6).map(d => [Math.cos(d * DEG) * h * 0.8, Math.sin(d * DEG) * h])), TZ0, TZ1 - 0.006, BM.tab, BM.tabC, TBG); }
  else prism(body(1), NZ - 0.004, ZH, BM.el, BM.elC, ELG);
  if (kd === 'horn') { const X = span(xh, 1, 10), top = X.map(x => [xs2(x), Math.max(0.0015, yT(x) * 0.96)]), dn = X.slice().reverse().map(x => [xs2(x), -Math.max(0.0015, yT(x) * 0.96)]), F = span(-90, 90, 20).map(d => [Math.cos(d * DEG) * 0.33 * Bc, Math.sin(d * DEG) * h0 * 0.94]); prism(top.concat(dn, F.slice(1, -1)), NZ - 0.21, NZ - 0.012, BM.el, BM.elC, ELG); }
  if (kd === 'internal') { const pl = mesh(new T.BoxGeometry(0.15 * Bc, 0.014, R.TUN.b), BM.seal, ELG, [h0 * 0.7 + 0.075 * Bc, 0, 0]); pl.castShadow = true; }
  // Ruderhorn für die Stange vom Knüppel
  mesh(new T.BoxGeometry(0.03, 0.16, 0.02), BM.horn, ELG, [-0.2, -0.1, 0.55]);
  const zl = zN - 0.05, lever = (g, x, y0, y1, m) => { const b = mesh(new T.BoxGeometry(0.026, Math.abs(y1 - y0) + 0.03, 0.018), m || BM.horn, g, [x, (y0 + y1) / 2, zl]); b.castShadow = true; return b; };
  const pin = (g, x, y) => mesh(new T.CylinderGeometry(0.02, 0.02, 0.11, 14), BM.rod, g, [x, y, zN - 0.02], [Math.PI / 2, 0, 0]);
  LINK.on = [];
  if (kd === 'balance' || kd === 'anti') { lever(STAB, 0.03 + h0, 0.06, 0.17); pin(STAB, 0.03 + h0, 0.17); const s = kd === 'balance' ? 1 : -1; lever(TBG, 0, 0, s * 0.17); pin(TBG, 0, s * 0.17); LINK.on.push(['tab', STAB, [0.03 + h0, 0.17], TBG, [0, s * 0.17]]); }
  if (kd === 'trim') { lever(TBG, 0, 0, 0.13); pin(TBG, 0, 0.13); const a = mesh(new T.CylinderGeometry(0.024, 0.024, 0.16, 16), BM.horn, ELG, [-0.05, 0.14, zl], [0, 0, Math.PI / 2]); a.castShadow = true; lever(ELG, -0.05, 0.02, 0.13); LINK.on.push(['tab', ELG, [-0.05, 0.14], TBG, [0, 0.13]]); }
  if (kd === 'servo' || kd === 'spring') { lever(TBG, 0, 0, -0.15); pin(TBG, 0, -0.15); LINK.on.push(['tab', IDL, [0, 0.15], TBG, [0, -0.15]]); }
  IDL.visible = kd === 'servo' || kd === 'spring';
  shadows();
}
// Umlenkhebel auf der Scharnierachse (Servo- und Federruder): dreht frei
const IDL = group(PART, [HX, BY, 0]); { const z = NZ - 0.075; for (const [w, h, x, y] of [[0.026, 0.2, 0, 0.075], [0.22, 0.026, -0.1, 0]]) mesh(new T.BoxGeometry(w, h, 0.018), BM.link, IDL, [x, y, z]).castShadow = true; mesh(new T.CylinderGeometry(0.035, 0.035, 0.08, 18), BM.rod, IDL, [0, 0, z + 0.03], [Math.PI / 2, 0, 0]); }
const LINK = { on: [], m: [] };
const rodM = (mat, r) => { const m = mesh(new T.CylinderGeometry(r, r, 1, 12), mat, BEN); m.castShadow = true; m.frustumCulled = false; return m; };
const rodSet = (m, a, b) => { const d = b.clone().sub(a), L = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, L, 1); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); m.visible = true; };
const RODS = { tab: rodM(BM.link, 0.012), push: rodM(BM.rod, 0.016), long: rodM(BM.rod, 0.016), cyl: rodM(BM.hyd, 0.05), cyl2: rodM(BM.spring, 0.022) };
const helixG = (() => { const p = []; for (let i = 0; i <= 160; i++) { const u = i / 160; p.push(V(Math.cos(u * TAU * 9) * 0.03, u - 0.5, Math.sin(u * TAU * 9) * 0.03)); } return new T.TubeGeometry(new T.CatmullRomCurve3(p), 260, 0.0055, 6, false); })();
const SPR = [0, 1, 2].map(() => { const m = mesh(helixG, BM.spring, BEN); m.frustumCulled = false; m.castShadow = true; return m; });
// Knüppel, Umlenkhebel am Boden, Trimmrad, künstliches Gefühl
const STX = 1.95, STZ = 0.55, BCX = HX, BCY = 0.95, STK = group(BEN, [STX, 0.42, STZ]), BCR = group(BEN, [BCX, BCY, STZ]);
{ mesh(new T.CylinderGeometry(0.02, 0.026, 0.95, 16), BM.rod, STK, [0, 0.47, 0]).castShadow = true; const gr = mesh(new T.CapsuleGeometry(0.038, 0.14, 6, 14), M.black, STK, [0, 1.0, 0]); gr.castShadow = true; mesh(new T.CylinderGeometry(0.05, 0.05, 0.12, 18), BM.horn, STK, [0, 0, 0], [Math.PI / 2, 0, 0]);
  const bx = mesh(new T.BoxGeometry(0.7, 0.36, 0.5), mStd('#3a4654', { roughness: 0.55, metalness: 0.3 }), BEN, [STX, 0.18, STZ]); bx.castShadow = bx.receiveShadow = true;
  mesh(new T.BoxGeometry(0.03, 0.28, 0.03), BM.horn, BCR, [0, -0.13, 0]).castShadow = true; mesh(new T.BoxGeometry(0.24, 0.03, 0.03), BM.horn, BCR, [-0.1, 0, 0]); mesh(new T.CylinderGeometry(0.03, 0.03, 0.1, 16), BM.rod, BCR, [0, 0, 0], [Math.PI / 2, 0, 0]);
  const po = mesh(new T.CylinderGeometry(0.03, 0.05, BCY, 14), BM.horn, BEN, [BCX, BCY / 2, STZ + 0.09]); po.castShadow = true; }
const TRW = group(BEN, [STX - 0.02, 0.62, STZ - 0.3]); { mesh(new T.TorusGeometry(0.15, 0.022, 10, 36), M.black, TRW); for (let i = 0; i < 3; i++) mesh(new T.BoxGeometry(0.28, 0.018, 0.012), BM.rod, TRW, null, [0, 0, i * Math.PI / 3]); mesh(new T.BoxGeometry(0.03, 0.03, 0.05), BM.tab, TRW, [0.15, 0, 0]); }
const FEEL = group(BEN, [STX + 0.42, 0.62, STZ]); { const b = mesh(new T.BoxGeometry(0.3, 0.42, 0.26), mStd('#7a5cc0', { roughness: 0.5, metalness: 0.2 }), FEEL, [0.12, 0, 0]); b.castShadow = true; mesh(new T.CylinderGeometry(0.012, 0.012, 0.9, 10), BM.rod, FEEL, [0.2, 0.62, 0]); mesh(new T.CylinderGeometry(0.014, 0.014, 0.2, 10), BM.rod, FEEL, [0.29, 1.07, 0], [0, 0, Math.PI / 2]); }
const HANDA = arrow('#d6246e', 0.028), HINGA = arrow(CC.drag, 0.03); BEN.add(HANDA, HINGA);
/* ---------- Kanal: Düse, Auffangtrichter, Rauchrechen ---------- */
{
  const ring = (x0, x1, a0, b0, a1, b1, mat) => { const n = 4, P = (x, a, b) => [[x, BY - b, -a], [x, BY - b, a], [x, BY + b, a], [x, BY + b, -a]], pos = [], idx = [], st = 14; for (let i = 0; i <= st; i++) { const u = i / st, k = u * u * (3 - 2 * u); P(lerp(x0, x1, u), lerp(a0, a1, k), lerp(b0, b1, k)).forEach(p => pos.push(...p)); } const g = new T.BufferGeometry(), pp = []; for (let i = 0; i < st; i++) for (let j = 0; j < n; j++) { const a = i * 4 + j, b = i * 4 + (j + 1) % 4, q = [a, b, b + 4, a, b + 4, a + 4]; q.forEach(k => pp.push(pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2])); } void idx; g.setAttribute('position', new T.Float32BufferAttribute(pp, 3)); g.computeVertexNormals(); const m = mesh(g, mat, BEN); m.castShadow = true; return m; };
  const tm = mStd('#c8d2dd', { metalness: 0.3, roughness: 0.5, side: T.DoubleSide }), bl = mStd('#1d3f77', { roughness: 0.5, side: T.DoubleSide });
  ring(3.3, 4.6, 1.15, 0.85, 1.9, 1.6, tm); ring(3.22, 3.3, 1.2, 0.9, 1.15, 0.85, bl); ring(-3.4, -5.4, 1.35, 1.1, 1.0, 0.95, tm); ring(-3.3, -3.4, 1.45, 1.2, 1.35, 1.1, bl);
  mesh(new T.PlaneGeometry(3.8, 3.2), mStd('#5c6b7c', { roughness: 0.9 }), BEN, [4.58, BY, 0], [0, -Math.PI / 2, 0]);
  const hc = canvasTex(256, 256), hg = hc.g; hg.fillStyle = '#2b3643'; hg.fillRect(0, 0, 256, 256); hg.strokeStyle = '#8fa0b2'; hg.lineWidth = 3; for (let i = 0; i <= 256; i += 16) { hg.beginPath(); hg.moveTo(i, 0); hg.lineTo(i, 256); hg.moveTo(0, i); hg.lineTo(256, i); hg.stroke(); }
  mesh(new T.PlaneGeometry(2.7, 2.0), new T.MeshStandardMaterial({ map: hc.t, roughness: 0.8 }), BEN, [3.75, BY, 0], [0, -Math.PI / 2, 0]);
  for (const [x, z] of [[3.9, -0.9], [3.9, 0.9], [-4.2, -0.8], [-4.2, 0.8]]) mesh(new T.BoxGeometry(0.12, BY - 0.9, 0.12), BM.horn, BEN, [x, (BY - 0.9) / 2, z]).castShadow = true;
  mesh(new T.CylinderGeometry(0.018, 0.018, 1.7, 12), BM.rod, BEN, [2.75, BY, NZ - 0.27]); 
}
const FAN = group(BEN, [-5.0, BY, 0]); for (let i = 0; i < 6; i++) { const b = mesh(new T.BoxGeometry(0.03, 0.85, 0.2), BM.horn, null, [0, 0.45, 0], [0, 0.6, 0]), g = group(FAN); g.rotation.x = i * TAU / 6; g.add(b); }
/* ---------- Rauchfäden: Rohre, die nur bei einer Änderung neu gerechnet werden; die Puffs laufen im Schattierer ---------- */
const NL = 16, NP = 110, NS2 = 5, SMZ = NZ - 0.27;
const smokeU = { uT: { value: 0 }, uC: { value: lin('#eaf4ff') }, uA: { value: 0.8 } };
const SMOKE = (() => {
  const g = new T.BufferGeometry(), nV = NL * NP * NS2, idx = []; g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(nV * 3), 3)); g.setAttribute('aT', new T.Float32BufferAttribute(new Float32Array(nV * 2), 2));
  for (let l = 0; l < NL; l++) for (let i = 0; i < NP - 1; i++) for (let k = 0; k < NS2; k++) { const a = (l * NP + i) * NS2 + k, b = (l * NP + i) * NS2 + (k + 1) % NS2; idx.push(a, b, a + NS2, b, b + NS2, a + NS2); } g.setIndex(idx);
  const m = mesh(g, new T.ShaderMaterial({ uniforms: smokeU, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'attribute vec2 aT; varying vec2 vT; void main(){ vT = aT; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 vT; uniform float uT, uA; uniform vec3 uC; void main(){ float p = fract((vT.x - uT) * 2.2 + vT.y); float a = 0.34 + 0.66 * smoothstep(0.0, 0.25, p) * (1.0 - smoothstep(0.55, 1.0, p)); gl_FragColor = vec4(uC, a * uA); }' }), BEN); m.frustumCulled = false; m.renderOrder = 3; return m;
})();
themeHooks.push(d => { smokeU.uC.value.copy(lin(d ? '#bfe0ff' : '#ffffff')); });
let smK = '';
function buildSmoke(e, tab) {
  const key = e.toFixed(1) + '|' + tab.toFixed(1); if (key === smK) return; smK = key;
  const F = R.flow(e, tab), P = SMOKE.geometry.attributes.position, A = SMOKE.geometry.attributes.aT, x0 = (BX0 - 2.75) / Bc, x1 = (BX0 + 3.2) / Bc, ds = (x1 - x0) / (NP - 1); let v = 0;
  // Mittellinie zum Freihalten des Körpers
  const cl = span(0, 1, 40).map(x => { const c = R.camber(x, e, tab); return [c[0], c[1], R.yt(x) + 0.012]; });
  for (let l = 0; l < NL; l++) {
    let x = x0, y = (l - (NL - 1) / 2) / (NL - 1) * 0.94 + 0.002, t = 0; const side = y > 0 ? 1 : -1;
    const L = [];
    for (let i = 0; i < NP; i++) {
      L.push([x, y, t]);
      const a = F(x, y), sp = Math.max(0.35, a[0]), mx = x + ds / 2, my = y + a[1] / sp * ds / 2, b = F(mx, my), s2 = Math.max(0.35, b[0]); x += ds; y += clamp(b[1] / s2, -1.2, 1.2) * ds; t += ds / Math.max(0.3, Math.hypot(b[0], b[1]));
      for (let j = 0; j < 40; j++) { const c = cl[j], d = cl[j + 1]; if (x >= Math.min(c[0], d[0]) && x <= Math.max(c[0], d[0])) { const f = (x - c[0]) / ((d[0] - c[0]) || 1e-6), yc = c[1] + f * (d[1] - c[1]), h = c[2] + f * (d[2] - c[2]); if (side > 0 && y < yc + h) y = yc + h; if (side < 0 && y > yc - h) y = yc - h; break; } }
    }
    // Vor der Nase weich ausweichen: Steigung rückwärts begrenzen, damit der Faden nicht knickt
    for (let i = NP - 2; i >= 0; i--) if (L[i][0] < 0.12) { const m = ds * 0.45 * clamp(1 + (L[i][0]) * 1.6, 0.25, 1); L[i][1] = clamp(L[i][1], L[i + 1][1] - m, L[i + 1][1] + m); }
    for (let i = 0; i < NP; i++) { const X = BX0 - L[i][0] * Bc, Y = BY + L[i][1] * Bc; for (let k = 0; k < NS2; k++) { const a = k / NS2 * TAU, r = 0.0055 + 0.003 * i / NP; P.setXYZ(v, X, Y + Math.cos(a) * r, SMZ + Math.sin(a) * r); A.setXY(v, L[i][2], l * 0.37); v++; } }
  }
  P.needsUpdate = A.needsUpdate = true;
}
/* ---------- Druckpfeile ---------- */
const PAR = Array.from({ length: 16 }, () => arrow(CC.drag, 0.0125)); PAR.forEach(a => BEN.add(a));
const PMAT = { back: mStd(CC.drag, { roughness: 0.4, emissive: CC.drag, emissiveIntensity: 0.3 }), help: mStd(CC.help, { roughness: 0.4, emissive: CC.help, emissiveIntensity: 0.3 }) };
const BS = { r: null, e: 0, idle: 0, t: 0, trim: 0 };
const GAUGE = board(1.5, 0.95, 720, BEN, [-1.75, 1.02, 0.9], [0, Math.PI + 0.12, 0]);
const LEGS = [-0.6, 0.6].map(x => mesh(new T.BoxGeometry(0.05, 0.55, 0.05), BM.horn, BEN, [-1.75 + x, 0.27, 0.95]));
function drawGauge(P, kt) {
  const k = Math.round(P) + '|' + kt; GAUGE.draw(k, (g, w, h) => {
    g.fillStyle = '#0e1726'; g.fillRect(0, 0, w, h); const cx = w / 2, cy = h * 0.72, r = h * 0.52, A = v => Math.PI * (0.5 + clamp(v, -120, 320) / 440 * 1.0) + Math.PI * 0.27; void A;
    const an = v => Math.PI * (1 + (clamp(v, -100, 300) + 100) / 400); g.lineWidth = 16; g.strokeStyle = '#26364f'; g.beginPath(); g.arc(cx, cy, r, Math.PI, TAU); g.stroke();
    g.strokeStyle = P < -0.5 ? '#ff6072' : P > 250 ? '#f2a516' : '#ff5fa2'; g.beginPath(); P >= 0 ? g.arc(cx, cy, r, an(0), an(P)) : g.arc(cx, cy, r, an(P), an(0)); g.stroke();
    g.fillStyle = '#9db0cc'; g.font = `600 24px ${FONT}`; g.textAlign = 'center'; for (const v of [-100, 0, 100, 200, 300]) { const a = an(v); g.fillText(String(v).replace('-', '−'), cx + Math.cos(a) * (r - 40), cy + Math.sin(a) * (r - 40) + 8); }
    g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(an(P)) * (r - 14), cy + Math.sin(an(P)) * (r - 14)); g.stroke();
    g.fillStyle = '#fff'; g.font = `800 58px ${FONT}`; g.fillText(Math.round(Math.abs(P)) + ' N', cx, h - 44); g.font = `600 24px ${FONT}`; g.fillStyle = '#9db0cc'; g.fillText(P < -3 ? 'PUSH to hold' : P > 3 ? 'PULL to hold' : 'No force', cx, h - 12); g.fillText('Stick force', cx, 34);
  });
}
const lp = (g, x, y, z) => g.localToWorld(V(x, y, z));
function placeBench(dt) {
  buildSection(); BS.t += dt; const k = dt > 0 ? 1 - Math.exp(-dt * 7) : 1; BS.e += (S.el - BS.e) * k; BS.trim += (S.tab - BS.trim) * k; if (Math.abs(BS.e - S.el) < 0.05) BS.e = S.el; if (Math.abs(BS.trim - S.tab) < 0.05) BS.trim = S.tab;
  const r = BS.r = R.stick({ kind: S.kind, kt: S.kt, e: BS.e, trim: BS.trim, back: S.back }), z = NZ - 0.075, sk = S.kind, cmd = BS.e;
  ELG.rotation.z = -r.e * DEG; TBG.rotation.z = r.tab * DEG; STK.rotation.z = cmd / 25 * 0.32; BCR.rotation.z = -cmd / 25 * 0.42;
  if (IDL.visible) IDL.rotation.z = sk === 'servo' ? -(r.e + r.tab * 1.0) * DEG : -(r.e + r.tab) * DEG;
  PART.updateMatrixWorld(true); STK.updateMatrixWorld(true); BCR.updateMatrixWorld(true);
  RODS.tab.visible = false; for (const [n, g1, a, g2, b] of LINK.on) rodSet(RODS[n], lp(g1, a[0], a[1], z), lp(g2, b[0], b[1], z));
  rodSet(RODS.long, lp(STK, 0, 0.27, 0), lp(BCR, 0, -0.26, 0));
  const b0 = lp(BCR, -0.2, 0, 0), top = IDL.visible ? lp(IDL, -0.2, 0, z) : lp(ELG, -0.2, -0.16, 0.55); RODS.cyl.visible = RODS.cyl2.visible = false;
  if (sk === 'power') { const mid = b0.clone().lerp(top, 0.62); rodSet(RODS.push, b0, b0.clone().lerp(top, 0.14)); rodSet(RODS.cyl, b0.clone().lerp(top, 0.14), mid); rodSet(RODS.cyl2, mid, top); } else rodSet(RODS.push, b0, top);
  SPR.forEach(s => { s.visible = false; }); const spr = (m, a, b) => { rodSet(m, a, b); };
  if (sk === 'spring') { const a = lp(IDL, -0.13, 0, z); spr(SPR[0], a, lp(ELG, -0.13, 0.13, z)); spr(SPR[1], a, lp(ELG, -0.13, -0.13, z)); }
  if (sk === 'power') spr(SPR[2], lp(STK, 0, 0.3, 0), V(STX + 0.42, 0.72, STZ));
  FEEL.visible = sk === 'power'; TRW.visible = sk === 'trim'; TRW.rotation.z = BS.trim * 0.35;
  buildSmoke(r.e, r.tab); smokeU.uT.value += dt * S.kt / 100 * 1.1; SMOKE.visible = S.kt > 0; FAN.rotation.x += dt * S.kt * 0.12;
  // Pfeile am Ruder: resultierender Druck, orange drückt zurück, grün hilft
  const on = S.arrows, Q = R.q(S.kt) / R.q(100), cp = R.press(sk, S.back, r.e, r.tab), x0 = R.TUN.xh - (sk === 'inset' ? S.back : 0.012), n = PAR.length;
  for (let i = 0; i < n; i++) { const xs = x0 + 0.018 + (0.985 - x0 - 0.018) * (i + 0.5) / n, j = clamp(Math.round(xs / (1 / 80) - 0.25), 0, 79), c = cp[j], L = clamp(Math.abs(c) * Q * 0.42, 0, 0.75), a = PAR[i], pc = R.camber(Math.max(xs, R.TUN.xh), r.e, r.tab); let X = pc[0], Y = pc[1]; if (xs < R.TUN.xh) { X = R.TUN.xh + (xs - R.TUN.xh) * Math.cos(r.e * DEG); Y = (xs - R.TUN.xh) * Math.sin(r.e * DEG); }
    const up = c > 0, y = Y * Bc + (up ? -1 : 1) * (yT(xs) + 0.02), lever = -(xs - R.TUN.xh) * c, dir = up ? 1 : -1, help = (xs - R.TUN.xh) * c * (r.e >= 0 ? 1 : -1) > 0 && Math.abs(r.e) > 0.2; void lever;
    a.userData.sh.material = a.userData.hd.material = help ? PMAT.help : PMAT.back; a.set(V(BX0 - X * Bc, BY + y - dir * L, -0.52), V(0, dir, 0), on && L > 0.03 ? L : 0); a.renderOrder = 4; }
  const P = r.P, tp = lp(STK, 0, 1.0, -0.08), LL = clamp(Math.abs(P) / 170, 0, 1.2); HANDA.set(tp, V(P >= 0 ? -1 : 1, 0, 0), Math.abs(P) > 2 ? 0.12 + LL * 0.8 : 0); HINGA.visible = false;
  const near = S.view === 'sec' || S.view === 'hinge'; GAUGE.g.visible = !near; LEGS.forEach(l => { l.visible = !near; });
  drawGauge(P, S.kt);
}
