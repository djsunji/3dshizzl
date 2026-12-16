// Bilder der Luft: die beiden Wirbelkerne (Farbe nach Stärke), Rauch, der um die Kerne kreist (wie die Rauchspuren bei
// Versuchen mit Rauchpatronen an den Flügelspitzen), ein Querschnitt mit Pfeilen für Ab- und Aufwind, und der Microburst
// (Gewitterwolke, Regenschacht, Strömung bis zum Boden und nach aussen, Pfeile für den Wind entlang der Flugbahn).

/* ---------- Kerne ---------- */
const VX = new T.Group(); scene.add(VX);
const coreT = tubes(3.2); coreT.renderOrder = 30; VX.add(coreT);
const GMIN = 0.07;                                          // schwächer als 7 % der Anfangsstärke: zerfallen (nicht mehr gezeichnet)
let wakeKey = '';
// Alle Querschnitte zur Zeit t: [{ i, x, zL, yL, zR, yR, g, tau }]
function stripsAt(W, t) {
  const out = [];
  for (let i = 0; i < W.S.length; i++) {
    const s = W.S[i]; if (s.tg > t) break; if (!s.run) { out.push(null); continue; }
    const tau = t - s.tg, v = WK.stripAt(W, i, tau);
    if (!v || v.G / W.base.G0 < GMIN) { out.push(null); continue; }
    v.g = v.G / W.base.G0; v.tau = tau; v.i = i;
    // Aufrollen: in den ersten Sekunden liegen die Kerne noch fast an den Flügelspitzen (b/2), dann bei b0/2 = π/8 · b
    if (tau < 3) { const zc = (v.zL + v.zR) / 2, k = lerp(4 / Math.PI, 1, smooth(tau, 0, 3)); v.zL = zc + (v.zL - zc) * k; v.zR = zc + (v.zR - zc) * k; }
    out.push(v);
  }
  return out;
}
function buildCores(L) {
  const lines = [];
  for (const sd of ['L', 'R']) {
    let cur = null, band = null;
    for (const v of L) {
      if (!v) { cur = null; continue; }
      const p = V(v.x, v['y' + sd], v['z' + sd]), b = strengthCol(v.g);
      if (!cur || b !== band) { const prev = cur && cur.p[cur.p.length - 1]; cur = { p: prev ? [prev] : [], c: b, a: clamp(0.35 + v.g, 0.35, 1) }; band = b; lines.push(cur); }
      cur.p.push(p);
    }
  }
  tubeGeo(lines.filter(l => l.p.length > 1), coreT.geometry);
}

/* ---------- Rauch ---------- */
// Weiche Punkte, deren Grösse mit dem Abstand wächst wie die Welt. aB: Helligkeit (oben von der Sonne beschienen, unten im Schatten)
const SMOKE_VS = 'attribute float aA; attribute float aS; attribute float aB; uniform float uPx; uniform float uPR; varying float vA; varying float vB; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; float px = aS / (uPx * max(-mv.z, 1.0)); gl_PointSize = clamp(px, 1.6, 140.0) * uPR; vA = aA * min(1.0, px / 3.0); vB = aB; }';
const SMOKE_FS = 'uniform vec3 uC; varying float vA; varying float vB; void main(){ vec2 q = gl_PointCoord - 0.5; float r = length(q) * 2.0; if (r > 1.0) discard; float k = 1.0 - r * r; float lit = vB * (1.0 - 0.18 * q.y); gl_FragColor = vec4(uC * lit, vA * k * k); }';
// uPx: Meter pro Pixel und Meter Abstand (wie PX.k in 20-szene, nachgeführt in resize), uPR: Pixelverhältnis
const smokeU = { uPx: { value: 0.001 }, uPR: { value: 1 }, uC: { value: new T.Color(0xf4f6f9) } };
function pointsGeo(n) {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3));
  for (const k of ['aA', 'aS', 'aB']) g.setAttribute(k, new T.BufferAttribute(new Float32Array(n).fill(1), 1));
  g.setDrawRange(0, 0); return g;
}
const smokeMat = (col, u) => new T.ShaderMaterial({ uniforms: { uPx: smokeU.uPx, uPR: smokeU.uPR, uC: u || { value: new T.Color(col) } }, vertexShader: SMOKE_VS, fragmentShader: SMOKE_FS, transparent: true, depthWrite: false, toneMapped: false });
const NSM = 64000, smGeo = pointsGeo(NSM), smPos = smGeo.attributes.position.array, smA = smGeo.attributes.aA.array, smS = smGeo.attributes.aS.array, smB = smGeo.attributes.aB.array;
const smoke = new T.Points(smGeo, smokeMat(0, smokeU.uC));
smoke.frustumCulled = false; smoke.renderOrder = 31; VX.add(smoke);
{ const f = d => smokeU.uC.value.set(d ? 0x9aa3b4 : 0xf4f6f9); themeHooks.push(f); f(isDark()); }   // nachts grauer, sonst leuchtet der Rauch
const hashf = (i, k) => { let h = Math.imul(i + 1, 2654435761) ^ Math.imul(k + 7, 40503); h = Math.imul(h ^ (h >>> 15), 2246822519); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
// Rauch wie aus Rauchpatronen an den Flügelspitzen: dichte Fäden, die um jeden Kern kreisen und mit dem Alter aufquellen
function buildSmoke(L, W) {
  const M = 6, rc = W.base.rc; let n = 0;
  for (let a = 0; a + 1 < L.length; a++) {
    const A = L[a], B = L[a + 1]; if (!A || !B) continue;
    const dx = Math.abs(B.x - A.x) + Math.abs(B.zL - A.zL), K = clamp(Math.ceil(dx / (rc * 2.4)), 2, 18), sz = Math.max(rc * 3.4, dx / K * 1.5);
    if (n + 2 * K * M >= NSM) break;
    for (let j = 0; j < K; j++) {
      const u = j / K, x = lerp(A.x, B.x, u), tau = lerp(A.tau, B.tau, u), g = lerp(A.g, B.g, u), G = lerp(A.G, B.G, u), id = A.i * 32 + j;
      const fade = 0.22 * Math.pow(g, 0.7) * clamp(tau / 0.8, 0, 1) * smooth(g, GMIN, GMIN * 2.5);   // weich ausblenden, bevor der Wirbel zerfällt
      for (const sd of [-1, 1]) {
        const zc = sd < 0 ? lerp(A.zL, B.zL, u) : lerp(A.zR, B.zR, u), yc = sd < 0 ? lerp(A.yL, B.yL, u) : lerp(A.yR, B.yR, u);
        for (let m = 0; m < M; m++) {
          const hsh = hashf(id, m + (sd > 0 ? 50 : 0)), h2 = hashf(id + 7, m + 90), r = rc * (0.35 + 2.1 * hsh * hsh) * Math.sqrt(1 + tau / 30);
          const om = Math.min(2.6, G / (TAU * r * r) * (1 - Math.exp(-(r * r) / (rc * rc)))), an = TAU * (m / M + h2) + sd * om * tau, sn = Math.sin(an);
          smPos[n * 3] = x + (h2 - 0.5) * dx / K; smPos[n * 3 + 1] = Math.max(0.3, yc + r * sn); smPos[n * 3 + 2] = zc + r * Math.cos(an);
          smA[n] = fade * (0.7 + 0.6 * h2); smS[n] = sz * (0.75 + 0.5 * hsh) * Math.sqrt(1 + tau / 20); smB[n] = 0.72 + 0.28 * sn; n++;
        }
      }
    }
  }
  smGeo.setDrawRange(0, n); for (const k of ['position', 'aA', 'aS', 'aB']) smGeo.attributes[k].needsUpdate = true;
}

/* ---------- Querschnitt mit Pfeilen ---------- */
const CUT = new T.Group(); scene.add(CUT);
const cutPlane = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: 0x9fc4ff, transparent: true, opacity: 0.12, depthWrite: false, side: T.DoubleSide, toneMapped: false }));
cutPlane.rotation.y = Math.PI / 2; cutPlane.renderOrder = 28; CUT.add(cutPlane);
const cutFrame = tubes(1.6); cutFrame.renderOrder = 29; CUT.add(cutFrame);
const cutArr = tubes(2.2); cutArr.renderOrder = 32; CUT.add(cutArr);
const cutLab = label('tag', () => V(CUT.userData.x || 0, CUT.userData.top || 0, CUT.userData.zc || 0), () => CUT.visible, 2);
let cutInfo = null;
function buildCut(W, x, t) {
  cutInfo = null;
  const f = WK.stripNear(W, x, t); if (f < 0) { CUT.visible = false; return; }
  const i = Math.round(f), s = W.S[i]; if (!s || !s.run) { CUT.visible = false; return; }
  const v = WK.stripAt(W, i, t - s.tg); if (!v || v.G / W.base.G0 < GMIN) { CUT.visible = false; return; }
  const b = W.b, zc = (v.zL + v.zR) / 2, yc = (v.yL + v.yR) / 2, st = b / 6, rc = W.base.rc;
  const z0 = zc - 1.6 * b, z1 = zc + 1.6 * b, y0 = Math.max(0, yc - 0.9 * b), y1 = yc + 0.9 * b;
  CUT.visible = true; CUT.userData = { x: v.x, top: y1 + 2, zc };
  cutPlane.position.set(v.x, (y0 + y1) / 2, zc); cutPlane.scale.set(z1 - z0, y1 - y0, 1);
  tubeGeo([{ p: [V(v.x, y0, z0), V(v.x, y1, z0), V(v.x, y1, z1), V(v.x, y0, z1)], c: '#6b8fc7', a: 0.8, closed: true }], cutFrame.geometry);
  const L = [], vmax = v.G / (TAU * rc) * 0.7, k = st * 0.9 / Math.max(vmax * 0.35, 0.5);
  let wMid = 0, wOut = 0;
  for (let zz = z0 + st / 2; zz < z1; zz += st) for (let yy = y0 + st / 2; yy < y1; yy += st) {
    const [u, w] = WK.induced(v, rc, zz, yy), sp = Math.hypot(u, w); if (sp < 0.15) continue;
    const len = Math.min(st * 0.92, sp * k), dz = u / sp * len, dy = w / sp * len, a = V(v.x, yy - dy / 2, zz - dz / 2), e = V(v.x, yy + dy / 2, zz + dz / 2);
    const c = w < -Math.abs(u) * 0.35 ? C.down : w > Math.abs(u) * 0.35 ? C.up : '#7d8ea8', al = clamp(0.35 + sp / vmax, 0.35, 1);
    L.push({ p: [a, e], c, a: al });
    const hx = -dz * 0.35, hy = -dy * 0.35, nz = -dy * 0.22, ny = dz * 0.22;
    L.push({ p: [V(v.x, e.y + hy + ny, e.z + hx + nz), e, V(v.x, e.y + hy - ny, e.z + hx - nz)], c, a: al });
  }
  // Ab- und Aufwind: in der Mitte zwischen den Kernen und eine halbe Spannweite ausserhalb
  wMid = WK.induced(v, rc, zc, yc)[1]; wOut = WK.induced(v, rc, v.zR + b * 0.5, v.yR)[1];
  tubeGeo(L, cutArr.geometry);
  cutInfo = { v, tau: t - s.tg, g: v.G / W.base.G0, wMid, wOut, x: v.x };
  setLabel(cutLab, `Cross-section <small>${Math.round(t - s.tg)} s old · ${fpm(-wMid)} down in the middle</small>`, '#6b8fc7');
}

/* ---------- Microburst ---------- */
const MBG = new T.Group(); scene.add(MBG); MBG.visible = false;
const rainTex = cnvT(256, 256, (x, w, h) => { x.clearRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { const px = rnd() * w, py = rnd() * h, l = 18 + rnd() * 46; x.strokeStyle = `rgba(200,212,230,${0.1 + rnd() * 0.32})`; x.lineWidth = 0.6 + rnd() * 1.1; x.beginPath(); x.moveTo(px, py); x.lineTo(px - 3, py + l); x.stroke(); } });
rainTex.wrapS = rainTex.wrapT = T.RepeatWrapping;
const rainMat = new T.MeshBasicMaterial({ map: rainTex, color: 0xa9b8cc, vertexColors: true, transparent: true, opacity: 0.75, depthWrite: false, side: T.DoubleSide, toneMapped: false });
const CB = 1500;                                           // Wolkenbasis über dem Platz (m)
// Regenschacht: offener Kegelstumpf, oben in der Wolke und am Rand weich (Alpha pro Ecke, y von −0.5 bis 0.5)
function rainGeo(r0, r1, top, bot) {
  const g = new T.CylinderGeometry(r0, r1, 1, 64, 12, true), P = g.attributes.position, c = new Float32Array(P.count * 4);
  for (let i = 0; i < P.count; i++) { const y = P.getY(i) + 0.5; c.set([1, 1, 1, smooth(y, 0, bot) * (1 - smooth(y, top, 1))], i * 4); }
  g.setAttribute('color', new T.BufferAttribute(c, 4)); return g;
}
const rain = new T.Mesh(rainGeo(0.85, 1, 0.8, 0.02), rainMat); rain.renderOrder = 26; MBG.add(rain);
const rain2 = new T.Mesh(rainGeo(0.6, 1.2, 0.55, 0.01), rainMat.clone()); rain2.material.opacity = 0.42; rain2.renderOrder = 26; MBG.add(rain2);
// Gewitterwolke (Cumulonimbus) in Metern: dunkle Basis mit Wülsten, Turm, flacher Amboss in Windrichtung
// weiche Bäusche statt Kugeln (Dejan 16.12.2026): unten dunkelgrau, oben hell
// mit WebGL2 als Volumenwolke (Raymarching durch ein Dichtefeld, 38-volumenwolken.js), sonst Bäusche
const NCL = 300, CLW = makePuffWolken(T, { top: '#eef1f5', bottom: '#2f363f', fogColor: '#c9d6e4', fogDensity: 0, renderOrder: 25 }), cloud = new T.Group(); MBG.add(cloud);
let CLV = null;
function buildCloud(B) {
  const m = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), sc = new T.Vector3(), c = new T.Color(), dk = new T.Color(0x2c323c), lt = new T.Color(0xb3bac5);
  let n = 0, k = 0; const h = () => hashf(k++, 31), R = B.R, top = CB + 3200;
  const L = [], LV = [];
  const put = (x, y, z, r, sy) => { if (n >= NCL) return; n++;
    LV.push([x, y, z, r, r * Math.max(0.45, sy), r, 0.12 + 0.88 * Math.pow(clamp((y - CB) / (top - CB), 0, 1), 0.7), 0]);
    const l = 0.12 + 0.88 * Math.pow(clamp((y - CB) / (top - CB), 0, 1), 0.7);
    if (sy > 0.6) { L.push([x, y, z, r, l]); return; }
    // flache Teile (Basis, Amboss): zwei kleinere Bäusche nebeneinander statt eines plattgedrückten
    const rr = r * (0.45 + sy * 0.5), a = hashf(n, 7) * TAU;
    L.push([x + Math.cos(a) * r * 0.5, y, z + Math.sin(a) * r * 0.5, rr, l], [x - Math.cos(a) * r * 0.5, y, z - Math.sin(a) * r * 0.5, rr, l]); };
  for (let i = 0; i < 120; i++) { const a = h() * TAU, d = Math.sqrt(h()) * R * 1.9, r = R * (0.16 + 0.2 * h()); put(B.xc + Math.cos(a) * d, CB + r * 0.2 + h() * 90, B.zc + Math.sin(a) * d, r, 0.42); }
  for (let i = 0; i < 110; i++) { const f = h(), a = h() * TAU, d = Math.sqrt(h()) * R * (0.95 - 0.35 * f), r = R * (0.32 + 0.2 * h()) * (1 - 0.3 * f);
    put(B.xc - 250 + f * 500 + Math.cos(a) * d, CB + 250 + f * (top - CB - 600), B.zc + Math.sin(a) * d, r, 0.85); }
  for (let i = 0; i < 60; i++) { const a = h() * TAU, u = h(), d = Math.sqrt(h()), r = R * (0.35 + 0.2 * h());
    put(B.xc + 200 + u * R * 3.2 + Math.cos(a) * d * R * (0.7 + u), top - 250 + h() * 260, B.zc + Math.sin(a) * d * R * (1 + 0.8 * u), r, 0.28); }
  if (CLV) { cloud.remove(CLV.mesh); CLV.dispose(); CLV = null; }
  CLV = makeVolumenWolke(T, LV, { renderer, colorChunks: true, uniforms: { uTint: { value: new T.Color('#eef1f5') } } });
  if (CLV) { CLV.mesh.renderOrder = 25; cloud.remove(CLW.mesh); cloud.add(CLV.mesh); }
  else { CLW.set(L); cloud.add(CLW.mesh); }
}
// Strömungslinien in der Ebene der Flugbahn (vom Wolkenfuss hinunter und am Boden nach aussen) und Teilchen darauf
const flowT = tubes(1.6); flowT.renderOrder = 27; MBG.add(flowT);
const flowP = new T.Points(pointsGeo(400), smokeMat(0xd9c7a8)); flowP.frustumCulled = false; flowP.renderOrder = 27; MBG.add(flowP);
// Staubring: wo der Fallwind auf den Boden trifft, rollt die Böenfront nach aussen und wirbelt Staub auf
const NDU = 1400, dust = new T.Points(pointsGeo(NDU), smokeMat(0xb79a74)); dust.frustumCulled = false; dust.renderOrder = 25; MBG.add(dust);
const windT = tubes(2.6); windT.renderOrder = 33; scene.add(windT);
const pathAll = tubes(1.6); pathAll.renderOrder = 21; scene.add(pathAll);
const pathDone = tubes(3.4); pathDone.renderOrder = 22; scene.add(pathDone);
const mbLab = label('tag', () => V(MBG.userData.xc || 0, CB * 0.55, (MBG.userData.R || 0) * -0.9), () => MBG.visible, 3);
const FLOW = { lines: [], key: '' };
function buildBurst(B) {
  MBG.visible = !!B; windT.visible = !!B; if (!B) return;
  const key = B.xc + '/' + B.dv; if (FLOW.key === key) return; FLOW.key = key;
  MBG.userData = { xc: B.xc, zc: B.zc, R: B.R };
  rain.position.set(B.xc, CB / 2 + 60, B.zc); rain.scale.set(B.R * 0.72, CB + 120, B.R * 0.72);
  rain2.position.set(B.xc, 160, B.zc); rain2.scale.set(B.R * 1.1, 320, B.R * 1.1);
  rainTex.repeat.set(16, 5);
  buildCloud(B);
  // Strömungslinien: Start unter der Wolke, Schritt 1 s, in der Ebene z = zc (beidseits) und schräg dazu
  const lines = [];
  for (const ang of [0, Math.PI, Math.PI / 2, -Math.PI / 2, Math.PI / 4, -Math.PI / 4, 3 * Math.PI / 4, -3 * Math.PI / 4]) for (const r0 of [0.12, 0.3, 0.5, 0.7]) {
    let x = B.xc + Math.cos(ang) * r0 * B.R, z = B.zc + Math.sin(ang) * r0 * B.R, y = CB - 80; const p = [V(x, y, z)];
    for (let k = 0; k < 400; k++) { const w = WK.burstWind(B, x, y, z), dt = 2; x += w[0] * dt; y += w[1] * dt; z += w[2] * dt; if (y < 4) y = 4; p.push(V(x, y, z)); if (Math.hypot(x - B.xc, z - B.zc) > B.R * 2.6) break; }
    lines.push({ p, main: Math.abs(Math.sin(ang)) < 0.01 });
  }
  FLOW.lines = lines;
  tubeGeo(lines.filter(l => l.main).map(l => ({ p: l.p, c: '#a08660', a: 0.5, a1: 0.15 })), flowT.geometry);
  setLabel(mbLab, `Microburst <small>${(2 * B.R / 1000).toFixed(1)} km across · ${B.dv} kt from headwind to tailwind</small>`, '#7c3aed');
}
// Teilchen wandern auf den Strömungslinien, der Regen fällt, der Staubring läuft nach aussen (Zeit in s)
function animFlow(time) {
  if (!MBG.visible || !FLOW.lines.length) return;
  rainTex.offset.y = (time * 0.9) % 1;
  const g = flowP.geometry, pos = g.attributes.position.array, aA = g.attributes.aA.array, aS = g.attributes.aS.array; let n = 0;
  for (let li = 0; li < FLOW.lines.length && n + 10 <= 400; li++) { const p = FLOW.lines[li].p, L = p.length - 1;
    for (let j = 0; j < 10; j++) { const f = ((time * 0.6 + j / 10 * L + li * 3.7) % L), i = Math.floor(f), u = f - i, a = p[i], b = p[Math.min(L, i + 1)];
      pos[n * 3] = lerp(a.x, b.x, u); pos[n * 3 + 1] = lerp(a.y, b.y, u); pos[n * 3 + 2] = lerp(a.z, b.z, u);
      aA[n] = 0.5 * Math.sin(Math.PI * f / L); aS[n] = 38; n++; } }
  g.setDrawRange(0, n); g.attributes.position.needsUpdate = g.attributes.aA.needsUpdate = g.attributes.aS.needsUpdate = true;
  const B = MBG.userData, dg = dust.geometry, dp = dg.attributes.position.array, da = dg.attributes.aA.array, ds = dg.attributes.aS.array, db = dg.attributes.aB.array;
  for (let i = 0; i < NDU; i++) {
    const h1 = hashf(i, 3), h2 = hashf(i, 5), h3 = hashf(i, 9), f = (time * 0.035 + h1) % 1, a = h2 * TAU;
    const r = B.R * (0.45 + 1.7 * Math.pow(f, 0.8)) + (h3 - 0.5) * 140, roll = f * 5 + h3 * TAU, y = Math.max(2, (18 + 95 * f) * (0.5 + 0.5 * Math.sin(roll)) * (0.4 + h3));
    dp[i * 3] = B.xc + Math.cos(a) * r; dp[i * 3 + 1] = y; dp[i * 3 + 2] = B.zc + Math.sin(a) * r;
    da[i] = 0.3 * Math.sin(Math.PI * f) * (0.5 + h3); ds[i] = 70 + 150 * f; db[i] = 0.8 + 0.2 * Math.sin(roll);
  }
  dg.setDrawRange(0, NDU); for (const k of ['position', 'aA', 'aS', 'aB']) dg.attributes[k].needsUpdate = true;
}
// Pfeile für den Wind entlang der Flugbahn (alle 250 m): grün Gegenwind, rot Rückenwind, violett Abwind
function buildWindArrows(R) {
  const L = []; if (!R.B) { tubeGeo(L, windT.geometry); return; }
  let lastX = -1e9;
  for (const p of R.tr) {
    if (p.x - lastX < 250) continue; lastX = p.x;
    const sp = Math.hypot(p.wx, p.wy); if (sp < 1.2) continue;
    const k = 14, a = V(p.x, p.y + 8, p.z), e = V(p.x + p.wx * k, p.y + 8 + p.wy * k, p.z);
    const c = p.wy < -Math.abs(p.wx) * 0.8 ? C.dd : p.wx < 0 ? C.hw : C.tw, dx = e.x - a.x, dy = e.y - a.y;
    L.push({ p: [a, e], c, a: 0.95 }); L.push({ p: [V(e.x - dx * 0.25 - dy * 0.15, e.y - dy * 0.25 + dx * 0.15, p.z), e, V(e.x - dx * 0.25 + dy * 0.15, e.y - dy * 0.25 - dx * 0.15, p.z)], c, a: 0.95 });
  }
  tubeGeo(L, windT.geometry);
}
