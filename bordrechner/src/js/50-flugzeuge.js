// Flugzeuge aus dem Repo: A321neo mit ihren Rechnern (Datenbusse, Flugsteuerung; klein als Muster für Bodenspoiler und Höhenruder)
// und A350-900 mit dem doppelten Datennetz. Beide werden erst gebaut, wenn eine Ansicht sie braucht.
let AC = null, BY = null, NW = null;
const ACG = group(scene); ACG.visible = false;
function needAC() {
  if (AC) return; AC = window.makeA321Kabine(T, renderer, { spin: false }); ACG.add(AC.ROOT); AC.pose({ gear: 1, conf: 0 }); AC.ROOT.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
  for (const k in AC.G) AC.G[k].visible = ['skin', 'surf', 'doorP', 'eng', 'gear'].includes(k); for (const m of AC.skinMats) m.userData.op0 = m.opacity; BY = buildBay();
}
function skin(op) { for (const m of AC.skinMats) { m.transparent = op < 0.999; m.opacity = op; m.depthWrite = op >= 0.999; m.needsUpdate = true; } for (const m of AC.decalMats) m.opacity = op < 0.999 ? op * 0.8 : 1; AC.ROOT.traverse(o => { if (o.isMesh && !o.userData.own) o.castShadow = op >= 0.999 && !(o.material && o.material.transparent); }); }
// Stellung je Szene: klein über der Schaltung, klein neben den Rechnern oder in wahrer Grösse
function placeAC(m) {
  const on = m === 'spoil' || m === 'vote' || m === 'bay'; if (on) needAC(); ACG.visible = on; if (!on) return; const mini = m !== 'bay'; AC.G.elec.visible = !mini; if (AC.byId.elektrik) AC.byId.elektrik.g.visible = false; AC.G.gear.visible = true; BY.g.visible = !mini;
  if (AC.byId.bugfahrwerk) AC.byId.bugfahrwerk.g.visible = true; if (mini) { skin(1); const s = m === 'spoil' ? 0.2 : 0.17; ACG.scale.setScalar(s); if (m === 'spoil') { ACG.position.set(1.4, 2.6, -1.8); ACG.rotation.set(0.16, 0.95, 0); } else { ACG.position.set(7.9, -1.9, -0.6); ACG.rotation.set(0, 0.75, 0); } AC.pose({ spoiler: 0, pitch: 0, gear: 1 }); }
  else { skin(0.13); ACG.scale.setScalar(1); ACG.position.set(0, 0, 0); ACG.rotation.set(0, 0, 0); AC.pose({ spoiler: 0, pitch: 0, gear: 1 }); }
}

/* ---------- Rechner der A321neo ---------- */
const FEED = { 'ADIRU 1': ['DMC 1', 'FMGC 1', 'ELAC 1', 'FAC 1', 'ATC 1'], 'ADIRU 2': ['DMC 2', 'FMGC 2', 'ELAC 2', 'FAC 2', 'ATC 2'], 'RA 1': ['FMGC 1', 'DMC 1', 'FWC 1'], 'MMR 1': ['FMGC 1', 'DMC 1'], 'DMC 1': ['Displays'] };
const TYPC = { ELAC: '#1d6fe0', SEC: '#f08c1a', FAC: '#7c3aed' };
function buildBay() {
  const o = { u: {}, L: {}, F: {} }, g = o.g = group(ACG), grey = mStd('#7d8a9b', { metalness: 0.4, roughness: 0.5, transparent: true }), bay = []; AC.ROOT.traverse(m => { if (m.isMesh && /gear bay/i.test(String(m.userData.sub || ''))) bay.push(m); });
  AC.byId.rechner.g.traverse(m => { if (!m.isMesh) return; const n = String(m.userData.sub || ''); const k = n.split(' · ')[0]; if (!n) return; m.userData.own = 1; m.material = grey.clone(); m.geometry.computeBoundingBox(); const c = m.geometry.boundingBox.getCenter(V(0, 0, 0)); m.updateWorldMatrix(true, false); m.localToWorld(c); ACG.worldToLocal(c); o.u[k] = { m, p: c, n }; if (/^(ELAC|SEC|FAC|ADIRU|DMC|FMGC|RA|MMR|FWC)/.test(k)) pick(m, () => act('pc:' + k)); });
  const p0 = k => o.u[k].p, sd = p => p.z > 0 ? 1 : -1; o.disp = AC.P(3.05, 0.42, 0);
  // Anzeigen im Cockpit: vier Schirme vor den Piloten
  o.scr = []; for (const z of [-0.62, -0.3, 0.3, 0.62]) { const b = rbox(g, 0.03, 0.22, 0.26, mStd('#10203a', { emissive: '#1d9bf0', emissiveIntensity: 0.25 }), [o.disp.x, o.disp.y, z], 0.01); b.userData.own = 1; o.scr.push(b); }
  // Bus: vom Sender in den Gang, dem Gang entlang, zu jedem Empfänger ein Abzweig
  let lane = 0; for (const s in FEED) o.L[s] = FEED[s].map(e => { const a = p0(s), za = sd(a) * 0.3, y = 1.72 + 0.02 * (lane % 5); lane++; if (e === 'Displays') return wire(g, [a, [a.x, a.y, za], [a.x, 3.35, za], [o.disp.x - 0.35, 3.35, za], [o.disp.x - 0.35, o.disp.y, -0.62], [o.disp.x, o.disp.y, -0.62]], 0.016, { rad: 0.06, dash: 0.16, v: 0.7, seg: 40 }); const b = p0(e), zb = sd(b) * 0.3; return wire(g, [a, [a.x, a.y, za], [a.x, y, za], [b.x, y, zb], [b.x, b.y, zb], b], 0.014, { rad: 0.06, dash: 0.16, v: 0.7, seg: 40 }); });
  // Flugsteuerung: von ELAC, SEC und FAC zu den Rudern
  const W = AC.W, H = AC.H, back = (k, dy) => { const a = p0(k), z = sd(a); return [a, [a.x, a.y, z * 0.25], [a.x - 0.5, 1.9 + dy, z * (0.45 + dy * 0.5)], [9, 1.9 + dy, z * (0.45 + dy * 0.5)], [8.4, 1.9 + dy, z * (0.45 + dy * 0.5)], [2, 2.2 + dy, z * 1.0]]; }, tail = (k, dy) => back(k, dy).concat([[-13, 2.9 + dy, sd(p0(k)) * 0.9], [-17, 4.2 + dy, sd(p0(k)) * 0.35]]);
  const add = (k, id, q) => { (o.F[id] = o.F[id] || {})[k] = q.flatMap(pts => [wire(g, pts.slice(0, 4), 0.016, { rad: 0.2, dash: 0.3, v: 1.3, seg: 8 }), wire(g, pts.slice(3), 0.06, { rad: 0.5, dash: 1.1, v: 5, seg: 4 })]); };
  const ail = (k, dy) => [1, -1].map(s => back(k, dy).concat([[W[s].pt(6, 0.55, 1).x, W[s].pt(6, 0.55, 1).y + 0.05, s * 6], W[s].pt(14.6, 0.78, 1)])), ele = (k, dy) => [1, -1].map(s => tail(k, dy).concat([H[s].pt(1.6, 0.6, 1), H[s].pt(4.2, 0.8, 1)])), spo = (k, dy, c) => [1, -1].map(s => back(k, dy).concat([[W[s].pt(4, 0.5, 1).x, W[s].pt(4, 0.5, 1).y + 0.1, s * 4], W[s].pt(c, 0.7, 1)]));
  add('ELAC 1', 'ail', ail('ELAC 1', 0)); add('ELAC 2', 'ail', ail('ELAC 2', 0.12)); add('ELAC 2', 'elev', ele('ELAC 2', 0)); add('ELAC 1', 'elev', ele('ELAC 1', 0.15)); add('SEC 2', 'elev', ele('SEC 2', 0.3)); add('SEC 1', 'elev', ele('SEC 1', 0.42)); add('SEC 1', 'spoil', spo('SEC 1', 0.24, 9.5)); add('SEC 2', 'spoil', spo('SEC 2', 0.32, 12)); add('SEC 3', 'spoil', spo('SEC 3', 0.4, 6.8));
  for (const f of ['FAC 1', 'FAC 2']) add(f, 'rud', [tail(f, f === 'FAC 1' ? 0.5 : 0.6).concat([[-18.6, 6.6, 0], [-20.4, 8.4, 0]])]);
  const hi = (k, c, e) => { const m = o.u[k].m.material, id = c + e; if (m.userData.id === id) return; m.userData.id = id; m.opacity = e ? 1 : 0.22; m.depthWrite = !!e; m.color.copy(lin(c)); m.emissive.copy(lin(c)); m.emissiveIntensity = e; }; o.t = 0;
  o.step = dt => {
    o.t += dt; const fc = S.view === 'fc' || S.view === 'fcb', far = S.view === 'fc'; bay.forEach(m => { m.visible = far; }); if (AC.byId.bugfahrwerk) AC.byId.bugfahrwerk.g.visible = far; const st = o.fc = R.fctl(S.dead), rec = FEED[S.src] || [];
    for (const k in o.u) { const ty = k.split(' ')[0], dead = S.dead.includes(k); if (fc) hi(k, dead ? K.red : TYPC[ty] || '#8794a6', TYPC[ty] ? 0.55 : 0); else hi(k, k === S.src ? K.on : rec.includes(k) ? K.blue : '#8794a6', k === S.src || rec.includes(k) ? 0.6 : 0); }
    for (const s in o.L) o.L[s].forEach(w => { const v = !fc && s === S.src; w.m.visible = v; w.set(v, K.on); }); o.scr.forEach((b, i) => { b.material.emissiveIntensity = !fc && S.src === 'DMC 1' && i === 0 ? 1.3 : 0.25; });
    for (const id in o.F) for (const k in o.F[id]) { const on = fc && (id === 'spoil' ? st.spoil.includes(k) : st[id] === k); o.F[id][k].forEach(w => { w.m.visible = on; w.set(on, TYPC[k.split(' ')[0]]); }); }
    if (fc) { const a = Math.sin(o.t * 1.3); AC.pose({ pitch: st.elev ? a * 0.7 : 0, roll: st.ail || st.spoil.length ? Math.sin(o.t * 0.9) * 0.8 : 0 }); }
  };
  return o;
}

/* ---------- A350-900: zwei Netze mit Schaltern (AFDX) ---------- */
function needNet() {
  if (NW) return; const g = LG.net, A = window.makeA359(T, renderer, { spin: false, low: true }); A.ROOT.position.set(33, 0, 0); g.add(A.ROOT); if (A.poseGear) A.poseGear(1); const done = new Set();
  A.ROOT.traverse(o => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = false; for (const m of [].concat(o.material)) { if (done.has(m)) continue; done.add(m); m.opacity = (m.transparent ? m.opacity : 1) * 0.12; m.transparent = true; m.depthWrite = false; } });
  const o = NW = { sw: { A: [], B: [] }, nodes: {}, msgs: [], link: [], t: 0, st: {} }, XS = [25, 10, -6, -20], C = { A: '#1d6fe0', B: '#f08c1a' }, ZN = { A: -1.5, B: 1.5 }; o.C = C; o.XS = XS;
  for (const n of ['A', 'B']) { XS.forEach((x, i) => { const G = group(g, [x, 0.3, ZN[n]]); const b = rbox(G, 1.9, 1.0, 1.0, mStd(C[n], { roughness: 0.35, metalness: 0.2, emissive: C[n], emissiveIntensity: 0.25 }), [0, 0, 0], 0.12); for (let k = 0; k < 5; k++) mesh(new T.BoxGeometry(0.2, 0.16, 0.03), M.black, G, [-0.6 + k * 0.3, -0.15, 0.51]); text(G, n + (i + 1), 0.9, 0.5, [0, 0.2, 0.53], { c: '#fff', s: 0.85, px: 90 }); if (n === 'A' && i === 1) pick(G, () => act('net:sw')); o.sw[n].push({ b, G }); }); for (let i = 0; i < 3; i++) { const w = wire(g, [[XS[i], 0.3, ZN[n]], [XS[i + 1], 0.3, ZN[n]]], 0.12, { dash: 3, v: 8, seg: 1 }); w.net = n; w.i = i; o.link.push(w); } }
  // Teilnehmer: Anzeigen, Rechner, Datensammler an Flügel, Fahrwerk und Heck
  const N = [['Displays', 30, 1.0, 0, 0], ['Computers', 24.2, -1.3, 0, 0], ['Left wing', 2, -0.6, -8, 1], ['Right wing', 2, -0.6, 8, 1], ['Landing gear', -4.5, -1.7, 0, 2], ['Tail', -25, 1.6, 0, 3]]; o.N = N;
  for (const [k, x, y, z, s] of N) { const G = group(g, [x, y, z]); const b = rbox(G, 1.3, 0.9, 1.1, mStd('#e9eef5', { roughness: 0.4, emissive: '#8fd0ff', emissiveIntensity: 0.12 }), [0, 0, 0], 0.12); o.nodes[k] = { p: V(x, y, z), s, b }; for (const n of ['A', 'B']) { const w = wire(g, [[x, y, z], [XS[s] , y, z], [XS[s], 0.3, ZN[n]]], 0.07, { dash: 2, v: 8, seg: 1.5, rad: 0.8 }); w.net = n; w.i = s; w.stub = 1; o.link.push(w); } }
  const route = (a, b, n) => { const p = o.nodes[a], q = o.nodes[b], P = [p.p.toArray(), [XS[p.s], p.p.y, p.p.z], [XS[p.s], 0.3, ZN[n]]], d = q.s < p.s ? -1 : 1, hop = [p.s]; for (let i = p.s; i !== q.s; i += d) { hop.push(i + d); P.push([XS[i + d], 0.3, ZN[n]]); } P.push([XS[q.s], q.p.y, q.p.z], q.p.toArray()); const w = new Way(P.filter((x, i) => !i || Math.hypot(x[0] - P[i - 1][0], x[1] - P[i - 1][1], x[2] - P[i - 1][2]) > 0.05), 0.6); return { w, hop }; };
  // Strecke bis zu einem Schalter: dort endet das Paket, wenn er ausgefallen ist
  const cutAt = (r, i, n) => { const c = V(XS[i], 0.3, ZN[n]); let best = 1, d = 1e9; for (let k = 0; k <= 200; k++) { const e = r.w.getPoint(k / 200).distanceTo(c); if (e < d - 0.01) { d = e; best = k / 200; } } return best; };
  for (const [a, b, t0] of [['Tail', 'Displays', 0], ['Left wing', 'Computers', 1.1], ['Landing gear', 'Displays', 2.2], ['Computers', 'Right wing', 3.1]]) for (const n of ['A', 'B']) { const r = route(a, b, n), m = group(g); rbox(m, 0.95, 0.6, 0.6, mStd('#ffe07a', { emissive: '#ffb000', emissiveIntensity: 0.8, roughness: 0.3 }), [0, 0, 0], 0.1); const halo = new T.Sprite(new T.SpriteMaterial({ map: haloT.t, color: lin('#ffc23a'), transparent: true, depthWrite: false, opacity: 0.7 })); halo.scale.setScalar(3); m.add(halo); o.msgs.push(Object.assign({ a, b, n, m, t0, cuts: r.hop.map(i => [i, cutAt(r, i, n)]) }, r)); }
  const PER = 4.4;
  o.step = dt => {
    o.t += dt; const down = (n, i) => n === 'A' ? S.cutA || (S.swA && i === 1) : S.cutB; for (const n of ['A', 'B']) o.sw[n].forEach((s, i) => { const d = down(n, i), k = d ? K.red : C[n]; if (s.k !== k) { s.k = k; s.b.material.color.copy(lin(d ? '#6b2a33' : k)); s.b.material.emissive.copy(lin(k)); s.b.material.emissiveIntensity = d ? 0.35 : 0.25; } });
    for (const w of o.link) { const d = down(w.net, w.i) || (!w.stub && down(w.net, w.i + 1)); w.set(!d, C[w.net]); } let got = 0, tot = 0; const rec = {};
    for (const q of o.msgs) { const cut = q.cuts.find(c => down(q.n, c[0])), end = cut ? cut[1] : 1, v = 26 / q.w.len * (q.n === 'A' ? 1 : 0.86), x = (((o.t - q.t0) % PER) + PER) % PER * v, u = Math.min(x, end), vis = x < end + (cut ? 0.12 : 0.02); q.m.visible = vis; q.w.getPoint(u, q.m.position); q.m.scale.setScalar(cut && x > end ? Math.max(0.01, 1 - (x - end) / 0.12) : 1); const id = q.a + q.b; rec[id] = rec[id] || []; if (!cut) rec[id].push(q.n); }
    for (const k in rec) { tot++; if (rec[k].length) got++; } o.st = { got, tot, rec };
  };
}
