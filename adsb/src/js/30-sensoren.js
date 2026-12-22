// Sensoren im Bild: Radartürme mit drehendem Strahl, ADS-B-Empfänger, Abdeckung in einer wählbaren Höhe (aus dem echten Gelände gerechnet),
// Funkwege zum gewählten Luftfahrzeug, Pulse, Hyperbeln der Multilateration und das Gebiet mit gestörtem GNSS.
const SENS = group(ALP), RADG = {}, RXG = {};
/* ---------- Radarturm: Gitterturm, gewölbter Reflektor (Primärradar), darüber der flache Balken des Sekundärradars ---------- */
function radarTurm() {
  const g = new T.Group(), mW = mStd('#e8ecf1'), mR = mStd('#c8313a'), mD = mStd('#3a4656', { roughness: 0.7 });
  mesh(new T.BoxGeometry(5, 1.6, 5), mD, g, [0, 0.8, 0]); for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) for (let i = 0; i < 4; i++) mesh(new T.CylinderGeometry(0.17, 0.2, 2.6, 6), i % 2 ? mW : mR, g, [x * (1.9 - i * 0.18), 2.8 + i * 2.5, z * (1.9 - i * 0.18)]);
  for (let i = 0; i < 4; i++) for (const a of [0, 1, 2, 3]) { const w = 2 * (1.8 - i * 0.18), b = mesh(new T.BoxGeometry(w * 1.2, 0.12, 0.12), mW, g); b.rotation.set(0, a * Math.PI / 2, (i % 2 ? 1 : -1) * 0.62); b.position.set(Math.sin(a * Math.PI / 2) * w / 2, 2.8 + i * 2.5, Math.cos(a * Math.PI / 2) * w / 2); }
  mesh(new T.CylinderGeometry(2.2, 2.2, 0.4, 20), mD, g, [0, 11.7, 0]); const r = group(g, [0, 12, 0]); mesh(new T.CylinderGeometry(0.5, 0.7, 1.4, 12), mW, r, [0, 0.6, 0]);
  const N = 18, M = 7, pos = [], ix = []; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const u = (i / N - 0.5) * 2, v = (j / M - 0.5) * 2, w = 5.4 * (1 - 0.12 * v * v); pos.push(u * w, 3.4 + v * 2 * (1 - 0.15 * u * u), 1.3 - 1.5 * u * u - 0.45 * v * v); if (i && j) { const q = j * (N + 1) + i; ix.push(q, q - 1, q - N - 1, q - 1, q - N - 2, q - N - 1); } }
  const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); rg.setIndex(ix); rg.computeVertexNormals(); mesh(rg, mStd('#e4573d', { side: T.DoubleSide, roughness: 0.6 }), r); const gr = mesh(rg, new T.MeshBasicMaterial({ color: '#7c2418', wireframe: true, transparent: true, opacity: 0.5 }), r); gr.scale.setScalar(1.004);
  mesh(new T.CylinderGeometry(0.09, 0.09, 3.4, 6), mW, r, [0, 1.9, -1.2], [0.9, 0, 0]); mesh(new T.BoxGeometry(0.9, 0.7, 0.7), mD, r, [0, 1.3, -2.6]); mesh(new T.BoxGeometry(8.6, 1.1, 0.35), mW, r, [0, 6.4, 0.9]); return { g, r, h: 19 };
}
/* ---------- ADS-B-Empfänger: Mast mit kurzer Stabantenne und Gerätekasten ---------- */
function rxMast() {
  const g = new T.Group(), mW = mStd('#f4f6f9'), mF = mStd('#8b8f94', { roughness: 0.95 }), mB = new T.MeshStandardMaterial({ color: new T.Color(COL.ads), emissive: new T.Color(COL.ads), emissiveIntensity: 0.4, roughness: 0.4 });
  mesh(new T.CylinderGeometry(0.22, 0.34, 10, 10), mW, g, [0, 5, 0]); mesh(new T.BoxGeometry(2, 2.2, 1.4), mStd('#c9d0d8', { roughness: 0.7 }), g, [1.3, 1.1, 0]); mesh(new T.CylinderGeometry(0.34, 0.34, 6, 10), mF, g, [0, -3, 0]); mesh(new T.BoxGeometry(4.6, 0.4, 2.2), mF, g, [0.7, 0, 0]); mesh(new T.CylinderGeometry(0.6, 0.6, 5.2, 14), mB, g, [0, 12.4, 0]); mesh(new T.CylinderGeometry(1.5, 1.5, 0.3, 16), mW, g, [0, 9.7, 0]); return { g, m: mB, h: 15 };
}
for (const k in RAD) { const r = RAD[k], q = RADG[k] = radarTurm(); SENS.add(q.g); q.g.position.set(r.x, hY(r.x, r.z), r.z); }
for (const r of RX) { const q = RXG[r.id] = rxMast(); SENS.add(q.g); q.g.position.set(r.x, hY(r.x, r.z), r.z); q.hit = -9; }
const cB = new T.Color(COL.ads), cM = new T.Color(COL.mlat);
const siteF = (p, px, h) => clamp(camera.position.distanceTo(p) * PX.k * px / h, 0.02, 60);
function placeSites() {
  const ph = phone() ? 0.8 : 1, rot = S.t; for (const k in RAD) { const q = RADG[k], on = k === 'N' ? S.radN : S.radS; q.g.visible = on; if (!on) continue; q.g.scale.setScalar(siteF(q.g.position, 52 * ph, q.h)); q.r.rotation.y = Math.PI - ((rot / RAD[k].per - RAD[k].ph) % 1) * TAU; }
  const ids = rxIds(), now = performance.now() / 1000; for (const r of RX) { const q = RXG[r.id]; q.g.visible = ids.includes(r.id); if (!q.g.visible) continue; const b = Math.max(0, 1 - (now - q.hit) / 0.6); q.g.scale.setScalar(siteF(q.g.position, (r.val ? 28 : 36) * ph * (1 + b * 0.35), q.h)); q.m.color.copy(S.wave || S.hyp ? cM : cB); q.m.emissive.copy(q.m.color); q.m.emissiveIntensity = 0.35 + b * 1.6; }
}
const siteTop = q => V(q.g.position.x, q.g.position.y + q.h * 0.85 * q.g.scale.y, q.g.position.z);

/* ---------- Radarstrahl: dünner Fächer mit Nachleuchten ---------- */
const beamU = { uC: { value: new T.Color(COL.psr) }, uA: { value: 0.4 }, uR: { value: 1 } };
const BEAM = {}; for (const k in RAD) {
  const n = 22, m = 16, pos = [], al = [], ix = [], R = 111, r = RAD[k]; for (let j = 0; j <= n; j++) for (let i = 0; i <= m; i++) { const a = -(j / n) * 42 * DEG, q = i / m; pos.push(Math.sin(a) * R * q, 0, -Math.cos(a) * R * q, Math.sin(a) * R * q, Y(38000) * Math.min(1, q * 3.2), -Math.cos(a) * R * q); const b = Math.pow(1 - j / n, 2.2) * (1 - Math.pow(q, 3)); al.push(b, b * 0.12); }
  const id = (j, i, u) => (j * (m + 1) + i) * 2 + u; for (let i = 0; i < m; i++) ix.push(id(0, i, 0), id(0, i + 1, 0), id(0, i, 1), id(0, i + 1, 0), id(0, i + 1, 1), id(0, i, 1)); for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) ix.push(id(j, i, 0), id(j + 1, i, 0), id(j, i + 1, 0), id(j, i + 1, 0), id(j + 1, i, 0), id(j + 1, i + 1, 0));
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aA', new T.Float32BufferAttribute(al, 1)); g.setIndex(ix);
  const b = BEAM[k] = mesh(g, new T.ShaderMaterial({ uniforms: beamU, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'attribute float aA; varying float vA; void main(){ vA = aA; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 uC; uniform float uA; varying float vA; void main(){ gl_FragColor = vec4(uC, vA * uA); }' }), SENS); b.renderOrder = 8; b.frustumCulled = false; b.position.set(r.x, Y(r.top) + 1.2, r.z);
}
function stepBeam() { for (const k in RAD) { const b = BEAM[k], on = (k === 'N' ? S.radN : S.radS) && (hasS('psr') || hasS('ssr')) && !S.cov && !S.hyp && !S.wave && S.rate <= 10; b.visible = on; if (on) b.rotation.y = -((S.t / RAD[k].per - RAD[k].ph) % 1) * TAU; } }

/* ---------- Abdeckung: Fläche in der Höhe covFt, farbig wo der Sensor etwas empfängt, rot wo nicht ---------- */
const covU = { tN: { value: null }, uFt: { value: 10000 }, uC: { value: new T.Color(COL.ads) }, uAmp: { value: 1 } };
const COVM = (() => {
  const w = (COV.nx - 1) * COV.d, h = (COV.nz - 1) * COV.d, g = new T.PlaneGeometry(w, h, 1, 1); g.rotateX(-Math.PI / 2); g.translate(COV.x0 + w / 2, 0, COV.z0 + h / 2);
  const m = mesh(g, new T.ShaderMaterial({ uniforms: covU, transparent: true, depthWrite: false, side: T.DoubleSide, extensions: { derivatives: true }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tN; uniform float uFt; uniform vec3 uC; varying vec2 vU;
void main(){
  vec2 u = (vec2(vU.x, 1.0 - vU.y) * vec2(${COV.nx - 1}.0, ${COV.nz - 1}.0) + 0.5) / vec2(${COV.nx}.0, ${COV.nz}.0);
  float n = texture2D(tN, u).r * 51000.0, k = uFt - n, w = max(fwidth(k), 1.0), on = smoothstep(-w, w, k);
  float hatch = smoothstep(0.42, 0.5, abs(fract((vU.x * 0.69 + vU.y) * 70.0) - 0.5));
  vec3 c = mix(vec3(0.9, 0.12, 0.17), uC, on); float a = mix(0.16 + 0.22 * hatch, 0.36, on);
  float e = 1.0 - smoothstep(w * 1.0, w * 2.4, abs(k)); c = mix(c, vec3(1.0), e * 0.85); a = max(a, e * 0.9);
  vec2 q = min(vU, 1.0 - vU); a *= smoothstep(0.0, 0.05, min(q.x, q.y)); gl_FragColor = vec4(c, a);
}` }), SENS); m.renderOrder = 6; m.frustumCulled = false; m.visible = false; return m;
})();
let covK = '', covF = null, covPct = 0, covPk = '';
const covSites = () => S.cov === 'psr' ? [S.radN && RAD.N] : S.cov === 'ssr' ? [S.radN && RAD.N, S.radS && RAD.S] : rxIds().map(rxOf);
function drawCov() {
  COVM.visible = !!S.cov; if (!S.cov) return; const L = covSites().filter(Boolean), k = S.cov + L.map(s => s.id).join();
  if (k !== covK) {
    covK = k; covF = coverField(L, S.cov === 'mlat' ? 3 : 1); if (S.cov === 'psr') { const r = RAD.N; covF = covF.map((v, c) => Math.hypot(COV.x0 + (c % COV.nx) * COV.d - r.x, COV.z0 + Math.floor(c / COV.nx) * COV.d - r.z) > r.psr ? 99999 : v); }
    const D = new Uint8Array(COV.nx * COV.nz * 4); for (let i = 0; i < covF.length; i++) { D[i * 4] = Math.round(clamp(covF[i] / 51000, 0, 1) * 255); D[i * 4 + 3] = 255; } if (covU.tN.value) covU.tN.value.dispose(); const t = covU.tN.value = new T.DataTexture(D, COV.nx, COV.nz, T.RGBAFormat); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; covU.uC.value.set(COL[S.cov]);
  }
  const p = k + S.covFt; if (p !== covPk) { covPk = p; covPct = sharePct(covF, S.covFt); covU.uFt.value = S.covFt; COVM.position.y = Y(S.covFt); }
}

/* ---------- Funkwege zum gewählten Luftfahrzeug ---------- */
const WAYS = tubes(2.4), WBAD = tubes(2.2), RINGS = tubes(2.4); WAYS.renderOrder = 12; WBAD.renderOrder = 12; RINGS.renderOrder = 13; SENS.add(WAYS, WBAD, RINGS);
const ringAt = (x, y, z, r, c, a) => ({ p: [...Array(18)].map((_, q) => V(x + Math.cos(q / 18 * TAU) * r, y, z + Math.sin(q / 18 * TAU) * r)), c, a: a === undefined ? 1 : a, closed: true });
let WAY = {};   // Ergebnis je Quelle für das gewählte Luftfahrzeug (auch für die Werte oben rechts)
function drawWays() {
  const c = cfg(), k = S.foc, a = acAt(k, S.t), P0 = V(a.x, Y(a.ft), a.z), good = [], bad = [], rg = []; WAY = {}; for (const s of SRC) WAY[s] = sense(s, k, S.t, c);
  const line = (r, col, al) => good.push({ p: seg(siteTop(r.id in RADG && RAD[r.id] === r ? RADG[r.id] : RXG[r.id]), P0, 12), c: col, a: al }), block = (r, b, col) => { const q = RAD[r.id] === r ? RADG[r.id] : RXG[r.id], y = hY(b.x, b.z) + 0.2, A = siteTop(q); bad.push({ p: seg(A, V(b.x, Math.max(y, 0), b.z), 10), c: col, a: 0.9 }); rg.push(ringAt(b.x, y + 0.2, b.z, 1.1, COL.bad)); };
  for (const s of ['psr', 'ssr']) { if (!hasS(s)) continue; const w = WAY[s]; if (w.ok) line(w.by, COL[s], 0.9); else if (w.b && !(s === 'psr' && hasS('ssr'))) block(w.r, w.b, COL.bad); }
  if (hasS('mlat') && WAY.mlat.h && (S.hyp || S.wave || !hasS('ads'))) for (const r of WAY.mlat.h) line(r, WAY.mlat.ok ? COL.mlat : COL.bad, 0.85);
  else if (hasS('ads') && AC[k].ads && S.xpOff !== k) { const h = heard(k, S.t, c); for (const r of h) line(r, WAY.ads.ok ? COL.ads : COL.bad, 0.85); if (!h.length || S.view === 'side') for (const id of c.rx) { const r = rxOf(id), q = los(r, a.x, a.z, a.ft); if (!q.ok && q.L < 90) block(r, q, COL.bad); } }
  if (S.gnss === 'spoof') { const r = reported('a321', S.t, 'spoof'), o = acAt('a321', S.t); if (r.off > 1) bad.push({ p: seg(V(o.x, Y(o.ft), o.z), V(r.x, Y(o.ft), r.z), 10), c: COL.bad, a: 0.9, dash: 12 }); }
  good.push({ p: seg(P0, V(a.x, Math.max(hY(a.x, a.z), 0), a.z), 6), c: '#ffffff', a: 0.45, dash: 14 }); tubeGeo(good, WAYS.geometry); tubeGeo(bad, WBAD.geometry); tubeGeo(rg, RINGS.geometry); WBAD.visible = bad.length > 0; RINGS.visible = rg.length > 0;
}

/* ---------- Pulse: ADS-B kurz und schnell, bei «wave» langsam mit Ankunftszeiten ---------- */
const shellM = c => new T.ShaderMaterial({ uniforms: { uC: { value: new T.Color(c) }, uA: { value: 0 } }, transparent: true, depthWrite: false, side: T.DoubleSide,
  vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * (normal / vec3(1.0, ${(EX * EX).toFixed(2)}, 1.0))); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: 'uniform vec3 uC; uniform float uA; varying vec3 vN; varying vec3 vV; void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(uC, uA * (0.05 + 0.95 * pow(f, 3.5))); }' });
const SHELL = [0, 1].map(() => { const m = mesh(new T.SphereGeometry(1, 72, 36), shellM(COL.ads), SENS); m.renderOrder = 9; m.visible = false; m.frustumCulled = false; return m; });
const RINGP = tubes(2.2); RINGP.renderOrder = 9; SENS.add(RINGP);
const WV = { u: 0, p: null, r: 0, k: '', T: 6.5, us: 700 };   // Welle: 700 µs in 6.5 Sekunden
function stepPulse(dt) {
  for (const s of SHELL) s.visible = false; RINGP.visible = false; const a = acAt(S.foc, S.t);
  if (S.wave) {
    const h = heard(S.foc, S.t, cfg()), far = Math.max(60, ...h.map(r => dist3(r, a.x, a.z, a.ft))) * 1.18; WV.u += dt / WV.T; if (WV.u >= 1 || WV.k !== S.foc) { WV.u = 0; WV.k = S.foc; WV.seen = {}; } WV.r = far * Math.min(1, WV.u * 1.15); WV.h = h; WV.p = a;
    for (const r of h) if (!WV.seen[r.id] && dist3(r, a.x, a.z, a.ft) <= WV.r) { WV.seen[r.id] = dist3(r, a.x, a.z, a.ft) / CUS; RXG[r.id].hit = performance.now() / 1000; }
    const s = SHELL[0], al = 1 - sstep(0.8, 1, WV.u); s.visible = WV.r > 0.5; s.material.uniforms.uC.value.set(COL.mlat); s.material.uniforms.uA.value = 0.75 * al; s.position.set(a.x, Y(a.ft), a.z); s.scale.set(WV.r, WV.r * EX, WV.r); RINGP.visible = s.visible; tubeGeo([ringAt(a.x, Y(a.ft), a.z, WV.r, COL.mlat, al)], RINGP.geometry); return;
  }
  if (!hasS('ads') || !AC[S.foc].ads || S.xpOff === S.foc || S.cov || S.hyp || S.rate > 10) return; const u = (performance.now() / 1400) % 1, s = SHELL[1], R = (S.view === 'chase' ? 7 : 46) * u; s.visible = S.play; s.material.uniforms.uC.value.set(COL.ads); s.material.uniforms.uA.value = 0.55 * (1 - u); s.position.set(a.x, Y(a.ft), a.z); s.scale.set(R, S.view === 'chase' ? R : R * EX * 0.7, R); if (u < 0.05 && S.play && !stepPulse.b) { stepPulse.b = 1; for (const r of heard(S.foc, S.t, cfg())) RXG[r.id].hit = performance.now() / 1000 + 0.15; } if (u > 0.5) stepPulse.b = 0;
}

/* ---------- Hyperbeln: je Empfängerpaar eine Kurve in der Höhe des Luftfahrzeugs, auf Wunsch die ganze Fläche ---------- */
const HYC = ['#b98cff', '#ffd23f', '#5ef0a8'], HYL = tubes(3), HYS = mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: HYC[0], transparent: true, opacity: 0.2, side: T.DoubleSide, depthWrite: false }), SENS), ELL = mesh(new T.CircleGeometry(1, 48), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.4, side: T.DoubleSide, depthWrite: false }), SENS), ELR = tubes(2.4); HYL.renderOrder = 12; HYS.renderOrder = 7; ELL.renderOrder = 11; ELR.renderOrder = 12; HYS.frustumCulled = false; SENS.add(HYL, ELR);
const ELLK = 60; let HY = { h: [], D: null, e: null }, hyT = -9;
function drawHyp() {
  const on = S.hyp > 0; HYL.visible = on; HYS.visible = on && S.surf; ELL.visible = ELR.visible = false; if (!on) return; const now = performance.now(); if (now - hyT < 120) return; hyT = now;
  const a = acAt(S.foc, S.t), h = heard(S.foc, S.t, cfg()).slice(0, 5), L = [], A = h[0]; HY = { h, D: null, e: null }; if (h.length < 2) { tubeGeo([], HYL.geometry); HYS.visible = false; return; }
  const mk = (B, ft, n) => hyper(A, B, dist3(A, a.x, a.z, a.ft) - dist3(B, a.x, a.z, a.ft), ft, n), inn = p => p.x > EXT.x0 && p.x < EXT.x1 && p.z > EXT.z0 && p.z < EXT.z1;
  for (let i = 0; i < Math.min(S.hyp, h.length - 1, 3); i++) for (const Q of mk(h[i + 1], a.ft, 300)) { let cur = []; for (const p of Q) { if (inn(p)) cur.push(V(p.x, Y(a.ft), p.z)); else { if (cur.length > 1) L.push({ p: cur, c: HYC[i], a: 0.95 }); cur = []; } } if (cur.length > 1) L.push({ p: cur, c: HYC[i], a: 0.95 }); }
  tubeGeo(L, HYL.geometry);
  if (S.surf) { const pos = [], lv = [0, 8000, 16000, 24000, 32000, 42000], R = lv.map(f => { const m = {}; for (const Q of mk(h[1], f, 180)) for (const p of Q) m[Math.round(w360(Math.atan2(p.x - A.x, A.z - p.z) / _D) / 2)] = p; return m; }), v = (p, f) => pos.push(p.x, Y(f), p.z); for (let j = 0; j < lv.length - 1; j++) for (let i = 0; i < 180; i++) { const n = (i + 1) % 180, a0 = R[j][i], a1 = R[j][n], b0 = R[j + 1][i], b1 = R[j + 1][n]; if (!a0 || !a1 || !b0 || !b1 || ![a0, a1, b0, b1].every(inn)) continue; if (Math.hypot(a0.x - a1.x, a0.z - a1.z) > 40) continue; v(a0, lv[j]); v(a1, lv[j]); v(b0, lv[j + 1]); v(a1, lv[j]); v(b1, lv[j + 1]); v(b0, lv[j + 1]); } HYS.geometry.dispose(); HYS.geometry = new T.BufferGeometry(); HYS.geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); }
  const n = S.hyp + 1; if (S.hyp >= 2 && h.length >= 3) { const D = dop(h.slice(0, Math.max(n, 3)), a.x, a.z, a.ft, true); if (D) { const e = ellipse(D, 10); HY.D = D; HY.e = e; const ra = clamp(e.a * ELLK, 0.4, 90), rb = clamp(e.b * ELLK, 0.4, 90), P = [...Array(48)].map((_, i) => { const q = i / 48 * TAU, u = Math.cos(q) * ra, w = Math.sin(q) * rb; return V(a.x + u * Math.cos(e.rot) - w * Math.sin(e.rot), Y(a.ft) + 0.05, a.z + u * Math.sin(e.rot) + w * Math.cos(e.rot)); }); ELL.visible = ELR.visible = true; ELL.position.set(a.x, Y(a.ft), a.z); ELL.rotation.set(-Math.PI / 2, 0, -e.rot); ELL.scale.set(ra, rb, 1); tubeGeo([{ p: P, c: '#ffffff', closed: true }], ELR.geometry); } }
}
const sensHide = () => { const h = S.sc !== 'alps'; SENS.visible = !h; };
