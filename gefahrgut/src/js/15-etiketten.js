// Kennzeichen (Gefahrzettel und Abfertigungskennzeichen) als Zeichnung auf einer 2D-Leinwand. Gebraucht für die Packstücke im Bild,
// die Etikettenwand auf dem Vorfeld und die Knöpfe im Reiter Labels. Formen nach ICAO TI 5;3 bzw. IATA DGR 7.3 (Farben, Teilung,
// Zahl in der unteren Ecke), Bildzeichen frei nachgezeichnet. drawLabel(g, k, cx, cy, s): s = Breite der Raute (Ecke zu Ecke).
const LBL = (function () {
  const F = '"Inter", "Helvetica Neue", Arial, sans-serif';
  const COL = { red: '#e0262b', green: '#139a4a', blue: '#1d5fb8', yellow: '#f7d117', orange: '#f28c1c', black: '#111', white: '#fff' };
  function dia(g, cx, cy, h) { g.beginPath(); g.moveTo(cx, cy - h); g.lineTo(cx + h, cy); g.lineTo(cx, cy + h); g.lineTo(cx - h, cy); g.closePath(); }
  function txt(g, t, x, y, px, c, w) { g.fillStyle = c || COL.black; g.font = (w || 800) + ' ' + px + 'px ' + F; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y); }
  /* ---------- Bildzeichen ---------- */
  function flame(g, x, y, r, c) {
    g.fillStyle = c; g.beginPath();
    g.moveTo(x + 0.05 * r, y - r);
    g.bezierCurveTo(x + 0.3 * r, y - 0.62 * r, x + 0.78 * r, y - 0.36 * r, x + 0.62 * r, y + 0.22 * r);
    g.bezierCurveTo(x + 0.55 * r, y + 0.56 * r, x + 0.3 * r, y + 0.72 * r, x, y + 0.72 * r);
    g.bezierCurveTo(x - 0.36 * r, y + 0.72 * r, x - 0.64 * r, y + 0.5 * r, x - 0.62 * r, y + 0.16 * r);
    g.bezierCurveTo(x - 0.6 * r, y - 0.16 * r, x - 0.42 * r, y - 0.3 * r, x - 0.36 * r, y - 0.6 * r);
    g.bezierCurveTo(x - 0.22 * r, y - 0.4 * r, x - 0.16 * r, y - 0.26 * r, x - 0.12 * r, y - 0.12 * r);
    g.bezierCurveTo(x - 0.12 * r, y - 0.45 * r, x - 0.06 * r, y - 0.72 * r, x + 0.05 * r, y - r);
    g.fill();
    // Sockel wie im Zeichen
    g.fillRect(x - 0.78 * r, y + 0.8 * r, 1.56 * r, 0.12 * r);
  }
  function skull(g, x, y, r, c, bg) {
    g.save(); g.translate(x, y); g.fillStyle = c; g.strokeStyle = c; g.lineCap = 'round';
    // gekreuzte Knochen
    for (const s of [1, -1]) {
      g.save(); g.rotate(s * 0.62); g.fillRect(-0.95 * r, 0.22 * r, 1.9 * r, 0.17 * r);
      for (const e of [-1, 1]) for (const k of [-1, 1]) { g.beginPath(); g.arc(e * 0.95 * r, 0.3 * r + k * 0.08 * r, 0.12 * r, 0, Math.PI * 2); g.fill(); }
      g.restore();
    }
    // Schädel
    g.beginPath(); g.ellipse(0, -0.3 * r, 0.52 * r, 0.48 * r, 0, 0, Math.PI * 2); g.fill();
    g.fillRect(-0.3 * r, -0.05 * r, 0.6 * r, 0.32 * r);
    g.fillStyle = bg; g.beginPath(); g.arc(-0.2 * r, -0.28 * r, 0.14 * r, 0, Math.PI * 2); g.arc(0.2 * r, -0.28 * r, 0.14 * r, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(0, -0.12 * r); g.lineTo(-0.06 * r, 0.02 * r); g.lineTo(0.06 * r, 0.02 * r); g.fill();
    for (let i = -2; i <= 2; i++) g.fillRect(i * 0.1 * r - 0.02 * r, 0.12 * r, 0.04 * r, 0.16 * r);
    g.restore();
  }
  function bomb(g, x, y, r, c) {
    g.save(); g.translate(x, y); g.fillStyle = c; g.strokeStyle = c;
    g.beginPath(); g.arc(0, 0.12 * r, 0.36 * r, 0, Math.PI * 2); g.fill();
    // Splitter und Strahlen
    g.lineWidth = 0.07 * r; g.lineCap = 'round';
    for (let i = 0; i < 11; i++) {
      const a = -Math.PI * 0.95 + i * Math.PI * 0.19, r0 = 0.5 * r, r1 = (i % 2 ? 0.78 : 0.95) * r;
      g.beginPath(); g.moveTo(Math.cos(a) * r0, 0.12 * r + Math.sin(a) * r0); g.lineTo(Math.cos(a) * r1, 0.12 * r + Math.sin(a) * r1); g.stroke();
    }
    for (const [a, d] of [[-2.2, 0.62], [-0.9, 0.66], [0.25, 0.62], [2.9, 0.6]]) { g.save(); g.translate(Math.cos(a) * d * r, 0.12 * r + Math.sin(a) * d * r); g.rotate(a); g.fillRect(-0.06 * r, -0.04 * r, 0.12 * r, 0.08 * r); g.restore(); }
    g.restore();
  }
  function cylinder(g, x, y, r, c) {
    g.fillStyle = c;
    const w = 0.42 * r, top = y - 0.75 * r, bot = y + 0.78 * r;
    g.beginPath(); g.moveTo(x - w / 2, bot); g.lineTo(x - w / 2, top + w / 2); g.arc(x, top + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w / 2, bot); g.closePath(); g.fill();
    g.fillRect(x - 0.07 * r, top - 0.2 * r, 0.14 * r, 0.22 * r); g.fillRect(x - 0.2 * r, top - 0.26 * r, 0.4 * r, 0.08 * r);
  }
  function flameCircle(g, x, y, r, c) {
    flame(g, x, y - 0.18 * r, 0.82 * r, c);
    g.strokeStyle = c; g.lineWidth = 0.12 * r; g.beginPath(); g.arc(x, y + 0.6 * r, 0.32 * r, 0, Math.PI * 2); g.stroke();
  }
  function trefoil(g, x, y, r, c) {
    g.fillStyle = c; g.beginPath(); g.arc(x, y, 0.2 * r, 0, Math.PI * 2); g.fill();
    for (const a of [Math.PI / 2, Math.PI * 7 / 6, Math.PI * 11 / 6]) { g.beginPath(); g.arc(x, y, r, a - Math.PI / 6, a + Math.PI / 6); g.arc(x, y, 0.32 * r, a + Math.PI / 6, a - Math.PI / 6, true); g.closePath(); g.fill(); }
  }
  // Biogefährdung: auf einer eigenen Leinwand zeichnen und ausschneiden
  let BIO = null;
  function bio(g, x, y, r, c) {
    if (!BIO) {
      BIO = document.createElement('canvas'); BIO.width = BIO.height = 256; const b = BIO.getContext('2d'), R0 = 128;
      b.fillStyle = '#000';
      for (const a of [-Math.PI / 2, Math.PI / 6, Math.PI * 5 / 6]) { b.beginPath(); b.arc(R0 + Math.cos(a) * 44, R0 + Math.sin(a) * 44, 52, 0, Math.PI * 2); b.fill(); }
      b.lineWidth = 12; b.beginPath(); b.arc(R0, R0, 52, 0, Math.PI * 2); b.stroke();
      b.globalCompositeOperation = 'destination-out';
      for (const a of [-Math.PI / 2, Math.PI / 6, Math.PI * 5 / 6]) { b.beginPath(); b.arc(R0 + Math.cos(a) * 62, R0 + Math.sin(a) * 62, 38, 0, Math.PI * 2); b.fill(); }
      b.beginPath(); b.arc(R0, R0, 15, 0, Math.PI * 2); b.fill();
      b.lineWidth = 7; for (const a of [-Math.PI / 2, Math.PI / 6, Math.PI * 5 / 6]) { b.beginPath(); b.moveTo(R0, R0); b.lineTo(R0 + Math.cos(a) * 34, R0 + Math.sin(a) * 34); b.stroke(); }
    }
    g.drawImage(BIO, x - r, y - r, 2 * r, 2 * r);
    void c;
  }
  function corrosive(g, x, y, r) {
    g.save(); g.translate(x, y); g.fillStyle = COL.black; g.strokeStyle = COL.black; g.lineWidth = 0.09 * r;
    // zwei Reagenzgläser, die ausgiessen
    for (const s of [-1, 1]) {
      g.save(); g.translate(s * 0.48 * r, -0.62 * r); g.rotate(s * -0.9);
      g.beginPath(); g.moveTo(-0.11 * r, -0.36 * r); g.lineTo(-0.11 * r, 0.24 * r); g.arc(0, 0.24 * r, 0.11 * r, Math.PI, 0, true); g.lineTo(0.11 * r, -0.36 * r); g.stroke();
      g.restore();
      for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(s * (0.3 - 0.02 * i) * r, (-0.38 + 0.18 * i) * r, 0.05 * r, 0, Math.PI * 2); g.fill(); }
    }
    // links eine Hand, rechts ein Metallstück, beide angefressen
    g.fillRect(-0.72 * r, 0.06 * r, 0.6 * r, 0.16 * r);
    for (let i = 0; i < 4; i++) g.fillRect(-0.72 * r + i * 0.14 * r, 0.22 * r, 0.1 * r, 0.22 * r);
    g.beginPath(); g.moveTo(0.12 * r, 0.06 * r); g.lineTo(0.78 * r, 0.06 * r); g.lineTo(0.78 * r, 0.36 * r); g.lineTo(0.5 * r, 0.36 * r); g.lineTo(0.42 * r, 0.2 * r); g.lineTo(0.34 * r, 0.36 * r); g.lineTo(0.12 * r, 0.36 * r); g.closePath(); g.fill();
    g.restore();
  }
  function battery(g, x, y, r, c) {
    g.save(); g.translate(x, y); g.fillStyle = c; g.strokeStyle = c; g.lineWidth = 0.07 * r;
    for (let i = 0; i < 3; i++) { const bx = -0.75 * r + i * 0.42 * r, by = -0.15 * r + (i === 2 ? 0.08 * r : 0); g.save(); g.translate(bx, by); if (i === 2) g.rotate(0.35); g.strokeRect(0, -0.22 * r, 0.34 * r, 0.5 * r); g.fillRect(0.1 * r, -0.3 * r, 0.14 * r, 0.08 * r); g.restore(); }
    flame(g, 0.62 * r, -0.12 * r, 0.32 * r, c);
    g.restore();
  }
  /* ---------- Rauten ---------- */
  // Grundfläche: eine Farbe, obere/untere Hälfte oder Streifen
  function base(g, cx, cy, h, top, bot, stripes) {
    g.save(); dia(g, cx, cy, h); g.clip();
    g.fillStyle = top; g.fillRect(cx - h, cy - h, 2 * h, 2 * h);
    if (bot) { g.fillStyle = bot; g.fillRect(cx - h, cy, 2 * h, h); }
    if (stripes) { g.fillStyle = stripes.c; const n = stripes.n, w = 2 * h / (2 * n + 1); for (let i = 0; i < n; i++) g.fillRect(cx - h + w * (2 * i + 1), cy - h, w, stripes.half ? h : 2 * h); }
    g.restore();
  }
  function border(g, cx, cy, h, c) { g.save(); dia(g, cx, cy, h * 0.9); g.lineWidth = Math.max(1, h * 0.022); g.strokeStyle = c || COL.black; g.stroke(); g.restore(); }
  function outer(g, cx, cy, h) { g.save(); dia(g, cx, cy, h); g.lineWidth = Math.max(1, h * 0.012); g.strokeStyle = 'rgba(0,0,0,.35)'; g.stroke(); g.restore(); }
  function num(g, t, cx, cy, h, c) { txt(g, t, cx, cy + h * 0.72, h * 0.25, c); }
  function words(g, t, cx, cy, h, c, y) { txt(g, t, cx, cy + h * (y == null ? 0.26 : y), h * 0.095, c, 800); }
  function drawLabel(g, k, cx, cy, s) {
    const h = s / 2, sy = cy - h * 0.4, sr = h * 0.34, B = COL.black, W = COL.white;
    if (k === 'CAO' || k === 'LIB' || k === 'UP' || k === 'HEAT') return drawRect(g, k, cx, cy, s);
    switch (k) {
      case '1': base(g, cx, cy, h, COL.orange); bomb(g, cx, sy, sr * 1.1, B); words(g, '1.1D', cx, cy, h, B, 0.24); num(g, '1', cx, cy, h); break;
      case '1.4S': base(g, cx, cy, h, COL.orange); txt(g, '1.4', cx, cy - h * 0.38, h * 0.44, B); txt(g, 'S', cx, cy + h * 0.32, h * 0.2, B); num(g, '1', cx, cy, h); break;
      case '2.1': base(g, cx, cy, h, COL.red); flame(g, cx, sy, sr, B); words(g, 'FLAMMABLE GAS', cx, cy, h, B); num(g, '2', cx, cy, h); break;
      case '2.2': base(g, cx, cy, h, COL.green); cylinder(g, cx, sy, sr, B); words(g, 'NON-FLAMMABLE GAS', cx, cy, h, B); num(g, '2', cx, cy, h); break;
      case '2.3': base(g, cx, cy, h, W); skull(g, cx, sy, sr, B, W); words(g, 'TOXIC GAS', cx, cy, h, B); num(g, '2', cx, cy, h); break;
      case '3': base(g, cx, cy, h, COL.red); flame(g, cx, sy, sr, B); words(g, 'FLAMMABLE LIQUID', cx, cy, h, B); num(g, '3', cx, cy, h); break;
      case '4.1': base(g, cx, cy, h, W, null, { c: COL.red, n: 7 }); flame(g, cx, sy, sr, B); num(g, '4', cx, cy, h); break;
      case '4.2': base(g, cx, cy, h, W, COL.red); flame(g, cx, sy, sr, B); num(g, '4', cx, cy, h); break;
      case '4.3': base(g, cx, cy, h, COL.blue); flame(g, cx, sy, sr, W); words(g, 'DANGEROUS WHEN WET', cx, cy, h, W); num(g, '4', cx, cy, h, W); break;
      case '5.1': base(g, cx, cy, h, COL.yellow); flameCircle(g, cx, sy, sr, B); words(g, 'OXIDIZER', cx, cy, h, B, 0.3); num(g, '5.1', cx, cy, h); break;
      case '5.2': base(g, cx, cy, h, COL.red, COL.yellow); flame(g, cx, sy, sr, B); words(g, 'ORGANIC PEROXIDE', cx, cy, h, B, 0.24); num(g, '5.2', cx, cy, h); break;
      case '6.1': base(g, cx, cy, h, W); skull(g, cx, sy, sr, B, W); words(g, 'TOXIC', cx, cy, h, B); num(g, '6', cx, cy, h); break;
      case '6.2': base(g, cx, cy, h, W); bio(g, cx, sy, sr * 1.05, B); words(g, 'INFECTIOUS SUBSTANCE', cx, cy, h, B, 0.2); txt(g, 'In case of damage or leakage', cx, cy + h * 0.33, h * 0.06, B, 600); txt(g, 'notify Public Health Authority', cx, cy + h * 0.41, h * 0.06, B, 600); num(g, '6', cx, cy, h); break;
      case '7I': case '7II': case '7III': {
        const yel = k !== '7I'; base(g, cx, cy, h, yel ? COL.yellow : W, W); trefoil(g, cx, cy - h * 0.48, h * 0.26, B);
        const n = k === '7I' ? 1 : k === '7II' ? 2 : 3;
        txt(g, 'RADIOACTIVE', cx - h * 0.1, cy + h * 0.06, h * 0.12, B);
        for (let i = 0; i < n; i++) g.fillStyle = COL.red, g.fillRect(cx + h * 0.4 + i * h * 0.06, cy - h * 0.02, h * 0.035, h * 0.16);
        txt(g, 'CONTENTS ........', cx, cy + h * 0.24, h * 0.06, B, 600); txt(g, 'ACTIVITY ........', cx, cy + h * 0.32, h * 0.06, B, 600);
        if (yel) { g.strokeStyle = B; g.lineWidth = h * 0.012; g.strokeRect(cx - h * 0.2, cy + h * 0.38, h * 0.4, h * 0.13); txt(g, 'TRANSPORT INDEX', cx, cy + h * 0.445, h * 0.045, B, 700); }
        num(g, '7', cx, cy + h * 0.04, h);
        break;
      }
      case '8': base(g, cx, cy, h, W, B); corrosive(g, cx, sy + h * 0.06, sr * 1.3); words(g, 'CORROSIVE', cx, cy, h, W, 0.18); num(g, '8', cx, cy, h, W); border(g, cx, cy, h, B); g.save(); dia(g, cx, cy, h * 0.9); g.clip(); g.lineWidth = Math.max(1, h * 0.022); g.strokeStyle = W; g.beginPath(); g.moveTo(cx - h * 0.9, cy + 0.01 * h); g.lineTo(cx, cy + h * 0.9); g.lineTo(cx + h * 0.9, cy + 0.01 * h); g.stroke(); g.restore(); outer(g, cx, cy, h); return;
      case '9': base(g, cx, cy, h, W, null, { c: B, n: 7, half: true }); num(g, '9', cx, cy, h); g.fillStyle = B; g.fillRect(cx - h * 0.08, cy + h * 0.86, h * 0.16, h * 0.02); break;
      case '9A': base(g, cx, cy, h, W, null, { c: B, n: 7, half: true }); battery(g, cx, cy + h * 0.32, h * 0.4, B); num(g, '9', cx, cy + h * 0.06, h); break;
      default: base(g, cx, cy, h, '#ccc');
    }
    border(g, cx, cy, h, k === '4.3' ? W : B); outer(g, cx, cy, h);
  }
  /* ---------- Abfertigungskennzeichen (Rechtecke) ---------- */
  function drawRect(g, k, cx, cy, s) {
    const w = s * 0.86, hh = s * 0.74, x = cx - w / 2, y = cy - hh / 2, B = COL.black;
    g.save();
    if (k === 'CAO') {
      g.fillStyle = COL.orange; g.fillRect(x, y, w, hh); g.strokeStyle = B; g.lineWidth = s * 0.01; g.strokeRect(x + s * 0.02, y + s * 0.02, w - s * 0.04, hh - s * 0.04);
      // Flugzeug von oben mit Packstück
      g.save(); g.translate(cx - w * 0.2, cy - hh * 0.1); g.fillStyle = B; const r = s * 0.16;
      g.beginPath(); g.ellipse(0, 0, r * 0.12, r, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.moveTo(-r * 0.95, r * 0.15); g.lineTo(0, -r * 0.25); g.lineTo(r * 0.95, r * 0.15); g.lineTo(r * 0.95, r * 0.3); g.lineTo(0, r * 0.05); g.lineTo(-r * 0.95, r * 0.3); g.fill();
      g.beginPath(); g.moveTo(-r * 0.4, r * 0.9); g.lineTo(0, r * 0.7); g.lineTo(r * 0.4, r * 0.9); g.lineTo(r * 0.4, r); g.lineTo(-r * 0.4, r); g.fill();
      g.restore();
      g.fillStyle = B; g.fillRect(cx + w * 0.04, cy - hh * 0.28, w * 0.3, hh * 0.32);
      txt(g, 'CARGO AIRCRAFT ONLY', cx, cy + hh * 0.22, s * 0.065, B, 900); txt(g, 'FORBIDDEN IN PASSENGER AIRCRAFT', cx, cy + hh * 0.35, s * 0.04, B, 800);
    } else if (k === 'LIB') {
      g.fillStyle = COL.red; g.fillRect(x, y, w, hh);
      g.save(); g.beginPath(); g.rect(x, y, w, hh); g.clip(); g.fillStyle = '#fff'; for (let i = -10; i < 30; i++) { g.save(); g.translate(x + i * s * 0.05, y); g.rotate(0.6); g.fillRect(0, -s, s * 0.022, s * 3); g.restore(); } g.restore();
      g.fillStyle = '#fff'; g.fillRect(x + s * 0.06, y + s * 0.06, w - s * 0.12, hh - s * 0.12);
      battery(g, cx - w * 0.1, cy - hh * 0.12, s * 0.17, B); txt(g, 'UN3481', cx, cy + hh * 0.14, s * 0.06, B, 800); txt(g, 'Tel. +41 44 000 00 00', cx, cy + hh * 0.27, s * 0.04, B, 600);
    } else if (k === 'UP') {
      g.fillStyle = '#fff'; g.fillRect(x + w * 0.15, y, w * 0.7, hh); g.strokeStyle = B; g.lineWidth = s * 0.008; g.strokeRect(x + w * 0.15, y, w * 0.7, hh);
      g.fillStyle = COL.red;
      for (const dx of [-0.13, 0.13]) { const ax = cx + dx * w; g.beginPath(); g.moveTo(ax, y + hh * 0.12); g.lineTo(ax + w * 0.1, y + hh * 0.36); g.lineTo(ax + w * 0.035, y + hh * 0.36); g.lineTo(ax + w * 0.035, y + hh * 0.74); g.lineTo(ax - w * 0.035, y + hh * 0.74); g.lineTo(ax - w * 0.035, y + hh * 0.36); g.lineTo(ax - w * 0.1, y + hh * 0.36); g.closePath(); g.fill(); }
      g.fillRect(cx - w * 0.26, y + hh * 0.82, w * 0.52, hh * 0.05);
    } else if (k === 'HEAT') {
      g.fillStyle = '#fff'; g.fillRect(x, y, w, hh); g.strokeStyle = COL.red; g.lineWidth = s * 0.03; g.strokeRect(x + s * 0.02, y + s * 0.02, w - s * 0.04, hh - s * 0.04);
      g.fillStyle = COL.red; g.beginPath(); g.arc(cx, cy - hh * 0.12, s * 0.08, 0, Math.PI * 2); g.fill(); g.strokeStyle = COL.red; g.lineWidth = s * 0.02;
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.beginPath(); g.moveTo(cx + Math.cos(a) * s * 0.11, cy - hh * 0.12 + Math.sin(a) * s * 0.11); g.lineTo(cx + Math.cos(a) * s * 0.16, cy - hh * 0.12 + Math.sin(a) * s * 0.16); g.stroke(); }
      g.strokeStyle = B; g.lineWidth = s * 0.03; g.beginPath(); g.moveTo(cx - s * 0.2, cy - hh * 0.36); g.lineTo(cx + s * 0.2, cy + hh * 0.12); g.stroke();
      txt(g, 'KEEP AWAY FROM HEAT', cx, cy + hh * 0.32, s * 0.055, COL.red, 900);
    }
    g.restore();
  }
  // Einzelnes Bild eines Kennzeichens (für Knöpfe und das grosse Bild im Menü)
  const cache = {};
  function url(k, px) { const id = k + '@' + px; if (cache[id]) return cache[id]; const c = document.createElement('canvas'); c.width = c.height = px; drawLabel(c.getContext('2d'), k, px / 2, px / 2, px * 0.96); return (cache[id] = c.toDataURL()); }
  return { drawLabel, url, COL, FONT: F };
})();
