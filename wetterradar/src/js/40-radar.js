// Radar im Bild: Abtastung Spalte für Spalte wie die echte Antenne, Textur (121 Azimute × 160 Entfernungen), Fächer mit Ober- und Unterkante,
// Bleistiftkeule am Ort der Antenne, senkrechter Schnitt des Strahls, Schatten, Abstandsringe, Nullgradgrenze, Wege, Scherwind.
const RAD = { img: [], az: -AZ, dir: 1, cache: {}, key: '', n: 0 };
const radD = new Uint8Array(NA * NB * 4), radT = new T.DataTexture(radD, NA, NB, T.RGBAFormat); radT.magFilter = radT.minFilter = T.NearestFilter; radT.generateMipmaps = false; terrU.tR.value = radT;
const RGB = RCOL.map(c => { const q = new T.Color(c); return [q.r * 255, q.g * 255, q.b * 255]; });
const radKey = r => [Math.round(r.x / 0.4), Math.round(r.z / 0.4), Math.round(r.ft / 60), Math.round(r.hdg * 2), Math.round(r.tilt * 20), r.auto, r.gain, r.rng, r.mode, r.stab, r.stab ? 0 : Math.round(r.bank * 2)].join();
let radCells = null;
function putCol(i, c) { RAD.img[i] = c; for (let b = 0; b < NB; b++) { const o = (b * NA + i) * 4, k = c.C[b], q = RGB[k]; radD[o] = q[0]; radD[o + 1] = q[1]; radD[o + 2] = q[2]; radD[o + 3] = k ? (c.B[b] || k > 5 ? 128 : 255) : c.Sh[b] ? 40 : 0; } radT.needsUpdate = true; RAD.n++; }
function rayer() { const r = radar(), k = radKey(r); if (k !== RAD.key || CELLS !== radCells) { RAD.key = k; radCells = CELLS; RAD.cache = {}; } return [r, i => RAD.cache[i] || (RAD.cache[i] = ray(r, i - AZ))]; }
function sweepAll() { const [r, col] = rayer(); for (let i = 0; i < NA; i++) putCol(i, column(r, i, col)); RAD.rng = r.rng; }
function sweep(dt) {
  if (S.gnd && !S.fan) return; const a0 = RAD.az; let a = a0 + RAD.dir * dt * 58; const [r, col] = rayer();
  if (RAD.rng !== r.rng || RAD.cellsK !== CELLS) { RAD.rng = r.rng; RAD.cellsK = CELLS; sweepAll(); }
  const i0 = Math.round(a0) + AZ, i1 = clamp(Math.round(a) + AZ, 0, NA - 1); for (let i = i0; RAD.dir > 0 ? i <= i1 : i >= i1; i += RAD.dir) putCol(i, column(r, i, col));
  if (a > AZ) { a = AZ; RAD.dir = -1; } else if (a < -AZ) { a = -AZ; RAD.dir = 1; } RAD.az = a;
}
/* ---------- Strahl ---------- */
const BU = { tR: { value: radT }, uPos: { value: V(0, 0, 0) }, uHd: { value: 0 }, uRng: { value: 148 }, uTilt: { value: 0 }, uAuto: { value: 0 }, uBk: { value: 0 }, uEX: { value: 2 }, uSw: { value: 0 }, uShad: { value: 0 }, uDk: { value: 0 }, uAl: { value: 1 }, uC: { value: new T.Color(CBEAM) }, uCS: { value: new T.Color(CSH) } };
const BVS = `uniform vec3 uPos; uniform float uHd, uRng, uTilt, uAuto, uBk, uEX, uSw; varying float vA, vR, vE; 
void main(){ float R = max(position.y, 0.0005) * uRng; vR = position.y; vE = position.z; float az, el;
#ifdef CONE
  az = uSw + cos(position.x) * ${(BW / 2).toFixed(3)} * position.z; el = sin(position.x) * ${(BW / 2).toFixed(3)}; vA = position.x;
#else
  az = position.x; el = position.z * ${(BW / 2).toFixed(3)}; vA = az;
#endif
  float ta = uTilt - sin(radians(az)) * uBk; if (uAuto > 0.5) ta = clamp(degrees(atan((${(FRZ * 0.85).toFixed(3)} - uPos.y - R * R / ${RE2.toFixed(1)}) / R)), -12.0, 8.0);
  el = radians(ta + el); float a = radians(az) + uHd; vec3 p = vec3(uPos.x + sin(a) * R, (uPos.y + R * tan(el) + R * R / ${RE2.toFixed(1)}) * uEX, uPos.z - cos(a) * R); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`;
const bm = (def, fs) => new T.ShaderMaterial({ uniforms: BU, defines: def, vertexShader: BVS, fragmentShader: 'uniform sampler2D tR; uniform float uSw, uShad, uDk, uAl; uniform vec3 uC, uCS; varying float vA, vR, vE;\n' + fs, transparent: true, depthWrite: false, side: T.DoubleSide, extensions: { derivatives: true } });
function gridGeo(us, vs, z) { const p = [], ix = [], n = us.length; vs.forEach(v => us.forEach(u => p.push(z === undefined ? u[0] : u, v, z === undefined ? u[1] : z))); for (let j = 0; j < vs.length - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; ix.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); return g; }
const lin = (a, b, n) => [...Array(n + 1)].map((_, i) => lerp(a, b, i / n)), VS = lin(0, 1, 48).map(v => v * v * 0.6 + v * 0.4);
const BEAM = group(scene), bmesh = (g, m, o) => { const k = mesh(g, m, BEAM); k.frustumCulled = false; k.renderOrder = o; k.raycast = () => {}; return k; };
const EDGE_FS = 'void main(){ float e = 1.0 - smoothstep(0.0, 1.6, (60.0 - abs(vA)) / fwidth(vA)), r = 1.0 - smoothstep(0.6, 1.8, abs(fract(vR * 4.0 + 0.5) - 0.5) / fwidth(vR * 4.0)); gl_FragColor = vec4(uC, (0.035 + 0.35 * e + 0.16 * r * step(0.1, vR)) * uAl); }';
const FANU = bmesh(gridGeo(lin(-AZ, AZ, 60), VS, 1), bm({}, EDGE_FS), 4), FANL = bmesh(gridGeo(lin(-AZ, AZ, 60), VS, -1), bm({}, EDGE_FS), 4);
const FANM = bmesh(gridGeo(lin(-AZ, AZ, 60), VS, 0), bm({}, `void main(){ vec4 q = texture2D(tR, vec2((vA + 60.5) / 121.0, vR)); float sw = exp(-abs(vA - uSw) * 0.16);
  vec4 c = vec4(uC, 0.045 + 0.13 * sw); if (q.a > 0.7) c = vec4(q.rgb, 0.8); else if (q.a > 0.3) c = vec4(q.rgb, 0.3); else if (q.a > 0.1 && uShad > 0.5) { float h = step(0.5, fract((vA * 0.55 + vR * 34.0))); c = vec4(uCS, 0.5 + 0.3 * h); }
  float r = 1.0 - smoothstep(0.6, 1.8, abs(fract(vR * 4.0 + 0.5) - 0.5) / fwidth(vR * 4.0)); c.a = max(c.a, 0.3 * r * step(0.1, vR)); gl_FragColor = vec4(c.rgb, c.a * uAl); }`), 5);
const CONE = bmesh(gridGeo(lin(0, TAU, 40), VS, 1), bm({ CONE: 1 }, 'void main(){ gl_FragColor = vec4(mix(uC, vec3(1.0), 0.25 + 0.3 * uDk), (0.2 * (1.0 - 0.55 * vR)) * uAl); }'), 5);
// senkrechter Schnitt in Flugrichtung: Keil mit Mittellinie
const CURT = bmesh((() => { const g = gridGeo(lin(-1, 1, 12).map(e => [0, e]), VS); return g; })(), bm({}, 'void main(){ float w = fwidth(vE), e = 1.0 - smoothstep(0.8, 2.4, (1.0 - abs(vE)) / w), m = (1.0 - smoothstep(0.8, 2.0, abs(vE) / w)) * step(0.5, fract(vR * 26.0)); gl_FragColor = vec4(mix(uC, vec3(1.0), 0.15 * uDk), (0.2 + 0.7 * max(e, m)) * uAl); }'), 5);
function stepBeam() {
  const a = S.ac, far = farV(S.view), on = S.fan && !inCab(S.view) && S.view !== 'nose'; BEAM.visible = on; const r = radar(), kx = Math.sin(a.hdg * DEG), kz = -Math.cos(a.hdg * DEG);
  BU.uPos.value.set(a.x, a.ft * FTK, a.z); BU.uHd.value = a.hdg * DEG; BU.uRng.value = S.rng * NMK; BU.uTilt.value = S.tilt; BU.uAuto.value = S.auto ? 1 : 0; BU.uBk.value = S.stab ? 0 : a.bank; BU.uEX.value = EX; BU.uSw.value = RAD.az; BU.uShad.value = S.shad ? 1 : 0; BU.uDk.value = isDark() || S.night ? 1 : 0; BU.uC.value.set(BU.uDk.value ? '#58c0ff' : '#1286e8');
  terrU.uPos.value.set(a.x, a.z); terrU.uHd.value = a.hdg * DEG; terrU.uRng.value = S.rng * NMK; terrU.uLit.value = S.lit && !inCab(S.view) ? 1 : 0;
  FANM.visible = farV(S.view) && (S.view !== 'side' || S.wide); FANU.visible = FANL.visible = (S.view === 'over' || S.view === 'storm' || S.view === 'chase') && !S.lit; CURT.visible = S.view === 'side'; CONE.visible = !S.lit; BU.uAl.value = S.view === 'chase' ? 0.8 : S.lit ? 0.45 : 1; NBU.uT.value = performance.now() / 1000;
}
/* ---------- Ringe, Nullgradgrenze, Wege ---------- */
const RINGS = tubes(2.2), PATHS = tubes(3.2), FRZG = group(scene), FRZM = new T.MeshBasicMaterial({ color: '#7dd3fc', transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide }), FRZD = mesh(new T.CircleGeometry(30, 72), FRZM, FRZG, null, [-Math.PI / 2, 0, 0]), FRZL = tubes(2); scene.add(RINGS, PATHS); FRZG.add(FRZL); FRZD.renderOrder = 3; for (const m of [RINGS, PATHS, FRZL]) { m.renderOrder = 12; m.raycast = () => {}; }
FRZL.geometry = tubeGeo([{ p: [...Array(96)].map((_, i) => V(Math.cos(i / 96 * TAU) * 30, 0, Math.sin(i / 96 * TAU) * 30)), c: '#0ea5e9', a: 0.9, closed: true }]);
const TRAIL = [], PCOL = { west: COK, east: CBAD, wide: COK, n: CMID }; let pathK = '';
function stepLines() {
  const L = [], y = S.ac.ft * FTK * EX, k = [S.ring, S.path, S.scn, S.rt, S.x0, S.view, EX.toFixed(2), Math.round(y * 20), S.mode2, TRAIL.length, AV.done, CELLS.length].join(); FRZG.visible = S.frz && !inCab(S.view) && !!focCell(); if (FRZG.visible) { const f = focCell(); FRZG.position.set(f.x, FRZ * EX, f.z); }
  RINGS.visible = PATHS.visible = !inCab(S.view) && S.view !== 'nose'; if (k === pathK) return; pathK = k;
  if (S.ring || AV.done && S.mode2 === 'avoid') for (const c of CELLS) { const R = edge(c) + 20 * NMK; L.push({ p: [...Array(120)].map((_, i) => V(c.x + Math.cos(i / 120 * TAU) * R, y, c.z + Math.sin(i / 120 * TAU) * R)), c: CMID, a: 0.75, dash: 60, closed: true }); }
  RINGS.geometry = tubeGeo(L.length ? L : [{ p: [V(0, -9, 0), V(0, -9.1, 0)], c: '#000' }], RINGS.geometry);
  const P_ = []; if (S.mode2 === 'avoid') { if (TRAIL.length > 2) { let q = []; for (let i = 0; i < TRAIL.length; i++) { const t = TRAIL[i], c = t[2] >= 20 ? COK : t[2] >= 10 ? CMID : CBAD; q.push(V(t[0], y, t[1])); if (i === TRAIL.length - 1 || (TRAIL[i + 1][2] >= 20 ? COK : TRAIL[i + 1][2] >= 10 ? CMID : CBAD) !== c) { if (i < TRAIL.length - 1) q.push(V(TRAIL[i + 1][0], y, TRAIL[i + 1][1])); if (q.length > 1) P_.push({ p: q, c: AV.done ? c : COWN }); q = []; } } } }
  else if (S.path) { const T_ = route(), n = 160; P_.push({ p: [...Array(n + 1)].map((_, i) => { const p = T_.at(T_.L * i / n); return V(p.x, (p.ft === null ? S.ac.ft : p.ft) * FTK * EX, p.z); }), c: S.ph ? COWN : PCOL[S.rt] || COWN, a: 0.95 }); }
  PATHS.geometry = tubeGeo(P_.length ? P_ : [{ p: [V(0, -9, 0), V(0, -9.1, 0)], c: '#000' }], PATHS.geometry);
}
/* ---------- Microburst: Luft sinkt mit dem Regen und fliesst am Boden nach allen Seiten ---------- */
const WIND = flowTubes(3.2, 0.7), WINDS = flowTubes(2.4, 0.9); W.add(WIND, WINDS); WIND.renderOrder = WINDS.renderOrder = 13;
{ const c = SCN.burst.cells[0], L = [], M = []; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, dx = Math.cos(a), dz = Math.sin(a), al = dx * RDIR.x + dz * RDIR.z, col = al < -0.35 ? '#16a34a' : al > 0.35 ? '#e0263c' : '#64748b', P_ = []; for (let k = 0; k <= 34; k++) { const u = k / 34, r = 0.35 + 3.1 * Math.pow(u, 1.6), y = RWY.el + 0.06 + 1.35 * Math.pow(1 - u, 3.2) + 0.32 * sstep(0.82, 1, u); P_.push(V(c.x + dx * r, y, c.z + dz * r)); } (i % 2 ? M : L).push({ p: P_, c: col, a: 0.95, dash: 5 }); } WIND.geometry = tubeGeo(L); WINDS.geometry = tubeGeo(M); }
WIND.visible = WINDS.visible = false;
const wsAlert = () => { if (!S.ph) return null; const c = CELLS[0], a = S.ac; if (!c || !c.burst) return null; const dx = c.x - a.x, dz = c.z - a.z, d = Math.hypot(dx, dz) / NMK, b = w180(Math.atan2(dx, -dz) / DEG - a.hdg); return pws(S.ph, Math.max(0, d - 0.55), b, a.ft - THRFT); };

/* ---------- Navigation Display ---------- */
const ndC = document.createElement('canvas'), ndG = ndC.getContext('2d'), NDW = 560, NCX = 280, NCY = 478, NDR = 392; ndC.width = ndC.height = NDW;
const insC = $('#insC'), insG = insC.getContext('2d'); insC.width = insC.height = NDW;
const lutN = 280, lut = new Int32Array(lutN * lutN), ndI = document.createElement('canvas'); ndI.width = ndI.height = lutN; const ndIG = ndI.getContext('2d'), ndID = ndIG.createImageData(lutN, lutN);
for (let j = 0; j < lutN; j++) for (let i = 0; i < lutN; i++) { const x = (i + 0.5) * 2 - NCX, y = NCY - (j + 0.5) * 2, r = Math.hypot(x, y) / NDR, a = Math.atan2(x, y) / DEG; lut[j * lutN + i] = y > 0 && r < 1 && Math.abs(a) <= AZ ? (Math.floor(r * NB) * NA + Math.round(a) + AZ) : -1; }
const MONO = '"IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace', DC = { g: '#3ce46c', c: '#33d3ff', a: '#ff9d1e', r: '#ff3a33', m: '#ff55ee', w: '#f1f3f5', y: '#ffdf1f' };
function drawND(tiny) {
  const g = ndG, a = S.ac, R = NDR; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, NDW, NDW); g.textBaseline = 'middle'; g.lineJoin = 'round';
  const on = !(S.gnd && !S.fan); if (on) { const D = ndID.data; for (let i = 0; i < lut.length; i++) { const k = lut[i]; if (k < 0 || !(radD[k * 4 + 3] > 60)) { D[i * 4 + 3] = 0; continue; } D[i * 4] = radD[k * 4]; D[i * 4 + 1] = radD[k * 4 + 1]; D[i * 4 + 2] = radD[k * 4 + 2]; D[i * 4 + 3] = 255; } ndIG.putImageData(ndID, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(ndI, 0, 0, NDW, NDW); g.imageSmoothingEnabled = true; }
  const tx = (s, x, y, c, z, al, w) => { g.fillStyle = c; g.font = `${w || 600} ${z}px ${MONO}`; g.textAlign = al || 'left'; g.fillText(s, x, y); }, A0 = -Math.PI / 2 - 44 * DEG, A1 = -Math.PI / 2 + 44 * DEG;
  g.save(); g.beginPath(); g.rect(0, 0, NDW, NDW); g.clip(); g.strokeStyle = DC.w; g.lineWidth = 3; g.beginPath(); g.arc(NCX, NCY, R, A0, A1); g.stroke(); g.lineWidth = 2; g.setLineDash([8, 10]); for (const f of [0.25, 0.5, 0.75]) { g.beginPath(); g.arc(NCX, NCY, R * f, A0 - 0.2, A1 + 0.2); g.stroke(); } g.setLineDash([]);
  for (let h = Math.ceil((a.hdg - 44) / 5) * 5; h <= a.hdg + 44; h += 5) { const q = (h - a.hdg - 90) * DEG, l = h % 10 ? 9 : 17; g.lineWidth = 2.6; g.beginPath(); g.moveTo(NCX + R * Math.cos(q), NCY + R * Math.sin(q)); g.lineTo(NCX + (R + l) * Math.cos(q), NCY + (R + l) * Math.sin(q)); g.stroke(); if (h % 10 === 0) { const big = h % 30 === 0; tx(String(w360(h) / 10), NCX + (R + 34) * Math.cos(q), NCY + (R + 34) * Math.sin(q), DC.w, big ? 25 : 19, 'center'); } }
  g.strokeStyle = DC.y; g.lineWidth = 5; g.beginPath(); g.moveTo(NCX, NCY - R - 18); g.lineTo(NCX, NCY - R + 18); g.stroke(); const rl = f => { const v = S.rng * f; return v % 1 ? v.toFixed(1) : v; };
  for (const f of [0.5, 0.75]) for (const s of [-1, 1]) tx(rl(f), NCX + s * R * f * Math.sin(0.74), NCY - R * f * Math.cos(0.74) + 15, DC.c, 20, 'center');
  // Weg voraus: geplanter Flugweg oder Zielpunkt der Übung
  const P_ = (x, z) => { const dx = x - a.x, dz = z - a.z, d = Math.hypot(dx, dz) / NMK / S.rng * R, b = Math.atan2(dx, -dz) - a.hdg * DEG; return [NCX + Math.sin(b) * d, NCY - Math.cos(b) * d]; };
  g.save(); g.beginPath(); g.arc(NCX, NCY, R, Math.PI, TAU); g.closePath(); g.clip(); g.strokeStyle = DC.g; g.lineWidth = 3; g.beginPath(); g.moveTo(NCX, NCY); if (S.mode2 === 'avoid') { g.setLineDash([14, 9]); g.lineTo(...P_(0, Z1)); } else for (let s = S.s; s <= Math.min(RT.L, S.s + S.rng * NMK * 1.2); s += 2) { const p = RT.at(s); g.lineTo(...P_(p.x, p.z)); } g.stroke(); g.setLineDash([]); g.restore();
  if (S.mode2 === 'avoid') { const b = AV.tgt - a.hdg, q = (b - 90) * DEG; if (Math.abs(w180(b)) < 44) { g.strokeStyle = DC.c; g.lineWidth = 3; g.beginPath(); const X = NCX + R * Math.cos(q), Y_ = NCY + R * Math.sin(q), u = [Math.cos(q), Math.sin(q)]; g.moveTo(X, Y_); g.lineTo(X + u[0] * 18 - u[1] * 9, Y_ + u[1] * 18 + u[0] * 9); g.lineTo(X + u[0] * 18 + u[1] * 9, Y_ + u[1] * 18 - u[0] * 9); g.closePath(); g.stroke(); } }
  // Scherwind: rote Streifen in gelben Peilstrahlen
  const al = wsAlert(); if (al) { const c = CELLS[0], [x, y] = P_(c.x, c.z), b = Math.atan2(x - NCX, NCY - y), d = Math.hypot(x - NCX, NCY - y), px = R / S.rng, w = 0.75 * px; g.save(); g.translate(NCX, NCY); g.rotate(b); g.strokeStyle = '#ffdf1f'; g.lineWidth = 3; for (const s of [-1, 1]) { const q = s * w / d; g.beginPath(); g.moveTo(Math.sin(q) * (d + w), -Math.cos(q) * (d + w)); g.lineTo(Math.sin(q) * R, -Math.cos(q) * R); g.stroke(); } for (let k = 0; k < 7; k++) { g.fillStyle = k % 2 ? '#000' : '#ff2a2a'; g.beginPath(); const r0 = d - w + k * w * 2 / 7, r1 = r0 + w * 2 / 7 + 0.6, q = w / d; g.arc(0, 0, r1, -Math.PI / 2 - q, -Math.PI / 2 + q); g.arc(0, 0, Math.max(1, r0), -Math.PI / 2 + q, -Math.PI / 2 - q, true); g.fill(); } g.restore(); if (al !== 'advisory') tx('W/S AHEAD', NCX, NCY + 58, al === 'warning' ? DC.r : DC.a, 28, 'center', 700); }
  g.strokeStyle = DC.y; g.lineWidth = 5; g.beginPath(); g.moveTo(NCX, NCY - 24); g.lineTo(NCX, NCY + 26); g.moveTo(NCX - 24, NCY - 4); g.lineTo(NCX + 24, NCY - 4); g.moveTo(NCX - 10, NCY + 22); g.lineTo(NCX + 10, NCY + 22); g.stroke(); g.restore();
  const gs = S.gnd ? 0 : S.ph ? 140 : 450; tx('GS', 12, 20, DC.w, 18); tx(String(gs), 44, 20, DC.g, 23); tx('TAS', 104, 20, DC.w, 18); tx(String(gs), 148, 20, DC.g, 23); if (!S.ph && !S.gnd) { tx('270/60', 12, 48, DC.g, 21); g.save(); g.translate(26, 82); g.rotate((90 - a.hdg) * DEG); g.strokeStyle = DC.g; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 16); g.lineTo(0, -16); g.moveTo(-6, -8); g.lineTo(0, -16); g.lineTo(6, -8); g.stroke(); g.restore(); }
  tx(on ? { wx: 'WX', wxt: 'WX+T', map: 'MAP' }[S.mode] : 'WXR OFF', 548, 20, on ? DC.g : DC.w, 23, 'right'); if (on) { tx(S.auto ? 'AUTO' : 'MAN', 548, 480, DC.w, 19, 'right'); tx('TILT ' + (S.auto ? sgn(Math.round(autoTilt(a.ft, S.rng / 2) * 2) / 2, 1) : sgn(S.tilt, S.tilt % 0.5 ? 2 : 1)) + '°', 548, 508, DC.c, 23, 'right'); tx(S.gain ? 'GAIN ' + sgn(S.gain) : 'CAL', 548, 537, S.gain ? DC.a : DC.g, 21, 'right'); } tx(String(S.rng) + ' NM', 12, 537, DC.c, 21);
}
let ndT = -1e9, ndK = '', otherT = 0;
function drawScreens(now, force) {
  if (!force && now - ndT < 60 && now > ndT) return; ndT = now; drawND(); if (!$('#inst').hidden) insG.drawImage(ndC, 0, 0);
  if (!inside) return; for (const d of AK.DU.nd) { d.x.setTransform(1, 0, 0, 1, 0, 0); d.x.drawImage(ndC, 0, 0, d.cv.width, d.cv.height); AK.duEnd(d); }
  if (!force && now - otherT < 200 && now > otherT) return; otherT = now; const a = S.ac, f = (n, c) => [n, c], ps = { pwr: 1, roll: a.bank * DEG, pitch: a.pitch, slip: 0, fd: 1, fdp: 0, fdr: 0, ias: S.ph ? 140 : 272, iasT: S.ph ? 140 : 272, spdMan: false, vmax: S.ph ? 177 : 310, vls: S.ph ? 131 : 215, trend: 0, mach: S.ph ? 0 : 0.78, alt: a.ft, altT: Math.round(a.ft / 1000) * 1000, altMan: true, gnd: !!S.ph, vs: S.rt === 'app' ? -700 : 0, hdg: a.hdg, trk: a.hdg, std: !S.ph, ils: null, fma: [[f('SPEED', DC.g)], [f(S.rt === 'app' ? 'G/S' : 'ALT CRZ', DC.g)], [f(S.mode2 === 'avoid' ? 'HDG' : 'NAV', DC.g)], [], [f('AP1', DC.w), f('1 FD 2', DC.w), f('A/THR', DC.w)]].map(c => c.map(q => q)) };
  for (const d of AK.DU.pfd) AK.drawPFD(d, ps); AK.drawISIS(AK.DU.isis, ps); if (!drawScreens.e) { drawScreens.e = 1; AK.drawEWD(AK.DU.ewd, { pwr: 1, n1: [0.84, 0.84], n2: [0.92, 0.92], thr: 0.74, lim: ['CLB', '86.0%'], fob: 9800, slat: 0, flap: 0, conf: '0', memo: [['SEAT BELTS', DC.g]] }); AK.drawSD(AK.DU.sd, { pwr: 1, page: 'hyd', hyd: [3000, 3000, 3000], ptu: 0, rat: 0, eng: [1, 1], bluePump: 1, yelec: 0, tat: -22, sat: -54, gw: 75000 }); AK.COCKPIT.thr.forEach(g => { g.rotation.z = 0.18; }); }
}
/* ---------- Schnitt: Höhe über Entfernung in Flugrichtung ---------- */
const SECN = [116, 52], secI = document.createElement('canvas'); secI.width = SECN[0]; secI.height = SECN[1]; const secIG = secI.getContext('2d'), secD = secIG.createImageData(...SECN); let secK = '';
const NOCELL = [];   // in der Ausweich-Übung verrät der Schnitt nichts
function drawSec(c, w, h) {
  if (!c || !c.offsetParent) return; if (c.width !== w * 2) { c.width = w * 2; c.height = h * 2; } const g = c.getContext('2d'), a = S.ac, rg = S.rng, top = S.ph ? 12000 : 50000, X0 = 30, X1 = w - 6, Y0 = h - 20, Y1 = 8, X = nm => X0 + nm / rg * (X1 - X0), YY = ft => Y0 - ft / top * (Y0 - Y1), sx = Math.sin(a.hdg * DEG), cz = -Math.cos(a.hdg * DEG), at = nm => [a.x + sx * nm * NMK, a.z + cz * nm * NMK];
  const cl = S.hideWx ? NOCELL : CELLS, k = [Math.round(a.x * 2), Math.round(a.z * 2), Math.round(a.hdg), rg, top].join(); if (k !== secK || drawSec.c !== cl) { secK = k; drawSec.c = cl; const D = secD.data; for (let j = 0, q = 0; j < SECN[1]; j++) for (let i = 0; i < SECN[0]; i++, q += 4) { const [x, z] = at((i + 0.5) / SECN[0] * rg), v = dbzAt(cl, x, (1 - (j + 0.5) / SECN[1]) * top * FTK, z), n = v >= 50 ? 4 : v >= 40 ? 3 : v >= 30 ? 2 : v >= 20 ? 1 : 0, u = n ? RGB[n] : v > 4 ? [150, 170, 200] : [0, 0, 0]; D[q] = u[0]; D[q + 1] = u[1]; D[q + 2] = u[2]; D[q + 3] = n ? 235 : v > 4 ? 80 : 0; } secIG.putImageData(secD, 0, 0); }
  g.setTransform(2, 0, 0, 2, 0, 0); g.fillStyle = '#0c1524'; g.fillRect(0, 0, w, h); g.imageSmoothingEnabled = false; g.drawImage(secI, X0, Y1, X1 - X0, Y0 - Y1); g.save(); g.beginPath(); g.rect(X0, Y1, X1 - X0, Y0 - Y1); g.clip();
  const line = (o, col, wd, ds) => { g.strokeStyle = col; g.lineWidth = wd; g.setLineDash(ds || []); g.beginPath(); for (let i = 0; i <= 60; i++) { const nm = Math.max(0.01, i / 60 * rg); g[i ? 'lineTo' : 'moveTo'](X(nm), YY(beamFt(a.ft, nm, (S.auto ? autoTilt(a.ft, nm) : S.tilt) + o))); } g.stroke(); g.setLineDash([]); };
  g.fillStyle = 'rgba(88,192,255,.22)'; g.beginPath(); for (const o of [1, -1]) for (let i = 0; i <= 40; i++) { const nm = Math.max(0.01, (o > 0 ? i : 40 - i) / 40 * rg); g.lineTo(X(nm), YY(beamFt(a.ft, nm, (S.auto ? autoTilt(a.ft, nm) : S.tilt) + o * BW / 2))); } g.fill(); line(BW / 2, '#58c0ff', 1.2); line(-BW / 2, '#58c0ff', 1.2); line(0, '#cfeaff', 1.2, [4, 3]);
  g.strokeStyle = '#7dd3fc'; g.setLineDash([2, 3]); g.beginPath(); g.moveTo(X0, YY(FRZ / FTK)); g.lineTo(X1, YY(FRZ / FTK)); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#7a6a4f'; g.beginPath(); g.moveTo(X0, Y0); for (let i = 0; i <= 120; i++) { const nm = i / 120 * rg, [x, z] = at(nm); g.lineTo(X(nm), YY(hK(x, z) / FTK)); } g.lineTo(X1, Y0); g.fill(); g.restore();
  g.fillStyle = '#ff5fa2'; g.beginPath(); g.moveTo(X0 + 9, YY(a.ft)); g.lineTo(X0 - 1, YY(a.ft) - 4.5); g.lineTo(X0 - 1, YY(a.ft) + 4.5); g.fill(); g.font = '600 9.5px Inter, system-ui, sans-serif'; g.fillStyle = '#9fb2cc'; g.textAlign = 'right'; g.textBaseline = 'middle'; for (const f of S.ph ? [0, 5000, 10000] : [0, 20000, 40000]) g.fillText(f ? f / 1000 + 'k ft' : '0', X0 - 3, YY(f)); g.textAlign = 'center'; for (const f of w < 300 && rg > 99 ? [0.25, 0.5] : [0.25, 0.5, 0.75]) g.fillText(rg * f, X(rg * f), h - 9); g.textAlign = 'right'; g.fillText(rg + ' NM', X1, h - 9); g.textAlign = 'left'; g.fillStyle = '#7dd3fc'; g.fillText('0 °C', X0 + 4, YY(FRZ / FTK) - 6);
}
let instK = '';
function drawInst() { const f = $('#inst'), show = !S.quiz && !(S.view === 'nd'); if (String(show) !== instK) { instK = String(show); f.hidden = !show; } }
