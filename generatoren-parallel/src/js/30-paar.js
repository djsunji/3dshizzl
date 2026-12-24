// Zwei Drehstromgeneratoren von vorne, darüber Schütze, Synchronlampen und Sammelschiene, in der Mitte Synchronoskop oder Lastanzeigen.
// Zweipolige Lehrmaschinen: eine Umdrehung = eine Schwingung. Läuferwinkel = Phase von A.
const PAIR = group(scene), GX = 3.3, GC = [SRC.g1, SRC.g2], CF2 = '#16b8a6';
const gmat = (c, k) => mStd(c, { roughness: 0.42, metalness: 0.1, emissive: c, emissiveIntensity: k === undefined ? 0.35 : k });
// Kreisbogen als flaches Band, das sich ändern lässt (Winkel in Grad, gegen den Uhrzeigersinn)
function sector(par, r0, r1, z, mat) {
  const n = 40, p = new Float32Array((n + 1) * 6), g = new T.BufferGeometry(), idx = []; for (let i = 0; i < n; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setIndex(idx);
  const m = new T.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 7; par.add(m); m.set = (a, b) => { for (let i = 0; i <= n; i++) { const x = lerp(a, b, i / n) * DEG; p.set([r0 * Math.cos(x), r0 * Math.sin(x), z, r1 * Math.cos(x), r1 * Math.sin(x), z], i * 6); } g.attributes.position.needsUpdate = true; m.visible = Math.abs(b - a) > 0.4; }; return m;
}
function needle(par, col, z, r, ghost) {
  const g = group(par, [0, 0, z]), m = ghost ? new T.MeshBasicMaterial({ color: lin(col), transparent: true, opacity: 0.72, depthWrite: false, toneMapped: false }) : gmat(col, 0.5), a = rbox(g, r - 0.2, 0.085, 0.05, m, [(r - 0.2) / 2, 0, 0], null, 0.03, 0.015), h = mesh(new T.ConeGeometry(0.13, 0.3, 4), m, g, [r - 0.15, 0, 0], [0, 0, -Math.PI / 2]); h.scale.z = 0.35; if (ghost) { a.renderOrder = h.renderOrder = 8; a.castShadow = h.castShadow = false; } g.m = m; return g;
}
const RISE = k => (k - 1) * 0.36;
function makeGen(i) {
  const o = { i, x: (i ? 1 : -1) * GX }, G = group(PAIR, [o.x, 0, 0]); o.G = G; const L = 1.3;
  /* Ständer: Blechpaket mit 24 Nuten, sechs Wicklungsbündel */
  laminate(G, ringShape(1.0, 1.5, 24, 0.27), L, 18); o.ph = PHM.map(m => m.clone()); const w = TAU / 24;
  for (let k = 0; k < 24; k++) { const b = BELT[Math.floor(((k + 2) % 24) / 4)], a = k * w + w / 2 + Math.PI / 2, c = [1.13 * Math.cos(a), 1.13 * Math.sin(a)]; rod(G, [...c, -L / 2 - 0.12], [...c, L / 2 + 0.1], 0.055, o.ph[b[0]], 10); }
  for (let k = 0; k < 12; k++) { const kk = (k + 22) % 24, b = BELT[Math.floor(((kk + 2) % 24) / 4)][0], a0 = kk * w + w / 2 + Math.PI / 2, p = []; for (let j = 0; j <= 24; j++) { const u = j / 24, r = 1.13 + (0.1 + 0.055 * (k % 4)) * Math.sin(u * Math.PI), a = a0 + u * Math.PI; p.push(V(r * Math.cos(a), r * Math.sin(a), L / 2 + 0.1 + (0.05 + 0.08 * b) * Math.sin(u * Math.PI))); } hose(G, new T.CatmullRomCurve3(p), 0.034, o.ph[b]); }
  /* Gehäuse mit farbigem Ring, dahinter der Antrieb mit konstanter Drehzahl */
  const ring = (ri, ro, z0, z1, m) => add(G, rev([[ri, z0], [ro, z0], [ro, z1], [ri, z1]], m, { seg: 72 }), null, [Math.PI / 2, 0, 0]); ring(1.5, 1.62, -0.72, 0.68, MATS.cast); o.rim = gmat(GC[i], 0.3); ring(1.47, 1.68, 0.68, 0.78, o.rim);
  add(G, rev([[0, -2.5], [0.55, -2.5], [0.95, -2.3], [1.15, -2.0], [1.15, -1.0], [1.35, -0.8], [1.35, -0.72], [0, -0.72]], mStd('#77828e', { metalness: 0.65, roughness: 0.4 }), { seg: 64 }), null, [Math.PI / 2, 0, 0]); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; rod(G, [1.25 * Math.cos(a), 1.25 * Math.sin(a), -0.74], [1.25 * Math.cos(a), 1.25 * Math.sin(a), -0.62], 0.05, MATS.bolt, 6); }
  for (const s of [-1, 1]) rbox(G, 0.5, 0.75, 1.5, MATS.cast, [s * 0.95, -1.72, -0.2], null, 0.08, 0.03);
  /* Läufer: Nordpol rot, Südpol blau, Feldwicklung aus Kupfer */
  const Ro = group(G); o.rot = Ro; const s = new T.Shape(), arc = 52 * DEG, r = 0.95, q = []; for (const e of [0, Math.PI]) { const f = (x, y) => q.push([x * Math.cos(e) - y * Math.sin(e), x * Math.sin(e) + y * Math.cos(e)]); f(0.3, -0.27); f(0.5, -0.27); f((r - 0.2) * Math.cos(arc), -(r - 0.2) * Math.sin(arc)); for (let k = 0; k <= 14; k++) { const a = lerp(-arc, arc, k / 14); f(r * Math.cos(a), r * Math.sin(a)); } f((r - 0.2) * Math.cos(arc), (r - 0.2) * Math.sin(arc)); f(0.5, 0.27); f(0.3, 0.27); } q.forEach((p, k) => k ? s.lineTo(...p) : s.moveTo(...p)); laminate(Ro, s, L, 16, MATS.iron);
  o.cu = MATS.copper.clone(); o.cu.emissive = lin('#ff7a10'); o.cu.emissiveIntensity = 0; for (const e of [0, 1]) { const g = group(Ro); g.rotation.z = e * Math.PI; const c = coil(0.56, L, 4, 0.3, 0.035, o.cu, { layers: 2 }); c.rotation.z = -Math.PI / 2; c.position.x = 0.42; g.add(c); const m = e ? MATS.south : MATS.north; add(g, rev([[r - 0.12, -L / 2 - 0.02], [r + 0.012, -L / 2 - 0.02], [r + 0.012, L / 2 + 0.02], [r - 0.12, L / 2 + 0.02]], m, { a0: LATO(-51), len: 102 * DEG, cut: m, seg: 72 }), null, [Math.PI / 2, 0, 0]); text(g, e ? 'S' : 'N', 0.24, 0.24, [0.835, 0, L / 2 + 0.035], [0, 0, -Math.PI / 2], { fs: 1 }); }
  rod(Ro, [0, 0, -0.7], [0, 0, L / 2 + 0.24], 0.16, MATS.shaft, 28);
  o.nd = needle(Ro, GC[i], L / 2 + 0.26, 1.34); o.gh = needle(G, i ? GC[0] : CF2, L / 2 + 0.33, 1.34, true); o.gh.m.color.copy(lin(i ? GC[0] : CF2)); o.sec = sector(G, 0.45, 1.3, L / 2 + 0.3, new T.MeshBasicMaterial({ color: lin('#ffc233'), transparent: true, opacity: 0.42, side: T.DoubleSide, depthWrite: false, toneMapped: false }));
  /* Drehmoment am Antrieb: Bogenpfeil um das Gehäuse, so lang wie das Moment */
  o.tm = gmat('#8b5cf6', 0.4); const pts = [], a0 = -112; for (let k = 0; k <= 90; k++) { const a = (a0 + k * 2.4) * DEG; pts.push(V(1.86 * Math.cos(a), 1.86 * Math.sin(a), 0.72)); } const tg = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 90, 0.055, 10); o.tq = new T.Mesh(tg, o.tm); o.tq.frustumCulled = false; G.add(o.tq); o.th = mesh(new T.ConeGeometry(0.15, 0.34, 18), o.tm, G);
  // t: Anteil vom Nennmoment; negativ: der Generator zieht als Motor am Antrieb
  o.torque = t => { const v = clamp(Math.abs(t), 0, 1.35), n = Math.round(v / 1.35 * 86), neg = t < 0, on = v > 0.015; o.tq.visible = o.th.visible = on; if (!on) return; const c = neg ? SRC.bad : '#8b5cf6'; if (o.tc !== c) { o.tc = c; o.tm.color.copy(lin(c)); o.tm.emissive.copy(lin(c)); } const m = Math.max(5, n); tg.setDrawRange(neg ? (90 - m) * 60 : 0, m * 60); const a = neg ? a0 + (90 - m) * 2.4 - 3 : a0 + m * 2.4 + 3; o.th.position.set(1.86 * Math.cos(a * DEG), 1.86 * Math.sin(a * DEG), 0.72); o.th.rotation.z = (neg ? a + 180 : a) * DEG; };
  /* Kabel zum Schütz und weiter zur Schiene */
  const W = (p, k) => wire(PAIR, p, 0.05, PHM[k], 0.2); o.up = cur(PAIR, [0, 1, 2].map(k => W([[o.x + RISE(k), 1.55, 0.25], [o.x + RISE(k), 1.9, 0.3], [o.x + RISE(k), 2.36, 0.3]], k)), { size: 0.17 }); o.dn = cur(PAIR, [0, 1, 2].map(k => W([[o.x + RISE(k), 3.14, 0.3], [o.x + RISE(k), 3.62 + k * 0.26, 0.3], [o.x + RISE(k), 3.62 + k * 0.26, 0.05]], k)), { size: 0.17, sp: 1.1 });
  rbox(PAIR, 1.45, 0.24, 0.5, MATS.plastic, [o.x, 1.66, 0.12], null, 0.05, 0.03);
  /* Schütz mit drei Klingen */
  rbox(PAIR, 1.5, 1.2, 0.16, mStd('#2c343f', { roughness: 0.55, metalness: 0.2 }), [o.x, 2.75, 0.06], null, 0.08, 0.03); o.bl = [0, 1, 2].map(k => { for (const y of [2.42, 3.08]) add(PAIR, rev([[0, 0], [0.085, 0], [0.085, 0.17], [0, 0.17]], MATS.brass, { seg: 20 }), [o.x + RISE(k), y, 0.14], [Math.PI / 2, 0, 0]); const g = group(PAIR, [o.x + RISE(k), 2.42, 0.36]); rbox(g, 0.11, 0.76, 0.06, MATS.copper, [0, 0.33, 0], null, 0.03, 0.015); return g; }); o.kn = 0; o.lit = mStd('#1fb866', { emissive: '#1fb866', emissiveIntensity: 0 }); add(PAIR, rev([[0, 0], [0.09, 0], [0.09, 0.05], [0, 0.07]], o.lit, { seg: 20 }), [o.x + (i ? 0.62 : -0.62), 3.2, 0.14], [Math.PI / 2, 0, 0]);
  o.blade = u => { o.bl.forEach(g => { g.rotation.x = lerp(0.95, 0, u); }); o.lit.emissiveIntensity = u > 0.98 ? 1.2 : 0; }; o.blade(0); return o;
}
const LATO = a => (a + 90) * DEG;
const GEN = [makeGen(0), makeGen(1)];
/* Sammelschiene: drei Leisten, in der Mitte geht es hinunter zur Last */
const BUSM = PH.map(c => mStd(c, { roughness: 0.35, metalness: 0.45, emissive: c, emissiveIntensity: 0.12 })); for (let k = 0; k < 3; k++) rbox(PAIR, 9.4, 0.14, 0.12, BUSM[k], [0, 3.62 + k * 0.26, 0], null, 0.03, 0.02); for (const x of [-4.75, 4.75]) rbox(PAIR, 0.16, 0.95, 0.34, MATS.ceramic, [x, 3.88, -0.02], null, 0.05, 0.02);
const DOWN = k => (k - 1) * 0.17;                                                // zwischen den Säulen kW und kvar hindurch
const LOADW = cur(PAIR, [0, 1, 2].map(k => wire(PAIR, [[DOWN(k), 3.62 + k * 0.26, -0.08], [DOWN(k), 3.62 + k * 0.26, -0.55], [DOWN(k), 1.2, -0.75], [DOWN(k), -1.1, -0.7], [DOWN(k), -1.4, -0.3]], 0.045, PHM[k], 0.3)), { size: 0.13, sp: 1.1 });
/* Last: Kasten mit Küchenofen-Lampe, Pumpe */
const LOADB = group(PAIR, [0, -1.7, 0.1]); rbox(LOADB, 2.1, 0.8, 0.9, mStd('#3a4450', { roughness: 0.5, metalness: 0.2 }), [0, 0, -0.05], null, 0.08, 0.04); const LT = text(LOADB, 'LOAD', 0.95, 0.24, [-0.42, 0.17, 0.42], null, { fs: 1 }), LV = text(LOADB, '80 kW', 0.95, 0.24, [-0.42, -0.15, 0.42], null, { fs: 0.9, col: '#ffc861' }), LL = lamp(LOADB, [0.62, 0.02, 0.4], 0.52);
rbox(PAIR, 11.2, 0.18, 4.6, MATS.table, [0, -2.2, -0.55], null, 0.08, 0.05);

/* ---------- Synchronlampen über dem offenen Schütz 2 ---------- */
const LAMPS = group(PAIR), SL = [0, 1, 2].map(k => { const l = lamp(LAMPS, [0.32 + k * 0.62, 2.72, 0.2], 0.6); return l; }); rbox(LAMPS, 2.0, 0.92, 0.12, mStd('#2c343f', { roughness: 0.55, metalness: 0.2 }), [0.94, 2.72, 0.1], null, 0.08, 0.03);
/* ---------- Synchronoskop ---------- */
const DIAL = group(PAIR, [0, 0.55, 0.35]); {
  const c = canvasTex(512, 512), g = c.g; g.fillStyle = '#10151d'; g.beginPath(); g.arc(256, 256, 254, 0, TAU); g.fill(); g.lineCap = 'butt'; const ar = (a, b, col, w, r) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(256, 256, r, (a - 90) * DEG, (b - 90) * DEG); g.stroke(); }; ar(-30, 30, '#c98a12', 26, 222); ar(-10, 10, '#1fb866', 26, 222); g.strokeStyle = '#f4f6fa'; for (let a = 0; a < 360; a += 10) { g.save(); g.translate(256, 256); g.rotate(a * DEG); g.lineWidth = a % 30 ? 3 : 7; g.beginPath(); g.moveTo(0, -238); g.lineTo(0, a % 30 ? -218 : -204); g.stroke(); g.restore(); }
  g.fillStyle = '#f4f6fa'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 34px ${FONT}`; g.fillText('SLOW', 130, 330); g.fillText('FAST', 382, 330); g.font = `600 26px ${FONT}`; g.fillText('180°', 256, 436); g.fillText('90°', 422, 256); g.fillText('90°', 92, 256); g.lineWidth = 9; g.lineJoin = 'round'; for (const [x0, s] of [[130, -1], [382, 1]]) { g.beginPath(); g.moveTo(x0 - s * 34, 376); g.lineTo(x0 + s * 34, 376); g.moveTo(x0 + s * 14, 360); g.lineTo(x0 + s * 34, 376); g.lineTo(x0 + s * 14, 392); g.stroke(); } c.t.needsUpdate = true;
  add(DIAL, rev([[0, -0.3], [0.98, -0.3], [1.02, -0.26], [1.02, 0.02], [0.96, 0.06], [0.93, 0], [0, 0]], MATS.plastic, { seg: 72 }), null, [Math.PI / 2, 0, 0]); mesh(new T.CircleGeometry(0.93, 72), new T.MeshBasicMaterial({ map: c.t, toneMapped: false }), DIAL, [0, 0, 0.012]); rod(DIAL, [0, 0, -0.3], [0, -2.4, -0.55], 0.07, MATS.cast);
}
const DN = group(DIAL, [0, 0, 0.05]); { const m = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }); mesh(new T.BoxGeometry(0.05, 0.95, 0.02), m, DN, [0, 0.17, 0]); const h = mesh(new T.ConeGeometry(0.11, 0.24, 4), m, DN, [0, 0.72, 0]); h.scale.z = 0.2; add(DIAL, rev([[0, 0], [0.09, 0], [0.07, 0.07], [0, 0.07]], MATS.alu, { seg: 24 }), [0, 0, 0.04], [Math.PI / 2, 0, 0]); }
/* ---------- Lastanzeigen: vier Säulen, kW und kvar beider Generatoren ---------- */
const COLS = group(PAIR, [0, -0.95, 0.35]), COL = []; {
  rbox(COLS, 2.4, 0.3, 0.6, MATS.plastic, [0, -0.03, 0], null, 0.05, 0.03); const H = 2.35, x = [-0.9, -0.42, 0.42, 0.9]; COLS.H = H;
  x.forEach((px, k) => { const i = k % 2, g = group(COLS, [px, 0.45, 0]), gl = mesh(new T.CylinderGeometry(0.17, 0.17, H + 0.02, 28, 1, true), M.glass.clone(), g, [0, H / 2 - 0.45, 0]); gl.renderOrder = 6; const m = gmat(GC[i], 0.45), b = mesh(new T.CylinderGeometry(0.135, 0.135, 1, 28), m, g); for (const y of [-0.45, H - 0.45]) add(g, rev([[0, -0.03], [0.2, -0.03], [0.2, 0.03], [0, 0.03]], MATS.alu, { seg: 28 }), [0, y, 0]); add(g, rev([[0.165, -0.012], [0.185, -0.012], [0.185, 0.012], [0.165, 0.012]], MATS.bolt, { seg: 28 }), [0, 0, 0]);
    const t = text(COLS, '0', 0.52, 0.2, [px, H + 0.24, 0.05], null, { col: '#ffffff', bg: '#1b2532', fs: 1 }); COL.push({ b, m, t, v: 0, set(v) { this.v = v; const h = clamp(v / 100, -0.23, 1) * (H - 0.47); b.scale.y = Math.max(0.004, Math.abs(h)); b.position.y = h / 2; const bad = v < -1; const c = bad ? SRC.bad : GC[i]; if (this.c !== c) { this.c = c; m.color.copy(lin(c)); m.emissive.copy(lin(c)); } t.put(fmt(v)); } }); });
  COLS.tx = [text(COLS, 'kW', 0.8, 0.24, [-0.66, -0.02, 0.32], null, { fs: 1 }), text(COLS, 'kvar', 0.8, 0.24, [0.66, -0.02, 0.32], null, { fs: 1 })];
}
/* ---------- Oszilloskop über der Schiene: Phase A beider Generatoren ---------- */
SCOPE.scale.set(2.05, 1.08, 1); PAIR.add(SCOPE); SCOPE.position.set(0, 5.75, -0.2);
/* ---------- Lichtbogen und Funken am Schütz 2 ---------- */
const ARC = (function () {
  const g = group(PAIR, [GX, 2.8, 0.6]), sp = new T.Sprite(new T.SpriteMaterial({ map: GLOW, color: 0xbfe0ff, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); sp.renderOrder = 12; g.add(sp); const n = 70, im = new T.InstancedMesh(new T.BoxGeometry(0.035, 0.035, 0.16), new T.MeshBasicMaterial({ color: 0xffd27a, toneMapped: false }), n), P = [], O = new T.Object3D(); im.frustumCulled = false; g.add(im); for (let i = 0; i < n; i++) { const a = i * 2.39996, u = (i * 0.618) % 1; P.push({ x: ((i % 3) - 1) * 0.36, d: V(Math.cos(a) * (0.5 + u), 0.6 + 1.6 * u * Math.abs(Math.sin(a)), 0.7 + 1.1 * ((i * 0.37) % 1)), v: 1.8 + 2.4 * ((i * 0.77) % 1) }); }
  const L = new T.PointLight(0xbfe0ff, 0, 12, 1.6); g.add(L); let t = 9, k = 0; const o = { fire(s) { t = 0; k = s; }, stop() { t = 9; }, get t() { return t; }, step(dt) { t += dt; const a = t < 0.75 ? Math.pow(1 - t / 0.75, 1.6) * k : 0; sp.visible = L.visible = a > 0.004; sp.scale.setScalar(1.4 + 3.4 * a); sp.material.opacity = clamp(a * 1.3, 0, 1); L.intensity = 7 * a; const on = t < 1.5 && k > 0.45; im.visible = on; if (on) { P.forEach((p, i) => { const q = p.v * t; O.position.set(p.x + p.d.x * q, p.d.y * q - 3.2 * t * t, p.d.z * q); O.lookAt(V(p.x + p.d.x * q * 1.1, p.d.y * q * 1.1 - 6 * t * t, p.d.z * q * 1.1)); O.scale.setScalar(Math.max(0.001, k * (1 - t / 1.5))); O.updateMatrix(); im.setMatrixAt(i, O.matrix); }); im.instanceMatrix.needsUpdate = true; } } }; o.step(0); return o;
})();

/* ---------- Bild des Augenblicks ---------- */
// q: { a: Winkel von Generator 1, phi: Vorsprung von Generator 2, I: [Strom 1, Strom 2] (Anteil), S: Phasenlage, load, P, Q, fld: [..], tq: [..], d: [Lastwinkel 1, 2], shr }
function drawPair(q, dt) {
  GEN.forEach((o, i) => {
    const seq = i && !q.shr ? S.seq : 1, el = i ? q.a + q.phi : q.a, up = 90; o.rot.rotation.z = (up + (seq < 0 ? -el : el)) * DEG;
    const amp = q.I[i], lag = q.lag ? q.lag[i] : 0, I = [0, 1, 2].map(k => Math.cos((el - lag - (seq < 0 && k ? 360 - 120 * k : 120 * k)) * DEG) * amp); o.up.i = I; o.dn.i = I; o.ph.forEach((m, k) => { m.emissiveIntensity = 0.75 * Math.abs(Math.cos((el - (seq < 0 && k ? 360 - 120 * k : 120 * k)) * DEG)) * clamp(q.fld[i], 0.2, 1.5); });
    o.cu.emissiveIntensity = 0.12 + 0.42 * clamp(q.fld[i] - 0.5, 0, 1.6); o.torque(q.tq[i]); const want = i ? (q.on ? 1 : 0) : 1; o.kn = dt ? o.kn + clamp(want - o.kn, -dt * 9, dt * 9) : want; o.blade(o.kn);
    const gh = q.shr ? 90 + el - q.d[i] : 90 + (seq < 0 ? -q.a : q.a), me = up + (seq < 0 ? -el : el), show = q.shr ? S.view !== 'gb' && (i ? q.on : true) : !!i; o.gh.visible = show && seq > 0; o.gh.rotation.z = gh * DEG; if (i && o.ghs !== q.shr) { o.ghs = q.shr; o.gh.m.color.copy(lin(q.shr ? CF2 : GC[0])); } if (!show || seq < 0) o.sec.visible = false; else { const d = R.wrap(me - gh); o.sec.set(gh, gh + d); }
  });
  LOADW.i = [0, 1, 2].map(k => Math.cos((q.a - (q.shr ? 27 : 0) - 120 * k) * DEG) * q.load); DIAL.visible = LAMPS.visible = !q.shr; COLS.visible = q.shr; DN.rotation.z = -q.phi * DEG; const seen2 = !q.on && !q.shr; q.lamps.forEach((v, k) => SL[k].set(seen2 ? v * 0.8 : 0, dt || undefined)); LL.set(q.load > 0.02 ? q.bus * 0.85 : 0, dt); LV.put(fmt(q.kw) + ' kW');
  if (q.shr) { COL[0].set(q.P[0]); COL[1].set(q.P[1]); COL[2].set(q.Q[0]); COL[3].set(q.Q[1]); } ARC.step(dt);
}
