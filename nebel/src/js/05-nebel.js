// Nebel über dem Mittelland: ein einfaches Lehrmodell für 24 Stunden (16:00 bis 16:00 Lokalzeit, 15./16. Dezember).
// Drei Lagen: Strahlungsnebel (mit Himmel, Wind und Spread zum Ausprobieren), Hochnebel unter der Inversion, Advektionsnebel.
// Dazu RVR an den drei Messstellen, LVP, Anflugkategorien mit Mindestwerten, Anflugverbot und Sichtsegment.
// Läuft im Browser (Teil der Seite) und in Node (node nebel/src/pruefen.js); keine Abhängigkeit von THREE.
const FOG = (() => {
  const H_SET = 0.6, H_RISE = 16.2;              // Sonnenuntergang 16:36, Sonnenaufgang 08:12 (Zürich, Mitte Dezember)
  const ELEV_M = 432;                            // LSZH 1,416 ft
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const sm = (x, a, b) => { const u = cl((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const p2 = n => String(n).padStart(2, '0');
  const clock = h => { const m = Math.round((16 + h) * 60) % 1440; return p2(Math.floor(m / 60)) + ':' + p2(m % 60); };
  const SCEN = {
    rad: { n: 'Radiation fog', s: 'Clear night, light wind' },
    hoch: { n: 'Low stratus', s: 'Hochnebel under the inversion' },
    adv: { n: 'Advection fog', s: 'Mild moist air over snow' },
  };
  const DEF = { sky: 'clear', wind: 5, sp: 5 };

  /* ---------- Strahlungsnebel ---------- */
  const RT0 = 5;                                 // Temperatur um 16:00
  // Abkühlung ohne Kondensation (°C): nachts nach dem Sonnenuntergang, tagsüber Erwärmung durch die Sonne
  function radPot(h, o) {
    const T0 = RT0, A = (o.sky === 'clear' ? 9 : 2) * (o.wind >= 10 ? 0.55 : 1);
    let T = h < H_SET ? T0 + 0.3 * (H_SET - h) : T0 - A * (1 - Math.exp(-(h - H_SET) / 5));
    return T + 8 * sm(h, H_RISE + 0.5, 21);
  }
  // Übersättigung E: um so viel °C ist die Luft unter ihren Taupunkt vom Abend abgekühlt (E > 0: Wasser kondensiert)
  function radE(h, o) { return (RT0 - o.sp) - radPot(h, o); }
  function radiation(h, o) {
    const Td0 = RT0 - o.sp, E = radE(h, o);
    let Emax = -9; for (let k = 0; k <= h + 1e-9; k += 0.1) Emax = Math.max(Emax, radE(k, o));
    const T = E > 0 ? Td0 - 0.35 * E : radPot(h, o), Td = E > 0 ? T : Td0;
    const r = { T, Td, E, wind: o.wind ? { dir: o.wind >= 10 ? 240 : 230, spd: o.wind } : { calm: true, dir: 0, spd: 0 }, bot: 0, top: 0, vis: 20000, kind: 'none', sigma: 0 };
    const morning = h > H_RISE;
    if (o.wind === 0) {                                           // Windstille: nur flacher Bodennebel (Tau, Reif)
      if (E > 0) { r.kind = 'MIFG'; r.top = Math.min(10, 2 + 3 * E); r.vis = 3000; r.sigma = 3 / 0.15; }
      else if (E > -1.5) { r.kind = 'BR'; r.vis = 1000 + 3000 * (-E / 1.5); }
      return r;
    }
    if (o.wind >= 10) {                                           // starker Wind: Mischung, kein Bodennebel, vielleicht Stratus
      if (Emax > 0.5) {
        const top = 150 + 60 * Emax, bot = 150 + (E < 0 && morning ? 160 * -E : 0);
        if (bot < top) { r.kind = 'ST'; r.bot = bot; r.top = top; r.vis = 6000; r.sigma = 3 / 0.08; }
      }
      return r;
    }
    const topMax = cl(15 + 60 * Emax, 0, 450);
    if (E > 0) { r.kind = 'FG'; r.top = cl(15 + 60 * Math.max(E, Emax * (morning ? 1 : 0)), 0, 450); r.vis = cl(900 / (1 + 1.6 * E), 80, 900); r.sigma = 3 / (r.vis / 1000); return r; }
    if (Emax > 0 && morning) {                                    // nach Sonnenaufgang: Nebel hebt sich zu Stratus, dann löst er sich auf
      const bot = 90 * -E, top = topMax + 25 * -E;
      if (bot < top - 20) { r.kind = 'ST'; r.bot = bot; r.top = top; r.vis = cl(2500 + 3000 * -E, 2500, 8000); r.sigma = 3 / 0.09; return r; }
    }
    if (E > -1.5) { r.kind = 'BR'; r.vis = 1000 + 3000 * (-E / 1.5); }
    else r.vis = 15000;
    return r;
  }

  /* ---------- Hochnebel: Stratus unter der Inversion, Bise ---------- */
  function hochnebel(h) {
    const night = sm(h, 2, 10) * (1 - sm(h, 17, 21.5));
    const baseMsl = 760 - 120 * night, topMsl = 1150 + 30 * Math.sin(h / 24 * 6.283);
    return { T: -2 + 1.2 * sm(h, 17, 22) - 0.8 * night, Td: -4, E: 0, wind: { dir: 60, spd: 8 }, bot: baseMsl - ELEV_M, top: topMsl - ELEV_M, vis: 7000, kind: 'HN', sigma: 3 / 0.1, inv: topMsl };
  }

  /* ---------- Advektionsnebel: milde feuchte Luft über Schnee, am Mittag dreht der Wind ---------- */
  function advection(h) {
    const on = sm(h, 1.2, 2.6), off = sm(h, 19.5, 21.5);
    const r = { T: 1 + 2 * (1 - on) + 2 * off, Td: 1 - 1.5 * off - 0.4 * (1 - on), E: 0, wind: off > 0.5 ? { dir: 300, spd: 12 } : { dir: 220, spd: 10 }, bot: 0, top: 0, vis: 9000, kind: 'none', sigma: 0, snow: 1 };
    if (on > 0.5 && off < 0.35) { r.kind = 'FG'; r.top = 280; r.vis = 230 + 70 * Math.sin(h * 1.7); r.sigma = 3 / (r.vis / 1000); r.Td = r.T; }
    else if (off >= 0.35 && off < 0.9) { r.kind = 'ST'; r.bot = 60 + 400 * (off - 0.35); r.top = 320; r.vis = 5000; r.sigma = 3 / 0.09; }
    else if (on > 0.2 && on <= 0.5) { r.kind = 'BR'; r.vis = 3000; }
    return r;
  }

  /* ---------- RVR, Decke, METAR ---------- */
  const nightAt = h => (h > H_SET + 0.4 && h < H_RISE - 0.3) ? 1 : 0;
  // RVR-Werte wie gemeldet: unter 400 m in 25-m-Schritten, bis 800 m in 50-m-Schritten, darüber in 100-m-Schritten; 50 … 2000 m
  function rvrStep(m) { if (m >= 2000) return { m: 2000, pre: 'P' }; if (m < 50) return { m: 50, pre: 'M' }; const s = m < 400 ? 25 : m < 800 ? 50 : 100; return { m: Math.floor(m / s) * s, pre: '' }; }
  function rvrOf(r, h, sc) {
    if (r.vis >= 1500 && r.kind !== 'FG') return null;
    const k = nightAt(h) ? 2.0 : 1.5, var_ = sc === 'adv' ? 0.08 : 0.28;
    const f = [1, 1 + var_ * Math.sin(h * 1.3 + 1), 1 + var_ * 1.2 * Math.sin(h * 0.9 + 2.2)];
    const o = {}; ['tdz', 'mid', 'end'].forEach((n, i) => { o[n] = rvrStep(r.vis * k * f[i]); });
    if (o.tdz.m >= 1500 && o.mid.m >= 1500) return null;
    return o;
  }
  // Decke in ft über dem Flugplatz: Vertikalsicht bei verdecktem Himmel (Nebel dicker als 30 m), sonst Untergrenze der Schicht
  function ceilOf(r) {
    if (r.kind === 'FG' && r.top > 60) { const vv = Math.max(100, Math.round(Math.min(r.top, r.vis * 0.6) / 0.3048 / 100) * 100); return { ft: vv, vv: true }; }
    if (r.kind === 'ST' || r.kind === 'HN') return { ft: Math.max(100, Math.floor(r.bot / 0.3048 / 100) * 100), vv: false };
    return null;
  }
  const tc = v => { const n = Math.round(v); return (n < 0 ? 'M' : '') + p2(Math.abs(n)); };
  function metar(st) {
    const lm = Math.round((16 + st.h) * 60), um = ((lm - 60) % 1440 + 1440) % 1440, half = Math.floor(um / 30) * 30 - 10, mm = (half + 1440) % 1440;
    const day = 15 + (lm - 60 >= 1440 ? 1 : 0) - (half < 0 ? 1 : 0);
    const w = st.wind.calm ? '00000KT' : p2(st.wind.dir).padStart(3, '0') + p2(st.wind.spd) + 'KT';
    const vis = st.vis >= 10000 ? '9999' : String(st.vis < 800 ? Math.floor(st.vis / 50) * 50 : st.vis < 5000 ? Math.floor(st.vis / 100) * 100 : Math.floor(st.vis / 1000) * 1000).padStart(4, '0');
    const parts = ['METAR LSZH ' + p2(day) + p2(Math.floor(mm / 60)) + p2(mm % 60) + 'Z', w, vis];
    if (st.rvr) { const R = st.rvr.tdz; parts.push('R14/' + R.pre + String(R.m).padStart(4, '0') + (st.trend || 'N')); }
    const fz = Math.round(st.T) < 0;
    if (st.kind === 'FG') parts.push(fz ? 'FZFG' : 'FG'); else if (st.kind === 'MIFG') parts.push('MIFG'); else if (st.kind === 'BR' || ((st.kind === 'ST' || st.kind === 'HN') && st.vis <= 5000)) parts.push('BR');
    const c = st.ceil;
    if (c && c.vv) parts.push('VV' + String(c.ft / 100).padStart(3, '0'));
    else if (c) parts.push('OVC' + String(c.ft / 100).padStart(3, '0'));
    else parts.push('NSC');
    parts.push(tc(st.T) + '/' + tc(Math.min(st.T, st.Td)), 'Q1032');
    return parts.join(' ');
  }
  function at(sc, h, opt) {
    const o = Object.assign({}, DEF, opt || {});
    h = cl(h, 0, 24);
    const r = sc === 'hoch' ? hochnebel(h) : sc === 'adv' ? advection(h) : radiation(h, o);
    r.h = h; r.clock = clock(h); r.sc = sc; r.night = nightAt(h);
    r.vis = Math.round(r.vis); r.rvr = rvrOf(r, h, sc); r.ceil = ceilOf(r);
    // Tendenz der RVR in der letzten Viertelstunde
    if (r.rvr && h >= 0.25) { const p = sc === 'hoch' ? hochnebel(h - 0.25) : sc === 'adv' ? advection(h - 0.25) : radiation(h - 0.25, o); const d = r.vis - p.vis; r.trend = d > 40 ? 'U' : d < -40 ? 'D' : 'N'; }
    r.lvp = lvpOf(r);
    r.metar = metar(r);
    return r;
  }

  /* ---------- LVP und Anflugkategorien ---------- */
  // LVP: in Kraft bei RVR unter 550 m oder Decke unter 200 ft (Vorbereitung schon bei RVR 800 m oder 300 ft)
  function lvpOf(r) {
    const tdz = r.rvr ? r.rvr.tdz.m : 9999, c = r.ceil ? r.ceil.ft : 9999;
    if (tdz < 550 || c < 200) return 'on';
    if (tdz < 800 || c < 300) return 'prep';
    return 'off';
  }
  // Mindestwerte (EASA, Flugzeuge Kategorie C): Entscheidungshöhe ft über der Schwelle, RVR in m; Mitte und Ende ab CAT II
  const CATS = {
    1: { n: 'CAT I', dh: 200, lbl: 'DA', rvr: 550, mid: null, end: null, see: 3, ref: 'approach lights or runway' },
    2: { n: 'CAT II', dh: 100, lbl: 'DH', rvr: 300, mid: 125, end: 75, see: 3, ref: '3 lights in a row' },
    3: { n: 'CAT IIIA', dh: 50, lbl: 'DH', rvr: 175, mid: 125, end: 75, see: 3, ref: '3 lights in a row' },
    4: { n: 'CAT IIIB', dh: 0, ah: 100, lbl: 'AH', rvr: 75, mid: 75, end: 75, see: 0, ref: 'none: autoland' },
  };
  function ban(cat, st) {
    const M = CATS[cat], r = st.rvr, why = [];
    if (!r) return { ban: false, why, note: 'RVR above 1,500 m: no approach ban' };
    if (r.tdz.pre !== 'P' && (r.tdz.m < M.rvr || r.tdz.pre === 'M' && M.rvr <= 50)) why.push('TDZ');
    if (M.mid !== null && r.mid.pre !== 'P' && r.mid.m < M.mid) why.push('MID');
    if (M.end !== null && r.end.pre !== 'P' && r.end.m < M.end) why.push('END');
    return { ban: why.length > 0, why };
  }
  // Sichtsegment: Boden, den der Pilot über der Nase sieht. Sichtgrenze nach unten (cut-off) 20° unter der Rumpfachse
  // (A321, Anflug 2.5° Nase hoch), Augen 5 m über den Rädern, Schrägsicht = RVR.
  function segment(dhFt, rvrM, cutDeg, pitchDeg) {
    const h = dhFt * 0.3048 + 5, a = ((cutDeg || 20) - (pitchDeg === undefined ? 2.5 : pitchDeg)) * Math.PI / 180;
    const near = h / Math.tan(a), far = Math.sqrt(Math.max(0, rvrM * rvrM - h * h));
    return { h, near, far, len: Math.max(0, far - near) };
  }
  // Fasst eine Uhrzeit «hh:mm» in Stunden ab 16:00
  function hOf(c) { const [a, b] = c.split(':').map(Number); return ((a * 60 + b - 960 + 1440) % 1440) / 60; }
  // Temperatur über der Höhe (m über Grund) für das Profil
  function profile(st) {
    const pts = [];
    for (let z = 0; z <= 1400; z += 25) {
      let T;
      if (st.sc === 'hoch') { const inv = st.inv - ELEV_M; T = z < inv ? st.T - 0.0065 * z : Math.min(st.T - 0.0065 * inv + 0.045 * (z - inv), 4) - (z > inv + 250 ? 0.0065 * (z - inv - 250) : 0); }
      else if (st.sc === 'adv') { const inv = 320; T = z < inv ? st.T + 0.004 * z * (st.kind === 'FG' ? 1 : 0) - (st.kind === 'FG' ? 0 : 0.0065 * z) : st.T + 1.3 + 4 * sm(z, inv, inv + 150) - 0.0065 * (z - inv); }
      else {
        const free = RT0 - 0.0065 * z;
        if (st.T < RT0) {                                            // Bodeninversion; im Nebel selbst gut durchmischt
          const top = st.kind === 'FG' || st.kind === 'MIFG' ? st.top : 0, zi = Math.max(top + 60, 150), tTop = st.T - 0.005 * top;
          T = z <= top ? st.T - 0.005 * z : z < zi ? tTop + (RT0 - 0.0065 * zi - tTop) * Math.pow((z - top) / (zi - top), 0.7) : free;
          if (st.kind === 'ST' && z >= st.bot && z <= st.top) T = Math.min(T, st.T - 0.0065 * z);
        } else T = Math.max(free, st.T - 0.0098 * z);
      }
      pts.push([z, T]);
    }
    return pts;
  }
  return { SCEN, DEF, CATS, H_SET, H_RISE, ELEV_M, at, ban, segment, clock, hOf, rvrStep, profile };
})();
if (typeof module !== 'undefined') module.exports = FOG;
