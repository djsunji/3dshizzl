// Rechnungen ohne Bild: Hydraulik (drei Systeme, Pumpen, PTU, Leck), Fahrwerk (Ein- und Ausfahren, Freifall),
// Landung mit Anti-Skid und Autobrake (Rad, Schlupf, Reibung, Aquaplaning), Elektrik (Quellen, Busse, Vorrang,
// Lastabwurf, RAT), Treibstoff (Tanks, Verbrauch, Crossfeed, Leck) und Feuer (Meldeschleifen, Löschflaschen).
// Jeder Fall wird einmal als Zeitreihe gerechnet: { T, run:[Zustand je Zeitschritt], ev:[[t, Titel, Text]] }.
// Werte typisch für ein Regionalflugzeug dieser Grösse, nicht die des Herstellers.
// Auch mit node testbar: node -e "const R=require('./05-rechnen.js'); console.log(R.landRun('med','on','wet').stop)"
const R = (function () {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ramp = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  const sm = (t, a, b) => { const u = ramp(t, a, b); return u * u * (3 - 2 * u); };
  const KT = 0.514444, G0 = 9.80665;
  // Zeitreihe abfragen: Zahlen linear zwischen zwei Schritten, alles andere vom früheren Schritt
  function at(run, t) {
    if (!run.length) return {};
    const dt = run.length > 1 ? run[1].t - run[0].t : 1, f = clamp(t / dt, 0, run.length - 1), i = Math.floor(f), u = f - i;
    const a = run[i], b = run[Math.min(run.length - 1, i + 1)];
    if (u < 1e-6 || a === b) return a;
    const o = {};
    for (const k in a) { const x = a[k], y = b[k]; o[k] = typeof x === 'number' && typeof y === 'number' ? x + (y - x) * u : x; }
    return o;
  }
  function series(T, dt, fn) { const run = []; let prev = null; for (let i = 0; i <= Math.round(T / dt); i++) { const s = fn(i * dt, prev, dt); s.t = i * dt; run.push(s); prev = s; } return run; }

  /* ================= Hydraulik ================= */
  // Drei unabhängige Systeme mit 3000 psi. System 1 und 2: je eine triebwerksgetriebene Pumpe (EDP) und eine elektrische
  // Pumpe (ACMP, AUTO); System 3: zwei elektrische Pumpen (3A immer an, 3B bei Bedarf). PTU: von System 1 angetrieben,
  // pumpt in System 2 (z. B. Fahrwerk einfahren nach Ausfall von Triebwerk 2). Vereinfacht nach der Bauart der E-Jets.
  const HYD = {
    P: 3000, use: 1800,                        // Nenndruck, ab diesem Druck arbeiten die Verbraucher sicher
    low: 0.22,                                 // LO QTY unter diesem Anteil
    cav: 0.06,                                 // darunter saugen die Pumpen Luft: kein Druck mehr
    // Verbraucher: Name, Systeme
    users: [
      ['Elevators and rudder', [1, 2, 3]], ['Ailerons', [1, 2, 3]], ['Multifunction spoilers', [1, 2]], ['Ground spoilers', [1, 2]],
      ['Landing gear', [2]], ['Nose-wheel steering', [2]], ['Brakes, inboard', [2]], ['Brakes, outboard', [1]],
      ['Thrust reverser 1 · 2', [1, 2]], ['PTU drive', [1]],
    ],
  };
  const HYD_CASES = {
    start: { n: 'Engine start on the ground', T: 52, sp: 2 },
    eng2: { n: 'Engine 2 fails after take-off', T: 32, sp: 1 },
    leak: { n: 'Leak in system 1', T: 240, sp: 4 },
    dual: { n: 'Both engines out: RAT', T: 44, sp: 1 },
  };
  function hydRun(k) {
    const C = HYD_CASES[k], ev = [];
    // Eingänge über der Zeit: Triebwerke (N2 0..1), Strom (AC-Busse 1, 2, ESS), Klappen, Bedarf je System, Leck
    const N2 = (t, e) => {
      if (k === 'start') return e === 1 ? 0.62 * sm(t, 9, 19) : 0.62 * sm(t, 23, 33);
      if (k === 'eng2') return e === 2 ? (t < 3 ? 0.95 : 0.15 + 0.8 * Math.exp(-(t - 3) / 1.6)) : 0.95;
      if (k === 'dual') return t < 3 ? 0.88 : 0.12 + 0.76 * Math.exp(-(t - 3) / 2.2);
      return 0.88;
    };
    const ac = (t, b) => {
      if (k === 'dual') { if (b === 'ess') return t < 5 || t >= 12.5; return t < 5; }
      if (k === 'start') return true;                   // APU-Generator am Boden
      return true;
    };
    const flaps = t => k === 'start' ? false : k === 'eng2' ? true : false;
    const gearMove = t => k === 'eng2' && t >= 12 && t < 20 ? 1 : 0;   // Fahrwerk einfahren: grosser Bedarf in System 2
    const fcDemand = t => k === 'start' && t >= 38 && t < 44 ? 0.6 + 0.4 * Math.sin(t * 3) : k === 'dual' && t > 14 ? 0.25 + 0.15 * Math.sin(t * 1.7) : 0.08;
    const leakRate = t => k === 'leak' && t >= 8 ? 1 / 95 : 0;       // Anteil des Behälters je Sekunde
    let crewOff1 = false;
    const st0 = { P: [0, 0, 0], Q: [1, 1, 1] };
    if (k !== 'start') st0.P = [3000, 3000, 3000];
    const marks = {};
    const run = series(C.T, 0.1, (t, prev, dt) => {
      const P = prev ? prev.P.slice() : st0.P.slice(), Q = prev ? prev.Qb.slice() : st0.Q.slice();
      const n1 = N2(t, 1), n2 = N2(t, 2);
      const edp = [clamp((n1 - 0.22) / 0.3, 0, 1), clamp((n2 - 0.22) / 0.3, 0, 1)];
      if (k === 'leak' && crewOff1) edp[0] = 0;
      // elektrische Pumpen: 1 und 2 in AUTO, laufen wenn die EDP schwach ist (oder mit Klappen draussen), 3A immer, 3B bei grossem Bedarf
      const acmp = [false, false, false, false];
      const low1 = (prev ? prev.P[0] : 0) < 2300 || edp[0] < 0.6, low2 = (prev ? prev.P[1] : 0) < 2300 || edp[1] < 0.6;
      if (k === 'start') { acmp[2] = t >= 3; }
      else {
        acmp[0] = ac(t, 1) && (low1 || flaps(t)) && !(k === 'leak' && crewOff1);
        acmp[1] = ac(t, 2) && (low2 || flaps(t));
        acmp[2] = ac(t, 'ess');
        acmp[3] = ac(t, 2) && (fcDemand(t) > 0.5);
      }
      if (k === 'start') { acmp[0] = false; acmp[1] = false; }
      // PTU: System 1 treibt, System 2 bekommt Druck; nur mit Klappen draussen und wenn System 2 schwach ist, nie bei leerem System 1
      const ptu = k === 'eng2' && t > 4 && edp[1] < 0.6 && P[0] > 2400 && Q[0] > HYD.low;
      // Leck: Menge in System 1 fällt
      Q[0] = clamp(Q[0] - leakRate(t) * dt, 0, 1);
      if (k === 'leak' && !crewOff1 && prev && prev.P[0] < 1200) { crewOff1 = true; marks.off = t; }
      // Fahrwerk einfahren: Flüssigkeit wandert in die Zylinder, die Menge im Behälter sinkt
      const gq = k === 'eng2' ? -0.07 * sm(t, 12, 20) : 0;
      const dem = [fcDemand(t) * 0.6, fcDemand(t) * 0.6 + gearMove(t) * 1.0 + (k === 'start' && t >= 44 ? 0.3 : 0), fcDemand(t) * 0.5];
      // Druck je System: Ziel aus den Pumpen, sinkt mit Bedarf; ohne Pumpe hält der Speicher kurz, dann fällt er
      const cap = [
        Math.max(edp[0] * 1.0, acmp[0] ? 0.55 : 0),
        Math.max(edp[1] * 1.0, acmp[1] ? 0.55 : 0) + (ptu ? 0.35 : 0),
        Math.max(acmp[2] ? 0.6 : 0, 0) + (acmp[3] ? 0.4 : 0),
      ];
      const pumps = [[edp[0] > 0.05, acmp[0]], [edp[1] > 0.05, acmp[1], ptu], [acmp[2], acmp[3]]];
      for (let i = 0; i < 3; i++) {
        const cav = Q[i] + (i === 1 ? gq : 0) < HYD.cav;
        const sup = cav ? 0 : cap[i];
        if (sup > 0.02) {
          const droop = clamp(dem[i] - sup, 0, 1.5) * 900 + dem[i] * 60;
          const target = clamp(HYD.P * Math.min(1, sup / 0.5) - droop, 0, 3050);
          P[i] += (target - P[i]) * clamp(dt / 0.45, 0, 1);
        } else P[i] -= P[i] * clamp(dt / (1.6 + 2.2 / (0.3 + dem[i])), 0, 1);
        P[i] = clamp(P[i], 0, 3050);
      }
      const ok = P.map(p => p >= HYD.use);
      return { P, Qb: Q, Q: [Q[0], clamp(Q[1] + gq, 0, 1), Q[2]], n1, n2, edp, acmp, ptu, ok, pumps, gear: k === 'eng2' ? sm(t, 12, 20) : 0, rat: k === 'dual' ? sm(t, 5, 7) : 0, ratOn: k === 'dual' && t >= 12.5, crewOff1: !!crewOff1, lowQ: Q[0] < HYD.low };
    });
    // Ereignisse
    const first = (f) => { const s = run.find(f); return s ? Math.round(s.t * 10) / 10 : null; };
    if (k === 'start') {
      ev.push([0, 'APU running, no hydraulics', 'Only the APU generator supplies power. All three systems at 0 psi.']);
      ev.push([3, 'Electric pump 3A on', 'System 3 is pressurised first: flight controls can move.']);
      ev.push([first(s => s.P[0] > 2900) - 6, 'Engine 1 starts', 'Its engine-driven pump (EDP 1) turns with the high-pressure spool.']);
      ev.push([first(s => s.P[0] > 2900), 'System 1 at 3000 psi', 'EDP 1 delivers full pressure from idle.']);
      ev.push([first(s => s.P[1] > 2900), 'System 2 at 3000 psi', 'Engine 2 runs: EDP 2 pressurises system 2.']);
      ev.push([38, 'Flight control check', 'Full deflections: big demand, the pressure dips but holds.']);
      ev.push([44, 'Taxi', 'Nose-wheel steering and brakes on system 2.']);
    } else if (k === 'eng2') {
      ev.push([0, 'Climb after take-off', 'Flaps out, gear still down. With flaps out, electric pumps 1 and 2 run in AUTO as a back-up.']);
      ev.push([3, 'Engine 2 fails', 'EDP 2 slows down with the engine. Electric pump 2 alone holds system 2.']);
      ev.push([first(s => s.ptu), 'PTU runs', 'System 1 drives the PTU, which pumps into system 2. No fluid crosses between the systems.']);
      ev.push([12, 'Gear up', 'Big demand on system 2: electric pump and PTU together retract the gear.']);
      ev.push([20, 'Gear up and locked', 'System 2 back near 3000 psi.']);
    } else if (k === 'leak') {
      ev.push([0, 'Cruise', 'All three systems normal.']);
      ev.push([8, 'Leak in a system 1 pipe', 'Fluid is lost. The pressure stays normal for now.']);
      ev.push([first(s => s.lowQ), 'HYD 1 LO QTY', 'The quantity warns before the pressure: the first sign of a leak.']);
      ev.push([first(s => s.P[0] < 1800), 'HYD 1 LO PRESS', 'The reservoir is empty: the pumps suck air, the pressure collapses.']);
      ev.push([marks.off || null, 'Pumps of system 1 off', 'Running dry would overheat them. The PTU is inhibited with system 1 low.']);
      ev.push([first(s => s.P[0] < 300), 'System 1 lost', 'Systems 2 and 3 fly the aircraft. Fewer spoilers, outboard brakes only from the accumulator: longer landing.']);
    } else {
      ev.push([0, 'Cruise', 'All three systems normal.']);
      ev.push([3, 'Both engines flame out', 'The high-pressure spools run down to windmilling speed.']);
      ev.push([5, 'AC buses lost', 'The IDGs stop with the engines: the electric pumps have no power.']);
      ev.push([5, 'RAT deploys automatically', 'The ram air turbine swings out into the airflow.']);
      ev.push([12.5, 'RAT online', 'It powers the essential bus: electric pump 3A runs again.']);
      ev.push([first(s => s.t > 12 && s.P[2] > 2900), 'System 3 at 3000 psi', 'Flight controls stay powered on system 3 alone.']);
      ev.push([first(s => s.t > 5 && s.P[0] < 1000), 'Systems 1 and 2 lost', 'Windmilling is too slow to drive the EDPs. No spoilers, no normal gear and brakes.']);
    }
    return { k, n: C.n, T: C.T, sp: C.sp, run, ev: ev.filter(e => e[0] !== null) };
  }

  /* ================= Fahrwerk: Ein- und Ausfahren ================= */
  // Winkel 0 = ausgefahren, 1 = eingefahren. Bugfahrwerk fährt nach vorn ein (im Freifall drückt der Fahrtwind es heraus).
  const GEAR_CASES = {
    up: { n: 'Retraction after take-off', T: 15, sp: 1 },
    down: { n: 'Normal extension', T: 16, sp: 1 },
    free: { n: 'Free fall (alternate) extension', T: 18, sp: 1 },
  };
  function gearRun(k) {
    const C = GEAR_CASES[k];
    const run = series(C.T, 0.05, t => {
      let lever, n, m, door, upl, dnl, p2 = 3000, spin = 0, handle = 0;
      if (k === 'up') {
        lever = t >= 1 ? 'UP' : 'DOWN';
        spin = 1 - sm(t, 1.2, 3.2);                       // Räder werden vor dem Einfahren abgebremst
        door = t < 1.2 ? 0 : t < 9.4 ? sm(t, 1.2, 2.6) : 1 - sm(t, 9.6, 11.4);
        n = sm(t, 2.4, 8.4); m = sm(t, 2.0, 9.0);
        dnl = t < 1.6; upl = t >= 9.2;
        p2 = t > 2 && t < 9 ? 2650 + 120 * Math.sin(t * 5) : 3000;
      } else if (k === 'down') {
        lever = t >= 1 ? 'DOWN' : 'UP';
        door = t < 1.2 ? 0 : t < 10 ? sm(t, 1.2, 2.6) : 1 - sm(t, 10.4, 12.4);
        n = 1 - sm(t, 2.4, 9.2); m = 1 - sm(t, 2.2, 9.6);
        upl = t < 1.6; dnl = t >= 9.9;
        p2 = t > 2 && t < 9.6 ? 2800 + 80 * Math.sin(t * 4) : 3000;
      } else {
        // System 2 ohne Druck: der Hebel tut nichts; Freifall-Griff löst die Riegel mechanisch
        lever = t >= 1 ? 'DOWN' : 'UP'; p2 = 0; handle = sm(t, 4, 4.6);
        door = t < 4.6 ? 0 : sm(t, 4.6, 5.6);              // Türen bleiben offen: kein Druck zum Schliessen
        // Schwerkraft und Fahrtwind: erst langsam, dann schneller, am Ende die Verriegelungsfedern
        const fall = (a, b) => { const u = ramp(t, a, b); return u * u * (1.6 - 0.6 * u); };
        m = 1 - fall(4.8, 12.6); n = 1 - fall(4.8, 10.2);
        upl = t < 4.6; dnl = t >= 13.2;
      }
      const light = (ang, dn) => dn && ang < 0.02 ? 'green' : (upl && ang > 0.98) ? 'off' : 'red';
      return { lever, n, m, door, upl, dnl, p2, spin, handle, L: [light(n, dnl), light(m, dnl), light(m, dnl)] };
    });
    const ev = k === 'up' ? [[0, 'Positive climb', 'Three green: all gear down and locked.'], [1, 'Gear lever UP', 'Downlocks release, the lights turn red: gear in transit.'], [1.2, 'Wheels braked', 'Spinning main wheels are stopped before they enter the wheel wells.'], [1.3, 'Doors open', 'The nose-gear doors open first.'], [2.0, 'Gear swings up', 'Mains inwards into the belly, nose forwards.'], [9.2, 'Up and locked', 'Uplocks hold the gear: the lights go out.'], [11.4, 'Doors closed', 'Clean aircraft. System 2 back at 3000 psi.']]
      : k === 'down' ? [[0, 'Approach', 'Gear up and locked: no lights.'], [1, 'Gear lever DOWN', 'Uplocks release: red, gear in transit.'], [2.2, 'Gear extends', 'Hydraulic pressure and gravity; restrictors limit the speed.'], [9.9, 'Down and locked', 'Three green. The downlocks are mechanical and hold without pressure.'], [12.4, 'Doors closed', 'Ready to land.']]
      : [[0, 'System 2 lost', 'No pressure for the gear actuators.'], [1, 'Gear lever DOWN', 'Nothing happens: the uplocks need pressure to open.'], [4, 'Free-fall handle pulled', 'The uplocks and door locks are released mechanically.'], [4.8, 'Gear falls', 'Gravity pulls it down. The nose gear retracts forwards, so the airflow pushes it out.'], [13.2, 'Down and locked', 'Springs push the downlocks over centre: three green.'], [14, 'Doors stay open', 'More drag. The gear cannot be retracted again.']];
    return { k, n: C.n, T: C.T, sp: C.sp, run, ev };
  }

  /* ================= Landung: Anti-Skid und Autobrake ================= */
  // Ein Hauptrad steht für alle vier. Reibung nach Schlupf (Burckhardt-Form), Spitze bei etwa 15 % Schlupf.
  // Das Rad ist im Modell schwerer als echt, damit man die Zyklen des Anti-Skid sehen kann (echte: bis 10 je Sekunde).
  const LAND = {
    m: 52000, V0: 130, S: 103, rho: 1.225, cd: 0.12, cl: 0.12, main: 0.92,
    r: 0.56, I: 260, Tmax: 46000, tyre: 180,     // Reifendruck psi
    ab: { lo: 1.5, med: 2.4, hi: 3.3, max: 9 },  // Verzögerung m/s² (max = volle Pedale, kein Autobrake)
    rwy: { dry: { mu: 0.55, sl: 0.66, n: 'Dry' }, wet: { mu: 0.3, sl: 0.55, n: 'Wet' }, flood: { mu: 0.26, sl: 0.5, n: 'Flooded' } },
  };
  const vHyd = p => 9 * Math.sqrt(p), vHydSpin = p => 7.7 * Math.sqrt(p);
  function muSlip(s, rw) {
    const b = 1.28 * (1 - Math.exp(-23.99 * s)) - 0.52 * s;            // trockener Belag, Spitze 1,17 bei 17 %
    const n = b / 1.17, sl = rw.sl;
    return rw.mu * (s <= 0.17 ? n : 1 - (1 - sl) * clamp((s - 0.17) / 0.83, 0, 1));
  }
  function landRun(ab, as, rwy) {
    const anti = as === 'on'; if (!anti) ab = 'max';     // Autobrake braucht das Anti-Skid: ohne bremst die Pilotin von Hand
    const L = LAND, rw = L.rwy[rwy], aT = L.ab[ab], dt = 0.0025, keep = 0.05;
    const N0 = L.m * G0, vhp = vHyd(L.tyre) * KT, vsp = vHydSpin(L.tyre) * KT;
    let V = L.V0 * KT, w = 0, x = 0, p = 0, pc = 0, rel = false, spun = false, tSpun = null, locked = 0, burst = false, tBurst = null, aqua = false, E = 0, Tb = 60;
    let tAb = null, firstSkid = null, tStop = null, tAquaEnd = null, wasAqua = false, nSkid = 0;
    const run = []; let t = 0, nextKeep = 0;
    while (t < 90) {
      const q = 0.5 * L.rho * V * V, Lift = q * L.S * L.cl * (t < 1 ? 1.6 - 0.6 * t : 1), Drag = q * L.S * (t < 1 ? 0.05 + 0.07 * t : L.cd);
      const N = Math.max(0, (N0 - Lift) * L.main / 4);
      // Aquaplaning: auf überfluteter Piste oberhalb der Grenzgeschwindigkeit (9 √p, für stehende Räder 7,7 √p)
      aqua = rwy === 'flood' && V > (spun ? vhp : vsp);
      if (aqua) wasAqua = true; else if (wasAqua && tAquaEnd === null) tAquaEnd = t;
      const vw = w * L.r, s = V > 0.5 ? clamp((V - vw) / V, -0.2, 1) : 0;
      let mu = aqua ? 0.02 : muSlip(Math.abs(s), rw);
      if (burst) mu *= 0.75;
      if (!spun && vw > 0.7 * V) { spun = true; tSpun = t; }
      // Bremsdruck: Autobrake regelt auf die Verzögerung, «max» = volle Pedale
      const allowed = t > 1.2 && (anti ? spun : true);
      if (allowed && tAb === null) tAb = t;
      const decel = run.length ? run[run.length - 1].a : 0;
      if (!allowed) pc = 0;
      else if (ab === 'max') pc = 1;
      else { pc = clamp(pc + (aT - decel) * 0.35 * dt + (pc === 0 ? 0.18 : 0), 0, 1); }
      // Anti-Skid: Schlupf über 18 % → Druck ablassen, unter 7 % wieder aufbauen; Räder unter Schrittgeschwindigkeit frei
      if (anti && V > 3) {
        if (!rel && s > 0.18 && spun) { rel = true; nSkid++; if (firstSkid === null) firstSkid = t; }
        else if (rel && s < 0.07) rel = false;
        if (!spun) rel = false;
      } else rel = false;
      const target = rel ? 0.08 * pc : pc;
      p += clamp(target - p, -14 * dt, 5 * dt);
      const Tbr = p * L.Tmax;
      // Rad: Reibmoment dreht es an, Bremse hält dagegen; Wasser bremst das Rad beim Aquaplaning
      const Tf = mu * N * L.r * Math.sign(s || 0.0001);
      let dw = (Tf - (w > 0.01 ? Tbr : Math.min(Tbr, Math.max(0, Tf)))) / L.I;
      if (aqua) dw -= 6;
      w = Math.max(0, w + dw * dt);
      if (w < 0.01 && Tbr >= Tf) { w = 0; }
      const lockedNow = t > 1.5 && w < 0.05 * V / L.r && V > 8 && !aqua;
      locked = lockedNow ? locked + dt : 0;
      if (!anti && !burst && rwy !== 'flood' && locked > (rwy === 'dry' ? 0.8 : 2.5)) { burst = true; tBurst = t; }
      // Flugzeug: Reibung an den vier Haupträdern, Luftwiderstand
      const Fb = 4 * mu * N * (s > 0 ? 1 : 0) * (spun || s > 0.5 ? 1 : 0.4);
      let a = (Fb + Drag) / L.m;
      if (V < 4) a = Math.max(a, 1.2);                   // die letzten Meter: Räder rollen, Bremse hält
      V = Math.max(0, V - a * dt); x += V * dt;
      E += 4 * Tbr * w * dt; Tb = 60 + E / (4 * 90 * 1420);
      if (t >= nextKeep - 1e-9) {
        run.push({ t: Math.round(t * 1000) / 1000, V: V / KT, W: vw / KT, s: clamp(s, 0, 1), p: p * 3000, pc: pc * 3000, a, x, Tb, rel, aqua, burst, locked: lockedNow, spun, mu });
        nextKeep += keep;
      }
      if (V < 0.3) { tStop = t; break; }
      t += dt;
    }
    // zwei Sekunden Stillstand anhängen
    const lastS = run[run.length - 1];
    for (let i = 1; i <= 40; i++) run.push(Object.assign({}, lastS, { t: Math.round((lastS.t + i * keep) * 1000) / 1000, V: 0, W: 0, a: 0, s: 0, rel: false }));
    const T = run[run.length - 1].t;
    const ev = [[0, 'Touch-down at 130 kt', 'Main wheels on the runway; they start to spin up.']];
    ev.push([1, 'Ground spoilers', 'They dump the lift and put the weight on the wheels.']);
    if (rwy === 'flood' && tSpun !== null && tSpun > 2) ev.push([0.3, 'Aquaplaning', `A film of water lifts the tyres. The wheels cannot spin up above about ${Math.round(vHydSpin(L.tyre))} kt (7.7 √p).`]);
    if (tSpun !== null) ev.push([Math.round(tSpun * 10) / 10, 'Wheels spun up', anti ? 'The anti-skid now allows braking (touch-down protection).' : 'Anti-skid off: no protection against locked wheels.']);
    if (tAb !== null) ev.push([Math.round(tAb * 10) / 10, ab === 'max' ? 'Full manual braking' : 'Autobrake ' + ab.toUpperCase(), ab === 'max' ? (anti ? 'Pedals fully down: maximum pressure, the anti-skid keeps the wheels turning.' : 'Anti-skid off: no autobrake, the pilot brakes by hand. Pedals fully down.') : `It holds about ${aT} m/s² deceleration.`]);
    if (firstSkid !== null) ev.push([Math.round(firstSkid * 10) / 10, 'Anti-skid releases', 'A wheel starts to skid: the pressure is dumped until it spins again.']);
    if (tBurst !== null) ev.push([Math.round(tBurst * 10) / 10, 'Tyre burst', 'The wheel locked: the tyre wore through on one spot.']);
    if (tAquaEnd !== null && rwy === 'flood') ev.push([Math.round(tAquaEnd * 10) / 10, 'Tyres back on the runway', 'Below the aquaplaning speed the tyres touch the surface again.']);
    ev.push([Math.round(tStop * 10) / 10, 'Stopped', `After ${Math.round(x)} m. Brakes about ${Math.round(Tb / 10) * 10} °C.`]);
    ev.sort((a, b) => a[0] - b[0]);
    return { k: 'land', n: 'Landing: ' + (ab === 'max' ? 'full manual braking' : 'autobrake ' + ab.toUpperCase()), T, sp: 1, run, ev, stop: { t: tStop, x, Tb, nSkid, burst: !!tBurst, vhp: vHyd(L.tyre), vsp: vHydSpin(L.tyre) } };
  }

  /* ================= Elektrik ================= */
  // Quellen: IDG 1 und 2 (115 V, 400 Hz), APU-Generator, Bodenstrom (GPU), RAT, zwei Batterien (24 V).
  // Busse: AC BUS 1, AC BUS 2, AC ESS, AC STBY; DC BUS 1, DC BUS 2, DC ESS, HOT BATT.
  // Vorrang je AC-Bus: eigener IDG, APU, GPU, anderer IDG. AC ESS normal von AC BUS 1, sonst 2, sonst RAT.
  const ELEC_CASES = {
    ground: { n: 'Battery, ground power and APU', T: 60, sp: 1 },
    engines: { n: 'Engine start: IDGs come online', T: 56, sp: 1 },
    idg: { n: 'IDG 1 failure in flight', T: 70, sp: 1 },
    emer: { n: 'All generators lost: RAT', T: 44, sp: 1 },
  };
  function elecLogic(src) {
    // src: { g1, g2, apu, gpu, rat, bat } → Busse mit Quelle
    const b = {};
    const pick = (...l) => { for (const s of l) if (src[s]) return s; return null; };
    b.ac1 = pick('g1', 'apu', 'gpu', 'g2');
    b.ac2 = pick('g2', 'apu', 'gpu', 'g1');
    b.acEss = b.ac1 ? 'ac1' : b.ac2 ? 'ac2' : src.rat ? 'rat' : null;
    b.acStby = b.acEss ? 'acEss' : src.bat ? 'inv' : null;
    b.dc1 = b.ac1 ? 'tru1' : b.ac2 ? 'tru2' : null;
    b.dc2 = b.ac2 ? 'tru2' : b.ac1 ? 'tru1' : null;
    b.dcEss = b.acEss ? 'essTru' : src.bat ? 'bat' : null;
    b.hot = src.bat ? 'bat' : null;
    // nur ein Generator in der Luft: Küchen abgeworfen
    const gens = ['g1', 'g2', 'apu', 'gpu'].filter(s => src[s]).length;
    b.galley = gens >= 2 || (!src.air && gens >= 1) ? 'on' : gens === 1 ? 'shed' : 'off';
    b.charge = !!b.dc1 || !!b.dc2;
    return b;
  }
  // Konstantdrehzahlgetriebe: N2 (0..1) → Generatorfrequenz mit und ohne CSD
  function csd(n2) { const f = 400 * n2 / 0.8; return { with: n2 >= 0.5 ? 400 : n2 >= 0.4 ? 400 * (n2 - 0.4) / 0.1 : 0, without: f, ok: n2 >= 0.5 }; }
  function elecRun(k) {
    const C = ELEC_CASES[k], ev = [];
    let bat = 0.98;
    const run = series(C.T, 0.1, (t, prev, dt) => {
      const src = { g1: false, g2: false, apu: false, gpu: false, rat: false, bat: true, air: k === 'idg' || k === 'emer' };
      let n1 = 0, n2 = 0, apuN = 0, ratD = 0, idgTemp = 85, disc1 = false, batSw = true, apuStart = false;
      if (k === 'ground') {
        batSw = t >= 1; src.bat = batSw;
        src.gpu = t >= 6 && t < 48;
        apuStart = t >= 16 && t < 40; apuN = sm(t, 16, 40); src.apu = t >= 42;
      } else if (k === 'engines') {
        apuN = 1; src.apu = true;
        n1 = 0.62 * sm(t, 4, 20); n2 = 0.62 * sm(t, 26, 42);
        src.g1 = n1 > 0.5 && t > 22; src.g2 = n2 > 0.5 && t > 44;
      } else if (k === 'idg') {
        n1 = n2 = 0.88; src.g2 = true;
        idgTemp = t < 4 ? 85 : t < 10 ? 85 + (t - 4) * 14 : Math.max(95, 169 - (t - 10) * 1.2);
        disc1 = t >= 10; src.g1 = !disc1;
        apuStart = t >= 20 && t < 48; apuN = sm(t, 20, 48); src.apu = t >= 50;
      } else {
        n1 = n2 = t < 3 ? 0.88 : 0.12 + 0.76 * Math.exp(-(t - 3) / 2.2);
        src.g1 = src.g2 = n1 > 0.5;
        ratD = sm(t, 5.5, 7.5); src.rat = t >= 13.5;
      }
      const b = elecLogic(src);
      // Batterie: lädt an einem DC-Bus, entlädt sonst (Notverbraucher, im Modell 2 % je Sekunde Laufzeit ⇒ 30 min ⇔ 100 %)
      const load = b.charge ? -0.004 : (b.dcEss === 'bat' ? 0.0006 + (apuStart ? 0.004 : 0) : 0);
      bat = clamp(bat - load * dt, 0, 1);
      const batV = !src.bat ? 0 : b.charge ? 27.5 : 25.2 - (apuStart && !b.charge ? 3.5 : 0) - (1 - bat) * 2;
      const batA = !src.bat ? 0 : b.charge ? 12 : -(b.dcEss === 'bat' ? 38 : 0) - (apuStart && !b.charge ? 380 : 0);
      const ld = s => { let n = 0; if (b.ac1 === s) n += 0.38; if (b.ac2 === s) n += 0.38; if (b.galley === 'on' && (b.ac1 === s || b.ac2 === s)) n += 0.12; return Math.min(1, n * (s === 'rat' ? 0 : 1)); };
      return { src, b, n1, n2, apuN, ratD, idgTemp, disc1, bat, batV, batA, batSw, apuStart, load: { g1: ld('g1'), g2: ld('g2'), apu: ld('apu'), gpu: ld('gpu'), rat: src.rat ? 0.7 : 0 }, f1: src.g1 ? 400 : 0, f2: src.g2 ? 400 : 0 };
    });
    if (k === 'ground') ev.push([0, 'Cold aircraft', 'Nothing powered.'], [1, 'Battery switch ON', 'The batteries feed the DC essential bus; the static inverter makes AC for the standby bus.'], [6, 'Ground power (GPU) on', 'The GPU powers both AC buses. TRUs feed the DC buses, the batteries charge.'], [16, 'APU start', 'The starter draws hundreds of amps from the batteries: the voltage dips.'], [42, 'APU generator online', 'It takes over both AC buses from the GPU.'], [48, 'GPU removed', 'The aircraft is independent of ground power.']);
    else if (k === 'engines') ev.push([0, 'APU generator powers everything', 'Engines off.'], [4, 'Engine 1 starts', 'IDG 1 turns with the high-pressure spool.'], [22, 'IDG 1 online', 'Own generator has priority: AC BUS 1 moves from the APU to IDG 1.'], [26, 'Engine 2 starts', ''], [44, 'IDG 2 online', 'Both AC buses on their own IDG. The APU generator stays available.']);
    else if (k === 'idg') ev.push([0, 'Cruise', 'IDG 1 → AC BUS 1, IDG 2 → AC BUS 2.'], [4, 'IDG 1 oil temperature rises', 'The constant speed drive is overheating.'], [8, 'IDG 1 OIL', 'Caution on the display: disconnect the IDG.'], [10, 'IDG 1 disconnected', 'A dog clutch separates it from the gearbox. It can only be reconnected on the ground.'], [10, 'AC BUS 1 from IDG 2', 'The bus tie closes. One generator: the galleys are shed.'], [20, 'APU start in flight', 'To get a second generator back.'], [50, 'APU generator online', 'It takes AC BUS 1. Galleys back on.']);
    else ev.push([0, 'Cruise', 'Both IDGs online.'], [3, 'Both engines flame out', ''], [5, 'AC lost', 'IDGs drop off below idle speed. Batteries feed the DC essential bus, the inverter the AC standby bus.'], [5.5, 'RAT deploys', 'Automatically when both AC buses are lost.'], [13.5, 'RAT generator online', 'It feeds the AC essential bus. Only essential loads: buses 1 and 2 and the galleys are shed.']);
    return { k, n: C.n, T: C.T, sp: C.sp, run, ev };
  }

  /* ================= Treibstoff ================= */
  // Flügeltank links und rechts (je 6 800 kg nutzbar im Modell), Sammelbehälter mit zwei AC-Pumpen je Seite,
  // Strahlpumpen füllen den Sammelbehälter, Crossfeed-Ventil in der Mitte. Massen in kg, Zeit in s.
  const FUEL = { cap: 6800, burn: 1050, burn1: 1550, imb: 360, start: 4200, leak: 1300 };
  const FUEL_CASES = {
    normal: { n: 'Normal feed', T: 3600, sp: 60 },
    xfeed: { n: 'Imbalance and crossfeed', T: 3600, sp: 60 },
    leak: { n: 'Fuel leak', T: 3600, sp: 60 },
  };
  function fuelRun(k) {
    const C = FUEL_CASES[k], F = FUEL, ev = [];
    let L = F.start, Rq = F.start, fu1 = 0, fu2 = 0, xf = false, pumpsL = true, pumpsR = true, eng1 = true, eng2 = true, leakOn = false, tImb = null, tX = null, tBal = null, tLeak = null, tDisc = null, tShut = null;
    const run = series(C.T, 5, (t, prev, dt) => {
      if (k === 'xfeed') {
        eng2 = false;
        const imb = L - Rq;
        if (tImb === null && Math.abs(imb) >= F.imb) tImb = t;
        if (tImb !== null && tX === null && t >= tImb + 60) { tX = t; xf = true; pumpsL = false; }
        if (tX !== null && tBal === null && L >= Rq) { tBal = t; xf = false; pumpsL = true; }
      }
      if (k === 'leak') {
        leakOn = t >= 300 && tShut === null;
        if (tLeak === null && leakOn) tLeak = t;
        const disc = F.start * 2 - (L + Rq) - (fu1 + fu2);
        if (tDisc === null && disc > 250) tDisc = t;
        if (tDisc !== null && tShut === null && t >= tDisc + 240) { tShut = t; eng1 = false; leakOn = false; }
      }
      const b1 = eng1 ? (eng2 ? F.burn : F.burn1) : 0, b2 = eng2 ? (eng1 ? F.burn : F.burn1) : 0;
      // Wer liefert an welches Triebwerk: ohne Crossfeed jede Seite ihr Triebwerk
      let fromL = 0, fromR = 0;
      if (!xf) { fromL += b1; fromR += b2; }
      else { const tot = b1 + b2; if (pumpsL && pumpsR) { fromL += tot / 2; fromR += tot / 2; } else if (pumpsR) fromR += tot; else fromL += tot; }
      const lk = leakOn ? F.leak : 0;
      L = Math.max(0, L - (fromL + lk) * dt / 3600); Rq = Math.max(0, Rq - fromR * dt / 3600);
      fu1 += b1 * dt / 3600; fu2 += b2 * dt / 3600;
      const disc = F.start * 2 - (L + Rq) - (fu1 + fu2);
      return { L, R: Rq, fu1, fu2, fob: L + Rq, disc, xf, pumpsL, pumpsR, eng1, eng2, leak: leakOn, ff1: b1, ff2: b2, fromL, fromR, imb: L - Rq };
    });
    if (k === 'normal') ev.push([0, 'Cruise', `${F.start} kg in each wing. Each side feeds its own engine.`], [600, 'Collector tanks stay full', 'Ejector pumps keep them topped up from the main tank.'], [1800, 'Burn about 1,050 kg/h per engine', 'Both wings go down together: no imbalance.'], [3600, 'After one hour', 'About 2,100 kg used. Fuel on board + fuel used = fuel at departure.']);
    else if (k === 'xfeed') ev.push([0, 'Engine 2 shut down', 'Engine 1 alone burns about 1,550 kg/h from the left wing. The right wing stays full.'], [tImb, 'FUEL IMBALANCE', `The difference passes ${F.imb} kg.`], [tX, 'Crossfeed open, left pumps off', 'The right wing now feeds engine 1.'], [tBal, 'Balanced: crossfeed closed', 'Left pumps back on.']);
    else ev.push([0, 'Cruise', 'Both engines normal.'], [tLeak, 'Leak at the left pylon', 'Upstream of the flowmeter: fuel used does not count it.'], [tDisc, 'Fuel check does not add up', 'Fuel on board + fuel used is less than at departure. The left wing goes down faster.'], [tDisc + 60, 'Do not open the crossfeed', 'It would pump the good fuel from the right wing into the leak.'], [tShut, 'Engine 1 shut down', 'Fire handle pulled: the fuel shutoff valve closes and the leak stops. Land at the nearest suitable airport.']);
    return { k, n: C.n, T: C.T, sp: C.sp, run, ev: ev.filter(e => e[0] !== null) };
  }

  /* ================= Feuer ================= */
  const FIRE_CASES = {
    eng: { n: 'Engine 1 fire in flight', T: 60, sp: 1 },
    apu: { n: 'APU fire on the ground', T: 26, sp: 1 },
    cargo: { n: 'Smoke in the aft cargo hold', T: 4200, sp: 1 },
  };
  function fireRun(k) {
    const C = FIRE_CASES[k], ev = [];
    if (k === 'cargo') {
      // Hochrate-Flasche bringt die Konzentration über 5 %, die Niedrigrate-Flasche hält sie über 3 % für 60 Minuten und mehr
      const run = series(C.T, 2, t => {
        const smoke = t < 5 ? 0 : t < 32 ? sm(t, 5, 30) : Math.max(0.15, 1 - (t - 32) / 90) * (t > 3900 ? 0 : 1) + 0;
        let conc = 0;
        if (t >= 32) conc = 6.4 * Math.exp(-(t - 32) / 400);
        if (t >= 300) conc = Math.max(conc, 3.6 + 0.4 * Math.exp(-(t - 300) / 900));
        if (t >= 3900) conc *= Math.exp(-(t - 3900) / 120);
        return { smoke: k === 'cargo' ? smoke : 0, conc, warn: t >= 7 && t < 3900, hi: t >= 32, lo: t >= 300, vent: t < 32, land: t >= 3600 };
      });
      ev.push([0, 'Cruise', 'Aft cargo hold ventilated and heated.'], [5, 'Smoke in the hold', 'A suitcase smoulders.'], [7, 'AFT CARGO SMOKE', 'Two smoke detectors agree: warning in the cockpit.'], [32, 'Extinguish: high-rate bottle', 'Fills the hold within a minute; the ventilation is shut off so that the agent stays in.'], [300, 'Low-rate bottle', 'Metered flow keeps the concentration above 3 %.'], [600, 'Divert', 'Land at the nearest suitable airport. The hold protects for about 60 minutes.'], [3600, 'Landed', 'Fire services open the hold on the ground.']);
      return { k, n: C.n, T: C.T, sp: C.sp, run, ev };
    }
    const run = series(C.T, 0.1, t => {
      let fire = 0, lA = 0, lB = 0, handle = 0, botA = 0, botB = 0, agent = 0, warn = false, idle = false, shut = false, auto = false;
      if (k === 'eng') {
        fire = sm(t, 2, 5) * (t < 12.5 ? 1 : t < 20 ? 1 - 0.65 * sm(t, 12.5, 16) : t < 42.5 ? 0.35 + 0.1 * Math.sin(t * 2) : 0.35 * (1 - sm(t, 42.5, 45)));
        lA = clamp(fire * 1.3 + (t > 45 ? -0.4 * (t - 45) : 0), 0, 1); lB = clamp(fire * 1.25, 0, 1);
        idle = t >= 6; shut = t >= 8; handle = sm(t, 10, 10.6);
        botA = t >= 12.5 ? 1 : 0; botB = t >= 42.5 ? 1 : 0;
        agent = (t >= 12.5 ? Math.exp(-(t - 12.5) / 4) * sm(t, 12.5, 13.3) : 0) + (t >= 42.5 ? Math.exp(-(t - 42.5) / 4) * sm(t, 42.5, 43.3) : 0);
        warn = t >= 3.6 && t < 47;
      } else {
        fire = sm(t, 2, 4) * (t < 8.2 ? 1 : 1 - sm(t, 8.2, 10.5));
        lA = lB = clamp(fire * 1.3, 0, 1);
        shut = t >= 3.4; auto = t >= 8.2; botA = auto ? 1 : 0; handle = 0;
        agent = t >= 8.2 ? Math.exp(-(t - 8.2) / 4) * sm(t, 8.2, 9) : 0;
        warn = t >= 3 && t < 12;
      }
      const detA = lA > 0.6, detB = lB > 0.6;
      return { fire, lA, lB, detA, detB, warn, handle, botA, botB, agent, idle, shut, auto };
    });
    if (k === 'eng') ev.push([0, 'Cruise', 'Two detection loops around engine 1, both normal.'], [2, 'Fire in the engine nacelle', 'A fuel line leaks onto the hot casing.'], [3.6, 'ENG 1 FIRE', 'Both loops detect (AND logic): fire bell, master warning, the handle lights up.'], [6, 'Thrust lever 1 idle', 'Confirmed by both pilots.'], [8, 'Engine 1 shut down', 'Start/stop switch to STOP.'], [10, 'Fire handle 1 pulled', 'Closes fuel, hydraulic and bleed valves, trips the generator and arms the bottles.'], [12.5, 'Bottle A discharged', 'The agent floods the nacelle.'], [42.5, 'Warning still on after 30 s', 'Second bottle (B) into the same engine.'], [47, 'Fire out', 'The loops cool down, the warning stops.']);
    else ev.push([0, 'APU running at the gate', ''], [2, 'APU fire', ''], [3, 'APU FIRE', 'Warning in the cockpit, horn outside at the nose gear for the ground crew.'], [3.4, 'Automatic shutdown', 'On the ground the APU stops itself: fuel valve closed.'], [8.2, 'Automatic discharge', 'On the ground the bottle fires by itself after a short delay.'], [12, 'Fire out', '']);
    return { k, n: C.n, T: C.T, sp: C.sp, run, ev };
  }

  return { at, sm, ramp, clamp, KT, HYD, HYD_CASES, hydRun, GEAR_CASES, gearRun, LAND, landRun, muSlip, vHyd, vHydSpin, ELEC_CASES, elecLogic, elecRun, csd, FUEL, FUEL_CASES, fuelRun, FIRE_CASES, fireRun };
})();
if (typeof module !== 'undefined') module.exports = R;
