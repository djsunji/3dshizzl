// Das Flugzeug: A321neo mit Kabine und Frachträumen (aus a321neo, siehe build.js), linke Rumpfhälfte aufgeschnitten, am Stand.
// Dazu: Fluggäste über den Frachträumen, eigene LD3-45-Container (durchsichtig), Packstücke mit Kennzeichen, Fisch und Hund,
// gewöhnliche Fracht, Abstand der radioaktiven Sendung zum Kabinenboden, Etikettenwand auf dem Vorfeld, Rauch und Löschmittel.
// Koordinaten: P(X, y, z) mit X von der Nase nach hinten (m), y über dem Boden, z nach rechts (Frachttore rechts, Schnitt links).
let E;
try { E = window.makeA321Kabine(T, renderer); } catch (e) { console.error('A321', e); fail('The aircraft could not be built.'); throw e; }
const P = E.PK, ACF = E.ROOT, OX = E.OX, FLY = E.FLY, CFLY = E.CFLY;
scene.add(ACF);
const wx = X => OX - X;

/* ---------- Was man sieht ---------- */
const SHOW = { skin: 1, surf: 1, doorP: 1, struct: 1, cabin: 1, interior: 1, cargo: 1, fc: 0, fuel: 0, hyd: 0, elec: 0, pneu: 0, ac: 0, oxy: 0, water: 0, fire: 0, gear: 1, lights: 0, nav: 0, apu: 0, doors: 0, eng: 1, dims: 0, glow: 0 };
for (const k in E.G) E.G[k].visible = !!SHOW[k];
for (const nm of ['Container LD3-45', 'Loose baggage in the bulk hold', 'Net at the bulk cargo hold']) for (const o of E.sub(nm)) o.visible = false;
ACF.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
ACF.traverse(o => { if (o.isMesh && o.castShadow) o.receiveShadow = false; });
// Haut wie in beladung/: «cut» linke Rumpfhälfte weg, «glass» durchsichtig, «solid» geschlossen
const M_ = E.M, WINGM = E.matsOf(['fluegel', 'sharklet', 'vorfluegel', 'klappen', 'querruder', 'spoiler']), OPAQUE = E.matsOf(['hoehenleitwerk', 'hoehenruder', 'seitenleitwerk', 'seitenruder', 'gondel', 'pylone']);
const FUSM = E.skinMats.filter(m => !WINGM.includes(m) && !OPAQUE.includes(m));
for (const o of E.sub('Cargo hold lining')) if (!FUSM.includes(o.material)) FUSM.push(o.material);
// Spanten und Stringer der linken Hälfte mit abschneiden, sonst stehen sie vor den Frachträumen
const STRUCTM = E.matsOf(['struktur']);
for (const m of STRUCTM) { m.clippingPlanes = [new T.Plane(V(0, 0, 1), 0.01)]; m.needsUpdate = true; }
const CUT = [new T.Plane(V(0, 0, 1), 0.01)];
function setMat(m, op, clip) { m.transparent = op < 0.999; m.opacity = op; m.depthWrite = op >= 0.999; m.clippingPlanes = clip ? CUT : null; m.needsUpdate = true; }
function setSkin(mode) {
  const cut = mode === 'cut', glass = mode === 'glass';
  for (const m of FUSM) setMat(m, glass ? 0.22 : 1, cut);
  for (const m of WINGM) setMat(m, glass ? 0.22 : 1, false);
  for (const m of OPAQUE) setMat(m, glass ? 0.3 : 1, false);
  for (const m of E.decalMats) { m.opacity = glass ? 0.22 : 1; m.clippingPlanes = cut ? CUT : null; m.needsUpdate = true; }
  if (M_.ckWall) { M_.ckWall.clippingPlanes = cut ? CUT : null; M_.ckWall.needsUpdate = true; }
  dirty = true;
}
setSkin('cut');
const BINS = E.pickables.filter(o => o.userData.pid === 'bins');
const BIN_GLASS = E.M.bin.clone(); BIN_GLASS.transparent = true; BIN_GLASS.opacity = 0.25; BIN_GLASS.depthWrite = false;
for (const b of BINS) b.material = BIN_GLASS;
function park(lift, air) { ACF.rotation.set(0, 0, 0); ACF.position.set(0, lift, 0); E.pose({ gear: 1 - air, conf: 0 }); }
park(0, 0);
// Frachttore: vorne offen am Stand (Beladen), zu im Flug
const CDOORS = E.doorsArr.filter(d => d.kind === 'cargo');
function setDoors(a) { for (const d of CDOORS) d.piv.quaternion.setFromAxisAngle(V(1, 0, 0), a); }

/* ---------- Fluggäste über den Frachträumen (wie in beladung/) ---------- */
const PAX = (function () {
  const rows = [];
  for (let r = 0; r < 4; r++) rows.push({ X: 6.2 + r * 0.89, z: [-1.32, -0.62, 0.62, 1.32] });
  [[9.75, 5], [14.86, 13], [25.25, 13]].forEach(zn => { for (let r = 0; r < zn[1]; r++) rows.push({ X: zn[0] + r * 0.737, z: [-1.5, -1.0, -0.49, 0.49, 1.0, 1.5] }); });
  const seats = []; rows.forEach((q, i) => q.z.forEach((z, j) => { if ((i * 7 + j * 3) % 9 !== 4) seats.push({ X: q.X + 0.1, z }); }));
  const torsoG = new T.CylinderGeometry(0.15, 0.18, 0.56, 12); torsoG.rotateZ(-0.12);
  const headG = new T.SphereGeometry(0.105, 14, 10), legG = new T.BoxGeometry(0.42, 0.15, 0.34);
  const mt = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 }), mh = new T.MeshStandardMaterial({ color: lin('#d9b18f'), roughness: 0.7 });
  const torso = new T.InstancedMesh(torsoG, mt, seats.length), head = new T.InstancedMesh(headG, mh, seats.length), legs = new T.InstancedMesh(legG, mt, seats.length);
  const m4 = new T.Matrix4(), col = new T.Color(), PAL = ['#5f7fa8', '#7a8796', '#8a6f5e', '#4f6f63', '#9a7aa0', '#6b7f99'];
  seats.forEach((q, k) => {
    m4.makeTranslation(wx(q.X + 0.13), FLY + 0.86, q.z); torso.setMatrixAt(k, m4);
    m4.makeTranslation(wx(q.X + 0.19), FLY + 1.25, q.z); head.setMatrixAt(k, m4);
    m4.makeTranslation(wx(q.X - 0.17), FLY + 0.6, q.z); legs.setMatrixAt(k, m4);
    col.set(PAL[k % PAL.length]).convertSRGBToLinear(); torso.setColorAt(k, col); legs.setColorAt(k, col.clone().multiplyScalar(0.55));
  });
  for (const im of [torso, head, legs]) { im.castShadow = false; ACF.add(im); }
  return { torso, head, legs, n: seats.length };
})();

/* ---------- Container LD3-45: Umriss wie im Modell, Wände durchsichtig, Kanten als Rahmen ---------- */
const ULD_LEN = 1.5;
const ULDSHAPE = [[-0.767, 0], [0.767, 0], [0.767, 0.08], [1.219, 0.53], [1.219, 1.12], [1.19, 1.143], [-1.19, 1.143], [-1.219, 1.12], [-1.219, 0.53], [-0.767, 0.08]];
const ULD3 = {};
(function () {
  const sh = new T.Shape(); ULDSHAPE.forEach((p, i) => i ? sh.lineTo(p[0], p[1]) : sh.moveTo(p[0], p[1]));
  const geo = new T.ExtrudeGeometry(sh, { depth: ULD_LEN, bevelEnabled: false }); geo.rotateY(-Math.PI / 2); // Länge entlang −x (zum Heck)
  const eg = new T.EdgesGeometry(geo, 20);
  const base = new T.BoxGeometry(ULD_LEN, 0.04, 1.53);
  for (const u of R.ULDS) {
    if (u.bulk) continue;
    const g = new T.Group(); g.position.copy(P(u.X, CFLY + 0.02, 0)); ACF.add(g);
    const wall = new T.MeshStandardMaterial({ color: lin('#c9d3de'), roughness: 0.35, metalness: 0.4, transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide });
    const lineM = new T.LineBasicMaterial({ color: lin('#6f7f93'), transparent: true, opacity: 0.85 });
    const shell = new T.Mesh(geo, wall); shell.position.x = 0; shell.renderOrder = 3; g.add(shell);   // ExtrudeGeometry nach rotateY: x von 0 bis −1.5 (zum Heck)
    const ed = new T.LineSegments(eg, lineM); g.add(ed);
    mesh(base, mStd('#8f9aa6', { metalness: 0.7, roughness: 0.35 }), g, [-ULD_LEN / 2, 0.02, 0]).receiveShadow = true;
    ULD3[u.id] = { u, g, wall, lineM };
  }
})();
// Farbe eines Containers: normal, rot (Verstoss), grün (gewählt)
function tintULD(id, st) {
  const c = ULD3[id]; if (!c) return;
  const col = st === 'bad' ? '#e0364b' : st === 'sel' ? '#16a34a' : st === 'dg' ? '#f28c1c' : '#c9d3de';
  c.wall.color.copy(lin(col)); c.wall.opacity = st ? 0.24 : 0.14; c.lineM.color.copy(lin(st ? col : '#6f7f93')); c.lineM.opacity = st ? 1 : 0.7;
}

/* ---------- Plätze in den Containern und im Bulk ---------- */
// Plätze im Rahmen des Flugzeugs: Station X (Mitte des Packstücks), Höhe der Unterkante über dem Frachtraumboden, z.
// Vorne (z < 0, zur Schnittseite) zuerst, dann hinten, dann oben auf den vorderen.
function slotsOf(id) {
  const u = R.ULDK[id];
  if (u.bulk) return [[0.45, 0, -0.34], [1.15, 0, -0.34], [0.45, 0, 0.34], [1.15, 0, 0.34], [1.85, 0, -0.3], [1.85, 0, 0.3], [0.45, 0.42, -0.34], [1.15, 0.42, -0.34]].map(([dx, y, z]) => ({ X: u.X + dx, y: R.GEO.uldBase + y, z }));
  return [[0.38, 0, -0.38], [1.12, 0, -0.38], [0.38, 0, 0.38], [1.12, 0, 0.38], [0.38, 1, -0.38], [1.12, 1, -0.38]].map(([dx, top, z]) => ({ X: u.X + dx, y: R.GEO.uldBase + 0.04 + (top ? 0.4 : 0), z, top: !!top }));
}

/* ---------- Packstücke ---------- */
// Leinwand für die Seiten eines Packstücks: Kennzeichnung (UN-Nummer, Name) und Kennzeichen. Kennzeichen grösser als echt (100 mm).
function cardTex(it, side) {
  const tx = canvasTex(512, 512), g = tx.g, bg = it.col || '#c49a62';
  g.fillStyle = bg; g.fillRect(0, 0, 512, 512);
  if (it.look === 'box') { g.fillStyle = 'rgba(0,0,0,0.08)'; g.fillRect(0, 238, 512, 36); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(0, 248, 512, 8); }   // Klebeband
  const dark = it.look === 'drum' || it.look === 'ram';
  const ink = dark ? '#fff' : '#1b1b1b';
  if (side === 'front') {
    // Kennzeichnung oben links, Gefahrzettel rechts, Abfertigungskennzeichen unten links
    const main = it.lab.filter(k => !/^(CAO|UP|LIB|HEAT)$/.test(k)), hand = it.lab.filter(k => /^(CAO|UP|LIB|HEAT)$/.test(k));
    g.fillStyle = dark ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.9)'; g.fillRect(18, 22, 250, 120);
    g.fillStyle = '#111'; g.font = '800 46px ' + LBL.FONT; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(it.un.replace(' ', ''), 30, 30);
    g.font = '700 21px ' + LBL.FONT; wrapTxt(g, it.psn.toUpperCase(), 30, 84, 230, 23, 2);
    main.forEach((k, i) => LBL.drawLabel(g, k, 384 - i * 18, 150 + i * 60, 220));
    hand.forEach((k, i) => LBL.drawLabel(g, k, 110 + i * 170, 380, 190));
    if (it.ram) { g.fillStyle = '#fff'; g.fillRect(270, 300, 230, 70); g.fillStyle = '#111'; g.font = '800 26px ' + LBL.FONT; g.textAlign = 'center'; g.fillText('TI ' + it.ti.toFixed(1), 385, 320); g.font = '700 18px ' + LBL.FONT; g.fillText('TYPE A', 385, 348); }
  } else if (side === 'side') {
    const main = it.lab.filter(k => !/^(CAO|LIB|HEAT)$/.test(k));
    main.forEach((k, i) => LBL.drawLabel(g, k, 256 + (i - (main.length - 1) / 2) * 200, 256, main.length > 1 ? 190 : 260));
  } else { g.fillStyle = ink; g.globalAlpha = 0.15; g.fillRect(40, 40, 432, 432); g.globalAlpha = 1; }
  tx.t.needsUpdate = true; return tx.t;
}
function wrapTxt(g, t, x, y, w, lh, max) {
  const ws = t.split(' '); let line = '', n = 0;
  for (const word of ws) { const tt = line ? line + ' ' + word : word; if (g.measureText(tt).width > w && line) { g.fillText(line, x, y + n * lh); n++; line = word; if (n >= max) return; } else line = tt; }
  if (n < max) g.fillText(n === max - 1 && ws.length > 6 ? line : line, x, y + n * lh);
}
const PK = {};       // Packstücke je Sendung: { g, it, h, pos (Vector3 im Rahmen des Flugzeugs) }
const PKGEO = { box: new T.BoxGeometry(0.56, 1, 0.56) };
function makePackage(it) {
  const g = new T.Group(); ACF.add(g);
  let m;
  if (it.look === 'drum' || it.look === 'ram') {
    const tf = cardTex(it, 'front'), mat = new T.MeshStandardMaterial({ map: tf, roughness: it.look === 'ram' ? 0.35 : 0.55, metalness: it.look === 'ram' ? 0.5 : 0.05 });
    const cap = mStd(it.look === 'ram' ? '#9aa4ae' : '#2c4f86', { roughness: 0.4, metalness: 0.4 });
    const geo = new T.CylinderGeometry(0.26, 0.26, it.h, 32, 1, false, -Math.PI * 0.9, Math.PI * 2);
    m = new T.Mesh(geo, [mat, cap, cap]); m.position.y = it.h / 2; g.add(m);
    mesh(new T.TorusGeometry(0.262, 0.012, 6, 32), cap, g, [0, it.h * 0.85, 0], [Math.PI / 2, 0, 0]);
    mesh(new T.TorusGeometry(0.262, 0.012, 6, 32), cap, g, [0, it.h * 0.15, 0], [Math.PI / 2, 0, 0]);
  } else {
    const front = new T.MeshStandardMaterial({ map: cardTex(it, 'front'), roughness: it.ice ? 0.9 : 0.8 }), side = new T.MeshStandardMaterial({ map: cardTex(it, 'side'), roughness: 0.8 }), top = mStd(it.col, { roughness: 0.85 });
    // Seiten der Box: +x, −x, +y, −y, +z, −z (−z zeigt zur Schnittseite)
    m = new T.Mesh(PKGEO.box, [side, side, top, top, side, front]); m.scale.y = it.h; m.position.y = it.h / 2; g.add(m);
  }
  m.castShadow = true;
  // Ring am Boden: leuchtet bei Auswahl oder Verstoss
  const ring = mesh(new T.RingGeometry(0.38, 0.46, 40), new T.MeshBasicMaterial({ color: 0xe0364b, transparent: true, opacity: 0.9, depthWrite: false, side: T.DoubleSide }), g, [0, 0.012, 0], [-Math.PI / 2, 0, 0]);
  ring.visible = false; ring.renderOrder = 6;
  return { g, it, h: it.h, m, ring, pos: null, from: null, t0: 0 };
}
for (const it of R.ITEMS) PK[it.id] = makePackage(it);

// Fisch (zwei Styroporkisten) und Hund im Kennel
function plainTex(bg, lines, lab) {
  const tx = canvasTex(512, 512), g = tx.g; g.fillStyle = bg; g.fillRect(0, 0, 512, 512);
  if (lab) lab(g);
  g.fillStyle = '#111'; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach(([t, px, y, c]) => { g.fillStyle = c || '#111'; g.font = '800 ' + px + 'px ' + LBL.FONT; g.fillText(t, 256, y); });
  tx.t.needsUpdate = true; return tx.t;
}
const FISH = (function () {
  const g = new T.Group(); ACF.add(g);
  const tf = plainTex('#f4f6f8', [['PERISHABLE', 54, 300, '#0d6b3a'], ['FRESH FISH · KEEP COOL', 28, 360]], g2 => { g2.fillStyle = '#16a34a'; g2.fillRect(96, 90, 320, 150); g2.fillStyle = '#fff'; g2.font = '900 64px ' + LBL.FONT; g2.textAlign = 'center'; g2.fillText('PES', 256, 168); });
  const mat = [mStd('#eef1f4', { roughness: 0.95 }), mStd('#eef1f4', { roughness: 0.95 }), mStd('#e6eaee', { roughness: 0.95 }), mStd('#e6eaee', { roughness: 0.95 }), new T.MeshStandardMaterial({ map: tf, roughness: 0.9 }), new T.MeshStandardMaterial({ map: tf, roughness: 0.9 })];
  for (const dx of [0, 0.74]) { const m = new T.Mesh(PKGEO.box, mat); m.scale.y = 0.36; m.position.set(dx, 0.18, 0); m.castShadow = true; g.add(m); }
  return { g, h: 0.36, pos: null, from: null, t0: 0 };
})();
const DOG = (function () {
  const g = new T.Group(); ACF.add(g);
  const tf = plainTex('#9aa3ad', [['LIVE ANIMALS', 44, 70, '#fff']], g2 => {
    g2.fillStyle = '#1c2026'; g2.fillRect(90, 130, 332, 300);
    // Hund (Umriss) hinter dem Gitter
    g2.fillStyle = '#8a5a2b'; g2.beginPath(); g2.ellipse(250, 340, 110, 55, 0, 0, Math.PI * 2); g2.fill(); g2.beginPath(); g2.ellipse(330, 250, 55, 50, 0, 0, Math.PI * 2); g2.fill();
    g2.beginPath(); g2.ellipse(372, 212, 18, 36, 0.4, 0, Math.PI * 2); g2.fill(); g2.fillStyle = '#111'; g2.beginPath(); g2.arc(345, 245, 7, 0, Math.PI * 2); g2.fill();
    g2.strokeStyle = '#d5dbe2'; g2.lineWidth = 8; for (let x = 110; x < 420; x += 34) { g2.beginPath(); g2.moveTo(x, 130); g2.lineTo(x, 430); g2.stroke(); }
    g2.fillStyle = '#16a34a'; g2.fillRect(150, 450, 212, 50); g2.fillStyle = '#fff'; g2.font = '900 34px ' + LBL.FONT; g2.textAlign = 'center'; g2.fillText('AVI', 256, 476);
  });
  const sm = mStd('#a6aeb8', { roughness: 0.6 });
  const m = new T.Mesh(new T.BoxGeometry(0.7, 0.55, 0.52), [sm, sm, sm, sm, sm, new T.MeshStandardMaterial({ map: tf, roughness: 0.6 })]); m.position.y = 0.275; m.castShadow = true; g.add(m);
  return { g, h: 0.55, pos: null, from: null, t0: 0 };
})();
// Gewöhnliche Fracht und Koffer: füllt freie Plätze
const GEN = (function () {
  const tf = plainTex('#b58b57', [], g2 => { g2.fillStyle = 'rgba(255,255,255,.92)'; g2.fillRect(40, 40, 220, 130); g2.fillStyle = '#333'; for (let i = 0; i < 5; i++) g2.fillRect(56, 60 + i * 22, 150 - i * 18, 8); g2.fillStyle = 'rgba(0,0,0,.1)'; g2.fillRect(0, 238, 512, 36); });
  const mats = [new T.MeshStandardMaterial({ map: tf, roughness: 0.85 }), mStd('#a57d4c', { roughness: 0.85 })];
  const geo = new T.BoxGeometry(0.6, 0.4, 0.6), list = [];
  for (let i = 0; i < 70; i++) { const m = new T.Mesh(geo, [mats[1], mats[1], mats[1], mats[1], mats[1], mats[0]]); m.castShadow = true; m.visible = false; ACF.add(m); list.push(m); }
  return { list };
})();
// Abgeladene Sendungen: Wagen auf dem Vorfeld vor dem vorderen Frachtraum (Schnittseite)
const DOLLY = (function () {
  const g = new T.Group(); g.position.set(wx(10.5), 0, -6.2); scene.add(g);
  const dm = mStd('#3b4757', { roughness: 0.5, metalness: 0.5 });
  mesh(new T.BoxGeometry(3.2, 0.12, 1.8), mStd('#e2b33c', { roughness: 0.5 }), g, [0, 0.5, 0]).castShadow = true;
  for (const [x, z] of [[-1.3, -0.7], [1.3, -0.7], [-1.3, 0.7], [1.3, 0.7]]) mesh(new T.CylinderGeometry(0.2, 0.2, 0.14, 16), dm, g, [x, 0.2, z], [Math.PI / 2, 0, 0]);
  mesh(new T.BoxGeometry(3.2, 0.3, 0.12), dm, g, [0, 0.33, 0]);
  mesh(new T.BoxGeometry(0.08, 0.08, 1.4), dm, g, [-1.9, 0.5, 0]);
  return { g, top: 0.56, slots: [[-0.9, -0.3], [0.1, -0.3], [-0.9, 0.45], [0.1, 0.45]] };
})();

// Ladeplan ins Bild: Ziele der Packstücke (im Rahmen des Flugzeugs), Container einfärben, freie Plätze füllen
const tmpV = new T.Vector3();
function layout(Pl) {
  const used = {}, take = (id, prefer) => { const sl = slotsOf(id), u = used[id] || (used[id] = []); const i = prefer != null ? prefer : sl.findIndex((s, k) => !u.includes(k) && !s.top); if (i < 0) return null; u.push(i); return sl[i]; };
  const tg = {};
  // Hund und Fisch zuerst (Fisch braucht zwei Plätze nebeneinander, vorne)
  if (Pl.dog && Pl.dog !== 'off') { const s = take(Pl.dog, 4); take(Pl.dog, 5); tg.dog = s; }
  if (Pl.fish && Pl.fish !== 'off') { const s = take(Pl.fish, 1); take(Pl.fish, 0); tg.fish = s; }
  // RAM oben: darunter steht gewöhnliche Fracht
  const ramAt = Pl.pos.ram, ramTop = Pl.ramLvl === 't' && ramAt && ramAt !== 'off' && !R.ULDK[ramAt].bulk;
  const genBelow = [];
  if (ramTop) { const s = take(ramAt, 0); genBelow.push(s); tg.ram = take(ramAt, 4); }
  let off = 0;
  for (const it of R.ITEMS) {
    const at = Pl.pos[it.id];
    if (!at || at === 'off' || (S.sc === 'leak' && it.id === 'acid')) { const d = DOLLY.slots[off++ % DOLLY.slots.length]; tg[it.id] = { dolly: true, x: d[0], z: d[1] }; continue; }
    if (tg[it.id]) continue;
    tg[it.id] = take(at) || take(at, slotsOf(at).length - 1);
  }
  // freie Plätze: gewöhnliche Fracht (unten alle, oben jeder zweite)
  const gens = genBelow.slice();
  for (const u of R.ULDS) { const sl = slotsOf(u.id), us = used[u.id] || []; sl.forEach((s, k) => { if (us.includes(k)) return; if (s.top && (k + u.X * 3) % 2 < 1) return; if (u.bulk && k > 5) return; gens.push(s); }); }
  return { tg, gens };
}
let LAY = null;
function applyLayout(Pl, instant) {
  LAY = layout(Pl);
  const now = performance.now();
  const go = (o, s) => {
    let p;
    if (!s) p = null; else if (s.dolly) p = DOLLY.g.position.clone().add(V(s.x, DOLLY.top, s.z)).sub(ACF.position);
    else p = P(s.X, CFLY + s.y, s.z);
    if (instant || !o.pos || !p) { o.pos = p; o.from = null; } else if (o.pos.distanceTo(p) > 0.01) { o.from = o.g.position.clone(); o.t0 = now; o.pos = p; }
    o.g.visible = !!p; if (instant && p) o.g.position.copy(p);
  };
  for (const it of R.ITEMS) go(PK[it.id], LAY.tg[it.id]);
  go(FISH, LAY.tg.fish); go(DOG, LAY.tg.dog);
  GEN.list.forEach((m, i) => { const s = LAY.gens[i]; m.visible = !!s; if (s) m.position.copy(P(s.X, CFLY + s.y + 0.2, s.z)); });
}
// Bewegung: Bogen über die Packstücke hinweg (0.9 s)
function movePackages(now) {
  let moving = false;
  for (const o of R.ITEMS.map(i => PK[i.id]).concat([FISH, DOG])) {
    if (!o.pos) continue;
    if (!o.from) { o.g.position.copy(o.pos); continue; }
    const u = clamp((now - o.t0) / 900, 0, 1), e = u * u * (3 - 2 * u);
    o.g.position.lerpVectors(o.from, o.pos, e); o.g.position.y += Math.sin(u * Math.PI) * 0.9;
    if (u >= 1) o.from = null; else moving = true;
  }
  return moving;
}

/* ---------- Radioaktiv: geforderter Abstand unter dem Kabinenboden, Massstab vom Packstück bis zum Boden ---------- */
const RAMZ = (function () {
  const g = new T.Group(); ACF.add(g);
  const slab = mesh(new T.BoxGeometry(1, 1, 2.0), new T.MeshBasicMaterial({ color: lin('#f2a516'), transparent: true, opacity: 0.22, depthWrite: false }), g); slab.renderOrder = 4;
  const edge = new T.LineSegments(new T.EdgesGeometry(slab.geometry), new T.LineBasicMaterial({ color: lin('#f2a516') })); slab.add(edge);
  const bar = mesh(new T.CylinderGeometry(0.018, 0.018, 1, 8), new T.MeshBasicMaterial({ color: lin('#0e1b2c') }), g); bar.renderOrder = 7;
  const tick = [0, 1].map(() => mesh(new T.BoxGeometry(0.22, 0.02, 0.02), new T.MeshBasicMaterial({ color: lin('#0e1b2c') }), g));
  return { g, slab, edge, bar, tick };
})();
function placeRamZone(show, Pl, res) {
  RAMZ.g.visible = false;
  if (!show) return;
  const o = PK.ram; if (!o.g.visible || !Pl.pos.ram || Pl.pos.ram === 'off') return;
  RAMZ.g.visible = true;
  const u = R.ULDK[Pl.pos.ram], X0 = u.X - 0.6, X1 = u.X + (u.bulk ? 2.6 : ULD_LEN) + 0.6, need = res.need, top = FLY - 0.02;
  RAMZ.slab.scale.set(X1 - X0, need, 1); RAMZ.slab.position.copy(P((X0 + X1) / 2, top - need / 2, -0.2));
  const bad = res.gap < need - 1e-6; RAMZ.slab.material.color.copy(lin(bad ? '#e0364b' : '#f2a516')); RAMZ.edge.material.color.copy(lin(bad ? '#e0364b' : '#f2a516'));
  const p = o.pos || o.g.position, yTop = p.y + o.h, x = p.x, z = p.z - 0.32;
  RAMZ.bar.position.set(x, (yTop + top) / 2, z); RAMZ.bar.scale.y = Math.max(0.01, top - yTop);
  RAMZ.tick[0].position.set(x, yTop, z); RAMZ.tick[1].position.set(x, top, z);
}

/* ---------- Etikettenwand auf dem Vorfeld vor der Nase: alle Gefahrzettel und Abfertigungskennzeichen ---------- */
const WALL = (function () {
  const g = new T.Group(); scene.add(g);
  const keys = R.HAZ.map(h => h.k).concat(R.HANDLING.map(h => h.k));
  const frame = mStd('#5b6573', { roughness: 0.5, metalness: 0.6 }), shelfM = mStd('#9aa4b0', { roughness: 0.45, metalness: 0.5 });
  const per = 12, dx = 1.05, X0 = -18.5, Z = -5.5, Y = [0.55, 1.75];
  const len = per * dx + 0.4, cx = wx(X0 + (per - 1) * dx / 2);
  for (const y of Y) mesh(new T.BoxGeometry(len, 0.06, 1.0), shelfM, g, [cx, y - 0.03, Z]).receiveShadow = true;
  for (const k of [-1, 1]) for (const zz of [-0.45, 0.45]) mesh(new T.BoxGeometry(0.06, 2.9, 0.06), frame, g, [cx + k * len / 2, 1.45, Z + zz]);
  const boxes = {};
  keys.forEach((k, i) => {
    const row = i < per ? 0 : 1, col = row ? i - per : i;
    const tx = canvasTex(512, 512); tx.g.fillStyle = '#c9a46e'; tx.g.fillRect(0, 0, 512, 512); LBL.drawLabel(tx.g, k, 256, 256, 470); tx.t.needsUpdate = true;
    const side = mStd('#b88f5c', { roughness: 0.85 });
    const m = new T.Mesh(new T.BoxGeometry(0.86, 0.86, 0.86), [side, side, side, side, side, new T.MeshStandardMaterial({ map: tx.t, roughness: 0.8 })]);
    m.position.set(wx(X0 + col * dx), Y[row] + 0.43, Z); m.castShadow = true; g.add(m);
    const ring = mesh(new T.BoxGeometry(0.98, 0.04, 0.98), new T.MeshBasicMaterial({ color: 0x16a34a }), g, [m.position.x, Y[row] + 0.01, Z]); ring.visible = false;
    boxes[k] = { m, ring };
  });
  return { g, boxes, keys, Z };
})();

/* ---------- Rauch und Löschmittel im vorderen Frachtraum (Fall «Smoke in the forward hold») ---------- */
function puffTex() { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new T.CanvasTexture(c); return t; }
const PUFF = puffTex();
function cloud(n, color, spread) {
  const geo = new T.BufferGeometry(), pos = new Float32Array(n * 3), seed = [];
  for (let i = 0; i < n; i++) seed.push([Math.random(), Math.random(), Math.random(), Math.random()]);
  geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  const mat = new T.PointsMaterial({ color: lin(color), size: 0.55, map: PUFF, transparent: true, opacity: 0, depthWrite: false, sizeAttenuation: true });
  const pts = new T.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = 8; ACF.add(pts);
  return { pts, pos, seed, n, spread };
}
const SMOKE = cloud(180, '#4b4f56'), AGENT = cloud(260, '#eef4fb');
// Rauch steigt aus dem Container 13 und füllt den Raum unter der Decke; Löschmittel füllt den ganzen vorderen Frachtraum
function placeClouds(smk, agt, time) {
  const X0 = 6.95, X1 = 14.75, src = R.ULDK['13'].X + 0.75, top = FLY - 0.35, bot = CFLY + 0.1;
  const fill = (c, a, fn) => { c.pts.visible = a > 0.01; c.pts.material.opacity = a; if (!c.pts.visible) return; for (let i = 0; i < c.n; i++) { const p = fn(c.seed[i], i); c.pos[i * 3] = p.x; c.pos[i * 3 + 1] = p.y; c.pos[i * 3 + 2] = p.z; } c.pts.geometry.attributes.position.needsUpdate = true; };
  fill(SMOKE, smk * 0.75, s => { const life = (s[0] + time * 0.12) % 1, spread = 0.3 + life * 3.2 * smk; const X = clamp(src + (s[1] - 0.5) * spread * 1.6, X0 + 0.2, X1 - 0.2); const y = lerp(CFLY + 0.6, top, Math.min(1, life * 1.6)); return P(X, y, (s[2] - 0.5) * Math.min(2.6, 0.4 + life * 2.4)); });
  fill(AGENT, agt * 0.55, s => { const w = Math.sin(time * 0.7 + s[3] * 6) * 0.08; return P(lerp(X0 + 0.2, X1 - 0.2, s[0]), lerp(bot, top, s[1]) + w, (s[2] - 0.5) * 2.6); });
}
// Löschmittel-Leitungen und Rauchmelder des Modells (Gruppe fire)
function showFire(on) { E.G.fire.visible = !!on; }

/* ---------- Lecke Säure (Fall «Leaking package») ---------- */
const LEAK = (function () {
  const m = mesh(new T.CircleGeometry(0.42, 40), new T.MeshStandardMaterial({ color: lin('#8fb3c9'), roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.7, depthWrite: false }), null);
  m.rotation.x = -Math.PI / 2; m.renderOrder = 5; m.visible = false; scene.add(m);
  const drops = [0, 1, 2].map(() => mesh(new T.SphereGeometry(0.025, 10, 8), m.material, scene)); drops.forEach(d => { d.visible = false; });
  return { m, drops };
})();

/* ---------- Koffer mit Gaskartusche (Fall «Undeclared dangerous goods») ---------- */
const BAG = (function () {
  const g = new T.Group(); ACF.add(g);
  const shell = mesh(new T.BoxGeometry(0.62, 0.42, 0.28), new T.MeshStandardMaterial({ color: lin('#c0392b'), roughness: 0.5, transparent: true, opacity: 0.45, depthWrite: false }), g, [0, 0.21, 0]);
  mesh(new T.BoxGeometry(0.2, 0.04, 0.04), mStd('#222', { roughness: 0.5 }), g, [0, 0.45, 0]);
  const can = mesh(new T.CylinderGeometry(0.055, 0.055, 0.16, 20), mStd('#2a56b8', { roughness: 0.35, metalness: 0.5 }), g, [0.12, 0.13, 0]);
  mesh(new T.CylinderGeometry(0.02, 0.03, 0.04, 12), mStd('#c9ced4', { metalness: 1, roughness: 0.3 }), can, [0, 0.1, 0]);
  void shell;
  g.position.copy(P(33.3, CFLY + 0.02, -0.25)); g.visible = false;
  return { g, can };
})();
