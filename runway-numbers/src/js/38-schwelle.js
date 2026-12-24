// An der Schwelle: Dejans A321neo auf der Piste, Lastwagen der Markierer, Schilder am Rollweg, Leuchten.
const mS = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: new T.Color(c).convertSRGBToLinear(), roughness: 0.55, metalness: 0.05 }, o));
const bx = (g, w, h, d, m, x, y, z) => { const q = new T.Mesh(new T.BoxGeometry(w, h, d), m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; g.add(q); return q; };
const cyl = (g, r, h, m, x, y, z, ax) => { const q = new T.Mesh(new T.CylinderGeometry(r, r, h, 20), m); q.position.set(x, y, z); if (ax === 'z') q.rotation.x = Math.PI / 2; if (ax === 'x') q.rotation.z = Math.PI / 2; q.castShadow = true; g.add(q); return q; };
const JET = new T.Group(); field3.add(JET); let A321 = null;
try { A321 = window.makeA321(T, renderer); A321.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; if (c.isMesh) c.castShadow = c.receiveShadow = true; }); A321.pose({ gear: 1, conf: 2 }); const b = new T.Box3().setFromObject(A321.ROOT); A321.ROOT.position.set(-b.max.x, -b.min.y, 0); JET.add(A321.ROOT); } catch (e) { console.error('A321', e); }
// Markierer: Lastwagen mit Farbkesseln und Balken, fährt längs über die Ziffern (vorne +x)
const CREW = new T.Group(); field3.add(CREW);
{
  const y = mS('#f3b21c', { roughness: 0.38 }), w = mS('#eef1f4', { roughness: 0.4 }), k = mS('#1b1d20', { roughness: 0.8 }), st = mS('#aab3bd', { roughness: 0.3, metalness: 0.7 }), gl = mS('#25394d', { roughness: 0.08, metalness: 0.2 }), or = mS('#ff7a1a', { emissive: '#ff6a00', emissiveIntensity: 1.1 });
  bx(CREW, 6.4, 0.28, 2.1, k, 0, 0.82, 0); bx(CREW, 1.75, 1.5, 2.25, y, 2.5, 1.75, 0); bx(CREW, 1.35, 0.72, 2.0, gl, 2.72, 2.28, 0); bx(CREW, 0.06, 0.62, 1.95, gl, 3.4, 2.12, 0); bx(CREW, 1.6, 0.14, 2.2, y, 2.4, 2.72, 0); bx(CREW, 0.12, 0.3, 2.3, k, 3.42, 1.0, 0); for (const z of [-0.85, 0.85]) bx(CREW, 0.06, 0.2, 0.32, w, 3.46, 1.35, z);
  bx(CREW, 4.5, 0.12, 2.3, y, -0.95, 1.05, 0); for (const x of [0.4, -1.2]) { cyl(CREW, 0.62, 1.35, w, x, 1.8, -0.45); cyl(CREW, 0.64, 0.12, st, x, 2.5, -0.45); } bx(CREW, 1.1, 0.9, 0.9, st, -0.4, 1.55, 0.65); bx(CREW, 0.9, 1.1, 1.8, k, -2.7, 1.65, 0);
  for (const x of [2.35, -1.7, -2.65]) for (const z of [-0.95, 0.95]) { cyl(CREW, 0.48, 0.32, k, x, 0.48, z, 'z'); cyl(CREW, 0.24, 0.34, st, x, 0.48, z, 'z'); }
  bx(CREW, 0.3, 0.25, 12.8, st, -3.7, 0.55, 0); for (let i = 0; i < 26; i++) cyl(CREW, 0.035, 0.28, k, -3.7, 0.32, -6.2 + i * 0.5); cyl(CREW, 0.12, 0.22, or, 2.3, 2.9, 0.6); cyl(CREW, 0.12, 0.22, or, 2.3, 2.9, -0.6);
}
// Schild am Haltepunkt: rot, beide Nummern; daneben gelb der Rollweg
const SIGN = new T.Group(); field3.add(SIGN); let signKey = ''; const signM = mS('#ffffff', { roughness: 0.45, emissiveIntensity: 0.35 }); signM.color.set(0xffffff);
{ const f = mS('#33383e'), g = bx(SIGN, 5.2, 1.5, 0.35, [f, f, f, f, signM, f], 0, 1.45, 0); void g; for (const x of [-1.8, 0, 1.8]) cyl(SIGN, 0.07, 0.72, f, x, 0.35, 0); }
function signTex(a, b) { return cnvT(1040, 300, (x, W, H) => { x.fillStyle = '#c8141e'; x.fillRect(0, 0, W, H); x.fillStyle = '#f4b40f'; x.fillRect(0, 0, 210, H); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 230px "Barlow Condensed","Arial Narrow",Arial,sans-serif'; x.fillStyle = '#111'; x.fillText('E', 105, H / 2 + 12); x.fillStyle = '#fff'; x.fillText(a + '-' + b, 625, H / 2 + 12); }); }
// Gras um das Schild: Halme als Büschel, nur in der Schildansicht
const GRASS = (() => { const n = phone() ? 9000 : 22000, g = new T.BufferGeometry(), p = [], c = []; for (let k = 0; k < 5; k++) { const a = rnd() * TAU, x = (rnd() - 0.5) * 0.1, z = (rnd() - 0.5) * 0.1, h = 0.13 + rnd() * 0.12, w = 0.008, l = 0.05 + rnd() * 0.06; p.push(x - Math.sin(a) * w, 0, z + Math.cos(a) * w, x + Math.sin(a) * w, 0, z - Math.cos(a) * w, x + Math.cos(a) * l, h, z + Math.sin(a) * l); c.push(0.42, 0.48, 0.32, 0.42, 0.48, 0.32, 1, 1, 0.9); }
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(p.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); const m = new T.InstancedMesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: T.DoubleSide, envMapIntensity: 0.4 }), n), M = new T.Matrix4(), q = new T.Quaternion(), C = new T.Color();
  for (let i = 0; i < n; i++) { const r = 0.4 + Math.pow(rnd(), 0.62) * 17, a = rnd() * TAU, s = 0.7 + rnd() * 0.7; m.setMatrixAt(i, M.compose(V(Math.cos(a) * r, -0.33, Math.sin(a) * r), q.setFromAxisAngle(V(0, 1, 0), rnd() * TAU), V(s, s, s))); m.setColorAt(i, C.setRGB(0.27 + rnd() * 0.14, 0.34 + rnd() * 0.10, 0.12 + rnd() * 0.06)); } m.receiveShadow = true; m.frustumCulled = false; SIGN.add(m); return m; })();
const LAMPS = (() => { const n = 1200, p = []; for (const r of RWS) for (let s = 0; s <= r.L; s += 60) for (const k of [-1, 1]) { const q = rpt(r, 0, s, k * 31.5); p.push([q[0], q[1]]); } const g = new T.SphereGeometry(0.22, 10, 6), m = new T.InstancedMesh(g, mS('#ffffff', { emissive: '#fff3cf', emissiveIntensity: 0.9 }), Math.min(n, p.length)), M = new T.Matrix4(); p.slice(0, n).forEach((q, i) => m.setMatrixAt(i, M.makeTranslation(q[0], 0.3, q[1]))); m.frustumCulled = false; field3.add(m); return m; })(); void LAMPS;
// alles an die Schwelle der gewählten Piste stellen
const dirY = r => -Math.atan2(r.u[1], r.u[0]);
// Zwei gedachte Parallelpisten für die Lektion über L, C und R
const PAR = new T.Group(), PARW = 1050; PAR.visible = false; field3.add(PAR); let parKey = '';
function placePar() {
  PAR.visible = !!S.par && S.view !== 'thr' && S.view !== 'sign'; if (!PAR.visible || parKey === S.rw) return; parKey = S.rw; PAR.children.slice().forEach(m => { m.geometry.dispose(); PAR.remove(m); }); const r = RW();
  for (const o of [-PARW, PARW]) {
    const m = new T.Mesh(quadsG([rqA(r, 0, 0, r.L, o - 30, o + 30, 9)], [[[0, 0], [5, 0], [5, r.L / 12], [0, r.L / 12]]]), rwM), w = []; for (const k of [-29, 27.6]) w.push(rqA(r, 0, 0, r.L, o + k, o + k + 1.4, 9.2)); for (let s = 90; s < r.L - 90; s += 60) w.push(rqA(r, 0, s, s + 32, o - 0.6, o + 0.6, 9.2));
    for (const e of [0, 1]) for (let i = 0; i < 12; i++) { const a = (i - 6) * 4.4 + 0.6; w.push(rqA(r, e, 8, 40, (e ? -o : o) + a, (e ? -o : o) + a + 2.6, 9.2)); } PAR.add(m, new T.Mesh(quadsG(w), whM));
  }
}
function placeThr() {
  placePar();
  const r = RW(), a = dirY(r), j = rpt(r, 0, r.dt + 128, 0), s = rpt(r, 0, r.dt + 74, -47); JET.position.set(j[0], 0.07, j[1]); JET.rotation.y = a; SIGN.position.set(s[0], 0, s[1]); SIGN.rotation.y = a + Math.PI + 0.45;
  const c = rpt(r, 0, r.dt + 43 + clamp((S.paint < 0.5 ? S.paint * 2.2 : (S.paint - 0.55) * 2.3), 0, 1.25) * 12.8 + 3.7, 0); GRASS.visible = S.view === 'sign'; CREW.visible = S.paint > 0 && S.paint < 1; CREW.position.set(c[0], 0.07, c[1]); CREW.rotation.y = a; JET.visible = !CREW.visible;
  if (S.view === 'thr' || S.view === 'sign') thrTex(r); const n = paintedNum(r), k = p2(n) + p2(opp(n)); if (k !== signKey) { signKey = k; if (signM.map) signM.map.dispose(); signM.map = signM.emissiveMap = signTex(p2(n), p2(opp(n))); signM.emissive.set(0xffffff); signM.needsUpdate = true; }
  const t = S.view === 'sign' ? s : rpt(r, 0, r.dt + 92, 0); sunF.target.position.set(t[0], 0, t[1]); sunF.position.copy(sunF.target.position).addScaledVector(SUN, 220); sunF.target.updateMatrixWorld();
}
