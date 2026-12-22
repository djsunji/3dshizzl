// Der Einschlag am Flugzeug: Ladungen, Leitblitze, Hauptentladung, wandernder Fusspunkt, Austritt. Und die statische Aufladung mit Korona.
const BOLT = { inn: band('bolt', '#8f8cff', { min: 9, w: 1.6, parent: ACG }), out: band('bolt', '#8f8cff', { min: 9, w: 1.6, parent: ACG }), li: band('bolt', '#a9a6ff', { min: 8, w: 1.4, parent: ACG, order: 9 }), lo: band('bolt', '#a9a6ff', { min: 8, w: 1.4, parent: ACG, order: 9 }) };
const FIELD = band('line', '#7fb4ff', { min: 1.4, w: 1, parent: ACG });
const FLL = new T.PointLight(0xcfd2ff, 0, 90, 1.6), FLO = new T.PointLight(0xcfd2ff, 0, 60, 1.6); scene.add(FLL, FLO);
const HOT = [glow('#d9d6ff', 5, ACG), glow('#d9d6ff', 4, ACG)];
const DIRS = { nose: [V(78, 92, 26), V(-88, -58, 46)], wing: [V(10, 70, 78), V(-30, -66, -62)], eng: [V(66, -70, 30), V(-46, 84, -22)] };
const ZS = { key: '', foot: -1, r: null };
// Plus und Minus auf der Haut: Punkte, von denen ein Anteil gezeigt wird
const signT = (() => { const c = canvasTex(128, 64), g = c.g; [['#e0364b', '+'], ['#1d6fe0', '−']].forEach(([k, s], i) => { g.fillStyle = k; g.beginPath(); g.arc(32 + i * 64, 32, 28, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(18 + i * 64, 32); g.lineTo(46 + i * 64, 32); if (!i) { g.moveTo(32, 18); g.lineTo(32, 46); } g.stroke(); void s; }); return c.t; })();
function signs(parent, L, size, o) {                                  // L: [{ p, q: 1 plus / 0 minus, r: Rang 0…1 }]
  const g = new T.BufferGeometry(), n = L.length, P = new Float32Array(n * 3), D = new Float32Array(n * 2); L.forEach((l, i) => { P.set([l.p.x, l.p.y, l.p.z], i * 3); D.set([l.q ? 0 : 0.5, l.r], i * 2); }); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('d', new T.BufferAttribute(D, 2));
  const m = new T.ShaderMaterial({ uniforms: { uS: { value: size }, uK: { value: 0 }, uPx: bandU.uPx, tS: { value: signT }, uMin: { value: (o && o.min) || 9 } }, transparent: true, depthWrite: false, depthTest: !(o && o.over), toneMapped: false,
    vertexShader: 'attribute vec2 d; uniform float uS, uK, uPx, uMin; varying float vX, vA; void main(){ vX = d.x; vA = clamp((uK - d.y) * 14.0, 0.0, 1.0); vec4 mv = modelViewMatrix * vec4(position, 1.0); mv.z += 0.2; gl_Position = projectionMatrix * mv; gl_PointSize = vA > 0.0 ? clamp(uS / (uPx * -mv.z), uMin, 26.0) * (0.6 + 0.4 * vA) : 0.0; }',
    fragmentShader: 'uniform sampler2D tS; varying float vX, vA; void main(){ vec4 c = texture2D(tS, vec2(vX + gl_PointCoord.x * 0.5, 1.0 - gl_PointCoord.y)); if (c.a < 0.1) discard; gl_FragColor = vec4(c.rgb, c.a * vA);\n#include <encodings_fragment>\n}' });
  const p = new T.Points(g, m); p.frustumCulled = false; p.renderOrder = 7; p.raycast = () => {}; parent.add(p); p.set = k => { m.uniforms.uK.value = k; p.visible = k > 0; }; p.set(0); return p;
}
// Polarisation: Plus dort, wo der Blitz zum Minus der Wolke geht, Minus am anderen Ende
const POL = {};
{
  const r = rng(31), both = (id, A, B) => { const L = []; A.forEach((p, i) => L.push({ p, q: 1, r: i / A.length * 0.9 })); B.forEach((p, i) => L.push({ p, q: 0, r: i / B.length * 0.9 })); POL[id] = signs(ACG, L, 0.42); };
  const nose = [], tail = [], tipR = [], tipL = [], e = A321.DIM.eng, eng = [], fin = [];
  for (let i = 0; i < 26; i++) { nose.push(fus(0.4 + 6.5 * Math.pow(i / 26, 1.5), r() * TAU, 0.1)); tail.push(i % 3 === 0 ? foil(SK.HT, 6.0 - 3.6 * i / 26, 0.95, 1, i % 2 ? 1 : -1) : fus(44 - 8 * Math.pow(i / 26, 1.4), r() * TAU, 0.1)); const u = 1 - i / 12; for (const [Q, sd] of [[tipR, 1], [tipL, -1]]) Q.push(u > 0 ? foil(SK.SD, u, 0.1 + 0.8 * r(), 1, sd) : foil(SK.W, 16.4 + u * 4, 0.1 + 0.8 * r(), 1, sd)); const a = r() * TAU; eng.push(V(OX - e.x + 0.4 - i * 0.06, e.y + Math.cos(a) * 1.38, e.z + Math.sin(a) * 1.38)); fin.push(finPt(6.35 - 3.4 * i / 26, 0.1 + 0.8 * r(), i % 2 ? 1 : -1)); }
  both('nose', nose, tail); both('wing', tipR, tipL); both('eng', eng, fin);
}
function buildStrike() {
  const key = S.route + S.how; if (ZS.key === key) return; ZS.key = key; ZS.foot = -1;
  const r = ZS.r = route(S.route, 0), D = DIRS[S.route], q = rng(S.route === 'nose' ? 11 : S.route === 'wing' ? 23 : 5);
  ZS.a = channel(r.in, r.in.clone().add(D[0]), q); ZS.b = channel(r.out, r.out.clone().add(D[1]), q); BOLT.inn.lines(ZS.a); BOLT.out.lines(ZS.b); FLOW.lines(r.lines);
  // Feldlinien: aus der Umgebung auf die Enden zu
  const F = []; for (const [p, d] of [[r.in, D[0]], [r.out, D[1]]]) for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, u = d.clone().normalize(), n1 = u.clone().cross(V(0, 1, 0.3)).normalize(), n2 = u.clone().cross(n1), P = []; for (let k = 0; k <= 18; k++) { const h = k / 18; P.push(p.clone().addScaledVector(u, h * 26).addScaledVector(n1, Math.cos(a) * 9 * Math.sqrt(h) * (1 + 0.3 * h)).addScaledVector(n2, Math.sin(a) * 9 * Math.sqrt(h) * (1 + 0.3 * h))); } F.push({ p: P, w: 0.05, a: 0.8 }); }
  FIELD.lines(F);
}
function placeStrike(dt) {
  buildStrike(); const t = S.t, T0 = R.T0, ph = R.phase(t), g = R.glow(t), pass = S.route === 'nose' ? R.passed(t) : Math.min(R.passed(t), 60), r0 = ZS.r;
  // Fusspunkt springt von Stelle zu Stelle, der Kanal bleibt in der Luft stehen
  const foot = S.route === 'nose' ? R.footAt(t) : pass > 1.2 ? 1 : 0;
  if (foot !== ZS.foot) { ZS.foot = foot; ZS.cur = route(S.route, foot); FLOW.lines(ZS.cur.lines); }
  const c = ZS.cur, q = rng(100 + foot * 7 + Math.floor(t * 7)), on = ph !== 'pol' && ph !== 'off';
  const own = S.how === 'own', ul = clamp((t - T0.lead) / (T0.hit - T0.lead), 0, 1), un = clamp((t - T0.neg) / (T0.hit - T0.neg), 0, 1), L1 = BOLT.inn.len, L2 = BOLT.out.len;
  BOLT.inn.visible = BOLT.out.visible = on && g > 0.01; for (const b of [BOLT.inn, BOLT.out]) { b.u.uLo.value = -1; b.u.uHi.value = 1e9; b.position.x = -pass; }
  if (ph === 'lead') { if (own) { BOLT.inn.u.uHi.value = L1 * Math.pow(ul, 1.25); BOLT.out.u.uHi.value = t < T0.neg ? -1 : L2 * Math.pow(un, 1.15); } else { BOLT.inn.u.uLo.value = L1 * (1 - clamp(ul / 0.62, 0, 1)); BOLT.out.u.uHi.value = ul < 0.66 ? -1 : L2 * (ul - 0.66) / 0.34; } }
  const k = S.soft ? 0.55 : 1; BOLT.inn.u.uI.value = BOLT.out.u.uI.value = (0.35 + 1.5 * g) * (S.soft ? 0.8 : 1); const ww = 1.1 + 1.6 * Math.max(0, g - 0.3); BOLT.inn.u.uW.value = BOLT.out.u.uW.value = BOLT.li.u.uW.value = BOLT.lo.u.uW.value = ww;
  // Verbindung vom Fusspunkt zum stehenden Kanal
  const a1 = r0.in.clone(); a1.x -= pass; const b1 = r0.out.clone(); b1.x -= pass;
  const link = (B, from, to, up) => { const d = from.distanceTo(to); B.visible = on && ph !== 'lead' && d > 0.25; if (!B.visible) return; const m = from.clone().lerp(to, 0.5).add(up.clone().multiplyScalar(0.25 + d * 0.16)), P = jag(from, m, q, 3, 0.12).concat(jag(m, to, q, 3, 0.12).slice(1)); B.lines([{ p: P, w: 0.42, a: 1 }]); B.u.uI.value = 0.35 + 1.5 * g; };
  link(BOLT.li, c.in, a1, S.route === 'eng' ? V(0, 1, 0.2) : V(0, 0.8, 0.8)); link(BOLT.lo, c.out, b1, S.route === 'eng' ? V(0, 1, 0) : V(0, -0.5, 0.6));
  FLOW.visible = S.flow && on && ph !== 'lead'; FLOW.u.uI.value = clamp(0.5 + g, 0, 1);
  HOT[0].visible = HOT[1].visible = on; HOT[0].position.copy(c.in); HOT[1].position.copy(c.out); HOT[0].scale.setScalar((1.6 + 7 * g) * (ph === 'lead' && !own ? smooth(ul, 0.6, 0.65) : 1) + 0.001); HOT[1].scale.setScalar((1.4 + 5.5 * g) * (ph === 'lead' && (own ? t < T0.neg : ul < 0.66) ? 0 : 1) + 0.001);
  const fl = ph === 'lead' ? 0.12 : g; FLL.position.copy(c.in).add(V(1.5, 3, 3.5)); FLO.position.copy(c.out).add(V(-1, 1.5, 3)); FLL.intensity = on ? fl * 7 * k : 0; FLO.intensity = on ? fl * 5 * k : 0; flash(on ? Math.max(0, g - 0.3) * 1.25 * k : 0);
  const pk = clamp(t / 2.6, 0, 1) * (1 - smooth(t, T0.hit, T0.hit + 0.25)); for (const id in POL) POL[id].set(id === S.route ? (own ? pk : pk * smooth(t, 2.4, 3.2)) : 0);
  FIELD.visible = pk > 0.05 && (own || t > 2.4) && ph === 'pol' || ph === 'lead' && own && ul < 0.5; FIELD.u.uI.value = 0.75 * clamp(pk, 0, 1);
  // Brandspuren bleiben
  const ML = []; if (S.route === 'nose' && t >= T0.hit) for (let i = 0; i <= foot && i < NM - 1; i++) { ML.push({ p: fus(R.FEET[i].x, A0), r: i === 0 ? 0.42 : i === R.FEET.length - 1 ? 0.4 : 0.26 }); } if (t >= T0.hit) ML.push({ p: S.route === 'nose' ? foil(SK.HT, STB, 0.94, 1, 1) : r0.out.clone(), r: 0.34 }); if (S.route !== 'nose' && t >= T0.hit) ML.push({ p: r0.in.clone(), r: 0.34 });
  if (ZS.ml !== ML.length + S.route) { ZS.ml = ML.length + S.route; marks(ML); }
}
const flash = f => { skyU.uFlash.value = f; CLU.uFlash.value = f * 0.8; };
function strikeOff() { for (const k in BOLT) BOLT[k].visible = false; FLOW.visible = FIELD.visible = HOT[0].visible = HOT[1].visible = false; FLL.intensity = FLO.intensity = 0; flash(0); for (const k in POL) POL[k].set(0); }

/* ---------- Statische Aufladung ---------- */
// Niederschlag: Striche, die am Flugzeug vorbei nach hinten ziehen
const RAIN = (() => {
  const N = LOW ? 1500 : 2600, r = rng(9), P = new Float32Array(N * 6), E = new Float32Array(N * 2); for (let i = 0; i < N; i++) { const x = (r() - 0.5) * 90, y = (r() - 0.5) * 44 + 4, z = (r() - 0.5) * 70; P.set([x, y, z, x, y, z], i * 6); E.set([0, 1], i * 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('e', new T.BufferAttribute(E, 1));
  const m = new T.ShaderMaterial({ uniforms: { uO: { value: 0 }, uL: { value: 0.9 }, uA: { value: 0.5 }, uCol: { value: lin('#eaf4ff') } }, transparent: true, depthWrite: false, toneMapped: false,
    vertexShader: 'attribute float e; uniform float uO, uL; varying float vF; void main(){ vec3 p = position; p.x = mod(p.x - uO + 45.0, 90.0) - 45.0; p.y -= uO * 0.03; p.y = mod(p.y + 18.0, 44.0) - 18.0; p.x += e * uL; vF = 1.0 - e; vec4 mv = modelViewMatrix * vec4(p, 1.0); if (-mv.z < 9.0) vF = 0.0; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform float uA; uniform vec3 uCol; varying float vF; void main(){ gl_FragColor = vec4(uCol, uA * (0.25 + 0.75 * vF));\n#include <encodings_fragment>\n}' });
  const l = new T.LineSegments(g, m); l.frustumCulled = false; l.renderOrder = 6; ACG.add(l); l.raycast = () => {}; return { l, u: m.uniforms };
})();
// Minuszeichen auf der ganzen Haut, an den Kanten dichter
const NEG = (() => { const r = rng(55), L = []; for (let i = 0; i < 170; i++) { const k = i % 10, sd = r() < 0.5 ? 1 : -1; let p; if (k < 4) p = fus(0.5 + 43 * r(), r() * TAU, 0.1); else if (k < 7) { const s = 2.6 + 13.8 * Math.pow(r(), 0.6), up = r() < 0.6; p = foil(SK.W, s, r() < 0.6 ? 0.97 : r(), up ? 1 : -1, sd); p.y += up ? 0.12 : -0.12; } else if (k === 7) p = foil(SK.SD, r(), r(), 1, sd); else if (k === 8) p = foil(SK.HT, 1.5 + 4.6 * r(), r() < 0.6 ? 0.96 : r(), 1, sd); else p = finPt(1 + 5.3 * r(), r() < 0.6 ? 0.96 : r(), sd); L.push({ p, q: 0, r: r() * 0.93 }); } return signs(ACG, L, 0.34, { min: 7 }); })();
// Korona: an den Entladern (still) und an der Zelle (mit Rauschen)
const COR = (() => {
  const g = group(ACG), wk = WICKS.map(w => glow('#8b7bff', 0.5, g, w.tip)), fr = [];
  const at = [fus(0.05, 0, 0.05), fus(2.2, Math.PI / 2 - 0.35, 0.05), fus(2.2, Math.PI / 2 + 0.35, 0.05), fus(12, Math.PI / 2, 0.35), fus(24, Math.PI / 2, 0.35), fus(18, -Math.PI / 2, 0.3)]; for (const sd of [1, -1]) { at.push(foil(SK.SD, 1, 0.5, 1, sd), foil(SK.SD, 0.9, 0.98, 1, sd), foil(SK.HT, 6.1, 0.9, 1, sd), foil(SK.W, 15.9, 0.99, 1, sd)); } at.push(finPt(6.38, 0.5, 1), finPt(6.2, 0.98, 1), fus(44.45, 0, 0.05)); at.forEach(p => fr.push(glow('#8b7bff', 1.4, g, p)));
  const r = rng(3), L = []; at.forEach(p => { const o = p.clone().sub(V(clamp(p.x, -16, 14), CYF, 0)).normalize(); for (let i = 0; i < 6; i++) { const d = o.clone().multiplyScalar(0.8).add(V(-0.7 * r(), r() - 0.5, r() - 0.5)).normalize(); L.push({ p: jag(p, p.clone().addScaledVector(d, 0.22 + 0.4 * r()), r, 4, 0.18), w: 0.03, a: 0.7, taper: true }); } });
  const st = band('bolt', '#7c6bff', { min: 1.8, w: 1, parent: g }); st.lines(L); return { g, wk, fr, st, at };
})();
// Flugantennen am Rumpf (VHF oben, unten), damit das Rauschen einen Ort hat
{ const g = group(ACG), m = mStd('#e9edf1', { roughness: 0.4 }); for (const [x, a] of [[12, Math.PI / 2], [24, Math.PI / 2], [18, -Math.PI / 2]]) { const p = fus(x, a, 0), s = a > 0 ? 1 : -1, sh = new T.Shape(); sh.moveTo(0.16, 0); sh.lineTo(-0.04, 0.34); sh.lineTo(-0.18, 0.34); sh.lineTo(-0.16, 0); const q = mesh(new T.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: false }), m, g, [p.x, p.y - 0.02 * s, p.z - 0.015]); q.scale.y = s; m.side = T.DoubleSide; } }
let rainO = 0;
function placeStatic(dt) {
  S.kv = R.stepV(S.kv, S.rain, S.wicks ? 1 : 0, dt); const c = R.corona(S.kv, S.wicks ? 1 : 0), n = R.noise(S.kv, S.wicks ? 1 : 0), w = clamp(c.wick / 300, 0, 1), fk = 0.85 + 0.15 * Math.sin(simT * 23) * Math.sin(simT * 7.3);
  rainO += dt * (S.rain === 'rain' ? 52 : 46); RAIN.l.visible = S.rain !== 'clear'; RAIN.u.uO.value = rainO; RAIN.u.uL.value = S.rain === 'rain' ? 1.6 : S.rain === 'snow' ? 0.5 : 0.28; RAIN.u.uA.value = S.rain === 'rain' ? 0.34 : 0.62;
  NEG.set(clamp(S.kv / 150, 0, 1)); COR.g.visible = true; COR.wk.forEach((s, i) => { s.material.opacity = w * 0.95; s.scale.setScalar((0.35 + 0.35 * w) * (0.9 + 0.1 * Math.sin(simT * 19 + i))); s.visible = w > 0.02; });
  const e = S.elmo ? Math.max(n, 0.6) : n; COR.fr.forEach((s, i) => { s.visible = e > 0.02; s.material.opacity = e * fk; s.scale.setScalar(0.5 + 0.9 * e * (0.9 + 0.1 * Math.sin(simT * 13 + i * 2))); }); COR.st.visible = e > 0.05; COR.st.u.uI.value = e * (S.elmo ? 0.45 : 0.8) * (0.7 + 0.3 * Math.sin(simT * 31)); WICKG.visible = S.wicks;
}
function staticOff() { RAIN.l.visible = false; NEG.set(0); COR.g.visible = false; WICKG.visible = true; }
