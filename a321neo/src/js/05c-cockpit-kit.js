/* ====================== COCKPIT: WERKZEUG FÜR BEDIENFELDER ======================
   Ein Bedienfeld ist eine Fläche (W x H in m) mit eigener Canvas-Textur, gezeichnet in Millimetern
   (x nach rechts, y nach unten, Ursprung oben links). Tasten, Drehknöpfe und Kippschalter entstehen
   zusätzlich als 3D-Körper. Deren UV-Koordinaten kommen aus der Lage auf der Fläche, so liegt die
   gezeichnete Beschriftung genau auf den Kappen. Lokale Achsen: X nach rechts, Y nach oben, Z aus der Fläche.
   Die Fläche kann eben sein oder einem Streckenzug folgen (Instrumentenbrett, Blendschutz). */
const FONT_P = '"Barlow Condensed", "Arial Narrow", Arial, sans-serif';
const PANC = '#5d6c7a', PAND = '#4a5662', GLC = '#23272c', LGD = '#eef1f3', DIM = '#5f666e';
const LB = '#3cb2ff', LG = '#38e070', LA = '#ffa21f', LR = '#ff3b30', LW = '#f4f6f8';
const TXK = LOW ? 0.62 : 1;
const pfont = (sz, w) => (w || 600) + ' ' + sz + 'px ' + FONT_P;

/* Der Pilotenplatz ist in der früheren Lage konstruiert und sitzt als Ganzes 74 cm weiter vorne (Frontscheibe nach dem Airbus-Bild).
   Lokale Koordinaten = Welt minus CKDX. Rumpfmasse fragt man mit ckW und ckY an der lokalen Station ab; Teile an der Rückwand bleiben
   an ihrem Platz in der Welt und bekommen deshalb RW dazu. */
const CKDX = -0.74, RW = -CKDX;
const ckW = (x, y, ins) => halfW(x + CKDX, y, ins), ckY = (x, z) => yOfZ(x + CKDX, z, true);
c = comp({
  id: 'cockpit', name: 'Cockpit', cat: 'Kabine und Fracht', ata: '31', color: 0x5b6b7c, clip: true, cast: true, recv: true, anchor: [2.4, 1.0, 0.85],
  text: 'Zwei Piloten fliegen mit Sidesticks statt Steuerhörnern; die Eingaben gehen an die Flugsteuerrechner (Fly-by-Wire). Sechs gleiche Bildschirme zeigen Fluglage (PFD), Navigation (ND) und in der Mitte die Systemüberwachung ECAM mit Triebwerksanzeige und Systemseiten. Auf der Blendschutzleiste liegen die Autopilot-Bedieneinheit (FCU) und die EFIS-Bedienfelder, auf dem Mittelsockel Schubhebel, Klappen- und Störklappenhebel, Trimmräder und die Eingabegeräte des Flugmanagementsystems (MCDU), über den Köpfen das Überkopfpaneel mit den Systemschaltern. Nach dem Prinzip des dunklen Cockpits leuchtet dort nur, was vom Normalzustand abweicht. Anzeigen, Hebel und Leuchttasten im Modell folgen dem Zustand des Flugzeugs.',
  facts: [['Besatzung', '2 Piloten, 2 Beobachtersitze'], ['Anzeigen', '6 Bildschirme (2 PFD, 2 ND, 2 ECAM) und ein Bereitschaftsinstrument'], ['Steuerung', 'Sidesticks, Fly-by-Wire'], ['Schubhebel', 'ohne Motor, feste Rasten (CL, FLX/MCT, TOGA)'], ['Tür', 'gepanzert, mit Zugangskontrolle']],
  parts: ['Instrumentenbrett', 'Bildschirme', 'Blendschutz mit FCU', 'Mittelsockel', 'Schubhebel', 'MCDU', 'Überkopfpaneel', 'Sidesticks', 'Pilotensitze', 'Cockpittür']
});
c.g.position.x = CKDX;
const CKM = {
  S: c.m(0x56646f, { metal: 0.1, rough: 0.7 }), SD: c.m(0x434e58, { metal: 0.1, rough: 0.75 }), G: c.m(0x202428, { metal: 0.05, rough: 0.86 }),
  BZ: c.m(0x1b1e22, { metal: 0.3, rough: 0.45 }), MET: c.m(0xc3c9cf, { metal: 0.9, rough: 0.28 }), BLK: c.m(0x16191c, { metal: 0.15, rough: 0.5 }),
  GRIP: c.m(0x2a2e33, { metal: 0.1, rough: 0.55 }), RED: c.m(0xd4231c, { metal: 0.05, rough: 0.45 }), WH: c.m(0xdfe3e6, { metal: 0.05, rough: 0.5 }),
  GLASS: c.m(0x05080b, { metal: 0, rough: 0.12, op: 0.16, side: T.FrontSide, env: 1.2 })
};
const CK = { mov: {}, lit: {} };
const ckReg = (o, key, v) => { (o[key] = o[key] || []).push(v); };

function uvLoc(g, P) {
  const p = g.attributes.position, a = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { a[i * 2] = p.getX(i) / P.W; a[i * 2 + 1] = p.getY(i) / P.H; }
  g.setAttribute('uv', new T.BufferAttribute(a, 2)); return g;
}
function Panel(W, H, ppm, bg) {
  const P = { W, H, WM: W * 1000, HM: H * 1000, items: [] };
  const cw = Math.max(8, Math.round(P.WM * ppm * TXK)), ch = Math.max(8, Math.round(P.HM * ppm * TXK));
  P.cv = document.createElement('canvas'); P.cv.width = cw; P.cv.height = ch; P.k = cw / P.WM;
  const x = P.x = P.cv.getContext('2d'); x.scale(cw / P.WM, ch / P.HM);
  x.fillStyle = bg || PANC; x.fillRect(0, 0, P.WM, P.HM); x.textBaseline = 'middle'; x.lineCap = 'round'; x.lineJoin = 'round';
  P.plane = (O, u, v) => stripOf(P, [O.clone(), O.clone().addScaledVector(u, W)], [O.clone().addScaledVector(v, H), O.clone().addScaledVector(u, W).addScaledVector(v, H)]);
  return P;
}
/* Fläche entlang zweier Streckenzüge (Unter- und Oberkante, gleiche Punktzahl) */
function stripOf(P, bot, top) {
  const s = [0]; for (let i = 1; i < bot.length; i++) s.push(s[i - 1] + (bot[i].distanceTo(bot[i - 1]) + top[i].distanceTo(top[i - 1])) / 2);
  const k = P.W / s[s.length - 1]; for (let i = 0; i < s.length; i++) s[i] *= k;
  P.s = s; P.bot = bot; P.top = top;
  P.seg = X => { let i = 0; while (i < s.length - 2 && X > s[i + 1]) i++; return i; };
  P.pt = (X, Y) => { const i = P.seg(X), f = (X - s[i]) / (s[i + 1] - s[i]); const b = bot[i].clone().lerp(bot[i + 1], f), t = top[i].clone().lerp(top[i + 1], f); return b.lerp(t, Y / P.H); };
  P.frameAt = (X, Y) => {
    const i = P.seg(X), u = bot[i + 1].clone().sub(bot[i]).normalize();
    const v = top[i].clone().add(top[i + 1]).sub(bot[i]).sub(bot[i + 1]); v.addScaledVector(u, -v.dot(u)).normalize();
    const n = V().crossVectors(u, v), p = P.pt(X, Y);
    return new T.Matrix4().makeBasis(u, v, n).setPosition(p.addScaledVector(u, -X).addScaledVector(v, -Y));
  };
  return P;
}
/* Fläche an der Cockpitwand beschneiden: je Zeile wird X auf den Bereich innerhalb der Verkleidung begrenzt */
function clipPlate(P, rows, ins) {
  const Ys = range(0, P.H, rows || 6), inW = (X, Y) => { const p = P.pt(X, Y); return Math.abs(p.z) <= ckW(p.x, p.y, ins == null ? 0.072 : ins); };
  const lim = Ys.map(Y => [0, P.W].map(e => { let a = P.W / 2, b = e; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (inW(m, Y)) a = m; else b = m; } return a; }));
  const Xs = uniq(P.s.concat(range(0, P.W, Math.max(1, Math.ceil(P.W / 0.05))))), cx = (X, Y) => { const l = lim[Ys.indexOf(Y)]; return clamp(X, l[0], l[1]); };
  return gridGeo(Xs, Ys, (X, Y) => P.pt(cx(X, Y), Y).toArray(), { uv: (X, Y) => [cx(X, Y) / P.W, Y / P.H] });
}
const plateGeo = (P, d) => gridGeo(uniq(P.s.concat(range(0, P.W, Math.max(1, Math.ceil(P.W / (d || 0.25)))))), [0, P.H], (X, Y) => P.pt(X, Y).toArray(), { uv: (X, Y) => [X / P.W, Y / P.H] });
/* 3D-Teil vormerken: kind base | lit | met | blk | grip | red | wh | bz | dyn */
function pItem(P, g, X, Y, kind, ex) { if (kind === 'base' || kind === 'lit' || (ex && ex.uv)) uvLoc(g, P); P.items.push(Object.assign({ g, X, Y, kind }, ex || {})); return g; }
function buildPanel(P, name, o) {
  o = o || {};
  if (!P.mB) {
    const t = P.tex = new T.CanvasTexture(P.cv); t.encoding = T.sRGBEncoding; t.anisotropy = MAXANI;
    P.mB = c.m(0xffffff, { map: t, metal: 0.04, rough: o.rough || 0.64 });
    P.mL = c.m(0xffffff, { map: t, metal: 0, rough: 0.35 }); P.mL.emissiveMap = t; P.mL.emissive = new T.Color(0xffffff); P.mL.emissiveIntensity = 1.15;
  }
  const L = { base: [o.plate === false ? null : (P.plateG ? P.plateG() : plateGeo(P))], lit: [], met: [], blk: [], grip: [], red: [], wh: [], bz: [] };
  const MM = { base: P.mB, lit: P.mL, met: CKM.MET, blk: CKM.BLK, grip: CKM.GRIP, red: CKM.RED, wh: CKM.WH, bz: CKM.BZ };
  P.items.forEach(it => {
    const M = P.frameAt(it.X, it.Y);
    if (it.kind !== 'dyn') { L[it.kind].push(it.g.clone().applyMatrix4(M)); return; }
    if (it.type === 'light') {
      const m = P.mL.clone(); m.userData.on = 0; c.add(it.g.clone().applyMatrix4(M), m, null, name, { cast: false }); ckReg(CK.lit, it.key, m); setLit(m, false); return;
    }
    if (it.type === 'tex') { c.add(it.g.clone().applyMatrix4(M), it.m, null, name, { cast: false }); return; }
    /* bewegliches Teil: äussere Gruppe trägt Lage auf der Fläche und Drehpunkt, innere Gruppe dreht bzw. verschiebt */
    const og = new T.Group(); og.matrixAutoUpdate = false; og.matrix.copy(M).multiply(new T.Matrix4().makeTranslation(it.px, it.py, it.pz || 0)); c.g.add(og);
    const ig = new T.Group(); og.add(ig);
    (it.parts || [[it.g, it.m || 'met']]).forEach(pp => c.add(pp[0], MM[pp[1]] || pp[1], ig, name, { cast: false }));
    ckReg(CK.mov, it.key, ig); if (it.init) it.init(ig);
  });
  Object.keys(L).forEach(k => { const list = L[k].filter(Boolean); if (list.length) c.add(merge(list), MM[k], null, name, { cast: k === 'base' && !o.noCast }); });
}
function setLit(m, on) { if (m.userData.on === on) return; m.userData.on = on; m.color.setScalar(on ? 1 : 0.3); m.emissiveIntensity = on ? 1.25 : 0; }

/* ---------- Zeichenhilfen (Millimeter) ---------- */
function ptx(P, s, x, y, sz, col, al, w, font) { const c2 = P.x; c2.font = (w || 600) + ' ' + sz + 'px ' + (font || FONT_P); c2.fillStyle = col || LGD; c2.textAlign = al || 'center'; c2.fillText(s, x, y); }
function pln(P, pts, col, lw) { const c2 = P.x; c2.strokeStyle = col || LGD; c2.lineWidth = lw || 0.6; c2.beginPath(); pts.forEach((p, i) => i ? c2.lineTo(p[0], p[1]) : c2.moveTo(p[0], p[1])); c2.stroke(); }
function prr(c2, x, y, w, h, r) { c2.beginPath(); c2.moveTo(x + r, y); c2.arcTo(x + w, y, x + w, y + h, r); c2.arcTo(x + w, y + h, x, y + h, r); c2.arcTo(x, y + h, x, y, r); c2.arcTo(x, y, x + w, y, r); c2.closePath(); }
function shade(P, fn, blur, a) { const c2 = P.x; c2.save(); c2.shadowColor = 'rgba(0,0,0,' + (a || 0.62) + ')'; c2.shadowBlur = (blur || 2.2) * P.k; c2.shadowOffsetY = 0.7 * P.k; fn(c2); c2.restore(); }
function noise(P, x, y, w, h, n, a) { const c2 = P.x; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { c2.fillStyle = r() < 0.5 ? 'rgba(255,255,255,' + a + ')' : 'rgba(0,0,0,' + a + ')'; c2.fillRect(x + r() * w, y + r() * h, 0.5 + r() * 1.2, 0.5 + r() * 1.2); } }
/* Modulplatte mit Schrauben, Kantenlicht und Überschrift */
function mod(P, x, y, w, h, title, o) {
  o = o || {}; const c2 = P.x;
  c2.fillStyle = o.col || PANC; c2.fillRect(x, y, w, h);
  c2.fillStyle = 'rgba(255,255,255,0.10)'; c2.fillRect(x, y, w, 0.8); c2.fillRect(x, y, 0.8, h);
  c2.fillStyle = 'rgba(0,0,0,0.34)'; c2.fillRect(x, y + h - 0.8, w, 0.8); c2.fillRect(x + w - 0.8, y, 0.8, h);
  if (!o.ns) [[x + 3.2, y + 3.2], [x + w - 3.2, y + 3.2], [x + 3.2, y + h - 3.2], [x + w - 3.2, y + h - 3.2]].forEach(p => { c2.fillStyle = '#38424c'; c2.beginPath(); c2.arc(p[0], p[1], 1.4, 0, TAU); c2.fill(); c2.strokeStyle = '#9aa6b0'; c2.lineWidth = 0.35; c2.beginPath(); c2.moveTo(p[0] - 0.9, p[1] - 0.4); c2.lineTo(p[0] + 0.9, p[1] + 0.4); c2.stroke(); });
  if (title) {
    const ts = o.ts || 4, ty = y + (o.ty || 5.5); ptx(P, title, x + w / 2, ty, ts, LGD, 'center', 700);
    if (o.tl !== false) { c2.font = pfont(ts, 700); const tw = c2.measureText(title).width; if (w > tw + 24) { pln(P, [[x + 7, ty], [x + w / 2 - tw / 2 - 2.5, ty]], LGD, 0.45); pln(P, [[x + w / 2 + tw / 2 + 2.5, ty], [x + w - 7, ty]], LGD, 0.45); } }
  }
}
/* Airbus-Leuchttaste: zwei Leuchtfelder (oben, unten). o.t / o.b: Text; o.tc / o.bc: Farbe;
   o.tl / o.bl: leuchtet immer; o.tk / o.bk: Schlüssel für Zustandsanzeige */
function pb(P, x, y, o) {
  o = o || {}; const k = P.pbS || 1, h0 = o.h || 13, w = (o.w || 13) * k, h = h0 * k, c2 = P.x, fs = (o.fs || Math.min(3.1, (o.w || 13) / 4.3)) * k;
  shade(P, q => { q.fillStyle = '#0c0e10'; q.fillRect(x - w / 2 - 0.8, y - h / 2 - 0.8, w + 1.6, h + 1.6); });
  if (o.lens) { c2.fillStyle = o.lens; c2.fillRect(x - w / 2 + 0.9, y - h / 2 + 0.9, w - 1.8, h - 1.8); }
  c2.strokeStyle = '#2a2e33'; c2.lineWidth = 0.5; c2.strokeRect(x - w / 2 + 0.6, y - h / 2 + 0.6, w - 1.2, h - 1.2);
  if (o.lab) { const ld = o.ld || 3.0; ptx(P, o.lab, x, ld < 0 ? y + h / 2 + (-ld - h0) : y - h / 2 - ld, o.ls || 2.9, LGD, 'center', 700); }
  if (o.guard) { c2.strokeStyle = o.guard === true ? '#c92a22' : o.guard; c2.lineWidth = 0.9; c2.strokeRect(x - w / 2 - 2.6, y - h / 2 - 2.6, w + 5.2, h + 5.2); }
  const half = (txt, col, lit, key, dy) => {
    const yy = y + dy * h / 4;
    if (txt) {
      if (txt === '|') { c2.fillStyle = lit || key ? col : DIM; c2.fillRect(x - w * 0.28, yy - 0.7, w * 0.56, 1.4); }
      else ptx(P, txt, x, yy + 0.2, o.big ? fs * 1.25 : fs, o.ink ? (o.ink === true ? LGD : o.ink) : lit || key ? col : DIM, 'center', 700);
    }
    const d = (o.d || 4) / 1000, g = new T.BoxGeometry(w / 1000, h / 2000, d); g.translate(x / 1000, P.H - yy / 1000, d / 2);
    pItem(P, g, x / 1000, P.H - yy / 1000, key ? 'dyn' : lit ? 'lit' : 'base', key ? { type: 'light', key, uv: true } : null);
  };
  half(o.t, o.tc || LA, o.tl, o.tk, -1); half(o.b, o.bc || LW, o.bl, o.bk, 1);
}
/* Drehknopf mit Zeiger, Skalenmarken und Schürze */
function knob(P, x, y, r, o) {
  o = o || {}; const c2 = P.x;
  if (o.marks) o.marks.forEach(m => { const a = (m[0] - 90) * D2R, r0 = r * 1.22 + 1.2; pln(P, [[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * (r0 + 2.4), y + Math.sin(a) * (r0 + 2.4)]], LGD, 0.55); if (m[1]) ptx(P, m[1], x + Math.cos(a) * (r0 + 4 + (o.mo || 3.6)), y + Math.sin(a) * (r0 + 4 + (o.mo || 3.6)), o.ms || 2.7, LGD, 'center', 600); });
  shade(P, q => { q.fillStyle = '#111316'; q.beginPath(); q.arc(x, y, r * 1.24 + 0.6, 0, TAU); q.fill(); });
  const g = c2.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r); g.addColorStop(0, o.col ? o.col[0] : '#3a3f45'); g.addColorStop(1, o.col ? o.col[1] : '#15171a'); c2.fillStyle = g; c2.beginPath(); c2.arc(x, y, r * 0.93, 0, TAU); c2.fill();
  c2.strokeStyle = 'rgba(255,255,255,0.18)'; c2.lineWidth = 0.4; c2.beginPath(); c2.arc(x, y, r * 0.93, 0, TAU); c2.stroke();
  if (o.ptr !== false) { const a = ((o.a || 0) - 90) * D2R; pln(P, [[x + Math.cos(a) * r * 0.2, y + Math.sin(a) * r * 0.2], [x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.86]], '#f5f7f8', Math.max(0.6, r * 0.15)); }
  if (o.lab) ptx(P, o.lab, x, y - r * 1.24 - (o.marks ? 10.5 : 3.8), o.ls || 3.0, LGD, 'center', 700);
  const h = (o.h || Math.max(5, r * 1.0)) / 1000, R = r / 1000, X = x / 1000, Y = P.H - y / 1000;
  pItem(P, merge([cyl(R * 1.24, R * 1.28, 0.0024, 'z', X, Y, 0.0012, 24), cyl(R * 0.98, R, h, 'z', X, Y, 0.0024 + h / 2, 24)]), X, Y, 'base');
  if (o.inner) pItem(P, cyl(R * 0.55, R * 0.58, h * 0.6, 'z', X, Y, 0.0024 + h + h * 0.3, 18), X, Y, 'base');
}
/* Kippschalter, wahlweise mit Schlüssel für Zustandsstellung (pos: 1 oben, 0 Mitte, -1 unten) */
function tog(P, x, y, o) {
  o = o || {}; const fs = o.fs || 2.7;
  if (o.up) ptx(P, o.up, x, y - 9.2, fs, LGD, 'center', 600); if (o.dn) ptx(P, o.dn, x, y + 9.4, fs, LGD, 'center', 600); if (o.mid) ptx(P, o.mid, x + 7, y, fs, LGD, 'left', 600);
  if (o.lab) ptx(P, o.lab, x, y - (o.up ? 15.5 : 9), o.ls || 2.9, LGD, 'center', 700);
  shade(P, q => { q.fillStyle = '#8a939b'; q.beginPath(); q.arc(x, y, 4.2, 0, TAU); q.fill(); }, 1.6);
  P.x.fillStyle = '#262a2e'; P.x.beginPath(); P.x.arc(x, y, 2.2, 0, TAU); P.x.fill();
  const X = x / 1000, Y = P.H - y / 1000;
  pItem(P, cyl(0.0036, 0.0040, 0.004, 'z', X, Y, 0.002, 12), X, Y, 'met');
  const lev = merge([cyl(0.0011, 0.0017, 0.015, 'z', 0, 0, 0.0075, 8), sph(0.0022, 0, 0, 0.0155, 1, 1, 1.25, 10, 8)]);
  if (o.key) pItem(P, lev, X, Y, 'dyn', { type: 'mov', key: o.key, px: X, py: Y, pz: 0.004, m: 'met', init: g => { g.rotation.x = -(o.pos || 0) * 0.5; } });
  else { lev.rotateX(-(o.pos == null ? 1 : o.pos) * 0.5); lev.translate(X, Y, 0.004); pItem(P, lev, X, Y, 'met'); }
}
/* Leuchtfenster (Frequenzen, Ziffern) */
function lcd(P, x, y, w, h, s, col, o) {
  o = o || {}; const c2 = P.x; c2.fillStyle = '#050706'; c2.fillRect(x - w / 2, y - h / 2, w, h);
  c2.strokeStyle = '#1d2125'; c2.lineWidth = 0.8; c2.strokeRect(x - w / 2 - 0.4, y - h / 2 - 0.4, w + 0.8, h + 0.8);
  if (s) ptx(P, s, x + (o.dx || 0), y + 0.3, o.fs || h * 0.62, col || LG, o.al || 'center', 500, MONO);
  const g = new T.PlaneGeometry(w / 1000, h / 1000); g.translate(x / 1000, P.H - y / 1000, 0.0003);
  pItem(P, g, x / 1000, P.H - y / 1000, o.key ? 'dyn' : 'lit', o.key ? { type: 'light', key: o.key, uv: true } : null);
}
/* Zeiger- oder Zifferblatt nur als Bild */
function gaugeFace(P, x, y, r, o) {
  o = o || {}; const c2 = P.x; shade(P, q => { q.fillStyle = '#0b0c0d'; q.beginPath(); q.arc(x, y, r + 1.6, 0, TAU); q.fill(); });
  c2.fillStyle = '#050505'; c2.beginPath(); c2.arc(x, y, r, 0, TAU); c2.fill();
  for (let i = 0; i < (o.n || 12); i++) { const a = i / (o.n || 12) * TAU; pln(P, [[x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78], [x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92]], LGD, i % 3 ? 0.5 : 0.9); }
  (o.hands || []).forEach(h => { const a = (h[0] - 90) * D2R; pln(P, [[x, y], [x + Math.cos(a) * r * h[1], y + Math.sin(a) * r * h[1]]], h[2] || LGD, h[3] || 0.9); });
}

/* Taste mit aufgedruckter Beschriftung (MCDU, ECAM-Bedienfeld) */
function key(P, x, y, w, h, s, o) {
  o = o || {}; const c2 = P.x;
  shade(P, q => { q.fillStyle = o.col || '#1b1e22'; prr(q, x - w / 2, y - h / 2, w, h, 1.1); q.fill(); }, 1.3, 0.7);
  c2.strokeStyle = 'rgba(255,255,255,0.13)'; c2.lineWidth = 0.4; prr(c2, x - w / 2 + 0.4, y - h / 2 + 0.4, w - 0.8, h - 0.8, 0.9); c2.stroke();
  if (s) ptx(P, s, x, y + 0.3, o.fs || Math.min(h * 0.44, w / Math.max(2.0, s.length * 0.52)), o.tc || LGD, 'center', 600);
  const d = (o.d || 3.2) / 1000, g = new T.BoxGeometry(w / 1000, h / 1000, d); g.translate(x / 1000, P.H - y / 1000, d / 2);
  pItem(P, g, x / 1000, P.H - y / 1000, 'base');
}
/* Schlitz für Hebel */
function slot(P, x, y0, y1, w) { shade(P, q => { q.fillStyle = '#08090a'; prr(q, x - w / 2, y0, w, y1 - y0, w / 2); q.fill(); }, 1.5, 0.8); }
