// Laufbahn auf dem Vorfeld: eine bemalte Bahn (Alter von links nach rechts), davor die Flugzeuge mit der Nase zur Bahn, Schilder an den Stationen,
// die leuchtende Marke «heute» und die Schranke bei 65. Dazu die sechs Karten «Darf ich heute fliegen?».
const LAND_ON = () => S.mode === 'career' || S.mode === 'cards';
const CAR = group(scene), LZ = 41, LNW = 7, X0 = -114, X1 = 146, INK = '#13233d';
const PLACE = [['c172', -99, 35], ['da42', -76, 34], ['dash', -52, 31], ['a321', -8, 29], ['b777', 60, 28]];
const LCOL = [['#7f8ea3', -114], ['#2f8a3c', -92], ['#1d6fe0', -76], ['#d6246e', -36], ['#e59a12', 104], ['#5c6b7f', 118]];
{ // Bahn
  const W = TOUCH ? 4096 : 8192, H = 256, k = W / (X1 - X0), tx = x => (x - X0) * k;
  const t = canvasTex(W, H, g => { LCOL.forEach(([c, x], i) => { const b = LCOL[i + 1] ? LCOL[i + 1][1] : X1; g.fillStyle = c; g.fillRect(tx(x), 0, tx(b) - tx(x) + 1, H); }); g.fillStyle = 'rgba(255,255,255,.92)'; g.fillRect(0, 0, W, 9); g.fillRect(0, H - 9, W, 9);
    g.textAlign = 'center'; g.textBaseline = 'middle'; LX.STOPS.forEach((s, i) => { g.fillStyle = 'rgba(255,255,255,.95)'; g.fillRect(tx(s.x) - 2, 9, 4, H - 18); g.save(); g.translate(tx(s.x) + k * 4.9, H / 2); g.scale(k / (H / LNW), 1); g.font = '800 170px ' + FONT; g.fillText(String(s.age), 0, 8); g.restore(); }); });
  t.t.anisotropy = 16; const m = mesh(new T.PlaneGeometry(X1 - X0, LNW, 40, 2), new T.MeshStandardMaterial({ map: t.t, roughness: 0.75, color: new T.Color(0.5, 0.5, 0.5), envMapIntensity: 0.5 }), CAR, [(X0 + X1) / 2, 0.05, LZ], [-Math.PI / 2, 0, 0]); m.receiveShadow = true;
  const e = mesh(new T.BoxGeometry(X1 - X0 + 0.5, 0.05, LNW + 0.5), mStd('#e7ecf2', { roughness: 0.7 }), CAR, [(X0 + X1) / 2, 0.018, LZ]); e.receiveShadow = true; }
// Schilder
const post = mStd('#3b4756', { roughness: 0.5, metalness: 0.4 }), SGC = { solo: '#5c6b7f', ppl: '#2f8a3c', cpl: '#1d6fe0', fo: '#1d6fe0', atpl: '#d6246e', cap: '#d6246e', long: '#d6246e', a60: '#d9780f', a65: '#c4263a', priv: '#5c6b7f' };
const SGX = { solo: 0, ppl: 0, cpl: 6.6, fo: -8.5, atpl: 0, cap: 7.5, long: 9, a60: 0, a65: 4.5, priv: 1.5 }, SGK = { solo: 1, ppl: 1, cpl: 1, fo: 1.25, atpl: 1.45, cap: 1.45, long: 1.9, a60: 1.5, a65: 1.5, priv: 1.1 };
const SIGN = LX.STOPS.map(s => {
  const g = group(CAR, [s.x + SGX[s.id], 0, LZ - LNW / 2 - 1.1]), t = canvasTex(1024, 640, (q, W, H) => { q.fillStyle = SGC[s.id]; q.fillRect(0, 0, W, H); q.fillStyle = 'rgba(255,255,255,.95)'; q.fillRect(0, H - 14, W, 14); q.textAlign = 'center'; q.fillStyle = '#fff'; q.font = '700 78px ' + FONT; q.fillText(/^a6/.test(s.id) ? 'From this birthday' : 'Age ' + s.age, W / 2, 118);
    let z = 190; q.font = `800 ${z}px ${FONT}`; while (q.measureText(s.t).width > W - 90) { z -= 6; q.font = `800 ${z}px ${FONT}`; } q.fillText(s.t, W / 2, 340); z = 88; q.font = `600 ${z}px ${FONT}`; while (q.measureText(s.s).width > W - 100) { z -= 4; q.font = `600 ${z}px ${FONT}`; } q.fillText(s.s, W / 2, 500); });
  const k = SGK[s.id], w = 3.4 * k, h = w * 0.625; const m = mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t.t, roughness: 0.6, color: new T.Color(0.5, 0.5, 0.5), envMapIntensity: 0.5, emissive: 0xffffff, emissiveMap: t.t, emissiveIntensity: 0.06 }), g, [0, 0.9 + h / 2, 0.07]); const b = mesh(new T.BoxGeometry(w + 0.12, h + 0.12, 0.12), post, g, [0, 0.9 + h / 2, 0]); b.castShadow = true; for (const x of [-1, 1]) mesh(new T.CylinderGeometry(0.06, 0.06, 0.9, 10), post, g, [x * w * 0.38, 0.45, 0]).castShadow = true; g.userData = { h: 0.9 + h, m }; return g;
});
// Flugzeuge
const SPOT = {}; let builtN = 0;
function buildCareer() { if (builtN) return; builtN = 1; for (const [k, x, z] of PLACE) { const g = craft(k), h = group(CAR, [x, 0, z]); h.rotation.y = -Math.PI / 2; h.add(g); SPOT[k] = h; } const o = group(CAR, [139, 0, 35]); o.rotation.y = -Math.PI / 2; o.add(twin('c172')); SPOT.priv = o; const p = group(scene, [-6.5, 0, 21.5]); p.rotation.y = -Math.PI / 2 + 0.5; p.add(twin('c172')); p.visible = false; SPOT.pvt = p; }
// Marke «heute»: Lichtsäule mit Ring
const PIN = group(CAR); { const c = lin('#ffd23c').multiplyScalar(1.6); PIN.ring = mesh(new T.TorusGeometry(1.5, 0.13, 10, 48), new T.MeshBasicMaterial({ color: c }), PIN, [0, 0.16, LZ], [Math.PI / 2, 0, 0]); const g = canvasTex(8, 128, q => { const r = q.createLinearGradient(0, 0, 0, 128); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(1, 'rgba(255,255,255,.75)'); q.fillStyle = r; q.fillRect(0, 0, 8, 128); }); mesh(new T.CylinderGeometry(1.45, 1.45, 4.2, 40, 1, true), new T.MeshBasicMaterial({ map: g.t, color: c, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, opacity: 0.22 }), PIN, [0, 2.2, LZ]); }
// Schranke bei 65
const G65 = group(CAR, [118, 0, LZ]); { for (const s of [-1, 1]) mesh(new T.CylinderGeometry(0.14, 0.17, 2, 16), post, G65, [0, 1, s * (LNW / 2 + 0.3)]).castShadow = true; const t = canvasTex(512, 32, g => { for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#fff' : '#d9202c'; g.fillRect(i * 42.7, 0, 43, 32); } }).t; const m = mesh(new T.BoxGeometry(LNW + 0.8, 0.32, 0.2), new T.MeshStandardMaterial({ map: t, roughness: 0.5 }), G65, [0, 1.7, 0], [0, Math.PI / 2, 0]); m.castShadow = true; }
// Vor den Karten ist die Bahn ohne Alterszahl, sonst widerspricht sie dem Alter auf der Karte
const PLAIN = mesh(new T.PlaneGeometry(60, LNW - 0.5), new T.MeshStandardMaterial({ color: lin('#565b62').multiplyScalar(0.8), roughness: 0.75, envMapIntensity: 0.5 }), scene, [-8, 0.062, LZ], [-Math.PI / 2, 0, 0]); PLAIN.receiveShadow = true; PLAIN.visible = false;
/* ---------- Karten: sechs Tafeln, die umfallen, wenn etwas fehlt ---------- */
const CARDS = group(scene), KW = 2.7, KH = 3.8, KX = -8, KZ = 36.5, KC = { lic: '#d6246e', rat: '#8a4bd0', med: '#1d6fe0', rec: '#2f8a3c', age: '#d9780f', fit: '#0f8f86' }, KI = {
  lic: g => { g.strokeRect(-90, -58, 180, 116); g.beginPath(); g.arc(-48, -14, 19, 0, TAU); g.moveTo(-80, 38); g.quadraticCurveTo(-48, -6, -16, 38); g.moveTo(12, -20); g.lineTo(66, -20); g.moveTo(12, 16); g.lineTo(66, 16); g.stroke(); },
  rat: g => { g.beginPath(); g.moveTo(0, -84); g.quadraticCurveTo(12, -60, 12, -26); g.lineTo(92, 22); g.lineTo(92, 40); g.lineTo(12, 18); g.lineTo(9, 58); g.lineTo(32, 76); g.lineTo(32, 88); g.lineTo(0, 78); g.lineTo(-32, 88); g.lineTo(-32, 76); g.lineTo(-9, 58); g.lineTo(-12, 18); g.lineTo(-92, 40); g.lineTo(-92, 22); g.lineTo(-12, -26); g.quadraticCurveTo(-12, -60, 0, -84); g.fill(); },
  med: g => { g.fillRect(-24, -78, 48, 156); g.fillRect(-78, -24, 156, 48); }, rec: g => { g.beginPath(); g.moveTo(-88, -52); g.lineTo(34, 34); g.moveTo(-6, 34); g.lineTo(34, 34); g.lineTo(30, -6); g.moveTo(-92, 68); g.lineTo(92, 68); g.stroke(); },
  age: g => { g.beginPath(); g.moveTo(-54, -80); g.lineTo(54, -80); g.moveTo(-54, 80); g.lineTo(54, 80); g.moveTo(-42, -80); g.quadraticCurveTo(-42, -24, 0, 0); g.quadraticCurveTo(42, 24, 42, 80); g.moveTo(42, -80); g.quadraticCurveTo(42, -24, 0, 0); g.quadraticCurveTo(-42, 24, -42, 80); g.stroke(); }, fit: g => { g.beginPath(); g.moveTo(-92, 6); g.lineTo(-38, 6); g.lineTo(-16, -62); g.lineTo(16, 66); g.lineTo(38, 6); g.lineTo(92, 6); g.stroke(); } };
const KEYS = Object.keys(LX.CARD), CARDG = {};
KEYS.forEach((k, i) => {
  const face = canvasTex(TOUCH ? 512 : 768, TOUCH ? 720 : 1080), g = group(CARDS, [KX + (i - 2.5) * 3.35, 0, KZ - Math.abs(i - 2.5) * -0.35]); g.rotation.y = -(i - 2.5) * 0.05; const p = group(g), m = new T.MeshStandardMaterial({ map: face.t, roughness: 0.6, color: new T.Color(0.55, 0.55, 0.55), envMapIntensity: 0.5, emissive: 0xffffff, emissiveMap: face.t, emissiveIntensity: 0.05 });
  const b = mesh(new T.BoxGeometry(KW, KH, 0.22), mStd('#d9dee6', { roughness: 0.6 }), p, [0, KH / 2, -0.11]); b.castShadow = b.receiveShadow = true; mesh(new T.PlaneGeometry(KW * 0.985, KH * 0.985), m, p, [0, KH / 2, 0.006]); mesh(new T.BoxGeometry(KW * 1.02, 0.14, 0.3), mStd(KC[k], { roughness: 0.4 }), p, [0, 0.07, -0.11]); CARDG[k] = { g, p, face, m, key: '' };
});
function drawCard(k, val, bad) {
  const c = CARDG[k], key = val + bad + k; if (c.key === key) return; c.key = key; const g = c.face.g, K = c.face.c.width / 768, col = bad ? '#c4263a' : KC[k]; g.setTransform(K, 0, 0, K, 0, 0); g.fillStyle = '#fbfaf4'; g.fillRect(0, 0, 768, 1080); g.fillStyle = col; g.fillRect(0, 0, 768, 430);
  g.save(); g.translate(384, 215); g.scale(1.55, 1.55); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 15; g.lineJoin = g.lineCap = 'round'; KI[k](g); g.restore();
  g.textAlign = 'center'; const line = (t, y, z, w, f) => { g.font = `${w} ${z}px ${FONT}`; while (g.measureText(t).width > 690) { z -= 3; g.font = `${w} ${z}px ${FONT}`; } g.fillStyle = f; g.fillText(t, 384, y); };
  line(LX.CARD[k][0], 570, 104, 800, INK); line(val, 730, 118, 800, col); line(bad ? 'NOT OK' : 'OK', 955, 130, 800, bad ? '#c4263a' : '#16803c'); g.strokeStyle = '#d8dde4'; g.lineWidth = 5; g.beginPath(); g.moveTo(60, 800); g.lineTo(708, 800); g.stroke(); c.face.t.needsUpdate = true;
}
const pilot = () => Object.assign({}, LX.P0, LX.PIL[S.pil][2]);
const KVAL = p => ({ lic: p.lic, rat: p.rat ? 'in date' : 'expired', med: 'Class ' + p.med + ', ' + p.mm + ' mo', rec: p.ldg + ' landings', age: String(p.age), fit: p.fit ? 'yes' : 'cold, pills' });
const FALL = 1.0, CARDT = () => { const n = Object.keys(LX.check(pilot(), S.flt)).length; return n ? 1.2 + n * 0.5 + FALL : 0; };
function runCards(t) {
  const p = pilot(), bad = LX.check(p, S.flt), v = KVAL(p); let n = 0;
  KEYS.forEach(k => { const c = CARDG[k], b = k in bad, st = b ? 0.7 + 0.5 * n++ : 0, u = b ? clamp((t - st) / FALL, 0, 1) : 0; drawCard(k, v[k], b); c.p.rotation.x = -(Math.PI / 2 - 0.02) * Math.pow(u, 2.6); });
}
// Ampel neben den Karten
const SIG = group(CARDS, [KX - 11.6, 0, KZ + 1]); { mesh(new T.CylinderGeometry(0.09, 0.12, 3.0, 14), post, SIG, [0, 1.5, 0]); const b = mesh(new T.BoxGeometry(0.62, 1.25, 0.42), post, SIG, [0, 3.5, 0]); b.castShadow = true; SIG.l = ['#ff3344', '#25e06a'].map((c, i) => { const m = mStd('#20242a', { emissive: c, emissiveIntensity: 0, roughness: 0.3 }); mesh(new T.CylinderGeometry(0.21, 0.21, 0.08, 28), m, SIG, [0, 3.79 - i * 0.56, 0.23], [Math.PI / 2, 0, 0]); return m; }); }
