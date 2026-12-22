// Vorderer Frachtraum der 777-9: Boden mit Rollen, Verkleidung, Sperren, Reihen, Säulen der Streckenlast unter dem Rumpf, Hubwagen, Ablauf.
const HOLD = group(scene), HL = CL.LIM.len, RY = 0.075, DX = hx(CL.DOORX);
{
  const xa = hx(HL), xb = hx(0), xm = (xa + xb) / 2, deck = mStd('#69737f', { roughness: 0.6, metalness: 0.5 }), liner = mStd('#e6e8e6', { roughness: 0.75, side: T.DoubleSide }), rib = mStd('#7fa06a', { roughness: 0.6, metalness: 0.2 }), belt = mStd('#c9ced4', { roughness: 0.6 });
  mesh(new T.BoxGeometry(HL, 0.04, 3.62), deck, HOLD, [xm, CFY - 0.02, 0]).receiveShadow = true;
  const J = [], R2 = 3.02, zc = y => Math.sqrt(Math.max(0.01, R2 * R2 - y * y)); for (let x = xa + 0.1; x <= xb; x += 0.533) { const q = new T.BoxGeometry(0.05, 0.2, 2.9); q.translate(x, CFY - 0.14, 0); J.push(q); const c = new T.BoxGeometry(0.06, 0.24, 5.9); c.translate(x, CABY - 0.17, 0); J.push(c); } mesh(merge(J), rib, HOLD).castShadow = true;
  // Rollenbahnen
  const rg = new T.CylinderGeometry(0.03, 0.03, 0.16, 10); rg.rotateX(Math.PI / 2); const N = Math.floor(HL / 0.25), tr = [-1.4, -0.5, 0.5, 1.4], im = new T.InstancedMesh(rg, PM.steel, N * 4), m4 = new T.Matrix4(); let k = 0; for (const z of tr) { mesh(new T.BoxGeometry(HL, 0.045, 0.24), PM.dark, HOLD, [xm, CFY + 0.022, z]); for (let i = 0; i < N; i++) im.setMatrixAt(k++, m4.makeTranslation(xa + (i + 0.5) * 0.25, CFY + 0.044, z)); } HOLD.add(im);
  // Verkleidung rechts mit Türöffnung, Decke, Wände vorn und hinten
  const y0 = CF0 + 0.02, y1 = FL0Y - 0.33, side = (a, b, lo, hi, s = 1, to = HOLD) => { const n = 9, P = [], I = []; for (let i = 0; i <= n; i++) { const y = lerp(lo, hi, i / n); for (const x of [a, b]) P.push(x, y + LIFT, s * (zc(y) - 0.12)); } for (let i = 0; i < n; i++) { const u = i * 2; I.push(u, u + 1, u + 3, u, u + 3, u + 2); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); mesh(g, liner, to).receiveShadow = true; };
  side(xa, DX - 1.37, y0, y1); side(DX + 1.37, xb, y0, y1); side(xa, xb, y0, y1, -1, HOLD.userData.port = group(HOLD)); mesh(new T.BoxGeometry(HL, 0.02, 5.7), liner, HOLD, [xm, LIFT + y1 + 0.02, 0]);
  const cs = new T.Shape(); cs.moveTo(-zc(y0) + 0.12, y0); for (let i = 0; i <= 8; i++) { const y = lerp(y0, y1, i / 8); cs.lineTo(zc(y) - 0.12, y); } for (let i = 8; i >= 0; i--) { const y = lerp(y0, y1, i / 8); cs.lineTo(-zc(y) + 0.12, y); }
  for (const x of [xa, xb]) mesh(new T.ShapeGeometry(cs), liner, HOLD, [x, LIFT, 0], [0, Math.PI / 2, 0]);
  const LED = new T.MeshBasicMaterial({ color: new T.Color(1.6, 1.55, 1.4) }); for (let x = xa + 1.5; x < xb; x += 3) mesh(new T.BoxGeometry(0.9, 0.03, 0.14), LED, HOLD, [x, LIFT + y1 - 0.01, 0]); void belt;
  // Schnittkante als helles Band
  const ed = new T.MeshBasicMaterial({ color: lin(C.blue) }), HB = group(HOLD); HOLD.userData.edge = HB; for (const x of [xa - 0.12, xb + 0.12]) { const G = []; for (let i = 0; i < 16; i++) { const a = lerp(FL0Y - 0.12, -3.08, i / 16), b = lerp(FL0Y - 0.12, -3.08, (i + 1) / 16), z = y => -Math.sqrt(Math.max(0, 3.1 * 3.1 - y * y)); G.push(beam(V(x, a + LIFT, z(a)), V(x, b + LIFT, z(b)), 0.05)); } mesh(merge(G), ed, HB); } mesh(new T.BoxGeometry(HL + 0.24, 0.05, 0.05), ed, HB, [xm, CABY - 0.12, -Math.sqrt(3.1 * 3.1 - 0.68 * 0.68)]);
}
/* ---------- Reihen ---------- */
const ROWG = group(HOLD), BARG = group(HOLD); let ROWS = [], HC = CL.hold(S.rows), ORD = [];
const lockM = { on: mStd('#16a34a', { roughness: 0.4, emissive: '#0c6b30', emissiveIntensity: 0.5 }), off: mStd('#e0364b', { roughness: 0.4, emissive: '#a01020', emissiveIntensity: 0.7 }) };
const barTop = 1.45, BZ = -4.1, barM = { g: C.green, a: C.amber, r: C.red };
const free = g => g.traverse(o => { if (o.userData.own) { o.geometry.dispose(); if (o.material.map) o.material.map.dispose(); o.material.dispose(); } });
function buildRows() {
  HC = CL.hold(S.rows); ORD = CL.order(S.rows); free(BARG); ROWG.clear(); BARG.clear(); ROWS = [];
  HC.L.forEach((q, i) => {
    if (q.gap) { ROWS.push(null); return; }
    const g = group(ROWG), u = CL.ULD[q.k], x = hx(q.xc), bad = !(q.okM && q.okR && q.okA);
    if (q.k === 'ake') for (const sd of [-1, 1]) { const c = makeCont('ake', sd); c.position.z = sd * 0.79; g.add(c); } else g.add(makeUld(q.k, 1));
    const wo = q.k === 'ake' ? 4.03 : u.wo, hi = bad || S.sel === i; if (hi) { const m = mesh(new T.BoxGeometry(u.l, 1.68, wo + 0.04), new T.MeshBasicMaterial({ color: lin(bad ? C.red : C.blue), transparent: true, opacity: 0.3, depthWrite: false }), g, [0, 0.84, 0]); m.renderOrder = 6; }
    const L = group(ROWG); for (const z of [-0.95, 0.95]) for (const e of [-1, 1]) { mesh(new T.BoxGeometry(0.07, 0.13, 0.2), lockM.on, L, [x + e * (u.l / 2 - 0.02), CFY + 0.09, z]); }
    const R = { g, L, x, q, u }; ROWS.push(R);
    const h = q.run / CL.LIM.run * barTop, col = q.run > CL.LIM.run ? C.red : q.run > CL.LIM.run * 0.9 ? C.amber : C.green, b = mesh(new T.BoxGeometry(u.l - 0.08, h, 0.5), new T.MeshStandardMaterial({ color: lin(col), roughness: 0.5 }), BARG, [x, h / 2, BZ]); b.castShadow = true; b.userData.own = 1;
    const tx = canvasTex(256, 128, (c, w, hh) => { c.fillStyle = 'rgba(8,16,32,.88)'; c.fillRect(0, 0, w, hh); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 74px ' + FONT; c.fillText(fmt(q.run), w / 2, 48); c.font = '600 32px ' + FONT; c.fillStyle = '#b9c8dc'; c.fillText('kg/m', w / 2, 102); }), s = mesh(new T.PlaneGeometry(1.1, 0.55), new T.MeshBasicMaterial({ map: tx.t }), BARG, [x, Math.max(0.32, Math.min(h - 0.32, 0.9)), BZ - 0.262], [0, Math.PI, 0]); s.userData.own = 1; R.bar = [b, s];
  });
  const rl = mesh(new T.BoxGeometry(HL, 0.045, 0.6), new T.MeshBasicMaterial({ color: lin(C.red) }), BARG, [(hx(0) + hx(HL)) / 2, barTop, BZ]); rl.userData.own = 1;
  shadowT = 0;
}
/* ---------- Hubwagen und Palettenwagen rechts vor dem Tor ---------- */
const LOADER = group(scene, [DX, 0, 0]), LIFTP = group(LOADER);
{
  const dk = PM.dark; bx(2.7, 0.55, 8.4, GM.yellow, 0, 0.62, 8.2, LOADER); for (const x of [-1.15, 1.15]) for (const z of [4.9, 7.0, 11.2]) cy(0.42, 0.32, GM.rubber, x, 0.42, z, LOADER, 'x');
  bx(3.1, 0.18, 1.7, GM.yellow, 0, CFY - 0.1, 4.05, LOADER); for (const x of [-1.35, 1.35]) { bx(0.12, CFY - 0.8, 0.12, PM.steel, x, (CFY + 0.6) / 2, 4.2, LOADER); bx(0.05, 1.0, 1.5, GM.yellow, x * 1.12, CFY + 0.45, 4.1, LOADER); }
  bx(0.9, 1.1, 0.9, GM.glassV, 2.0, CFY + 0.65, 4.5, LOADER); bx(1.0, 0.1, 1.0, GM.yellow, 2.0, CFY + 0.05, 4.5, LOADER);
  bx(3.0, 0.16, 4.2, GM.yellow, 0, 0, 0, LIFTP); for (let i = 0; i < 12; i++) cy(0.05, 2.7, PM.steel, 0, 0.09, -1.9 + i * 0.345, LIFTP, 'x'); for (const x of [-1.47, 1.47]) bx(0.06, 0.2, 4.2, dk, x, 0.15, 0, LIFTP); LIFTP.position.z = 7.1;
}
const SC = [-1, 1].flatMap(s => [0, 1].map(k => { const m = bx(0.1, 0.12, 1, PM.steel, s * 1.1, 0, 7.1, LOADER); m.userData.k = k; return m; }));
function liftTo(u) { const y = lerp(1.05, CFY - 0.03, u); LIFTP.position.y = y; const h = y - 0.9, L = 3.5, a = Math.atan2(h, L); SC.forEach(m => { m.position.y = 0.88 + h / 2; m.rotation.x = m.userData.k ? a : -a; m.scale.z = Math.hypot(L, h); }); return y; }
const TROLLEY = group(scene); // wartende Wagen
for (let i = 0; i < 3; i++) { const g = group(TROLLEY, [DX + 5.5 + i * 4.4, 0, 14.4]); bx(2.7, 0.16, 3.4, GM.grey, 0, 0.45, 0, g); wheels(g, [-1, 1], [-1.3, 1.3], 0.2); const q = makeUld(['pmc', 'alf', 'pag'][i], 1); q.position.y = 0.55; g.add(q); }
/* ---------- Ablauf: Beladen (4 s je Reihe) oder Startlauf ---------- */
const PER = 4, RUNT = 9;
const holdT = () => S.sim === 'run' ? RUNT : ORD.length * PER;
const runPhase = t => smooth(t, 0.8, 2.4) * (1 - smooth(t, 6.6, 8.2));
function slideAt(d, t) { return d ? Math.min(d, 0.42 * Math.pow(Math.max(0, t - 1.6), 2)) : 0; }
let loaded = 0, slid = 0;
function runHold(t) {
  const run = S.sim === 'run', full = run || t >= holdT() - 1e-3, sl = CL.slide(S.rows), k0 = full ? ORD.length : Math.floor(t / PER), u = full ? 1 : t / PER - k0; loaded = 0; slid = 0;
  let ly = 0; if (!full) ly = smooth(u, 0.02, 0.3) * (1 - smooth(u, 0.72, 0.96)); liftTo(ly);
  ORD.forEach((i, n) => {
    const r = ROWS[i]; if (!r) return; const on = n < k0 || full, act = n === k0 && !full; r.g.visible = on || act; r.bar.forEach(m => { m.visible = on; }); r.L.visible = on || act && u > 0.93; if (!r.g.visible) return;
    let x = r.x, y = CFY + RY, z = 0; if (act) { const b = smooth(u, 0.3, 0.62), c = smooth(u, 0.62, 0.92); z = lerp(7.1, 0, b); x = lerp(DX, r.x, c); if (b <= 0) y = LIFTP.position.y + 0.14; }
    const open = run && !S.lock && sl.d[i] > 0; let dx = 0; if (open) { dx = slideAt(sl.d[i], t); slid = Math.max(slid, dx); }
    r.g.position.set(x - dx, y, z); r.bar.forEach(m => { m.position.x = r.x - dx; }); r.L.children.forEach(m => { m.material = open ? lockM.off : lockM.on; m.position.y = CFY + (open ? 0.03 : 0.09); }); if (on) loaded += r.q.m;
  });
}
const nowRow = () => { if (S.sim === 'run' || S.t >= holdT() - 1e-3) return null; const r = ROWS[ORD[Math.floor(S.t / PER)]]; return r || null; };
