// An und hinter der Piste: nasser Belag, farbige Bänder der Fehlerkette, die Linie «hier könntest du noch halten», Streifen und RESA, EMAS,
// Zaun mit Strasse, Spuren im weichen Boden, Gischt und Staub am Flugzeug, dazu die drei echten Pisten im gleichen Massstab.
const group = (parent, pos) => { const g = new T.Group(); if (pos) g.position.set(...pos); if (parent) parent.add(g); return g; };
const unit = new T.PlaneGeometry(1, 1); unit.rotateX(-Math.PI / 2); unit.translate(0.5, 0, 0);
const plane = (c, a, off, par) => { const m = new T.Mesh(unit, new T.MeshBasicMaterial({ color: lin(c), transparent: true, opacity: a, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -off, polygonOffsetUnits: -6 * off, toneMapped: false })); m.renderOrder = off; m.frustumCulled = false; (par || scene).add(m); return m; };
const setR = (m, x0, x1, z, w, y) => { m.position.set(x0, y || 0.1, z); m.scale.set(Math.max(0.01, x1 - x0), 1, w); };

/* ---------- Belag: trocken oder nass ---------- */
const DRY = { c: RM.rwy.color.clone(), r: RM.rwy.roughness };
RM.rwy.color.copy(DRY.c).multiplyScalar(0.62); RM.rwy.roughness = 0.34; RM.rwy.envMapIntensity = 0.75; RM.rub.opacity = 0.7;

/* ---------- Bänder neben der Piste: normale Landestrecke und die Meter, die jeder Fehler dazulegt ---------- */
const bandT = { value: 0 };
const bandM = c => new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -10, polygonOffsetUnits: -60, uniforms: { uC: { value: new T.Color(c) }, uL: { value: 1 }, uW: { value: 8 }, uT: bandT },
  vertexShader: 'varying vec2 vU; void main(){ vU = vec2(position.x, position.z + 0.5); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform vec3 uC; uniform float uL, uW, uT; varying vec2 vU;
void main(){ float x = vU.x * uL, y = vU.y * uW, px = max(length(vec2(dFdx(x), dFdy(x))), 0.001), py = max(length(vec2(dFdx(y), dFdy(y))), 0.001), e = min(y, uW - y), ex = min(x, uL - x), w = uW * 0.055;
  float rim = 1.0 - smoothstep(w, w + py * 1.4, e); rim = max(rim, 1.0 - smoothstep(w, w + px * 1.4, ex));
  float P = uW * 2.6, q = fract((x - uT * 14.0 + abs(y - uW * 0.5) * 0.9) / P), aa = clamp(px / P * 1.5, 0.004, 0.3), ch = smoothstep(0.0, aa, q) * (1.0 - smoothstep(0.24, 0.24 + aa, q)) * (1.0 - smoothstep(0.18, 0.5, px / P));
  gl_FragColor = vec4(mix(uC, vec3(1.0), 0.18 * ch + 0.25 * rim), mix(0.8, 1.0, max(rim, ch))); }` });
const BAND = {}, BANDG = new T.Group(); scene.add(BANDG);
for (const k of ['base'].concat(RX.FK)) { const m = new T.Mesh(unit, bandM(k === 'base' ? C.base : RX.F[k].c)); m.renderOrder = 11; m.frustumCulled = false; BANDG.add(m); BAND[k] = { m, x0: 0, x1: 0, on: false, i: 0 }; }
let CH = null;
function setBands() { CH = RX.chain(chainCfg()); for (const k in BAND) BAND[k].on = false; Object.assign(BAND.base, { on: true, x0: 0, x1: CH.base }); CH.seg.forEach(([k, a, b], i) => Object.assign(BAND[k], { on: true, x0: a, x1: b, i: i + 1 })); }
const bandZ = () => S.view === 'map' ? [96, 46] : [43, 9];
function placeBands() { const on = S.scene === 'over' && !S.ga && /^(map|side|chase)$/.test(S.view), [z, w] = bandZ(); BANDG.visible = on; if (!on) return; bandT.value = S.t % 1000; for (const k in BAND) { const b = BAND[k]; b.m.visible = b.on; if (b.on) { setR(b.m, b.x0, b.x1, z, w, 0.14); b.m.material.uniforms.uL.value = b.x1 - b.x0; b.m.material.uniforms.uW.value = w; } } }

/* ---------- Lichtvorhänge quer zur Piste: Ende der Aufsetzzone, bester Haltepunkt ---------- */
const _cg = new T.PlaneGeometry(1, 1); _cg.translate(0, 0.5, 0); _cg.rotateY(Math.PI / 2);
const curtain = c => { const m = new T.Mesh(_cg, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, uniforms: { uC: { value: new T.Color(c) }, uA: { value: 1 } },
  vertexShader: 'varying vec2 vU; void main(){ vU = vec2(position.z + 0.5, position.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform vec3 uC; uniform float uA; varying vec2 vU; void main(){ float v = vU.y, a = 0.62 * pow(1.0 - v, 1.6) * uA; a = max(a, (1.0 - smoothstep(0.02, 0.045, v)) * max(uA, 0.5)); gl_FragColor = vec4(mix(uC, vec3(1.0), 0.3 * (1.0 - smoothstep(0.0, 0.06, v))), a); }' })); m.renderOrder = 23; m.frustumCulled = false; scene.add(m); const f = plane(c, 0.95, 13); f.scale.set(1.6, 1, RW.W); return { m, f, set(x, on, c1) { m.visible = f.visible = on; if (!on) return; const big = S.view === 'map'; m.position.set(x, 0.1, 0); m.scale.set(1, big ? 60 : 9, RW.W + 8); f.position.set(x - (big ? 5 : 0.8), 0.13, 0); f.scale.set(big ? 10 : 1.6, 1, RW.W); m.material.uniforms.uA.value = smooth(Math.abs(x - craft.position.x), 24, 90); if (c1) { m.material.uniforms.uC.value.set(c1); f.material.color.copy(lin(c1)); } } }; };
const tdzL = curtain('#ffffff'), bestL = curtain(C.ok);
const margin = o => RX.L - o.best, mCol = m => m < 0 ? C.red : m < 250 ? C.amb : C.ok;

/* ---------- Streifen, RESA, EMAS, Zaun und Strasse ---------- */
const ENDG = new T.Group(); scene.add(ENDG);
const stripF = plane('#ffffff', 0.13, 5, ENDG), resaF = plane('#ffb52e', 0.15, 6, ENDG), resaL = tubes(2.4); resaL.renderOrder = 12; ENDG.add(resaL); setR(stripF, RW.L, RW.L + RX.STRIP, 0, 90, 0.08);
const EMS = new T.Group(); scene.add(EMS);
{ const [a, b] = RX.BED, w = 46, t = cnvT(256, 256, x => { x.fillStyle = '#9f9c94'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 700; i++) { x.fillStyle = `rgba(${rnd() < 0.5 ? '30,32,36' : '235,238,242'},${rnd() * 0.12})`; x.fillRect(rnd() * 256, rnd() * 256, 3 + rnd() * 10, 3 + rnd() * 10); } x.strokeStyle = 'rgba(30,34,40,.75)'; x.lineWidth = 5; for (let i = 0; i <= 256; i += 64) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 256); x.moveTo(0, i); x.lineTo(256, i); x.stroke(); } });
  t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set((b - a) / 9.6, w / 9.6); const g = new T.BoxGeometry(b - a, 0.6, w, 40, 1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, 0.3 - 0.4 * (1 - smooth(p.getX(i) + (b - a) / 2, 0, 45))); g.computeVertexNormals();
  const m = new T.Mesh(g, mS(0xffffff, { map: t, roughness: 0.95 })); m.position.set((a + b) / 2, 0.3, 0); m.receiveShadow = true; EMS.add(m); const y = plane('#f2b705', 0.95, 8, EMS); setR(y, a - 6, a - 3, 0, w); const p2 = plane('#5a5c5e', 1, 4, EMS); setR(p2, RW.L, a, 0, w, 0.05); }
// Zaun (die Mitte fehlt, sobald das Flugzeug durch ist) und Strasse mit Autos
const ROAD = new T.Group(); scene.add(ROAD); let fenceMid = null; const CARS = [];
{ const W = 420, tex = cnvT(64, 64, x => { x.clearRect(0, 0, 64, 64); x.strokeStyle = 'rgba(190,196,202,.95)'; x.lineWidth = 2.4; for (let i = -64; i <= 64; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 64, 64); x.moveTo(i + 64, 0); x.lineTo(i, 64); x.stroke(); } }); tex.wrapS = tex.wrapT = T.RepeatWrapping;
  const wire = (z0, z1) => { const g = new T.Group(), t = tex.clone(); t.needsUpdate = true; t.repeat.set((z1 - z0) / 1.4, 1.7); const m = new T.Mesh(new T.PlaneGeometry(z1 - z0, 2.4), new T.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.25, side: T.DoubleSide, roughness: 0.5, metalness: 0.4 })); m.rotation.y = Math.PI / 2; m.position.set(0, 1.25, (z0 + z1) / 2); g.add(m); const n = Math.round((z1 - z0) / 5), po = new T.InstancedMesh(new T.CylinderGeometry(0.05, 0.05, 2.7, 6), mS(0x8b949c, { metalness: 0.5, roughness: 0.4 }), n + 1), q = new T.Matrix4(); for (let i = 0; i <= n; i++) po.setMatrixAt(i, q.makeTranslation(0, 1.35, z0 + i * (z1 - z0) / n)); po.castShadow = true; g.add(po); ROAD.add(g); return g; };
  wire(-W / 2, -20); wire(20, W / 2); fenceMid = wire(-20, 20);
  const mk = (a, b, m, y) => { const q = []; rc(q, a, b, -W / 2, W / 2); ROAD.add(quads(q, m, 1 / 24, y)); }; mk(10, 18, RM.twy, 0.03); { const q = []; for (let z = -W / 2; z < W / 2; z += 9) rc(q, 13.93, 14.07, z, z + 4); for (const e of [10.3, 17.6]) rc(q, e, e + 0.12, -W / 2, W / 2); ROAD.add(quads(q, RM.white, 0.025, 0.04)); }
  const gl = mS(0x18222e, { roughness: 0.15, metalness: 0.4, envMapIntensity: 1 }), ty = mS(0x15171a);
  for (const [z, l, c] of [[-46, 0, 0x2f6fd0], [-27, 1, 0xe5e7ea], [31, 0, 0x4c070c], [55, 1, 0x4a5058], [-96, 0, 0xd8d9d6]]) { const g = new T.Group(); const b = (w, h, d, m, y, zz) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(0, y, zz || 0); o.castShadow = true; g.add(o); }; b(1.8, 0.62, 4.3, mS(c, { roughness: 0.35, metalness: 0.2, envMapIntensity: 0.9 }), 0.62); b(1.55, 0.52, 2.2, gl, 1.16, -0.15); b(1.5, 0.06, 1.7, mS(c, { roughness: 0.35 }), 1.44, -0.15); for (const sx of [-0.85, 0.85]) for (const sz of [-1.35, 1.35]) { const w = new T.Mesh(new T.CylinderGeometry(0.32, 0.32, 0.22, 14), ty); w.rotation.z = Math.PI / 2; w.position.set(sx, 0.32, sz); g.add(w); } g.position.set(l ? 16 : 12, 0, z); ROAD.add(g); CARS.push(g); } }
const LOCG = airport.children.find(o => o.isGroup && Math.abs(o.position.x - (RW.resa + 70)) < 0.5 && Math.abs(o.position.z) < 0.5);   // Landekurssender
let endK = '';
function setEnd(e) { if (endK === e) return; endK = e; const a = RW.L + RX.STRIP, b = a + RX.END[e].len, w = 45, L = []; setR(resaF, a, b, 0, 90, 0.08); const q = [[a, -w], [b, -w], [b, w], [a, w], [a, -w]]; for (let i = 0; i < 4; i++) { const A = V(q[i][0], 0.25, q[i][1]), B = V(q[i + 1][0], 0.25, q[i + 1][1]); for (let k = 0; k < 24; k += 2) L.push({ p: seg(A.clone().lerp(B, k / 24), A.clone().lerp(B, (k + 1.1) / 24), 4), c: '#ffb52e', a: 0.95 }); } tubeGeo(L, resaL.geometry); EMS.visible = e === 'emas'; ROAD.position.x = RX.fenceX(e); if (LOCG) LOCG.visible = e !== 'r90'; }

/* ---------- Spuren im weichen Boden ---------- */
const RUT = new T.Mesh(new T.BufferGeometry(), new T.ShaderMaterial({ uniforms: { uT: { value: 0 }, uC: { value: new T.Color('#3b2a1a') } }, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -13, polygonOffsetUnits: -70, vertexShader: MARK.material.vertexShader, fragmentShader: 'uniform float uT; uniform vec3 uC; varying vec2 vK; void main(){ if (vK.x > uT) discard; gl_FragColor = vec4(uC, vK.y); }' })); RUT.frustumCulled = false; RUT.renderOrder = 9; scene.add(RUT);
const softAt = (x, z) => x > RW.L + 1 ? (S.end === 'emas' && x < RX.BED[1] ? x > RX.BED[0] + 12 : true) : Math.abs(z) > RX.EDGE + RX.SHOULDER;
function buildRuts(R) { const P = [], K = [], I = []; let n = 0; for (const [zo, w, xo] of [[-LW.AC.zm, 0.75, 0], [LW.AC.zm, 0.75, 0], [0, 0.42, 16.9]]) { let on = false; for (const o of R.tr) { const x = o.x + xo * Math.cos(o.psi) - zo * Math.sin(o.psi), z = o.z + zo * Math.cos(o.psi) + xo * Math.sin(o.psi); if (o.air || !softAt(x, z)) { on = false; continue; } const y = S.end === 'emas' && x > RX.BED[0] && x < RX.BED[1] ? 0.64 : 0.1; P.push(x, y, z - w, x, y, z + w); K.push(o.t, 0.82, o.t, 0.82); if (on) I.push(n - 2, n - 1, n, n, n - 1, n + 1); n += 2; on = true; } } RUT.geometry.dispose(); const g = RUT.geometry = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aK', new T.Float32BufferAttribute(K, 2)); g.setIndex(I); RUT.material.uniforms.uC.value.set(S.end === 'emas' ? '#55585c' : '#3b2a1a'); }
// zerbrochene Blöcke neben den Spuren im EMAS
const RUBB = new T.InstancedMesh(new T.BoxGeometry(1, 0.6, 0.8), mS(0x9b978d, { roughness: 1 }), 150), RUBD = (() => { const R = mulberry(4177); return [...Array(150)].map((_, i) => [i / 150, (i % 2 ? 1 : -1) * (3.8 + (R() < 0.5 ? -1 : 1) * (0.85 + 1.3 * R() * R())), 0.12 + 0.36 * R() * R(), R() * 6, R() * 6]); })(), _bo = new T.Object3D(); RUBB.frustumCulled = false; RUBB.castShadow = RUBB.receiveShadow = true; EMS.add(RUBB);
function placeRubble(x) { if (!EMS.visible) return; const a0 = RX.BED[0] + 14, len = RX.BED[1] - a0; RUBD.forEach((r, i) => { const q = a0 + r[0] * len; _bo.position.set(q, 0.62 + r[2] * 0.25, r[1]); _bo.rotation.set(r[3], r[4], r[3]); _bo.scale.setScalar(q < x - 1 && x > RX.BED[0] ? r[2] : 0.0001); _bo.updateMatrix(); RUBB.setMatrixAt(i, _bo.matrix); }); RUBB.instanceMatrix.needsUpdate = true; }

/* ---------- Gischt und Staub am Flugzeug (Volumen) ---------- */
const FX = group(craft), VX = {
  wl: volume(FX, [-0.6, 0.35, -3.8], [0, 0, Math.PI - 0.13], 24, 6, 2, { r0: 0.1, sp: 2.2, soft: 0.12 }), wr: volume(FX, [-0.6, 0.35, 3.8], [0, 0, Math.PI - 0.13], 24, 6, 2, { r0: 0.1, sp: 2.2, soft: 0.12 }), wn: volume(FX, [16.2, 0.2, 0], [0, 0, Math.PI - 0.1], 15, 4, 2, { r0: 0.1, sp: 2.2, soft: 0.15 }),
  rl: volume(FX, [7.6, 1.5, -5.75], [0, 0.42, -0.06], 15, 7, 2, { r0: 0.16, sp: 1.6, soft: 0.2 }), rr: volume(FX, [7.6, 1.5, 5.75], [0, -0.42, -0.06], 15, 7, 2, { r0: 0.16, sp: 1.6, soft: 0.2 }),
  dust: volume(FX, [-1.5, 0.3, 0], [0, 0, Math.PI - 0.06], 26, 10, 3, { r0: 0.34, sp: 1.8, soft: 0.1 }),
};
function placeFx(o, soft) { const k = /^(pilot|map|top|lanes)$/.test(S.view) ? 0 : 1, g = o.gs * KT, w = !o.air && !soft ? k * 0.5 * smooth(g, 14, 45) : 0; VX.wl.set(w); VX.wr.set(w); VX.wn.set(o.cN > 0.05 ? w * 0.8 : 0); const r = !o.air && !soft && o.rn > 0.6 ? k * 0.34 * smooth(o.rn, 0.6, 1) * smooth(g, 12, 30) : 0; VX.rl.set(r); VX.rr.set(r); VX.dust.set(soft && g > 3 ? k * 0.95 * clamp(g / 25, 0, 1) : 0); }
let revK = -1; function setRev(k) { k = Math.round(k * 25) / 25; if (!A321 || !A321.ENG || revK === k) return; revK = k; for (const E of A321.ENG) E.setReverser(k); }

/* ---------- Drei echte Pisten nebeneinander im gleichen Massstab ---------- */
const LAN = new T.Group(); scene.add(LAN); const LANE = {}; LAN.visible = false;
{ const sh = new T.Shape(); [[22, 0], [18, 2], [6, 2.1], [-3, 17.5], [-7, 17.5], [-1.5, 2.1], [-15, 1.6], [-20, 7], [-22.5, 7], [-20, 0]].forEach(([x, y], i) => sh[i ? 'lineTo' : 'moveTo'](x, y)); [[-20, 0], [-22.5, -7], [-20, -7], [-15, -1.6], [-1.5, -2.1], [-7, -17.5], [-3, -17.5], [6, -2.1], [18, -2], [22, 0]].forEach(p => sh.lineTo(...p)); const ic = new T.ShapeGeometry(sh); ic.rotateX(Math.PI / 2);
  Object.keys(CASES).forEach((k, i) => { const q = CASES[k], z = -230 + i * 270, w = 92, g = new T.Group(); LAN.add(g); const P = (c, a, off, x0, x1, zz, ww) => { const m = plane(c, a, off, g); setR(m, x0, x1, zz, ww, 0.2); return m; };
    P('#3c4046', 0.96, 6, 0, q.len, z, w); for (const s of [-1, 1]) P('#e8eaec', 0.9, 7, 0, q.len, z + s * (w / 2 - 1.5), 3); for (let x = 60; x < q.len - 60; x += 110) P('#e8eaec', 0.75, 7, x, x + 55, z, 2); P('#ffffff', 0.95, 7, 0, 8, z, w); P('#ffffff', 0.95, 8, q.len - 8, q.len, z, w);
    const run = P('#ffb52e', 0.9, 8, q.td, q.td + 1, z, 34), past = P(C.red, 0.95, 8, q.len, q.len + 1, z, 34), pl = new T.Mesh(ic, new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide, toneMapped: false, depthTest: false })); pl.scale.setScalar(4.4); pl.renderOrder = 26; g.add(pl);
    const a = ((q.v0 * KT) ** 2 - (q.v1 * KT) ** 2) / 2 / (q.len - q.td), t1 = (q.v0 - q.v1) * KT / a, b = (q.v1 * KT) ** 2 / 2 / q.past, t2 = q.v1 * KT / b; LANE[k] = Object.assign({ z, run, pastM: past, pl, a, b, t1, t2 }, q); }); }
const CT0 = 5, CT = CT0 + Math.max(...Object.values(LANE).map(q => q.t1 + q.t2)) + 2;
// Ort und Fahrt des Flugzeugs auf seiner Piste zur Zeit t (Sekunden nach dem Anfang; Aufsetzen bei CT0)
function laneAt(q, t) { const u = t - CT0, v0 = q.v0 * KT, v1 = q.v1 * KT; if (u < 0) return [q.td + v0 * u, q.v0]; if (u < q.t1) return [q.td + v0 * u - q.a * u * u / 2, (v0 - q.a * u) / KT]; const w = Math.min(u - q.t1, q.t2); return [q.len + v1 * w - q.b * w * w / 2, (v1 - q.b * w) / KT]; }
function placeLanes(t) { LAN.visible = S.scene === 'cases'; airport.visible = !LAN.visible; if (!LAN.visible) return; for (const k in LANE) { const q = LANE[k], [x] = laneAt(q, t); q.x = x; q.pl.position.set(x, 0.6, q.z); setR(q.run, q.td, Math.max(q.td + 0.1, Math.min(x, q.len)), q.z, 34, 0.24); q.run.visible = x > q.td; q.pastM.visible = x > q.len; setR(q.pastM, q.len, Math.max(q.len + 0.1, x), q.z, 34, 0.24); const f = S.cs === k; q.pl.material.color.set(f ? '#ff3d8b' : '#ffffff'); } }
