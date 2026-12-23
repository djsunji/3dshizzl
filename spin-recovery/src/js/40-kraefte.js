// Band der Flugbahn (Spur beider Flügelspitzen, Farbe nach Phase), Kraft je Flügelstreifen, Anströmung an beiden Flügeln,
// umlaufende Massen, Drehachse, Höhenleiter und Boden für «zu tief».
const PH3 = {}; for (const k in PHN) PH3[k] = new T.Color(PHN[k][1]);
const bandMat = new T.ShaderMaterial({ uniforms: { uT: { value: 0 }, uA: { value: 0.9 } }, side: T.DoubleSide, transparent: true, depthWrite: false,
  vertexShader: 'attribute vec3 aC; attribute float aT; varying vec3 vC; varying float vT; varying float vE; attribute float aE; void main(){ vC = aC; vT = aT; vE = aE; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform float uT; uniform float uA; varying vec3 vC; varying float vT; varying float vE; void main(){ float e = smoothstep(0.72, 0.94, abs(vE)); float a = vT <= uT ? mix(0.62, 1.0, e) : 0.26; gl_FragColor = vec4(mix(vC, vec3(1.0), e * 0.35), a * uA); }' });
const BANDS = new T.Group(); scene.add(BANDS);
let bandK = '';
// Band aus dem ganzen Ablauf; Breite = Spannweite in der gezeichneten Grösse
function buildBands() {
  const k = fleetId + '|' + KFAR.toFixed(2) + '|' + S.man; if (k === bandK) return; bandK = k; BANDS.children.slice().forEach(m => { BANDS.remove(m); m.geometry.dispose(); });
  if (S.man) return; for (const s of F) BANDS.add(bandOf(s.fl.L, t => PH3[phaseOf(s.fl, t)], KFAR * 0.0055));
}
function bandOf(L, col, w) {
  const n = L.length, st = 2, m = Math.floor((n - 1) / st) + 1, pos = new Float32Array(m * 6), c = new Float32Array(m * 6), tt = new Float32Array(m * 2), ee = new Float32Array(m * 2), ix = []; let i = 0;
  for (let j = 0; j < n; j += st, i++) { const x = L[j], R = matOf(x.Q), p = [HOME.x + x.E / 1000, x.h / 1000, HOME.z - x.N / 1000], r = [R[4], -R[7], -R[1]], q = col(x.t); for (const e of [0, 1]) { const g = e ? w : -w, o = i * 2 + e; for (let a = 0; a < 3; a++) pos[o * 3 + a] = p[a] + r[a] * g; c.set([q.r, q.g, q.b], o * 3); tt[o] = x.t; ee[o] = e ? 1 : -1; } if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('aC', new T.BufferAttribute(c, 3)); g.setAttribute('aT', new T.BufferAttribute(tt, 1)); g.setAttribute('aE', new T.BufferAttribute(ee, 1)); g.setIndex(ix); const M0 = new T.Mesh(g, bandMat); M0.frustumCulled = false; M0.renderOrder = 10; return M0;
}
/* ---------- nah am Flugzeug ---------- */
const WC = { ok: new T.Color('#22c55e'), st: new T.Color('#ff3b4a'), dn: '#ff5a6a', up: '#38a3ff', wind: '#7fd0ff', ax: '#ffe14a' };
const TIPS = tubes(2.4), HELP = tubes(2.6), AXIS = tubes(2.6), SPOT = tubes(1.6), LAD = tubes(2); for (const m of [TIPS, HELP, AXIS, SPOT, LAD]) { m.renderOrder = 12; scene.add(m); } HELP.material.depthTest = false; AXIS.renderOrder = 7;
const mkA = c => { const a = arrow(c, 0.05); a.userData.mat.color.multiplyScalar(0.62); a.userData.mat.emissiveIntensity = 0.32; a.userData.mat.envMapIntensity = 0.15; a.traverse(o => { if (o.material) { o.material.depthTest = false; o.material.transparent = true; o.renderOrder = 13; } }); a.visible = false; scene.add(a); return a; };
const STR = STRIPS.map(() => mkA('#22c55e')), WND = [mkA(WC.wind), mkA(WC.wind)], MAS = [mkA('#b266ff'), mkA('#b266ff')], VEC = [mkA('#ffe14a'), mkA('#ffffff')], TIPP = {}, SC = 0.001;
const DUMB = [0, 1].map(() => { const m = mesh(new T.CylinderGeometry(0.00033, 0.00033, 0.0005, 20), mStd('#b266ff', { emissive: new T.Color('#5b21b6'), emissiveIntensity: 0.4 }), scene); m.visible = false; return m; });
const loc = (s, v) => v.clone().applyQuaternion(s.g.quaternion).add(s.g.position);
function drawNear() {
  for (const a of [...STR, ...WND, ...MAS, ...DUMB, ...VEC]) a.visible = false; for (const k in TIPP) delete TIPP[k]; const nah = near(S.view), s = F[0]; HELP.visible = TIPS.visible = nah; AXIS.visible = nah && S.mass; if (!nah) return; const W = wings(s), L = [], wd = m => V(0, 0, 0).addScaledVector(s.f, m.x).addScaledVector(s.r, m.y).addScaledVector(s.u, -m.z);
  if (S.wing === 'force') W.strips.forEach((q, i) => { const f = Math.hypot(q.fx, q.fz), a = STR[i], d = wd({ x: q.fx, y: 0, z: q.fz }), len = f / 520 * 1.9 * SC; a.scale.setScalar(0.9 * SC); a.set(loc(s, wingAt(q.y)), d, len / (0.9 * SC)); a.userData.mat.color.copy(WC.ok).lerp(WC.st, q.s).multiplyScalar(0.62); a.userData.mat.emissive.copy(WC.ok).lerp(WC.st, q.s); if (i === 8) TIPP.fl = loc(s, wingAt(q.y)).addScaledVector(d.normalize(), len); if (i === 18) TIPP.fr = loc(s, wingAt(q.y)).addScaledVector(d.normalize(), len); });
  if (S.wing === 'flow') [-1, 1].forEach((g, i) => {
    const q = W.strips[g < 0 ? 7 : 17], y = g * 4.6, o = loc(s, wingAt(y)), a = q.a * DEG, len = 3.4 * SC, wv = V(0, 0, 0).addScaledVector(s.f, Math.cos(a)).addScaledVector(s.u, -Math.sin(a)), A = WND[i], from = o.clone().addScaledVector(wv, len);   // woher die Luft kommt
    A.scale.setScalar(SC); A.set(from, wv.clone().negate(), len / SC * 0.94); const arc = []; for (let j = 0; j <= 16; j++) { const b = a * j / 16; arc.push(o.clone().addScaledVector(s.f, Math.cos(b) * 2.2 * SC).addScaledVector(s.u, -Math.sin(b) * 2.2 * SC)); }
    const c = q.s > 0.5 ? '#ff5a6a' : '#22c55e'; L.push({ p: [o, o.clone().addScaledVector(s.f, 3.1 * SC)], c: '#ffffff', a: 0.95 }, { p: arc, c, a: 1 }); TIPP[g < 0 ? 'al' : 'ar'] = o.clone().addScaledVector(wv, 1.6 * SC).addScaledVector(s.f, 1.6 * SC); TIPP[g < 0 ? 'wl' : 'wr'] = from; });
  if (S.vec) {                                         // Nase und Flugweg, dazwischen der Anstellwinkel
    const o = s.g.position.clone(), x = s.x, pa = V(0, 0, 0).addScaledVector(s.f, x.u).addScaledVector(s.r, x.v).addScaledVector(s.u, -x.w).normalize(), arc = []; VEC[0].scale.setScalar(SC * 1.4); VEC[0].set(o, s.f, 9 / 1.4); VEC[1].scale.setScalar(SC * 1.4); VEC[1].set(o, pa, 9 / 1.4); for (let j = 0; j <= 20; j++) arc.push(o.clone().addScaledVector(s.f.clone().lerp(pa, j / 20).normalize(), 5 * SC)); L.push({ p: arc, c: '#ff5a6a', a: 1 });
    TIPP.nose = o.clone().addScaledVector(s.f, 9.3 * SC); TIPP.path = o.clone().addScaledVector(pa, 9.3 * SC); TIPP.alpha = arc[10];
  }
  if (S.mass) {                                        // Massen in Bug und Heck wollen von der Drehachse weg
    const up = V(0, 1, 0), ax = s.g.position.clone(), w = s.l.om * DEG; [2.4, -3.6].forEach((x, i) => { const p = loc(s, V(x * SC, 0, 0)), h = p.clone().sub(ax); h.y = 0; DUMB[i].position.copy(p); DUMB[i].quaternion.copy(s.g.quaternion); DUMB[i].visible = true; const f = w * w * h.length() / SC / G0 * 1.1; MAS[i].scale.setScalar(SC); MAS[i].set(p, h, Math.min(3.2, f)); if (f > 0.15) TIPP['m' + i] = p.clone().addScaledVector(h.normalize(), Math.min(3.2, f) * SC); });
    tubeGeo([{ p: [ax.clone().addScaledVector(up, 6 * SC), ax.clone().addScaledVector(up, -6 * SC)], c: WC.ax, a: 0.9 }], AXIS.geometry); TIPP.axis = ax.clone().addScaledVector(up, 5.6 * SC);
  }
  tubeGeo(L, HELP.geometry); TIPP.wingL = loc(s, wingAt(-5.2)); TIPP.wingR = loc(s, wingAt(5.2));
  // Spur der Flügelspitzen: die letzten 2.5 s
  if (S.trail) { const P = [[], []]; const H = S.man ? MAN.tr || [] : (() => { const f = s.fl, o = [], t1 = Math.min(S.t, f.dur); for (let t = Math.max(0, t1 - 2.5); t < t1; t += 0.05) o.push(at(f, t)); return o; })(); for (const x of H) { const R = matOf(x.Q), r = V(R[4], -R[7], -R[1]), p = V(HOME.x + x.E / 1000, x.h / 1000 + 0.0008, HOME.z - x.N / 1000); P[0].push(p.clone().addScaledVector(r, -0.0055)); P[1].push(p.addScaledVector(r, 0.0055)); } const d = s.l.om < -20 ? 0 : s.l.om > 20 ? 1 : -1; tubeGeo(P.filter(p => p.length > 1).map((p, i) => ({ p, c: d < 0 ? '#ffffff' : i === d ? WC.dn : WC.up, a: 0, a1: 0.95 })), TIPS.geometry); } else tubeGeo([], TIPS.geometry);
}
/* ---------- Höhenleiter neben der Bahn und Boden für «zu tief» ---------- */
const LADT = []; let LBOX = null;
function ladder() {
  LADT.length = 0; const L = []; LBOX = null; if (!S.man) { const b = boxAll(), x = b.x0 - KFAR * 0.011, top = Math.ceil(b.y1 / FTK / 100) * 100, bot = Math.floor(b.y0 / FTK / 100) * 100, z = HOME.z; L.push({ p: [V(x, Y(bot), z), V(x, Y(top), z)], c: '#ffffff', a: 0.9 }); for (let f = bot; f <= top; f += 100) { const g = f % 500 === 0, big = f % 1000 === 0; L.push({ p: [V(x, Y(f), z), V(x - (big ? 0.05 : g ? 0.035 : 0.015) * KFAR / 5, Y(f), z)], c: '#ffffff', a: 0.9 }); if (top - bot > 2600 ? big : g) LADT.push({ p: V(x - 0.055 * KFAR / 5, Y(f), z), f }); } LBOX = b; }
  tubeGeo(L, LAD.geometry);
}
function boxAll() { let x0 = 9, x1 = -99, y0 = 99, y1 = 0; for (const f of FL) for (let i = 0; i < f.L.length; i += 10) { const q = f.L[i], x = HOME.x + q.E / 1000, y = q.h / 1000; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { x0, x1, y0, y1 }; }
const FLOOR = mesh(new T.PlaneGeometry(1.5, 1.2, 1, 1).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying vec2 vP; void main(){ vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 vP; void main(){ vec2 g = abs(fract(vP * 20.0) - 0.5); float l = smoothstep(0.46, 0.49, max(g.x, g.y)); float e = 1.0 - smoothstep(0.35, 0.6, length(vP)); gl_FragColor = vec4(0.88, 0.16, 0.30, (0.30 + 0.5 * l) * e); }' }), scene); FLOOR.visible = false; FLOOR.renderOrder = 4;
