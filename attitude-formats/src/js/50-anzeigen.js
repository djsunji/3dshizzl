// Gezeichnete Horizonte (beide Arten und die gemischte), in der geteilten Ansicht gross im Bild, sonst auf der Karte oben rechts, dazu Werte und Bildschirm im Cockpit.
const PC = { sky: '#2a86d8', gnd: '#85521f', mut: '#9fb0c6' }, ovCv = $('#ov'), ovG = ovCv.getContext('2d'), pfdCv = $('#pfdCv'), pfdG = pfdCv.getContext('2d');
const fnt = (g, w, z) => { g.font = `${w} ${z}px ${FONT}`; };
// Ein Horizont: Mitte, Radius, Art (W, R, M), Lage in Grad, langsamer Anteil für die gemischte Art
function dial(g, cx, cy, R, f, ph, th, slow, plain) {
  const o = AF.shows(f, ph, slow), pd = R / 27; g.save(); g.translate(cx, cy);
  g.fillStyle = '#12161c'; g.beginPath(); g.arc(0, 0, R * 1.17, 0, TAU); g.fill(); g.strokeStyle = plain ? '#39424e' : AF.FMT[f].c; g.lineWidth = Math.max(2, R * 0.05); g.beginPath(); g.arc(0, 0, R * 1.17, 0, TAU); g.stroke();
  g.save(); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip(); g.rotate(o.hor * DEG); const y0 = th * pd, yh = clamp(y0, -R * 0.84, R * 0.84); g.fillStyle = PC.sky; g.fillRect(-2 * R, yh - 4 * R, 4 * R, 4 * R); g.fillStyle = PC.gnd; g.fillRect(-2 * R, yh, 4 * R, 4 * R); g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = Math.max(1.5, R * 0.03); g.beginPath(); g.moveTo(-2 * R, yh); g.lineTo(2 * R, yh); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle'; fnt(g, 700, Math.max(7, R * 0.12)); for (let p = -90; p <= 90; p += 5) { if (!p) continue; const y = y0 - p * pd, w = R * (p % 10 ? 0.1 : 0.2); if (Math.abs(y) > R * 0.72) continue; g.lineWidth = Math.max(1, R * 0.016); g.beginPath(); g.moveTo(-w, y); g.lineTo(w, y); g.stroke(); if (p % 10 === 0 && R > 44) for (const s of [-1, 1]) g.fillText(Math.abs(p), s * (w + R * 0.13), y); }
  g.restore(); const tick = (a, l) => { const w = a * DEG, s = Math.sin(w), c = -Math.cos(w); g.beginPath(); g.moveTo(s * R * 0.985, c * R * 0.985); g.lineTo(s * R * (0.985 - l), c * R * (0.985 - l)); g.stroke(); }; g.strokeStyle = '#fff'; g.lineWidth = Math.max(1.2, R * 0.022);
  if (f === 'W') { for (const a of [-60, -45, -30, -20, -10, 0, 10, 20, 30, 45, 60]) tick(a, a % 30 ? 0.07 : 0.12); g.save(); g.rotate(o.hor * DEG); g.fillStyle = '#ffe14a'; g.strokeStyle = '#000'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -R * 0.86); g.lineTo(-R * 0.08, -R * 0.71); g.lineTo(R * 0.08, -R * 0.71); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  else if (f === 'R') for (const b of [90, -90]) for (const a of [-60, -45, -30, -15, 0, 15, 30, 45, 60]) tick(b + a, a % 30 ? 0.07 : 0.12);
  // Flugzeugsymbol
  g.save(); g.rotate(o.sym * DEG); g.fillStyle = '#ffe14a'; g.strokeStyle = '#1a1200'; g.lineWidth = Math.max(1, R * 0.014); const b = (x, y, w, h) => { g.beginPath(); g.rect(x * R, y * R, w * R, h * R); g.fill(); g.stroke(); };
  if (f === 'W') { b(-0.66, -0.03, 0.4, 0.06); b(0.26, -0.03, 0.4, 0.06); b(-0.3, -0.03, 0.05, 0.14); b(0.25, -0.03, 0.05, 0.14); g.beginPath(); g.arc(0, 0, R * 0.045, 0, TAU); g.fill(); g.stroke(); }
  else { b(-0.82, -0.03, 1.64, 0.06); b(-0.02, -0.3, 0.045, 0.3); b(-0.15, -0.31, 0.3, 0.045); g.beginPath(); g.arc(0, 0, R * 0.1, 0, TAU); g.fill(); g.stroke(); }
  g.restore(); g.restore();
}
function pasted(cvs, W, H) { const dp = Math.min(2.5, devicePixelRatio || 1), x = Math.round(W * dp), y = Math.round(H * dp); if (cvs.width !== x || cvs.height !== y) { cvs.width = x; cvs.height = y; } const g = cvs.getContext('2d'); g.setTransform(dp, 0, 0, dp, 0, 0); g.clearRect(0, 0, W, H); return g; }
const NAME = f => AF.FMT[f].n, isSplit = () => S.mode === 'fly' && S.view === 'split';
// Geteilte Ansicht: unter jedem Bild der Horizont, der dazu gehört
function drawOv() {
  const on = isSplit(); ovCv.style.display = on ? 'block' : 'none'; $('#stage').classList.toggle('split', on); if (!on) return; const W = stage.clientWidth, H = stage.clientHeight; if (!W) return; const g = pasted(ovCv, W, H), ph = phone(), hd = ph && S.scn === 'hand' ? 1 : 0, R = clamp(Math.min(W * 0.155, H * 0.165), 34, 125) * (hd ? 0.84 : 1), y = H - hd * 52 - (ph ? 64 : 70) - R * 1.2 - (ph ? 14 : 24);
  g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(W / 2 - 1.5, 0, 3, H); ['W', 'R'].forEach((f, i) => { const x = W * (0.25 + 0.5 * i); dial(g, x, y, R, f, SIM.ph, SIM.th, SIM.slow); fnt(g, 700, ph ? 11.5 : 14); g.textAlign = 'center'; g.textBaseline = 'middle'; const t = NAME(f), w = g.measureText(t).width + 16, ty = y + R * 1.17 + (ph ? 11 : 16); g.fillStyle = 'rgba(10,16,26,.86)'; g.beginPath(); g.roundRect(x - w / 2, ty - (ph ? 9 : 12), w, ph ? 18 : 24, 8); g.fill(); g.fillStyle = '#fff'; g.fillText(t, x, ty + 0.5); });
}
const tab = (h, R) => `<table class="tb"><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr>${R.map(r => `<tr>${r.map(x => Array.isArray(x) ? `<td class="${x[1]}">${x[0]}</td>` : `<td>${x}</td>`).join('')}</tr>`).join('')}</table>`;
const bankT = v => { const a = Math.abs(Math.round(v)); return a ? a + '° ' + (v > 0 ? 'right' : 'left') : 'level'; }, pitT = v => { const a = Math.abs(Math.round(v)); return a ? a + '° ' + (v > 0 ? 'up' : 'down') : 'level'; };
const pc = v => (Math.round(v * 10) / 10) + ' %';
function drawKarte() {
  const s = SIM, card = $('#pfd'), dials = S.mode === 'fly' && !isSplit(); card.hidden = isSplit() || S.mode === 'test' && (!MY || !MY.W && !MY.R || TS.on === 1 && TS.st !== 'end') || S.mode === 'field' && phone(); if (card.hidden) return; pfdCv.hidden = !dials;
  if (dials) { const L = [...S.dials], n = L.length, W = pfdCv.clientWidth; if (W) { const H = n > 1 ? W * 0.62 : W * 0.86; if (pfdCv.style.height !== H + 'px') pfdCv.style.height = H + 'px'; const g = pasted(pfdCv, W, H); g.fillStyle = '#0a0e14'; g.fillRect(0, 0, W, H); const R = n > 1 ? W * 0.196 : W * 0.32; L.forEach((f, i) => { const x = W * (n > 1 ? 0.25 + 0.5 * i : 0.5); dial(g, x, R * 1.17 + 6, R, f, s.ph, s.th, s.slow); fnt(g, 700, clamp(W * 0.043, 8, 12)); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(NAME(f), x, H - (H - R * 2.34 - 6) / 2 + 1); }); } }
  let h = ''; const G_ = S.mode === 'fly' ? ghostOf(s) : null;
  if (S.mode === 'fly' || S.mode === 'bench') { const R = [['Bank', bankT(s.ph)], ['Pitch', pitT(s.th)]]; if (s.scn === 'x498') R.push(['Speed', Math.round(s.kt) + ' kt'], ['Altitude', (Math.round(s.ft / 50) * 50).toLocaleString('en-US') + ' ft']); if (G_ && Math.abs(AF.w180(G_.ph - s.ph)) > 6) R.push([S.mis ? 'If misread' : s.scn === 'rev' ? 'Right way' : 'Felt', [bankT(G_.ph), s.scn === 'rev' && !S.mis ? 'g' : 'p']]); h = tab(['Aircraft', ''], R); }
  else if (S.mode === 'field') { const D = fieldData(); h = tab(['Wrong first input', ''], D.R.map(r => [r[1], [S.set === 'you' && !(MY && MY[r[0]]) ? 'not tested' : pc(r[2]), r[2] > 10 ? 'x' : 'g']])); }
  else h = testCard();
  setOut('#sub', h);
}
let scrK = '';
function drawScreen() { const f = S.dials[0], k = [f, Math.round(SIM.ph * 4), Math.round(SIM.th * 4), Math.round(SIM.slow * 4)].join(); if (k === scrK) return; scrK = k; const g = SCR.g; g.fillStyle = '#06080c'; g.fillRect(0, 0, 512, 400); dial(g, 256, 196, 160, f, SIM.ph, SIM.th, SIM.slow, 1); SCR.t.needsUpdate = true; }
