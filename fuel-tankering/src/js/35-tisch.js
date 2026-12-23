// Der Modelltisch: vier verbundene Glasröhren (die vier Grenzen, die niedrigste ist als erste voll), die Waage mit Münzen (lohnt es sich?)
// und das Jahr in Palma (Tank mit der 90-%-Marke und ein Kalender mit 365 Flügen). Drei Plätze nebeneinander, immer nur einer sichtbar.
const LABX = 300, LAB = group(scene, [LABX, 0, 0]), LIMG = group(LAB), BALG = group(LAB), YRG = group(LAB);
const plateM = mStd('#33475f', { roughness: 0.6 }), topM = mStd('#e6ebf1', { roughness: 0.5 }), chromeM = mStd('#c3cad1', { metalness: 0.9, roughness: 0.28 });
themeHooks.push(d => { plateM.color.copy(lin(d ? '#121c30' : '#33475f')); topM.color.copy(lin(d ? '#223150' : '#dfe6ee')); });
{ const b = mesh(rbox(13, 0.5, 6.4, 0.2, 0.05), plateM, LAB, [0, -0.32, 0]); b.receiveShadow = true; const t = mesh(rbox(12.7, 0.12, 6.1, 0.05, 0.03), topM, LAB, [0, -0.06, 0]); t.receiveShadow = true;
  const s = new T.Mesh(new T.PlaneGeometry(20, 11), new T.MeshBasicMaterial({ color: 0x0a1424, alphaMap: shTex, transparent: true, opacity: 0.22, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.position.set(0.4, -0.9, 0.6); LAB.add(s); }
const L3 = (x, y, z) => V(LABX + x, y, z), inLab = m => () => S.mode === m;
const glassT = new T.MeshPhysicalMaterial({ color: lin('#dcebf6'), roughness: 0.03, transparent: true, opacity: 0.2, depthWrite: false, side: T.DoubleSide, envMapIntensity: 1.7, clearcoat: 1 });
const amber = new T.MeshPhysicalMaterial({ color: lin('#d98a06'), roughness: 0.12, emissive: lin('#b86a00'), emissiveIntensity: 0.32, transparent: true, opacity: 0.92, envMapIntensity: 0.8 });

/* ---------- Vier Grenzen ---------- */
const LSC = 0.62, LTOP = 8, LIMS = [['need', 'Needed to fly home', COL.back], ['mlm', 'Landing mass', COL.trip], ['tom', 'Take-off mass', COL.buy], ['tank', 'Space in the tanks', '#0d9488']], TUB = {};
LIMS.forEach(([k, name, c], i) => {
  const g = group(LIMG, [-4.35 + i * 2.9, 0, 0]), o = TUB[k] = { g, x: -4.35 + i * 2.9 };
  mesh(cyl(0.82, 0.76, 0.18, 48), chromeM, g, [0, 0.09, 0]);
  o.gl = mesh(cyl(0.62, 0.62, 1, 48, true), glassT, g); o.gl.renderOrder = 6; o.f = mesh(cyl(0.585, 0.585, 1, 48), amber, g); o.f.renderOrder = 3;
  o.ring = mesh(new T.TorusGeometry(0.63, 0.05, 12, 56), mStd(c, { emissive: lin(c), emissiveIntensity: 0.35, roughness: 0.4 }), g, null, [Math.PI / 2, 0, 0]);
  o.l = tag('tag', name, '', c, () => L3(o.x, o.top + 0.45, 0), inLab('lim'), 1); o.l.d.setAttribute('data-ar-keep', '');
});
[-2.9, 0, 2.9].forEach(x => { const p = mesh(cyl(0.13, 0.13, 1.9, 24), glassT, LIMG, [x, 0.42, 0], [0, 0, Math.PI / 2]); p.renderOrder = 6; const f = mesh(cyl(0.1, 0.1, 1.9, 20), amber, LIMG, [x, 0.42, 0], [0, 0, Math.PI / 2]); f.renderOrder = 3; });
const planeL = new T.Mesh(new T.PlaneGeometry(11.6, 2.1), new T.MeshBasicMaterial({ color: lin('#e11d2e'), transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false })); planeL.rotation.x = -Math.PI / 2; planeL.renderOrder = 7; LIMG.add(planeL);
const planeE = new T.LineSegments(new T.EdgesGeometry(new T.PlaneGeometry(11.6, 2.1)), new T.LineBasicMaterial({ color: lin('#e11d2e') })); planeE.rotation.x = -Math.PI / 2; LIMG.add(planeE);
tag('tag', 'The lowest one counts', '', COL.bad, () => L3(5.2, planeL.position.y, 1.05), inLab('lim'), 3);
let limH = {}, limX = 0;
const BASEY = 0.18;
function poseLim(dt) {
  const e = dt === null ? 1 : 1 - Math.exp(-dt * 6); LIMS.forEach(([k]) => { const o = TUB[k], h = Math.max(0.5, Math.min(LTOP, P.lim[k] / 1000)) * LSC; limH[k] = limH[k] === undefined ? h : lerp(limH[k], h, e); o.top = BASEY + limH[k]; o.gl.scale.y = limH[k]; o.gl.position.y = BASEY + limH[k] / 2; o.ring.position.y = o.top; setLabel(o.l, LIMS.find(q => q[0] === k)[1], (P.lim[k] / 1000 > LTOP ? 'over ' + LTOP + ' t' : kg10(P.lim[k]) + ' kg')); });
  limX = lerp(limX, P.x / 1000 * LSC, e); LIMS.forEach(([k]) => { const f = TUB[k].f, h = Math.max(0.36, Math.min(limX, limH[k] - 0.01)); f.scale.y = h; f.position.y = BASEY + h / 2; }); planeL.position.y = planeE.position.y = BASEY + limH[P.by]; planeE.visible = planeL.visible = true;
}

/* ---------- Waage ---------- */
const BEAM = group(BALG, [0, 4.5, 0]), ARM = 3.3, PAN = [];
mesh(cyl(1.0, 0.85, 0.22, 56), chromeM, BALG, [0, 0.11, -0.9]); mesh(cyl(0.13, 0.1, 4.6, 28), chromeM, BALG, [0, 2.4, -0.9]); mesh(cyl(0.09, 0.09, 1.1, 20), chromeM, BALG, [0, 4.5, -0.45], [Math.PI / 2, 0, 0]); mesh(new T.SphereGeometry(0.19, 24, 16), chromeM, BALG, [0, 4.72, -0.9]);
mesh(rbox(ARM * 2 + 0.3, 0.2, 0.12, 0.09, 0.03), chromeM, BEAM); mesh(cyl(0.17, 0.17, 0.26, 28), mStd('#d99a12', { metalness: 0.9, roughness: 0.3 }), BEAM, [0, 0, 0], [Math.PI / 2, 0, 0]);
[-1, 1].forEach((sd, i) => {
  const g = group(BALG), P0 = PAN[i] = { g, sd }; mesh(new T.LatheGeometry([[0, 0], [1.25, 0], [1.42, 0.1], [1.45, 0.1], [1.28, -0.07], [0, -0.07]].map(p => new T.Vector2(p[0], p[1])), 64), chromeM, g, [0, 0, 0]);
  for (let k = 0; k < 3; k++) { const a = k / 3 * TAU + Math.PI / 6, p = V(Math.cos(a) * 1.4, 0.1, Math.sin(a) * 1.4), q = V(0, 2.75, 0), m = mesh(cyl(0.014, 0.014, p.distanceTo(q), 8), chromeM, g); m.position.copy(p).add(q).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), q.clone().sub(p).normalize()); }
  P0.im = new T.InstancedMesh(new T.CylinderGeometry(0.31, 0.31, 0.082, 40), new T.MeshStandardMaterial({ color: 0xffffff, metalness: 0.55, roughness: 0.36 }), 90); P0.im.castShadow = true; P0.im.frustumCulled = false; for (let j = 0; j < 90; j++) P0.im.setColorAt(j, lin('#ffffff')); g.add(P0.im); P0.val = 0;
});
const SPOT = [[0, 0]]; for (let k = 0; k < 6; k++) SPOT.push([Math.cos(k / 6 * TAU) * 0.72, Math.sin(k / 6 * TAU) * 0.72]);
let tilt = 0, coinE = 25, balKey = '';
function balParts() { const s = P.save, L = [], Q = []; if (s > 0) L.push(['save', 'Cheaper fuel', s, COL.save]); if (s < 0) Q.push(['dear', 'Dearer fuel', -s, COL.bad]); Q.push(['burn', 'Fuel burned', P.cf, COL.burn]); if (P.cc > 0) Q.push(['co2', 'CO₂ allowances', P.cc, COL.co2]); if (P.ci > 0) Q.push(['ice', 'De-icing', P.ci, COL.ice]); return [L, Q]; }
function paintBal() {
  const B = balParts(), top = Math.max(...B.map(l => l.reduce((a, q) => a + q[2], 0))); coinE = [25, 50, 100].find(e => top / e <= 78) || 100;
  const key = JSON.stringify([B, coinE]); if (key === balKey) return; balKey = key;
  B.forEach((l, i) => { const im = PAN[i].im; let n = 0; const list = []; l.forEach(q => { const k = Math.round(q[2] / coinE); for (let j = 0; j < k && list.length < 90; j++) list.push(q[3]); }); const per = Math.max(6, Math.ceil(list.length / 7)); for (n = 0; n < 90; n++) { if (n >= list.length) { setI(im, n, 0, 0, 0, 0); continue; } const s = SPOT[Math.floor(n / per)], w = (n * 7919 % 13 - 6) * 0.002; setI(im, n, s[0] + w, 0.045 + (n % per) * 0.088, s[1] - w, 1); im.setColorAt(n, lin(list[n]).multiplyScalar(n % 2 ? 1 : 0.86)); } im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; PAN[i].h = Math.min(per, list.length) * 0.088; });
}
const tagS = tag('tag', 'You save', '', COL.save, () => PAN[0].g.position.clone().add(L3(0, phone() ? -1.15 : -0.45, 1.4)), inLab('bal'), 1), tagC = tag('tag', 'You pay', '', COL.burn, () => PAN[1].g.position.clone().add(L3(0, phone() ? -1.15 : -0.45, 1.4)), inLab('bal'), 1); [tagS, tagC].forEach(o => o.d.setAttribute('data-ar-keep', ''));
function poseBal(dt, now) {
  const e = dt === null ? 1 : 1 - Math.exp(-dt * 3.2), to = 0.2 * Math.tanh(P.net / 260); tilt = lerp(tilt, to, e); const a = tilt + (dt === null ? 0 : Math.sin(now / 900) * 0.004); BEAM.rotation.z = a; PAN.forEach(q => { q.g.position.set(q.sd * ARM * Math.cos(a), 4.5 + q.sd * ARM * Math.sin(a) - 2.85, 0); });
  const pay = P.cf + P.cc + P.ci - Math.min(0, P.save); setLabel(tagS, 'You save', eur(Math.max(0, P.save))); setLabel(tagC, 'You pay', eur(pay));
}

/* ---------- Ein Jahr in Palma ---------- */
const YH = 5.4, yFuel = new T.MeshPhysicalMaterial({ color: lin(COL.buy), roughness: 0.15, emissive: lin(COL.buy), emissiveIntensity: 0.18, transparent: true, opacity: 0.92, envMapIntensity: 0.8 }), YT = group(YRG, [-3.6, 0, 0.2]);
mesh(cyl(1.75, 1.62, 0.2, 64), chromeM, YT, [0, 0.1, 0]); const yF = mesh(cyl(1.38, 1.38, 1, 64), yFuel, YT); yF.renderOrder = 3; { const g = mesh(cyl(1.43, 1.43, YH + 0.1, 64, true), glassT, YT, [0, 0.2 + YH / 2, 0]); g.renderOrder = 6; mesh(new T.TorusGeometry(1.44, 0.05, 12, 72), chromeM, YT, [0, 0.25 + YH, 0], [Math.PI / 2, 0, 0]); }
const Y90 = 0.2 + 0.9 * YH, ring90 = mesh(new T.TorusGeometry(1.47, 0.045, 12, 72), new T.MeshBasicMaterial({ color: lin(COL.bad), toneMapped: false }), YT, [0, Y90, 0], [Math.PI / 2, 0, 0]); void ring90;
const l90 = tag('tag', '90 %', '', COL.bad, () => L3(-3.6 - 1.75, Y90, 0.8), inLab('year'), 1); l90.d.setAttribute('data-ar-keep', '');
const lUp = tag('tag', 'Refuelled in Palma', '', COL.buy, () => L3(-3.6, Math.max(1.0, yTop * 0.5), 1.62), inLab('year'), 1); lUp.d.setAttribute('data-ar-keep', '');
let yTop = 1; const MD = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], CAL = group(YRG, [2.3, 0, -0.5]);
mesh(rbox(7.0, 5.2, 0.16, 0.14, 0.04), mStd('#f7f9fc', { roughness: 0.7 }), CAL, [0, 2.95, -0.1]); mesh(rbox(5.4, 0.3, 0.9, 0.06, 0.03), chromeM, CAL, [0, 0.15, -0.1]); mesh(rbox(0.3, 0.5, 0.16, 0.04, 0.02), chromeM, CAL, [-1.8, 0.3, -0.1]); mesh(rbox(0.3, 0.5, 0.16, 0.04, 0.02), chromeM, CAL, [1.8, 0.3, -0.1]);
{ const c = canvasTex(1024, 768), g = c.g; g.fillStyle = '#0e1b2c'; g.font = '700 32px ' + FONT; g.textBaseline = 'middle'; 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ').forEach((m, i) => g.fillText(m, 22, (i + 0.5) * 55 + 88)); g.font = '800 40px ' + FONT; g.fillText('One flight home from Palma every day', 22, 42); c.t.needsUpdate = true; const p = new T.Mesh(new T.PlaneGeometry(6.8, 5.1), new T.MeshBasicMaterial({ map: c.t, transparent: true })); p.position.set(0, 2.95, 0.0); CAL.add(p); }
const DAYM = new T.InstancedMesh(rbox(0.158, 0.27, 0.07, 0.03, 0.012), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 }), R.DAYS); DAYM.frustumCulled = false; DAYM.castShadow = true; CAL.add(DAYM); { let i = 0; MD.forEach((n, m) => { for (let d = 0; d < n; d++, i++) { setI(DAYM, i, -2.62 + d * 0.192, 2.95 + 2.55 - ((m + 0.5) * 55 + 88) / 768 * 5.1, 0.05, 1); DAYM.setColorAt(i, lin(COL.buy)); } }); DAYM.instanceMatrix.needsUpdate = true; }
let yKey = -1, yP = 100;
function paintYear() { const n = R.year(P, S.share).n; if (n === yKey) return; yKey = n; for (let i = 0; i < R.DAYS; i++) DAYM.setColorAt(i, lin(Math.floor((i + 1) * n / R.DAYS + 1e-9) > Math.floor(i * n / R.DAYS + 1e-9) ? COL.back : '#a78bfa')); DAYM.instanceColor.needsUpdate = true; }
function poseYear(dt) { const y = R.year(P, S.share), e = dt === null ? 1 : 1 - Math.exp(-dt * 4); yP = lerp(yP, y.pct, e); yTop = 0.2 + yP / 100 * YH; yF.scale.y = Math.max(0.02, yTop - 0.2); yF.position.y = 0.2 + (yTop - 0.2) / 2; setLabel(lUp, 'Refuelled in Palma', y.pct.toFixed(1) + ' %'); yFuel.color.copy(lin(y.ok ? COL.buy : COL.bad)); yFuel.emissive.copy(yFuel.color); }
