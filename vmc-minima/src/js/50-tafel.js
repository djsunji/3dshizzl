// Höhenprofil des Flugs Thun–Bern: Gelände, Wolkenuntergrenze, Kontrollzone, geflogene Bahn (grün erlaubt, rot verletzt).
const PF = $('#prof'), PC = PF.getContext('2d'); let GP = null, pfK = '';
function drawProf(F, i) {
  const dk = getComputedStyle(document.body).getPropertyValue('--ar-text').trim(), k = [S.wx, S.pm, Math.floor(i / 3), S.cmd.length, dk].join(); if (k === pfK) return; pfK = k;
  if (!GP) GP = [...Array(120)].map((_, q) => { const p = VM.at(q / 119 * VM.LEN); return groundF(p.x * 1000, p.z * 1000); });
  const g = PC, W = PF.width, H = PF.height, X = s => 8 + s / VM.LEN * (W - 16), Y = f => H - 20 - (f - 1500) / 5000 * (H - 30); g.clearRect(0, 0, W, H); g.fillStyle = '#cfe2f5'; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(47,140,255,.28)'; g.fillRect(X(VM.S_IN), Y(3500), X(VM.LEN) - X(VM.S_IN), H - Y(3500));
  g.fillStyle = '#8d99a8'; g.beginPath(); g.moveTo(0, 0); for (let q = 0; q <= 60; q++) { const s = q / 60 * VM.LEN; g.lineTo(X(s), Y(Math.min(6500, VM.wxAt(S.wx, s).base))); } g.lineTo(W, 0); g.fill();
  g.fillStyle = '#5d7a4a'; g.beginPath(); g.moveTo(0, H); GP.forEach((f, q) => g.lineTo(X(q / 119 * VM.LEN), Y(f))); g.lineTo(W, H); g.fill();
  g.lineWidth = 5; g.lineCap = 'round'; for (let q = 1; q <= i; q++) { const a = F.R[q - 1], b = F.R[q]; g.strokeStyle = b.X.length ? '#e0102a' : '#0c7a3a'; g.beginPath(); g.moveTo(X(a.s), Y(a.alt)); g.lineTo(X(b.s), Y(b.alt)); g.stroke(); }
  const c = F.R[i]; g.fillStyle = '#fff'; g.strokeStyle = '#0e1b2c'; g.lineWidth = 3; g.beginPath(); g.arc(X(c.s), Y(c.alt), 7, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = '#0e1b2c'; g.font = '700 17px Inter, Arial'; g.textAlign = 'center'; if (S.wx !== 'good') g.fillText('Cloud', X(VM.LEN * 0.8), Y(5000)); g.fillStyle = '#fff'; g.font = '600 15px Inter, Arial'; g.textAlign = 'left'; g.fillText('Thun', 10, H - 5); g.textAlign = 'center'; g.fillText('Control zone', X((VM.S_IN + VM.LEN) / 2) - 14, H - 5); g.textAlign = 'right'; g.fillText('Bern', W - 10, H - 5);
}
