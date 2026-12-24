// Westeuropa mit echtem Relief (karte.webp und 06-hoehen.js aus flugplan/, wie in alternates/), der Flug Zürich–Lissabon und dreizehn Plätze.
// Jede Säule zeigt die Minuten bis zum richtigen Spital: Flug, Übergabe, Strasse. Nebel und Gewitter sind Volumenwolken.
const MAPG = group(scene); MAPG.visible = false;
const HM = (() => { const b = atob(HOEHEN.b64), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return a; })();
function hM(lat, lon) {                                                     // Höhe in Metern
  const x = clamp((lon - MAP.lon0) / (MAP.lon1 - MAP.lon0) * HOEHEN.nx - 0.5, 0, HOEHEN.nx - 1.001), y = clamp((MAP.lat1 - lat) / (MAP.lat1 - MAP.lat0) * HOEHEN.ny - 0.5, 0, HOEHEN.ny - 1.001);
  const i = x | 0, j = y | 0, u = x - i, v = y - j, k = j * HOEHEN.nx + i;
  return 20 * ((HM[k] * (1 - u) + HM[k + 1] * u) * (1 - v) + (HM[k + HOEHEN.nx] * (1 - u) + HM[k + HOEHEN.nx + 1] * u) * v);
}
const gY = (lat, lon) => YM(hM(lat, lon)), P3 = (lat, lon, fl) => V(mx(lon), YFL(fl), mz(lat));
const mapTexture = new T.TextureLoader().load('/*KARTE*/'); mapTexture.encoding = T.sRGBEncoding; mapTexture.anisotropy = 8;
const landMat = new T.MeshStandardMaterial({ map: mapTexture, roughness: 0.95, metalness: 0, envMapIntensity: 0.35 }), sideMat = mStd('#33475f', { roughness: 0.6 });
{
  const NX = HOEHEN.nx, NY = HOEHEN.ny, pos = new Float32Array(NX * NY * 3), uv = new Float32Array(NX * NY * 2), idx = new Uint32Array((NX - 1) * (NY - 1) * 6); let k = 0;
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const n = j * NX + i, u = i / (NX - 1), v = j / (NY - 1); pos[n * 3] = MCX + (u - 0.5) * MW; pos[n * 3 + 1] = YM(HM[n] * 20); pos[n * 3 + 2] = MCZ + (v - 0.5) * MH; uv[n * 2] = u; uv[n * 2 + 1] = 1 - v;
    if (i < NX - 1 && j < NY - 1) { idx[k++] = n; idx[k++] = n + NX; idx[k++] = n + 1; idx[k++] = n + 1; idx[k++] = n + NX; idx[k++] = n + NX + 1; } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(new T.BufferAttribute(idx, 1)); g.computeVertexNormals();
  const m = mesh(g, landMat, MAPG); m.receiveShadow = true; mesh(new T.BoxGeometry(MW, 0.45, MH), sideMat, MAPG, [MCX, -0.232, MCZ]);
}

/* ---------- Wege ---------- */
const pathMat = (c, a) => new T.MeshStandardMaterial({ color: lin(c), emissive: lin(c), emissiveIntensity: 0.55, roughness: 0.5, transparent: a < 1, opacity: a === undefined ? 1 : a });
const ROUTE = (() => { const pts = []; for (let i = 0; i <= 90; i++) { const q = MD.at(MD.TOT * i / 90); pts.push(P3(q.p[0], q.p[1], Math.max(3, q.fl))); } const m = mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 180, 0.022, 8), pathMat(C.blue), MAPG); return m; })();
const DIVM = pathMat(C.mag), DIV = new T.Mesh(new T.BufferGeometry(), DIVM); DIV.frustumCulled = false; DIV.renderOrder = 4; MAPG.add(DIV); let DIVC = null, divK = '';
const NMU = 1.852 / 100;                                                     // Seemeilen in Karteneinheiten
// Bogen zum Platz: ist er näher als der Sinkflug lang ist, wird der Umweg geflogen
function divPath() {
  const k = S.sel + ':' + S.m; if (k === divK) return; divK = k; DIV.visible = !!S.sel; if (!S.sel) { DIVC = null; return; }
  const q = MD.at(S.m), a = MD.AD[S.sel], r = MD.divert(S.sel, S.m, 'arrest', S.day), A0 = V(mx(q.p[1]), 0, mz(q.p[0])), B0 = V(mx(a[1]), 0, mz(a[0])), D_ = B0.clone().sub(A0), L = D_.length(), W = r.d > 1 ? L * r.track / r.d : r.track * NMU, n = L > 1e-3 ? V(-D_.z, 0, D_.x).multiplyScalar(1 / L) : V(0, 0, 1);
  if (S.sel === MD.B) { const pts = []; for (let i = 0; i <= 60; i++) { const e = MD.at(lerp(S.m, MD.TOT, i / 60)); pts.push(P3(e.p[0], e.p[1], Math.max(3, e.fl))); } DIVC = new T.CatmullRomCurve3(pts); DIV.geometry.dispose(); DIV.geometry = new T.TubeGeometry(DIVC, 160, 0.028, 8); return; }
  const at_ = (u, am) => A0.clone().addScaledVector(D_, u).addScaledVector(n, am * Math.sin(Math.PI * u) * (1 + 0.15 * Math.sin(TAU * u))), len = am => { let s = 0, p = at_(0, am); for (let i = 1; i <= 40; i++) { const e = at_(i / 40, am); s += e.distanceTo(p); p = e; } return s; };
  let lo = 0, hi = 4; if (len(0) < W - 1e-4) for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (len(m) < W) lo = m; else hi = m; } const need = clamp((10 + q.fl / MD.FL * 108) / r.track, 0, 1), y0 = YFL(q.fl), y1 = gY(a[0], a[1]) + 0.03, pts = [];
  for (let i = 0; i <= 50; i++) { const u = i / 50, p = at_(u, lo), w = clamp((u - (1 - need)) / need, 0, 1); p.y = Math.max(lerp(y0, y1, w), y1); pts.push(p); } DIVC = new T.CatmullRomCurve3(pts); DIV.geometry.dispose(); DIV.geometry = new T.TubeGeometry(DIVC, 120, 0.028, 8);
}

/* ---------- Kleines Flugzeug: Aussenhaut des grossen, gleiche Geometrie ---------- */
const JET = group(MAPG);
{ const w = group(JET), inv = new T.Matrix4(); ACF.updateMatrixWorld(true); inv.copy(ACF.matrixWorld).invert(); for (const k of ['skin', 'surf', 'doorP', 'eng']) E.G[k].each(o => { if (!o.isMesh || !o.visible || o.isSkinnedMesh) return; const m = new T.Mesh(o.geometry, o.material); m.matrixAutoUpdate = false; m.matrix.multiplyMatrices(inv, o.matrixWorld); m.castShadow = true; w.add(m); }); w.position.set(0, -4, 0); const s = group(JET); s.add(w); s.scale.setScalar(0.85 / 44.5); JET.userData.s = s; }

/* ---------- Plätze und Säulen ---------- */
const HMIN = 0.0165, PL = {}, colM = { fly: mStd('#2f7de1', { emissive: '#2f7de1', emissiveIntensity: 0.25 }), hand: mStd('#aab6c4', { roughness: 0.5 }), road: mStd('#ef8a1f', { emissive: '#ef8a1f', emissiveIntensity: 0.25 }), more: mStd('#b4561a', { roughness: 0.6 }) }, badM = mStd('#e0364b', { transparent: true, opacity: 0.55, emissive: '#e0364b', emissiveIntensity: 0.2 });
for (const m of [...Object.values(colM), DIVM]) m.transparent = true;            // nach dem Kreis zeichnen, sonst färbt er sie ein
const PICK = [], cylG = new T.CylinderGeometry(0.075, 0.075, 1, 28);
for (const k of MD.ALT) {
  const a = MD.AD[k], g = group(MAPG, [mx(a[1]), gY(a[0], a[1]), mz(a[0])]), segs_ = {}; for (const s in colM) { const m = mesh(cylG, colM[s], g); m.castShadow = true; m.renderOrder = 4; segs_[s] = m; }
  const bad = mesh(cylG, badM, g), pinM = mStd('#8fa0b4', { emissive: '#8fa0b4', emissiveIntensity: 0.3 }), foot = mesh(new T.CylinderGeometry(0.13, 0.14, 0.03, 32), pinM, g, [0, 0.015, 0]); foot.castShadow = true;
  const ring = mesh(new T.TorusGeometry(0.17, 0.018, 10, 48), mStd(C.mag, { emissive: C.mag, emissiveIntensity: 0.6 }), g, [0, 0.03, 0], [Math.PI / 2, 0, 0]), clock = mesh(new T.TorusGeometry(0.1, 0.016, 10, 40), mStd('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.5 }), g, null, [Math.PI / 2, 0, 0]);
  const hit = new T.Mesh(new T.CylinderGeometry(0.24, 0.24, 1.3, 10), new T.MeshBasicMaterial({ visible: false })); hit.position.y = 0.6; hit.userData.ad = k; g.add(hit); PICK.push(hit); PL[k] = { g, segs: segs_, bad, foot, pinM, ring, clock, h: 0.2 };
}
// Kreis: so weit reicht der Sinkflug; darin ist jeder Platz gleich schnell erreicht
const REACH = mesh(new T.RingGeometry(0.985, 1, 128), new T.MeshBasicMaterial({ color: lin('#ffffff'), transparent: true, opacity: 0.85, side: T.DoubleSide, depthWrite: false, depthTest: false }), MAPG, null, [-Math.PI / 2, 0, 0]), REACHF = mesh(new T.CircleGeometry(0.985, 96), new T.MeshBasicMaterial({ color: lin('#8fc2ff'), transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false, depthTest: false }), MAPG, null, [-Math.PI / 2, 0, 0]); REACH.renderOrder = 3; REACHF.renderOrder = 2;
const DROP = mesh(new T.CylinderGeometry(0.008, 0.008, 1, 8), pathMat('#ffffff', 0.7), MAPG);

/* ---------- Nebel und Gewitter ---------- */
const inv4 = new T.Matrix4(), cpV = V(0, 0, 0), MCU = { uOp: { value: 0.95 }, uDark: { value: 0 }, uSun: { value: V(-0.35, 1, -0.4).normalize() } };
function volume(L, o) {
  let v = null; try { v = makeVolumenWolke(T, L, Object.assign({ renderer, uniforms: MCU, steps: TOUCH ? 34 : 56, res: 64 }, o)); } catch (e) { console.warn(e); } if (!v) return null;
  const m = v.mesh; v.material.fragmentShader = v.material.fragmentShader.replace(/\}\s*$/, ' gl_FragColor.rgb = pow(max(gl_FragColor.rgb, 0.0), vec3(2.2)); }'); m.renderOrder = 7; m.raycast = () => {}; m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox.clone().expandByScalar(0.05);
  m.onBeforeRender = (r, s, c) => { inv4.copy(m.matrixWorld).invert(); cpV.setFromMatrixPosition(c.matrixWorld).applyMatrix4(inv4); m.material.side = bb.containsPoint(cpV) ? T.BackSide : T.FrontSide; }; MAPG.add(m); m.visible = false; return m;
}
const FOG = (() => { const r = rng(21), L = []; for (let i = 0; i < 46; i++) { const u = r(), la = lerp(43.45, 45.05, u) + (r() - 0.5) * 0.5, lo = lerp(1.75, -0.9, u) + (r() - 0.5) * 0.7, q = 0.12 + r() * 0.12; L.push([mx(lo), 0.05 + r() * 0.05, mz(la), q * 1.6, 0.075, q * 1.3, 0.75 + r() * 0.2, 0]); } return volume(L, { density: 22, noise: 3.2 }); })();
const STORM = (() => { const r = rng(8), L = []; for (const [la, lo, h, w] of [[43.35, -3.05, 1.5, 0.3], [43.5, -2.3, 1.25, 0.26], [43.4, -1.65, 1.45, 0.28], [43.15, -2.6, 1.0, 0.24]]) { for (let i = 0; i < 20; i++) { const y = 0.16 + (h - 0.2) * (i / 19), a = r() * TAU, d = w * 0.5 * r(), q = w * (0.42 + 0.25 * Math.sin(i * 1.7) ** 2); L.push([mx(lo) + Math.cos(a) * d, y, mz(la) + Math.sin(a) * d, q, q * 0.8, q, 0.2 + 0.75 * i / 19, 0]); } for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, d = w * 0.8; L.push([mx(lo) + 0.12 + Math.cos(a) * d, h, mz(la) + Math.sin(a) * d * 0.8, w * 0.5, 0.075, w * 0.45, 0.9, 0]); } } return volume(L, { density: 17, noise: 3.4 }); })();
function mapNight(n) { const k = n; landMat.color.copy(lin(k ? '#93a5c6' : '#ffffff')); sideMat.color.copy(lin(k ? '#121c30' : '#33475f')); MCU.uDark.value = k ? 1 : 0; }

/* ---------- Stand der Karte ---------- */
const goMed = () => S.cs !== 'dead' && MD.CASE[S.cs].go, RATE = 4;            // vier Minuten je Sekunde
const selR = () => (S.sel ? MD.divert(S.sel, S.m, goMed() ? S.cs : 'faint', S.day) : null);
const MAPEND = () => { const r = selR(); return !r ? 0.01 : goMed() || S.sel !== MD.B ? r.total / RATE + 1 : r.fly / RATE + 1; };
let mapK = '';
function runMap(t) {
  hideAll(); const q = MD.at(S.m), k = [S.m, S.day, S.cs, S.sel, S.bars, !!S.quiz].join(), go_ = goMed(), hide = !!S.quiz;
  if (k !== mapK) {
    mapK = k; divPath(); if (FOG) FOG.visible = S.day === 'fog'; if (STORM) STORM.visible = S.day === 'storm'; const R0_ = MD.rank(S.m, go_ ? S.cs : 'faint', S.day), best = R0_[0].k;
    for (const a of MD.ALT) { const o = PL[a], r = MD.divert(a, S.m, go_ ? S.cs : 'faint', S.day), on = S.bars && go_ && !hide && (a !== MD.A || S.m < 45); let y = 0.03; const v = { fly: r.fly, hand: r.hand, road: r.road, more: r.more };
      for (const s in o.segs) { const h = v[s] * HMIN, m = o.segs[s]; m.visible = on && !r.bad && h > 0; m.scale.set(1, Math.max(h, 1e-3), 1); m.position.y = y + h / 2; if (m.visible) y += h; } o.bad.visible = on && !!r.bad; if (o.bad.visible) { o.bad.scale.set(1, 0.42, 1); o.bad.position.y = 0.24; y = 0.45; } o.h = y; const c = hide || !S.bars ? '#8fa0b4' : r.bad && go_ ? C.red : on && a === best || !go_ && a === MD.B ? C.green : '#8fa0b4'; o.pinM.color.copy(lin(c)); o.pinM.emissive.copy(lin(c)); o.ring.visible = S.sel === a; o.r = r; }
    const rad = (10 + q.fl / MD.FL * 108) * NMU, x = mx(q.p[1]), z = mz(q.p[0]); REACH.visible = REACHF.visible = go_ && S.bars && !hide; for (const r of [REACH, REACHF]) { r.position.set(x, 0.05, z); r.scale.setScalar(rad); }
  }
  // Flugzeug: vor dem Entscheid auf der Strecke, danach auf dem Bogen
  let p, d; const r = selR(), min = t * RATE; if (r && DIVC) { const u = clamp(min / r.fly, 0, 1); p = DIVC.getPoint(u); d = DIVC.getTangent(Math.min(u, 0.995)); } else { const a = MD.at(S.m + 0.6), b = MD.at(S.m - 0.6); p = P3(q.p[0], q.p[1], q.fl); d = P3(a.p[0], a.p[1], a.fl).sub(P3(b.p[0], b.p[1], b.fl)); }
  JET.position.copy(p); JET.rotation.set(0, Math.atan2(-d.z, d.x), 0); JET.userData.s.rotation.z = clamp(Math.atan2(d.y, Math.hypot(d.x, d.z)), -0.3, 0.3); DROP.visible = p.y > 0.2; DROP.scale.y = Math.max(0.01, p.y - 0.05); DROP.position.set(p.x, p.y / 2, p.z);
  for (const a of MD.ALT) { const o = PL[a], on = a === S.sel && r && !r.bad && go_ && S.bars; o.clock.visible = !!on; if (on) o.clock.position.y = 0.03 + Math.min(min, r.total) * HMIN; }
}
// Platz im Bild antippen
{ const rc = new T.Raycaster(), m2 = new T.Vector2(); let x0 = 0, y0 = 0, t0 = 0; cv.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; t0 = performance.now(); }); cv.addEventListener('pointerup', e => { if (S.mode !== 'map' || S.quiz || Math.hypot(e.clientX - x0, e.clientY - y0) > 7 || performance.now() - t0 > 500) return; const b = cv.getBoundingClientRect(); m2.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); rc.setFromCamera(m2, camera); const h = rc.intersectObjects(PICK)[0]; if (h) act('sel:' + h.object.userData.ad); }); }
