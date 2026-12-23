// A321neo (../../a321neo): durchsichtig bei Nacht mit Generatorkabeln, Verteilung, Küchen, Licht, Batterien und Stauturbine. Dazu das Cockpit
// mit seinen sechs Bildschirmen und der Überkopftafel. AF(x, y, z): Meter der Quelle (x ab Nase nach hinten, y ab Rumpfmitte, z nach links).
let E; try { E = window.makeA321Kabine(T, renderer); } catch (e) { console.error('A321', e); fail('The aircraft could not be built.'); throw e; }
const ACW = group(scene), ACI = group(ACW); ACI.rotation.y = Math.PI; ACI.add(E.ROOT);
const AF = (x, y, z) => V(21 - x, 3.82 + y, -z), WF = (x, y, z) => V(x - 21, 3.82 + y, z), AK = E.ck, SHOWN = { skin: 1, surf: 1, eng: 1, gear: 1, apu: 1, interior: 1 };
for (const k in E.G) E.G[k].visible = !!SHOWN[k];
E.ROOT.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; if (o.isMesh) o.castShadow = o.receiveShadow = false; }); for (const o of E.pickables || []) if (o.userData.pid === 'o2pax') o.visible = false;
if (E.byId.sensoren) E.byId.sensoren.g.visible = false;                         // Antennen schweben sonst neben der durchsichtigen Haut
const CKBULK = (E.pickables || []).filter(o => o.userData.pid === 'bulk' || o.userData.pid === 'pilotseat'), INNER = []; E.G.interior.traverse(o => { if (o.isMesh) INNER.push([o, /Galleys|Ceiling panels|Lavatories|floor/i.test(o.userData.sub || '')]); });
// Fenster sind mit alphaTest ausgeschnitten: die Schwelle muss mit der Deckkraft sinken, sonst verschwindet der Rumpf ganz
function skin(op) { for (const m of E.skinMats) { m.transparent = op < 0.999; m.opacity = op; m.depthWrite = op >= 0.999; if (m._at === undefined) m._at = m.alphaTest; m.alphaTest = m._at * (op < 0.999 ? op : 1); m.needsUpdate = true; } for (const m of E.decalMats) { m.transparent = true; m.opacity = op < 0.999 ? op * 1.4 : 1; m.needsUpdate = true; } }
/* Küchen und Deckenlicht: eigene Werkstoffe, damit sie aus- und angehen */
const own = n => { const L = E.sub(n).map(o => { o.material = o.material.clone(); o.material.emissive = o.material.emissive || new T.Color(0); return o; }); return L; }, GALM = own('Galleys'), CEIL = own('Ceiling panels');
const NW = { on: {} }; {
  const g = NW.g = group(ACI), Te = E.tubes.filter(t => t.id === 'elektrik').map(t => t.pts.map(p => p.clone())), cv = P => new T.CatmullRomCurve3(P, false, 'centripetal');
  const wireC = (P, r, n, sz) => { const c = cv(P), m = glowMat(), t = new T.Mesh(new T.TubeGeometry(c, 150, r || 0.06, 10, false), m), f = flow(g, c, { n: Math.round(c.getLength() * (n || 1.6)), size: sz || 0.2, rad: 0.01, v: 7, col: '#ffffff' }); t.renderOrder = 4; g.add(t); return { c, m, f, set(src) { setGlow(m, src, 0.95); f.on = !!src; f.v = src ? 1 : 0; } }; };
  Te[2][0] = AF(40.6, 1.0, -0.1); NW.w1 = wireC(Te[0]); NW.w2 = wireC(Te[1]); NW.wa = wireC(Te[2]);
  // Notgenerator beim blauen Hydraulikkreis: Leitung von der Stauturbine, Kabel nach vorn
  const EGP = [22.2, -1.45, 0.75]; NW.eg = rbox(g, 0.62, 0.42, 0.42, glowMat(), AF(...EGP).toArray(), null, 0.1); NW.hyd = (P => { const c = cv(P), m = mStd('#2f86f0', { emissive: '#2f86f0', emissiveIntensity: 0, roughness: 0.4 }); g.add(new T.Mesh(new T.TubeGeometry(c, 60, 0.05, 10, false), m)); return { m, f: flow(g, c, { n: 12, size: 0.13, v: 3, col: '#bfe0ff' }) }; })([AF(24.35, -1.55, 1.25), AF(23.7, -1.35, 1.15), AF(23.0, -1.3, 0.9), AF(...EGP)]);
  NW.we = wireC([AF(...EGP), AF(20.5, -1.2, 0.5), AF(14, -1.0, 0.5), AF(9, -0.95, 0.4), AF(6.9, -1.1, 0.15)]);
  // Verteilung im Elektronikraum: links, Notnetz, rechts; davor die Batterien
  NW.box = [['ac1', 0.62], ['ess', 0], ['ac2', -0.62]].map(([k, z]) => { const m = glowMat(); rbox(g, 1.5, 0.75, 0.46, m, AF(6.6, -1.2, z).toArray(), null, 0.07); return [k, m]; }); NW.bat = [0.36, -0.36].map((z, i) => { const m = glowMat(); rbox(g, 0.46, 0.4, 0.5, m, AF(5.2, -1.55, z).toArray(), null, 0.05); return [i ? 'b2' : 'b1', m]; }); NW.wb = wireC([AF(5.2, -1.4, 0), AF(5.7, -1.2, 0), AF(6.0, -1.2, 0)], 0.05, 6, 0.1); NW.wc = wireC([AF(6.0, -1.0, 0), AF(4.6, -0.75, 0.2), AF(3.2, -0.5, 0.1), AF(2.3, 0.1, 0)], 0.05, 3, 0.12);
  // Kabel zu den Verbrauchern
  NW.lgf = wireC([AF(6.4, -0.95, -0.7), AF(5.4, -0.7, -1.2), AF(4.5, 0.1, -1.0)], 0.04, 3, 0.12); NW.lga = wireC([AF(7.2, -0.95, -0.6), AF(12, -0.7, -1.25), AF(28, -0.7, -1.25), AF(36, -0.4, -0.9), AF(37.4, 0.2, -0.5)], 0.045, 1.2, 0.15); NW.lcab = wireC([AF(7.2, -0.9, 0.6), AF(9, -0.3, 1.75), AF(9.6, 1.2, 1.45), AF(11, 1.8, 0.5)], 0.035, 2, 0.12); NW.lfu = [1, -1].map(s => wireC([AF(7.3, -0.95, s * 0.7), AF(12, -0.95, s * 0.9), AF(17.5, -0.9, s * 1.6), AF(18.6, -0.75, s * 3.2)], 0.035, 1.4, 0.12)); NW.lhy = wireC([AF(7.3, -1.2, 0.5), AF(15, -1.5, 0.3), AF(23.6, -1.4, 0.85)], 0.035, 1.2, 0.12);
  NW.pump = [[23.9, -1.4, 0.95, 'blue'], [18.6, -0.75, 3.3, 'fuel'], [18.6, -0.75, -3.3, 'fuel']].map(([x, y, z, id]) => { const m = glowMat(); mesh(new T.CylinderGeometry(0.2, 0.2, 0.42, 24), m, g, AF(x, y, z).toArray(), [0, 0, Math.PI / 2]); return [id, m]; });
  // Notbeleuchtung: Ausgangsschilder und Leuchtstreifen am Boden (eigene kleine Batterien)
  NW.em = mStd('#2bd96b', { emissive: '#2bd96b', emissiveIntensity: 0, roughness: 0.5 }); for (const x of [5.25, 13.2, 25.3, 36.1]) for (const s of [1, -1]) rbox(g, 0.34, 0.12, 0.04, NW.em, AF(x, 1.35, s * 1.55).toArray(), null, 0.02, 0.01); const n = 70, im = new T.InstancedMesh(new T.BoxGeometry(0.22, 0.02, 0.05), NW.em, n), O = new T.Object3D(); for (let i = 0; i < n; i++) { O.position.copy(AF(5 + i * 0.44, -0.5, 0.28)); O.updateMatrix(); im.setMatrixAt(i, O.matrix); } g.add(im);
  // Aussenlichter
  const sp = (x, y, z, c, k) => { const s = new T.Sprite(new T.SpriteMaterial({ map: HALO, color: new T.Color(c), transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); s.position.copy(AF(x, y, z)); s.scale.setScalar(k); g.add(s); return s; }; NW.nav = [sp(24.6, 0.9, 17.7, '#ff3b30', 2.2), sp(24.6, 0.9, -17.7, '#35ff7a', 2.2), sp(43.9, 1.3, 0, '#ffffff', 1.6)]; NW.bcn = [sp(19.5, 2.35, 0, '#ff2a20', 3), sp(19.5, -2.5, 0, '#ff2a20', 3)];
  // Licht der Kabine
  NW.cl = new T.PointLight(0xffe2b8, 0, 14, 1.6); NW.cl.position.copy(AF(12, 1.2, 0)); g.add(NW.cl);
}
let gearNow = -1, fanA = 0, ratA = 0, acT = 0;
function placeAc(c, dt) {
  acT += dt; const live = b => c.B[b] && !c.dip[b] ? c.B[b] : null, use = k => { for (const b of ['ac1', 'ac2', 'ess']) if (live(b) === k) return true; return false; }, on = id => c.on[id] && !c.dip[R.LOADS.find(l => l.id === id).b] ? c.B[R.LOADS.find(l => l.id === id).b] : null;
  NW.w1.set(c.g1 && use('g1') ? 'g1' : null); NW.w2.set(c.g2 && use('g2') ? 'g2' : null); NW.wa.set(c.ga && use('ga') ? 'ga' : null); NW.we.set(c.eg ? 'eg' : null); setGlow(NW.eg.material, c.eg ? 'eg' : null, 0.9); const h = c.rat > 0.9 && c.kt > 60 ? 1 : 0; NW.hyd.m.emissiveIntensity = h * 0.8; NW.hyd.f.on = !!h;
  for (const [k, m] of NW.box) setGlow(m, live(k), 0.8); for (const [k, m] of NW.bat) setGlow(m, c.onBat ? k : null, 0.9); NW.wb.set(c.onBat ? 'b1' : null); NW.wc.set(on('pfd') || on('vhf')); NW.lgf.set(on('galF')); NW.lga.set(on('galA')); NW.lcab.set(on('cab')); NW.lfu.forEach(w => w.set(on('fuel'))); NW.lhy.set(on('blue')); for (const [k, m] of NW.pump) setGlow(m, on(k), 0.9);
  const cb = on('cab') ? 1 : 0, gf = on('galF'), ga = on('galA'); for (const o of CEIL) { o.material.emissive.set('#ffd9a0'); o.material.emissiveIntensity = cb * 1.6; o.material.color.setScalar(cb ? 0.9 : 0.12); } NW.cl.intensity = cb * 0.5;
  for (const o of GALM) { const s = gf || ga; o.material.emissive.copy(lin(srcCol(s))); o.material.emissiveIntensity = s ? 0.45 : 0; } NW.em.emissiveIntensity = cb ? 0 : 1.5;
  const l = live('ac1') || live('ac2'), bl = acT % 1.2 < 0.14; NW.nav.forEach(s => { s.visible = !!l; }); NW.bcn.forEach(s => { s.visible = !!l && bl; });
  E.rat.set(c.rat, ratA += dt * (c.rat > 0.7 ? 34 * clamp(c.kt / 125, 0, 1) : 0)); const gr = Math.round(c.gear * 40) / 40; if (gearNow !== gr) { gearNow = gr; E.pose({ gear: gr, conf: S.sc === 'land' ? 1 : 0 }); } fanA += dt * 5; for (const f of E.fans || []) f.set(fanA);
}

/* ---------- Cockpit ---------- */
const DC = { g: '#3ce46c', c: '#33d3ff', a: '#ff9d1e', r: '#ff3a33', w: '#f1f3f5' }, OFF = { pwr: 0 };
const memo = c => {
  const L = [], both = !c.B.ac1 && !c.B.ac2; if (both) { L.push(['ELEC EMER CONFIG', DC.r]); L.push([' MIN RAT SPEED … 140 KT', DC.c]); L.push([' GEN 1+2 … OFF THEN ON', DC.c]); L.push([c.eg ? ' EMER GEN' : ' ESS BUSES ON BAT', c.eg ? DC.g : DC.a]); }
  else { if (!c.g1 && !c.lock1) L.push(['ELEC GEN 1 FAULT', DC.a]); if (c.lock1) L.push(['ELEC AC BUS 1 FAULT', DC.a]); if (!c.g2) L.push(['ELEC GEN 2 FAULT', DC.a]); if (!c.B.ess) L.push(['ELEC AC ESS BUS FAULT', DC.a]); if (!c.tr1) L.push(['ELEC TR 1 FAULT', DC.a]); if (!c.tr2) L.push(['ELEC TR 2 FAULT', DC.a]); if (c.single) L.push([' GALLEY SHED', DC.g]); if (c.ga) L.push([' APU AVAIL', DC.g]); }
  if (c.rat > 0.5) L.push(['RAT OUT', DC.a]); return L;
};
const pfdS = c => ({ pwr: 1, roll: 0, pitch: c.kt < 170 ? 4 : 2.4, slip: 0, fd: 0, fdp: 0, fdr: 0, ias: c.kt, iasT: Math.round(c.kt), spdMan: true, vmax: 350, vls: 128, trend: 0, mach: c.ft > 25000 ? 0.78 : 0, alt: c.ft, altT: Math.round(c.ft / 1000) * 1000, altMan: true, gnd: c.ft < 2500, vs: 0, hdg: 274, trk: 274, fma: c.B.ac1 || c.B.ac2 ? [[['SPEED', DC.g]], [['ALT CRZ', DC.g]], [['NAV', DC.g]], [], [['AP1', DC.w], ['1 FD 2', DC.w], ['A/THR', DC.w]]] : [[], [], [], [], [['', DC.w], ['', DC.w], ['', DC.c]]], std: c.ft > 6000, ils: null, gs: c.kt, tas: c.kt * 1.5, air: true, rng: 40 });
/* ELEC-Seite auf dem unteren ECAM-Schirm: eigene, vereinfachte Zeichnung */
function elecPage(d, c) {
  const x = d.x; x.setTransform(d.k, 0, 0, d.k, 0, 0); x.fillStyle = '#000'; x.fillRect(0, 0, d.cv.width / d.k, d.cv.height / d.k); x.textBaseline = 'middle'; const t = (s, X, Y, col, sz, al) => AK.tx(x, s, X, Y, col, sz || 18, al || 'center', 600), bx = (n, X, Y, w, ok) => { x.fillStyle = '#5c646e'; x.fillRect(X - w / 2, Y - 12, w, 24); t(n, X, Y + 1, ok ? DC.g : DC.a, 17); }, ln = (P, on) => { if (!on) return; x.strokeStyle = DC.g; x.lineWidth = 2.5; x.beginPath(); P.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.stroke(); };
  t('ELEC', 34, 22, DC.w, 21); const B = c.B; bx('DC 1', 60, 160, 78, B.dc1); bx('DC BAT', 256, 100, 96, B.dcb); bx('DC 2', 452, 160, 78, B.dc2); bx('DC ESS', 256, 170, 96, B.dce); bx('AC 1', 70, 300, 92, B.ac1); bx('AC ESS', 256, 300, 96, B.ess); bx('AC 2', 442, 300, 92, B.ac2);
  [['BAT 1', 150, 60], ['BAT 2', 362, 60]].forEach(q => { x.strokeStyle = DC.w; x.lineWidth = 2; x.strokeRect(q[1] - 40, q[2] - 26, 80, 50); t(q[0], q[1], q[2] - 12, DC.w, 15); t((c.onBat ? '25' : '28') + ' V', q[1], q[2] + 10, DC.g, 16); }); [['TR 1', 60, 232, c.K.tr1], ['ESS TR', 200, 236, c.K.tre], ['EMER GEN', 330, 236, c.eg], ['TR 2', 452, 232, c.K.tr2]].forEach(q => t(q[0], q[1], q[2], q[3] ? DC.g : DC.w, 15));
  [['GEN 1', 70, c.g1, !c.g1], ['APU GEN', 190, c.ga, false], ['GEN 2', 442, c.g2, !c.g2]].forEach(q => { x.strokeStyle = q[2] ? DC.w : q[3] ? DC.a : DC.w; x.lineWidth = 2; x.strokeRect(q[1] - 48, 362, 96, 78); t(q[0], q[1], 376, q[3] ? DC.a : DC.w, 16); if (q[2]) { t('115 V', q[1], 400, DC.g, 17); t('400 HZ', q[1], 424, DC.g, 17); } else t('OFF', q[1], 408, q[3] ? DC.a : DC.w, 17); }); if (c.single) t('GALLEY SHED', 330, 400, DC.w, 15);
  ln([[70, 362], [70, 312]], c.K.gc1); ln([[442, 362], [442, 312]], c.K.gc2); ln([[60, 288], [60, 248]], c.K.tr1); ln([[60, 216], [60, 172]], c.K.tr1); ln([[452, 288], [452, 248]], c.K.tr2); ln([[452, 216], [452, 172]], c.K.tr2); ln([[116, 300], [208, 300]], c.K.e1); ln([[304, 300], [396, 300]], c.K.e2); ln([[190, 362], [190, 340]], c.K.agl); ln([[70, 340], [442, 340]], !!B.tie); ln([[330, 250], [270, 288]], c.eg); ln([[99, 160], [130, 100], [208, 100]], c.K.dcb1); ln([[413, 160], [380, 100], [304, 100]], c.K.dcb2); ln([[256, 112], [256, 158]], c.K.dce);
  x.strokeStyle = DC.w; x.beginPath(); x.moveTo(0, 456); x.lineTo(512, 456); x.stroke(); t('TAT −21 °C', 80, 482, DC.w, 16); t(Math.round(c.kt) + ' KT', 256, 482, DC.w, 16); AK.duEnd(d);
}
let scrK = '';
const LAMPS = { genF1: c => !c.g1 && c.B.ess, genF2: c => !c.g2 && c.B.ess, ratF: c => (!c.B.ac1 && !c.B.ac2) && !c.eg && c.rat > 0.9, essF: c => !c.B.ess && !!c.B.ac2, essA: c => c.alt, manOn: c => c.rat > 0.5 && SIM.notes.some(n => n[1] === 'rat' && n[0] <= c.t) };
function drawCockpit(c, force) {
  const live = b => c.B[b] && !c.dip[b], ess = !!live('ess'), nd = !!live('shed'), a2 = !!live('ac2'), k = [ess, nd, a2, Math.round(c.kt), c.g1, c.g2, c.ga, c.eg, c.rat > 0.5, c.rat > 0.9, c.single, c.lock1, c.alt, c.tr1, c.tr2, c.onBat, JSON.stringify(c.B)].join();
  if (!force && k === scrK) return; scrK = k; const D = AK.DU, p = pfdS(c), ew = { pwr: 1, n1: [0.84, 0.84], n2: [0.92, 0.92], thr: 0.7, lim: c.ft > 0 ? ['CLB', '86.0%'] : null, fob: 7400, slat: 0, flap: 0, conf: '0', memo: memo(c) }; if (c.ft < 1) { ew.n1 = [0.21, 0.21]; ew.n2 = [0.6, 0.6]; }
  AK.drawPFD(D.pfd[0], ess ? p : OFF); AK.drawND(D.nd[0], nd ? p : OFF); AK.drawEWD(D.ewd, ess ? ew : OFF); AK.drawPFD(D.pfd[1], a2 ? p : OFF); AK.drawND(D.nd[1], a2 ? p : OFF); if (a2) elecPage(D.sd, c); else AK.drawSD(D.sd, OFF); AK.drawISIS(D.isis, c.onBat || live('dce') || live('dcb') || c.minB > 0 ? p : OFF);
  const n = live('ac1') ? 1 : a2 ? 0.7 : c.onBat || live('dce') ? 0.34 : 0.05; AK.COCKPIT.light.intensity = 0.85 * n; CKL.k = n; for (const q in LAMPS) (AK.lit[q] || []).forEach(m => AK.setLit(m, !!LAMPS[q](c))); (AK.COCKPIT.thr || []).forEach(g => { g.rotation.z = -0.30 + (c.ft < 1 ? 0 : 0.7) * 0.65; }); (AK.mov.gearLever || []).forEach(g => { g.position.y = c.gear > 0.01 ? -0.045 : 0.045; });
}
const CKL = { k: 1 };
const OVP = (x, y, h) => { const X = x / 1000, Y = AK.OVH.H - y / 1000, m = AK.OVH.frameAt(X, Y); E.ROOT.updateMatrixWorld(true); const M4 = new T.Matrix4().multiply(AK.g.matrixWorld).multiply(m); return V(X, Y, h || 0).applyMatrix4(M4); };
