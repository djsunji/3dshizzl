// Rechnungen ohne Bild: Stickstoff im Gewebe (Tauchen, Flug), Flasche, Keime auf dem Essen, Krankheitsbeginn, Mücken,
// Malaria und Quecksilber. Auch mit node prüfbar (gesundheit/src/pruefen.js). Lehrwerte, keine Tauchtabelle und keine Medizin.
const R = (function () {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const lerp = (a, b, u) => a + (b - a) * u;
  const vent = p => smooth(p, 0, 0.12) * (1 - smooth(p, 0.34, 0.52)), atr = p => smooth(p, 0.82, 0.91) * (1 - smooth(p, 0.95, 1.0));   // Herzschlag für 30-herz.js
  const avOpen = () => 0, slOpen = () => 0;

  /* ---------- Druck ---------- */
  const pAlt = ft => 1.01325 * Math.pow(1 - 6.8756e-6 * ft, 5.2559);                           // bar, Normatmosphäre
  const pDepth = m => 1.01325 + m * 1.025 * 9.81 / 100;                                        // Meerwasser: rund 1 bar je 10 m
  const N2 = p => Math.max(0, p - 0.0627) * 0.7902;                                            // Stickstoffdruck in der Lunge (Luft, feucht)

  /* ---------- Gewebe nach Bühlmann ZH-L16C: Halbwertszeit (min), a, b ---------- */
  const TIS = [[5, 1.1696, 0.5578], [12.5, 0.8618, 0.7222], [27, 0.62, 0.8126], [54.3, 0.4701, 0.8693], [109, 0.35, 0.9092], [239, 0.2737, 0.9403], [635, 0.2327, 0.9653]];
  const TN = ['Blood, brain', 'Spinal cord', 'Skin', 'Muscle', 'Muscle, fat', 'Joints, fat', 'Joints, tendons'];
  const load1 = (P, i, pa) => { const M = TIS[i][1] + pa / TIS[i][2]; return (P - pa) / (M - pa); };
  const loadOf = (Ps, pa) => { let m = 0; for (let i = 0; i < Ps.length; i++) m = Math.max(m, load1(Ps[i], i, pa)); return m; };
  const START = () => TIS.map(() => N2(pAlt(0)));

  // Zeitachse des Bildes: u 0…100. Tauchgang 0–30, Warten 30–60, Flug 60–100. o: { D m, bt min, W h, A ft }
  const U = { dive: 30, wait: 60, T: 100 };
  function diveRun(o) {
    const P = START(), seg = [], dt = 0.5, down = o.D / 18, rise = o.D / 9, prof = [];          // 18 m/min hinab, 9 m/min hinauf
    const step = (pa, d) => { const pi = N2(pa); for (let i = 0; i < P.length; i++) P[i] += (pi - P[i]) * (1 - Math.exp(-Math.LN2 * d / TIS[i][0])); };
    let t = 0, bub = 0, stops = 0;
    const put = (ph, depth, alt) => { const pa = alt === undefined ? pDepth(depth) : pAlt(alt), L = loadOf(P, pa), tg = smooth(L, 0.12, 0.8) * (ph === 'flight' ? 1 : 0.2); prof.push({ ph, t, depth, alt: alt || 0, pa, P: P.slice(), L, bub: 0, tg }); };
    const go = (ph, dur, depth, alt) => { const n = Math.max(1, Math.ceil(dur / dt)), d = dur / n; for (let k = 1; k <= n; k++) { const u = k / n, de = depth(u), al = alt ? alt(u) : undefined; step(al === undefined ? pDepth(de) : pAlt(al), d); t += d; put(ph, de, al); } };
    put('dive', 0);
    if (o.D > 0) {
      go('dive', down, u => o.D * u); go('dive', Math.max(1, o.bt - down), () => o.D);
      // Auftauchen: solange die nächste Stufe (3 m) nicht erlaubt ist, warten. Muss der Taucher warten, war es ein Tauchgang mit Dekompressionsstopps.
      let d0 = o.D; while (d0 > 0) { const nx = Math.max(0, Math.ceil(d0 / 3 - 1e-9) * 3 - 3); let g = 0; while (loadOf(P, pDepth(nx)) > 1 && g++ < 600) { go('dive', 0.5, () => d0); stops += 0.5; } const a = d0; go('dive', (a - nx) / 9, u => lerp(a, nx, u)); d0 = nx; }
    }
    const tS = t; prof[prof.length - 1].surf = true; if (o.W > 0) go('wait', o.W * 60, () => 0);
    const tW = t; go('flight', 15, () => 0, u => o.A * u); go('flight', 90, () => 0, () => o.A); go('flight', 15, () => 0, u => o.A * (1 - u));
    // Bildzeit und Blasen (wachsen in Minuten, gehen langsamer weg)
    let last = 0; for (const p of prof) { p.u = p.ph === 'dive' ? p.t / Math.max(tS, 1e-6) * U.dive : p.ph === 'wait' ? U.dive + (p.t - tS) / Math.max(tW - tS, 1e-6) * (U.wait - U.dive) : U.wait + (p.t - tW) / (t - tW) * (U.T - U.wait); const d = p.t - last; last = p.t; bub += (p.tg - bub) * (1 - Math.exp(-d / (p.tg > bub ? 14 : 45))); p.bub = bub; }
    const fl = prof.filter(p => p.ph === 'flight');
    return { run: prof, tS, tW, T: U.T, deco: stops > 0, stops: Math.round(stops), peak: Math.max(...fl.map(p => p.L)), bub: Math.max(...fl.map(p => p.bub)) };
  }
  // Ohne Tauchen: Steigen ohne Druckkabine auf H ft, dort bleiben, sinken. pre: Minuten 100 % Sauerstoff vor dem Steigen
  const ALT = { up: 15, stay: 60, dn: 15 };
  function altRun(o) {
    const P = START(), prof = [], dt = 0.5; let bub = 0, tu = 0; const pre = o.pre || 0; let pi = 0; void pi;
    for (let t = 0; t < pre; t += dt) for (let i = 0; i < P.length; i++) P[i] *= Math.exp(-Math.LN2 * dt / TIS[i][0]);
    const Tm = ALT.up + ALT.stay + ALT.dn;
    for (let t = 0; t <= Tm + 1e-6; t += dt) {
      const alt = o.H * (t < ALT.up ? t / ALT.up : t < ALT.up + ALT.stay ? 1 : (Tm - t) / ALT.dn), pa = pAlt(Math.max(0, alt)), src = pre ? 0 : N2(pa); if (t > 0) for (let i = 0; i < P.length; i++) P[i] += (src - P[i]) * (1 - Math.exp(-Math.LN2 * dt / TIS[i][0]));
      const L = loadOf(P, pa), tg = smooth(L, 0.9, 2.6); bub += (tg - bub) * (1 - Math.exp(-dt / (tg > bub ? 14 : 30))); tu = t / Tm * 100; prof.push({ ph: 'flight', t, u: tu, depth: 0, alt: Math.max(0, alt), pa, P: P.slice(), L, bub });
    }
    return { run: prof, T: 100, peak: Math.max(...prof.map(p => p.L)), bub: Math.max(...prof.map(p => p.bub)), deco: false, stops: 0 };
  }
  function atU(r, u) { let a = 0, b = r.run.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (r.run[m].u <= u) a = m; else b = m; } const A = r.run[a], B = r.run[b], k = B.u > A.u ? clamp((u - A.u) / (B.u - A.u), 0, 1) : 0, o = { ph: k > 0.5 ? B.ph : A.ph, u }; for (const q of ['t', 'depth', 'alt', 'pa', 'L', 'bub']) o[q] = lerp(A[q], B[q], k); o.P = A.P.map((v, i) => lerp(v, B.P[i], k)); return o; }
  // Regel nach dem Tauchen: EASA 24 h; FAA AIM: 12 h (ohne Stopps, bis 8,000 ft), sonst 24 h
  const rule = (W, deco, A) => W >= 24 ? 'ok' : W >= 12 && !deco && A <= 8000 ? 'faa' : 'no';
  // Bläschen nach Körperstelle: Gelenke zuerst, dann Haut, Lunge, Rückenmark und Hirn
  const site = (k, b) => smooth(b, { joint: 0.12, skin: 0.3, lung: 0.5, nerve: 0.62 }[k], { joint: 0.45, skin: 0.65, lung: 0.9, nerve: 1 }[k]);

  /* ---------- Flasche: Druck, gelöstes Gas, Blasen ---------- */
  function bottle(slow) { const run = [], dt = 0.1; let c = 3, n = 0; for (let t = 0; t <= 24.001; t += dt) { const p = slow ? lerp(3, 1, clamp((t - 3) / 18, 0, 1)) : lerp(3, 1, smooth(t, 3, 3.4)), ex = c - p, b = Math.max(0, ex - 0.45); run.push({ t, p, c, n: b, ex }); c -= dt * (Math.max(0, ex) * 0.32 + b * 0.16); n += b; } return { run, dt, T: 24, n }; }

  /* ---------- Keime: Wachstum nach Temperatur (Wurzelmodell), Staphylokokken-Gift ---------- */
  function mu(T) { if (T <= 6 || T >= 47.5) return 0; const s = 0.0455 * (T - 6) * (1 - Math.exp(0.28 * (T - 47.5))); return s * s; }   // je Stunde (natürlicher Logarithmus)
  const dbl = T => { const m = mu(T); return m > 0 ? Math.LN2 / m * 60 : Infinity; };                                                  // Minuten je Verdoppelung
  // heat: Stunde, in der das Essen kurz auf 75 °C erhitzt wird (oder −1)
  function germs(T, heat) { const run = [], dt = 0.05; let l = 3, tox = 0; for (let t = 0; t <= 12.0001; t += dt) { const hot = heat >= 0 && t >= heat && t < heat + 0.25, Tn = hot ? 75 : heat >= 0 && t >= heat ? 60 : T; if (Tn >= 55) l = Math.max(0, l - dt * (Tn >= 70 ? 60 : 4)); else l = Math.min(9, l + mu(Tn) * dt / Math.LN10); if (l > 5.5 && Tn < 48) tox = Math.min(1, tox + dt * smooth(l, 5.5, 7.5) * 0.9); run.push({ t, l, tox, T: Tn }); } return { run, dt, T: 12 }; }

  /* ---------- Beginn der Krankheit nach dem Essen (Stunden; CDC) ---------- */
  const GERM = {
    staph: { n: 'Staphylococcus aureus', s: 'toxin', lo: 0.5, hi: 8, on: 3, src: 'food touched by hand: sandwiches, sliced meat, pastries' },
    perf: { n: 'Clostridium perfringens', s: '', lo: 6, hi: 24, on: 12, src: 'large pots of meat and gravy kept warm' },
    noro: { n: 'Norovirus', s: '', lo: 12, hi: 48, on: 30, src: 'infected people, salad, fruit, shellfish, surfaces' },
    salm: { n: 'Salmonella', s: '', lo: 6, hi: 144, on: 24, src: 'raw or undercooked chicken, eggs, raw milk' },
  };
  // Flug von 8 h, gegessen wird 1 h nach dem Start. Rückgabe: Übelkeit 0…1 für Kapitän und Erste Offizierin
  const FL = 8, EAT = 1;
  function crew(t, germ, split) { const g = GERM[germ], f = d => smooth(t - EAT, g.on + d - 0.3, g.on + d + 0.5); return [f(0), split ? 0 : f(0.35)]; }

  /* ---------- Mücken: Stechlust über den Tag (0…1) ---------- */
  const bump = (h, m, s) => { let d = Math.abs(h - m); d = Math.min(d, 24 - d); return Math.exp(-d * d / (2 * s * s)); };
  const bite = { ano: h => clamp(bump(h, 0, 4), 0, 1), aed: h => clamp(bump(h, 7.8, 1.5) * 0.9 + bump(h, 17, 1.7) + 0.22 * smooth(h, 6, 8) * (1 - smooth(h, 17, 19)), 0, 1) };
  const sun = h => Math.sin((h - 6) / 12 * Math.PI);                                          // Tropen: Sonne 6 bis 18 Uhr

  /* ---------- Malaria: Tage seit dem Stich ---------- */
  const MD = 21;
  function mal(d, treat) { const tr = treat && d > 13 ? Math.exp(-(d - 13) * 1.6) : 1, inf = 0.34 * smooth(d, 8, 17) * tr, ph = ((d - 12) % 2 + 2) % 2, pk = d >= 11.8 ? Math.exp(-Math.pow((ph > 1 ? ph - 2 : ph) / 0.3, 2)) : 0; return { d, inf, T: 36.8 + 3.4 * pk * Math.min(1, tr * 1.2) * (tr < 0.2 ? 0 : 1), burst: pk * tr, stage: d < 0.05 ? 'bite' : d < 8 ? 'liver' : d < 11.8 ? 'blood' : tr < 0.25 ? 'better' : 'ill', home: d >= 2 }; }

  /* ---------- Quecksilber auf Aluminium (Stunden, Lehrwerte) ---------- */
  const MH = 48; const merc = t => ({ t, film: smooth(t, 0.3, 6), grow: smooth(t, 1, 34), crack: smooth(t, 14, 44) });

  return { clamp, smooth, lerp, vent, atr, avOpen, slOpen, pAlt, pDepth, N2, TIS, TN, load1, loadOf, U, diveRun, altRun, ALT, atU, rule, site, bottle, mu, dbl, germs, GERM, FL, EAT, crew, bite, sun, MD, mal, MH, merc };
})();
if (typeof module !== 'undefined') module.exports = R;
