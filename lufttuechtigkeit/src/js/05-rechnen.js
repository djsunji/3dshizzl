// Rechenkern (auch mit node prüfbar): Defekte mit MEL-Eintrag, Entscheid je nach Flug, Fristen, Papiere, Übungsfälle.
// Die MEL-Einträge sind für dieses Modell geschrieben, nach dem Muster veröffentlichter MMEL. Keine echte MEL.
const AW = (function () {
  const DEG = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  /* ---------- Defekte ----------
     n Name, s Kurzform, k Art: 'mel' | 'cdl' | 'none' (nicht gelistet, sicherheitsrelevant) | 'nsr' (nicht sicherheitsrelevant)
     ref Nummer, ri Frist, inst/req eingebaut und verlangt, m/o Verfahren, rem Bemerkung in der MEL, fix was die Technik macht
     bad: { Bedingung: Grund } → kein Flug; lim: Einschränkungen immer; at: { Bedingung: zusätzliche Einschränkung } */
  const DEF = {
    rev: { n: 'Thrust reverser 1', s: 'does not deploy', k: 'mel', ref: '78-30-01', ri: 'C', inst: 2, req: 1, m: 1, o: 1, rem: 'One may be inoperative provided it is deactivated and locked in the stowed position. Apply the performance corrections.', fix: 'Reverser locked in the stowed position with pins, flags attached',
      bad: {}, lim: [], at: { short: 'Recalculate the landing distance without reverser 1 and reduce the landing mass if needed' } },
    pack: { n: 'Air conditioning pack 1', s: 'no air from one of two packs', k: 'mel', ref: '21-52-01', ri: 'C', inst: 2, req: 1, m: 0, o: 1, rem: 'Except for EDTO, one may be inoperative provided the flight is conducted at or below FL 315.', fix: 'Pack 1 switched off, button placarded',
      bad: { edto: 'The entry excludes EDTO flights' }, lim: ['Cruise at or below FL 315, so more fuel'], at: {} },
    apu: { n: 'APU', s: 'does not start', k: 'mel', ref: '49-10-01', ri: 'C', inst: 1, req: 0, m: 0, o: 1, rem: 'Except for EDTO, may be inoperative provided ground power and an air start unit are available where needed.', fix: 'Ground power and air start unit connected',
      bad: { edto: 'The entry excludes EDTO flights' }, lim: ['Ground power and air start unit needed here and at the destination'], at: {} },
    nav: { n: 'Left navigation light', s: 'red light stays dark', k: 'mel', ref: '33-41-01', ri: 'C', inst: 3, req: 0, m: 0, o: 0, rem: 'May be inoperative for daylight operation.', fix: 'Switch placarded',
      bad: { night: 'The entry allows daylight operation only' }, lim: [], at: {} },
    wai: { n: 'Left wing anti-ice valve', s: 'stays closed', k: 'mel', ref: '30-11-01', ri: 'C', inst: 2, req: 0, m: 1, o: 1, rem: 'May be inoperative provided the valve is secured closed and the aircraft is not operated in known or forecast icing conditions.', fix: 'Valve secured in the closed position',
      bad: { ice: 'Icing is forecast on the route' }, lim: [], at: {} },
    radar: { n: 'Weather radar', s: 'no picture', k: 'mel', ref: '34-41-01', ri: 'C', inst: 1, req: 0, m: 0, o: 1, rem: 'May be inoperative provided no thunderstorms or other hazardous weather that the radar could detect are forecast on the route.', fix: 'Control panel placarded',
      bad: { storm: 'Thunderstorms are forecast on the route' }, lim: [], at: {} },
    brake: { n: 'One main wheel brake', s: 'worn out, no spare here', k: 'mel', ref: '32-42-01', ri: 'C', inst: 4, req: 3, m: 1, o: 1, rem: 'One may be inoperative provided it is deactivated and the performance corrections are applied.', fix: 'Brake line capped, wheel turns freely',
      bad: {}, lim: ['Lower take-off and landing mass, because one of four brakes is missing'], at: { short: 'Landing distance at the limit: check another runway' } },
    wiper: { n: 'Windshield wiper', s: 'does not move', k: 'mel', ref: '30-42-01', ri: 'C', inst: 2, req: 0, m: 0, o: 0, rem: 'May be inoperative provided no precipitation is forecast at the departure and destination aerodromes.', fix: 'Switch placarded',
      bad: { rain: 'Rain at the aerodrome' }, lim: [], at: {} },
    lav: { n: 'Lavatory smoke detector', s: 'fails the test', k: 'mel', ref: '26-17-01', ri: 'C', inst: 3, req: 2, m: 1, o: 1, rem: 'May be inoperative provided the waste bin is empty and the lavatory is locked, placarded and used by crew only.', fix: 'Bin empty, door locked and placarded',
      bad: {}, lim: [], at: {} },
    seat: { n: 'Passenger seat', s: 'seat back does not lock', k: 'mel', ref: '25-21-01', ri: 'D', inst: '-', req: '-', m: 1, o: 0, rem: 'May be inoperative provided the seat is blocked, placarded DO NOT OCCUPY and does not hinder an evacuation.', fix: 'Seat blocked and placarded',
      bad: {}, lim: ['One passenger fewer'], at: {} },
    cvr: { n: 'Cockpit voice recorder', s: 'fails the test', k: 'mel', ref: '23-71-01', ri: 'A', inst: 1, req: 0, m: 0, o: 0, rem: 'May be inoperative provided the flight data recorder is operative, for at most 8 further flights and 72 hours.', fix: 'Panel placarded',
      bad: { fdr: 'The entry needs a working flight data recorder' }, lim: [], at: {} },
    fdr: { n: 'Flight data recorder', s: 'fault light on', k: 'mel', ref: '31-31-01', ri: 'A', inst: 1, req: 0, m: 0, o: 0, rem: 'May be inoperative provided the cockpit voice recorder is operative, for at most 8 further flights and 72 hours.', fix: 'Panel placarded',
      bad: { cvr: 'The entry needs a working cockpit voice recorder' }, lim: [], at: {} },
    cdl: { n: 'Flap track fairing', s: 'rear part missing', k: 'cdl', ref: 'CDL 57-02', ri: '-', inst: 6, req: 5, m: 1, o: 1, rem: 'One rear fairing may be missing. Apply the mass and fuel penalty.', fix: 'Area inspected, loose parts removed',
      bad: {}, lim: ['A little more drag: mass and fuel penalty from the CDL'], at: {} },
    leak: { n: 'Fuel leak', s: 'drops under the left wing', k: 'none', ref: 'no entry', ri: '-', inst: 0, req: 0, m: 0, o: 0, rem: 'The leak is not in the MEL.', fix: '', bad: {}, lim: [], at: {} },
    cof: { n: 'Coffee maker', s: 'does not heat', k: 'nsr', ref: 'no entry', ri: '-', inst: 0, req: 0, m: 0, o: 0, rem: 'Comfort item. It does not affect airworthiness or the operation.', fix: 'Switched off and placarded', bad: {}, lim: [], at: {} },
  };
  const COND = { night: 'Night', ice: 'Icing forecast', storm: 'Thunderstorms', rain: 'Rain at the airport', edto: 'EDTO flight', short: 'Short runway' };
  const VERD = { go: ['Dispatch', 'green'], lim: ['Dispatch with limits', 'amber'], no: ['No dispatch', 'red'] };
  // Entscheid: d = Liste von Defekten, f = { night, ice, … }
  function judge(d, f) {
    const no = [], lim = [], ok = [];
    for (const id of d) { const e = DEF[id];
      if (e.k === 'none') { no.push('Not in the MEL and related to airworthiness, so it must work'); continue; }
      if (e.k === 'nsr') { ok.push('Not related to safety: the operator’s own process allows it'); continue; }
      for (const c in e.bad) if (f[c] || d.includes(c)) no.push(e.bad[c]);
      lim.push(...e.lim); for (const c in e.at) if (f[c]) lim.push(e.at[c]);
      ok.push(e.k === 'cdl' ? 'The CDL allows this missing part' : 'All conditions of the MEL entry are met'); }
    if (d.includes('rev') && d.includes('brake')) lim.push('Both items make stopping harder: add up the corrections and let the commander decide');
    return { v: no.length ? 'no' : lim.length ? 'lim' : 'go', no: [...new Set(no)], lim: [...new Set(lim)], ok: [...new Set(ok)] };
  }
  /* ---------- Fristen: der Tag der Entdeckung zählt nicht ---------- */
  const RI = { A: null, B: 3, C: 10, D: 120 }, FL_A = 8;
  const total = (cat, ext) => cat === 'A' ? FL_A : RI[cat] * (ext ? 2 : 1);         // A hier: höchstens 8 weitere Flüge
  const D0 = Date.UTC(2027, 0, 4), WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const date = n => { const d = new Date(D0 + n * 864e5); return WD[d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + MO[d.getUTCMonth()]; };
  /* ---------- Papiere als Dominosteine. Fall → welcher Stein zuerst fällt ---------- */
  const PAP = { tc: ['Type certificate', 'The design is approved'], reg: ['Registration', 'The aircraft belongs to a State'], coa: ['Certificate of airworthiness', 'This aircraft conforms to the design'], arc: ['Airworthiness review certificate', 'Checked again this year'], crs: ['Release to service', 'The last maintenance is signed'] };
  const CAS = {
    ok: ['Everything valid', '', 'All papers stand. The aircraft may fly.'],
    arc: ['ARC expired', 'arc', 'The review certificate ran out yesterday. The certificate of airworthiness still exists, but the aircraft must not fly.'],
    crs: ['Work not signed', 'crs', 'A wheel was changed, but nobody signed the release to service.'],
    mod: ['Unapproved change', 'coa', 'Someone fitted an antenna without approved data. The aircraft no longer conforms to its type design.'],
    reg: ['Off the register', 'reg', 'The aircraft was removed from the register. Its certificates end with it.'],
    tc: ['Type certificate suspended', 'tc', 'The authority suspends the type certificate. All aircraft of the type stay on the ground.'],
    ptf: ['Ferry flight', 'arc', 'With a permit to fly, the aircraft may go to the maintenance base under strict conditions, without passengers.'],
  };
  const NEXT = { tc: ['coa'], reg: ['coa'], coa: ['arc', 'crs'], arc: [], crs: [] };
  function falls(c) { const o = [], go = k => { if (!k || o.includes(k)) return; o.push(k); NEXT[k].forEach(go); }; go(CAS[c][1]); return o; }
  // Kippen: Winkel (rad) je Stein zur Zeit t; h Höhe, th Dicke, s Abstand
  const DOM = { h: 4.2, th: 0.28, s: 3.3, w: 3.0 };
  const hitA = Math.asin((DOM.s - DOM.th) / DOM.h);
  const LAW = (() => { const L = [0.03], dt = 0.01, k = 1.5 * 9.81 / DOM.h * 0.8; let a = 0.03, w = 0.1; while (a < Math.PI / 2) { w += k * Math.sin(a) * dt; a += w * dt; L.push(Math.min(a, Math.PI / 2)); } return { f: t => t <= 0 ? 0 : t >= (L.length - 1) * dt ? Math.PI / 2 : L[Math.floor(t / dt)], hit: L.findIndex(q => q >= hitA) * dt, T: L.length * dt }; })();
  function tilt(c, t) { const F = falls(c), o = { tc: 0, reg: 0, coa: 0, arc: 0, crs: 0 }; if (!F.length) return o; const st = { [F[0]]: 1.2 }; for (const k of F) for (const n of NEXT[k]) if (!(n in st)) st[n] = st[k] + LAW.hit;
    for (const k of F.slice().reverse()) { let a = LAW.f(t - st[k]); for (const n of NEXT[k]) if (F.includes(n)) a = Math.min(a, o[n] + Math.asin(clamp((DOM.s * Math.cos(o[n]) - DOM.th) / DOM.h, -1, 1))); o[k] = Math.max(0, a); } return o; }
  /* ---------- Bis wann gilt die MEL: Zurückstossen, dann eigene Kraft ---------- */
  const PU = { t0: 6, t1: 26, own: 44, T: 74 };
  const pushX = t => { const a = -46 * smooth(t, PU.t0, PU.t1); if (t < PU.own) return a; const q = t - PU.own; return a + (q < 10 ? 0.35 * q * q : 35 + 7 * (q - 10)); };
  /* ---------- Übung ---------- */
  const CASES = [
    { d: ['nav'], f: {}, t: 'Zurich to Vienna, take-off 11:00, landing 12:20.' }, { d: ['nav'], f: { night: 1 }, t: 'The same defect, but the last flight of the day lands at 22:30.' },
    { d: ['pack'], f: {}, t: 'Zurich to Madrid. The flight plan was filed at FL 360.' }, { d: ['wai'], f: { ice: 1 }, t: 'Zurich to Oslo in January. Clouds at minus 8 °C are forecast on the approach.' },
    { d: ['leak'], f: {}, t: 'The first officer finds a wet patch on the walk-around.' }, { d: ['lav'], f: {}, t: 'Three lavatories. The detector in the forward one fails its test.' },
    { d: ['cvr', 'fdr'], f: {}, t: 'Both recorders fail their test before the first flight.' }, { d: ['apu'], f: { edto: 1 }, t: 'Lisbon to Boston as an EDTO flight.' },
    { d: ['brake', 'rev'], f: { short: 1 }, t: 'The destination runway is 1,900 m long.' }, { d: ['cof'], f: { night: 1 }, t: 'The cabin crew report cold coffee.' },
    { d: ['wiper'], f: { rain: 1 }, t: 'It is raining here and the rain is forecast to stay.' }, { d: ['cdl'], f: {}, t: 'The rear part of a flap track fairing is missing after the last flight.' },
  ];
  return { DEG, clamp, lerp, smooth, DEF, COND, VERD, judge, RI, FL_A, total, date, PAP, CAS, NEXT, falls, DOM, LAW, tilt, PU, pushX, CASES };
})();
if (typeof module !== 'undefined') module.exports = AW;
