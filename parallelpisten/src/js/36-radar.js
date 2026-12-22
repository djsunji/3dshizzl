// Bildschirm des überwachenden Lotsen: Endanflüge mit NTZ, seitlich vierfach gespreizt. Die Ziele springen nur bei jeder Erneuerung
// (2.5 s oder 5 s je nach Pistenabstand), dahinter ihre letzten Lagen, davor die Lage in 10 Sekunden.
const RD = { c: $('#radC'), w: 330, h: 168, last: '' };
RD.g = RD.c.getContext('2d');
function radarOn() { return S.radar && !$('#inst').hidden; }
function drawRadar(force) {
  const box = $('#inst'), want = S.radar && (S.mode === 'ind' || S.mode === 'dep'); if (box.hidden === want) { box.hidden = !want; stage.style.setProperty('--iw', want ? box.offsetWidth + 'px' : '0px'); } if (!want) return;
  const upd = (surv(S.sp) || { upd: 5 }).upd, tR = Math.floor(S.t / upd) * upd, key = [FL_KEY, tR, S.view].join('|'); if (key === RD.last && !force) return; RD.last = key;
  const dpr = Math.min(2, devicePixelRatio || 1), W = RD.w, H = RD.h, g = RD.g; if (RD.c.width !== W * dpr) { RD.c.width = W * dpr; RD.c.height = H * dpr; } g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.fillStyle = '#07131a'; g.fillRect(0, 0, W, H);
  const nm0 = -2.4, nm1 = 19, X = x => 8 + ((x - THR27.x) / NMK - nm0) / (nm1 - nm0) * (W - 16), kx = (W - 16) / (nm1 - nm0) / NMK, kz = kx * Math.min(4, 3 * 1.035 / (S.sp / 1000) + 1), Z = z => H / 2 + (z + S.sp / 2000) * kz, R = thrR();
  g.strokeStyle = 'rgba(90,150,160,.25)'; g.lineWidth = 1; g.fillStyle = 'rgba(140,190,200,.75)'; g.font = '600 9px Inter,system-ui,sans-serif'; g.textAlign = 'center';
  for (const n of [5, 10, 15]) { const x = X(THR27.x + n * NMK); g.beginPath(); g.moveTo(x, 12); g.lineTo(x, H - 12); g.stroke(); g.fillText(n + ' NM', x, H - 3); }
  if (S.mode === 'ind') { const h = Math.min(NTZ_W / 2, S.sp / 2 - 20) / 1000, zc = -S.sp / 2000; g.fillStyle = 'rgba(224,38,60,.38)'; g.fillRect(X(THR27.x + Math.max(0, S.stg / 1000)), Z(zc - h), X(ntzEnd()) - X(THR27.x + Math.max(0, S.stg / 1000)), 2 * h * kz); g.strokeStyle = '#ff5a6b'; g.strokeRect(X(THR27.x + Math.max(0, S.stg / 1000)), Z(zc - h), X(ntzEnd()) - X(THR27.x + Math.max(0, S.stg / 1000)), 2 * h * kz); g.fillStyle = '#ff9aa5'; g.fillText('NTZ', X(THR27.x + 2 * NMK), Z(zc) + 3); }
  for (const h of [THR27, R]) { g.strokeStyle = '#dbe7ea'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(h.x), Z(h.z)); g.lineTo(X(h.x - RWY_LEN), Z(h.z)); g.stroke(); g.lineWidth = 1; g.setLineDash([6, 4]); g.strokeStyle = 'rgba(219,231,234,.6)'; g.beginPath(); g.moveTo(X(h.x), Z(h.z)); g.lineTo(X(h.x + 18 * NMK), Z(h.z)); g.stroke(); g.setLineDash([]); }
  for (const a of FL.AC) {
    const s = at(a, tR); if (!s.on || !inAir(s) || s.nm > 20) continue;
    for (let i = 1; i <= 5; i++) { if (tR - i * 5 < 0) break; const q = at(a, tR - i * 5); g.fillStyle = `rgba(120,230,160,${0.55 - i * 0.09})`; g.fillRect(X(q.x) - 1, Z(q.z) - 1, 2, 2); }
    const dv = s.ph === 'dev' || s.ph === 'back', in1 = S.mode === 'ind' && s.nm > 0 && s.x < ntzEnd() && Math.abs(s.z + S.sp / 2000) < NTZ_W / 2000, c = in1 ? '#ff5a6b' : dv ? '#ffc233' : '#8dffb5', d = dirT(s.trk), v = s.kt * KT / 1000 * 10, x = X(s.x), z = Z(s.z);
    g.strokeStyle = c; g.beginPath(); g.moveTo(x, z); g.lineTo(X(s.x + d.x * v), Z(s.z + d.z * v)); g.stroke(); g.fillStyle = c; g.beginPath(); g.arc(x, z, 3.4, 0, TAU); g.fill();
    const up = a.rwy === 'R'; g.textAlign = 'left'; g.font = '700 9.5px Inter,system-ui,sans-serif'; const tx = clamp(x + 5, 4, W - 56), y0 = up ? Math.max(20, z - 17) : Math.min(H - 24, z + 14); g.fillText(NAME[a.type].split('-')[0], tx, y0); g.fillText(String(Math.round(s.ft / 100)).padStart(3, '0') + '  ' + Math.round(s.kt), tx, y0 + 10);
  }
  g.textAlign = 'left'; g.fillStyle = 'rgba(140,190,200,.9)'; g.font = '600 9px Inter,system-ui,sans-serif'; g.fillText('MONITOR · update ' + upd + ' s', 8, 10);
}
