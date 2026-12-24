// Zwei eigene Szenen. «ports»: elf Flughäfen als Säulen, Höhe über Meer im gleichen Massstab, oben die Piste in echter Länge und die Strecke,
// die die A321neo braucht. «cabin»: Höhe über der Zeit für den Flug zwischen Santa Cruz und La Paz, Flugzeug und Kabine.
const mkScene = () => { const s = new T.Scene(), h = new T.HemisphereLight(0xe6efff, 0x8d8b84, 0.62), k = new T.DirectionalLight(0xfff1dc, 0.5); k.position.set(6, 12, 9); s.add(h, k); const m = new T.Mesh(sky.geometry, sky.material); m.frustumCulled = false; m.renderOrder = -10; s.add(m); themeHooks.push(d => { h.intensity = d ? 0.42 : 0.62; k.intensity = d ? 0.36 : 0.5; }); return s; };
const floorOf = (s, y) => { const m = mesh(new T.CircleGeometry(400, 64), new T.MeshBasicMaterial({ color: '#c6d6e6' }), s, [0, y, 0], [-Math.PI / 2, 0, 0]); m.renderOrder = -9; themeHooks.push(() => m.material.color.set(TH.fog).lerp(skyU.uHor.value, 0.3)); return m; };

/* ---------- Flughäfen als Säulen: 1 Einheit quer = 1 km Piste, Höhe 1,000 ft = 0.72 Einheiten ---------- */
const PSC = mkScene(), KF = 0.72, PZ0 = -2.6, PSP = 2.75; floorOf(PSC, -0.02);
const PCOL = (() => {
  const K = canvasTex(64, 256), g = K.g; g.fillStyle = '#c9b79c'; g.fillRect(0, 0, 64, 256); const R = rnd(8); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '120,96,70' : '240,226,204'},${0.05 + R() * 0.12})`; g.fillRect(0, R() * 256, 64, 2 + R() * 12); } g.fillStyle = 'rgba(84,66,48,.55)'; g.fillRect(0, 0, 64, 5); K.t.wrapS = K.t.wrapT = T.RepeatWrapping; K.t.needsUpdate = true;
  const rk = canvasTex(64, 1024), q = rk.g; q.fillStyle = '#4a4b50'; q.fillRect(0, 0, 64, 1024); q.fillStyle = '#eceeee'; for (let y = 60; y < 980; y += 44) q.fillRect(30, y, 4, 24); for (const y of [12, 988]) for (let i = 0; i < 6; i++) q.fillRect(6 + i * 9, y, 5, 26); rk.t.needsUpdate = true;
  return PORTS.map((p, i) => {
    const h = p.ft / 1000 * KF + 0.12, L = p.len / 1000, x = (i - (PORTS.length - 1) / 2) * PSP, G = group(PSC, [x, 0, PZ0]), geo = new T.BoxGeometry(1.5, h, L + 0.24), uv = geo.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j), uv.getY(j) * p.ft / 1000 * 1);
    const side = new T.MeshLambertMaterial({ map: K.t }), top = new T.MeshLambertMaterial({ color: '#8f9c78' }), b = mesh(geo, [side, side, top, side, side, side], G, [0, h / 2, L / 2]); b.userData.port = p.id;
    const rw = new T.PlaneGeometry(0.42, L); rw.rotateX(-Math.PI / 2); mesh(rw, new T.MeshLambertMaterial({ map: rk.t }), G, [-0.18, h + 0.006, L / 2]);
    const bar = mesh(new T.BoxGeometry(0.24, 0.09, 1), new T.MeshLambertMaterial({ color: COK, emissive: new T.Color(COK), emissiveIntensity: 0.12 }), G, [0.36, h + 0.05, 0.5]);
    const o = { p, G, b, side, bar, h, L, x, top: V(x, h, PZ0 + L * 0.5) };
    label(p.n, F0(p.ft) + ' ft', '#64748b', () => V(x - (i || S.view === 'close' ? 0 : 0.6), h + (i || S.view === 'close' ? 0.35 : 1.5), PZ0 + 0.2), () => S.sc === 'ports' && !S.quiz, 5); o.l = LB[LB.length - 1]; return o;
  });
})();
const PL8 = mesh(new T.PlaneGeometry(PSP * 11.4, 8.4), flat(CCAB, 0.3), PSC, [0, 8 * KF + 0.12, 0], [-Math.PI / 2, 0, 0]); PL8.renderOrder = 6; PL8.raycast = () => {};
label('8,000 ft', 'highest take-off for many airliners', CCAB, () => V(PSP * 5.6, 8 * KF + 0.12, 4.1), () => S.sc === 'ports' && S.lim8 && !S.quiz, 0);
const PAC = group(PSC), portOf = () => PCOL.find(c => c.p.id === S.port) || PCOL[1];
let portK = '', PRUN = null;
function drawPorts() {
  const k = [S.day, S.w].join(); if (k !== portK) { portK = k; for (const c of PCOL) { const o = portCase(c.p, S.day, S.w), n = strecken(o), l = limits(o); c.r = n; c.lim = l; c.ok = S.w <= l.max + 1e-6; const u = Math.min(n.need / 1000, c.L * 1.5); c.bar.scale.z = u; c.bar.position.z = u / 2; c.bar.material.color.set(c.ok ? COK : CBAD); c.bar.material.emissive.set(c.ok ? COK : CBAD); } }
  for (const c of PCOL) { const on = c.p.id === S.port; c.side.emissive.set(on ? '#7a4a12' : '#000000'); c.side.emissiveIntensity = on ? 0.35 : 0; c.l.pr = on ? 1 : c.p.id === 'LPB' || c.p.id === 'PHX' ? 2 : 5; c.l.d.style.setProperty('--c', c.ok ? COK : CBAD); setLabel(c.l, c.p.n, F0(c.p.ft) + ' ft, ' + String(Math.round(portOat(c.p, S.day))).replace('-', '−') + ' °C'); }
  PL8.visible = S.lim8; const c = portOf(), r = c.r, lo = Math.min(r.lo / 1000, c.L * 1.4), v = r.gsLo * KT / 1000 || 0.08, tR = 2 * lo / v, t = S.t % PORTT, u = t < tR ? lo * (t / tR) ** 2 : lo + v * (t - tR), y = t < tR ? 0 : (t - tR) * v * clamp(grad(portCase(c.p, S.day, S.w), S.w, v2(S.w) + 10, c.p.ft, 1, 0, 2), 0.01, 0.2), rot = t < tR ? 0 : Math.min(1, (t - tR) / 3);
  if (!S.quiz) { PAC.add(ACP); const g = t > tR + 4 ? 0 : 1, pk = 'p' + g; if (pose0 !== pk) { pose0 = pk; E.pose({ gear: g, conf: 2, roll: 0, pitch: 0.1, spoiler: 0, yaw: 0 }); } }
  PAC.scale.setScalar(1.15 / 44.5); PAC.rotation.set(0, -Math.PI / 2, 0); PAC.rotation.order = 'YZX'; PAC.rotation.z = rot * 0.17; PAC.position.set(c.x - 0.18, c.h + 0.1 + y * 1.6, PZ0 + 0.15 + u);
  PRUN = { t: Math.min(t, tR), u, lo, air: t >= tR };
}
{ let dn = null; cv.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY]; }); cv.addEventListener('pointerup', e => { if (S.sc !== 'ports' || S.quiz || !dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 6) return; const b = cv.getBoundingClientRect(), rc = new T.Raycaster(); rc.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), camera); const h = rc.intersectObjects(PCOL.map(c => c.b))[0]; if (h) { S.port = h.object.userData.port; S.t = 0; if (S.view === 'close') go('close'); syncUi(); } }); }

/* ---------- Kabine: x = Zeit (2 min je Einheit), y = Höhe (1,000 ft = 0.42 Einheiten) ---------- */
const CSC = mkScene(), CX = t => t * 0.5 - 15.5, CY = ft => ft / 1000 * 0.42; floorOf(CSC, -0.05);
const CAC = group(CSC), CW = group(CSC), CDOT = mesh(new T.SphereGeometry(0.2, 24, 16), new T.MeshLambertMaterial({ color: CCAB, emissive: new T.Color(CCAB), emissiveIntensity: 0.2 }), CSC), CGAP = tubes(3), CP = { acF: tubes(2), acD: tubes(5), cbF: tubes(2.4), cbD: tubes(5.5) };
Object.values(CP).forEach(m => { m.renderOrder = 7; CSC.add(m); }); CGAP.renderOrder = 6; CSC.add(CGAP); tubeGeo([{ p: [V(0, 0, 0), V(0, 1, 0)], c: '#ffffff', a: 0.9 }], CGAP.geometry);
// Boden als einfache Silhouette hinter den Kurven: Tiefland, Ostkordillere, Altiplano
const GRD = [[0, 1224], [14, 1300], [24, 1900], [29, 5200], [33, 9000], [36, 8300], [40, 13200], [43, 11800], [46, 14600], [49, 13000], [52, 13500], [56, 13325], [66, 13325]];
const CGND = (() => { const sh = new T.Shape(); sh.moveTo(CX(-4), 0); sh.lineTo(CX(-4), CY(1224)); for (const [t, f] of GRD) sh.lineTo(CX(t), CY(f)); sh.lineTo(CX(66), 0); const g = new T.ExtrudeGeometry(sh, { depth: 2.4, bevelEnabled: false }); const m = mesh(g, [new T.MeshLambertMaterial({ color: '#a98f6d', side: T.DoubleSide }), new T.MeshLambertMaterial({ color: '#7f9264', side: T.DoubleSide })], CSC, [0, 0, -3.4]); return m; })();
const CLN = tubes(2.2); CLN.renderOrder = 5; CSC.add(CLN); tubeGeo([[8000, '#94a3b8'], [10000, CAMB], [13000, CBAD]].map(([f, c]) => ({ p: seg(V(CX(-3), CY(f), -0.6), V(CX(65), CY(f), -0.6), 60), c, a: 0.95, dash: 60 })), CLN.geometry);
const lx = t => (S.view === 'close' ? clamp(S.t + (S.dir === 'in' ? -5.5 : 7.5) - t * 0.2, -2, 62) : t), cabOn = () => S.sc === 'cabin' && !S.quiz;
label('10,000 ft', 'normal cabin warning', CAMB, () => V(CX(lx(6)), CY(10000), -0.6), cabOn, 1); label('13,000 ft', 'crew always on oxygen', CBAD, () => V(CX(lx(1)), CY(13000), -0.6), cabOn, 1); label('8,000 ft', 'normal cabin limit', '#94a3b8', () => V(CX(lx(1)), CY(8000), -0.6), cabOn, 4);
const lbCa = label('Aircraft', '', COWN, () => CAC.position.clone().add(V(0, 0.75, 0)), cabOn, 0), lbCc = label('Cabin', '', CCAB, () => CDOT.position.clone().add(V(0, 0.25, 0)), cabOn, 0);
const lbC0 = label('Santa Cruz', '1,224 ft', '#64748b', () => V(CX(S.dir === 'in' ? 2 : 60), CY(1224) + 0.1, -1), cabOn, 2), lbC1 = label('La Paz', '13,325 ft', '#64748b', () => V(CX(S.dir === 'in' ? 60 : 2), CY(13325) + 0.1, -1), cabOn, 3);
let cabK = '', CPT = 0; const CNOW = () => cabAt(S.dir, S.t);
function drawCabin() {
  if (S.dir !== cabK) { cabK = S.dir; const A = [], B = []; for (let t = 0; t <= 62; t += 0.5) { const q = cabAt(S.dir, t); A.push(V(CX(t), CY(q.ac), 0)); B.push(V(CX(t), CY(q.cab), 0)); } CPT = A.length - 1; tubeGeo([{ p: A, c: COWN, a: 0.45 }], CP.acF.geometry); tubeGeo([{ p: A, c: COWN, a: 1 }], CP.acD.geometry); tubeGeo([{ p: B, c: CCAB, a: 0.6 }], CP.cbF.geometry); tubeGeo([{ p: B, c: CCAB, a: 1 }], CP.cbD.geometry); CGND.scale.x = S.dir === 'in' ? 1 : -1; }
  const t = S.t, q = CNOW(), n = Math.floor(clamp(t / 62, 0, 1) * CPT) * SIDES * 6; CP.acD.geometry.setDrawRange(0, n); CP.cbD.geometry.setDrawRange(0, n);
  if (!S.quiz) { CAC.add(ACP); const g = q.ac < (S.dir === 'in' ? (t > 30 ? 17000 : 2500) : (t < 30 ? 15000 : 3500)) ? 1 : 0, pk = 'c' + g; if (pose0 !== pk) { pose0 = pk; E.pose({ gear: g, conf: g ? 3 : 0, roll: 0, pitch: 0, spoiler: 0, yaw: 0 }); } }
  const a = cabAt(S.dir, Math.min(62, t + 0.4)), b = cabAt(S.dir, Math.max(0, t - 0.4)); CAC.scale.setScalar(2.1 / 44.5); CAC.rotation.order = 'YZX'; CAC.rotation.set(0, 0, clamp((a.ac - b.ac) / 9000, -0.12, 0.3)); CAC.position.set(CX(t), CY(q.ac) + 0.12, 0); CDOT.position.set(CX(t), CY(q.cab), 0);
  const d = CY(q.ac) - CY(q.cab); CGAP.visible = d > 0.3; CGAP.position.set(CX(t), CY(q.cab), 0); CGAP.scale.set(1, Math.max(0.01, d), 1);
  setLabel(lbCa, 'Aircraft', R100(q.ac) + ' ft'); setLabel(lbCc, 'Cabin', R100(q.cab) + ' ft'); CDOT.material.color.set(q.cab > 13000 ? CBAD : q.cab > 10000 ? CAMB : CCAB); CDOT.material.emissive.copy(CDOT.material.color);
}
