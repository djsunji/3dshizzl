// Höhen um Bern-Belp aus ../anflugkarte/bern-data.js. Lage in km: x nach Osten, z nach Süden, Ursprung = Schwelle 14; Höhen in km. Aus anflugkarte/.
const FTK = 0.0003048;
const _cl = VM.cl;
const sstep = (a, b, v) => { const u = _cl((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

/* ---------- Gelände ---------- */
const GEO = (typeof window !== 'undefined' ? window : globalThis).BERNLAND;
if (!GEO) { document.querySelector('#err').style.display = 'flex'; document.querySelector('#err').textContent = 'The terrain could not be loaded. Please reload the page.'; throw new Error('BERNLAND'); }
function unpack(o) {
  const s = typeof atob === 'function' ? atob(o.b) : Buffer.from(o.b, 'base64').toString('latin1'), n = o.n, H = new Float32Array(n * n), I = new Int32Array(n * n); let k = 0;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const p = i && j ? I[j * n + i - 1] + I[(j - 1) * n + i] - I[(j - 1) * n + i - 1] : i ? I[j * n + i - 1] : j ? I[(j - 1) * n + i] : 0; let d = s.charCodeAt(k++);
    if (d === 127) { d = (s.charCodeAt(k) << 8 | s.charCodeAt(k + 1)) - 32768; k += 2; } else if (d > 127) d -= 256;
    I[j * n + i] = p + d;
  }
  for (let i = 0; i < n * n; i++) H[i] = I[i] / 1000;
  return { H, n, x0: o.x0, z0: o.z0, d: o.d };
}
const bil = (R, x, z) => { const u = _cl((x - R.x0) / R.d, 0, R.n - 1.001), v = _cl((z - R.z0) / R.d, 0, R.n - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * R.n + i; return (R.H[k] * (1 - a) + R.H[k + 1] * a) * (1 - b) + (R.H[k + R.n] * (1 - a) + R.H[k + R.n + 1] * a) * b; };
const HI = unpack(GEO.in), HO = unpack(GEO.out);
const IN = { x0: HI.x0, z0: HI.z0, x1: HI.x0 + (HI.n - 1) * HI.d, z1: HI.z0 + (HI.n - 1) * HI.d };
const inside = (x, z) => x > IN.x0 && x < IN.x1 && z > IN.z0 && z < IN.z1;
// Rand: innen und aussen gleich hoch (aussen 500 m, innen 80 m)
for (let j = 0; j < HI.n; j++) for (let i = 0; i < HI.n; i++) { const e = Math.min(i, j, HI.n - 1 - i, HI.n - 1 - j); if (e > 12) continue; const c = j * HI.n + i; HI.H[c] += (bil(HO, HI.x0 + i * HI.d, HI.z0 + j * HI.d) - HI.H[c]) * (1 - e / 12); }
const hAt = (x, z) => inside(x, z) ? bil(HI, x, z) : bil(HO, x, z);
const gFt = (x, z) => hAt(x, z) / FTK;

