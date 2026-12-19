// CRP-5, Windseite, als Zeichnung im Bild (links oben, am Handy unten). Methode «wind down»:
//   Steuerkurs finden (crpMode 'hdg'): 0 Wind unter die Marke, Punkt um die Windstärke unter die Mitte · 1 Kurs (TR) unter die Marke ·
//   2 Gitter schieben, bis TAS unter der Mitte steht · 3 Abtrift am Punkt ablesen · 4 Ring um den Luvwinkel drehen: Steuerkurs unter der
//   Marke, Abtrift und Kurs stimmen überein, GS am Punkt.
//   Wind finden (crpMode 'wind'): 0 Steuerkurs unter die Marke, TAS unter die Mitte · 1 Punkt bei Abtrift und GS setzen ·
//   2 Ring drehen, bis der Punkt senkrecht unter der Mitte liegt: Windrichtung unter der Marke · 3 Windstärke = Abstand zur Mitte.
// Gitter: Geschwindigkeitsbögen um einen Ursprung tief unten (Abstand = Geschwindigkeit) und Abtriftlinien aus diesem Ursprung.
const CRP = { el: null, cv: null, g: null, px: 230, th: 0, s: 110, thT: 0, sT: 110, dot: null, dotT: null };
const CRP_STEPS = {
  hdg: ['Wind under the index', 'Track under the index', 'TAS under the centre', 'Read the drift', 'Heading and GS'],
  wind: ['Heading, TAS', 'Mark drift and GS', 'Dot below the centre', 'Read the wind'],
};
function crpVals() {
  const trk = S.mode === 'trk' ? S.trk : S.ac.trk, wd = S.crpMode === 'wind' ? S.wd : S.fwd, ws = S.crpMode === 'wind' ? S.ws : S.fws;
  return { trk, tas: S.tas, wd, ws, hdg: S.ac.hdg, gs: S.ac.gs, atrk: S.ac.trk };
}
// Ziele für Ring (Richtung unter der Marke), Gitter (Geschwindigkeit unter der Mitte) und Punkt (Richtung und Abstand auf der Scheibe)
function crpTargets() {
  const v = crpVals(), st = S.crpStep;
  if (S.crpMode === 'wind') {
    const a = dirT(v.hdg), g = dirT(v.atrk), wx = g.x * v.gs - a.x * v.tas, wz = g.z * v.gs - a.z * v.tas, ws = Math.hypot(wx, wz), ang = w360(Math.atan2(wx, -wz) / DEG);
    const dot = st >= 1 ? { ang, d: ws } : null;
    return { th: st >= 2 ? w360(ang + 180) : v.hdg, s: v.tas, dot };
  }
  const sol = forTrack(v.trk, v.tas, v.wd, v.ws);
  return { th: st === 0 ? v.wd : st <= 3 ? v.trk : (sol.ok ? sol.hdg : v.trk), s: st >= 2 ? v.tas : Math.max(60, v.tas - 40), dot: v.ws > 0 ? { ang: w360(v.wd + 180), d: v.ws } : null };
}
function buildInst() {
  const el = $('#inst');
  if (!CRP.el) {
    el.innerHTML = '<figure class="ins"><canvas id="crpCv" aria-label="CRP-5 wind side"></canvas><figcaption id="crpCap">CRP-5</figcaption></figure>';
    CRP.el = el; CRP.cv = $('#crpCv'); CRP.g = CRP.cv.getContext('2d');
    const t = crpTargets(); CRP.th = t.th; CRP.s = t.s; CRP.dot = t.dot ? Object.assign({}, t.dot) : null;
  }
  el.hidden = !S.crp || !!(S.quiz && !QZ.answered);
  sizeInst();
}
function sizeInst() {
  if (!CRP.cv) return;
  const ph = matchMedia('(max-width:820px)').matches, h = stage.clientHeight, w = stage.clientWidth;
  const px = Math.round(ph ? clamp(Math.min(w * 0.42, h * 0.42), 120, 170) : clamp(Math.min(h * 0.42, w * 0.26), 170, 260));
  CRP.px = px; const dpr = Math.min(2, devicePixelRatio || 1);
  CRP.cv.width = CRP.cv.height = Math.round(px * dpr); CRP.cv.style.width = CRP.cv.style.height = px + 'px';
  stage.style.setProperty('--iw', S.crp && !$('#inst').hidden ? px + 'px' : '0px');
  CRP.dpr = dpr; CRP.drawn = '';
}
const angE = (a, b, k) => a + w180(b - a) * k;
function drawInst(dt) {
  if (!CRP.cv || $('#inst').hidden) return;
  const t = crpTargets(), k = 1 - Math.exp(-(dt || 0.016) * 5);
  CRP.th = w360(angE(CRP.th, t.th, k)); CRP.s = lerp(CRP.s, t.s, k);
  if (t.dot) { if (!CRP.dot) CRP.dot = Object.assign({}, t.dot); CRP.dot.ang = w360(angE(CRP.dot.ang, t.dot.ang, k)); CRP.dot.d = lerp(CRP.dot.d, t.dot.d, k); } else CRP.dot = null;
  const key = [CRP.th.toFixed(2), CRP.s.toFixed(2), CRP.dot ? CRP.dot.ang.toFixed(2) + CRP.dot.d.toFixed(2) : '', S.crpStep, S.crpMode, isDark(), CRP.px].join();
  if (key === CRP.drawn) return; CRP.drawn = key;
  const g = CRP.g, W = CRP.px, d = CRP.dpr, cx = W / 2, cy = W / 2 + W * 0.015, R = W * 0.425, kk = R * 0.92 / 45;   // Pixel je Knoten
  g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, W);
  // Gehäuse
  // Gehäuse: gebürstetes Aluminium mit dunklem Rand, wie der echte Rechner
  const bg = g.createLinearGradient(0, 0, W, W); bg.addColorStop(0, '#d9dee5'); bg.addColorStop(0.45, '#aab3bf'); bg.addColorStop(0.55, '#c3cad3'); bg.addColorStop(1, '#8c96a3');
  g.fillStyle = '#1b2330'; g.beginPath(); g.roundRect ? g.roundRect(0, 0, W, W, W * 0.12) : g.rect(0, 0, W, W); g.fill();
  g.fillStyle = bg; g.beginPath(); g.roundRect ? g.roundRect(W * 0.018, W * 0.018, W * 0.964, W * 0.964, W * 0.105) : g.rect(2, 2, W - 4, W - 4); g.fill();
  for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(255,255,255,' + (0.05 + (i % 3) * 0.03) + ')'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, i * W / 40); g.lineTo(W, i * W / 40 + W * 0.2); g.stroke(); }
  // Abtriftskala am Gehäuse, links und rechts der Marke (Grad)
  g.save(); g.translate(cx, cy); g.strokeStyle = '#1b2330'; g.fillStyle = '#1b2330'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let a = -40; a <= 40; a += 2) {
    const r = a * DEG, L = a % 10 === 0 ? W * 0.035 : W * 0.018; g.lineWidth = a % 10 === 0 ? 1.3 : 0.8;
    g.beginPath(); g.moveTo(Math.sin(r) * R * 1.015, -Math.cos(r) * R * 1.015); g.lineTo(Math.sin(r) * (R * 1.015 + L), -Math.cos(r) * (R * 1.015 + L)); g.stroke();
    if (a && a % 20 === 0) { g.save(); g.rotate(r); g.font = `700 ${Math.max(7, W * 0.034)}px Inter, sans-serif`; g.fillText(Math.abs(a), 0, -R * 1.015 - W * 0.055); g.restore(); }
  }
  g.restore();
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.arc(cx + 1.5, cy + 2.5, R * 1.01, 0, TAU); g.fill();
  // Schieber mit Gitter (hinter der Scheibe)
  g.save(); g.beginPath(); g.arc(cx, cy, R * 0.86, 0, TAU); g.clip();
  g.fillStyle = '#f3f6ef'; g.fillRect(0, 0, W, W);
  const Ox = cx, Oy = cy + CRP.s * kk;
  g.lineWidth = 1;
  for (let v = Math.floor((CRP.s - 60) / 5) * 5; v <= CRP.s + 60; v += 5) {
    if (v <= 0) continue; const major = v % 10 === 0;
    g.strokeStyle = major ? 'rgba(30,64,120,.75)' : 'rgba(30,64,120,.3)'; g.lineWidth = major ? 1.1 : 0.7;
    g.beginPath(); g.arc(Ox, Oy, v * kk, -Math.PI / 2 - 0.5, -Math.PI / 2 + 0.5); g.stroke();
    if (v % 20 === 0) { g.fillStyle = 'rgba(30,64,120,.9)'; g.font = `600 ${Math.max(8, W * 0.04)}px Inter, sans-serif`; g.textAlign = 'left'; g.fillText(v, Ox + 3, Oy - v * kk - 2); }
  }
  for (let a = -30; a <= 30; a += 2) {
    const r = a * DEG, major = a % 10 === 0, L = (CRP.s + 70) * kk;
    g.strokeStyle = a === 0 ? 'rgba(180,30,40,.8)' : major ? 'rgba(30,64,120,.6)' : 'rgba(30,64,120,.22)'; g.lineWidth = major ? 1.1 : 0.7;
    g.beginPath(); g.moveTo(Ox, Oy); g.lineTo(Ox + Math.sin(r) * L, Oy - Math.cos(r) * L); g.stroke();
  }
  g.restore();
  // Scheibe: durchsichtig, Ring mit Gradzahlen (dreht mit)
  g.save(); g.translate(cx, cy); g.rotate(-CRP.th * DEG);
  g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(0, 0, R * 0.86, 0, TAU); g.fill();
  { const rg = g.createRadialGradient(0, 0, R * 0.86, 0, 0, R); rg.addColorStop(0, '#f6f8fb'); rg.addColorStop(1, '#d4dae3'); g.fillStyle = rg; }
  g.beginPath(); g.arc(0, 0, R, 0, TAU); g.arc(0, 0, R * 0.86, 0, TAU, true); g.fill();
  g.strokeStyle = 'rgba(27,35,48,.5)'; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke();
  g.strokeStyle = '#1b2330'; g.fillStyle = '#1b2330'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let a = 0; a < 360; a += 5) {
    const r = a * DEG, L = a % 10 === 0 ? R * 0.05 : R * 0.03; g.lineWidth = a % 10 === 0 ? 1.2 : 0.8;
    g.beginPath(); g.moveTo(Math.sin(r) * R * 0.86, -Math.cos(r) * R * 0.86); g.lineTo(Math.sin(r) * (R * 0.86 + L), -Math.cos(r) * (R * 0.86 + L)); g.stroke();
    if (a % 10 === 0) { g.save(); g.rotate(r); g.font = `${a % 30 === 0 ? 800 : 500} ${Math.max(a % 30 === 0 ? 8 : 6, W * (a % 30 === 0 ? 0.046 : 0.03))}px Inter, sans-serif`; g.fillText(String(a / 10), 0, -R * 0.95); g.restore(); }
  }
  // Bleistiftpunkt auf der Scheibe
  if (CRP.dot && CRP.dot.d > 0.3) {
    const r = CRP.dot.ang * DEG, x = Math.sin(r) * CRP.dot.d * kk, y = -Math.cos(r) * CRP.dot.d * kk;
    g.strokeStyle = 'rgba(232,89,12,.8)'; g.lineWidth = 1.6; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(0, 0); g.lineTo(x, y); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#e8590c'; g.beginPath(); g.arc(x, y, Math.max(3, W * 0.018), 0, TAU); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 1.2; g.stroke();
  }
  g.restore();
  // Mitte (Öse), Marke oben, Abtriftskala am Gehäuse
  g.fillStyle = '#1b2330'; g.beginPath(); g.arc(cx, cy, Math.max(2.5, W * 0.014), 0, TAU); g.fill();
  g.fillStyle = '#e0364b'; g.beginPath(); g.moveTo(cx, cy - R * 0.86); g.lineTo(cx - W * 0.026, cy - R * 1.02); g.lineTo(cx + W * 0.026, cy - R * 1.02); g.closePath(); g.fill();
  // Ablesung
  const v = crpVals(), m = S.crpMode, st = S.crpStep, cap = $('#crpCap');
  let read = '';
  if (CRP.dot) {
    const r = CRP.dot.ang * DEG - CRP.th * DEG, x = Math.sin(r) * CRP.dot.d, y = Math.cos(r) * CRP.dot.d + CRP.s, dr = Math.atan2(x, y) / DEG, gs = Math.hypot(x, y);
    if ((m === 'hdg' && st >= 3) || (m === 'wind' && st === 1)) read = `drift ${Math.abs(dr).toFixed(0)}° ${dr >= 0 ? 'R' : 'L'}` + (st >= 4 || m === 'wind' ? ` · GS ${Math.round(gs)}` : '');
    if (m === 'wind' && st >= 2) read = `wind ${r3(CRP.th)}` + (st >= 3 ? `/${Math.round(CRP.dot.d)}` : '');
  }
  if (read) {
    g.font = `700 ${Math.max(9, W * 0.05)}px Inter, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    const tw = g.measureText(read).width + 12; g.fillStyle = 'rgba(14,27,44,.86)'; g.fillRect(cx - tw / 2, W - W * 0.1, tw, W * 0.075);
    g.fillStyle = '#fff'; g.fillText(read, cx, W - W * 0.042);
  }
  const lab = CRP_STEPS[m][Math.min(st, CRP_STEPS[m].length - 1)];
  if (cap && cap.textContent !== 'CRP-5 · ' + lab) cap.textContent = 'CRP-5 · ' + lab;
}
