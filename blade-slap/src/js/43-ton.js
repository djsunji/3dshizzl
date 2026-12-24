// Klang (nur auf Knopfdruck): Grundton im Takt der Blätter, Knall der Wirbeltreffer, Hochgeschwindigkeitsknall und Heckrotor. Die Lautstärken folgen den gerechneten Pegeln.
let AC = null, TQ = null;
function tonPuffer(H) {
  const sr = AC.sampleRate, n = Math.round(sr * TAU / H.om) * 6, rev = n / 6, per = rev / H.N, R = rnd(77), mk = f => { const b = AC.createBuffer(1, n, sr), d = b.getChannelData(0); f(d); let m = 0; for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(d[i])); for (let i = 0; i < n; i++) d[i] /= m || 1; return b; };
  const puls = (d, bei, w, k) => { const i0 = Math.round(bei), W = Math.round(w * sr); for (let i = -4 * W; i <= 4 * W; i++) { const q = i / W; d[((i0 + i) % n + n) % n] += -q * Math.exp(-q * q) * k; } };
  return {
    base: mk(d => { let lp = 0, l2 = 0; for (let i = 0; i < n; i++) { lp += (R() * 2 - 1 - lp) * 0.09; l2 += (lp - l2) * 0.35; const a = (i % per) / per; d[i] = l2 * (0.35 + 0.65 * Math.pow(Math.max(0, Math.cos((a - 0.5) * TAU)), 2)) * Math.min(1, i / 400, (n - i) / 400); } for (let i = 0; i < n / per; i++) puls(d, (i + 0.5) * per, 0.0045, 0.28); }),
    bvi: mk(d => { for (let i = 0; i < n / per; i++) { const k = 0.85 + 0.3 * R(); puls(d, (i + 0.5) * per, 0.0007, k); puls(d, (i + 0.5) * per + 0.0022 * sr, 0.0005, 0.5 * k); puls(d, (i + 0.5) * per, 0.0024, 0.45 * k); } }),
    hsi: mk(d => { for (let i = 0; i < n / per; i++) { puls(d, (i + 0.3) * per, 0.0017, 1); puls(d, (i + 0.3) * per, 0.005, 0.5); } }),
    tail: mk(d => { const k = Math.round(H.hr * n / sr); for (let i = 0; i < n; i++) { const a = i / n * k * TAU; d[i] = Math.sin(a) * 0.4 + Math.sin(2 * a + 1) * 0.5 + Math.sin(3 * a + 2) * 0.32 + Math.sin(4 * a) * 0.2; } }),
  };
}
const TAN = { base: 1, bvi: 1, hsi: 1, tail: 0.35 };
function tonAn() {
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { S.ton = false; return; }
  tonAus(); const B = tonPuffer(HX()), m = AC.createGain(), t0 = AC.currentTime + 0.03; m.gain.value = 0; m.connect(AC.destination); TQ = { head: S.head, m, k: {} }; for (const q in B) { const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = B[q]; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(m); s.start(t0); TQ.k[q] = { s, g }; }
}
function tonAus() { if (!TQ) return; const q = TQ; TQ = null; q.m.gain.setTargetAtTime(0, AC.currentTime, 0.04); for (const k in q.k) q.k[k].s.stop(AC.currentTime + 0.3); }
// Hörer: im stetigen Flug 150 m vorn unten auf der vorlaufenden Seite, in den Flügen das Mikrofon beim Haus
function tonTeile() { if (disc()) return Object.assign({ d: 0 }, pegelTeile(CN.q, ..._cB)); const c = schall(S.T); let s = H0; for (let k = 0; k < 3; k++) s = stateAt(FL, Math.max(0, S.t - Math.hypot(s.x - MIC.x, s.h, s.z - MIC.z) / c)); const w = richtung(HX(), s, MIC.x, MIC.y, MIC.z), p = pegelTeile(s, w.a, w.y, w.u); return Object.assign(p, { d: daempf(w.d) }); }
function tonStep() { if (!S.ton) { if (TQ) tonAus(); return; } if (!TQ || TQ.head !== S.head) tonAn(); if (!TQ) return; const t = AC.currentTime, p = tonTeile(); TQ.m.gain.setTargetAtTime(S.play && !S.quiz && !document.hidden ? 0.9 : 0, t, 0.06); for (const k in TQ.k) TQ.k[k].g.gain.setTargetAtTime(S.solo && disc() && S.solo !== k ? 0 : clamp(TAN[k] * Math.pow(10, (p[k] + p.d - 86) / 20), 0, 0.9), t, 0.09); }
document.addEventListener('visibilitychange', () => { if (document.hidden && TQ) TQ.m.gain.setTargetAtTime(0, AC.currentTime, 0.05); });
