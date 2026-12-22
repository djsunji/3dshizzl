// Europa als Tischplatte mit echtem Relief (karte.webp und 06-hoehen.js aus flugplan/). Jeder Treibstoffmenge gehört ein Stück Weg in
// derselben Farbe wie ihre Schicht im Tank: Trip, Warteschleifen, Weg zum Ausweichflugplatz, letzte 30 Minuten.
const MAPG = new T.Group(); scene.add(MAPG);
const HM = (() => { const b = atob(HOEHEN.b64), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return a; })();
function hM(lat, lon) {                                                     // Höhe in Metern
  const x = clamp((lon - MAP.lon0) / (MAP.lon1 - MAP.lon0) * HOEHEN.nx - 0.5, 0, HOEHEN.nx - 1.001), y = clamp((MAP.lat1 - lat) / (MAP.lat1 - MAP.lat0) * HOEHEN.ny - 0.5, 0, HOEHEN.ny - 1.001);
  const i = x | 0, j = y | 0, u = x - i, v = y - j, k = j * HOEHEN.nx + i;
  return 20 * ((HM[k] * (1 - u) + HM[k + 1] * u) * (1 - v) + (HM[k + HOEHEN.nx] * (1 - u) + HM[k + HOEHEN.nx + 1] * u) * v);
}
const gY = (lat, lon) => YM(hM(lat, lon));
const P3 = (lat, lon, fl) => V(mx(lon), YFL(fl), mz(lat));
const mapTexture = new T.TextureLoader().load('/*KARTE*/', () => { dirty = true; });
mapTexture.encoding = T.sRGBEncoding; mapTexture.anisotropy = 8;
const landMat = new T.MeshStandardMaterial({ map: mapTexture, roughness: 0.95, metalness: 0 }), sideMat = mStd('#24364f', { roughness: 0.6 });
{
  const NX = HOEHEN.nx, NY = HOEHEN.ny, pos = new Float32Array(NX * NY * 3), uv = new Float32Array(NX * NY * 2), idx = new Uint32Array((NX - 1) * (NY - 1) * 6); let k = 0;
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const n = j * NX + i, u = i / (NX - 1), v = j / (NY - 1); pos[n * 3] = MCX + (u - 0.5) * MW; pos[n * 3 + 1] = YM(HM[n] * 20); pos[n * 3 + 2] = MCZ + (v - 0.5) * MH; uv[n * 2] = u; uv[n * 2 + 1] = 1 - v;
    if (i < NX - 1 && j < NY - 1) { idx[k++] = n; idx[k++] = n + NX; idx[k++] = n + 1; idx[k++] = n + 1; idx[k++] = n + NX; idx[k++] = n + NX + 1; } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(new T.BufferAttribute(idx, 1)); g.computeVertexNormals();
  const m = new T.Mesh(g, landMat); m.receiveShadow = true; MAPG.add(m);
}
const shTex = (() => { const t = canvasTex(256, 256), g = t.g, d = g.createImageData(256, 256); for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) { const u = Math.abs(i - 128) / 128, v = Math.abs(j - 128) / 128, k = (1 - smooth(u, 0.35, 0.98)) * (1 - smooth(v, 0.35, 0.98)), n = (j * 256 + i) * 4; d.data[n] = d.data[n + 1] = d.data[n + 2] = 255 * k; d.data[n + 3] = 255; } g.putImageData(d, 0, 0); t.t.encoding = T.LinearEncoding; t.t.needsUpdate = true; return t.t; })();
TANK.userData.sh.alphaMap = shTex; TANK.userData.sh.needsUpdate = true;
const plateSh = [];
function plateFor(grp, w, h, cx, cz) {
  const b = new T.Mesh(new T.BoxGeometry(w, 0.45, h), sideMat); b.position.set(cx, -0.232, cz); grp.add(b);
  const s = new T.Mesh(new T.PlaneGeometry(w * 1.6, h * 1.6), new T.MeshBasicMaterial({ color: 0x0a1424, alphaMap: shTex, transparent: true, opacity: 0.35, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.position.set(cx + 0.6, -0.9, cz + 1); grp.add(s); plateSh.push(s.material);
}
plateFor(MAPG, MW, MH, MCX, MCZ);
themeHooks.push(d => { landMat.color.set(d ? '#7f8ba6' : '#ffffff'); landMat.color.convertSRGBToLinear(); sideMat.color.copy(lin(d ? '#121c30' : '#33475f')); plateSh.forEach(m => { m.opacity = d ? 0.3 : 0.18; }); });

/* ---------- Flughäfen ---------- */
function pin(grp, p, y, c) {
  const g = new T.Group(); g.position.copy(p).setY(y); grp.add(g);
  const st = new T.Mesh(new T.CylinderGeometry(0.02, 0.028, 0.32, 10), mStd('#1d2533')); st.position.y = 0.16; g.add(st);
  const m = mStd(c, { emissive: lin(c), emissiveIntensity: 0.35 }), hd = new T.Mesh(new T.OctahedronGeometry(0.095, 2), m); hd.position.y = 0.36; hd.castShadow = true; g.add(hd);
  const rm = new T.MeshBasicMaterial({ color: lin(c), transparent: true, opacity: 0.85, side: T.DoubleSide, depthWrite: false }), ring = new T.Mesh(new T.RingGeometry(0.17, 0.2, 48), rm); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; g.add(ring);
  return { g, col(k) { m.color.copy(lin(k)); m.emissive.copy(lin(k)); rm.color.copy(lin(k)); }, top: () => g.position.clone().add(V(0, 0.5, 0)) };
}
const PIN = {}; const EU = ['LSZH', 'LPPR', 'LEVX', 'LEST', 'LPPT', 'LEBB', 'LEXJ', 'LEVD', 'LEMD', 'LFBD', 'LFBO'];
EU.forEach(k => { const a = AD[k], main = k === 'LSZH' || k === 'LPPR'; PIN[k] = pin(MAPG, V(mx(a[1]), 0, mz(a[0])), gY(a[0], a[1]), main ? '#2f7de1' : '#f97316'); PIN[k].l = label('ap', a[2], main ? '#2f7de1' : '#f97316', PIN[k].top, () => S.scene === 'eu' && PIN[k].g.visible, main ? 2 : k === S.plan.alt ? 2 : 4); });
function pinCol(k, c) { PIN[k].col(c); PIN[k].l.d.style.setProperty('--c', c); }

/* ---------- Wege als Röhren mit Vorhang ---------- */
function tubeMat(col) { return new T.ShaderMaterial({ uniforms: { uC: { value: lin(col) }, uA: { value: 1 }, uT: tU.uT, uFl: { value: 0 } }, transparent: true,
  vertexShader: 'varying float vU; void main(){ vU = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform vec3 uC; uniform float uA, uT, uFl; varying float vU; void main(){ vec3 c = mix(uC, vec3(1.0), uFl * 0.55 * smoothstep(0.86, 1.0, sin(vU * 60.0 - uT * 5.0))); gl_FragColor = linearToOutputTexel(vec4(c, uA)); }' }); }
function makePath(grp, pts, col, ground, r) {
  const g = new T.Group(), cu = new T.CatmullRomCurve3(pts, false, 'centripetal'), n = pts.length * 3, m = tubeMat(col); const tube = new T.Mesh(new T.TubeGeometry(cu, n, r || 0.034, 8, false), m); tube.renderOrder = 6; g.add(tube);
  let cm = null;
  if (ground) { const pos = [], h = [], idx = []; pts.forEach((p, i) => { const y0 = ground(p) + 0.01; pos.push(p.x, Math.min(y0, p.y), p.z, p.x, p.y, p.z); h.push(0, 1); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k, k - 1, k + 1); } });
    const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); cg.setAttribute('h', new T.Float32BufferAttribute(h, 1)); cg.setIndex(idx);
    cm = new T.ShaderMaterial({ uniforms: { uC: { value: lin(col) }, uA: { value: 1 } }, side: T.DoubleSide, transparent: true, depthWrite: false, vertexShader: 'attribute float h; varying float vH; void main(){ vH = h; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 uC; uniform float uA; varying float vH; void main(){ gl_FragColor = linearToOutputTexel(vec4(uC, uA * (0.04 + 0.28 * vH * vH))); }' });
    const c = new T.Mesh(cg, cm); c.renderOrder = 5; g.add(c); }
  grp.add(g); return { g, a(v, fl) { m.uniforms.uA.value = v; m.uniforms.uFl.value = fl || 0; if (cm) cm.uniforms.uA.value = v; } };
}
const euG = p => gY(LAT0 - p.z / KZ, LON0 + p.x / KX);
const demo = fly(P, { end: 'dest' });                                       // liefert Weg und Höhen
const flOnMain = d => { const s = d <= NEO.clD ? demo.seg[1] : d <= D - NEO.deD ? demo.seg[2] : d <= D - HOLDD ? demo.seg[3] : demo.seg[4], u = clamp((d - s.d0) / (s.d1 - s.d0), 0.0001, 1); return at(demo, s.t0 + (s.t1 - s.t0) * u).fl; };
const mainPts = []; for (let d = 0; d <= D; d += D / 90) { const q = posAt('main', d); mainPts.push(P3(q[0], q[1], Math.max(3, flOnMain(d)))); } { const q = AD.LPPR; mainPts[mainPts.length - 1] = P3(q[0], q[1], 3); }
const PATH = { trip: makePath(MAPG, mainPts, LAY.trip[1], euG) };
const ALTP = {}; ['LEVX', 'LEST', 'LPPT'].forEach(k => { const f = fly(plan({ alt: k }), { end: 'altn' }), s = segOf(f, 'toalt'), pts = []; for (let i = 0; i <= 30; i++) { const q = at(f, s.t0 + (s.t1 - s.t0) * clamp(i / 30, 0.0001, 0.9999)), a = posAt(k, ALTN[k].d * i / 30); pts.push(P3(a[0], a[1], Math.max(3, q.fl))); } ALTP[k] = makePath(MAPG, pts, LAY.alt[1], euG); });
/* ---------- Warteschleifen (viel grösser gezeichnet als in Wirklichkeit) ---------- */
// u: 0..1 einmal herum, beginnt und endet im Festpunkt
const RL = 0.62, RR = 0.2, RP = 2 * RL + TAU * RR;
function race(u, yaw, k) { let s = (u - Math.floor(u)) * RP, x, z; k = k || 1; if (s < Math.PI * RR) { const a = s / RR; x = Math.sin(a) * RR; z = RR - Math.cos(a) * RR; } else if ((s -= Math.PI * RR) < RL) { x = -s; z = 2 * RR; } else if ((s -= RL) < Math.PI * RR) { const a = s / RR; x = -RL - Math.sin(a) * RR; z = RR + Math.cos(a) * RR; } else { s -= Math.PI * RR; x = -RL + s; z = 0; } const c = Math.cos(yaw), q = Math.sin(yaw); return V((x * c - z * q) * k, 0, (x * q + z * c) * k); }
const HOLDS = {};
function makeHold(id, grp, c, yaw, col, k) { const pts = []; for (let i = 0; i <= 60; i++) pts.push(race(i / 60, yaw, k).add(c)); HOLDS[id] = Object.assign(makePath(grp, pts, col, null, 0.03), { c, yaw, k: k || 1 }); }
const hp = posAt('main', D - HOLDD), hq = posAt('main', D - HOLDD - 20), HYAW = Math.atan2(mz(hp[0]) - mz(hq[0]), mx(hp[1]) - mx(hq[1])), HPOS = fl => P3(hp[0], hp[1], fl);
makeHold('cont', MAPG, HPOS(44), HYAW, LAY.cont[1]); makeHold('extra', MAPG, HPOS(74), HYAW, LAY.extra[1]); makeHold('no', MAPG, HPOS(44), HYAW, LAY.alt[1]);
['LEVX', 'LEST', 'LPPT', 'LPPR'].forEach(k => makeHold('frf' + k, MAPG, P3(AD[k][0], AD[k][1], k === 'LPPR' ? 24 : 30).add(V(0.25, 0, 0)), k === 'LPPT' ? 1.2 : -1.2, LAY.frf[1]));
/* ---------- Kreis für den ERA-Flugplatz ---------- */
const ERAG = new T.Group(); MAPG.add(ERAG);
{
  const pos = [], uv = [], idx = [], N = 96, M = 14, c = ERACP, ll = (r, a) => { const la = c[0] + r / 60 * Math.cos(a), lo = c[1] + r / 60 * Math.sin(a) / Math.cos(c[0] * DEG); return [la, lo]; };
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const q = ll(ERAC.r * j / M, i / N * TAU); pos.push(mx(q[1]), Math.max(0, gY(q[0], q[1])) + 0.035, mz(q[0])); uv.push(j / M, i / N); if (i && j) { const a = i * (M + 1) + j; idx.push(a, a - 1, a - M - 1, a - 1, a - M - 2, a - M - 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uC: { value: lin('#16a34a') } }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform vec3 uC; varying vec2 vU; void main(){ float e = smoothstep(0.965, 0.98, vU.x); gl_FragColor = linearToOutputTexel(vec4(mix(uC, vec3(1.0), 0.25 * e), 0.2 + 0.75 * e)); }' })); m.renderOrder = 3; ERAG.add(m);
  const p = P3(c[0], c[1], NEO.fl), rod = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, p.y, 8), mStd('#16a34a')); rod.position.copy(p).setY(p.y / 2); ERAG.add(rod); const o = new T.Mesh(new T.OctahedronGeometry(0.11), mStd('#16a34a', { emissive: lin('#16a34a'), emissiveIntensity: 0.4 })); o.position.copy(p); ERAG.add(o);
  label('tag', `Centre<small>${fmt(ERAC.back)} NM before Porto</small>`, '#16a34a', () => p.clone().add(V(0, 0.16, 0)), () => ERAG.visible && S.scene === 'eu', 1);
  const e = ll(ERAC.r, 2.6); label('tag', `Radius ${fmt(ERAC.r)} NM`, '#16a34a', () => V(mx(e[1]), 0.15, mz(e[0])), () => ERAG.visible && S.scene === 'eu', 2);
}
/* ---------- Entscheidungspunkt und ungünstigster Punkt ---------- */
const DPG = new T.Group(), CRG = new T.Group(); MAPG.add(DPG, CRG); const dpP = posAt('main', DP.d);
const arcTo = (a, b, f0, f1, n) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return P3(lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.max(3, lerp(f0, f1, u ** 1.1))); });
makePath(DPG, arcTo(dpP, AD.LEBB, NEO.fl, 3, 16), '#0d9488', euG);
{ const o = new T.Mesh(new T.OctahedronGeometry(0.15), mStd('#0d9488', { emissive: lin('#0d9488'), emissiveIntensity: 0.45 })); o.position.copy(P3(dpP[0], dpP[1], NEO.fl)); DPG.add(o); label('tag', 'Decision point', '#0d9488', () => o.position.clone().add(V(0, 0.22, 0)), () => DPG.visible && S.scene === 'eu', 1); }
{ const c = plan().crit, a = posAt('main', c.d), e = AD[c.era]; makePath(CRG, [P3(a[0], a[1], NEO.fl)].concat(arcTo([lerp(a[0], e[0], 0.2), lerp(a[1], e[1], 0.2)], e, 100, 3, 14)), LAY.add[1], euG); const p = P3(a[0], a[1], NEO.fl), o = new T.Mesh(new T.OctahedronGeometry(0.13), mStd(LAY.add[1], { emissive: lin(LAY.add[1]), emissiveIntensity: 0.4 })); o.position.copy(p); CRG.add(o); label('tag', 'Cabin pressure lost', LAY.add[1], () => p.clone().add(V(0, 0.2, 0)), () => CRG.visible && S.scene === 'eu', 1); }

/* ---------- Flugzeuge ---------- */
const JET = new T.Group(); MAPG.add(JET); let E = null, E7 = null;
function mount(root, len, grp, size) { root.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; if (o.isMesh) o.castShadow = true; }); root.rotation.y = -Math.PI / 2; const w = new T.Group(); w.add(root); w.scale.setScalar(size / len); grp.add(w); return w; }
try { E = window.makeA321(T, renderer); gearUp(E); mount(E.ROOT, 44.5, JET, 0.85); } catch (e) { console.error(e); }
function gearUp(e) { if (!e.gearN) return; e.gearN.grp.rotation.z = 92 * DEG; for (const m of e.gearM) { m.grp.rotation.x = m.sd * 88 * DEG; m.grp.position.set(m.pv.x, m.pv.y - 0.3, m.pv.z - m.sd * 0.6); } for (const b of e.braces || []) b.visible = false; }
// Ort zur Zeit t; Warteschleifen als Rennbahn, jede Runde rund vier Minuten
function posF(Fl, t) {
  const q = at(Fl, t), s = q.s;
  if (s.id === 'hold') { const n = Math.max(1, Math.round((s.t1 - s.t0) / 4)); return race(q.u * n, HYAW).add(HPOS(P.p.alt === 'none' && S.mode === 'plan' ? 44 : 50)); }
  if (s.id === 'last') { const h = HOLDS['frf' + Fl.alt], n = Math.max(1, Math.round((s.t1 - s.t0) / 4)); return race(q.u * n, h.yaw).add(h.c); }
  let a = s.line ? [lerp(s.line[0][0], s.line[1][0], q.u), lerp(s.line[0][1], s.line[1][1], q.u)] : posAt(s.k, q.d);
  const v = P3(a[0], a[1], Math.max(3, q.fl)); if (s.id === 'toalt' && s.t1 < Fl.end) v.lerp(HOLDS['frf' + Fl.alt].c, smooth(q.u, 0.85, 1)); if (Fl.a.end === 'divert' && s.id === 'toalt') v.lerp(HPOS(50), 1 - smooth(q.u, 0, 0.25)); return v;
}
function aim(j, f, t, end) { const p = f(t), b = t < end - 0.3 ? f(t + 0.25) : p.clone().add(p.clone().sub(f(t - 0.25))); if (b.distanceTo(p) < 1e-4) { b.copy(f(Math.min(end, t + 14))); } j.position.copy(p); j.position.y += 0.06; b.y = p.y + (b.y - p.y) * 0.3 + 0.06; if (b.distanceTo(j.position) > 1e-4) j.lookAt(b); }
