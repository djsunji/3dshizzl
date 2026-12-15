// Dejans A321neo (seit 14.12.2026, vorher E195-E2) für «Effects», «Protection» und «Ground»: Eis auf den Vorderkanten, Strömung auf Flügel und
// Höhenleitwerk, Wolkenfetzen im Flug. Das Flugzeug wird zwischen den Teilen weitergereicht (GA: Neigung um den Schwerpunkt).
const GF = new T.Group(); scene.add(GF);               // Flug (Effects und Protection am Flugzeug)
const GA = new T.Group(); GF.add(GA);                   // Flugzeug, dreht um den Schwerpunkt
const CGX = 0.4, ROOTY = -2.6;                          // Schwerpunkt bei Station 20,6 m; Flügel etwa auf Höhe 0
let A321 = null;
try {
  A321 = window.makeA321(T, renderer);
  A321.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; });
  ['hyd', 'elec', 'pneu', 'fire'].forEach(k => { if (A321.G[k]) A321.G[k].visible = false; }); // Systemteile im Triebwerk: nur im Systemmodell der E195 nötig
  A321.ROOT.position.set(-CGX, ROOTY, 0); GA.add(A321.ROOT);
} catch (e) { console.error('A321', e); fail('The aircraft model could not be built.'); }
const EW = A321.W, EH = A321.H, wm = A321.wm;
const WS0 = 2.15, WS1 = 16.6, HS0 = 0.95, HS1 = 5.9;      // Spannweiten-Stationen: Flügel ab Rumpf bis vor das Sharklet, Höhenleitwerk
// Fahrwerk (0 eingefahren … 1 ausgefahren) und Klappenstufe (Index in A321.FLAPS), wie im TCAS-Modell
let cfgNow = '';
function cfg(g, f) {
  const key = g.toFixed(2) + '/' + f.toFixed(2); if (!A321 || key === cfgNow) return; cfgNow = key;
  const R = DEG, i0 = Math.floor(f), u = f - i0, A = A321.FLAPS[i0] || A321.FLAPS[0], B = A321.FLAPS[Math.min(i0 + 1, A321.FLAPS.length - 1)];
  const fl = [0, lerp(A[1], B[1], u), lerp(A[2], B[2], u)], e = g < 0.5 ? 4 * g ** 3 : 1 - Math.pow(-2 * g + 2, 3) / 2;
  for (const s of A321.surfs) { let a = 0; if (s.type === 'flap') a = s.sd * fl[1] * R; else if (s.type === 'slat') a = -s.sd * fl[2] * R; s.piv.quaternion.setFromAxisAngle(s.axis, a); }
  if (A321.gearN) A321.gearN.grp.rotation.z = (1 - e) * 92 * R;
  for (const m of A321.gearM) { m.grp.rotation.x = m.sd * (1 - e) * 88 * R; m.grp.position.set(m.pv.x, m.pv.y - (1 - e) * 0.3, m.pv.z - m.sd * (1 - e) * 0.6); }
  for (const b of A321.braces) b.visible = g > 0.55;
  const nd = Math.sin(Math.PI * clamp(g, 0, 1)); for (const d of A321.ngDoors || []) d.piv.quaternion.setFromAxisAngle(d.axis, -d.sd * nd * 85 * R);
  dirty = true;
}
// Punkt im Flugzeug (ROOT-Koordinaten) → Welt
const acW = (p, out) => (out || new T.Vector3()).copy(p).applyMatrix4(A321.ROOT.matrixWorld);

/* ---------- Eis auf den Vorderkanten ---------- */
// Ring um die Vorderkante bei Spannweite s: unten f 0.10 … Nase … oben f 0.10, aussen mit Eis, innen auf der Haut
const nzA = noise1(3), nzB = noise1(9);
function lsIceGeo(SS, s0, s1, kind, H, ds) {
  const FS = []; for (let i = 0; i <= 26; i++) { const u = i / 26 * 2 - 1; FS.push(Math.sign(u) * Math.pow(Math.abs(u), 1.6) * 0.1); }
  const rings = [], cols = [];
  const rr = rng(13);
  for (let s = s0; s <= s1 + 1e-6; s += ds) {
    const mid = wm(SS, s, 0.3), sa = SS.pt(Math.min(s + 0.02, s1 + 0.02), 0.3, 1), sb = SS.pt(Math.max(s - 0.02, 0), 0.3, 1), tsp = sa.sub(sb).normalize();
    const P = FS.map(f => SS.pt(s, Math.abs(f), f >= 0 ? 1 : 0)), ring = [], col = [];
    const zf = 1 + 0.25 * nzA(s * 1.7) + 0.12 * nzB(s * 6.3), taper = smooth(s, s0, s0 + 0.6) * (1 - smooth(s, s1 - 0.5, s1));
    for (let i = 0; i < P.length; i++) {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], tg = b.clone().sub(a), n = tg.cross(tsp).normalize();
      if (n.dot(P[i].clone().sub(mid)) < 0) n.negate();
      const u = FS[i] + 0.004; let th, fw;
      if (kind === 'rime') { th = H * Math.exp(-Math.pow(u / 0.02, 2)); fw = 0.55; }
      else { th = H * (0.32 * Math.exp(-Math.pow(u / 0.03, 2)) + 0.95 * Math.exp(-Math.pow((Math.abs(u) - 0.014) / 0.0065, 2)) * (u > 0 ? 1 : 0.8)); fw = 0.12; }
      th *= zf * taper * (1 + (kind === 'rime' ? 0.25 : 0.1) * (rr() - 0.5));
      const d = n.clone().multiplyScalar(1 - fw).add(V(fw, 0, 0)).normalize();
      ring.push(P[i].clone().addScaledVector(d, Math.max(th, 0.0005)));
      const g = 0.86 + 0.14 * rr(); col.push(g, g, Math.min(1, g + 0.03));
    }
    for (let i = P.length - 1; i >= 0; i--) { ring.push(P[i].clone().addScaledVector(mid.clone().sub(P[i]).normalize(), 0.002)); col.push(0.8, 0.85, 0.9); }
    rings.push(ring); cols.push(col);
  }
  const pos = [], col = [], idx = [], n = rings[0].length;
  rings.forEach((r, j) => { r.forEach(p => pos.push(p.x, p.y, p.z)); col.push(...cols[j]); });
  for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i, b = a + 1, c = a + n, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const ACICE = group(A321.ROOT); ACICE.visible = false;
const acIceMeshes = [];
const lipIce = [];
let acIceKey = '';
// k: Menge 0 … 1 (1 = «severe»), kind rime/clear; wing/tail/lip: welche Teile
function acIce(k, kind, parts) {
  parts = parts || { wing: 1, tail: 1, lip: 1 };
  const key = [Math.round(k * 40), kind, parts.wing, parts.tail, parts.lip].join('|');
  ACICE.visible = k > 0.01; if (key === acIceKey || !ACICE.visible) return; acIceKey = key;
  acIceMeshes.forEach(m => { m.geometry.dispose(); ACICE.remove(m); }); acIceMeshes.length = 0;
  const mat = kind === 'rime' ? M.rime : M.mixed;
  for (const sd of [1, -1]) {
    if (parts.wing) acIceMeshes.push(mesh(lsIceGeo(EW[sd], WS0, WS1, kind, 0.11 * k, 0.22), mat, ACICE));
    if (parts.tail) acIceMeshes.push(mesh(lsIceGeo(EH[sd], HS0, HS1, kind, 0.13 * k, 0.15), mat, ACICE));
    if (parts.lip) { const m = mesh(new T.TorusGeometry(1.0, 0.035 * k + 0.004, 10, 64), mat, ACICE); m.rotation.y = Math.PI / 2; m.position.set(A321.OX - A321.XL + 0.03, A321.YE, sd * A321.ZE); acIceMeshes.push(m); }
  }
  dirty = true;
}

/* ---------- Wollfäden auf dem linken Flügel und unter dem Höhenleitwerk (wie im Flugversuch) ---------- */
// Anliegende Strömung: der Faden liegt ruhig nach hinten. Abgelöst: er flattert, steht auf und zeigt sogar nach vorn.
const TUFT_W = [], TUFT_T = [];
for (let s = 2.6; s <= 16.6; s += 1.4) for (const f of [0.22, 0.36, 0.5, 0.64, 0.78, 0.9]) TUFT_W.push([s, f]);
for (const sd of [-1, 1]) for (let s = 1.3; s <= 5.6; s += 0.7) for (const f of [0.3, 0.5, 0.7]) TUFT_T.push([s, f, sd]);
const tuftGeo = new T.BoxGeometry(1, 1, 1); tuftGeo.translate(0.5, 0, 0);
const tuftMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, metalness: 0 });
const flowIM = new T.InstancedMesh(tuftGeo, tuftMat, TUFT_W.length + TUFT_T.length);
flowIM.instanceColor = new T.InstancedBufferAttribute(new Float32Array(flowIM.count * 3).fill(1), 3); flowIM.frustumCulled = false; A321.ROOT.add(flowIM);
// Fadenknoten (kleine Klebepunkte) bleiben sichtbar
const knotIM = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 10), mStd('#f4f6f8', { roughness: 0.6 }), flowIM.count); knotIM.frustumCulled = false; A321.ROOT.add(knotIM);
let flowPh = 0; const fr = rng(31), FJ = []; for (let i = 0; i < flowIM.count; i++) FJ.push([fr() - 0.5, fr() - 0.5, fr()]);
const cAtt = new T.Color('#c3182f'), cSep = new T.Color('#ff3046'), cWarm = new T.Color('#f2a516');
const _bx = new T.Vector3(), _by = new T.Vector3(), _bz = new T.Vector3(), _bm = new T.Matrix4(), _tq = new T.Quaternion();
// sepW: Anteil der Flügeloberseite mit abgelöster Strömung (0 … 1), sepT: dasselbe auf der Unterseite des Höhenleitwerks
function flowPlace(dt, sepW, sepT, show) {
  flowIM.visible = knotIM.visible = show && S.flow; if (!flowIM.visible) return;
  if (S.play) flowPh += dt; let k = 0;
  const put = (SS, s, f, up, sepAmt, len) => {
    const p = SS.pt(s, f, up), mid = wm(SS, s, clamp(f, 0.03, 0.97)), n = p.clone().sub(mid).normalize();
    const d = SS.pt(s, Math.min(f + 0.04, 0.995), up).sub(p).normalize();
    const j = FJ[k], t = flowPh;
    let yaw = Math.sin(t * 7 + j[2] * 30) * 0.06, lift = 0.02 + 0.02 * Math.sin(t * 11 + j[0] * 20);
    if (sepAmt > 0) {
      // abgelöst: wildes Flattern, Fäden stehen auf, einige zeigen nach vorn
      const w = sepAmt;
      yaw = w * (Math.sin(t * 5.3 + j[2] * 40) * 1.6 + Math.sin(t * 13.1 + j[0] * 17) * 0.7 + (j[1] > 0.25 ? Math.PI * 0.85 : 0));
      lift = w * (0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 9.7 + j[1] * 23)));
    }
    _tq.setFromAxisAngle(n, yaw); _bx.copy(d).applyQuaternion(_tq);
    _bz.crossVectors(_bx, n).normalize(); _tq.setFromAxisAngle(_bz, lift); _bx.applyQuaternion(_tq).normalize();
    _by.crossVectors(_bz, _bx).normalize();
    _bm.makeBasis(_bx, _by, _bz); _bm.scale(_s.set(len, 0.035, 0.035)); _bm.setPosition(p.addScaledVector(n, 0.012));
    flowIM.setMatrixAt(k, _bm); flowIM.setColorAt(k, sepAmt > 0 ? cSep : cAtt);
    _bm.makeBasis(_bz, n, _bx); _bm.scale(_s.set(0.03, 0.006, 0.03)); _bm.setPosition(p); knotIM.setMatrixAt(k, _bm);
    k++;
  };
  const fsW = 1 - sepW * 0.92, fsT = 1 - sepT * 0.95;
  for (const [sp, f] of TUFT_W) put(EW[-1], sp, f, 1, sepW > 0.02 && f > fsW - 0.04 ? clamp((f - fsW + 0.04) / 0.12, 0.25, 1) : 0, 0.42);
  for (const [sp, f, sd] of TUFT_T) put(EH[sd], sp, f, 0, sepT > 0.02 && f > fsT - 0.04 ? clamp((f - fsT + 0.04) / 0.12, 0.25, 1) : 0, 0.24);
  flowIM.instanceMatrix.needsUpdate = true; flowIM.instanceColor.needsUpdate = true; knotIM.instanceMatrix.needsUpdate = true;
}
// abgelöste Strömung als rote Fläche über der Oberseite beider Flügel
const sepMat = new T.MeshBasicMaterial({ color: lin('#ff3b3b'), transparent: true, opacity: 0.13, depthWrite: false, side: T.DoubleSide });
function surfPatch(SS, s0, s1, f0, f1, up, off, ns, nf) {
  const pos = [], idx = [];
  for (let j = 0; j <= ns; j++) for (let i = 0; i <= nf; i++) { const s = lerp(s0, s1, j / ns), f = lerp(f0, f1, i / nf), p = SS.pt(s, f, up), n = p.clone().sub(wm(SS, s, clamp(f, 0.03, 0.97))).normalize(); p.addScaledVector(n, off); pos.push(p.x, p.y, p.z); }
  for (let j = 0; j < ns; j++) for (let i = 0; i < nf; i++) { const a = j * (nf + 1) + i, b = a + 1, c = a + nf + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const sepMeshes = [mesh(new T.BufferGeometry(), sepMat, A321.ROOT), mesh(new T.BufferGeometry(), sepMat, A321.ROOT)];
const sepTail = [mesh(new T.BufferGeometry(), sepMat, A321.ROOT), mesh(new T.BufferGeometry(), sepMat, A321.ROOT)];
let sepKey = '';
function sepPlace(sepW, sepT, show) {
  const key = show ? Math.round(sepW * 30) + '/' + Math.round(sepT * 30) : 'x'; if (key === sepKey) return; sepKey = key;
  [-1, 1].forEach((sd, i) => {
    sepMeshes[i].visible = show && sepW > 0.02; if (sepMeshes[i].visible) { sepMeshes[i].geometry.dispose(); sepMeshes[i].geometry = surfPatch(EW[sd], WS0 + 0.3, WS1 - 0.4, 1 - sepW * 0.92, 0.99, 1, 0.05, 14, 8); }
    sepTail[i].visible = show && sepT > 0.02; if (sepTail[i].visible) { sepTail[i].geometry.dispose(); sepTail[i].geometry = surfPatch(EH[sd], HS0 + 0.1, HS1 - 0.2, 1 - sepT * 0.95, 0.99, 0, 0.04, 8, 6); }
  });
  dirty = true;
}

/* ---------- Wolkenfetzen, die am Flugzeug vorbeiziehen ---------- */
function puffTex() { const { c, g, t } = canvasTex(128, 128); const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); t.needsUpdate = true; return t; }
const PUFFT = cloudTex(3), PUFFS = [];
const puffMat = new T.SpriteMaterial({ map: PUFFT, color: 0xe9eef3, transparent: true, opacity: 0.7, depthWrite: false, fog: false });
{ const r = rng(77); for (let i = 0; i < 60; i++) { const sp = new T.Sprite(puffMat); const sc = 14 + r() * 30; sp.scale.set(sc, sc * 0.6, 1); sp.position.set(-220 + r() * 440, -40 + r() * 70, (r() < 0.5 ? -1 : 1) * (28 + r() * 140)); GF.add(sp); PUFFS.push(sp); } }
let puffSpeed = 1;
function puffPlace(dt, show) { PUFFS.forEach(p => { p.visible = show; if (show && S.play) { p.position.x -= dt * 38 * puffSpeed; if (p.position.x < -230) p.position.x += 460; } }); }
themeHooks.push(d => { puffMat.color.set(d ? '#5d6b80' : '#f4f6f9'); puffMat.opacity = d ? 0.45 : 0.75; });

/* ---------- Teil «Effects» ---------- */
let FR = null, frKey = '', frLast = null;
function fxRecompute() { const k = S.fx + S.ice; if (k === frKey) return; frKey = k; FR = S.fx === 'stall' ? stallRun(S.ice) : S.fx === 'tail' ? tailRun(S.ice) : dragRun(S.ice); }
const frAt = t => FR.R[clamp(Math.round(t / 0.1), 0, FR.R.length - 1)];
let buffet = 0;
function fxPlace(dt) {
  fxRecompute(); const r = frAt(S.t); frLast = r;
  let pitch = 0, roll = 0, flaps = 0, gear = 0, sepW = 0, sepT = 0, k = S.ice / 2;
  if (S.fx === 'stall') { pitch = r.al; sepW = r.sep; if (r.stalled) { roll = -Math.min(8, (r.al - WINGS[S.ice].as) * 2.2); } }
  else if (S.fx === 'tail') { pitch = r.al - 3 + r.pitch; flaps = [0, 2, 4, 6][0] + interp([0, 2, 4, 6], r.f); gear = smooth(S.t, 20, 26); sepT = r.tstall ? 1 : clamp((r.lim - r.at) / 3 + 0.4, 0, 1) * (r.at < r.lim + 1.2 ? 0.6 : 0); sepW = 0; }
  else { pitch = r.al; k = r.k / 2; }
  const shake = (S.fx === 'stall' && (r.shaker || r.stalled)) ? (r.stalled ? 0.9 : 0.35) : 0;
  buffet = shake ? Math.sin(performance.now() / 23) * shake : 0;
  GA.rotation.set(roll * DEG, 0, (pitch + buffet * 0.3) * DEG);
  cfg(gear, flaps);
  acIce(k, S.ice === 2 ? 'clear' : 'rime', { wing: 1, tail: 1, lip: 1 });
  sepPlace(sepW, sepT, true); flowPlace(dt, sepW, sepT, true); puffSpeed = r.kt / 180; puffPlace(dt, true);
}
// Beschriftungen am Flugzeug
const LBL_AC = [];
LBL_AC.push(label('Ice on the leading edge', 'drawn thicker', '#5a6b80', () => acW(EW[-1].pt(12, 0, 1)), () => S.mode === 'fx' && ACICE.visible, 2));
LBL_AC.push(label('Tailplane', 'thin leading edge collects more ice', '#5a6b80', () => acW(EH[-1].pt(3.4, 0, 1)), () => S.mode === 'fx' && ACICE.visible && S.fx !== 'stall', 3));
LBL_AC.push(label('Flow separated', '', '#e0364b', () => acW(EW[-1].pt(8, 0.85, 1)).add(V(0, 0.6, 0)), () => S.mode === 'fx' && sepMeshes[0].visible, 1));
LBL_AC.push(label('Tailplane stalled', 'down-force lost', '#e0364b', () => acW(EH[-1].pt(2.5, 0.7, 0)).add(V(0, -0.5, 0)), () => S.mode === 'fx' && sepTail[0].visible && S.fx === 'tail', 1));
