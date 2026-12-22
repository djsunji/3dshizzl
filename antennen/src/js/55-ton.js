// Hörprobe: was nach dem Empfänger aus dem Kopfhörer kommt, mit denselben Einstellungen wie im Bild. Sprache aus Obertönen mit wandernden Formanten.
let AU = null, AUS = null;
function hush() { if (AUS) { try { AUS.stop(); } catch (e) {} AUS = null; } }
const VOW = [[730, 1090], [530, 1840], [270, 2290], [570, 840], [300, 870], [730, 1090]];
function soundOf(q, sr) {
  const T0 = q.kind === 'key' ? 3.4 : 2.0, N = Math.floor(T0 * sr), out = new Float32Array(N), voice = q.src === 'voice', K = 24, ph = new Float64Array(K), noise = () => Math.random() * 2 - 1; let amps = new Float32Array(K), p1 = 0, on = 0;
  for (let i = 0; i < N; i++) {
    const t = i / sr; let y = 0; if (q.kind === 'am' || q.kind === 'ssb' || q.kind === 'fm') {
      let a = 0, b = 0; const sh = q.kind === 'ssb' && q.bfo ? q.off * 140 : 0;
      if (voice) { const f0 = 128 + 14 * Math.sin(t * 5.2) - 10 * t, u = clamp(t / T0, 0, 0.999) * (VOW.length - 1), k = u | 0, w = smooth(u - k, 0.35, 0.65), F = [0, 1].map(j => lerp(VOW[k][j], VOW[k + 1][j], w)), syl = 0.35 + 0.65 * Math.pow(Math.abs(Math.sin(u * Math.PI)), 0.5);
        if (i % 64 === 0) for (let n = 0; n < K; n++) { const f = f0 * (n + 1); amps[n] = (0.9 / (1 + ((f - F[0]) / 90) ** 2) + 0.55 / (1 + ((f - F[1]) / 120) ** 2) + 0.05) * (f < 3200 ? 1 : 0) * 0.62; } for (let n = 0; n < K; n++) { ph[n] += TAU * (f0 * (n + 1) + sh) / sr; a += amps[n] * syl * Math.cos(ph[n]); b += amps[n] * syl * Math.sin(ph[n]); } }
      else { ph[0] += TAU * (q.n * 500 + sh) / sr; a = Math.cos(ph[0]); b = Math.sin(ph[0]); }
      y = q.kind === 'am' ? Math.max(0, 1 + q.m * a) - 1 : q.kind === 'ssb' ? (q.bfo ? a : Math.hypot(a, b) - 0.6) * q.m : a; y += noise() * (q.kind === 'fm' ? 0.004 : 0.02);
    } else if (q.kind === 'key') { const w = R.key(clamp(t / 3.2, 0, 0.9999)); on += (w - on) * 0.01; p1 += TAU * 800 / sr; y = (q.bfo ? on * Math.cos(p1) : 0) + noise() * (0.035 - 0.025 * on); } else if (q.kind === 'pulse') y = (t * 180 * q.prf) % 1 < q.pw / 100 ? 0.8 : -0.1; else if (q.kind === 'psk') y = R.BITS[Math.floor(t * 1200) * 5 % 8] ? 0.4 : -0.4; else y = noise() * 0.012;
    out[i] = clamp(y, -1.2, 1.2) * 0.3 * smooth(t, 0, 0.02) * smooth(T0 - t, 0, 0.05);
  } return out;
}
function hear() { hush(); const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { AU = AU || new A(); if (AU.state === 'suspended') AU.resume(); const sr = 22050, d = soundOf(sig(), sr), b = AU.createBuffer(1, d.length, sr); b.copyToChannel(d, 0); AUS = AU.createBufferSource(); AUS.buffer = b; AUS.connect(AU.destination); AUS.start(); } catch (e) { console.warn('Ton', e); } }
