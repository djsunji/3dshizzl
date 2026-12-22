// Tafel oben links: über den Tag Temperatur von Land und Meer sowie der Wind am Flugplatz mit Richtung (Tippen stellt die Uhr), im Flug
// der Schrieb des Lastvielfachen mit den Stufen leicht, mässig und stark.
const TAF = (() => {
  const c = $('#prof'), g = c.getContext('2d'); let W = 0, H = 0, key = '';
  function size() { const p = matchMedia('(max-width:820px)').matches; const nw = !p && stage.clientWidth < 620; W = p ? Math.min(168, stage.clientWidth * 0.44) : nw ? 186 : 288; H = p || nw ? 82 : 138; const r = Math.min(2, devicePixelRatio || 1); c.width = W * r; c.height = H * r; c.style.width = W + 'px'; c.style.height = H + 'px'; g.setTransform(r, 0, 0, r, 0, 0); stage.style.setProperty('--iw', W + 'px'); key = ''; }
  const font = (s, w) => { g.font = `${w || 600} ${s}px Inter, system-ui, sans-serif`; };
  const bgr = () => { g.fillStyle = '#0c1524'; g.fillRect(0, 0, W, H); };
  function day() {
    const sm = W < 200, l = 8, r = W - 8, X = h => l + (r - l) * h / 24, y0 = sm ? 14 : 22, y1 = sm ? 44 : 72, Yt = t => y1 - (t - 14) / 15 * (y1 - y0), wy = sm ? 64 : 104, bh = sm ? 16 : 26;
    bgr(); for (let i = 0; i < 48; i++) { const e = sunAt(i / 2 + 0.25).y; g.fillStyle = `rgba(120,170,230,${0.2 * clamp((e + 0.12) / 0.4, 0, 1)})`; g.fillRect(X(i / 2), 0, X(i / 2 + 0.5) - X(i / 2) + 0.6, H); }
    const line = (f, col) => { g.beginPath(); for (let h = 0; h <= 24; h += 0.25) { const y = Yt(f(h % 24)); h ? g.lineTo(X(h), y) : g.moveTo(X(h), y); } g.strokeStyle = col; g.lineWidth = 2; g.stroke(); };
    line(tSea, '#4db2ff'); line(tLand, '#ff9a3c'); font(sm ? 8.5 : 11, 700); g.textAlign = 'left'; g.fillStyle = '#ff9a3c'; g.fillText('Land', l, sm ? 10 : 15); g.fillStyle = '#4db2ff'; g.fillText('Sea', l + (sm ? 26 : 36), sm ? 10 : 15); g.fillStyle = '#d7e2f0'; g.textAlign = 'right'; g.fillText(sm ? 'Wind' : 'Wind at the airfield', r, sm ? 10 : 15);
    for (let h = 0.5; h < 24; h += 1) { const w = fieldWind(h, S.wd, S.ws), b = clamp(w.ws / 20, 0, 1) * bh; g.fillStyle = w.sea ? '#2f9bff' : '#8b9bb1'; g.fillRect(X(h) - (sm ? 2 : 3.6), wy - b, sm ? 4 : 7.2, b); if (!sm && w.ws > 0.8 && (h - 0.5) % 2 === 0) { const a = (w.wd + 180) * DEG; g.save(); g.translate(X(h), wy + 9); g.rotate(a); g.strokeStyle = g.fillStyle = '#e9f0f9'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, 5); g.lineTo(0, -3); g.stroke(); g.beginPath(); g.moveTo(-3, -1.5); g.lineTo(3, -1.5); g.lineTo(0, -6); g.fill(); g.restore(); } }
    font(sm ? 8 : 10, 500); g.fillStyle = '#93a3b8'; g.textAlign = 'center'; for (const h of sm ? [6, 12, 18] : [3, 6, 9, 12, 15, 18, 21]) g.fillText(String(h).padStart(2, '0'), X(h), H - 4);
    g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(X(S.h), sm ? 13 : 19); g.lineTo(X(S.h), H - (sm ? 12 : 15)); g.stroke();
  }
  function gees() {
    const sm = W < 200, l = sm ? 22 : 30, r = W - 6, t0 = sm ? 14 : 22, b0 = H - 7, mx = 1.6, yy = n => (t0 + b0) / 2 - (n - 1) / mx * (b0 - t0) / 2, i1 = S.ac.i, n = 240, i0 = i1 - n; bgr();
    for (const [a, col] of [[1.0, 'rgba(239,68,68,.30)'], [0.5, 'rgba(245,158,11,.24)'], [0.15, 'rgba(34,197,94,.20)']]) { g.fillStyle = col; const hi = a === 1 ? mx : a === 0.5 ? 1 : 0.5; for (const s of [-1, 1]) { const p = yy(1 + s * a), q = yy(1 + s * hi); g.fillRect(l, Math.min(p, q), r - l, Math.abs(p - q)); } }
    font(sm ? 8 : 10, 500); g.fillStyle = '#c5d2e2'; g.textAlign = 'right'; for (const k of [0, 1, 2]) g.fillText(k + ' g', l - 4, yy(k) + 3); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(l, yy(1)); g.lineTo(r, yy(1)); g.stroke();
    g.beginPath(); let st = false; for (let i = Math.max(0, i0); i <= i1; i++) { const x = l + (i - i0) / n * (r - l), y = clamp(yy(RD.N[i]), t0, b0); st ? g.lineTo(x, y) : g.moveTo(x, y); st = true; } g.strokeStyle = '#fff'; g.lineWidth = 1.8; g.stroke();
    const s = sevOf(sevAt(RD, i1)); font(sm ? 8.5 : 11, 700); g.textAlign = 'left'; g.fillStyle = '#d7e2f0'; g.fillText('Load factor', 6, sm ? 10 : 15); g.textAlign = 'right'; g.fillStyle = s[2]; g.fillText(S.ac.grd ? 'On the ground' : s[1], r, sm ? 10 : 15);
  }
  const at = e => { if (S.ride) return; const b = c.getBoundingClientRect(); S.h = clamp((e.clientX - b.left - 8) / (b.width - 16) * 24, 0, 23.98); S.rate = 0; changed(); syncUi(); };
  let dn = false; c.addEventListener('pointerdown', e => { dn = true; c.setPointerCapture(e.pointerId); at(e); }); c.addEventListener('pointermove', e => { if (dn) at(e); }); c.addEventListener('pointerup', () => { dn = false; }); c.addEventListener('pointercancel', () => { dn = false; });
  return { size, draw() { const k = S.ride ? 'r' + [S.ride, S.ac.i, S.alt, S.ias, S.sev, S.h, S.wd, S.ws] : 'd' + S.h.toFixed(2) + S.wd + '|' + S.ws; if (k === key || !W) return; key = k; S.ride ? gees() : day(); } };
})();
