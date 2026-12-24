// Stromtafel: Netz der 747-400 (vier Generatoren, Synchronschiene) und Netz eines Zweistrahlers mit getrennten Schienen.
// Farbe = Quelle, Grün = mehrere Generatoren im Gleichtakt, Grau = spannungslos.
const glowMat = () => new T.MeshStandardMaterial({ color: lin(SRC.dead), emissive: lin(SRC.dead), emissiveIntensity: 0, roughness: 0.5, metalness: 0, envMapIntensity: 0.25, toneMapped: false });
const setGlow = (m, l, k) => { const c = srcCol(l), on = !!(l && l.length), q = c + on + (k || ''); if (m.q === q) return; m.q = q; m.color.copy(lin(c)).multiplyScalar(on ? 0.35 : 1); m.emissive.copy(lin(c)); m.emissiveIntensity = on ? (k || 0.85) : 0; };
const DARK = mStd('#131c2a', { roughness: 0.55, metalness: 0.2 }), RIM = mStd('#7f8b99', { metalness: 0.8, roughness: 0.35 });
function makeBoard(w, h, cy) {
  const g = group(scene), B = { g, W: [], K: {}, B: {}, G: {}, all: [] }; rbox(g, w, h, 0.4, DARK, [0, cy, -0.32], null, 0.5, 0.07).material.envMapIntensity = 0.35; rbox(g, w + 0.3, h + 0.3, 0.26, RIM, [0, cy, -0.5], null, 0.6, 0.07);
  // Leitung von Knoten a nach b; br: Schütz [Name, x, y]
  B.line = (a, b, pts, br, val) => {
    const P = pts.map(p => V(p[0], p[1], 0.08)), e = { a, b, br: br && br[0], m1: glowMat(), m2: glowMat(), val, u: 1 }; if (!br) hose(g, P, 0.055, e.m1, 0.2);
    else { const C = V(br[1], br[2], 0.08); let s = 0; for (let i = 0; i < P.length - 1; i++) { const d = P[i + 1].clone().sub(P[i]), t = C.clone().sub(P[i]).dot(d) / d.lengthSq(); if (t > 0 && t < 1 && P[i].clone().addScaledVector(d, t).distanceTo(C) < 0.02) s = i; } const dir = P[s + 1].clone().sub(P[s]).normalize(), H = 0.26; hose(g, [...P.slice(0, s + 1), C.clone().addScaledVector(dir, -H)], 0.055, e.m1, 0.2); hose(g, [C.clone().addScaledVector(dir, H), ...P.slice(s + 1)], 0.055, e.m2, 0.2);
      const q = group(g, C.toArray()); q.quaternion.setFromUnitVectors(V(1, 0, 0), dir); rbox(q, 0.8, 0.46, 0.1, MATS.plastic, [0, 0, -0.1], null, 0.07, 0.02); for (const x of [-1, 1]) add(q, rev([[0, -0.08], [0.09, -0.08], [0.09, 0.09], [0, 0.09]], MATS.brass, { seg: 18 }), [x * H, 0, 0], [Math.PI / 2, 0, 0]); e.arm = group(q, [-H, 0, 0.12]); e.am = glowMat(); rbox(e.arm, H * 2 + 0.12, 0.1, 0.08, e.am, [H, 0, 0], null, 0.03, 0.015); B.K[br[0]] = e; e.C = C; const v = Math.abs(dir.y) > 0.5; e.tx = text(g, br[0].toUpperCase().replace(/(\D)(\d)/, '$1 $2'), 0.72, 0.2, [C.x + (v ? 0.68 : 0), C.y + (v ? 0 : 0.42), 0.06], null, { col: '#b9c8dc', fs: 1 }); }
    e.c = cur(g, way(P, 0.2), { size: 0.15, gap: 0.5, sp: 1.4, col: '#ffffff' }); B.W.push(e); return e;
  };
  B.bus = (id, n, x0, x1, y) => { const m = glowMat(); rbox(g, x1 - x0, 0.3, 0.24, m, [(x0 + x1) / 2, y, 0.05], null, 0.07, 0.03); text(g, n, Math.min(x1 - x0 - 0.1, n.length * 0.2), 0.24, [(x0 + x1) / 2, y, 0.185], null, { col: '#0b1220', fs: 1 }); B.B[id] = { m }; };
  B.gen = (id, n, x, y, s) => {
    const q = group(g, [x, y, 0.2]); q.scale.setScalar(s || 1); const m = glowMat(), fan = group(q, [0, 0, 0.2]); add(q, rev([[0.4, -0.2], [0.62, -0.2], [0.62, 0.2], [0.4, 0.2]], MATS.cast, { seg: 40 }), null, [Math.PI / 2, 0, 0]); add(q, rev([[0.52, 0.2], [0.64, 0.2], [0.64, 0.25], [0.52, 0.25]], m, { seg: 40 }), null, [Math.PI / 2, 0, 0]); for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; rod(q, [0.46 * Math.cos(a), 0.46 * Math.sin(a), -0.15], [0.46 * Math.cos(a), 0.46 * Math.sin(a), 0.23], 0.05, PHM[Math.floor(k / 1.5) % 3], 8); } const r = rbox(fan, 0.7, 0.24, 0.12, MATS.iron, [0, 0, 0], null, 0.05, 0.03); void r; for (const [x2, mm] of [[0.3, MATS.north], [-0.3, MATS.south]]) rbox(fan, 0.13, 0.3, 0.14, mm, [x2, 0, 0.005], null, 0.04, 0.02);
    text(g, n, 1.1, 0.22, [x, y - 0.84 * (s || 1), 0.05], null, { fs: 1 }); const kw = text(g, '0 kW', 0.85, 0.22, [x - 1.13, y - 0.3, 0.05], null, { col: '#ffd98a', fs: 1 }), bar = group(g, [x - 1.13, y - 0.1, 0.04]); rbox(bar, 0.26, 0.92, 0.06, MATS.plastic, [0, 0.46, 0], null, 0.04, 0.01); const bm = glowMat(), b = mesh(new T.BoxGeometry(0.18, 1, 0.08), bm, bar, [0, 0, 0.03]), X = text(g, '×', 1.0, 1.0, [x, y, 0.62], null, { col: '#ff5a68', fs: 1.35 }); X.visible = false; B.G[id] = { m, fan, kw, b, bm, X, a: B.all.length * 0.8, off: 0 }; B.all.push(id);
  };
  // drei Verbraucherfelder je Schiene: Wichtiges, Komfort, Küche
  B.loads = (id, x, y) => { const t = [['FLIGHT', 0], ['UTILITY', 1], ['GALLEY', 2]].map(([n, k]) => { const m = glowMat(); rbox(g, 0.62, 0.4, 0.14, m, [x + (k - 1) * 0.68, y, 0.05], null, 0.06, 0.02); text(g, n, 0.56, 0.17, [x + (k - 1) * 0.68, y, 0.135], null, { col: '#0b1220', fs: 1 }); return m; }); B.B[id].ld = t; };
  B.draw = (r, dt, o) => {
    const at = r.at; for (const e of B.W) { const on = !e.br || r.K[e.br], a = at[e.a] || [], b = at[e.b] || []; setGlow(e.m1, a); if (e.br) { setGlow(e.m2, b); setGlow(e.am, on ? a : []); e.u = dt ? e.u + clamp((on ? 1 : 0) - e.u, -dt * 5, dt * 5) : on ? 1 : 0; e.arm.rotation.z = (1 - e.u) * 0.75; } const v = on && a.length ? e.val(r) : 0; e.c.i = clamp(v / 42, -1.3, 1.3); e.c.on = Math.abs(v) > 0.4; }
    for (const id in B.B) { const q = B.B[id]; setGlow(q.m, at[id]); if (q.ld) { const l = r.load[id] || 0; q.ld.forEach((m, k) => setGlow(m, l >= [15, 25, 40][k] ? at[id] : [], 0.7)); } }
    for (const id in B.G) { const q = B.G[id], p = r.P[id] || 0, live = (at[id] || []).length > 0 && r.P[id] !== undefined; setGlow(q.m, live ? [id] : []); setGlow(q.bm, live ? [id] : []); const h = clamp(p / 80, 0.004, 1) * 0.86; q.b.scale.y = h; q.b.position.y = 0.03 + h / 2; q.kw.put(o.vf && live ? o.vf[id] || '' : live ? fmt(p) + ' kW' : 'OFF'); q.X.visible = !!(o.x && o.x(id)); const lock = at[id] && at[id].length > 1; if (live && S.play) q.a = lock ? o.a : q.a + dt * (o.rate || 1.4) * (1 + 0.13 * (B.all.indexOf(id) - 1)); q.fan.rotation.z = lock ? o.a : q.a; }
  };
  return B;
}
/* ---------- 747: Generatoren unten, Schienen, Synchronschiene, APU-Generatoren oben ---------- */
const JB = makeBoard(13.2, 9.6, 0.1), JX = [-4.65, -1.75, 1.75, 4.65]; {
  const p = (r, id) => r.P[id] || 0, ld = (r, id) => r.load[id] || 0; JB.bus('sl', 'SYNC BUS LEFT', -6.0, -0.75, 1.75); JB.bus('sr', 'SYNC BUS RIGHT', 0.75, 6.0, 1.75);
  JX.forEach((x, i) => { const n = i + 1; JB.bus('b' + n, 'AC BUS ' + n, x - 1.15, x + 1.15, -0.85); JB.gen('g' + n, 'IDG ' + n, x, -3.55); JB.loads('b' + n, x + 0.02, -0.38); JB.line('g' + n, 'b' + n, [[x, -2.92], [x, -1.0]], ['gcb' + n, x, -1.95], r => p(r, 'g' + n)); JB.line('b' + n, i < 2 ? 'sl' : 'sr', [[x, -0.16], [x, 1.6]], ['btb' + n, x, 0.72], r => p(r, 'g' + n) - ld(r, 'b' + n) || (r.at[i < 2 ? 'sl' : 'sr'].length > 1 ? 9 : 0)); });
  JB.line('sl', 'sr', [[-0.75, 1.75], [0.75, 1.75]], ['ssb', 0, 1.75], r => { const v = p(r, 'g1') + p(r, 'g2') - ld(r, 'b1') - ld(r, 'b2'); return v || (r.at.sl.length > 1 ? 9 : 0); });
  for (const [k, x, b] of [['a1', -3.2, 'sl'], ['a2', 3.2, 'sr']]) { JB.gen(k, 'APU GEN ' + k[1], x, 3.95, 0.8); JB.line(k, b, [[x + 0.55, 3.75], [x + 1.15, 3.6], [x + 1.15, 1.9]], ['apb' + k[1], x + 1.15, 2.7], r => p(r, k)); }
}
/* ---------- Zweistrahler ---------- */
const TB = makeBoard(10.4, 8.0, -0.1); {
  const p = (r, id) => r.P[id] || 0, ld = (r, id) => r.load[id] || 0; TB.bus('t', 'TIE BUS', -4.1, 4.1, 2.6);
  [-3.1, 3.1].forEach((x, i) => { const n = i + 1; TB.bus('b' + n, 'AC BUS ' + n, x - 1.4, x + 1.4, 0.1); TB.gen('g' + n, 'GEN ' + n, x, -2.8); TB.loads('b' + n, x, 0.58); TB.line('g' + n, 'b' + n, [[x, -2.15], [x, -0.05]], ['gcb' + n, x, -1.15], r => p(r, 'g' + n)); TB.line('b' + n, 't', [[x, 0.82], [x, 2.45]], ['btb' + n, x, 1.65], r => p(r, 'g' + n) - ld(r, 'b' + n) || 0); });
  TB.gen('a', 'APU GEN', 0, -2.8); TB.line('a', 't', [[0, -2.15], [0, 2.45]], ['apb', 0, -1.15], r => p(r, 'a'));
}
const flags = s => [...s].map(c => c === '1');
const jumbo = () => R.b747({ gen: flags(S.gen), short: flags(S.bad), iso: flags(S.iso), land: S.land, ssb: S.ssb, apu: flags(S.apu) }), twinNow = () => R.twin({ gen: flags(S.tg), apu: S.ta, x: S.tx || null });
const VF = { g1: '480 Hz', g2: '512 Hz', a: '400 Hz' };
let boardA = 0;
function drawNet(dt) {
  const r = S.net === 'jumbo' ? jumbo() : twinNow(); if (S.play) boardA += dt * 1.4; (S.net === 'jumbo' ? JB : TB).draw(r, dt, { a: boardA, vf: S.net === 'twin' && S.vf ? VF : null, x: id => S.net === 'jumbo' ? id[0] === 'g' && S.gen[id[1] - 1] === '0' && S.apu === '00' : id[0] === 'g' && S.tg[id[1] - 1] === '0' && !S.tx && !(S.tg === '00' && S.ta) }); return r;
}
