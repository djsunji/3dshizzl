// Rechenkern, auch mit node prüfbar (pruefen.js): Strecke, Ausweichplätze, Funk, kalte Luft, Treibstofftemperatur, Höhenmesser, Betreuung am Boden.
const PO = (() => {
  const RAD = Math.PI / 180, NM = 3440.065, cl = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, u) => a + (b - a) * u, sm = (x, a, b) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const vec = ll => { const p = ll[0] * RAD, l = ll[1] * RAD; return [Math.cos(p) * Math.cos(l), Math.sin(p), -Math.cos(p) * Math.sin(l)]; }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const ll = v => [Math.asin(cl(v[1] / Math.hypot(...v), -1, 1)) / RAD, Math.atan2(-v[2], v[0]) / RAD], dist = (a, b) => Math.acos(cl(dot(vec(a), vec(b)), -1, 1)) * NM;
  const slerp = (a, b, u) => { const A = vec(a), B = vec(b), w = Math.acos(cl(dot(A, B), -1, 1)); if (w < 1e-6) return a.slice(); const s = Math.sin(w), p = Math.sin((1 - u) * w) / s, q = Math.sin(u * w) / s; return ll(A.map((x, i) => x * p + B[i] * q)); };
  /* ---------- Strecken Helsinki – Tokio ----------
     pol: Verlauf wie seit 2022 geflogen (Norwegen, Svalbard, Pol, Beringstrasse), Punkte gerundet. um: um die kalte Luft herum, über Nordkanada.
     rus: kürzester Weg über Russland, seit Februar 2022 für Fluggesellschaften der EU gesperrt. */
  const HEL = [60.32, 24.96], NRT = [35.77, 140.39], GS = 485;
  const VIA = { pol: [[70, 20], [78, 15], [89.7, 15], [66, -168.5], [56, -176], [47, 163]], um: [[70, 18], [77, 0], [80, -50], [76, -105], [66, -166], [56, -176], [47, 163]], rus: [] }, RT = {};
  for (const k in VIA) { const W = [HEL, ...VIA[k], NRT], cum = [0]; for (let i = 1; i < W.length; i++) cum.push(cum[i - 1] + dist(W[i - 1], W[i])); const L = cum[cum.length - 1]; RT[k] = { W, cum, L, h: L / GS + 0.35, at(d) { d = cl(d, 0, L); let i = 1; while (i < W.length - 1 && cum[i] < d) i++; return slerp(W[i - 1], W[i], (d - cum[i - 1]) / (cum[i] - cum[i - 1])); } }; }
  const dAt = (k, h) => { const r = RT[k]; return cl((h - 0.175) / (r.h - 0.35), 0, 1) * r.L; }, pos = (k, h) => RT[k].at(dAt(k, h));
  /* ---------- Plätze ---------- rw: Piste (m). cat: ok = im Plan nutzbar, perm = Militär, Bewilligung nötig, em = nur im Notfall, no = hier nicht brauchbar */
  const AP = {
    RVN: { n: 'Rovaniemi', ll: [66.565, 25.83], rw: 3002, cat: 'ok', s: 'Finland' }, LYR: { n: 'Longyearbyen', ll: [78.246, 15.466], rw: 2483, cat: 'em', s: 'Svalbard' },
    THU: { n: 'Pituffik', ll: [76.531, -68.703], rw: 3047, cat: 'perm', s: 'Greenland' }, YRB: { n: 'Resolute Bay', ll: [74.717, -94.97], rw: 1982, cat: 'no', s: 'Canada' },
    BRW: { n: 'Utqiagvik', ll: [71.285, -156.766], rw: 2164, cat: 'no', s: 'Alaska' }, FAI: { n: 'Fairbanks', ll: [64.815, -147.856], rw: 3597, cat: 'ok', s: 'Alaska' },
    CDB: { n: 'Cold Bay', ll: [55.206, -162.725], rw: 3102, cat: 'ok', s: 'Alaska' }, CTS: { n: 'Sapporo', ll: [42.775, 141.692], rw: 3000, cat: 'ok', s: 'Japan' }, YFB: { n: 'Iqaluit', ll: [63.756, -68.556], rw: 2623, cat: 'ok', s: 'Canada' },
  };
  const V1 = 430;                                                            // Annahme: Geschwindigkeit mit einem Triebwerk, ohne Wind (kt)
  const SETS = { plan: ['RVN', 'FAI', 'CDB', 'CTS'], perm: ['RVN', 'FAI', 'CDB', 'CTS', 'THU'], all: ['RVN', 'FAI', 'CDB', 'CTS', 'THU', 'LYR'] };
  const near = (p, set) => { let b = null; for (const k of SETS[set] || set) { const d = dist(p, AP[k].ll); if (!b || d < b.d) b = { k, d }; } b.min = b.d / V1 * 60; return b; };
  const worst = (rt, set) => { let w = { min: 0 }; for (let d = 0; d <= RT[rt].L; d += 10) { const n = near(RT[rt].at(d), set); if (n.min > w.min) w = Object.assign({ d, at: RT[rt].at(d) }, n); } return w; };
  /* ---------- Funk ---------- */
  const VHFS = [HEL, [66.56, 25.8], [69.7, 18.9], [78.2, 15.5], [64.5, -165.4], [57.2, -170.2], [55.2, -162.7], [52.9, 174.1], [42.8, 141.7], [38.1, 140.9], NRT];
  const geoEl = lat => Math.atan2(Math.cos(lat * RAD) - 6378 / 42164, Math.sin(Math.abs(lat) * RAD)) / RAD;       // bester Fall: Satellit auf dem eigenen Längengrad
  const com = p => ({ vhf: VHFS.some(q => dist(p, q) < 215), geo: Math.abs(p[0]) < 82, hf: true, leo: true, el: geoEl(p[0]) });
  /* ---------- Kalte Luft ---------- Temperatur auf FL 350; Kaltluft nahe am Pol auf der Seite Alaskas. Lehrwerte. */
  const DAYS = { mild: { n: 'Usual day', pol: -58, pool: 0 }, cold: { n: 'Cold day', pol: -61, pool: -10.5 }, ext: { n: 'Extreme cold', pol: -62, pool: -15 } }, POOL = [84, -172], POOLR = 11.5;
  const sat35 = (p, day) => { const D = DAYS[day], a = Math.acos(cl(dot(vec(p), vec(POOL)), -1, 1)) / RAD; return mix(-55, D.pol, sm(p[0], 52, 74)) + D.pool * Math.exp(-(a * a) / (2 * POOLR * POOLR)); };
  const satAt = (p, day, fl) => sat35(p, day) + (350 - fl) / 10;             // je 1,000 ft tiefer etwa 1 °C wärmer
  const tat = (sat, M) => (sat + 273.15) * (1 + 0.2 * M * M) - 273.15, skin = (sat, M) => (sat + 273.15) * (1 + 0.18 * M * M) - 273.15;
  /* ---------- Treibstoff ---------- fp: Gefrierpunkt, mit dem gerechnet wird; Grenze 3 °C darüber */
  const FUEL = { a1: { n: 'Jet A-1', fp: -47 }, a: { n: 'Jet A', fp: -40 }, ta: { n: 'Jet A, measured', fp: -46 } };
  function fuelRun(o) {                                                      // o: { day, fuel, fix: none, down, fast, um }
    const rt = o.fix === 'um' ? 'um' : 'pol', H = RT[rt].h, lim = FUEL[o.fuel].fp + 3, dt = 1 / 60, P = []; let out = 1, main = 2, on = false, tOn = null, tl = 0, min = 99, tMin = 0;
    for (let i = 0; i <= Math.ceil(H / dt); i++) {
      const h = Math.min(H, i * dt), p = pos(rt, h), cr = sm(h, 0, 0.45) * (1 - sm(h, H - 0.5, H)); let fl = 350 * cr, M = 0.3 + 0.55 * cr;
      if (!on && (o.fix === 'down' || o.fix === 'fast') && out < lim + 3 && h > 1 && h < H - 1.5) { on = true; if (tOn === null) tOn = h; tl = h; }
      if (on && sat35(p, o.day) > -58.5 && out > lim + 3 && h > tl + 1) on = false;
      if (on && o.fix === 'down') fl = Math.min(fl, 280); if (on && o.fix === 'fast') M = Math.min(M + 0.02, 0.87);
      const sat = cr > 0.98 ? satAt(p, o.day, fl) : mix(-4, satAt(p, o.day, 350), cr), ta = tat(sat, M), sk = skin(sat, M), fr = 1 - 0.86 * h / H;
      out += (sk - out) * dt / (1.0 + 1.1 * fr); main += (sk + 1.5 - main) * dt / (1.8 + 3.6 * fr); if (out < min) { min = out; tMin = h; }
      if (i % 3 === 0) P.push({ h, sat, tat: ta, out, main, fl, M, on, fr });
    }
    const at = h => { const i = cl(h / (dt * 3), 0, P.length - 1), a = Math.floor(i), b = Math.min(P.length - 1, a + 1), u = i - a, q = {}; for (const k in P[a]) q[k] = typeof P[a][k] === 'number' ? mix(P[a][k], P[b][k], u) : P[a][k]; return q; };
    const cross = P.find(q => q.out < lim); return { P, H, rt, lim, fp: FUEL[o.fuel].fp, min, tMin, margin: min - lim, cross: cross ? cross.h : null, tOn, at, extra: (RT[rt].h - RT.pol.h) * 60 };
  }
  /* ---------- Höhenmesser in kalter Luft ---------- Formel hinter der ICAO-Tabelle (Doc 8168): t am Platz (°C), h über dem Platz (ft) */
  const altErr = (h, t, elev) => { const isa = 15 - 0.00198 * (elev || 0); return h * (isa - t) / (273 + t - 0.5 * 0.00198 * (h + (elev || 0))); };
  /* ---------- Nach der Notlandung ---------- p: { heat: apu, cart, none; stay: board, hall; resc: ready, late; rwy: clear, blocked; suits }. Alles Lehrwerte. */
  const TA = -25;
  function ground(p) {
    const free = p.rwy === 'clear' ? 0.4 : 14, prep = (p.resc === 'ready' ? 5 : 17), fly = 2.7, arr = Math.max(prep + fly, free + 0.5), dep = arr + 2.5, hall = p.stay === 'hall' ? (p.suits ? 2 : 5) : null, cartOn = p.suits ? 1.2 : 3.5;
    let c = 21; const P = [], dt = 0.05; for (let h = 0; h <= 48.001; h += dt) { const heat = p.heat === 'apu' || p.heat === 'cart' && h > cartOn, aboard = hall === null ? h < dep : h < hall + 1.5; c += ((heat ? 21 : TA + (aboard ? 6 : 0)) - c) * dt / (heat ? 1.2 : 4); P.push(c); }
    const cab = h => P[Math.round(cl(h, 0, 48) / dt)], people = h => h >= dep ? 'gone' : hall !== null && h >= hall ? 'hall' : 'board', cold = P.findIndex((x, i) => x < 12 && people(i * dt) === 'board'), frz = P.findIndex(x => x < 0);
    return { arr, dep, free, hall, cartOn, cab, people, cold: cold < 0 ? null : cold * dt, frz: frz < 0 ? null : frz * dt, out: people };
  }
  return { RAD, NM, cl, mix, sm, vec, ll, dist, slerp, HEL, NRT, GS, RT, dAt, pos, AP, V1, SETS, near, worst, VHFS, com, geoEl, DAYS, POOL, POOLR, sat35, satAt, tat, skin, FUEL, fuelRun, altErr, TA, ground };
})();
if (typeof module !== 'undefined') module.exports = PO;
