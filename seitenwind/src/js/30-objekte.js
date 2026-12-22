// Dejans A321neo (Drehpunkt am Boden zwischen den Hauptfahrwerken; Ruder, Klappen, Spoiler, Fahrwerk mit Federweg) mit Schatten und
// Lichtern, dazu alles, was die Landung zeigt: Kurs und Spur, Windpfeil, Windfäden, Reifenspuren, Rauch und Funken, Abstandslinien.
const craft = new T.Group(); craft.rotation.order = 'YZX'; scene.add(craft);
const body = new T.Group(); craft.add(body);
let A321 = null; const FANS = [], ACL = [], LEG = { l: [], r: [], n: [] };
try {
  A321 = window.makeA321(T, renderer);
  A321.ROOT.traverse(c => {
    if (c.isSprite && c.userData && /^(nav|strobe|land|beaconT|beaconB)$/.test(c.userData.kind)) { ACL.push(c); c.material.toneMapped = false; c.material.depthWrite = false; }
    else if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false;
    if (c.isMesh) c.castShadow = true; });
  if (A321.G && A321.G.glow) A321.G.glow.visible = true;
  A321.ROOT.position.set(-(A321.OX - 21.97), 0, 0); body.add(A321.ROOT);
  for (const f of A321.fans) FANS.push({ set: v => f.set(v), a: 0, w: 1, target: 1 });
  // Teile, die beim Einfedern gegenüber dem Flugzeug steigen: Kolbenrohr, Räder, Bremsen
  A321.pose({ gear: 1, conf: 5 }); body.updateMatrixWorld(true); const low = /^(Piston tube|Tyres|Rims|Carbon brakes)/;
  const take = (g, f) => g.traverse(o => { if (o.isMesh && low.test(o.userData.sub || '')) f(o); });
  for (const p of A321.ANIM.gearM) take(p.inner, o => { o.geometry.computeBoundingBox(); const c = o.geometry.boundingBox.getCenter(V(0, 0, 0)).applyMatrix4(o.matrixWorld); LEG[c.z < 0 ? 'l' : 'r'].push({ o, y: o.position.y }); });
  if (A321.ANIM.gearN) take(A321.ANIM.gearN.inner || A321.ANIM.gearN.g, o => LEG.n.push({ o, y: o.position.y }));
} catch (e) { console.error('A321', e); }
const DIM = A321 ? A321.DIM : { eng: { x: 16, y: 1.6, z: 5.75, r: 1.3 }, noseY: 3.4 };
// s: Zustand aus LW (Winkel in rad, cL/cR/cN eingefedert in m)
function setAc(s) {
  if (!A321) return; A321.pose({ gear: s.gear, conf: s.conf, spoiler: s.spo, roll: s.sx, pitch: clamp(s.sy * 0.7 + 0.1, -1, 1), yaw: s.dr });
  for (const [k, c] of [['l', s.cL], ['r', s.cR], ['n', s.cN]]) { const d = -(LW.AC.EXT - clamp(c, 0, LW.AC.EXT)); for (const m of LEG[k]) m.o.position.y = m.y + d; }
}
function putAc(x, h, z, psi, th, ph) { craft.position.set(x, h, z); craft.rotation.set(ph, -psi, th); }
const _pt = V(0, 0, 0), acPt = (x, y, z) => craft.localToWorld(_pt.set(x, y, z)).clone();   // Punkt am Flugzeug im Raum
const shTex = cnvT(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,0.42)'); g.addColorStop(0.6, 'rgba(0,0,0,0.22)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }, false);
const blob = new T.Mesh(new T.PlaneGeometry(44, 38), new T.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -9, polygonOffsetUnits: -40, toneMapped: false })); blob.rotation.x = -Math.PI / 2; blob.renderOrder = 8; scene.add(blob);
function acLights(time) {
  const d = U.uDark.value > 0.5, ph = time % 1.2, strobe = ph < 0.05 || (ph > 0.15 && ph < 0.2), b = time % 1.0;
  for (const c of ACL) { const k = c.userData.kind, z = c.userData.size || 1; let sc = 0.001;
    if (k === 'nav') sc = z * (d ? 1.25 : 0.55); else if (k === 'land') sc = d ? 2.4 : 1.2; else if (k === 'strobe') sc = strobe ? (d ? 6 : 3) : 0.001;
    else if (k === 'beaconT') sc = b < 0.12 ? (d ? 3.4 : 1.6) : 0.001; else if (k === 'beaconB') sc = b > 0.5 && b < 0.62 ? (d ? 3.4 : 1.6) : 0.001;
    c.scale.setScalar(sc); }
}

/* ---------- Kurs und Spur vor dem Flugzeug, Winkel dazwischen ---------- */
const flatM = (c, a) => new T.MeshBasicMaterial({ color: new T.Color(c), transparent: true, opacity: a, depthWrite: false, side: T.DoubleSide, toneMapped: false });
const HT = new T.Group(); scene.add(HT); const HL = 62;
const bar = (c, w) => { const g = new T.Group(), s = new T.Shape(); s.moveTo(0, -w / 2); s.lineTo(HL - 4, -w / 2); s.lineTo(HL - 4, -w * 1.7); s.lineTo(HL, 0); s.lineTo(HL - 4, w * 1.7); s.lineTo(HL - 4, w / 2); s.lineTo(0, w / 2); const m = new T.Mesh(new T.ShapeGeometry(s), flatM(c, 0.92)); m.rotation.x = Math.PI / 2; m.renderOrder = 23; g.add(m); HT.add(g); return g; };
const hdgBar = bar(C.own, 0.9), trkBar = bar(C.sky, 0.9);
const fan = new T.Mesh(new T.BufferGeometry(), flatM('#ffd23f', 0.42)); fan.renderOrder = 22; HT.add(fan); let fanK = null;
function setHT(psi, chi) {
  hdgBar.rotation.y = -psi; trkBar.rotation.y = -chi; const k = (psi - chi).toFixed(3) + chi.toFixed(3); if (k === fanK) return; fanK = k;
  const P = [0, 0, 0], I = [], n = 14, r = 46; for (let i = 0; i <= n; i++) { const a = lerp(chi, psi, i / n); P.push(Math.cos(a) * r, 0, Math.sin(a) * r); if (i) I.push(0, i, i + 1); }
  fan.geometry.dispose(); const g = fan.geometry = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeBoundingSphere();
}

/* ---------- Pfeile auf dem Boden oder in der Luft: Wind und seine Anteile ---------- */
function arrow(col, w) {
  const g = new T.Group(), sh = new T.Mesh(new T.PlaneGeometry(1, w), flatM(col, 0.95)), hd = new T.Mesh(new T.ShapeGeometry(new T.Shape([new T.Vector2(0, -w * 1.55), new T.Vector2(w * 2.6, 0), new T.Vector2(0, w * 1.55)])), sh.material), i = new T.Group(); i.rotation.x = Math.PI / 2; i.add(sh, hd); g.add(i); sh.renderOrder = hd.renderOrder = 24; scene.add(g);
  g.userData.w = w; g.set = (from, dx, dz) => { const l = Math.hypot(dx, dz); g.visible = l > w * 1.2; if (!g.visible) return; const s = Math.max(0.01, l - w * 2.6); g.position.copy(from); g.rotation.y = -Math.atan2(dz, dx); sh.scale.x = s; sh.position.x = s / 2; hd.position.x = s; }; return g;
}
const windA = arrow('#1595e6', 1.7), AW = { tot: arrow('#1595e6', 3.4), head: arrow('#16a34a', 3.4), cross: arrow('#e8890c', 3.4) };

/* ---------- Windfäden: dünne Striche, die mit dem Wind am Flugzeug vorbeiziehen ---------- */
const NW = 90, STRK = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false }), NW); STRK.frustumCulled = false; STRK.renderOrder = 19; scene.add(STRK);
const STB = (() => { const r = mulberry(5); return [...Array(NW)].map(() => [r(), r(), r(), 0.6 + r() * 0.8]); })(), WOFF = { x: 0, z: 0 }, _m4 = new T.Matrix4(), _q = new T.Quaternion(), _s = V(1, 1, 1), _p = V(0, 0, 0), UP = V(0, 1, 0);
function streaks(c, wx, wz, dt, show, wide) {
  const kt = Math.hypot(wx, wz) / KT; STRK.visible = show && kt > 7; if (!STRK.visible) return; WOFF.x += wx * dt; WOFF.z += wz * dt;
  const bx = wide ? 420 : 210, bz = wide ? 340 : 170, by = wide ? 26 : 46, len = clamp(kt * 0.42, 2, 16) * (wide ? 1.6 : 1), a = Math.atan2(wz, wx), wd = clamp(camera.position.distanceTo(c) * 0.0032 * Math.tan(camera.fov / 2 * DEG), 0.03, 0.42), md = (v, m) => ((v % m) + m) % m; _q.setFromAxisAngle(UP, -a);
  for (let i = 0; i < NW; i++) { const b = STB[i], x = c.x + md(b[0] * bx + WOFF.x * b[3] ** 0.2 - c.x, bx) - bx / 2, z = c.z + md(b[2] * bz + WOFF.z * b[3] ** 0.2 - c.z, bz) - bz / 2, y = Math.max(1.2 + b[1] * 3, c.y + (b[1] - 0.35) * by);
    const e = Math.min(1, 4 * Math.min((x - c.x) / bx + 0.5, 0.5 - (x - c.x) / bx, (z - c.z) / bz + 0.5, 0.5 - (z - c.z) / bz)); _p.set(x, y, z); _s.set(len * b[3] * e + 0.01, wd * e, wd * e); STRK.setMatrixAt(i, _m4.compose(_p, _q, _s)); }
  STRK.instanceMatrix.needsUpdate = true;
}
// Windsack: füllt sich mit dem Wind, sein Ende zeigt vom Wind weg
function windsock(wx, wz) { if (!WSOCK.piv) return; const kt = Math.hypot(wx, wz) / KT, f = clamp(kt / 15, 0.06, 1); WSOCK.piv.rotation.set(0, 0, 0); if (kt > 0.5) WSOCK.piv.rotation.y = -Math.atan2(wz, wx) + Math.PI; WSOCK.piv.rotation.order = 'YZX'; WSOCK.piv.rotation.z = (1 - f) * 1.25 + Math.sin(performance.now() / 260) * 0.03; }

/* ---------- Reifenspuren, Rauch, Funken ---------- */
const softSpr = new T.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.4, 'rgba(255,255,255,0.38)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; })());
const MARK = new T.Mesh(new T.BufferGeometry(), new T.ShaderMaterial({ uniforms: { uT: { value: 0 } }, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -12, polygonOffsetUnits: -60,
  vertexShader: 'attribute vec2 aK; varying vec2 vK; void main(){ vK = aK; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float uT; varying vec2 vK; void main(){ if (vK.x > uT) discard; gl_FragColor = vec4(0.02, 0.02, 0.025, vK.y); }' })); MARK.frustumCulled = false; MARK.renderOrder = 7; scene.add(MARK);
function buildMarks(R) {
  const P = [], K = [], I = [], zm = LW.AC.zm; let n = 0;
  for (const sd of [-1, 1]) for (const w of [-0.46, 0.46]) { let on = false;
    for (const o of R.tr) { const c = sd < 0 ? o.cL : o.cR, t0 = R.td.reduce((a, d) => d.t <= o.t ? d.t : a, -9); if (c < 0.004) { on = false; continue; }
      const sl = Math.abs(Math.atan2(o.vz, Math.max(1, o.gs * KT)) - o.psi) / DEG, a = o.gs < 2 ? 0 : clamp(0.85 * (1 - (o.t - t0) / 0.9), 0, 0.85) + clamp((sl - 1.2) * 0.13, 0, 0.55), x = o.x - (sd * zm + w) * Math.sin(o.psi), z = o.z + (sd * zm + w) * Math.cos(o.psi);
      P.push(x, 0.06, z - 0.2, x, 0.06, z + 0.2); K.push(o.t, a, o.t, a); if (on) I.push(n - 2, n - 1, n, n, n - 1, n + 1); n += 2; on = true; } }
  if (R.ev.some(e => e.k === 'tail')) { let on = false; for (const o of R.tr) { if (o.tail > 0.1 || o.th < 6 * DEG) { on = false; continue; } const x = o.x + LW.TAILP[0] * Math.cos(o.psi), z = o.z + LW.TAILP[0] * Math.sin(o.psi); P.push(x, 0.07, z - 0.28, x, 0.07, z + 0.28); K.push(o.t, 0.9, o.t, 0.9); if (on) I.push(n - 2, n - 1, n, n, n - 1, n + 1); n += 2; on = true; } }
  MARK.geometry.dispose(); const g = MARK.geometry = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('aK', new T.Float32BufferAttribute(K, 2)); g.setIndex(I);
}
const spr = (col, add) => { const s = new T.Sprite(new T.SpriteMaterial({ map: softSpr, color: col, transparent: true, depthWrite: false, toneMapped: false, blending: add ? T.AdditiveBlending : T.NormalBlending })); s.visible = false; s.renderOrder = 26; scene.add(s); return s; };
const SMK = [...Array(28)].map(() => spr(0xe9ebee)), SPK = [...Array(26)].map(() => spr(new T.Color(3, 1.5, 0.5), true)), SPKR = (() => { const r = mulberry(9); return SPK.map(() => [r(), r(), r()]); })();
// Rauch von jedem Aufsetzen, Funken am Heck, solange es schleift
function effects(R, t) {
  let k = 0; const D = R ? R.td.slice(0, 4) : [];
  for (const d of D) { const a = t - d.t; if (a < 0 || a > 2.6) continue; const o = LW.at(R.tr, d.t + 0.06); for (const sd of [-1, 1]) for (let i = 0; i < 6 && k < SMK.length; i++) { const s = SMK[k++], u = i / 6, q = a - u * 0.18; if (q < 0) { s.visible = false; continue; } const fx = o.gs * KT * (u * 0.18 + 0.12 * (1 - Math.exp(-q * 3))); s.visible = true; s.position.set(o.x + fx + (o.wx || 0) * q * 0.8, 0.5 + q * 1.1, o.z + sd * LW.AC.zm + (o.wz || 0) * q * 0.8); s.scale.setScalar(1.8 + q * 4.6); s.material.opacity = clamp(d.fpm / 400, 0.4, 1) * 0.75 * Math.max(0, 1 - q / 2.4); } }
  for (; k < SMK.length; k++) SMK[k].visible = false;
  const o = R && LW.at(R.tr, t), on = o && o.tail < 0.12 && o.th > 6 * DEG && o.gs > 20;
  SPK.forEach((s, i) => { s.visible = !!on; if (!on) return; const r = SPKR[i], q = (t * 2.4 + r[0]) % 1; _p.copy(acPt(LW.TAILP[0], LW.TAILP[1], 0)); s.position.set(_p.x - q * 9, Math.max(0.15, 0.12 + q * r[1] * 1.7 - q * q * 1.5), _p.z + (i % 2 ? 1 : -1) * (0.3 + q * (1.2 + r[2] * 3.4))); s.scale.setScalar(0.5 * (1 - q) + 0.14); s.material.opacity = 1 - q; });
}

/* ---------- Abstände zum Boden: Heck, Triebwerk, Flügel ---------- */
const GEO = [['tail', 'Tail'], ['eng', 'Engine'], ['tip', 'Wing tip']].map(([k, n]) => { const m = tubes(3); m.renderOrder = 25; m.material.depthTest = false; scene.add(m); return { k, n, m, a: V(0, 0, 0), d: 0, key: '' }; });
function gaps(show) {
  const c = S.scene === 'geo' ? LW.clear(S.pitch, S.bank, S.ext) : null, low = L => L.map(p => acPt(p[0], p[1], p[2])).reduce((a, b) => b.y < a.y ? b : a), ds = S.bank < 0 ? -1 : 1;
  for (const o of GEO) { o.m.visible = show; if (!show) continue; const p = o.k === 'tail' ? acPt(LW.TAILP[0], LW.TAILP[1], 0) : low((o.k === 'eng' ? LW.ENGP : LW.TIPP).map(q => [q[0], q[1], q[2] * ds])); o.d = c && o.k !== 'tip' ? c[o.k] : p.y; o.a.copy(p); if (S.scene !== 'geo' && o.d < 0.12) o.d = 0; const col = o.d <= 0.02 ? C.red : o.d < 0.5 ? C.amb : C.ok, y = Math.max(p.y, 0.05), key = [p.x.toFixed(2), y.toFixed(2), p.z.toFixed(2), col].join(); o.col = col; if (o.key === key) continue; o.key = key; tubeGeo([{ p: [V(p.x, 0.04, p.z), V(p.x, y + 0.01, p.z)], c: col }, { p: [V(p.x - 0.8, 0.06, p.z), V(p.x + 0.8, 0.06, p.z)], c: col }], o.m.geometry); }
}

/* ---------- Flugweg in der Übersicht ---------- */
const OV = new T.Group(); scene.add(OV);
const pathRest = tubes(2.4), pathDone = tubes(5); pathRest.renderOrder = 21; pathDone.renderOrder = 22; OV.add(pathRest, pathDone); let pathLast = -9;
const thin = (tr, t0, t1, d) => { const p = []; let q = null; for (const o of tr) { if (o.t < t0) continue; if (o.t > t1) break; if (q && Math.hypot(o.x - q.x, o.h - q.h) < d) continue; q = o; p.push(V(o.x, o.h + 0.6, o.z)); } return p; };
function buildPath(R) { const p = thin(R.tr, 0, 1e9, 14); tubeGeo(p.length > 1 ? [{ p, c: C.own, a: 0.5 }] : [], pathRest.geometry); pathLast = -9; }
function drawDone(R, t) { if (Math.abs(pathLast - t) < 0.3) return; pathLast = t; const p = thin(R.tr, 0, t, 14), s = LW.at(R.tr, t); p.push(V(s.x + 0.1, s.h + 0.6, s.z)); tubeGeo(p.length > 1 ? [{ p, c: C.own }] : [], pathDone.geometry); }
