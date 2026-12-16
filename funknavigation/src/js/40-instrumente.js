// Instrumente als 2D-Zeichnung im Bild (links unten): RMI, ADF (feste Rose), CDI mit OBS, HSI mit DME-Anzeige.
// Farben wie im Cockpit: VOR-Nadel grün (einfach), NDB-Nadel gelb (doppelt), Kurs magenta, Steuerkursmarke (Bug) türkis.
const instEl = $('#inst');
const ICOL = { vor: '#3ddc84', ndb: '#ffc233', crs: '#ff4fa3', bug: '#35d0e0', w: '#f3f6fa', dim: '#9aa6b6', face: '#0d1117', bez: '#2a2f37', flag: '#ff3b3b', lub: '#ff9f1a' };
let instKey = '';
function buildInst() {
  const k = S.inst.join(','); if (k === instKey) return; instKey = k;
  instEl.innerHTML = S.inst.map(n => `<figure class="ins" data-i="${n}"><canvas aria-label="${INSTS[n]}"></canvas><figcaption>${INSTS[n]}</figcaption></figure>`).join('');
  instEl.hidden = !S.inst.length; sizeInst();
}
function sizeInst() {
  const ph = matchMedia('(max-width:820px)').matches, n = Math.max(1, S.inst.length), dpr = Math.min(2, devicePixelRatio || 1);
  const sz = ph ? (n > 2 ? 86 : 104) : clamp(Math.round((stage.clientHeight - 90) / n - 22), 104, 170);
  stage.style.setProperty('--iw', (S.inst.length ? sz : -12) + 'px');
  instEl.querySelectorAll('canvas').forEach(c => { c.style.width = c.style.height = sz + 'px'; c.width = c.height = Math.round(sz * dpr); c._s = sz; c._d = dpr; });
}
function drawInst() {
  instEl.querySelectorAll('.ins').forEach(f => {
    const c = f.querySelector('canvas'), g = c.getContext('2d'), s = c._s; if (!s) return;
    g.setTransform(c._d, 0, 0, c._d, 0, 0); g.clearRect(0, 0, s, s);
    ({ rmi: drawRMI, adf: drawADF, cdi: drawCDI, hsi: drawHSI })[f.dataset.i](g, s);
  });
}
// Gehäuse und Zifferblatt; liefert Mitte und Radius. Mattes Metallgehäuse, Chromring, Zifferblatt mit leichtem Verlauf.
function bezel(g, s) {
  const r = s / 2, R = r * 0.88;
  let gr = g.createLinearGradient(0, 0, 0, s); gr.addColorStop(0, '#454c57'); gr.addColorStop(0.5, '#2a2f37'); gr.addColorStop(1, '#16191e');
  g.fillStyle = gr; rr(g, 1, 1, s - 2, s - 2, s * 0.13); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 1; rr(g, 1.5, 1.5, s - 3, s - 3, s * 0.13); g.stroke();
  gr = g.createLinearGradient(0, r - R * 1.08, 0, r + R * 1.08); gr.addColorStop(0, '#8b939e'); gr.addColorStop(0.45, '#2b3038'); gr.addColorStop(1, '#a7aeb8');
  g.fillStyle = gr; g.beginPath(); g.arc(r, r, R * 1.06, 0, TAU); g.fill();
  gr = g.createRadialGradient(r, r * 0.9, R * 0.1, r, r, R); gr.addColorStop(0, '#1c222b'); gr.addColorStop(1, '#07090c');
  g.fillStyle = gr; g.beginPath(); g.arc(r, r, R, 0, TAU); g.fill();
  for (const [x, y] of [[0.1, 0.1], [0.9, 0.1], [0.1, 0.9], [0.9, 0.9]]) screw(g, s * x, s * y, s * 0.026);
  return { c: r, R };
}
function screw(g, x, y, r) {
  const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); gr.addColorStop(0, '#9aa2ad'); gr.addColorStop(1, '#3a4049');
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = '#1b1f25'; g.lineWidth = Math.max(0.8, r * 0.3); g.beginPath(); g.moveTo(x - r * 0.6, y + r * 0.3); g.lineTo(x + r * 0.6, y - r * 0.3); g.stroke();
}
// Drehknopf in einer Ecke, mit Riffeln
function knob(g, x, y, r, col) {
  const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); gr.addColorStop(0, '#5d6570'); gr.addColorStop(1, '#14171b');
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 1; for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72); g.lineTo(x + Math.cos(a) * r * 0.96, y + Math.sin(a) * r * 0.96); g.stroke(); }
  if (col) { g.fillStyle = col; g.beginPath(); g.arc(x, y - r * 0.5, Math.max(1, r * 0.13), 0, TAU); g.fill(); }
}
// Glas: Spiegelung oben links und dunkler Rand innen
function glass(g, s) {
  const r = s / 2, R = r * 0.88;
  g.save(); g.beginPath(); g.arc(r, r, R, 0, TAU); g.clip();
  let gr = g.createRadialGradient(r, r, R * 0.75, r, r, R); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = gr; g.fillRect(0, 0, s, s);
  gr = g.createLinearGradient(r - R, r - R, r + R * 0.2, r + R * 0.2); gr.addColorStop(0, 'rgba(255,255,255,.16)'); gr.addColorStop(0.45, 'rgba(255,255,255,.04)'); gr.addColorStop(0.46, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.beginPath(); g.ellipse(r - R * 0.25, r - R * 0.35, R * 0.95, R * 0.6, -0.6, 0, TAU); g.fill();
  g.restore();
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
// Kompassrose: rot = Winkel (°) der Rose (0 = Nord oben), Zahlen alle 30°
function card(g, c, R, rot, small) {
  g.save(); g.translate(c, c); g.rotate(-rot * DEG);
  for (let a = 0; a < 360; a += 5) {
    const L = a % 30 === 0 ? 0.14 : a % 10 === 0 ? 0.1 : 0.06;
    g.save(); g.rotate(a * DEG); g.strokeStyle = ICOL.w; g.lineWidth = a % 10 === 0 ? 1.4 : 1; g.beginPath(); g.moveTo(0, -R * 0.97); g.lineTo(0, -R * (0.97 - L)); g.stroke(); g.restore();
  }
  g.fillStyle = ICOL.w; g.font = `700 ${Math.round(R * (small ? 0.17 : 0.2))}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let a = 0; a < 360; a += 30) {
    const t = { 0: 'N', 90: 'E', 180: 'S', 270: 'W' }[a] || String(a / 10);
    g.save(); g.rotate(a * DEG); g.fillText(t, 0, -R * 0.69); g.restore();
  }
  g.restore();
}
// Nadel: Winkel a (° auf dem Bildschirm, 0 = oben), einfach oder doppelt
function needle(g, c, R, a, col, dbl) {
  g.save(); g.translate(c, c); g.rotate(a * DEG); g.strokeStyle = col; g.fillStyle = col; g.lineCap = 'round';
  const w = Math.max(1.6, R * 0.035), head = () => { g.beginPath(); g.moveTo(0, -R * 0.86); g.lineTo(-R * 0.09, -R * 0.62); g.lineTo(R * 0.09, -R * 0.62); g.closePath(); g.fill(); };
  if (dbl) {
    g.lineWidth = w * 0.9; for (const o of [-R * 0.045, R * 0.045]) { g.beginPath(); g.moveTo(o, -R * 0.64); g.lineTo(o, R * 0.6); g.stroke(); }
    head(); g.beginPath(); g.moveTo(-R * 0.08, R * 0.6); g.lineTo(R * 0.08, R * 0.6); g.lineTo(R * 0.08, R * 0.82); g.lineTo(-R * 0.08, R * 0.82); g.stroke();
  } else {
    g.lineWidth = w; g.beginPath(); g.moveTo(0, -R * 0.64); g.lineTo(0, R * 0.84); g.stroke(); head();
    g.lineWidth = w * 0.8; g.beginPath(); g.moveTo(-R * 0.07, R * 0.84); g.lineTo(0, R * 0.74); g.lineTo(R * 0.07, R * 0.84); g.stroke();
  }
  g.restore();
}
function plane(g, c, R, col) {
  g.save(); g.translate(c, c); g.strokeStyle = col || ICOL.lub; g.lineWidth = Math.max(1.6, R * 0.04); g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, -R * 0.18); g.lineTo(0, R * 0.18); g.moveTo(-R * 0.17, -R * 0.02); g.lineTo(R * 0.17, -R * 0.02); g.moveTo(-R * 0.07, R * 0.15); g.lineTo(R * 0.07, R * 0.15); g.stroke(); g.restore();
}
function lubber(g, c, R) { g.fillStyle = ICOL.lub; g.beginPath(); g.moveTo(c, c - R * 0.99); g.lineTo(c - R * 0.07, c - R * 1.11); g.lineTo(c + R * 0.07, c - R * 1.11); g.closePath(); g.fill(); }
function tag(g, s, txt, col, x, y, al) { g.font = `700 ${Math.max(8, Math.round(s * 0.07))}px ${FONT}`; g.fillStyle = col; g.textAlign = al || 'left'; g.textBaseline = 'middle'; g.fillText(txt, x, y); }

function drawRMI(g, s) {
  const { c, R } = bezel(g, s), h = S.ac.hdg;
  card(g, c, R, h); lubber(g, c, R);
  needle(g, c, R, NAV.qdmN - h + NAV.wander, ICOL.ndb, true);
  needle(g, c, R, NAV.qdm - h, ICOL.vor, false);
  g.fillStyle = '#20262f'; g.beginPath(); g.arc(c, c, R * 0.06, 0, TAU); g.fill();
  glass(g, s);
  tag(g, s, 'VOR', ICOL.vor, s * 0.05, s * 0.955); tag(g, s, 'ADF', ICOL.ndb, s * 0.95, s * 0.955, 'right');
}
function drawADF(g, s) {
  const { c, R } = bezel(g, s);
  card(g, c, R, 0, true); plane(g, c, R * 0.9, ICOL.w);
  needle(g, c, R, NAV.rb, ICOL.ndb, false);
  g.fillStyle = '#20262f'; g.beginPath(); g.arc(c, c, R * 0.06, 0, TAU); g.fill();
  glass(g, s); knob(g, s * 0.1, s * 0.9, s * 0.07);
  tag(g, s, 'RB ' + r3(NAV.rb), ICOL.ndb, s * 0.95, s * 0.955, 'right');
}
// CDI: Rose zeigt den gewählten Kurs oben, Nadel 2° je Punkt, TO/FROM-Fenster, Flagge
function devDots(g, c, R, dev, flag, col) {
  const sp = R * 0.13;
  g.fillStyle = ICOL.w; for (let i = -5; i <= 5; i++) { if (!i) continue; g.beginPath(); g.arc(c + i * sp, c, Math.max(1.4, R * 0.028), 0, TAU); g.fill(); }
  g.strokeStyle = ICOL.w; g.lineWidth = 1.2; g.beginPath(); g.arc(c, c, R * 0.06, 0, TAU); g.stroke();
  const x = c + clamp(dev / 2, -5.4, 5.4) * sp;
  g.strokeStyle = col || ICOL.w; g.lineWidth = Math.max(2.2, R * 0.05); g.lineCap = 'round'; g.beginPath(); g.moveTo(x, c - R * 0.6); g.lineTo(x, c + R * 0.6); g.stroke();
  return x;
}
function drawCDI(g, s) {
  const { c, R } = bezel(g, s), C = NAV.cdi;
  card(g, c, R, S.obs, true);
  g.fillStyle = ICOL.lub; g.beginPath(); g.moveTo(c, c - R * 0.82); g.lineTo(c - R * 0.06, c - R * 0.95); g.lineTo(c + R * 0.06, c - R * 0.95); g.closePath(); g.fill();
  g.fillStyle = ICOL.face; g.beginPath(); g.arc(c, c, R * 0.6, 0, TAU); g.fill();
  devDots(g, c, R, C.dev, C.flag);
  // TO/FROM: Dreieck nach oben (TO) oder unten (FROM)
  if (!C.flag) {
    const up = C.to, y = c + (up ? -R * 0.3 : R * 0.3), d = up ? -1 : 1;
    g.fillStyle = ICOL.w; g.beginPath(); g.moveTo(c + R * 0.32, y + d * R * 0.1); g.lineTo(c + R * 0.22, y - d * R * 0.05); g.lineTo(c + R * 0.42, y - d * R * 0.05); g.closePath(); g.fill();
    tag(g, s, up ? 'TO' : 'FROM', ICOL.w, c + R * 0.32, y - d * R * 0.17, 'center');
  } else flagDraw(g, c - R * 0.45, c - R * 0.42, R, 'OFF');
  glass(g, s); knob(g, s * 0.1, s * 0.9, s * 0.075, ICOL.crs);
  tag(g, s, 'OBS ' + r3(S.obs), ICOL.crs, s * 0.19, s * 0.955);
}
function flagDraw(g, x, y, R, t) {
  g.save(); g.translate(x, y); const w = R * 0.42, h = R * 0.2; g.fillStyle = ICOL.flag; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#fff'; g.lineWidth = 2; g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); for (let i = -2; i < 8; i++) { g.beginPath(); g.moveTo(i * h * 0.7, h); g.lineTo(i * h * 0.7 + h, 0); g.stroke(); } g.restore();
  g.fillStyle = '#fff'; g.font = `800 ${Math.round(h * 0.7)}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, h / 2 + 1); g.restore();
}
// HSI: Rose dreht mit dem Steuerkurs; Kurspfeil, Ablagebalken und Punkte drehen mit dem Kurs; TO/FROM-Dreieck; DME und CRS
function drawHSI(g, s) {
  const { c, R } = bezel(g, s), h = S.ac.hdg, C = NAV.cdi;
  card(g, c, R, h, true); lubber(g, c, R);
  // Steuerkursmarke
  g.save(); g.translate(c, c); g.rotate((S.hdg - h) * DEG); g.fillStyle = ICOL.bug; g.fillRect(-R * 0.09, -R * 0.99, R * 0.18, R * 0.07); g.restore();
  g.save(); g.translate(c, c); g.rotate((S.obs - h) * DEG); g.translate(-c, -c);
  const sp = R * 0.11;
  g.fillStyle = ICOL.w; for (let i = -2; i <= 2; i++) { if (!i) continue; g.beginPath(); g.arc(c + i * sp * 2.2, c, Math.max(1.5, R * 0.03), 0, TAU); g.fill(); }
  g.strokeStyle = ICOL.crs; g.fillStyle = ICOL.crs; g.lineWidth = Math.max(2.4, R * 0.055); g.lineCap = 'butt';
  g.beginPath(); g.moveTo(c, c - R * 0.66); g.lineTo(c, c - R * 0.36); g.moveTo(c, c + R * 0.36); g.lineTo(c, c + R * 0.8); g.stroke();
  g.beginPath(); g.moveTo(c, c - R * 0.84); g.lineTo(c - R * 0.09, c - R * 0.64); g.lineTo(c + R * 0.09, c - R * 0.64); g.closePath(); g.fill();
  if (!C.flag) {
    const x = c + clamp(C.dev / 5, -2.25, 2.25) * sp * 2.2;   // 2 Punkte = 10°
    g.beginPath(); g.moveTo(x, c - R * 0.33); g.lineTo(x, c + R * 0.33); g.stroke();
    const d = C.to ? -1 : 1; g.fillStyle = ICOL.w; g.beginPath(); g.moveTo(c + R * 0.24, c + d * R * 0.24); g.lineTo(c + R * 0.16, c + d * R * 0.12); g.lineTo(c + R * 0.32, c + d * R * 0.12); g.closePath(); g.fill();
  }
  g.restore();
  plane(g, c, R * 0.85);
  if (C.flag) flagDraw(g, c - R * 0.62, c - R * 0.3, R * 0.85, 'NAV');
  glass(g, s); knob(g, s * 0.1, s * 0.9, s * 0.07, ICOL.crs); knob(g, s * 0.9, s * 0.9, s * 0.07, ICOL.bug);
  g.fillStyle = 'rgba(0,0,0,.7)'; rr(g, s * 0.03, s * 0.03, s * 0.3, s * 0.13, 4); g.fill(); rr(g, s * 0.67, s * 0.03, s * 0.3, s * 0.13, 4); g.fill();
  tag(g, s, (NAV.dme.slant < 100 ? NAV.dme.slant.toFixed(1) : NAV.dme.slant.toFixed(0)), ICOL.w, s * 0.18, s * 0.095, 'center');
  tag(g, s, r3(S.obs), ICOL.crs, s * 0.82, s * 0.095, 'center');
  g.font = `600 ${Math.max(7, Math.round(s * 0.05))}px ${FONT}`; g.fillStyle = ICOL.dim; g.textAlign = 'center'; g.fillText('DME NM', s * 0.18, s * 0.2); g.fillText('CRS', s * 0.82, s * 0.2);
}
