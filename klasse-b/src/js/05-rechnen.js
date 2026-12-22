// Rechnungen ohne Bild: Handbuchtabellen der Cessna 172S, Zuschläge für Gras, Gefälle, Nässe und Wind, die Sicherheitsfaktoren der
// Leistungsklasse B und der Ablauf von Start, Abbruch und Landung. Strecken in m, Höhen in m, Fahrt in kt IAS (gs in m/s), Masse in kg.
// Auch mit node prüfbar: node klasse-b/src/pruefen.js
// Quellen: Cessna 172S Pilot's Operating Handbook, Abschnitt 5 (Short Field Takeoff/Landing Distance, 2550 lb und 2200 lb);
// EASA Part-CAT CAT.POL.A.305, .330, .335, .340 mit AMC1/AMC2 CAT.POL.A.305, AMC1/AMC2 CAT.POL.A.330 und GM1 CAT.POL.A.335.
const PB = (function () {
  const FT = 0.3048, KT = 0.514444, LB = 0.45359237, G = 9.80665, SCR = 50 * FT;
  const clampN = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u, sst = (x, a, b) => { const u = clampN((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const M_MAX = 2550 * LB, M_MIN = 2000 * LB;                 // 1157 kg = höchste Startmasse; darunter wird bis 907 kg gerechnet
  /* ---------- Handbuch: Zeilen = Druckhöhe 0 … 8000 ft, Spalten = 0, 10, 20, 30, 40 °C; je [Rollstrecke, Strecke über 50 ft] in ft ---------- */
  const P2 = s => s.trim().split('\n').map(r => r.trim().split(/\s+/).map(c => c.split('/').map(Number)));
  const TO = P2(`860/1465 925/1575 995/1690 1070/1810 1150/1945
    940/1600 1010/1720 1090/1850 1170/1990 1260/2135
    1025/1755 1110/1890 1195/2035 1285/2190 1380/2355
    1125/1925 1215/2080 1310/2240 1410/2420 1515/2605
    1235/2120 1335/2295 1440/2480 1550/2685 1660/2880
    1355/2345 1465/2545 1585/2755 1705/2975 1825/3205
    1495/2605 1615/2830 1745/3075 1875/3320 2010/3585
    1645/2910 1785/3170 1920/3440 2065/3730 2215/4045
    1820/3265 1970/3575 2120/3880 2280/4225 2450/4615`);
  const TO22 = P2(`610/1055 655/1130 705/1205 760/1290 815/1380
    725/1250 785/1340 845/1435 905/1540 975/1650
    870/1490 940/1605 1010/1725 1090/1855 1165/1975
    1050/1800 1130/1940 1220/2090 1310/2240 1400/2395`);        // 2200 lb: 0, 2000, 4000, 6000 ft
  const LD = P2(`545/1290 565/1320 585/1350 605/1380 625/1415
    565/1320 585/1350 605/1385 625/1420 650/1450
    585/1355 610/1385 630/1420 650/1455 670/1490
    610/1385 630/1425 655/1460 675/1495 695/1530
    630/1425 655/1460 675/1495 700/1535 725/1570
    655/1460 680/1500 705/1535 725/1575 750/1615
    680/1500 705/1540 730/1580 755/1620 780/1660
    705/1545 730/1585 760/1625 785/1665 810/1705
    735/1585 760/1630 790/1670 815/1715 840/1755`);
  function look(T, pa, oat, k, dh) { const r = clampN(pa / (dh || 1000), 0, T.length - 1), i = Math.min(T.length - 2, Math.floor(r)), c = clampN(oat / 10, 0, 4), j = Math.min(3, Math.floor(c)), u = r - i, v = c - j; return mix(mix(T[i][j][k], T[i][j + 1][k], v), mix(T[i + 1][j][k], T[i + 1][j + 1][k], v), u); }
  // Masse: Potenz zwischen den Tabellen für 2550 lb und 2200 lb (etwa Masse hoch 2.3), darunter gleich weiter
  function tableTo(m, pa, oat, k) { const a = look(TO, pa, oat, k), b = look(TO22, Math.min(pa, 6000), oat, k, 2000) / look(TO, Math.min(pa, 6000), oat, k), n = Math.log(b) / Math.log(2200 / 2550); return a * Math.pow(m / M_MAX, n) * FT; }
  // Landung: das Handbuch hat nur 2550 lb; leichter = im Verhältnis der Masse kürzer (Lehrwert, wie +10 % je 10 % Masse)
  const tableLd = (m, pa, oat, k) => look(LD, pa, oat, k) * (m / M_MAX) * FT;
  // Wind im Handbuch: −10 % je 9 kt Gegenwind, +10 % je 2 kt Rückenwind (bis 10 kt)
  const windF = w => w >= 0 ? 1 - 0.1 * w / 9 : 1 + 0.1 * -w / 2;
  const credited = w => w >= 0 ? 0.5 * w : 1.5 * w;            // CAT.POL.A.305/.330: 50 % des Gegenwinds, 150 % des Rückenwinds
  const sigma = (pa, oat) => Math.pow(1 - 6.8756e-6 * pa, 5.2559) * 288.15 / (oat + 273.15);
  const densAlt = (pa, oat) => pa + 118.8 * (oat - (15 - 1.98 * pa / 1000));
  const SURF = { paved: { n: 'Paved', wet: 0 }, pavedwet: { n: 'Paved, wet', wet: 1 }, grass: { n: 'Dry grass', wet: 0 }, grasswet: { n: 'Wet grass', wet: 1 } };
  const isGrass = s => s === 'grass' || s === 'grasswet', isWet = s => s === 'pavedwet' || s === 'grasswet';
  const TOF = { paved: 1, pavedwet: 1, grass: 1.2, grasswet: 1.3 };
  const DEF = { m: Math.round(M_MAX), pa: 1500, oat: 15, wind: 0, slope: 0, surf: 'paved', len: 800, stop: 0, clear: 0, fast: 0, high: 0, short: false, tree: 15 };
  const defaults = () => ({ ...DEF });

  /* ---------- Start: vom Handbuch zur verlangten Bahn ---------- */
  function takeoff(c) {
    const w = credited(c.wind), sl0 = tableTo(c.m, 0, 15, 1), tab = tableTo(c.m, c.pa, c.oat, 1), roll = tableTo(c.m, c.pa, c.oat, 0), fw = windF(w), fs = TOF[c.surf], fl = 1 + 0.05 * Math.max(0, c.slope), ext = c.stop > 0 || c.clear > 0;
    const afm = tab * fw, cor = afm * fs * fl, tora = c.len, toda = c.len + c.clear, asda = c.len + c.stop;
    const checks = ext ? [{ n: 'TORA', f: 1, need: cor, have: tora }, { n: 'TODA', f: 1.15, need: 1.15 * cor, have: toda }, { n: 'ASDA', f: 1.3, need: 1.3 * cor, have: asda }] : [{ n: 'TORA', f: 1.25, need: 1.25 * cor, have: tora }];
    const ok = checks.every(k => k.need <= k.have + 0.5), worst = checks.reduce((a, k) => k.need / k.have > a.need / a.have ? k : a);
    // Balken: Meereshöhe 15 °C, dann jeder Zuschlag; Kälte und Gegenwind verkürzen den ersten Abschnitt
    const s0 = Math.min(sl0, tab), kw = Math.min(1, fw), seg = [{ k: 'hb', n: 'Handbook, sea level 15 °C', d: s0 * kw }];
    if (tab > sl0 + 0.5) seg.push({ k: 'da', n: 'Altitude and temperature', d: (tab - sl0) * kw }); if (tab <= sl0 + 0.5) seg[0].n = 'Handbook';
    if (fw > 1) seg.push({ k: 'wind', n: 'Tailwind', d: tab * (fw - 1) });
    if (fs > 1) seg.push({ k: 'surf', n: c.surf === 'grass' ? 'Dry grass × 1.2' : 'Wet grass × 1.3', d: afm * (fs - 1) });
    if (fl > 1) seg.push({ k: 'slope', n: 'Uphill × ' + fl.toFixed(2), d: afm * fs * (fl - 1) });
    seg.push({ k: 'safe', n: 'Safety factor × ' + (ext ? worst.f : 1.25), d: cor * ((ext ? worst.f : 1.25) - 1) });
    // wahrscheinlich gebrauchte Strecke: voller Wind, Gras und Gefälle verlängern (oder verkürzen) die Rollstrecke
    const fr = windF(Math.max(-10, c.wind)), T0 = tab * fr, R0 = roll * fr, real = T0 * fs * (1 + 0.05 * c.slope), rollReal = Math.max(R0 * 0.6, R0 + real - T0);
    return { sl0, tab, roll, fw, w, fs, fl, afm, cor, ext, checks, ok, worst, need: worst.need, have: worst.have, seg, real, rollReal, air: real - rollReal, tora, toda, asda };
  }
  /* ---------- Landung ---------- */
  function landing(c) {
    const w = credited(c.wind), tab = tableLd(c.m, c.pa, c.oat, 1), roll = tableLd(c.m, c.pa, c.oat, 0), sl0 = tableLd(c.m, 0, 15, 1), fw = windF(w), fs = isGrass(c.surf) ? 1.15 : 1, fl = 1 + 0.05 * Math.max(0, -c.slope), wet = isWet(c.surf), fwet = wet ? 1.15 : 1;
    const fsh = c.surf === 'grasswet' && c.short ? 1.6 : 0;                                  // GM1 CAT.POL.A.335: sehr kurzes nasses Gras auf festem Boden bis +60 % (statt 1.15 × 1.15)
    const afm = tab * fw, cor = afm * (fsh || fs) * fl, dry = cor / 0.7, need = dry * (fsh ? 1 : fwet), have = c.len, ok = need <= have + 0.5;
    const s0 = Math.min(sl0, tab), kw = Math.min(1, fw), seg = [{ k: 'hb', n: 'Handbook, sea level 15 °C', d: s0 * kw }];
    if (tab > sl0 + 0.5) seg.push({ k: 'da', n: 'Altitude and temperature', d: (tab - sl0) * kw }); else seg[0].n = 'Handbook';
    if (fw > 1) seg.push({ k: 'wind', n: 'Tailwind', d: tab * (fw - 1) });
    if (fsh) seg.push({ k: 'surf', n: 'Short wet grass × 1.6', d: afm * 0.6 }); else if (fs > 1) seg.push({ k: 'surf', n: 'Grass × 1.15', d: afm * (fs - 1) });
    if (fl > 1) seg.push({ k: 'slope', n: 'Downhill × ' + fl.toFixed(2), d: afm * (fsh || fs) * (fl - 1) });
    seg.push({ k: 'safe', n: 'Margin ÷ 0.7', d: dry - cor }); if (wet && !fsh) seg.push({ k: 'wet', n: 'Wet × 1.15', d: need - dry });
    // wahrscheinlich gebrauchte Strecke: Luftstrecke und Rollstrecke getrennt; zu schnell = längeres Ausschweben und längeres Rollen
    const V = speedsLd(c), fr = windF(Math.max(-10, c.wind)), vr = (V.vref + c.fast) / V.vref, k2 = vr * vr, v0 = V.vref * KT, v1 = (V.vref + c.fast) * KT, air0 = (tab - roll) * fr;
    const float = (v1 * v1 - v0 * v0) / (2 * G * 0.12), extraH = c.high * FT / Math.tan(3.8 * Math.PI / 180), air = air0 + float + extraH;
    const surfR = fsh || fs * fwet, rollReal = Math.max(40, roll * fr * k2 + tab * fr * (surfR - 1) - tab * fr * 0.05 * c.slope), real = air + rollReal;
    return { sl0, tab, roll, fw, w, fs: fsh || fs, fl, fwet: fsh ? 1 : fwet, afm, cor, dry, need, have, ok, seg, air, float, extraH, rollReal, real, V };
  }
  const speedsTo = c => { const u = (c.m / LB - 2200) / 350; return { vlof: clampN(mix(44, 51, u), 41, 51), v50: clampN(mix(50, 56, u), 47, 56), vx: 62 * Math.sqrt(c.m / M_MAX), vy: 74 * Math.sqrt(c.m / M_MAX) }; };
  function speedsLd(c) { const vref = 61 * Math.sqrt(c.m / M_MAX); return { vref, vtd: vref * 0.8 }; }
  // Steigen (ft/min): 730 bei Meereshöhe ISA und 2550 lb, null rund 1,000 ft über der Dienstgipfelhöhe von 14,000 ft; leichter steigt besser
  const roc = (c, vx) => { const da = densAlt(c.pa, c.oat); return Math.max(0, 730 * (1 - da / 16200)) * Math.pow(M_MAX / c.m, 1.6) * (vx ? 0.93 : 1); };
  function climbGrad(c, vx) { const S = speedsTo(c), v = (vx ? S.vx : S.vy) * KT / Math.sqrt(sigma(c.pa, c.oat)), r = roc(c, vx) * FT / 60; return { air: r / v, gnd: r / Math.max(8, v - c.wind * KT), v, roc: roc(c, vx) }; }

  /* ---------- Gelände in der Bahnachse: Neigung zwischen −150 m und 1250 m, davor und dahinter läuft sie weich aus ---------- */
  const EX0 = -700, EDX = 5, EV = (() => { const a = [0]; for (let x = EX0; x < 1900; x += EDX) { const xm = x + EDX / 2; a.push(a[a.length - 1] + EDX * sst(xm, -500, -150) * (1 - sst(xm, 1250, 1650))); } const o = a[-EX0 / EDX]; return a.map(v => v - o); })();
  function ramp(x) { const f = clampN((x - EX0) / EDX, 0, EV.length - 1), i = Math.min(EV.length - 2, Math.floor(f)); return mix(EV[i], EV[i + 1], f - i); }
  const elev = (x, slope) => slope / 100 * ramp(x);

  /* ---------- Rollen: Beschleunigung nimmt mit v² ab; Zeit und Weg passen zur Rollstrecke ---------- */
  function rollTable(gs1, dist, drop) { const N = 200, tr = [{ x: 0, v: 0, t: 0 }]; let x = 0, t = 0; for (let i = 0; i < N; i++) { const va = gs1 * i / N, vb = gs1 * (i + 1) / N, vm = (va + vb) / 2, a = 1 - drop * (vm / gs1) ** 2; x += vm * (vb - va) / a; t += (vb - va) / a; tr.push({ x, v: vb, t }); } const k = dist / x; return tr.map(p => ({ x: p.x * k, v: p.v, t: p.t * k })); }
  const at1 = (T, key, val) => { let a = 0, b = T.length - 1; if (val <= T[0][key]) return T[0]; if (val >= T[b][key]) return T[b]; while (b - a > 1) { const m = (a + b) >> 1; if (T[m][key] <= val) a = m; else b = m; } const u = (val - T[a][key]) / (T[b][key] - T[a][key] || 1), r = {}; for (const k in T[a]) r[k] = typeof T[a][k] === 'number' ? mix(T[a][k], T[b][k], u) : T[a][k]; return r; };
  const DT = 0.1, treeX = c => c.len + Math.max(120, c.clear + 60, c.stop + 60);      // Baumreihe hinter dem Bahnende
  // Start: o = { mode: 'go' | 'stop' (Abbruch bei halber Bahn, wenn 70 % von VLOF fehlen) | 'stopat' (Abbruch immer), climb: 'vx' | 'vy' }
  // Spur { t, x, y (m über dem Bahnanfang), h (m über Grund), v (kt IAS), gs, th (°), thr, brk, flap, on }
  function runTo(c, o) {
    o = o || {}; const R = takeoff(c), S = speedsTo(c), sq = Math.sqrt(sigma(c.pa, c.oat)), wd = c.wind * KT, gsOf = v => Math.max(3, v * KT / sq - wd), g1 = gsOf(S.vlof), RT = rollTable(g1, R.rollReal, 0.42), tr = [], ev = [], el = x => elev(x, c.slope), ias = gs => Math.max(0, (gs + wd) * sq / KT);
    const half = c.len / 2, gh = at1(RT, 'x', half), vHalf = R.rollReal > half ? ias(gh.v) : S.vlof, need = 0.7 * S.vlof, stop = o.mode === 'stopat' || o.mode === 'stop' && vHalf < need, slA = Math.atan(c.slope / 100) * 180 / Math.PI;
    let t = 0; const push = s => tr.push({ t, y: el(s.x) + s.h, thr: 1, brk: 0, flap: 10, on: s.h <= 0.001, ...s });
    ev.push({ k: 'go', t: 0, x: 0, v: 0 });
    if (stop) {
      const th = gh.t; for (t = 0; t < th; t += DT) { const p = at1(RT, 't', t); push({ x: p.x, h: 0, v: ias(p.v), gs: p.v, th: slA }); }
      t = th; ev.push({ k: 'half', t, x: half, v: vHalf }); let x = half, v = gh.v; const dec = (c.surf === 'grasswet' ? 0.13 : c.surf === 'grass' ? 0.22 : c.surf === 'pavedwet' ? 0.24 : 0.36) * G + G * c.slope / 100; let u = 0;
      while (v > 0 && u < 60) { const a = u < 1 ? 0.6 : -dec * clampN((u - 1) / 0.5, 0, 1); push({ x, h: 0, v: ias(v), gs: v, th: slA, thr: u < 1 ? 1 : 0, brk: u < 1 ? 0 : 1 }); v = Math.max(0, v + a * DT); x += v * DT; t += DT; u += DT; }
      push({ x, h: 0, v: 0, gs: 0, th: slA, thr: 0, brk: 1 }); ev.push({ k: 'stopped', t, x, v: 0 }); return { kind: 'to', R, S, tr, ev, T: t, end: x > c.len ? 'overrun' : 'stopped', stopX: x, vHalf, need };
    }
    const tr1 = RT[RT.length - 1].t; for (t = 0; t < tr1; t += DT) { const p = at1(RT, 't', t), v = ias(p.v); push({ x: p.x, h: 0, v, gs: p.v, th: slA + 6 * sst(v, S.vlof - 7, S.vlof) }); }
    if (R.rollReal > half) ev.push({ k: 'half', t: gh.t, x: half, v: vHalf }); t = tr1; ev.push({ k: 'lof', t, x: R.rollReal, v: S.vlof });
    // Luftstrecke bis 50 ft über der Bahn, dann Steigen mit Vx oder Vy (gegenüber der Horizontalen, das Gelände läuft weiter)
    const CG = climbGrad(c, o.climb !== 'vy'), p = clampN(CG.gnd * R.air / SCR, 1.15, 2.4), x0 = R.rollReal, x50 = x0 + R.air; let x = x0, v = S.vlof;
    const xt = treeX(c), vEnd = o.climb === 'vy' ? S.vy : S.vx, xEnd = Math.max(xt + 260, x50 + 200); let hTree = null, hit = false, y50 = 0, yc = 0, vc = 0, xc = 0;
    while (x < xEnd) {
      const u = (x - x0) / R.air; let y, ht;
      if (u < 1) { ht = SCR * Math.pow(Math.max(0, u), p); y = el(x) + ht; v = mix(S.vlof, S.v50, u); ht = Math.max(ht, 0); }
      else {                                                    // Steigen: ein Teil der Leistung geht in die Fahrt, bis Vx oder Vy erreicht ist (für Vy senkt der Pilot die Nase weiter)
        if (!y50) { y50 = yc = el(x50) + SCR; vc = S.v50; xc = x50; ev.push({ k: 'screen', t, x: x50, v: S.v50 }); }
        const dx = x - xc, sp = vc < vEnd - 0.05 ? o.climb === 'vy' ? 0.85 : 0.4 : 0, vt = vc * KT / sq; yc += dx * CG.gnd * (1 - sp); vc = Math.min(vEnd, Math.sqrt(vt * vt + 2 * G * CG.gnd * sp * dx) * sq / KT); xc = x; y = yc; v = vc; ht = y - el(x);
      }
      const gr = u < 1 ? SCR * p * Math.pow(Math.max(0.0001, u), p - 1) / R.air : CG.gnd;
      push({ x, h: ht, v, gs: gsOf(v), th: slA * (1 - clampN(u, 0, 1)) + 6 + clampN(gr, 0, 0.16) * 25, flap: 10 }); tr[tr.length - 1].y = y;
      if (hTree === null && x >= xt - 6) { hTree = y - el(xt); ev.push({ k: 'tree', t, x: xt, v, h: hTree }); if (hTree < c.tree + 1.5) { hit = true; break; } }
      x += gsOf(v) * DT; t += DT;
    }
    return { kind: 'to', R, S, tr, ev, T: tr[tr.length - 1].t, end: hit ? 'trees' : R.rollReal > c.len ? 'off' : 'ok', hTree, vHalf, need, CG, x50, xt };
  }
  function runLd(c) {
    const R = landing(c), V = R.V, sq = Math.sqrt(sigma(c.pa, c.oat)), wd = c.wind * KT, gsOf = v => Math.max(2, v * KT / sq - wd), tr = [], ev = [], el = x => elev(x, c.slope), slA = Math.atan(c.slope / 100) * 180 / Math.PI, va = V.vref + c.fast, h0 = SCR + c.high * FT, q = 1.35;
    // Anflug: gerade auf die Höhe über der Schwelle zu, mit der Neigung am Anfang des Abfangbogens
    const g0 = q * h0 / Math.max(R.air - R.float, 60), xs = -Math.min(620, 45 / g0), yT = h0; let t = 0, x = xs, v = va + 3; const push = s => tr.push({ t, thr: 0, brk: 0, flap: 30, on: s.h <= 0.001, ...s });
    ev.push({ k: 'app', t: 0, x: xs, v });
    while (x < 0) { v = mix(va + 3, va, (x - xs) / -xs); const y = yT - x * g0; push({ x, y, h: y - el(x), v, gs: gsOf(v), th: -1.5, thr: 0.25 }); x += gsOf(v) * DT; t += DT; }
    ev.push({ k: 'thr', t, x: 0, v: va }); const vtd = V.vtd + c.fast * 0.15, La = R.air - R.float; let td = false;
    while (x < R.air) { const u = clampN(x / La, 0, 1), fl = 0.35, h = x < La ? Math.max(fl * (1 - Math.max(0, x - La * 0.85) / R.air), h0 * Math.pow(1 - u, q) + fl * u) : fl * (1 - (x - La) / Math.max(1, R.air - La)), w = clampN((x / R.air - 0.45) / 0.55, 0, 1); v = mix(va, vtd, Math.pow(w, 1.1)); push({ x, y: el(x) + h, h: Math.max(0.002, h), v, gs: gsOf(v), th: slA * u + mix(-1.5, 6, sst(u, 0.6, 1)) }); x += gsOf(v) * DT; t += DT; }
    ev.push({ k: 'td', t, x: R.air, v: vtd }); const g1 = gsOf(vtd), dec = g1 * g1 / (2 * R.rollReal), Ts = g1 / dec, tt = t; for (; t < tt + Ts; t += DT) { const u = t - tt, gs = g1 - dec * u, xx = R.air + g1 * u - dec * u * u / 2; push({ x: xx, y: el(xx), h: 0, v: Math.max(0, (gs + wd) * sq / KT), gs, th: slA + 6 * (1 - sst(u, 0.3, 2)), brk: clampN((u - 1.2) / 0.8, 0, 1) }); }
    t = tt + Ts; push({ x: R.real, y: el(R.real), h: 0, v: 0, gs: 0, th: slA, brk: 1 }); ev.push({ k: 'stopped', t, x: R.real, v: 0 });
    return { kind: 'ld', R, V, tr, ev, T: t, end: R.real > c.len ? 'overrun' : 'ok', va };
  }
  // grösste Masse, mit der die Bahn nach Vorschrift reicht (0 = auch leer zu kurz)
  function maxMass(c, kind) { const f = m => (kind === 'ld' ? landing : takeoff)({ ...c, m }).ok; if (f(M_MAX)) return M_MAX; if (!f(M_MIN)) return 0; let a = M_MIN, b = M_MAX; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (f(m)) a = m; else b = m; } return a; }

  /* ---------- Übung: Rechenfragen mit Zufallszahlen und feste Fragen ---------- */
  const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const FIX = [
    { type: 'rules', q: 'Which aeroplane belongs to performance class B?', a: ['A propeller aeroplane with 9 passenger seats and a maximum take-off mass of 5,700 kg', 'A turboprop with 19 passenger seats and 7,500 kg', 'A business jet of 4,500 kg', 'A piston aeroplane with 12 passenger seats'], why: 'Class B: propeller-driven, at most 9 passenger seats and at most 5,700 kg. Jets are class A at any mass.' },
    { type: 'rules', q: 'At which height does the take-off distance of a class B aeroplane end?', a: ['50 ft', '35 ft', '15 ft', '400 ft'], why: 'Class B uses a screen height of 50 ft for take-off and landing. Class A ends at 35 ft (15 ft on a wet runway).' },
    { type: 'wind', q: 'The tower reports 12 kt headwind and 4 kt tailwind for two runways. Which winds may you use for the calculation?', a: ['6 kt headwind, 6 kt tailwind', '12 kt headwind, 4 kt tailwind', '6 kt headwind, 2 kt tailwind', '18 kt headwind, 6 kt tailwind'], why: 'At most 50 % of the headwind, at least 150 % of the tailwind.' },
    { type: 'slope', q: 'The runway slopes downhill in the direction of take-off by 1.5 %. How do you correct the take-off distance?', a: ['No correction', 'Minus 7.5 %', 'Plus 7.5 %', 'Minus 5 %'], why: 'Upslope adds 5 % per 1 %. For a downhill take-off you may not take credit.' },
    { type: 'slope', q: 'You land uphill on a runway with 2 % slope. What does the calculation allow?', a: ['No reduction', '10 % less distance', '10 % more distance', '5 % less distance'], why: 'Downslope adds 5 % per 1 % on landing. The help of an upslope is not counted.' },
    { type: 'surface', q: 'Which take-off factor applies to a wet paved runway in class B?', a: ['1.0', '1.15', '1.2', '1.3'], why: 'Wet paved: 1.0 for take-off. Dry grass 1.2, wet grass 1.3. The 1.15 for wet is a landing factor.' },
    { type: 'surface', q: 'Very short, wet grass on firm soil. How much longer can the landing distance get?', a: ['Up to 60 %', 'Up to 15 %', 'Up to 30 %', 'No longer than dry grass'], why: 'Short wet grass can be as slippery as ice: the guidance names up to 60 %, a factor of 1.60.' },
    { type: 'rules', q: 'A twin of class B, all engines running. Which climb gradient is required after take-off?', a: ['4 %', '2.4 %', '0.75 %', '1.2 %'], why: 'Class B twin: at least 4 % with all engines. With one engine: positive at 400 ft and at least 0.75 % at 1,500 ft.' },
    { type: 'rules', q: 'Which class B aeroplanes must show the take-off obstacle clearance of 50 ft?', a: ['Those with two or more engines', 'All of them', 'Only single-engine aeroplanes', 'None'], why: 'CAT.POL.A.310 applies to multi-engine class B aeroplanes. Every pilot still has to clear the trees.' },
  ];
  const r5 = v => Math.round(v / 5) * 5, fm = n => Math.round(n).toLocaleString('en-US') + ' m';
  function numQ(type, q, val, wrong, why, sc) { const a = [fm(val)]; for (const w of wrong) { let s = fm(w), k = 0; while (a.includes(s) && k++ < 20) s = fm(w + 10 * k); a.push(s); } return { type, q, a: a.slice(0, 4), c: 0, why, sc }; }
  const GEN = {
    factor: R => { const d = r5(380 + R() * 220), f = 1.25; return numQ('factor', `A single-engine class B aeroplane needs a corrected take-off distance of ${fm(d)}. There is no stopway or clearway. What TORA is required?`, d * f, [d * 1.15, d * 1.3, d / 0.7], `Without stopway and clearway: ${fm(d)} × 1.25 = ${fm(d * f)}.`, 'to'); },
    ext: R => { const d = r5(380 + R() * 200), cw = 50 + 10 * Math.floor(R() * 8), L = r5(d * (1.02 + R() * 0.25)), toda = L + cw, ok = d <= L && 1.15 * d <= toda && 1.3 * d <= L; return { type: 'factor', q: `TORA and ASDA ${fm(L)}, TODA ${fm(toda)}. The corrected take-off distance is ${fm(d)}. Is the take-off allowed?`, a: ok ? ['Yes, all three conditions are met', 'No, the TODA is too short', 'No, the ASDA is too short', 'No, 1.25 × the distance is longer than the TORA'] : 1.3 * d > L ? ['No, the ASDA is too short', 'Yes, all three conditions are met', 'Yes, the TODA is long enough', 'Yes, because there is a clearway'] : ['No, the TODA is too short', 'Yes, all three conditions are met', 'No, the ASDA is too short', 'Yes, because there is a clearway'], c: 0, why: `Distance ≤ TORA: ${fm(d)} ≤ ${fm(L)}. × 1.15 ≤ TODA: ${fm(1.15 * d)} against ${fm(toda)}. × 1.3 ≤ ASDA: ${fm(1.3 * d)} against ${fm(L)}.`, sc: 'to' }; },
    surface: R => { const d = r5(380 + R() * 160), wet = R() < 0.5, f = wet ? 1.3 : 1.2, o = wet ? 1.2 : 1.3; return numQ('surface', `The handbook gives ${fm(d)} to 50 ft on a paved runway. You take off from ${wet ? 'wet' : 'dry'} grass on firm soil, level, no wind. What is the distance before the safety factor?`, d * f, [d * o, d * 1.15, d * 1.25], `${wet ? 'Wet' : 'Dry'} grass: ${fm(d)} × ${f} = ${fm(d * f)}. The safety factor of 1.25 comes on top.`, wet ? 'wetgrass' : 'grass'); },
    slope: R => { const d = r5(380 + R() * 200), s = [1, 1.5, 2][Math.floor(R() * 3)]; return numQ('slope', `Take-off distance ${fm(d)} on a level runway. The runway rises by ${s} %. What is the corrected distance?`, d * (1 + 0.05 * s), [d * (1 + 0.1 * s), d * (1 - 0.05 * s), d * (1 + 0.025 * s)], `5 % for each 1 % of upslope: ${fm(d)} × ${(1 + 0.05 * s).toFixed(3).replace(/0$/, '')} = ${fm(d * (1 + 0.05 * s))}.`, 'up'); },
    landing: R => { const d = r5(360 + R() * 160), wet = R() < 0.5; return numQ('landing', `Landing distance from 50 ft in the handbook: ${fm(d)}. The runway is paved and ${wet ? 'wet' : 'dry'}, level, no wind. What LDA is required?`, d / 0.7 * (wet ? 1.15 : 1), wet ? [d / 0.7, d / 0.6 * 1.15, d * 1.15] : [d / 0.6, d * 1.25, d / 0.7 * 1.15], `The landing must fit into 70 % of the LDA: ${fm(d)} ÷ 0.7 = ${fm(d / 0.7)}${wet ? `. Wet: × 1.15 = ${fm(d / 0.7 * 1.15)}` : ''}.`, wet ? 'ldwet' : 'ld'); },
    grassld: R => { const d = r5(360 + R() * 160); return numQ('landing', `Handbook landing distance ${fm(d)}. You land on dry grass on firm soil, level, no wind. What LDA is required?`, d * 1.15 / 0.7, [d / 0.7, d * 1.2 / 0.7, d * 1.15 * 1.25], `Dry grass × 1.15 = ${fm(d * 1.15)}, then ÷ 0.7 = ${fm(d * 1.15 / 0.7)}.`, 'ldgrass'); },
    all: R => { const d = r5(400 + R() * 100), s = 1 + Math.floor(R() * 2), n = d * 1.2 * (1 + 0.05 * s) * 1.25; return numQ('factor', `Handbook take-off distance ${fm(d)}. Dry grass, ${s} % uphill, no wind, no stopway or clearway. What TORA is required?`, n, [d * 1.2 * (1 + 0.05 * s), d * 1.3 * (1 + 0.05 * s) * 1.25, d * 1.2 * 1.25], `${fm(d)} × 1.2 × ${(1 + 0.05 * s).toFixed(2)} × 1.25 = ${fm(n)}.`, 'grassup'); },
  };
  const BY = { rules: [], wind: [], factor: ['factor', 'ext', 'all'], surface: ['surface'], slope: ['slope'], landing: ['landing', 'grassld'] };
  function makeQuestion(R, type, last) {
    for (let k = 0; k < 30; k++) { const ty = type || ['rules', 'wind', 'factor', 'factor', 'surface', 'slope', 'landing', 'landing'][Math.floor(R() * 8)], fx = FIX.filter(f => f.type === ty), g = BY[ty], n = fx.length + g.length * 3, i = Math.floor(R() * n), q = i < fx.length ? { ...fx[i], c: 0 } : GEN[g[(i - fx.length) % g.length]](R); if (q.q === last && k < 29) continue; const ord = q.a.map((_, j) => j).map(j => [R(), j]).sort((a, b) => a[0] - b[0]).map(p => p[1]); return { ...q, a: ord.map(j => q.a[j]), c: ord.indexOf(0) }; }
  }
  return { FT, KT, LB, G, SCR, M_MAX, M_MIN, TO, TO22, LD, look, tableTo, tableLd, windF, credited, sigma, densAlt, SURF, TOF, isGrass, isWet, DEF, defaults, takeoff, landing, speedsTo, speedsLd, roc, climbGrad, ramp, elev, runTo, runLd, maxMass, at1, rng, treeX, FIX, GEN, makeQuestion, clampN };
})();
if (typeof module !== 'undefined') module.exports = PB;
