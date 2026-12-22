// Flügelschnitt im Windkanal: Teile aus HL.geometry (Vorflügel, Hauptteil, Klappe, zweite Klappe), Rauchlinien aus dem Panelverfahren,
// die Luft durch die Spalte in Türkis, Ablösegebiet als Rauch, Druckfarben, Wollfäden, Auftrieb und Widerstand.
const SEC = group(TUN), WG = group(SEC);           // WG dreht mit dem Anstellwinkel
const CH = 6, TX = p => (p[0] - HL.PIV) * CH, TY = p => p[1] * CH;
const PC = { main: '#e8edf3', slat: '#12b8a4', flap: '#2f7de0', aft: '#8f55e8', sep: '#e0364b', slot: '#19e3d6', lift: '#16a34a', drag: '#e8590c' };
const partM = c => [mStd(c, { roughness: 0.42, metalness: 0.12, side: T.DoubleSide, envMapIntensity: 0.7 }), new T.MeshStandardMaterial({ color: lin(c).multiplyScalar(0.92), roughness: 0.6, metalness: 0.1, side: T.DoubleSide, envMapIntensity: 0.5 })];
const PM = { main: partM(PC.main), slat: partM(PC.slat), flap: partM(PC.flap), aft: partM(PC.aft), rail: [mStd('#5f6d7f', { metalness: 0.8, roughness: 0.35 }), mStd('#5f6d7f', { metalness: 0.8, roughness: 0.35 })] };
// gezeigte Lage läuft den Schaltern nach (Klappen fahren sichtbar aus)
const cur = { te: 'none', le: 'none', d: 0, k: 0, aoa: 6 };
let FL = null, FC = null, GEO = null;                 // Strömung, Vergleich ohne Klappen, gezeichnete Umrisse
const flowO = c => ({ te: c.d > 0.4 ? c.te : 'none', d: c.d > 0.4 ? Math.round(c.d * 2) / 2 : 0, le: c.k > 0.03 ? c.le : 'none', k: c.k > 0.03 ? Math.round(c.k * 20) / 20 : 0, aoa: Math.round(c.aoa * 2) / 2 });

/* ---------- Teile ---------- */
// Prisma aus einem Umriss, scharfe Kanten bleiben scharf (aus steuerung/src/js/40-kanal.js)
function prism(pts, z0, z1, mats, parent) {
  const n = pts.length, pos = [], nor = [], idx = [], N = pts.map((p, i) => { const q = pts[(i + 1) % n], d = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(d[0], d[1]) || 1; return [d[1] / l, -d[0] / l]; });
  let ar = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % n]; ar += p[0] * q[1] - q[0] * p[1]; }); const sg = ar > 0 ? 1 : -1;
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = N[(i + n - 1) % n], b = N[i], c = N[j], sm = (u, w) => { if (u[0] * w[0] + u[1] * w[1] < 0.75) return b; const v = [u[0] + w[0], u[1] + w[1]], l = Math.hypot(v[0], v[1]); return [v[0] / l, v[1] / l]; }, n0 = sm(a, b), n1 = sm(b, c), k = pos.length / 3;
    for (const [p, m, z] of [[pts[i], n0, z0], [pts[j], n1, z0], [pts[j], n1, z1], [pts[i], n0, z1]]) { pos.push(p[0], p[1], z); nor.push(m[0] * sg, m[1] * sg, 0); } idx.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx); mesh(g, mats[0], parent);
  mesh(new T.ShapeGeometry(new T.Shape(pts.map(p => new T.Vector2(p[0], p[1])))), mats[1], parent, [0, 0, z1]);
  const line = tubes(2); tubeGeo([{ p: pts.map(p => V(p[0], p[1], z1 + 0.01)), c: '#0b1422', a: 0.9, closed: true }], line.geometry); line.renderOrder = 7; parent.add(line);
}
const clean = P => P.filter((p, i) => { const q = P[(i + P.length - 1) % P.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.0008; });
let gKey = '';
function buildParts() {
  const c = cur, key = [c.te, c.le, c.d.toFixed(2), c.k.toFixed(3)].join(); if (key === gKey) return; gKey = key;
  WG.children.slice().forEach(o => { WG.remove(o); if (o.geometry) o.geometry.dispose(); if (o.material && o.material.uniforms) { const i = lineMats.indexOf(o.material); if (i >= 0) lineMats.splice(i, 1); o.material.dispose(); } });
  GEO = HL.geometry({ te: c.te, d: c.d, le: c.le, k: c.k, draw: true }); const z0 = ZB + 0.05, m = GEO.el.find(e => e.id === 'main');
  const put = (P, id) => prism(clean(P).map(p => [TX(p), TY(p)]), z0, ZF, PM[id], WG), rev = P => P.slice().reverse();
  let U = m.U, L = m.L, tail = null;
  if (c.te === 'plain') { const k = HL.NP; put(U.slice(-k).concat(rev(L.slice(-k))), 'flap'); U = U.slice(0, 1 - k); L = L.slice(0, 1 - k); }
  if (m.base) { const pl = L.slice(-11), a = c.d * DEG, n = [Math.sin(a) * 0.008, Math.cos(a) * 0.008]; put(pl.concat(rev(pl).map(p => [p[0] + n[0], p[1] + n[1]])), 'flap'); tail = rev(m.base.under).concat([m.base.hinge]); L = L.slice(0, -11); }
  if (m.cove) { tail = rev(m.cove); L = L.slice(0, -14); }
  if (c.le === 'droop') { const k = HL.ND; put(U.slice(0, k).concat(rev(L.slice(0, k))), 'slat'); U = U.slice(k - 1); L = L.slice(k - 1); }
  put(U.concat(tail || [], rev(L)), 'main');
  for (const e of GEO.el) if (e.id !== 'main') put(e.U.concat(rev(e.L)), e.id);
  if (GEO.krug) put(GEO.krug.P, 'slat');
  // Schienen: halten Klappe und Vorflügel
  const rail = (a, b, w) => { const dx = TX(b) - TX(a), dy = TY(b) - TY(a), l = Math.hypot(dx, dy); for (const z of [ZB + 1.6, ZF - 1.5]) mesh(new T.BoxGeometry(l, w, 0.12), PM.rail[0], WG, [(TX(a) + TX(b)) / 2, (TY(a) + TY(b)) / 2, z], [0, 0, Math.atan2(dy, dx)]); };
  const f = GEO.el.find(e => e.id === 'flap'), sl = GEO.el.find(e => e.id === 'slat'), mid = P => P[Math.floor(P.length * 0.55)];
  if (f && c.d > 2) { const p = mid(f.L), q = [HL.TE[c.te].xf - 0.06, HL.yL(HL.TE[c.te].xf - 0.06) + 0.012]; rail(q, [p[0], p[1] + 0.012], 0.12); }
  if (sl && c.k > 0.08) { const p = sl.L[Math.floor(sl.L.length * 0.62)]; rail([0.10, 0.012], [p[0] - 0.006, p[1]], 0.1); }
}
// Drehscheibe an der Rückwand, hält den Flügel
const DISC = group(SEC, [0, 0, ZB]);
mesh(new T.CylinderGeometry(3.75, 3.75, 0.06, 72), TM.navy, DISC, [0, 0, 0.01], [Math.PI / 2, 0, 0]); mesh(new T.TorusGeometry(3.75, 0.07, 10, 90), TM.steel, DISC, [0, 0, 0.04]);
for (let k = 0; k < 36; k++) { const a = k / 36 * TAU; mesh(new T.CylinderGeometry(0.05, 0.05, 0.05, 10), TM.steel, DISC, [3.5 * Math.cos(a), 3.5 * Math.sin(a), 0.06], [Math.PI / 2, 0, 0]); }

/* ---------- Rauchlinien ---------- */
const SMK = flowTubes(2.6, 1.0), SLT = flowTubes(5, 1.4); SEC.add(SMK, SLT); SMK.renderOrder = 6; SLT.renderOrder = 7; SMK.material.uniforms.uB.value = 0.5; SLT.material.uniforms.uB.value = 0.6;
const SEEDS = [-0.62, -0.46, -0.33, -0.23, -0.155, -0.1, -0.055, -0.018, 0.018, 0.05, 0.085, 0.125, 0.175, 0.235, 0.31, 0.4, 0.51, 0.64, 0.8];
// Linie abschneiden, sobald sie in einem Teil steckt (feine Spalte, Kanten)
const cutIn = P => { const i = P.findIndex(p => FL.poly.some(Q => HL.inside(Q, p[0], p[1]))); return i < 0 ? P : P.slice(0, i); };
const toV = (P, z) => P.map(q => V(TX(q), TY(q), z)).filter(q => Math.abs(q.y) < 5.1);
const lenV = P => { let s = 0; for (let k = 1; k < P.length; k++) s += P[k].distanceTo(P[k - 1]); return s; };
function buildSmoke() {
  const L = [], M2 = [], sol = FL.sol;
  // Höhe, aus der der Staupunkt angeströmt wird: von der vordersten Nase aus rückwärts
  let nose = [9, 0]; for (const Q of FL.poly) for (const p of Q) if (p[0] < nose[0]) nose = p;
  const back = HL.stream(sol, nose[0] - 0.03, nose[1] - 0.01, -1.35, 0.03, -1), y0 = back[back.length - 1][1];
  SEEDS.forEach((s, i) => {
    const P = toV(cutIn(HL.stream(sol, -1.35, y0 + s, 2.45, 0.032)), ZF + 0.05); if (P.length < 4) return;
    const n = lenV(P) / 1.7; L.push({ p: P, c: '#ffffff', a: 0.9, a1: 0.55, dash: n }); if (i % 2 === 0) L.push({ p: P.map(q => V(q.x, q.y, -1.1)), c: '#bcd3ee', a: 0.22, a1: 0.08, dash: n });
  });
  // Luft durch jeden offenen Spalt, nach vorn und hinten verfolgt
  SLP.length = 0;
  for (const s of FL.g.slots) {
    if (s.shut) continue; const w = Math.hypot(s.a[0] - s.b[0], s.a[1] - s.b[1]); if (w < 0.004) continue;
    const m = HL.toT([(s.a[0] + s.b[0]) / 2, (s.a[1] + s.b[1]) / 2], FL.o.aoa * DEG); if (FL.poly.some(Q => HL.inside(Q, m[0], m[1]))) continue;
    const up = HL.stream(sol, m[0], m[1], -1.35, 0.016, -1), dn = HL.stream(sol, m[0], m[1], 2.45, 0.02), cut = P => { const i = P.findIndex((p, k) => k > 3 && FL.poly.some(Q => HL.inside(Q, p[0], p[1]))); return i < 0 ? P : P.slice(0, i); };
    const P = toV(cut(up).reverse().concat(cut(dn).slice(1)), ZF + 0.07); if (P.length < 4) continue;
    M2.push({ p: P, c: PC.slot, a: 0.98, a1: 0.7, dash: lenV(P) / 1.5 }); SLP.push({ id: s.id, p: V(TX(m), TY(m), ZF + 0.1) });
  }
  tubeGeo(L, SMK.geometry); tubeGeo(M2, SLT.geometry); SLT.visible = M2.length > 0;
}
const SLP = [];

/* ---------- Ablösegebiet: Rauch und Teilchen, die unten nach vorne laufen ---------- */
const SEPM = new T.Mesh(new T.BufferGeometry(), smokeMat(0.92, 1)), SEPB = new T.Mesh(new T.BufferGeometry(), smokeMat(0.2, 1));
SEPM.frustumCulled = SEPB.frustumCulled = false; SEPM.renderOrder = 5; SEPB.renderOrder = 4; SEC.add(SEPB, SEPM);
let RG = null;                                        // at(u, v) → [x, y]
const polyY = P => x => { for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const a = P[i - 1], b = P[i], u = clamp((x - a[0]) / (b[0] - a[0] || 1e-9), 0, 1); return a[1] + (b[1] - a[1]) * u; } return P[P.length - 1][1]; };
function sepRegion() {
  RG = null; const s = FL.sep; if (!s) return;
  const E = FL.E[FL.g.el.findIndex(e => e.id === 'main')], base = FL.g.el.find(e => e.id === 'main').base, yT = polyY(s.top), yB = polyY(s.bot), xT = s.bot[0][0], xU = s.teU[0];
  if (base && FL.fx >= 0.93) {                       // Spreizklappe: der Raum zwischen Flügel und Platte gehört dazu
    const tr = p => HL.toT(p, FL.o.aoa * DEG), un = polyY(base.under.map(tr)), pl = polyY(base.plate.map(tr)), x0 = tr(base.hinge)[0] + 0.02;
    RG = { x0, x1: s.e[0], at: (u, v) => { const x = lerp(x0, s.e[0], u), t = x < xU ? un(x) : yT(x), b = x < xT ? pl(x) : yB(x); return [x, lerp(Math.min(b, t), t, v)]; } };
  } else { const x0 = s.top[0][0], x1 = s.e[0]; RG = { x0, x1, at: (u, v) => { const x = lerp(x0, x1, u), t = yT(x), b = x < xT ? HL.yOn(E.U, x) : yB(x); return [x, lerp(Math.min(b, t), t, v)]; } }; }
}
const NR = 170, RDT = dots(NR, 4.2); SEC.add(RDT); RDT.renderOrder = 8;
function buildSep() {
  sepRegion(); const on = !!RG; SEPM.visible = SEPB.visible = RDT.visible = on; if (!on) return;
  const at = (s, u, v) => { const p = RG.at(u, v); return [TX(p), TY(p), s.z]; }, fade = u => smooth(u, 0, 0.05) * (1 - smooth(u, 0.6, 1));
  smokeStrip(SEPM.geometry, [{ n: 44, z: ZF + 0.02 }], 10, at, fade);
  smokeStrip(SEPB.geometry, [...Array(9)].map((_, k) => ({ n: 26, z: ZB + 0.5 + k * 0.72 })), 7, at, fade);
}
const RST = [...Array(NR)].map((_, i) => ({ u: hash(i) * 0.75 + 0.06, a: hash(i + 500) * TAU, r: 0.14 + 0.32 * hash(i + 900), w: 0.7 + 0.8 * hash(i + 77) }));
function stepSep(dt) {
  if (!RG) return; const p = RDT.geometry.attributes.position, c = RDT.geometry.attributes.color, z = RDT.geometry.attributes.aS, big = clamp((RG.x1 - RG.x0) / 1.2, 0.3, 1);
  RST.forEach((q, i) => { q.a += dt * q.w * 2.2 / big; q.u += dt * 0.05; if (q.u > 0.82) q.u = 0.05; const u = clamp(q.u + 0.12 * Math.sin(q.a) * q.r * 2, 0.02, 0.95), v = clamp(0.5 + q.r * Math.cos(q.a) * 1.3, 0.04, 0.93), P = RG.at(u, v); p.setXYZ(i, TX(P), TY(P), ZF + 0.07); const b = v < 0.42; c.setXYZ(i, 1, b ? 0.86 : 0.55, b ? 0.45 : 0.58); z.setX(i, 0.9 * Math.min(1, (0.9 - q.u) * 5)); });
  p.needsUpdate = c.needsUpdate = z.needsUpdate = true;
}

/* ---------- Druckfarben hinter der Stirnseite ---------- */
const PW = 132, PH = 84, prTex = canvasTex(PW, PH), PB = { x0: -1.0, x1: 1.9, y0: -0.82, y1: 0.82 };
const PRM = mesh(new T.PlaneGeometry((PB.x1 - PB.x0) * CH, (PB.y1 - PB.y0) * CH), new T.MeshBasicMaterial({ map: prTex.t, transparent: true, depthWrite: false, toneMapped: false }), SEC, [((PB.x0 + PB.x1) / 2 - HL.PIV) * CH, 0, ZF - 0.02]); PRM.renderOrder = 3; prTex.t.minFilter = T.LinearFilter; prTex.t.generateMipmaps = false;
let prKey = null;
function buildPres() {
  PRM.visible = S.press; if (!S.press || prKey === FL) return; prKey = FL;
  const im = prTex.g.createImageData(PW, PH), v = [0, 0], B = FL.sol.bodies, G = new Float32Array(PW * PH);
  for (let j = 0; j < PH; j++) for (let i = 0; i < PW; i++) { const x = lerp(PB.x0, PB.x1, (i + 0.5) / PW), y = lerp(PB.y1, PB.y0, (j + 0.5) / PH), o = j * PW + i; if (B.some(P => HL.inside(P, x, y))) G[o] = FL.sep && !FL.poly.some(P => HL.inside(P, x, y)) ? -0.5 : NaN; else { FL.sol.vel(x, y, v); G[o] = Math.max(-6, 1 - v[0] * v[0] - v[1] * v[1]); } }
  // im Profil den nächsten Wert darüber oder darunter, sonst fransen die Ränder aus
  for (let i = 0; i < PW; i++) for (let j = 1, a = -1; j < PH; j++) { const n = Number.isNaN(G[j * PW + i]); if (n && a < 0) a = j; if (!n && a >= 0) { for (let k = a; k < j; k++) G[k * PW + i] = G[(k - a < (j - a) / 2 ? a - 1 : j) * PW + i]; a = -1; } }
  for (let j = 0; j < PH; j++) for (let i = 0; i < PW; i++) { const o = (j * PW + i) * 4, cp = G[j * PW + i], c = presRGB(cp / 1.5), e = smooth(Math.min(i, PW - 1 - i) / PW, 0, 0.1) * smooth(Math.min(j, PH - 1 - j) / PH, 0, 0.12); im.data[o] = c[0] * 255; im.data[o + 1] = c[1] * 255; im.data[o + 2] = c[2] * 255; im.data[o + 3] = 215 * e * clamp(Math.abs(cp) * 4, 0, 1); }
  prTex.g.putImageData(im, 0, 0); prTex.t.needsUpdate = true;
}

/* ---------- Wollfäden ---------- */
const TZ = 9, TXN = 14, TUF = tufts(TZ * TXN, SEC); let tph = 0;
function onLine(U, f) { let tot = 0; const c = [0]; for (let i = 1; i < U.length; i++) { tot += Math.hypot(U[i][0] - U[i - 1][0], U[i][1] - U[i - 1][1]); c.push(tot); } const w = f * tot; let i = 1; while (i < U.length - 1 && c[i] < w) i++; const a = U[i - 1], b = U[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = clamp((w - c[i - 1]) / (c[i] - c[i - 1] || 1), 0, 1), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { p: [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], t, n: [-t[1], t[0]] }; }
let TPT = [];
function placeTufts() { TPT = []; const m = FL.E.find(e => e.id === 'main'), f = FL.E.filter(e => e.id === 'flap' || e.id === 'aft'), nf = f.length ? 2 * f.length : 0, sx = FL.sep && FL.fx < 0.93 ? FL.sep.p[0] : 9; for (let i = 0; i < TXN - nf; i++) TPT.push([onLine(m.U, 0.06 + 0.9 * i / (TXN - nf - 1)), 0]); f.forEach(e => [0.35, 0.75].forEach(u => TPT.push([onLine(e.U, u), 1]))); TPT.forEach(q => { q[2] = !q[1] && q[0].p[0] > sx; }); }
function stepTufts() {
  TUF.visible = S.tufts; if (!S.tufts || !FL) return;
  TPT.forEach(([o, , sp], i) => { for (let k = 0; k < TZ; k++) { const id = i * TZ + k, z = ZB + 0.7 + (ZF - ZB - 1.1) * k / (TZ - 1), r = hash(id);
    if (sp) { const a = Math.sin(tph * (5 + 3 * r) + r * 40) + 0.7 * Math.sin(tph * (11 + 5 * r) + r * 90), b = Math.sin(tph * (6 + 4 * r) + r * 70), x = -0.5 + 0.48 * a, y = 0.55 + 0.35 * b; _d.set(x * o.t[0] + y * o.n[0], x * o.t[1] + y * o.n[1], 0.63 * b); }
    else _d.set(o.t[0] + o.n[0] * 0.05, o.t[1] + o.n[1] * 0.05, 0.08 * Math.sin(tph * (9 + 4 * r) + r * 30));
    setTuft(TUF, id, _p.set(TX(o.p) + o.n[0] * 0.02, TY(o.p) + o.n[1] * 0.02, z), _d, 0.34, sp ? '#8d0013' : '#06101f'); } });
  TUF.instanceMatrix.needsUpdate = true; TUF.instanceColor.needsUpdate = true;
}

/* ---------- Auftrieb und Widerstand am Druckpunkt ---------- */
const liftA = arrow(PC.lift, 0.075), dragA = arrow(PC.drag, 0.07); SEC.add(liftA, dragA); [liftA, dragA].forEach(a => a.traverse(o => { o.renderOrder = 9; }));
const LFT = V(0, 0, 0), LK = 1.15;
function placeForces() {
  const far = S.view !== 'te' && S.view !== 'le';   // in den Nahansichten stören die Pfeile
  const p = HL.toT([FL.xcp, HL.yc(clamp(FL.xcp, 0, 1))], FL.o.aoa * DEG); LFT.set(TX(p), TY(p), ZF + 0.16);
  liftA.set(LFT, V(0, FL.cl >= 0 ? 1 : -1, 0), S.arrows && far ? Math.abs(FL.cl) * LK + 0.05 : 0); dragA.set(LFT, V(1, 0, 0), S.arrows && far ? FL.cd * 9 + 0.12 : 0);
}

/* ---------- Ablauf ---------- */
let flKey = '', flWait = 0;
function solve() {
  const o = flowO(cur), key = [o.te, o.d, o.le, o.k, o.aoa].join('|'); if (key === flKey) return; flKey = key;
  FL = HL.flow(o); FC = HL.coeffs({ te: 'none', le: 'none', aoa: o.aoa }); if (!FL.poly) FL.poly = FL.E.map(e => e.U.concat(e.L.slice().reverse()));
  buildSmoke(); buildSep(); placeTufts(); uiDirty = true; lastPanel = 0;
}
const moving = () => Math.abs(cur.d - wantD()) > 0.01 || Math.abs(cur.k - wantK()) > 0.001 || Math.abs(cur.aoa - S.aoa) > 0.01;
const wantD = () => S.te === 'none' ? 0 : S.d, wantK = () => S.le === 'none' ? 0 : S.k;
function secPlace(dt, snap) {
  tph += dt; const go = (v, t, r) => snap ? t : v + clamp(t - v, -r * dt, r * dt);
  // andere Bauart: erst einfahren, dann die neue ausfahren
  if (cur.te !== S.te) { cur.d = S.te === 'none' && !snap ? go(cur.d, 0, 45) : 0; if (cur.d < 0.01) { cur.d = 0; cur.te = S.te; } } else cur.d = go(cur.d, wantD(), 22);
  if (cur.le !== S.le) { cur.k = S.le === 'none' && !snap ? go(cur.k, 0, 1.4) : 0; if (cur.k < 0.001) { cur.k = 0; cur.le = S.le; } } else cur.k = go(cur.k, wantK(), 0.8);
  cur.aoa = go(cur.aoa, S.aoa, 14);
  buildParts(); WG.rotation.z = DISC.rotation.z = -cur.aoa * DEG;
  if ((flWait -= dt) <= 0 || snap || !moving()) { solve(); flWait = 0.12; }
  if (!moving() || snap) buildPres(); else PRM.visible = S.press && prKey === FL;
  placeForces(); SMK.material.uniforms.uSp.value = 1.1; SLT.material.uniforms.uSp.value = 1.6; stepSep(dt); stepTufts();
  // Buffeting: der abgelöste Nachlauf schüttelt den Flügel
  const b = smooth(1 - FL.f, 0.3, 0.8); SEC.position.y = b ? (Math.sin(tph * 41) * 0.02 + Math.sin(tph * 27) * 0.014) * b : 0;
}
