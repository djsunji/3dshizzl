// Rechenkern: Minima nach SERA.5001 (Tabelle S5-1), SERA.5005 und SERA.5010, Entscheid in der Kontrollzone, Zeit zum Ausweichen,
// Platz zum Umkehren und der Flug Thun–Bern als Zeitreihe. Ohne Browser prüfbar: node vmc-minima/src/pruefen.js
const VM = (() => {
  const FT = 0.3048, KT = 0.514444, G = 9.81, cl = (v, a, b) => Math.max(a, Math.min(b, v)), sm = (v, a, b) => { const t = cl((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, u) => a + (b - a) * u;
  const HOR = 1500, VER = 1000;                                       // Abstand zur Wolke: 1500 m seitlich, 1000 ft (300 m) in der Höhe
  const CLS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
  /* ---------- Höhenband: Grenze 3,000 ft AMSL oder 1,000 ft über Grund, die höhere gilt ---------- */
  const bandTop = gnd => Math.max(3000, gnd + 1000);
  const band = (alt, gnd) => alt >= 10000 ? 'high' : alt <= bandTop(gnd) ? 'low' : 'mid';
  // o: { cls, alt, gnd (ft), night, heli, kt, red (Behörde erlaubt weniger Sicht), svfr }
  function minima(o) {
    const b = band(o.alt, o.gnd || 0);
    if (o.svfr) return { band: b, vis: o.heli ? 800 : 1500, hor: 0, ver: 0, coc: true, sight: true, kt: 140, svfr: true };
    const m = { band: b, no: o.cls === 'A', vis: b === 'high' ? 8000 : 5000, hor: HOR, ver: VER, coc: false, sight: false, kt: 0 };
    if (b === 'low' && (o.cls === 'F' || o.cls === 'G')) {
      m.hor = m.ver = 0; m.coc = m.sight = true;
      if (o.red && !o.night) { if (o.heli) m.vis = 800; else if (o.kt <= 140) { m.vis = 1500; m.kt = 140; } }
    }
    if (o.night) { m.ceil = 1500; if (b === 'low') m.sight = true; }
    return m;
  }
  // Lage prüfen. s wie oben, dazu vis (m), dh (m bis zur Wolke seitlich), dv (ft bis zur Wolke in der Höhe), in (in der Wolke), sight, ceil
  function check(s) {
    const m = minima(s), L = [], add = (k, n, need, is, ok) => L.push({ k, n, need, is, ok });
    if (m.no) { add('cls', 'Class A', 'IFR only', 'VFR', false); return { m, L, ok: false }; }
    const inC = !!s.in; add('vis', 'Flight visibility', visT(m.vis), visT(s.vis), s.vis >= m.vis);
    if (m.coc) add('coc', 'Clear of cloud', 'yes', inC ? 'in cloud' : 'yes', !inC);
    else { if (s.dh !== undefined) add('hor', 'Cloud, sideways', '1,500 m', inC ? 'in cloud' : fmN(s.dh) + ' m', !inC && s.dh >= m.hor - 0.5); if (s.dv !== undefined) add('ver', 'Cloud, up or down', '1,000 ft', inC ? 'in cloud' : fmN(s.dv) + ' ft', !inC && s.dv >= m.ver - 0.5); }
    if (m.sight) add('sight', 'Surface in sight', 'yes', s.sight === false ? 'no' : 'yes', s.sight !== false);
    if (m.kt && !(s.heli && !s.svfr)) add('kt', 'Speed', '140 kt or less', Math.round(s.kt) + ' kt', s.kt <= m.kt);
    if (m.ceil && s.ceil !== undefined) add('ceil', 'Ceiling at night', '1,500 ft', s.ceil === null ? 'none' : fmN(s.ceil) + ' ft', s.ceil === null || s.ceil >= m.ceil);
    return { m, L, ok: L.every(x => x.ok) };
  }
  const fmN = n => Math.round(n).toLocaleString('en-US'), visT = v => v >= 10000 ? '10 km or more' : v >= 5000 || v % 1000 === 0 ? (v / 1000).toFixed(v % 1000 ? 1 : 0) + ' km' : fmN(v) + ' m';
  /* ---------- Hauptwolkenuntergrenze: tiefste Schicht unter 20,000 ft, die mehr als die Hälfte des Himmels bedeckt ---------- */
  const ceiling = L => { const q = L.filter(l => (l.c === 'BKN' || l.c === 'OVC') && l.ft < 20000).sort((a, b) => a.ft - b.ft)[0]; return q ? q.ft : null; };
  // Kontrollzone: o { gv Bodensicht, fv Flugsicht, ceil, heli, night, op: 'land' | 'cross', auth: Sonder-VFR bei Nacht erlaubt }
  function zone(o) {
    const c = o.ceil === null ? Infinity : o.ceil, mv = o.heli ? 800 : 1500, W = [], cross = o.op === 'cross';
    const vfr = cross ? o.fv >= 5000 : o.gv >= 5000 && c >= 1500; if (vfr && (!o.night || c >= 1500)) return { r: 'vfr', W: ['Ceiling and visibility reach the VFR limits'] };
    if (!cross) { if (o.gv < 5000) W.push('Ground visibility below 5 km'); if (c < 1500) W.push('Ceiling below 1,500 ft'); } else { if (o.fv < 5000) W.push('Flight visibility below 5 km'); if (o.night && c < 1500) W.push('Night VFR needs a 1,500 ft ceiling'); }
    const N = []; if (o.night && !o.auth) N.push('Special VFR is for daytime, unless the authority permits it at night');
    if (cross) { if (o.fv < mv) N.push('Flight visibility below ' + fmN(mv) + ' m'); } else { if (o.gv < mv) N.push('Ground visibility below ' + fmN(mv) + ' m'); if (c < 600) N.push('Ceiling below 600 ft'); }
    return N.length ? { r: 'no', W: N } : { r: 'svfr', W };
  }
  // Freie Höhe unter der Decke über dem Platz (ft über Grund): Mindesthöhe unten, 1,000 ft Abstand zur Wolke oben
  const slot = (ceil, built) => { const lo = built ? 1000 : 500, hi = ceil - VER; return { lo, hi, w: hi - lo }; };
  /* ---------- Sehen und ausweichen ---------- */
  const NEED = 12.5;                                                  // s, FAA AC 90-48D
  const headOn = (vis, k1, k2) => vis / ((k1 + k2) * KT);
  const cross = (dh, k) => dh / (k * KT);
  const verdict = t => t < 8 ? 'late' : t < 14 ? 'just' : 'ok';
  const turn = (kt, bank = 30, react = 5) => { const v = kt * KT, r = v * v / (G * Math.tan(bank * Math.PI / 180)); return { r, ahead: r + v * react, wide: 2 * r }; };
  const elev = (ver = VER, hor = HOR) => Math.atan2(ver * FT, hor) * 180 / Math.PI;

  /* ---------- Flug von Thun nach Bern-Belp. Lage in km: x Osten, z Süden, Ursprung Schwelle 14 ---------- */
  const AD = 1674, CTR = { x: 0.55, z: 0.66, r: 6, top: 3500 };       // Kontrollzone vereinfacht: Zylinder
  const P = [[14, 21.5], [10.6, 17.8], [6.6, 13.4], [5.6, 8.5], [5.2, 4.8], [3.4, 1.4], [1.87, -0.26], [0.26, -2.18], [-0.62, -2.35], [-1.29, -1.53], [0.05, 0.06], [0.75, 0.89]];
  const HOLD = { x: 6.9, z: 8.9, r: 0.75 }, KTS = 100;
  // Bahn glätten (Catmull-Rom) und nach Weg abtasten
  const PATH = (() => { const o = [], q = i => P[cl(i, 0, P.length - 1)]; for (let i = 0; i < P.length - 1; i++) { const n = 24, [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, f = j => { const m1 = (c[j] - a[j]) * 0.42, m2 = (d[j] - b[j]) * 0.42, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * b[j] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * c[j] + (t3 - t2) * m2; }; o.push({ x: f(0), z: f(1) }); } } o.push({ x: P[P.length - 1][0], z: P[P.length - 1][1] }); let s = 0; o[0].s = 0; for (let i = 1; i < o.length; i++) { s += Math.hypot(o[i].x - o[i - 1].x, o[i].z - o[i - 1].z); o[i].s = s; } return o; })();
  const LEN = PATH[PATH.length - 1].s;
  function at(s) { s = cl(s, 0, LEN); let a = 0, b = PATH.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (PATH[m].s <= s) a = m; else b = m; } const u = (s - PATH[a].s) / Math.max(1e-6, PATH[b].s - PATH[a].s); return { x: mix(PATH[a].x, PATH[b].x, u), z: mix(PATH[a].z, PATH[b].z, u) }; }
  const inCtr = (x, z, alt) => Math.hypot(x - CTR.x, z - CTR.z) <= CTR.r && alt <= CTR.top;
  const sNear = (x, z) => { let m = 1e9, r = 0; for (const p of PATH) { const d = Math.hypot(p.x - x, p.z - z); if (d < m) { m = d; r = p.s; } } return r; };
  const S_IN = (() => { let s = 0; while (s < LEN && Math.hypot(at(s).x - CTR.x, at(s).z - CTR.z) > CTR.r) s += 0.02; return s; })(), S_HOLD = sNear(5.6, 8.7), S_TD = sNear(0.05, 0.06), S_THUN = 5.2;
  // Wetter: Untergrenze (ft AMSL) und Sicht (m) über dem Weg in km; gegen Bern wird es schlechter
  const WX = {
    good: { n: 'High cloud', base: [[0, 7000]], vis: [[0, 12000]] },
    low: { n: 'Sinking cloud', base: [[0, 5700], [8, 4700], [13, 3500], [16, 3000], [20, 2750]], vis: [[0, 9000], [10, 6000], [20, 3500]] },
    bad: { n: 'Closing in', base: [[0, 5600], [8, 4300], [13, 3150], [16, 2700], [20, 2230]], vis: [[0, 9000], [10, 5000], [16, 2200], [20, 1100]] },
  };
  const lin = (L, t) => { if (t <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (t <= L[i][0]) return mix(L[i - 1][1], L[i][1], (t - L[i - 1][0]) / (L[i][0] - L[i - 1][0])); return L[L.length - 1][1]; };
  const wxAt = (w, s) => ({ base: lin(WX[w].base, s), vis: lin(WX[w].vis, s) });
  const VS = 700 / 60, GAP = 250;                                     // ft/s; Abstand, den der Pilot in Klasse G unter der Wolke hält
  // Luftraum am Ort: D in der Kontrollzone, G bis 2,000 ft über Grund, darüber E (vereinfachtes Schweizer Mittelland)
  const clsAt = (x, z, alt, gnd) => inCtr(x, z, alt) ? 'D' : alt - gnd <= 2000 ? 'G' : 'E';
  // höchste Höhe, die nach der Tabelle unter der Decke geht
  function legalTop(x, z, base, gnd, svfr) { const lim = base - VER, bt = bandTop(gnd), inC = Math.hypot(x - CTR.x, z - CTR.z) <= CTR.r; if (inC) return svfr ? base - 200 : lim; const low = Math.min(bt - 60, base - GAP, gnd + 1950); return Math.max(lim, low); }
  // o: { wx, mode: 'stay' | 'duck' | 'vfr' | 'svfr' | 'back' | 'hand', cmd: [[t, ft]] }, gnd(x, z) in ft
  function fly(o, gnd) {
    const R = [], dt = 1; const BE = wxAt(o.wx, LEN), ZB = zone({ gv: BE.vis, fv: BE.vis, ceil: BE.base - AD, op: 'land' }); let s = 0, alt = Math.min(4500, wxAt(o.wx, 0).base - 1150), a1 = 0, s1 = 0, hold = 0, dir = 1, hAng = 0, clr = '', asked = -1, st = 'fly', turnT = 0; const DV = KTS * KT / 1000;
    for (let t = 0; t <= 1500; t += dt) {
      let p = at(s), hdg; const w = wxAt(o.wx, s), wv = wxAt(o.wx, dir > 0 ? s + 2.2 : s); { const a = at(s - 0.05), b = at(s + 0.05); hdg = Math.atan2(b.x - a.x, -(b.z - a.z)) * 180 / Math.PI + (dir < 0 ? 180 : 0); }
      if (st === 'hold') { const c = at(S_HOLD), a0 = Math.atan2(c.z - HOLD.z, c.x - HOLD.x), a = a0 + hAng; const rr = Math.hypot(c.x - HOLD.x, c.z - HOLD.z), k = mix(rr, HOLD.r, Math.min(1, Math.sin(Math.min(Math.PI, hAng / (hold * 2) || 0)) * 2)); p = { x: HOLD.x + Math.cos(a) * k, z: HOLD.z + Math.sin(a) * k }; hdg = Math.atan2(-Math.sin(a), -Math.cos(a)) * 180 / Math.PI; }
      const g = gnd(p.x, p.z), land = st === 'final';
      let tgt; const top = legalTop(p.x, p.z, Math.min(w.base, st === 'hold' ? 1e5 : wv.base), g, clr === 'svfr'), floor = g + 600;
      if (land) tgt = Math.min(alt, AD - 14 + (a1 - AD + 14) * cl((S_TD - s) / (S_TD - s1), 0, 1)); else if (o.mode === 'stay') tgt = 4400; else if (o.mode === 'duck') tgt = Math.max(g + 250, w.base - 150); else if (o.mode === 'hand') { tgt = 4400; for (const c of o.cmd || []) if (c[0] <= t) tgt = c[1]; } else tgt = Math.max(floor, Math.min(4500, top));
      if (dir > 0 && !land && s > S_HOLD - 2.5 && o.mode !== 'stay' && o.mode !== 'hand') tgt = Math.min(tgt, 3200); if (dir > 0 && !land && s > S_TD - 9 && o.mode !== 'stay' && o.mode !== 'hand') tgt = Math.min(tgt, Math.max(AD + 600, Math.min(AD + 1000, w.base - (clr === 'svfr' ? 200 : 0))));
      alt += cl(tgt - alt, -(land ? 14 : VS) * dt, VS * dt); if (alt < g + 8) alt = g + 8;
      const inside = inCtr(p.x, p.z, alt), cls = clsAt(p.x, p.z, alt, g), ic = alt > w.base, m = { cls, alt, gnd: g, kt: KTS, vis: ic ? 40 : w.vis, dv: Math.abs(w.base - alt), in: ic, sight: !ic, red: true, svfr: inside && clr === 'svfr' }, c = check(m), td = land && s >= S_TD - 0.05, z = ZB;
      const X = c.L.filter(q => !q.ok).map(q => q.k); if (inside && z.r !== 'vfr' && clr !== 'svfr' && dir > 0 && !X.includes('clr')) X.push('clr'); if (!land && dir > 0 && s < S_TD - 2 && alt < g + 480) X.push('min'); if (td) X.length = 0;
      R.push({ t, s, x: p.x, z: p.z, alt, gnd: g, hdg, cls, base: w.base, vis: w.vis, X, st: td ? 'land' : st, clr, svfr: m.svfr, in: ic, inside, zr: z.r });
      if (td) { for (let k = 1; k <= 8; k++) R.push(Object.assign({}, R[R.length - 1], { t: t + k, s: s + k * 0.03, x: at(s + k * 0.03).x, z: at(s + k * 0.03).z, alt: gnd(at(s + k * 0.03).x, at(s + k * 0.03).z) + 8 })); break; }
      // Bewegung
      if (st === 'hold') { hAng += DV / HOLD.r * dt; if (hAng >= hold * 2 * Math.PI) { st = 'fly'; clr = z.r === 'no' ? 'no' : 'svfr'; if (clr === 'no') { dir = -1; st = 'back'; } } continue; }
      if (dir > 0 && s >= S_HOLD && asked < 0 && o.mode !== 'stay' && o.mode !== 'duck') {
        asked = t; if (o.mode === 'svfr' || o.mode === 'hand' && o.ask) { if (z.r === 'svfr') { st = 'hold'; hold = 1; hAng = 0; } else if (z.r === 'no') { clr = 'no'; dir = -1; st = 'back'; } else clr = 'vfr'; } else if (z.r === 'vfr') clr = 'vfr'; else if (o.mode === 'back') { dir = -1; st = 'back'; }
      }
      s += DV * dt * dir * (st === 'final' ? 0.75 : 1); if (dir > 0 && s > S_TD - 2.9 && st === 'fly' && alt < AD + 1250) { st = 'final'; a1 = alt; s1 = s; } if (dir < 0 && s <= S_THUN) break; if (s >= LEN) break; if ((o.mode === 'stay' || o.mode === 'hand') && s > S_TD - 1) { if (st !== 'final') break; }
    }
    // Umkehr und Einflug weich: Kurs glätten, Querlage aus der Kursänderung
    for (let i = 1; i < R.length; i++) { let d = ((R[i].hdg - R[i - 1].hdg + 540) % 360) - 180; d = cl(d, -9, 9); R[i].hdg = R[i - 1].hdg + d; } for (let i = 0; i < R.length; i++) { const a = R[Math.max(0, i - 3)], b = R[Math.min(R.length - 1, i + 3)]; R[i].bank = R[i].st === 'land' ? 0 : cl((b.hdg - a.hdg) / Math.max(1, b.t - a.t) * 5.2, -32, 32); R[i].vs = (b.alt - a.alt) / Math.max(1, b.t - a.t) * 60; }
    return { R, T: R[R.length - 1].t, bad: R.filter(q => q.X.length).length, end: R[R.length - 1].st, ask: asked };
  }
  const NAME = { vis: 'Visibility below the minimum', coc: 'In cloud', hor: 'Cloud too close sideways', ver: 'Less than 1,000 ft from cloud', sight: 'Surface not in sight', kt: 'Too fast', clr: 'No special VFR clearance', min: 'Below 500 ft over ground', ceil: 'Ceiling too low for night VFR', cls: 'VFR not allowed' };
  return { FT, KT, HOR, VER, CLS, AD, CTR, HOLD, PATH, LEN, S_IN, S_HOLD, S_TD, WX, NEED, NAME, KTS, cl, sm, mix, bandTop, band, minima, check, ceiling, zone, slot, headOn, cross, verdict, turn, elev, at, wxAt, clsAt, inCtr, fly, visT, fmN };
})();
if (typeof module !== 'undefined') module.exports = VM;
