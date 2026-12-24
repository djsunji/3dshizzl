// An der Piste: Leitlinien und Schilder der Einmündungen, farbige Streifen mit den Abschnitten des Starts, Spuren und Masse beim Aufrollen,
// Lichtvorhänge an wichtigen Stellen, Gischt, Wirbel des schweren Flugzeugs.
const OV = new T.Group(); scene.add(OV);
const flatM = (c, a, off) => new T.MeshBasicMaterial({ color: lin(c), transparent: true, opacity: a, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -(off || 10), polygonOffsetUnits: -6 * (off || 10), toneMapped: false });
const unit = new T.PlaneGeometry(1, 1); unit.rotateX(-Math.PI / 2); unit.translate(0.5, 0, 0);
const laneOn = () => S.mode === 'run' && /^(over|side|end|chase|sign)$/.test(S.view) || S.mode === 'offer' && TR.done && /^(over|side|end|chase)$/.test(S.view);
// Leuchtband: helle Ränder, durchscheinende Fläche und Pfeile in Rollrichtung, die mit der Laufzeit wandern
const bandT = { value: 0 }, bandF = { value: 0.4 };
const bandM = (c, a) => new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -10, polygonOffsetUnits: -60, uniforms: { uC: { value: new T.Color(c) }, uA: { value: a }, uL: { value: 1 }, uW: { value: 8 }, uT: bandT, uF: bandF },
  vertexShader: 'varying vec2 vU; void main(){ vU = vec2(position.x, position.z + 0.5); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform vec3 uC; uniform float uA, uL, uW, uT, uF; varying vec2 vU;
void main(){ float x = vU.x * uL, y = vU.y * uW, px = max(length(vec2(dFdx(x), dFdy(x))), 0.001), py = max(length(vec2(dFdx(y), dFdy(y))), 0.001), e = min(y, uW - y), ex = min(x, uL - x), w = uW * 0.055;
  float rim = 1.0 - smoothstep(w, w + py * 1.4, e); rim = max(rim, 1.0 - smoothstep(w, w + px * 1.4, ex));
  float P = uW * 2.6, q = fract((x - uT * 14.0 + abs(y - uW * 0.5) * 0.9) / P), aa = clamp(px / P * 1.5, 0.004, 0.3), ch = smoothstep(0.0, aa, q) * (1.0 - smoothstep(0.24, 0.24 + aa, q)) * (1.0 - smoothstep(0.18, 0.5, px / P));
  float a = mix(uF + 0.22 * ch, 1.0, rim); gl_FragColor = vec4(mix(uC, vec3(1.0), 0.16 * ch + 0.22 * rim), a * uA); }` });
const strip = (c, a, z, w, o) => { const m = new T.Mesh(unit, bandM(c, a)); m.position.set(0, 0.12, z); m.scale.z = w; m.renderOrder = 9; m.frustumCulled = false; OV.add(m); return m; };
/* Streifen A (dieses Flugzeug) mit Schildern, Streifen B (blaues Flugzeug) schmal dahinter */
const SEG = {}, SEGB = {}; let zA = 50, zB = 61;
for (const k in PH) { SEG[k] = { m: strip(PH[k][0], k === 'left' ? 0.55 : 0.96, 50, 8), x0: 0, x1: 0, on: false }; SEGB[k] = { m: strip(PH[k][0], k === 'left' ? 0.35 : 0.6, 61, 4), on: false };
  const g = SEG[k]; g.lab = label('dim', () => V((g.x0 + g.x1) / 2, 3, zA + 1), () => laneOn() && g.on && S.view !== 'sign' && (S.view === 'over' ? g.x1 - g.x0 > 90 || k === 'over' : k !== 'acc' && k !== 'lup'), { over: 0, beh: 1, left: 1, brk: 3, air: 3, one: 3 }[k] || 4); }
// Abschnitte eines Laufs: [Name, von, bis]
function phases(R) {
  const e = k => { const z = R.get(k); return z ? z.x : null; }, out = [], P = (k, a, b) => { if (b > a + 0.5) out.push([k, a, b]); }, end = R.tr[R.tr.length - 1].x, L = RW.L, f = e('fail'), v1 = e('v1');
  P('beh', 0, R.base); P('lup', R.base, R.x0);
  if (R.o.ev === 'stop') { const a = v1 === null ? end : v1; P('acc', R.x0, Math.min(a, L)); P('brk', Math.min(a, L), Math.min(end, L)); P('left', end, L); P('over', L, end); return out; }
  const lof = e('lof'), sc = e('scr'), a = lof === null ? end : lof; if (f !== null && f < a) { P('acc', R.x0, f); P('one', f, Math.min(a, L)); } else P('acc', R.x0, Math.min(a, L));
  if (lof === null) { P('over', L, end); return out; } if (lof > L) { P('over', L, lof); return out; } P('air', lof, sc === null ? L : sc); if (sc !== null) P('left', sc, L); return out;
}
function setStrips() {
  for (const [host, R, lab] of [[SEG, RUN.a, 1], [SEGB, RUN.b, 0]]) { for (const k in host) host[k].on = false; if (!R) continue; for (const [k, a, b] of phases(R)) { const g = host[k]; g.on = true; g.x0 = a; g.x1 = b; g.m.position.x = a; g.m.scale.x = b - a; if (lab) setLabel(g.lab, `${PH[k][1]} <small>${fmt(Math.round((b - a) / 5) * 5)} m</small>`, k === 'left' ? C.ok : PH[k][0]); } }
}
function placeStrips() {
  const on = laneOn(), wd = S.view === 'over' ? 6 : 1; zA = wd > 1 ? 72 : 48; zB = wd > 1 ? 114 : 56;
  for (const [h, z, w] of [[SEG, zA, 8 * wd], [SEGB, zB, 4 * wd]]) for (const k in h) { const g = h[k]; g.m.visible = on && g.on && (h === SEG || !!RUN.b); g.m.position.z = z; g.m.scale.z = w; g.m.material.uniforms.uL.value = g.m.scale.x; g.m.material.uniforms.uW.value = w; }
  bandT.value = S.t % 1000; bandF.value = wd > 1 ? 0.72 : 0.48; markL.scale.y = wd > 1 ? 3.4 : 1; for (const m of CURT) m.material.uniforms.uA.value = wd > 1 || S.mode === 'line' ? 1 : smooth(Math.abs(m.position.x - cur.a.x), 30, 120);
}

/* ---------- Einmündungen: Belag bis an die Piste, runde Ecken, gelbe Linie auf die Pistenachse, Schilder ---------- */
{
  const R0 = 18, H = RW.H, tw = IS.TW / 2; let q = [], y = [];
  TWX.forEach((x, i) => {
    rc(q, x - tw, x + tw, -H - 7.6, -H);
    // runde Ecken; an A keine hintere Ecke (dort endet die Piste), sonst läge Belag vor dem Anfang der Strecke
    for (const sd of [-1, 1]) { if (i < 3 && sd < 0 || i === 4 && sd > 0) continue; const xe = x + sd * tw, c = [xe + sd * R0, -H - R0]; let p = null; for (let k = 0; k <= 10; k++) { const a = k / 10 * Math.PI / 2, n = [c[0] - sd * R0 * Math.cos(a), c[1] + R0 * Math.sin(a)]; if (p) q.push(xe, -H, p[0], p[1], n[0], n[1], n[0], n[1]); p = n; } }
    const s = i < 3 ? 1 : -1; let p = null; for (let k = 0; k <= 24; k++) { const a = k / 24 * Math.PI / 2, n = [x + s * IS.RL * (1 - Math.cos(a)), -IS.RL + IS.RL * Math.sin(a)]; if (p) sg(y, p[0], p[1], n[0], n[1], 0.18); p = n; } sg(y, x, -IS.RL - 0.2, x, -IS.RL, 0.18);
  });
  airport.add(quads(q, RM.twy, 1 / 24)); airport.add(quads(y, RM.yel, 0.025, 0.03));
}
// Schild mit der verbleibenden Startlaufstrecke (links vom Rollweg, gelb mit schwarzer Schrift) und Ortstafel (schwarz mit gelber Schrift)
const SIGNS = {};
{
  const leg = mS(0x6b7178), tex = (w, bg, fg, txt, brd) => cnvT(w, 128, (x, W, H) => { x.fillStyle = bg; x.fillRect(0, 0, W, H); if (brd) { x.strokeStyle = fg; x.lineWidth = 7; x.strokeRect(9, 9, W - 18, H - 18); } x.fillStyle = fg; x.font = '700 92px "Barlow Condensed","Arial Narrow",Arial,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, W / 2, H / 2 + 6); });
  const sign = (x, z, w, t) => { const o = new T.Group(); o.position.set(x, 0, z); o.rotation.y = Math.PI; airport.add(o); const m = mS(0xffffff, { map: t, roughness: 0.6 }), b = new T.Mesh(new T.BoxGeometry(w, 1.05, 0.25), [leg, leg, leg, leg, m, leg]); b.position.y = 1.15; b.castShadow = true; o.add(b); for (const k of [-1, 1]) { const l = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.7, 6), leg); l.position.set(k * w * 0.36, 0.35, 0); o.add(l); } };
  for (const p of IS.POS) { const x = IS.cx(p) + IS.TW / 2 + 11.5, z = -RW.H - 63, m = RW.L - RT.RWY[p] || RW.L; const n = p === 'A' ? RW.L : m; SIGNS[p] = V(x, 1.2, z); sign(x, z, 4.4, tex(536, '#f3c316', '#111', '← ' + n + ' m')); sign(x - 3.2, z, 1.4, tex(170, '#14161a', '#f3c316', p, true)); }
  const show = () => (S.mode === 'run' || S.mode === 'offer') && S.view === 'sign';
  setLabel(label('tag', () => SIGNS[S.q.pos].clone().add(V(0, 1.3, 0)), show, 0), 'Take-off run available <small>from this intersection</small>', '#d9a800');
}
// Buchstaben der Einmündungen in der Übersicht
for (const p of IS.POS) { const l = label('st', () => V(IS.cx(p), 2, -RW.H - 70), () => S.view === 'over', 2); setLabel(l, `${p} <small>${fmt(p === 'A' ? RW.L : RW.L - RT.RWY[p])} m</small>`, '#f3c316'); }

/* ---------- Aufrollen: Reifenspuren, L und N am Boden ---------- */
const LG = new T.Group(); scene.add(LG);
const TRKN = 1200, mkTrack = (c, w, a) => { const g = new T.BufferGeometry(), p = new Float32Array((TRKN + 1) * 6), ix = []; for (let i = 0; i < TRKN; i++) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setIndex(ix); const fm = flatM(c, a, 13); fm.side = T.DoubleSide; const m = new T.Mesh(g, fm); m.frustumCulled = false; m.renderOrder = 14; m.position.y = 0.09; LG.add(m); return { m, g, w }; };
const TRK = [mkTrack(C.a, 1.3, 0.85), mkTrack(C.a, 1.3, 0.85), mkTrack('#ffd21f', 0.8, 0.95), mkTrack(C.b, 0.9, 0.5), mkTrack(C.b, 0.9, 0.5)];
function buildTracks(U, V2, base) {
  const put = (k, W, f) => { const t = TRK[k], p = t.g.attributes.position.array, n = Math.min(TRKN, W.tr.length - 1); t.n = n; for (let i = 0; i <= n; i++) { const [x, z, dx, dz] = f(W.tr[Math.min(i, W.tr.length - 1)]), l = Math.hypot(dx, dz) || 1, o = i * 6; p[o] = base + x - dz / l * t.w / 2; p[o + 2] = z + dx / l * t.w / 2; p[o + 3] = base + x + dz / l * t.w / 2; p[o + 5] = z - dx / l * t.w / 2; } t.g.attributes.position.needsUpdate = true; t.on = true; };
  const main = (W, sd) => p => { const c = Math.cos(p.a * DEG), s = Math.sin(p.a * DEG), h = W.A.ht - 0.65; return [p.x - s * sd * h, p.z + c * sd * h, c, s]; }, nose = p => { const a = (p.a - p.d) * DEG; return [p.nx, p.nz, Math.cos(a), Math.sin(a)]; };
  TRK.forEach(t => { t.on = false; }); put(0, U, main(U, -1)); put(1, U, main(U, 1)); put(2, U, nose); if (V2) { put(3, V2, main(V2, -1)); put(4, V2, main(V2, 1)); }
}
const showTracks = (i, on) => TRK.forEach((t, k) => { t.m.visible = on && t.on; if (t.m.visible) t.g.setDrawRange(0, k > 2 ? t.n * 6 : Math.min(i, t.n) * 6); });
/* Masse: hinter den Hauptreifen (L) und hinter den Bugreifen (N) rechts neben der Piste, dazu die Linie, an der die Strecken beginnen */
const DIM = tubes(4.5); DIM.renderOrder = 24; scene.add(DIM);
const dimP = { L: V(), N: V(), D: V() }, lineOn = () => S.mode === 'line' && S.view !== 'cockpit', settled = () => S.mode === 'line' && S.t >= RUN.U.T - 3.2;
const dimLb = { L: label('dim', () => dimP.L, () => lineOn() && settled(), 0), N: label('dim', () => dimP.N, () => lineOn() && settled(), 0), D: label('tag', () => dimP.D, () => S.mode === 'line' && S.view !== 'cockpit', 1) };
const FLO = [strip('#ffb000', 0.8, 0, 45), strip('#1d6fe0', 0.6, 0, 45)]; FLO.forEach(m => { OV.remove(m); LG.add(m); m.position.y = 0.05; m.renderOrder = 7; });
function buildDims(U, base) {
  const zl = RW.H + 6, zn = RW.H + 13, y = 0.4, L = base + U.L, N = base + U.N, D = [], big = U.A.WB > 20 ? 1 : 0, ln = (a, b, c, dash) => D.push({ p: seg(a, b, 12), c, a: 1, dash });
  for (const [x1, z, c] of [[L, zl, '#ffb000'], [N, zn, '#3f8cff']]) { ln(V(base, y, z), V(x1, y, z), c); for (const x of [base, x1]) ln(V(x, y, z - 2.4), V(x, y, z + 2.4), c); }
  const n = 26; for (let i = 0; i < n; i++) { const a = lerp(-RW.H - 62, RW.H + 17, i / n), b = lerp(-RW.H - 62, RW.H + 17, (i + 0.55) / n); ln(V(base, y, a), V(base, y, b), '#ff3b52'); }
  tubeGeo(D, DIM.geometry); FLO[0].position.x = base; FLO[0].scale.x = U.L; FLO[1].position.x = L; FLO[1].scale.x = U.N - U.L; FLO.forEach(m => { m.material.uniforms.uL.value = m.scale.x; m.material.uniforms.uW.value = 45; });
  dimP.L.set(base - 17 - big * 9, 1, zl - 3); dimP.N.set(N + 11 + big * 9, 1, zn); dimP.D.set(base - 1, 1, -RW.H - 34); setLabel(dimLb.L, `TORA, TODA −${U.L.toFixed(1)} m <small>behind the main wheels</small>`, '#ffb000'); setLabel(dimLb.N, `ASDA −${U.N.toFixed(1)} m <small>behind the nose wheels</small>`, '#1d6fe0'); setLabel(dimLb.D, 'Distances start here', '#ff3b52');
}

/* ---------- Gischt auf nasser Piste ---------- */
const FX = group(craft), VX = { wl: volume(FX, [-0.6, 0.35, -3.8], [0, 0, Math.PI - 0.13], 24, 6, 2, { r0: 0.1, sp: 2.2, soft: 0.12 }), wr: volume(FX, [-0.6, 0.35, 3.8], [0, 0, Math.PI - 0.13], 24, 6, 2, { r0: 0.1, sp: 2.2, soft: 0.12 }), wn: volume(FX, [16.2, 0.2, 0], [0, 0, Math.PI - 0.1], 15, 4, 2, { r0: 0.1, sp: 2.2, soft: 0.15 }) }; L1(FX);
function placeFx(s) { const wet = S.q.sfc === 'wet' && s.h < 0.2 && S.view !== 'cockpit' && S.mode !== 'line' ? 0.55 * smooth(s.gs, 14, 45) : 0; VX.wl.set(wet); VX.wr.set(wet); VX.wn.set(wet * 0.8); }

/* ---------- Wirbel des schweren Flugzeugs: zwei Schläuche, die sinken und verblassen ---------- */
const WG = new T.Group(); scene.add(WG); const WKN = 170, WKS = 14, WKX = i => IS.HV.x + 20 + (i / WKN) ** 1.25 * 3600;
const wakeM = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, uniforms: { uT: { value: 0 } },
  vertexShader: 'attribute float aK; attribute vec2 aU; varying float vK; varying vec2 vU; varying float vF; void main(){ vK = aK; vU = aU; vec3 n = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vF = abs(dot(n, normalize(cameraPosition - w.xyz))); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform float uT; varying float vK; varying vec2 vU; varying float vF; void main(){ if (vK < 0.02) discard; float s = fract(vU.x * 0.022 + vU.y * 1.0 - uT * 0.9), b = smoothstep(0.0, 0.18, s) * (1.0 - smoothstep(0.34, 0.6, s)); float k = clamp(vK, 0.0, 1.0);
  vec3 c = mix(vec3(1.0, 0.72, 0.25), vec3(1.0, 0.16, 0.28), smoothstep(0.12, 0.6, k)); float a = (0.20 + 0.65 * b) * (0.35 + 0.65 * smoothstep(0.0, 0.5, vF)) * (0.30 + 0.70 * k); gl_FragColor = vec4(mix(c, vec3(1.0), 0.25 * b), a); }` });
const WAKES = [-1, 1].map(sd => { const g = new T.BufferGeometry(), n = (WKN + 1) * (WKS + 1), ix = []; for (let i = 0; i < WKN; i++) for (let j = 0; j < WKS; j++) { const a = i * (WKS + 1) + j, b = a + WKS + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aK', new T.BufferAttribute(new Float32Array(n), 1)); const u = new Float32Array(n * 2); for (let i = 0, k = 0; i <= WKN; i++) for (let j = 0; j <= WKS; j++, k++) { u[k * 2] = WKX(i); u[k * 2 + 1] = j / WKS * sd; } g.setAttribute('aU', new T.BufferAttribute(u, 2)); g.setIndex(ix); const m = new T.Mesh(g, wakeM); m.frustumCulled = false; m.renderOrder = 18; WG.add(m); return { g, sd }; });
const wkH = i => Math.max(IS.HV.floor * 0.3, IS.hvPath(WKX(i)));
function placeWake(t) {   // t: Zeit seit dem Losrollen des schweren Flugzeugs
  for (const { g, sd } of WAKES) { const P = g.attributes.position.array, N = g.attributes.normal.array, K = g.attributes.aK.array; let k = 0;
    for (let i = 0; i <= WKN; i++) { const x = WKX(i), age = t - hvTime(x), on = age > 0.4, h = on ? IS.wakeH(x, age) || 0 : 0, r = Math.min(6.5, 2 + age * 0.25), st = on ? IS.wakeK(age) * smooth(IS.hvPath(x), 1, 12) + 0.03 : 0, y = Math.max(h, r + 0.6), z = sd * (IS.HV.b * 0.39 + (h < 30 ? Math.min(9, age * 0.12) : 0));
      for (let j = 0; j <= WKS; j++, k++) { const a = j / WKS * TAU, c = Math.cos(a), s = Math.sin(a); P[k * 3] = x; P[k * 3 + 1] = y + s * r; P[k * 3 + 2] = z + c * r; N[k * 3] = 0; N[k * 3 + 1] = s; N[k * 3 + 2] = c; K[k] = st; } }
    for (const n of ['position', 'normal', 'aK']) g.attributes[n].needsUpdate = true; }
}
// Zeit, zu der das schwere Flugzeug bei x ist: Anrollen bis 86 m/s am Abhebepunkt, danach gleich schnell
const HVV = 86, HVT = 2 * IS.HV.x / HVV, hvTime = x => x <= IS.HV.x ? HVT * Math.sqrt(Math.max(0, x) / IS.HV.x) : HVT + (x - IS.HV.x) / HVV, hvX = t => t <= 0 ? 0 : t < HVT ? IS.HV.x * (t / HVT) ** 2 : IS.HV.x + (t - HVT) * HVV;
const WPATH = tubes(3.2); WPATH.renderOrder = 22; scene.add(WPATH);
function buildWakePaths(F) { const p = F.tr.filter((q, i) => i % 5 === 0 && q.x < 5600).map(q => V(q.x, q.h + 1.5, 0)), h = [...Array(60)].map((_, i) => V(IS.HV.x + i * 60, IS.hvPath(IS.HV.x + i * 60) + 1.5, 0)); tubeGeo([{ p, c: C.a, a: 0.95 }, { p: h, c: '#5b7fd0', a: 0.75, dash: 60 }], WPATH.geometry); }

/* ---------- Lichtvorhänge quer zur Piste: Beginn, V1, Abheben, Halt ---------- */
const markL = new T.Group(); OV.add(markL); const _cg = new T.PlaneGeometry(1, 1); _cg.translate(0, 0.5, 0); _cg.rotateY(Math.PI / 2);
const CURT = [...Array(9)].map(() => { const m = new T.Mesh(_cg, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, uniforms: { uC: { value: new T.Color() }, uA: { value: 1 } },
  vertexShader: 'varying vec2 vU; void main(){ vU = vec2(position.z + 0.5, position.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform vec3 uC; uniform float uA; varying vec2 vU; void main(){ float v = vU.y, e = min(vU.x, 1.0 - vU.x), a = 0.5 * pow(1.0 - v, 1.8); a = max(a, 0.9 * (1.0 - smoothstep(0.004, 0.008, e)) * (1.0 - v)); a *= uA; a = max(a, 1.0 - smoothstep(0.02, 0.035, v)); gl_FragColor = vec4(mix(uC, vec3(1.0), 0.25 * (1.0 - smoothstep(0.0, 0.05, v))), a); }' })); m.renderOrder = 23; m.frustumCulled = false; m.visible = false; markL.add(m); return m; });
const MARKS = [...Array(9)].map((_, i) => ({ o: label('v', () => MARKS[i].p, () => MARKS[i].on && OV.visible && /^(over|side|end|chase)$/.test(S.view), 2), p: V(), on: false }));
