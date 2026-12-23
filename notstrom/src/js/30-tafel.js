// Stromtafel: das Netz der A320-Familie als Schaltbild im Raum. Sammelschienen sind Leisten, Schütze klappen auf und zu, Pfeile zeigen den Strom.
// Kabel und Schienen tragen die Farbe der Quelle, die sie speist; grau ist spannungslos. Quellen oben (Generatoren) und unten (Batterien).
const BD = group(scene), BZ = 0.12;
const plate = rbox(BD, 22.2, 15.2, 0.5, new T.MeshStandardMaterial({ color: lin('#131c2a'), roughness: 0.55, metalness: 0.2, envMapIntensity: 0.35 }), [0, -0.4, -0.45], null, 0.7, 0.08); void plate;
rbox(BD, 22.6, 15.6, 0.3, mStd('#7f8b99', { metalness: 0.8, roughness: 0.35 }), [0, -0.4, -0.62], null, 0.85, 0.08);
const glowMat = () => new T.MeshStandardMaterial({ color: lin(DEAD), emissive: lin(DEAD), emissiveIntensity: 0, roughness: 0.5, metalness: 0, envMapIntensity: 0.25, toneMapped: false });
const setGlow = (m, src, k) => { const q = src + '|' + k; if (m.q === q) return; m.q = q; const c = srcCol(src); k = k === undefined ? 0.75 : k; m.color.copy(lin(c)).multiplyScalar(src ? 0.3 : 1); m.emissive.copy(lin(c)); m.emissiveIntensity = src ? 0.45 + 0.45 * k : 0; };
/* Tafel für Schrift: Zeilen mit eigener Farbe, wird nur bei Änderung neu gezeichnet */
function tile(par, x, y, w, h, z) { return board(par, [x, y, z === undefined ? 0.2 : z], w, h); }
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const fit = (g, t, x, y, w, px, wt) => { g.font = `${wt || 700} ${px}px ${FONT}`; const q = g.measureText(t).width; if (q > w) g.font = `${wt || 700} ${px * w / q}px ${FONT}`; g.fillText(t, x, y); };

/* ---------- Schienen ---------- */
const BUS = {}; {
  const mk = (id, n, x0, x1, y, dc) => { const m = glowMat(), b = rbox(BD, x1 - x0, 0.42, 0.3, m, [(x0 + x1) / 2, y, 0.05], null, 0.1, 0.04), t = text(BD, n, Math.min(x1 - x0 - 0.1, n.length * 0.27), 0.36, [(x0 + x1) / 2, y, 0.215], null, { col: '#0b1220', fs: 0.86 }); BUS[id] = { m, b, t, x0, x1, y, dc, n }; };
  mk('ac1', 'AC BUS 1', -10, -4.6, 1.7); mk('ess', 'AC ESS', -2.8, 0.4, 1.7); mk('shed', 'AC ESS SHED', 1.6, 3.8, 1.7); mk('ac2', 'AC BUS 2', 4.8, 10, 1.7);
  mk('dc1', 'DC BUS 1', -10, -4.6, -2.0, 1); mk('dce', 'DC ESS', -1.6, 1.6, -2.0, 1); mk('dsh', 'DC ESS SHED', 2.5, 4.3, -2.0, 1); mk('dc2', 'DC BUS 2', 4.9, 10, -2.0, 1); mk('dcb', 'DC BAT', -1.2, 3.4, -4.3, 1);
}
/* ---------- Leitungen mit Schütz ---------- */
// [Schütz-Name, von, nach, Punkte, Ort des Schützes [x, y], Richtung, Tiefe]
const EDG = []; {
  const mk = (k, a, b, pts, c, d, z) => {
    z = z || 0; const P = pts.map(p => V(p[0], p[1], BZ + z * (p[2] === undefined ? 1 : p[2]))), e = { k, a, b, m1: glowMat(), m2: glowMat(), u: -1 };
    let seg = 0; if (c) { for (let i = 0; i < P.length - 1; i++) { const p = P[i], q = P[i + 1], on = d === 'v' ? Math.abs(p.x - q.x) < 0.01 && Math.abs(p.x - c[0]) < 0.02 && (c[1] - p.y) * (c[1] - q.y) < 0 : Math.abs(p.y - q.y) < 0.01 && Math.abs(p.y - c[1]) < 0.02 && (c[0] - p.x) * (c[0] - q.x) < 0; if (on) seg = i; } }
    const dir = P[seg + 1].clone().sub(P[seg]).normalize(), C0 = c ? V(c[0], c[1], P[seg].z) : null, H = 0.34;
    if (c) { hose(BD, [...P.slice(0, seg + 1), C0.clone().addScaledVector(dir, -H)], 0.065, e.m1, 0.25); hose(BD, [C0.clone().addScaledVector(dir, H), ...P.slice(seg + 1)], 0.065, e.m2, 0.25);
      const g = group(BD, C0.toArray()); g.quaternion.setFromUnitVectors(V(1, 0, 0), dir); rbox(g, 1.0, 0.56, 0.12, MATS.plastic, [0, 0, -0.12], null, 0.08, 0.03); for (const s of [-1, 1]) add(g, rev([[0, -0.1], [0.12, -0.1], [0.12, 0.1], [0, 0.1]], MATS.brass, { seg: 20 }), [s * H, 0, 0], [Math.PI / 2, 0, 0]);
      e.arm = group(g, [-H, 0, 0.1]); e.am = glowMat(); rbox(e.arm, H * 2 + 0.16, 0.13, 0.1, e.am, [H, 0, 0], null, 0.04, 0.02); }
    else hose(BD, P, 0.065, e.m1, 0.25);
    e.c = cur(BD, way(P, 0.25), { size: 0.2, gap: 0.62, sp: 1.5 }); e.c.im.renderOrder = 5; EDG.push(e); return e;
  };
  mk('gc1', 'g1', 'ac1', [[-9, 5.0], [-9, 1.7]], [-9, 3.1], 'v'); mk('gc2', 'g2', 'ac2', [[9, 5.0], [9, 1.7]], [9, 3.1], 'v');
  mk('btc1', 'tie', 'ac1', [[0, 3.95], [-6.4, 3.95], [-6.4, 1.7]], [-6.4, 2.75], 'v'); mk('btc2', 'tie', 'ac2', [[0, 3.95], [6.4, 3.95], [6.4, 1.7]], [6.4, 2.75], 'v'); mk('agl', 'ga', 'tie', [[-3.6, 5.6], [-3.6, 3.95]], [-3.6, 4.55], 'v');
  mk('eg', 'eg', 'ess', [[1.0, 5.6], [1.0, 5.0], [-1.7, 5.0], [-1.7, 1.7]], [-1.7, 3.1], 'v', 0.42);
  mk('e1', 'ac1', 'ess', [[-4.6, 1.7], [-2.8, 1.7]], [-3.7, 1.7], 'h'); mk('e2', 'ac2', 'ess', [[5.3, 1.7], [5.3, 2.75], [-0.2, 2.75], [-0.2, 1.7]], [2.6, 2.75], 'h'); mk('shed', 'ess', 'shed', [[0.4, 1.7], [1.6, 1.7]], [1.0, 1.7], 'h');
  mk('tr1', 'ac1', 'dc1', [[-7.3, 1.7], [-7.3, -2.0]]); mk('tr2', 'ac2', 'dc2', [[7.4, 1.7], [7.4, -2.0]]); mk('tre', 'shed', 'dce', [[2.1, 1.7], [2.1, -1.05], [1.2, -1.05], [1.2, -2.0]], [2.1, 0.95], 'v');
  mk('dcb1', 'dc1', 'dcb', [[-5.3, -2.0], [-5.3, -4.3], [-1.2, -4.3]], [-4.2, -4.3], 'h', 0.0); mk('dcb2', 'dc2', 'dcb', [[5.5, -2.0], [5.5, -4.3], [3.4, -4.3]], [5.5, -3.3], 'v'); mk('dce', 'dcb', 'dce', [[0.7, -4.3], [0.7, -2.0]], [0.7, -3.4], 'v'); mk('dsh', 'dce', 'dsh', [[1.6, -2.0], [2.5, -2.0]]);
  mk('inv', 'b1', 'ess', [[-2.45, -6.2], [-2.45, 1.7]], [-2.45, -3.1], 'v', 0.42); mk('b1', 'b1', 'dcb', [[-2.05, -6.3], [-2.05, -5.72], [-0.7, -5.72], [-0.7, -4.3]], [-0.7, -5.05], 'v'); mk('b2c', 'b2', 'dcb', [[2.6, -6.2], [2.6, -4.3]], [2.6, -5.05], 'v'); mk('b2', 'b2', 'dce', [[4.6, -6.3], [4.6, -3.55], [1.35, -3.55], [1.35, -2.0]], [3.3, -3.55], 'h', 0.42);
}
const EK = Object.fromEntries(EDG.map(e => [e.k, e]));
/* ---------- Gleichrichter und Umformer ---------- */
const CONV = {}; for (const [k, n, s, x, y] of [['tr1', 'TR 1', 'AC → DC', -7.3, 0.05], ['tr2', 'TR 2', 'AC → DC', 7.4, 0.05], ['tre', 'ESS TR', 'AC → DC', 2.1, -0.1], ['inv', 'INV', 'DC → AC', -2.45, 0.1]]) {
  const z = k === 'inv' ? 0.42 : 0, g = group(BD, [x, y, BZ + z]), m = mStd('#39465a', { roughness: 0.45, metalness: 0.3 }); rbox(g, 1.15, 0.95, 0.44, m, [0, 0, 0.02], null, 0.1, 0.05); const t = tile(g, 0, 0, 1.05, 0.85, 0.26); CONV[k] = { g, t, n, s }; }
/* ---------- Generatoren: Ständer mit Wicklung, vorne offen, der Läufer dreht ---------- */
const GENS = {}; for (const [k, n, x, y, s] of [['g1', 'GEN 1', -9, 5.55, 1], ['ga', 'APU GEN', -3.6, 5.75, 0.86], ['eg', 'EMER GEN', 1.0, 5.75, 0.72], ['g2', 'GEN 2', 9, 5.55, 1]]) {
  const g = group(BD, [x, y, 0.15]), G = group(g); G.scale.setScalar(0.58 * s); laminate(G, ringShape(0.95, 1.45, 18, 0.3), 0.7, 6, MATS.lam); add(G, rev([[1.46, -0.42], [1.62, -0.42], [1.62, 0.36], [1.46, 0.36]], MATS.cast, { seg: 60 }), null, [Math.PI / 2, 0, 0]); const cm = MATS.copper.clone(); cm.emissive = lin('#ff7a10'); for (let i = 0; i < 18; i++) { const a = (i + 0.5) * 20 * DEG; rod(G, [1.12 * Math.cos(a), 1.12 * Math.sin(a), -0.44], [1.12 * Math.cos(a), 1.12 * Math.sin(a), 0.44], 0.1, cm, 10); }
  const ro = group(G); add(ro, rev([[0, -0.45], [0.42, -0.45], [0.42, 0.45], [0, 0.45]], MATS.shaft, { seg: 30 }), null, [Math.PI / 2, 0, 0]); for (let i = 0; i < 4; i++) { const q = group(ro); q.rotation.z = i * Math.PI / 2; rbox(q, 0.44, 0.52, 0.8, i % 2 ? MATS.south : MATS.north, [0.64, 0, 0], null, 0.08, 0.04); }
  const lab = tile(g, k === 'g1' ? 2.3 : k === 'g2' ? -2.3 : (k === 'ga' ? -2.1 : 2.0), 0.1, 2.3, 0.9, 0.1); GENS[k] = { g, ro, cm, lab, n, r: 1.62 * 0.58 * s, x, y };
}
/* Rotes Kreuz über einer ausgefallenen Quelle */
const cross = (par, r, z) => { const g = group(par, [0, 0, z || 0.5]), m = new T.MeshBasicMaterial({ color: lin('#ff3b47'), toneMapped: false }); for (const a of [45, -45]) { const b = mesh(new T.BoxGeometry(r * 2.2, r * 0.2, 0.06), m, g); b.rotation.z = a * DEG; } g.visible = false; return g; };
for (const k in GENS) GENS[k].x_ = cross(GENS[k].g, GENS[k].r, 0.4); for (const k of ['tr1', 'tr2']) CONV[k].x_ = cross(CONV[k].g, 0.55, 0.35);
/* ---------- Batterien mit Ladebalken ---------- */
const BATS = {}; for (const [k, n, x] of [['b1', 'BAT 1', -3.4], ['b2', 'BAT 2', 3.6]]) {
  const g = group(BD, [x, -6.6, 0.1]); rbox(g, 3.0, 1.05, 0.6, mStd('#2f3945', { roughness: 0.55, metalness: 0.2 }), [0, 0, 0], null, 0.12, 0.05); const bars = []; for (let i = 0; i < 10; i++) { const m = new T.MeshStandardMaterial({ color: lin('#3ddc84'), emissive: lin('#3ddc84'), emissiveIntensity: 0.6, roughness: 0.4 }); rbox(g, 0.13, 0.55, 0.1, m, [-0.05 + i * 0.155, -0.02, 0.3], null, 0.03, 0.02); bars.push(m); }
  const lab = tile(g, -0.85, 0, 1.15, 0.8, 0.31); BATS[k] = { g, bars, lab, n }; }
/* ---------- Verbraucher: Lampe und Name ---------- */
const LT = {}; for (const [id, x, y, w] of [['galF', -9.15, 0.75, 2.4], ['cab', -9.15, -0.05, 2.4], ['blue', -5.45, 0.75, 2.2], ['fuel', -5.45, -0.05, 2.2], ['galA', 9.15, 0.75, 2.2], ['win', 9.15, -0.05, 2.2], ['fo', 5.65, 0.75, 2.0], ['sd', 5.65, -0.05, 2.0], ['pfd', -0.75, 0.82, 2.0], ['pit', -0.75, 0.08, 2.0], ['nd', 3.55, 0.75, 1.75], ['as', -8.6, -2.85, 2.4], ['ap', 8.6, -2.85, 2.4], ['vhf', -1.1, -2.85, 2.0], ['fms', 3.3, -2.75, 1.75]]) LT[id] = { t: tile(BD, x, y, w, 0.62, 0.18), l: R.LOADS.find(l => l.id === id), x, y };
const NM = { galF: ['Forward', 'galley'], cab: ['Cabin', 'lights'], blue: ['Blue hydr.', 'pump'], fuel: ['Fuel', 'pumps'], galA: ['Aft', 'galley'], win: ['Window', 'heat'], fo: ['F/O’s', 'screens'], sd: ['Lower', 'ECAM'], pfd: ['Capt’s PFD', 'upper ECAM'], pit: ['Capt’s', 'pitot heat'], nd: ['Capt’s', 'ND'], as: ['Anti-', 'skid'], ap: ['Autopilot,', 'VHF 2'], vhf: ['VHF 1,', 'flt controls'], fms: ['Trim,', 'radios'] };
/* ---------- Zustand auf die Tafel bringen. c: Zeitpunkt aus R.run, vis: Umschaltlücke ---------- */
let bdT = 0;
function drawBoard(c, dt) {
  bdT += dt; const live = b => c.B[b] && !c.dip[b] ? c.B[b] : null, node = n => n === 'tie' ? c.B.tie : BUS[n] ? live(n) : c[n] ? n : null;
  for (const k in BUS) { setGlow(BUS[k].m, live(k)); BUS[k].t.material.opacity = live(k) ? 1 : 0.92; const col = live(k) ? '#0b1220' : '#dbe3ee'; if (BUS[k].c !== col) { BUS[k].c = col; const q = BUS[k].t; q._t = null; recol(q, col, BUS[k].n); } }
  for (const e of EDG) {
    let on = e.k === 'tr1' ? c.K.tr1 : e.k === 'tr2' ? c.K.tr2 : e.k === 'shed' ? !!c.B.shed : e.k === 'dsh' ? !!c.B.dsh : e.k === 'b2c' ? false : e.k === 'b1' ? c.B.dcb === 'b1' : e.k === 'gc1' ? c.K.gl1 : e.k === 'gc2' ? c.K.gl2 : !!c.K[e.k];
    const a = node(e.a), b = node(e.b), rv = e.k === 'dcb1' && c.K.r1 || e.k === 'dcb2' && c.K.r2 || e.k === 'btc1' && c.K.btc1 && c.B.ac1 === 'g1' || e.k === 'btc2' && c.K.btc2 && c.B.ac2 === 'g2';
    if (e.k === 'btc1') on = c.K.btc1; if (e.k === 'btc2') on = c.K.btc2;
    setGlow(e.m1, e.k === 'inv' ? c.b1 ? 'b1' : null : a, 0.55); setGlow(e.m2, on ? b : e.k === 'eg' || e.k === 'e1' || e.k === 'e2' || e.k === 'gc1' || e.k === 'gc2' || e.k.startsWith('btc') || e.k === 'tre' || e.k === 'dce' || e.k === 'b1' || e.k === 'b2c' || e.k === 'b2' || e.k.startsWith('dcb') || e.k === 'agl' || e.k === 'inv' ? b : null, 0.55);
    if (e.arm) { const to = on ? 0 : 1; if (e.u < 0 || dt > 0.5) e.u = to; else e.u += clamp(to - e.u, -dt * 5, dt * 5); e.arm.rotation.z = e.u * 38 * DEG; setGlow(e.am, on ? rv ? b : a || b : null, 0.7); }
    const f = on && (rv ? b : a) && b; e.c.i = f ? rv ? -0.75 : 0.75 : 0; e.c.on = !!f; const cc = f ? e.b === 'tie' ? a : b : null; if (cc !== e.cc && cc) { e.cc = cc; e.c.mat.color.copy(lin(srcCol(cc))).lerp(new T.Color(1, 1, 1), 0.6); }
  }
  const sub = { g1: c.B.ac1 === 'g1' || c.B.ac2 === 'g1', g2: c.B.ac1 === 'g2' || c.B.ac2 === 'g2', ga: c.K.agl, eg: c.K.eg };
  for (const k in GENS) {
    const G = GENS[k], on = !!c[k], st = on ? sub[k] ? c.kva[k] < 10 ? c.kva[k].toFixed(1) + ' kVA' : Math.round(c.kva[k]) + ' kVA' : 'ready' : k === 'ga' && c.apuT >= 0 ? 'starting ' + Math.round(c.apuT / R.L.apu * 100) + ' %' : k === 'ga' && !bad(k, c) ? 'APU off' : k === 'eg' && !bad(k, c) ? c.rat > 0 ? 'RAT spins up' : 'standby' : 'off'; G.ro.rotation.z -= dt * (on ? 4.5 : k === 'eg' && c.rat > 0.5 && c.kt > 60 || k === 'ga' && c.apuT > 5 ? 2.5 : 0); G.cm.emissiveIntensity = on && sub[k] ? 0.5 : 0;
    G.x_.visible = bad(k, c); G.lab.draw(st + on + bad(k, c), (g, w, h) => { g.clearRect(0, 0, w, h); g.textAlign = k === 'g1' || k === 'eg' ? 'left' : 'right'; const x = k === 'g1' || k === 'eg' ? 10 : w - 10; g.fillStyle = on ? SRC[k][0] : '#aeb9c7'; fit(g, G.n, x, h * 0.44, w - 20, 86, 800); g.fillStyle = '#e6edf6'; fit(g, st, x, h * 0.88, w - 20, 72, 600); });
  }
  for (const k in CONV) { const C_ = CONV[k], on = k === 'inv' ? c.K.inv : k === 'tre' ? c.K.tre : c.K[k], b = k === 'tr1' && !c.tr1 || k === 'tr2' && !c.tr2; if (C_.x_) C_.x_.visible = b; const src = k === 'inv' ? c.B.ess : k === 'tre' ? c.B.dce : k === 'tr1' ? c.B.ac1 : c.B.ac2; C_.t.draw(on + '|' + src, (g, w, h) => { g.clearRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = on ? srcCol(src) : '#aeb9c7'; fit(g, C_.n, w / 2, h * 0.46, w * 0.94, 150, 800); g.fillStyle = '#e6edf6'; fit(g, C_.s, w / 2, h * 0.82, w * 0.94, 100, 600); }); }
  for (const k in BATS) { const B = BATS[k], u = c.minB / R.L.batMin, use = c.onBat; B.bars.forEach((m, i) => { const on = i < Math.ceil(u * 10 - 0.02), q = on + '' + (u < 0.25) + use; if (m.q !== q) { m.q = q; const col = on ? u < 0.25 ? '#ff5a5f' : '#3ddc84' : '#46525f'; m.color.copy(lin(col)); m.emissive.copy(lin(col)); m.emissiveIntensity = on ? use ? 0.9 : 0.35 : 0; } }); B.lab.draw(use + '', (g, w, h) => { g.clearRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = use ? '#3ddc84' : '#e6edf6'; fit(g, B.n, w / 2, h * 0.5, w * 0.95, 160, 800); g.fillStyle = '#c3cddb'; fit(g, use ? 'supplies' : '23 Ah', w / 2, h * 0.85, w * 0.95, 110, 600); }); }
  for (const id in LT) { const q = LT[id], on = c.on[id] && !c.dip[q.l.b], src = on ? c.B[q.l.b] : null, shed = !on && q.l.gal && c.B[q.l.b]; q.t.draw(on + '|' + src + shed, (g, w, h) => { g.clearRect(0, 0, w, h); rr(g, 4, 4, w - 8, h - 8, 20); g.fillStyle = on ? '#22334a' : '#1a2330'; g.fill(); g.lineWidth = 5; g.strokeStyle = on ? srcCol(src) : '#435062'; g.stroke(); const r = h * 0.19; g.beginPath(); g.arc(h * 0.38, h / 2, r, 0, TAU); g.fillStyle = on ? srcCol(src) : '#3a4554'; g.fill(); if (on) { g.lineWidth = 9; g.globalAlpha = 0.35; g.beginPath(); g.arc(h * 0.38, h / 2, r + 9, 0, TAU); g.stroke(); g.globalAlpha = 1; } g.textAlign = 'left'; g.fillStyle = on ? '#fff' : '#8d9aab'; const fs = h * 0.34; fit(g, NM[id][0], h * 0.74, h * 0.45, w - h * 0.82, fs); fit(g, NM[id][1], h * 0.74, h * 0.81, w - h * 0.82, fs, 700); }); }
}
const bad = (k, c) => k === 'eg' ? !c.egOk || c.rat >= 1 && c.old && c.gear > 0.5 : k === 'ga' ? !c.ga && c.apuT < 0 && SIM.notes.some(n => n[1] === 'gax' && n[0] <= c.t) : !c[k];
function recol(q, col, s) { const c = q.material.map.image, g = c.getContext('2d'), W = c.width, H = c.height; g.clearRect(0, 0, W, H); g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; fit(g, s, W / 2, H * 0.55, W * 0.96, H * 0.86, 800); q.material.map.needsUpdate = true; }
BD.traverse(o => { if (o.isMesh) o.castShadow = false; });
