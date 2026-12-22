// Rechenkern: Welle, Dipol, Strahlungsdiagramme, Yagi (gekoppelte Dipole), Öffnungen, Modulation, Spektrum, Antennen am Flugzeug. Ohne Bühne, auch mit node prüfbar.
const R = (function () {
  const PI = Math.PI, TAU = PI * 2, D = PI / 180, C0 = 299.792458;                       // Lichtgeschwindigkeit in m/µs: λ (m) = C0 / f (MHz)
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, smooth = (v, a, b) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const lambda = f => C0 / f, db = g => 10 * Math.log10(Math.max(g, 1e-9));
  const BANDS = [['VLF', 0.003, 0.03], ['LF', 0.03, 0.3], ['MF', 0.3, 3], ['HF', 3, 30], ['VHF', 30, 300], ['UHF', 300, 3000], ['SHF', 3000, 30000], ['EHF', 30000, 300000]];
  const band = f => { const b = BANDS.find(b => f >= b[1] && f < b[2]); return b ? b[0] : ''; };
  // Empfang: Winkel zwischen Empfangsantenne und Feld. Linear: cos, zirkular: 1/√2 bei jeder Stellung. Spannung als Anteil des Höchstwerts
  const receive = (pol, tilt) => pol === 'c' ? Math.SQRT1_2 : Math.abs(Math.cos((pol === 'v' ? tilt : 90 - tilt) * D));

  /* ---------- Dipol der Länge L (in λ), Achse y, Strom sin(k(L/2 − |y|)) ---------- */
  const current = (L, y) => { const l = PI * L, m = l > PI / 2 ? 1 : Math.sin(l) || 1; return Math.sin(Math.max(0, l - TAU * Math.abs(y))) / m; };     // auf den Strombauch bezogen
  const dipF = (L, cy) => { const l = PI * L, s = Math.sqrt(Math.max(0, 1 - cy * cy)); return s < 1e-4 ? 0 : (Math.cos(l * cy) - Math.cos(l)) / s; };
  // Stromfunktion ρ·H: ihre Höhenlinien sind die elektrischen Feldlinien. r, y in λ, t in Umläufen
  function psi(L, x, y, t) { const l = L / 2, w = TAU * t, r = Math.hypot(x, y), a = Math.hypot(x, y - l), b = Math.hypot(x, y + l); return Math.cos(w - TAU * a) + Math.cos(w - TAU * b) - 2 * Math.cos(PI * L) * Math.cos(w - TAU * r); }
  // Speisewiderstand: 73 + j42 Ω beim halben λ, Blindanteil über die Länge (Lehrformel für einen dünnen Stab). match: Anteil der Leistung, die in die Antenne geht
  const input = L => { const l = PI * L, s = Math.max(0.05, Math.abs(Math.sin(l))), Rr = L < 0.25 ? 197 * L * L : lerp(12.3, 73, (L - 0.25) / 0.25); return { R: L <= 0.5 ? Rr : 73 / (s * s), X: clamp(-420 / Math.tan(l), -5000, 5000) }; };
  const match = L => { const z = input(L), g = ((z.R - 73) ** 2 + z.X ** 2) / ((z.R + 73) ** 2 + z.X ** 2); return 1 - g; };

  /* ---------- Yagi: Reflektor, Strahler, Direktoren als gekoppelte Halbwellendipole ---------- */
  function sici(x) { let si = 0, ci = 0; const n = Math.max(60, Math.ceil(x * 12)), h = x / n; for (let i = 0; i < n; i++) { const u = (i + 0.5) * h; si += Math.sin(u) / u * h; ci += (Math.cos(u) - 1) / u * h; } return [si, ci + Math.log(x) + 0.5772156649]; }
  function mutual(d) { const l = 0.5, q = Math.hypot(d, l), a = sici(TAU * d), b = sici(TAU * (q + l)), c = sici(TAU * (q - l)); return [30 * (2 * a[1] - b[1] - c[1]), -30 * (2 * a[0] - b[0] - c[0])]; }
  function solve(A, b) {                                                                 // komplex, Gauss mit Pivot
    const n = b.length, mul = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]], inv = p => { const m = p[0] * p[0] + p[1] * p[1]; return [p[0] / m, -p[1] / m]; }, sub = (p, q) => [p[0] - q[0], p[1] - q[1]], M = A.map((r, i) => r.map(x => x.slice()).concat([b[i].slice()]));
    for (let i = 0; i < n; i++) { let p = i; for (let k = i; k < n; k++) if (Math.hypot(...M[k][i]) > Math.hypot(...M[p][i])) p = k; [M[i], M[p]] = [M[p], M[i]]; const v = inv(M[i][i]); for (let k = 0; k < n; k++) if (k !== i) { const f = mul(M[k][i], v); for (let j = i; j <= n; j++) M[k][j] = sub(M[k][j], mul(f, M[i][j])); } }
    return M.map((r, i) => mul(r[n], inv(r[i])));
  }
  // Elemente: { x (λ), len (λ), i: [re, im] }. n = 1 … 8: 1 nur Strahler, 2 mit Reflektor, ab 3 mit Direktoren
  const YC = {}; function yagi(n) {
    if (YC[n]) return YC[n]; const E = []; if (n > 1) E.push({ x: -0.2, len: 0.5 }); E.push({ x: 0, len: 0.473, fed: 1 }); for (let k = 0; k < n - 2; k++) E.push({ x: 0.2 + 0.25 * k, len: 0.44 - 0.003 * k });
    const Z = E.map((a, i) => E.map((b, j) => i === j ? [73 * (a.len / 0.5) ** 2, 42.5 + 1500 * (a.len - 0.5)] : mutual(Math.abs(a.x - b.x)))), I = solve(Z, E.map(e => [e.fed ? 1 : 0, 0])), m = Math.max(...I.map(z => Math.hypot(...z)));
    E.forEach((e, i) => { e.i = [I[i][0] / m, I[i][1] / m]; }); return YC[n] = E;
  }

  /* ---------- Öffnungen (Parabol, Flachantenne): Strahl aus der Belegung (1 − ρ²)^p ---------- */
  const j0 = x => { let s = 0; const n = 36; for (let i = 0; i < n; i++) s += Math.cos(x * Math.sin((i + 0.5) / n * PI)); return s / n; };
  const AP = {}; function aperture(p, u) { const N = 420, uM = 105; if (!AP[p]) { const t = AP[p] = new Float32Array(N + 1); let n0 = 0; for (let k = 0; k <= N; k++) { let s = 0; for (let i = 0; i < 48; i++) { const r = (i + 0.5) / 48; s += (p ? Math.pow(1 - r * r, p) : 1) * j0(k / N * uM * r) * r; } if (!k) n0 = s; t[k] = s / n0; } } const q = Math.min(N - 1e-3, Math.abs(u) / uM * N), i = q | 0; return lerp(AP[p][i], AP[p][i + 1], q - i); }

  /* ---------- Felddiagramme: e(d) für die Richtung d = [x, y, z] (Hauptstrahl +x, y oben), Höchstwert 1 ---------- */
  const TYPES = ['dipole', 'mono', 'loop', 'yagi', 'dish', 'plate', 'array', 'patch'];
  function pattern(k, o) {
    o = o || {}; let f;
    if (k === 'dipole' || k === 'mono') { const L = k === 'mono' ? 2 * (o.L || 0.25) : o.L || 0.5; f = d => k === 'mono' && d[1] < -0.02 ? 0 : Math.abs(dipF(L, d[1])); }
    else if (k === 'loop') f = d => Math.sqrt(Math.max(0, 1 - d[2] * d[2]));               // kleine senkrechte Schleife in der x-y-Ebene: Null quer dazu
    else if (k === 'yagi') { const E = yagi(o.n || 3); f = d => { let a = 0, b = 0; for (const e of E) { const p = TAU * e.x * d[0], c = Math.cos(p), s = Math.sin(p); a += e.i[0] * c - e.i[1] * s; b += e.i[0] * s + e.i[1] * c; } return Math.hypot(a, b) * Math.abs(dipF(0.5, d[2])); }; }
    else if (k === 'dish') { const D0 = o.D || 10; f = d => { const s = Math.sqrt(d[1] * d[1] + d[2] * d[2]), u = PI * D0 * s, sp = 0.028 * (0.6 + 0.4 * Math.cos(9 * Math.acos(clamp(d[0], -1, 1)))); if (d[0] <= 0) return sp * 0.8; return Math.max(Math.abs(aperture(1, u) - 0.045 * aperture(0, u * 0.2)) / 0.955 * (0.5 + 0.5 * d[0]), sp * (1 - Math.exp(-s * D0 / 3))); }; }
    else if (k === 'plate') { const D0 = o.D || 10; f = d => { const s = Math.sqrt(d[1] * d[1] + d[2] * d[2]); return d[0] <= 0 ? 0.004 : Math.abs(aperture(1.5, PI * D0 * s)) * Math.sqrt(d[0]); }; }
    else if (k === 'array') { const n = o.n || 8, s0 = Math.sin((o.steer || 0) * D), af = u => { const x = PI / 2 * u; return Math.abs(Math.sin(x)) < 1e-6 ? 1 : Math.abs(Math.sin(n * x) / (n * Math.sin(x))); }; f = d => d[0] <= 0 ? 0 : af(d[2] - s0) * af(d[1]) * Math.sqrt(d[0]); }
    else f = d => d[0] < -0.35 ? 0.04 : Math.max(0.04, Math.pow(clamp((d[0] + 0.35) / 1.35, 0, 1), 0.75));   // Patch: Halbkugel
    let m = 0, sum = 0, w = 0, best = [1, 0, 0]; const N = 180, M2 = 360, fine = ['dish', 'plate', 'array'].includes(k);
    for (let i = 0; i < N; i++) { const th = (i + 0.5) / N * PI, s = Math.sin(th), c = Math.cos(th); for (let j = 0; j < M2; j += 1) { const ph = (j + 0.5) / M2 * TAU, d = k === 'loop' ? [s * Math.cos(ph), s * Math.sin(ph), c] : fine || k === 'patch' ? [c, s * Math.cos(ph), s * Math.sin(ph)] : [s * Math.cos(ph), c, s * Math.sin(ph)]; if (fine && k !== 'array' && j) { continue; } const e = f(d), ww = fine && k !== 'array' ? s * M2 : s; if (e > m) { m = e; best = d; } sum += e * e * ww; w += ww; } }
    if (fine) { const d = [Math.cos((o.steer || 0) * D), 0, Math.sin((o.steer || 0) * D)], e = f(d); if (e >= m * 0.99) { m = Math.max(m, e); best = d; } }
    const gain = m * m / (sum / w); return { e: d => f(d) / m, gain, dbi: db(gain), best };
  }
  // Schnitt in der waagrechten Ebene: Winkel (Grad) → Feld. bw: Breite bei −3 dB, sl: höchste Nebenkeule in dB
  function cut(P, steer) {
    const a0 = steer || 0, at = a => P.e([Math.cos(a * D), 0, Math.sin(a * D)]), H = Math.SQRT1_2 * at(a0); let l = null, r = null; for (let a = 0; a <= 180; a += 0.05) { if (r === null && at(a0 + a) < H) r = a; if (l === null && at(a0 - a) < H) l = a; if (l !== null && r !== null) break; }
    const one = s => { let p = at(a0), a = 0; while (a < 180) { const q = at(a0 + s * (a + 0.2)); if (q > p + 1e-9 && p < 0.7) break; p = q; a += 0.2; } let m = 0; for (; a < 175; a += 0.2) m = Math.max(m, at(a0 + s * a)); return m; };
    return { bw: l === null || r === null ? 360 : l + r, sl: 20 * Math.log10(Math.max(1e-4, one(1), one(-1))) };
  }
  const beam = (l, d) => 70 * l / d;                                                      // Faustregel in Grad
  const steerOf = ph => Math.asin(clamp(ph / 180, -1, 1)) / D;                             // Abstand λ/2: sin θ = Phasenschritt / 180°

  /* ---------- Modulation. u: Zeit in Umläufen (1 Umlauf = 2 ms), n: Schwingungen des Tons je Umlauf (n × 0.5 kHz) ---------- */
  const FC = 26, VOICE = [[1, 0.42, 0.3], [2, 0.34, 1.9], [3, 0.2, 4.1], [5, 0.24, 0.7], [6, 0.1, 2.2]];                               // Träger im Bild; Anteile der Sprache
  const fc = S => S.kind === 'key' ? 2 * FC : FC;                                          // Morse: ganzer Text in zwei Umläufen, darum mehr Schwingungen
  let vMax = 0; const vraw = (u, sh) => VOICE.reduce((s, [k, a, p]) => s + a * Math.cos(TAU * k * u + p + (sh || 0)), 0); for (let i = 0; i < 2000; i++) vMax = Math.max(vMax, Math.abs(vraw(i / 2000)));
  const audio = (S, u) => S.src === 'voice' ? vraw(u) / vMax : Math.cos(TAU * S.n * u), audioQ = (S, u) => S.src === 'voice' ? vraw(u, -PI / 2) / vMax : Math.sin(TAU * S.n * u);
  const parts = S => S.src === 'voice' ? VOICE.map(([k, a]) => [k, a / vMax]) : [[S.n, 1]];
  const KEY = (function () { const code = { Z: '--..', U: '..-', E: '.' }; let s = ''; for (const c of 'ZUE') { for (const x of code[c]) s += (x === '.' ? '1' : '111') + '0'; s += '00'; } return s + '0000'; })();
  const key = u => KEY[Math.floor(((u % 1 + 1) % 1) * KEY.length)] === '1' ? 1 : 0;
  const BITS = [1, 0, 1, 1, 0, 0, 1, 0], bit = u => BITS[Math.floor(((u % 1 + 1) % 1) * 8)];
  const pulse = (S, u) => { const x = ((u * S.prf) % 1 + 1) % 1; return x < S.pw / 100 ? 1 : 0; };
  const env = (S, u) => S.kind === 'cw' ? 1 : S.kind === 'key' ? key(u / 2) : S.kind === 'am' ? 1 + S.m * audio(S, u) : S.kind === 'pulse' ? pulse(S, u) : 1;
  const beta = S => S.dev / (S.src === 'voice' ? 2 : S.n);                                  // Modulationsindex: Hub / Tonfrequenz (Hub in halben kHz)
  function phiF(S, u) { return S.src === 'voice' ? VOICE.reduce((s, [k, a, p]) => s + S.dev / k * a / vMax * Math.sin(TAU * k * u + p), 0) : beta(S) * Math.sin(TAU * S.n * u); }
  function wave(S, u) {
    const c = TAU * fc(S) * u; switch (S.kind) {
      case 'am': return Math.max(0, env(S, u)) * Math.cos(c); case 'ssb': return S.m * (audio(S, u) * Math.cos(c) - audioQ(S, u) * Math.sin(c)); case 'fm': return Math.cos(c + phiF(S, u));
      case 'psk': return Math.cos(c + (bit(u) ? 0 : PI)); case 'key': case 'pulse': return env(S, u) * Math.cos(c); default: return Math.cos(c);
    }
  }
  // Ton nach dem Empfänger. bfo: zugesetzter Träger (null = keiner), tune: Verstimmung in Umlaufschritten
  function recovered(S, u) {
    switch (S.kind) {
      case 'am': return Math.max(0, 1 + S.m * audio(S, u)) - 1; case 'fm': return audio(S, u); case 'ssb': return S.bfo ? parts(S).reduce((s, [k, a], i) => s + S.m * a * Math.cos(TAU * (k + S.off) * u + (S.src === 'voice' ? VOICE[i][2] : 0)), 0) : Math.hypot(audio(S, u), audioQ(S, u)) * S.m - 0.6 * S.m;
      case 'key': return S.bfo ? key(u / 2) * Math.cos(TAU * 8 * u) : 0; case 'psk': return bit(u) ? 1 : -1; case 'pulse': return pulse(S, u); default: return 0;
    }
  }
  // Spektrum: [Abstand vom Träger in kHz, Höhe]. Übersteuertes AM: Fourier-Reihe der abgeschnittenen Hüllkurve
  function bess(n, x) { let s = 0; for (let i = 0; i < 64; i++) { const t = (i + 0.5) / 64 * PI; s += Math.cos(n * t - x * Math.sin(t)); } return s / 64; }
  function spectrum(S) {
    const o = []; if (S.kind === 'cw') return [[0, 1]]; if (S.kind === 'ssb') return parts(S).map(([k, a]) => [k / 2, S.m * a * 0.5]);
    if (S.kind === 'am') { if (S.m <= 1) { o.push([0, 1]); for (const [k, a] of parts(S)) o.push([k / 2, S.m * a / 2], [-k / 2, S.m * a / 2]); return o; } for (let k = 0; k <= 16; k++) { let a = 0, b = 0; for (let i = 0; i < 256; i++) { const u = i / 256, e = Math.max(0, env(S, u)); a += e * Math.cos(TAU * k * u); b += e * Math.sin(TAU * k * u); } const h = Math.hypot(a, b) / 256; if (h > 0.006) { o.push([k / 2, h]); if (k) o.push([-k / 2, h]); } } return o; }
    if (S.kind === 'fm') { if (S.src === 'tone') { const b = beta(S); for (let k = 0; k * S.n / 2 <= 12; k++) { const h = Math.abs(bess(k, b)); if (h > 0.01) { o.push([k * S.n / 2, h]); if (k) o.push([-k * S.n / 2, h]); } } return o; } for (let k = -24; k <= 24; k++) { let a = 0, b = 0; for (let i = 0; i < 256; i++) { const u = i / 256, p = phiF(S, u) - TAU * k * u; a += Math.cos(p); b += Math.sin(p); } const h = Math.hypot(a, b) / 256; if (h > 0.01) o.push([k / 2, h]); } return o; }
    // Puls, Tastung und Phase: Spektrum breitet sich mit kürzeren Zeichen aus (Darstellung als sin x / x)
    const w = S.kind === 'pulse' ? S.pw / 100 / S.prf * 2 : S.kind === 'psk' ? 0.25 : 8, st = S.kind === 'pulse' ? S.prf / 2 : S.kind === 'psk' ? 0.5 : 0.06, K = S.kind === 'key' ? 5 : 40; for (let k = -K; k <= K; k++) { const f = k * st, x = PI * f * w, h = Math.abs(x) < 1e-6 ? 1 : Math.abs(Math.sin(x) / x); if (Math.abs(f) <= 12 && h > 0.012) o.push([f, h * (S.kind === 'key' ? 1 : 0.8)]); } return o;
  }
  const topTone = S => S.src === 'voice' ? 3 : S.n / 2;
  const bandwidth = S => ({ cw: 0, key: 0.1, am: 2 * topTone(S) * (S.m > 1 ? 2.5 : 1), ssb: topTone(S), fm: 2 * (S.dev / 2 + topTone(S)) })[S.kind];          // kHz, FM nach Carson
  const sideShare = m => { const q = m * m / 2; return q / (1 + q); };                       // Anteil der Leistung in den Seitenbändern bei einem Ton
  const avgPower = (pk, pwUs, prf) => pk * pwUs * 1e-6 * prf;

  /* ---------- Antennen am Flugzeug: Frequenz (MHz), Polarisation, Modulation, Lage ---------- */
  // x: Station ab Bugspitze (m), s: 't' Rumpfrücken, 'b' Bauch, 'f' Seitenleitwerk, 'n' Radom. z: Abstand nach links
  const ANT = [
    { id: 'wxr', n: 'Weather radar', f: 9375, band: 'X band', pol: 'horizontal', mod: 'Pulse', s: 'n', x: 0.9, shape: 'Flat plate with slots', beam: 'narrow', why: 'A narrow beam forward. The radome lets the waves through.' },
    { id: 'loc', n: 'Localizer and glide path', f: 110, f2: 332, pol: 'horizontal', mod: 'AM', s: 'n', x: 1.2, shape: 'Horizontal loops in the radome', beam: 'fwd', why: 'The ILS signals come from ahead.' },
    { id: 'vhf1', n: 'VHF 1', f: 127, pol: 'vertical', mod: 'AM (A3E)', s: 't', x: 8.6, shape: 'Blade', beam: 'omni', why: 'On top: clear view to all sides in flight.' },
    { id: 'gps', n: 'GPS', f: 1575.42, pol: 'circular (right-hand)', mod: 'Phase', s: 't', x: 6.4, x2: 7.3, shape: 'Flat patch', beam: 'up', why: 'On top: the satellites are above.' },
    { id: 'tcas', n: 'TCAS', f: 1030, pol: 'vertical', mod: 'Pulse', s: 't', x: 9.9, shape: 'Low dome, four elements', beam: 'omni', why: 'Four elements measure the direction of the reply.' },
    { id: 'atc', n: 'Transponder', f: 1090, pol: 'vertical', mod: 'Pulse', s: 'b', x: 9.6, top: 11.4, shape: 'Small blade', beam: 'omni', why: 'One on top and one below, so no turn hides it from the radar.' },
    { id: 'adf', n: 'ADF', f: 0.4, pol: 'vertical', mod: 'N0N A1A or N0N A2A', s: 't', x: 14.2, x2: 15.2, shape: 'Two crossed loops and a sense antenna', beam: 'eight', why: 'The wavelength is hundreds of metres. A loop with a ferrite core still picks up the magnetic field.' },
    { id: 'sat', n: 'SATCOM', f: 1600, pol: 'circular (right-hand)', mod: 'Phase', s: 't', x: 24.5, shape: 'Array under a fairing', beam: 'up', why: 'On top: the beam is steered to the satellite.' },
    { id: 'dme', n: 'DME', f: 1090, pol: 'vertical', mod: 'Pulse', s: 'b', x: 8.0, x2: 11.0, shape: 'Small blade', beam: 'omni', why: 'Below: the stations are on the ground.' },
    { id: 'mkr', n: 'Marker', f: 75, pol: 'horizontal', mod: 'AM', s: 'b', x: 13.2, shape: 'Flat boat shape', beam: 'down', why: 'It listens straight down, where the marker beam comes from.' },
    { id: 'vhf2', n: 'VHF 2', f: 127, pol: 'vertical', mod: 'AM (A3E)', s: 'b', x: 27.5, shape: 'Blade', beam: 'omni', why: 'Below: best on the ground side, far from VHF 1.' },
    { id: 'vhf3', n: 'VHF 3', f: 127, pol: 'vertical', mod: 'AM or data', s: 't', x: 29.5, shape: 'Blade', beam: 'omni', why: 'Far from VHF 1, so they disturb each other less. Often used for data link.' },
    { id: 'ra', n: 'Radio altimeter', f: 4300, pol: 'linear', mod: 'FM', s: 'b', x: 32.0, x2: 33.0, shape: 'Flat plates, one sends, one receives', beam: 'down', why: 'It looks straight down.' },
    { id: 'hf', n: 'HF', f: 10, pol: 'mixed', mod: 'SSB (J3E)', s: 'f', x: 37.6, shape: 'Slot in the leading edge of the fin', beam: 'omni', why: 'A quarter wave would be 7.5 m. The antenna is built into the fin and a coupler tunes it.' },
    { id: 'vor', n: 'VOR', f: 113, pol: 'horizontal', mod: 'AM and FM', s: 'f', x: 41.5, shape: 'In the tip of the fin', beam: 'omni', why: 'High and free of the fuselage: reception from all sides.' },
  ];
  const quarter = f => lambda(f) / 4;
  return { C0, fc, clamp, lerp, smooth, lambda, db, BANDS, band, receive, current, dipF, psi, input, match, yagi, mutual, aperture, TYPES, pattern, cut, beam, steerOf, FC, VOICE, KEY, BITS, bit, key, audio, audioQ, parts, env, beta, wave, recovered, spectrum, bandwidth, topTone, sideShare, avgPower, pulse, ANT, quarter };
})();
if (typeof module !== 'undefined') module.exports = R;
