// Aus dem Modell Bird Strike (vogelschlag/src/js/35-flughafen.js).
// Flughafen in schön: Terminal mit Glasfassade (nachts beleuchtet), Fluggastbrücken, vier A321neo am Gate (aus Dejans Modell,
// zu wenigen Zeichenaufrufen zusammengebacken), Bodenfahrzeuge, Vorfeld-Markierungen, Flutlichtmasten, Hangars mit Bogendach,
// Rollhalte-Schilder. Alles am Boden in der Welt-Gruppe.

/* ---------- Hilfen ---------- */
// Weicher Kontaktschatten unter Gebäuden und Flugzeugen (die Sonnen-Schattenkarte reicht nur ums eigene Flugzeug)
const softTex = cnvT(128, 128, x => { x.fillStyle = 'rgba(0,0,0,0)'; x.fillRect(0, 0, 128, 128); x.filter = 'blur(14px)'; x.fillStyle = 'rgba(0,0,0,0.55)'; x.fillRect(30, 30, 68, 68); x.filter = 'none'; }, false);
const softMat = new T.MeshBasicMaterial({ map: softTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -24, toneMapped: false });
function softShadow(x, z, w, d, k) { const m = new T.Mesh(new T.PlaneGeometry(w * 1.75, d * 1.75), k ? softMat.clone() : softMat); if (k) m.material.opacity = k; m.rotation.x = -Math.PI / 2; m.position.set(x + w * 0.08, 0.06, z - d * 0.06); m.renderOrder = 5; airport.add(m); return m; }
// Ein Objekt mit vielen Teilen zu je einem Netz pro Material zusammenbacken (für die geparkten Flugzeuge)
function bakeStatic(root) {
  root.updateMatrixWorld(true);
  // relativ zum Elternteil: die eigene Drehung und Lage des Modells bleiben drin
  const inv = root.parent ? new T.Matrix4().copy(root.parent.matrixWorld).invert() : new T.Matrix4(), rel = new T.Matrix4(), by = new Map();
  const vis = o => { for (let p = o; p && p !== root.parent; p = p.parent) if (!p.visible) return false; return true; };
  root.traverse(o => {
    if (!o.isMesh || Array.isArray(o.material) || !vis(o)) return;
    const m = o.material; if (m.blending === T.AdditiveBlending || (m.transparent && m.opacity < 0.05)) return;
    let g = o.geometry; if (!g.attributes.position) return;
    g = g.index ? g.toNonIndexed() : g.clone(); if (!g.attributes.normal) g.computeVertexNormals();
    rel.multiplyMatrices(inv, o.matrixWorld); g.applyMatrix4(rel);
    if (!by.has(m)) by.set(m, []); by.get(m).push(g);
  });
  const out = new T.Group();
  for (const [m, list] of by) {
    let n = 0; for (const g of list) n += g.attributes.position.count;
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), UV = new Float32Array(n * 2); let o3 = 0, o2 = 0;
    for (const g of list) { const c = g.attributes.position.count; P.set(g.attributes.position.array.subarray(0, c * 3), o3); N.set(g.attributes.normal.array.subarray(0, c * 3), o3);
      if (g.attributes.uv) UV.set(g.attributes.uv.array.subarray(0, c * 2), o2); o3 += c * 3; o2 += c * 2; g.dispose(); }
    const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.BufferAttribute(P, 3)); bg.setAttribute('normal', new T.BufferAttribute(N, 3)); bg.setAttribute('uv', new T.BufferAttribute(UV, 2));
    const me = new T.Mesh(bg, m); me.castShadow = true; me.receiveShadow = true; out.add(me);
  }
  return out;
}

/* ---------- Terminal ---------- */
const TERM = { x: 1150, z: RW.twZ - 267, w: 640, d: 40, front: RW.twZ - 247 };   // Vorderkante 437 m links der Pistenachse
const facadeTex = cnvT(512, 128, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8fa7c0'); g.addColorStop(0.45, '#4d6580'); g.addColorStop(1, '#23303f'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(255,255,255,${0.03 + rnd() * 0.06})`; x.fillRect(rnd() * w, 0, 8 + rnd() * 40, h); }
  x.fillStyle = '#161d26'; for (let i = 0; i <= 16; i++) x.fillRect(i * 32 - 1.5, 0, 3, h); x.fillRect(0, 0, w, 5); x.fillRect(0, 62, w, 4); x.fillRect(0, h - 5, w, 5);
});
const facadeN = cnvT(512, 128, (x, w, h) => {
  x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 16; i++) for (const [y0, y1] of [[5, 62], [66, 123]]) { const k = rnd(); x.fillStyle = k < 0.2 ? '#2a2012' : k < 0.7 ? '#b98a4a' : '#d9b27a'; x.fillRect(i * 32 + 1.5, y0, 29, y1 - y0); }
});
[facadeTex, facadeN].forEach(t => { t.wrapS = T.RepeatWrapping; t.repeat.set(TERM.w / 64, 1); });
const FAC = mS(0xffffff, { map: facadeTex, emissiveMap: facadeN, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.18, metalness: 0.35, envMapIntensity: 1 });
{
  const g = airport, { x, z, w, d } = TERM, wall = mS(0x77726a), roof = mS(0x3a3e43, { roughness: 0.9 }); WINTER.mats.push([roof, 0.8]); const _r0 = 0, trim = mS(0xb7bbc0, { roughness: 0.5, metalness: 0.3 });
  box(g, w, 14, d, wall, x, 0, z);
  const f = new T.Mesh(new T.PlaneGeometry(w - 8, 11.5), FAC); f.position.set(x, 7.2, TERM.front + 0.08); g.add(f);
  const fb = new T.Mesh(new T.PlaneGeometry(w - 8, 11.5), FAC); fb.rotation.y = Math.PI; fb.position.set(x, 7.2, z - d / 2 - 0.08); g.add(fb);
  box(g, w + 6, 1.4, d + 6, trim, x, 14, z);             // Dachrand, leicht auskragend
  box(g, w - 30, 0.3, d - 6, roof, x, 15.4, z);
  box(g, w * 0.7, 5, 22, wall, x - 20, 15.4, z - 4);      // Oberes Geschoss mit Glasband
  const f2 = new T.Mesh(new T.PlaneGeometry(w * 0.7 - 4, 3.6), FAC); f2.position.set(x - 20, 17.9, z + 7.08); g.add(f2);
  box(g, w * 0.7 + 3, 0.8, 25, trim, x - 20, 20.4, z - 4);
  for (let i = 0; i < 10; i++) box(g, 8 + rnd() * 8, 2.6, 6 + rnd() * 5, mS(0x8d9399, { metalness: 0.4, roughness: 0.5 }), x - 230 + i * 50 + rnd() * 10, 21.2, z - 4 + (rnd() - 0.5) * 8);
  // Vordach über der Vorfahrt auf der Landseite
  box(g, w * 0.5, 0.8, 12, trim, x, 6, z - d / 2 - 6);
  softShadow(x, z, w, d, 0.9);
}

const JET = { down: null, up: null };   // A321neo zusammengebacken: am Boden (auch auf dem Vorfeld) und im Flug
/* ---------- Standplätze mit Flugzeugen, Brücken und Fahrzeugen ---------- */
const STANDS = [900, 1040, 1260, 1400];
const STAND_Z = TERM.front + 29;                         // Mitte des geparkten Flugzeugs (Nase 8 m vor dem Terminal)
{
  const g = airport;
  // Markierungen: gelbe Einfahrlinie mit Haltebalken, rote Sicherheitslinien
  const red = flat(0xb8322a, 5, { roughness: 0.8 });
  let q = [], qr = [];
  const noseGearZ = STAND_Z - 16.3;
  for (const sx of STANDS) {
    sg(q, sx, RW.twZ - 11.5, sx, noseGearZ, 0.32);
    rc(q, sx - 2.6, sx + 2.6, noseGearZ - 0.35, noseGearZ + 0.15);
    for (const sd of [-1, 1]) rc(qr, sx + sd * 26 - 0.18, sx + sd * 26 + 0.18, TERM.front + 1, STAND_Z + 26);
  }
  rc(qr, 780, 1520, STAND_Z + 26, STAND_Z + 26.35);
  g.add(quads(q, RM.yel, 0.025, 0.012)); g.add(quads(qr, red, 0.025, 0.012));
  // Flugzeuge
  let jet = null;
  try { if (A321) { jet = JET.down = bakeStatic(A321.ROOT); } } catch (e) { console.warn('bake', e); }
  STANDS.forEach((sx, i) => {
    const j = jet ? jet.clone() : makeJet(41.5, '#2f6fe4');
    j.rotation.y = Math.PI / 2; j.position.set(sx, 0, STAND_Z); g.add(j);
    const sh = new T.Mesh(new T.PlaneGeometry(40, 36), new T.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -20, toneMapped: false }));
    sh.rotation.x = -Math.PI / 2; sh.rotation.z = Math.PI / 2; sh.position.set(sx + 2, 0.07, STAND_Z - 1); sh.renderOrder = 5; g.add(sh);
  });
  // Fluggastbrücke: Rotunde am Terminal, Tunnel, Kabine an der vorderen linken Tür
  const bm = mS(0x9aa1a8, { roughness: 0.45, metalness: 0.4 }), bg = mS(0x2a3440, { roughness: 0.3, metalness: 0.3 }), wheel = mS(0x1c1f22);
  for (const sx of STANDS) {
    const r0 = V(sx - 15, 0, TERM.front + 3), door = V(sx - 3.4, 0, STAND_Z - 17.2);
    const rot = new T.Mesh(new T.CylinderGeometry(2.6, 2.6, 4.2, 16), bm); rot.position.set(r0.x, 4.6, r0.z); rot.castShadow = true; g.add(rot);
    const leg0 = new T.Mesh(new T.CylinderGeometry(0.7, 0.7, 2.6, 10), bm); leg0.position.set(r0.x, 1.3, r0.z); g.add(leg0);
    const dir = door.clone().sub(r0), L = dir.length() - 3.2, ang = Math.atan2(dir.x, dir.z), hEnd = 3.5;
    const tun = new T.Group(); tun.position.set(r0.x, 0, r0.z); tun.rotation.y = ang; g.add(tun);
    const tb = new T.Mesh(new T.BoxGeometry(2.9, 2.9, L), bm); tb.position.set(0, (4.6 + hEnd) / 2, L / 2 + 2); tb.rotation.x = Math.atan2(4.6 - hEnd, L); tb.castShadow = true; tun.add(tb);
    const gl = new T.Mesh(new T.BoxGeometry(2.95, 0.9, L * 0.9), bg); gl.position.copy(tb.position); gl.position.y += 0.4; gl.rotation.x = tb.rotation.x; tun.add(gl);
    const cab = new T.Mesh(new T.BoxGeometry(3.6, 3.1, 3.2), bm); cab.position.set(0, hEnd, L + 3.4); cab.castShadow = true; tun.add(cab);
    for (const sd of [-1, 1]) { const lg = new T.Mesh(new T.BoxGeometry(0.35, hEnd - 1.4, 0.35), bm); lg.position.set(sd * 1.1, (hEnd - 1.4) / 2, L * 0.72); tun.add(lg); const wh = new T.Mesh(new T.CylinderGeometry(0.45, 0.45, 0.4, 12), wheel); wh.rotation.z = Math.PI / 2; wh.position.set(sd * 1.1, 0.45, L * 0.72); tun.add(wh); }
    softShadow(r0.x + dir.x * 0.5, r0.z + dir.z * 0.5, 4, L, 0.5);
  }
  // Bodenfahrzeuge: Schlepper, Gepäckband, Gepäckwagen, Tankwagen, Catering
  const wht = mS(0xe9ecef, { roughness: 0.5 }), yel = mS(0xf2b705, { roughness: 0.5 }), dk = mS(0x23272c, { roughness: 0.7 }), blu = mS(0x2563eb, { roughness: 0.5 });
  const veh = (x, z, w, h, d, m, ry) => { const o = new T.Group(); o.position.set(x, 0, z); o.rotation.y = ry || 0; g.add(o);
    const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.y = 0.45 + h / 2; b.castShadow = true; o.add(b);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const wh = new T.Mesh(new T.CylinderGeometry(0.38, 0.38, 0.3, 10), dk); wh.rotation.x = Math.PI / 2; wh.position.set(sx * w * 0.32, 0.38, sz * (d / 2)); o.add(wh); }
    return o; };
  STANDS.forEach((sx, i) => {
    const t = veh(sx + 0.3, STAND_Z - 26.5, 2.2, 1.1, 4.2, yel); const c = new T.Mesh(new T.BoxGeometry(1.6, 1, 1.2), dk); c.position.set(0, 2.1, -1.2); t.add(c);   // Schlepper vor dem Bugrad
    const bl = veh(sx + 4.6, STAND_Z + 6, 1.8, 0.9, 7, wht, 0.15); const belt = new T.Mesh(new T.BoxGeometry(1.2, 0.25, 8), dk); belt.position.set(0, 2.0, 1.2); belt.rotation.x = -0.24; bl.add(belt);
    for (let k = 0; k < 3; k++) { const cart = veh(sx + 11 + k * 0.2, STAND_Z + 10 + k * 4.2, 1.6, 1.3, 3.2, k % 2 ? wht : mS(0xc9ced4)); }
    if (i === 1 || i === 3) { const ft = veh(sx + 13, STAND_Z - 6, 2.5, 2.4, 9, wht, Math.PI / 2 + 0.1); const cb = new T.Mesh(new T.BoxGeometry(2.5, 1.8, 2.4), blu); cb.position.set(0, 1.4, 5.4); ft.add(cb); }
    if (i === 0 || i === 2) { const ct = veh(sx - 9, STAND_Z + 12, 2.4, 3.2, 6.5, wht, 0.6); }
  });
  // Flutlichtmasten mit Lichtkegeln am Boden (nachts)
  const poolTex = cnvT(128, 128, x => { const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,214,150,0.55)'); gr.addColorStop(0.5, 'rgba(255,200,130,0.22)'); gr.addColorStop(1, 'rgba(255,190,120,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); }, false);
  const poolMat = new T.MeshBasicMaterial({ map: poolTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -7, polygonOffsetUnits: -28 });
  const ML = [], mm = mS(0x9aa0a6, { metalness: 0.5, roughness: 0.4 });
  for (const mx of [830, 970, 1150, 1330, 1470]) {
    const mz = RW.twZ - 20; const p = new T.Mesh(new T.CylinderGeometry(0.35, 0.55, 32, 8), mm); p.position.set(mx, 16, mz); p.castShadow = true; g.add(p);
    const hd = new T.Mesh(new T.BoxGeometry(5, 1.2, 1.4), mm); hd.position.set(mx, 32.4, mz - 0.4); g.add(hd);
    for (let k = -2; k <= 2; k++) ML.push([mx + k * 1.1, 32, mz - 1.2, 0xffe0b0]);
    const pool = new T.Mesh(new T.PlaneGeometry(150, 150), poolMat); pool.rotation.x = -Math.PI / 2; pool.position.set(mx, 0.08, mz - 75); pool.renderOrder = 7; pool.userData.night = true; g.add(pool);
  }
  const ml = pts(ML, glowMat(3, 2, 12)); ml.userData.night = true; g.add(ml);
}

/* ---------- Hangars mit Bogendach und Werkstatt ---------- */
const ribTex = cnvT(256, 64, (x, w, h) => { x.fillStyle = '#aeb5bd'; x.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 8) { x.fillStyle = 'rgba(40,46,54,0.45)'; x.fillRect(i, 0, 2, h); x.fillStyle = 'rgba(255,255,255,0.25)'; x.fillRect(i + 3, 0, 1, h); } for (let i = 0; i < 30; i++) { x.fillStyle = `rgba(60,50,40,${rnd() * 0.08})`; x.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 20, 2 + rnd() * 30); } });
ribTex.wrapS = ribTex.wrapT = T.RepeatWrapping;
const doorTex = cnvT(512, 64, (x, w, h) => { x.fillStyle = '#c3cbd3'; x.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 6) { x.fillStyle = 'rgba(30,40,52,0.35)'; x.fillRect(i, 0, 1.5, h); } x.fillStyle = '#2b3440'; for (let i = 0; i <= 8; i++) x.fillRect(i * w / 8 - 2, 0, 4, h); x.fillStyle = '#3b6fd0'; x.fillRect(0, 0, w, 5); });
{
  const g = airport;
  function hangar(cx, cz, W, D, Hw, rise, open) {
    const o = new T.Group(); o.position.set(cx, 0, cz); g.add(o);
    const wallT = ribTex.clone(); wallT.needsUpdate = true; wallT.repeat.set(D / 16, 1);
    const wm = mS(0x6d7680, { map: wallT, roughness: 0.6, metalness: 0.25 });
    for (const sd of [-1, 1]) { const s = new T.Mesh(new T.PlaneGeometry(D, Hw), wm); s.rotation.y = sd * Math.PI / 2; s.position.set(sd * W / 2, Hw / 2, 0); s.castShadow = true; o.add(s); }
    // Bogendach (Kreisbogen über die ganze Breite)
    const a = Math.asin(Math.min(0.99, (W / 2) / ((W * W / 4 + rise * rise) / (2 * rise)))), R = (W * W / 4 + rise * rise) / (2 * rise);
    const roofT = ribTex.clone(); roofT.needsUpdate = true; roofT.repeat.set(W / 10, D / 50);
    const rm = mS(0x5c656e, { map: roofT, roughness: 0.42, metalness: 0.45, side: T.DoubleSide }); WINTER.mats.push([rm, 0.75, new T.Color(1.6, 1.65, 1.75)]);
    const rg = new T.CylinderGeometry(R, R, D, 64, 1, true, -a, 2 * a); const r = new T.Mesh(rg, rm); r.rotation.x = -Math.PI / 2; r.position.y = Hw - R * Math.cos(a); r.castShadow = true; o.add(r);
    // Stirnwände: oben Bogenfeld, unten Tore (vorne, ein Tor offen) und Wand (hinten)
    const sh = new T.Shape(); sh.moveTo(-W / 2, Hw); for (let i = 0; i <= 40; i++) { const t = -a + 2 * a * i / 40; sh.lineTo(R * Math.sin(t), Hw - R * Math.cos(a) + R * Math.cos(t)); } sh.lineTo(W / 2, Hw);
    const gm = mS(0x7a838c, { map: wallT, roughness: 0.6, metalness: 0.25, side: T.DoubleSide });
    for (const sd of [-1, 1]) { const ge = new T.Mesh(new T.ShapeGeometry(sh), gm); ge.position.z = sd * D / 2; o.add(ge); }
    const back = new T.Mesh(new T.PlaneGeometry(W, Hw), wm); back.rotation.y = Math.PI; back.position.set(0, Hw / 2, -D / 2); o.add(back);
    const dT = doorTex.clone(); dT.needsUpdate = true; dT.wrapS = T.RepeatWrapping; dT.repeat.set(W / 80, 1);
    const dm = mS(0x8d96a0, { map: dT, roughness: 0.5, metalness: 0.3 });
    const ow = open ? W * 0.3 : 0;
    const door = new T.Mesh(new T.PlaneGeometry(W - ow, Hw), dm); door.position.set(ow / 2, Hw / 2, D / 2 + 0.05); o.add(door);
    if (open) { const inn = new T.Mesh(new T.PlaneGeometry(ow, Hw), mS(0x0e1114, { roughness: 1 })); inn.position.set(-W / 2 + ow / 2, Hw / 2, D / 2 - 6); o.add(inn);
      const fl = new T.Mesh(new T.PlaneGeometry(ow, 6), mS(0x4b4f54)); fl.rotation.x = -Math.PI / 2; fl.position.set(-W / 2 + ow / 2, 0.05, D / 2 - 3); o.add(fl);
      const lamp = pts([...Array(6)].map((_, k) => [cx - W / 2 + 4 + k * (ow - 8) / 5, Hw - 1.5, cz + D / 2 - 7, 0xfff3dc]), glowMat(2, 1.5, 8)); lamp.userData.night = true; g.add(lamp); }
    softShadow(cx, cz, W, D, 0.85);
    return o;
  }
  hangar(300, RW.twZ - 150, 120, 80, 14, 11, true);
  hangar(470, RW.twZ - 150, 90, 70, 12, 8, false);
  // Werkstatt- und Feuerwehrgebäude
  box(g, 60, 8, 24, mS(0x8a5a44), 640, 0, RW.twZ - 140); box(g, 62, 0.8, 26, mS(0x3a3e43), 640, 8, RW.twZ - 140);
  { const fd = new T.Mesh(new T.PlaneGeometry(56, 6), mS(0xffffff, { map: doorTex })); fd.position.set(640, 3.2, RW.twZ - 127.9); g.add(fd); }
  softShadow(640, RW.twZ - 140, 60, 24, 0.7);
}

/* ---------- Rollhalteort-Schilder (rot mit weisser Schrift) ---------- */
{
  const tex = cnvT(256, 64, (x, w, h) => { x.fillStyle = '#c8102e'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '700 44px "Barlow Condensed", Arial Narrow, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('27 - 09', w / 2, h / 2 + 2); });
  const sm = mS(0xffffff, { map: tex, roughness: 0.6 }), leg = mS(0x6b7178);
  for (const xh of [-40, 700, 1500, RW.L + 40]) for (const sd of [-1, 1]) {
    const o = new T.Group(); o.position.set(xh + sd * 17, 0, -RW.H - 67); o.rotation.y = 0; airport.add(o);
    const b = new T.Mesh(new T.BoxGeometry(3.2, 0.8, 0.25), [leg, leg, leg, leg, sm, sm]); b.position.y = 1.0; o.add(b);
    for (const k of [-1, 1]) { const l = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 0.6, 6), leg); l.position.set(k * 1.2, 0.3, 0); o.add(l); }
  }
}
themeHooks.push(d => { FAC.emissiveIntensity = d ? 0.8 : 0; });
