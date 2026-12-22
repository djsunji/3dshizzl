// Rechenkern (auch mit node prüfbar): Laufbahn, Medicals, «Darf ich heute fliegen?», Flugdienstzeit, Ruhezeit, rollende Limiten, Übungsfälle.
// Zahlen: Part-FCL und Part-MED (EU 1178/2011), Subpart FTL (EU 965/2012) und CS-FTL.1. Laufbahn und Dienstpläne sind erfunden.
const LX = (function () {
  const DEG = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const H = 60, hm = m => { m = Math.round(m); const s = m < 0 ? '-' : ''; m = Math.abs(m); return s + Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); }, clk = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  const knot = (K, v, a, b) => { if (v <= K[0][a]) return K[0][b]; for (let i = 1; i < K.length; i++) if (v <= K[i][a]) return lerp(K[i - 1][b], K[i][b], (v - K[i - 1][a]) / (K[i][a] - K[i - 1][a])); return K[K.length - 1][b]; };
  /* ---------- Laufbahn: ein erfundener Weg vom ersten Alleinflug bis 70 ---------- */
  const STOPS = [
    { id: 'solo', age: 16, x: -106, h: 15, t: 'First solo', s: 'student pilot', lic: 'none yet', may: 'Solo flights under supervision', med: 'Class 2 or LAPL' },
    { id: 'ppl', age: 17, x: -92, h: 45, t: 'PPL(A)', s: '45 hours', lic: 'PPL(A)', may: 'Fly friends, without pay', med: 'Class 2' },
    { id: 'cpl', age: 19, x: -76, h: 200, t: 'CPL(A) + IR', s: 'multi-engine', lic: 'CPL(A)', may: 'Fly for pay', med: 'Class 1' },
    { id: 'fo', age: 20, x: -52, h: 220, t: 'Type rating', s: 'co-pilot', lic: 'CPL(A), frozen ATPL', may: 'Co-pilot in an airline', med: 'Class 1' },
    { id: 'atpl', age: 22, x: -36, h: 1500, t: 'ATPL(A)', s: '1,500 hours', lic: 'ATPL(A)', may: 'Command airliners', med: 'Class 1' },
    { id: 'cap', age: 28, x: -8, h: 5500, t: 'Commander', s: 'left seat', lic: 'ATPL(A)', may: 'Commander of an airliner', med: 'Class 1' },
    { id: 'long', age: 40, x: 60, h: 13800, t: 'Long haul', s: '3 or 4 pilots', lic: 'ATPL(A)', may: 'Commander, long haul', med: 'Class 1' },
    { id: 'a60', age: 60, x: 104, h: 27000, t: 'Age 60', s: 'multi-pilot only', lic: 'ATPL(A)', may: 'Airlines: only in a multi-pilot crew', med: 'Class 1, every 6 months' },
    { id: 'a65', age: 65, x: 118, h: 30000, t: 'Age 65', s: 'end of airline flying', lic: 'ATPL(A)', may: 'No commercial air transport', med: 'Class 2 is enough' },
    { id: 'priv', age: 70, x: 134, h: 30100, t: 'Private flying', s: 'as long as you are fit', lic: 'ATPL(A)', may: 'Private flights', med: 'Class 2, every year' },
  ];
  const SEC = 4, TC = SEC * (STOPS.length - 1), at = t => { const u = clamp(t / SEC, 0, STOPS.length - 1), i = Math.min(STOPS.length - 2, Math.floor(u)), f = smooth(u - i, 0.28, 0.72); return { i, f, near: f < 0.5 ? i : i + 1, age: lerp(STOPS[i].age, STOPS[i + 1].age, f), x: lerp(STOPS[i].x, STOPS[i + 1].x, f), h: lerp(STOPS[i].h, STOPS[i + 1].h, f) }; };
  const stopNow = t => { const a = at(t); return a.f >= 1 - 1e-6 ? a.i + 1 : a.i; };
  /* ---------- 1500 Stunden: Monate als Co-Pilot nach CPL und IR ---------- */
  const NEED = [['tot', 'Total', 1500], ['mp', 'Multi-pilot', 500], ['pic', 'PIC and PICUS', 250], ['xc', 'Cross-country', 200], ['ins', 'Instrument', 75], ['ngt', 'Night', 100]];
  const LOGM = 58, build = m => ({ tot: 200 + LOGM * m, mp: LOGM * m, pic: 100 + (m > 3 ? 0.4 * LOGM * (m - 3) : 0), xc: 60 + LOGM * m, ins: 65 + 0.12 * LOGM * m, ngt: 5 + 0.22 * LOGM * m });
  const doneAt = k => { const n = NEED.find(q => q[0] === k)[2]; for (let m = 0; m < 60; m += 0.05) if (build(m)[k] >= n - 1e-9) return m; return 99; };
  /* ---------- Medicals: Gültigkeit in Monaten ---------- */
  const c1 = (age, sp) => age >= 60 || sp && age >= 40 ? 6 : 12;
  const c2 = age => age < 40 ? Math.min(60, (42 - age) * 12) : age < 50 ? Math.min(24, (51 - age) * 12) : 12;
  const lapl = age => age < 40 ? Math.min(60, (42 - age) * 12) : 24;
  // Verlängern: frühestens w Monate vor Ablauf bleibt der Stichtag, sonst zählt das neue Datum
  const reval = (old, exam, len, w) => exam >= old - w ? old + len : exam + len;
  /* ---------- Darf ich heute fliegen? ---------- */
  const FLT = { foa: ['Co-pilot, airline', 'A321neo, commercial'], pic: ['Commander, airline', 'A321neo, commercial'], sp: ['Alone, commercial', 'one pilot, passengers'], pvt: ['Private flight', 'Cessna 172 with friends'] };
  const CARD = { lic: ['Licence', 'allows this kind of flight'], rat: ['Rating', 'class or type, in date'], med: ['Medical', 'right class, in date'], rec: ['Recent flying', '3 landings in 90 days'], age: ['Age', '60 and 65 in air transport'], fit: ['Fit today', 'no illness, no medicine'] };
  const P0 = { lic: 'ATPL', age: 34, med: 1, mm: 4, rat: 1, ldg: 5, fit: 1 };
  const PIL = {
    ok: ['All in order', 'ATPL, 34 years old', {}], c2: ['Only a class 2 medical', 'the class 1 has lapsed', { med: 2, mm: 14 }], med: ['Medical expired', 'examined 13 months ago', { mm: 13 }], rat: ['Rating expired', 'the check was last month', { rat: 0 }], ldg: ['Two landings', 'in the last 90 days', { ldg: 2 }], cold: ['A cold and pills', 'feels a little dizzy', { fit: 0 }],
    cpl: ['CPL holder', '900 hours, 23 years old', { lic: 'CPL', age: 23 }], mpl: ['MPL holder', 'trained for airlines', { lic: 'MPL', age: 22 }], ppl: ['PPL holder', '120 hours, class 2', { lic: 'PPL', age: 29, med: 2 }], a61: ['61 years old', 'ATPL and class 1', { age: 61 }], a66: ['66 years old', 'ATPL and class 1', { age: 66 }],
  };
  function check(p, f) {
    p = Object.assign({}, P0, p); const o = {}, cat = f !== 'pvt', lv = p.lic;
    if (f === 'pic' && lv !== 'ATPL') o.lic = lv === 'PPL' ? 'A PPL does not allow commercial air transport' : 'Command of a multi-pilot airliner needs an ATPL';
    if (f === 'foa' && lv === 'PPL') o.lic = 'A PPL does not allow commercial air transport';
    if (f === 'sp' && !['CPL', 'ATPL'].includes(lv)) o.lic = lv === 'MPL' ? 'An MPL is for multi-pilot flying. Single-pilot needs extra training' : 'A PPL does not allow commercial air transport';
    if (f === 'pvt' && lv === 'MPL') o.lic = 'An MPL needs the PPL privileges added for private flying alone';
    if (!p.rat) o.rat = 'The rating has expired. Pass a proficiency check first';
    if (cat && p.med !== 1) o.med = 'Commercial flying needs a valid class 1 medical'; else { const v = p.med === 1 && cat ? c1(p.age, f === 'sp') : c2(p.age); if (p.mm > v) o.med = `Examined ${p.mm} months ago, valid for ${v} months`; }
    if (p.ldg < 3) o.rec = 'Three take-offs, approaches and landings in 90 days are missing';
    if (cat && p.age >= 65) o.age = 'No commercial air transport from age 65'; else if (f === 'sp' && p.age >= 60) o.age = 'From age 60 commercial air transport only in a multi-pilot crew';
    if (!p.fit) o.fit = 'Reduced fitness: do not fly, ask an aero-medical examiner';
    return o;
  }
  /* ---------- Flugdienstzeit (Minuten) ---------- */
  function base(rep, sec) {                                                        // ORO.FTL.205 Tabelle 2
    const m = ((rep % 1440) + 1440) % 1440; let b;
    if (m >= 360 && m < 810) b = 780; else if (m >= 810 && m < 1020) b = 765 - 15 * Math.floor((m - 810) / 30); else if (m >= 300 && m < 360) b = 720 + 15 * Math.floor((m - 300) / 15); else b = 660;
    return Math.max(540, b - 30 * Math.max(0, sec - 2));
  }
  function extended(rep, sec) {                                                    // CS FTL.1.205(b): geplante Verlängerung ohne Ruhe an Bord; 0 = nicht erlaubt
    const m = ((rep % 1440) + 1440) % 1440; if (m < 375 || m >= 1140) return 0; if (sec > (m < 810 ? 5 : m < 930 ? 4 : 2)) return 0;
    const b = m < 420 ? 795 + 15 * Math.floor((m - 375) / 15) : m < 810 ? 840 : 825 - 15 * Math.floor((m - 810) / 30); return b - 30 * Math.max(0, sec - 2);
  }
  const AUG = { 3: { 1: 960, 2: 900, 3: 840 }, 4: { 1: 1020, 2: 960, 3: 900 } };    // CS FTL.1.205(c)
  const D0 = { rep: 420, sec: 4, blk: 75, ta: 45, brk: 0, sby: 0, delay: 0, ext: 0, crew: 2, fac: 1, away: 0 }, PRE = 60, POST = 30;
  function plan(d) {
    d = Object.assign({}, D0, d); const legs = []; let t = d.rep + PRE, half = Math.floor(d.sec / 2);
    const total0 = PRE + d.sec * d.blk + (d.sec - 1) * d.ta + (d.brk && d.sec > 1 ? Math.max(0, d.brk - d.ta) : 0);
    // die Verspätung trifft den vorletzten Aufenthalt (bei einem Sektor den Abflug)
    for (let i = 0; i < d.sec; i++) { if (i === d.sec - 1) t += d.delay; legs.push([t, t + d.blk]); t += d.blk; if (i < d.sec - 1) t += d.brk && i === half - 1 ? Math.max(d.ta, d.brk) : d.ta; }
    const end = t, fdp = end - d.rep, why = []; let max, allowed = true;
    if (d.crew > 2) { max = AUG[d.crew][d.fac]; why.push([`${d.crew} pilots, class ${d.fac} rest facility`, max]); if (d.blk > 540 && d.sec <= 2) { max += 60; why.push(['One sector longer than 9 hours', 60]); } if (d.sec > 3) allowed = false; }
    else { const b = base(d.rep, d.sec); max = b; why.push([`Report ${clk(d.rep)}, ${d.sec} sector${d.sec > 1 ? 's' : ''}`, b]); if (d.ext) { const e = extended(d.rep, d.sec); if (e) { max = e; why.push(['Planned extension', e - b]); } else why.push(['Extension not allowed here', 0]); } }
    if (d.brk && d.sec > 1 && d.crew === 2) { const net = d.brk - 30; if (net >= 180) { const e = Math.floor(net / 2); max += e; why.push(['Split duty, half of the break', e]); } else why.push(['Break too short for split duty', 0]); }
    if (d.sby) { const over = Math.max(0, d.rep - d.sby - (d.crew > 2 || d.brk ? 480 : 360)); max -= over; why.push([over ? 'Standby beyond the first hours' : 'Standby short enough', -over]); }
    const disc = d.crew > 2 ? 180 : 120, planned = total0; let v = !allowed || planned > max ? 'no' : fdp <= max ? 'ok' : fdp <= max + disc ? 'disc' : 'no';
    if (d.sby && end - d.sby > 1080 && v !== 'no') { v = 'no'; why.push(['Awake for more than 18 hours', 0]); }
    const off = end + POST, duty = off - d.rep, rest = Math.max(duty, d.crew > 2 && d.away ? 840 : d.away ? 600 : 720);
    return { d, legs, end, fdp, planned, max, disc, why, v, over: Math.max(0, fdp - max), off, duty, rest, next: off + rest, t0: d.sby || d.rep, wocl: wocl(d.rep, end) };
  }
  // Eigene Tage: Dienst höchstens 23:30, damit die Bänder auf der 24-Stunden-Uhr sich nicht überdecken
  function cap(d) { const day = () => { const p = plan(d); return p.duty; }; while (day() > 1410 && d.blk > 30) d.blk -= 5; while (day() > 1410 && d.delay > 0) d.delay -= 15; return d; }
  // Minuten der Flugdienstzeit im WOCL (02:00 bis 05:59)
  const wocl = (a, b) => { let s = 0; for (let k = -1; k < 3; k++) s += Math.max(0, Math.min(b, k * 1440 + 360) - Math.max(a, k * 1440 + 120)); return s; };
  const VERD = { ok: ['Within the limit', 'green'], disc: ['Only with discretion', 'amber'], no: ['Not allowed', 'red'] };
  const DUTY = {
    day: ['Normal day', 'report 07:00, 4 sectors', { rep: 420, sec: 4, blk: 75 }], early: ['Early start', 'report 05:15, 4 sectors', { rep: 315, sec: 4, blk: 75 }], hops: ['Many short hops', 'report 06:30, 8 sectors', { rep: 390, sec: 8, blk: 35, ta: 30 }], eve: ['Evening', 'report 17:30, 2 sectors', { rep: 1050, sec: 2, blk: 220, ta: 60 }],
    split: ['Split duty', '5 hours of break in a hotel', { rep: 1080, sec: 2, blk: 90, brk: 510 }], sby: ['Called from standby', 'standby from 07:00', { rep: 930, sec: 2, blk: 120, sby: 420 }], long: ['Long haul', '3 pilots, 12:30 block', { rep: 780, sec: 1, blk: 750, crew: 3, fac: 1, away: 1 }],
  };
  DUTY.split[1] = 'long break in a hotel at night';
  /* ---------- Dienstplan: 42 Tage [Dienst h, Block h], rollende Fenster ---------- */
  const wk = (a, n) => { const o = []; for (let i = 0; i < n; i++) o.push(a[i % a.length]); return o; };
  const o_ = [0, 0], ROST = {
    norm: ['Normal month', '5 on, 2 off', wk([[9, 5], [10, 5], [8, 4], [10, 5], [9, 4], o_, o_], 42)],
    week: ['Heavy week', 'six long duties', wk([[9, 5], [10, 6], [8, 4], [10, 6], [9, 5], o_, o_], 14).concat([[11, 6], [11, 6], [10, 6], [11, 7], [10, 6], [10, 5], o_], wk([[8, 4], [9, 5], [8, 4], [9, 5], o_, o_, o_], 21))],
    creep: ['Slowly too much', 'each week just below 60', wk([[10, 4], [11, 5], [10, 4], [9, 4], [10, 4], [8, 3], o_], 42)],
    fly: ['Long flights', 'much block, little duty', wk([[12, 11], o_, [12, 11], o_, o_, [10, 9], o_], 42)],
  };
  const LIM = { d7: 60, d14: 110, d28: 190, b28: 100, cal: 900, roll: 1000 };
  const win = (A, day, n, k) => { let s = 0; for (let i = Math.max(0, day - n + 1); i <= day; i++) s += A[i][k]; return s; };
  const sums = (A, day) => ({ d7: win(A, day, 7, 0), d14: win(A, day, 14, 0), d28: win(A, day, 28, 0), b28: win(A, day, 28, 1) });
  const firstOver = A => { for (let i = 0; i < A.length; i++) { const s = sums(A, i); for (const k of ['d7', 'd14', 'd28', 'b28']) if (s[k] > LIM[k]) return [i, k]; } return null; };
  // Erholung: längste Zeit ohne freien Block (36 h mit 2 Ortsnächten = hier zwei freie Tage oder ein freier Tag samt Nächten)
  const YEAR = { even: ['Even year', '70 hours each month', wk([70], 24)], hump: ['Winter peak', 'both years below 900', [48, 48, 50, 50, 50, 52, 92, 92, 92, 92, 92, 92, 92, 92, 92, 92, 92, 90, 48, 50, 50, 48, 50, 50]] };
  const ysum = (A, m) => { const y = m < 12 ? 0 : 12; let c = 0, r = 0; for (let i = y; i <= m; i++) c += A[i]; for (let i = Math.max(0, m - 11); i <= m; i++) r += A[i]; return { cal: c, roll: r }; };
  /* ---------- Jahresrhythmus (Monate) ---------- */
  const RHY = { med: ['Class 1 medical', 12, '#1d6fe0'], lpc: ['Type rating check', 12, '#8a4bd0'], opc: ['Operator check', 6, '#d6246e'], line: ['Line check', 12, '#0f8f86'], est: ['Emergency training', 12, '#d9780f'], rec: ['3 landings', 3, '#2f8a3c'] };
  /* ---------- Übung ---------- */
  const CASES = [
    { p: 'cpl', f: 'foa', t: 'A 23-year-old with a CPL, instrument rating and A321 type rating sits in the right seat.' }, { p: 'cpl', f: 'pic', t: 'The same pilot is offered the left seat of the A321neo.' },
    { d: { rep: 420, sec: 4, blk: 75 }, t: 'Report at 07:00, four sectors of 1:15 with 45 minutes in between.' }, { p: 'c2', f: 'pvt', t: 'The class 1 medical has lapsed after 14 months. This pilot takes friends for a flight in the Cessna.' },
    { p: 'a61', f: 'sp', t: 'A 61-year-old wants to fly passengers for pay, alone in a small aeroplane.' }, { d: { rep: 1080, sec: 3, blk: 160, ta: 60 }, t: 'Report at 18:00 with three sectors of 2:40.' },
    { d: { rep: 390, sec: 4, blk: 100, ta: 50, delay: 120 }, t: 'Planned within the limit. Before the last sector a thunderstorm costs two hours.' }, { p: 'ldg', f: 'pic', t: 'Back from a long holiday: two landings in the last 90 days, no simulator.' },
    { d: { rep: 930, sec: 2, blk: 200, ta: 60, sby: 420 }, t: 'Home standby from 07:00. Report at 15:30 for two sectors of 3:20.' }, { p: 'a61', f: 'pic', t: 'The same 61-year-old commands an A321neo with a younger co-pilot.' },
    { p: 'cold', f: 'pic', t: 'All papers are valid. The commander took a tablet against a cold and feels dizzy.' }, { d: { rep: 780, sec: 1, blk: 750, crew: 3, fac: 2 }, t: 'One sector of 12:30 with three pilots and class 2 seats for the rest.' },
    { d: { rep: 420, sec: 4, blk: 95, ta: 45, delay: 300 }, t: 'A technical problem delays the last sector by five hours.' }, { p: 'ppl', f: 'foa', t: 'A PPL holder with 120 hours wants to help out as co-pilot.' },
  ];
  const answer = c => c.p ? Object.keys(check(PIL[c.p][2], c.f)).length ? 'no' : 'ok' : plan(c.d).v;
  return { DEG, clamp, lerp, smooth, H, hm, clk, knot, STOPS, SEC, TC, at, stopNow, NEED, LOGM, build, doneAt, c1, c2, lapl, reval, FLT, CARD, P0, PIL, check, base, extended, AUG, D0, PRE, POST, plan, cap, wocl, VERD, DUTY, ROST, LIM, win, sums, firstOver, YEAR, ysum, RHY, CASES, answer };
})();
if (typeof module !== 'undefined') module.exports = LX;
