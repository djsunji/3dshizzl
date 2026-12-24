// Rechenkern: Checkliste, Unterbrechung, echte Fälle als Ablauf von Ereignissen, Flugprofil mit steriler Zeit, Pläne der Versuche.
// Ohne Bild und ohne Browser prüfbar (../pruefen.js). Längen in m, x nach vorn, y nach oben, z nach rechts, Zeiten in s.
const R = (function () {
  const D = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const lerp = (a, b, u) => a + (b - a) * u;
  const rng = seed => { let s = (seed * 7919) % 2147483647 || 1; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
  const shuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const EYE = [18.35, 4.685, -0.56];                                    // Augpunkt des Kapitäns im A321neo-Modell

  /* ---------- Die Punkte der Liste (Lehrliste, nicht die einer Fluggesellschaft) ---------- */
  // n Name, a richtige Antwort, x falscher Zustand, s kurze Folge, wenn der Punkt fehlt
  const ITEM = {
    flap: { n: 'Flaps', a: '1', x: '0', s: 'Flaps still up at take-off' },
    trim: { n: 'Pitch trim', a: 'Green band', x: 'Below the band', s: 'Trim not set: the nose feels far too heavy at rotation' },
    sb: { n: 'Speed brake', a: 'Retracted', x: 'Half out', s: 'Speed brake lever not checked' },
    alt: { n: 'Cleared altitude', a: '5,000 ft', x: '15,000 ft', s: 'Wrong altitude in the autopilot: a level bust is waiting' },
    mcdu: { n: 'Take-off speeds', a: 'V1 142', x: 'V1 124', s: 'Speeds not checked against the new runway' },
    xpdr: { n: 'Transponder', a: 'Auto', x: 'Standby', s: 'Transponder off: no TCAS, and the radar shows no altitude' },
    wxr: { n: 'Weather radar', a: 'On', x: 'Off', s: 'Weather radar off' },
    eng: { n: 'Engine mode', a: 'Normal', x: 'Ignition', s: 'Engine mode selector not checked' },
  };
  const LIST = ['flap', 'trim', 'sb', 'alt', 'mcdu', 'xpdr'];             // Reihenfolge: das Wichtigste zuerst
  const ALL8 = Object.keys(ITEM);

  /* ---------- Rollweg zum Start: Ort und Kurs nach s Metern ---------- */
  const X0 = 520, ZT = 201, RT = 24, XT = 36, L1 = X0 - (XT + 0), LA = RT * Math.PI / 2, L2 = ZT - 2 * RT, LTAX = L1 + LA + L2 + LA;
  function route(s) {
    s = clamp(s, 0, LTAX); if (s <= L1) return { x: X0 - s, z: ZT, h: Math.PI }; s -= L1;
    if (s <= LA) { const a = s / RT; return { x: XT - RT * Math.sin(a), z: ZT - RT * (1 - Math.cos(a)), h: Math.PI + a }; } s -= LA;
    if (s <= L2) return { x: XT - RT, z: ZT - RT - s, h: Math.PI * 1.5 }; s -= L2;
    const a = s / RT; return { x: XT - RT * Math.cos(a), z: RT - RT * Math.sin(a), h: Math.PI * 1.5 + a };
  }
  // gleichmässig rollen, vor der Startposition sanft halten; T: Dauer bis zum Stillstand
  function taxiS(t, T) { const u = clamp(t / T, 0, 1), k = 0.12; const f = v => v < 1 - k ? v : 1 - k + (v - 1 + k) - (v - 1 + k) * (v - 1 + k) / (2 * k); return LTAX * f(u) / f(1); }

  /* ---------- Abläufe ---------- */
  // plan: { end, items:[{ k, n, t, st, tr }], ev:[{ t, w, s, c, h:[Person, Ziel|null], l:[Ziel 0, Ziel 1], mv:{…}, r:{ Ziel: Farbe } }], T: Ende des Rollens, run: Startlauf ab, … }
  // st: ok (gesehen und richtig) · skip (übersprungen) · said (gesagt, nicht geschaut) · caught (nachgeholt) · dead (Warnung stumm)
  const CPT = 'Captain', FO = 'First officer';
  const say = (t, w, s, c, o) => Object.assign({ t, w, s, c: c || 'blue' }, o || {});
  function finishTaxi(P, t, flapSet, horn) {
    // Startposition, Schubhebel nach vorn, Warnung oder Startlauf
    P.T = t + 1; const a = P.T + 2; P.ev.push(say(P.T, CPT, 'Lined up. “Take-off.”', 'blue', { h: [1, null], l: ['ahead', 'ahead'] }), say(a, CPT, 'Thrust levers forward', 'blue', { h: [0, 'thr'], mv: { thr: 1 } }));
    P.thrust = a; P.flapSet = flapSet;
    if (!flapSet && horn) { P.warn = a + 1.2; P.items.push({ k: 'horn', n: 'Warning', t: P.warn, st: 'caught' }); P.ev.push(say(P.warn, 'Take-off warning', 'CONFIG: flaps not set!', 'red', { l: ['ewd', 'ewd'] }), say(P.warn + 2, CPT, '“Stop.” Thrust back to idle', 'amber', { mv: { thr: 0 } }), say(P.warn + 5, 'On the runway', 'The last net has held. Back to the whole list', 'green', { h: [0, null] })); P.end = P.warn + 9; return P; }
    if (!flapSet) P.items.push({ k: 'horn', n: 'Warning', t: a + 1.2, st: 'dead' });
    P.run = a + 3; P.rot = P.run + 4; P.ev.push(say(P.run, 'Take-off run', '110 knots', flapSet ? 'blue' : 'amber', { h: [0, null] }), say(P.rot, FO, '“Rotate.”', 'blue'));
    if (flapSet) { P.ev.push(say(P.rot + 3, 'Airborne', P.good || 'Every item was done. Normal climb', 'green')); P.end = P.rot + 9; }
    else { P.ev.push(say(P.rot + 2.4, 'Too little lift', 'Nose up, but the aircraft does not climb', 'red', { l: ['pfd', 'pfd'] }), say(P.rot + 6, 'Model stops here', P.bad || 'One item was missing, and no warning came', 'red')); P.end = P.rot + 8.5; }
    return P;
  }
  // Lehrablauf auf dem Rollweg. at: Punkt, bei dem gestört wird (0 … 5, −1 = nie); how: on (weitermachen, wo man zu sein glaubt), mark (Platz halten), again (von vorn); horn: Warnung geht
  function intPlan(o) {
    const P = { kind: 'int', items: [], ev: [say(0, CPT, '“Before take-off checklist, please.”', 'blue', { h: [1, null], l: ['ahead', 'list'] })], mv0: { flap: 0, sb: 0, thr: 0 } }; let t = 3; const lost = o.at >= 0 && o.how === 'on' ? LIST[o.at] : null;
    const one = (k, st) => { const I = ITEM[k]; P.ev.push(say(t, FO, `“${I.n}?”`, 'blue', { h: [1, k], l: [k, k] }), say(t + 1.5, CPT, `“${I.a}.”`, 'green', { mv: k === 'flap' ? { flap: 1 } : {}, r: { [k]: 'ok' } })); P.items.push({ k, n: I.n, t: t + 1.6, st: st || 'ok' }); t += 2.8; };
    LIST.forEach((k, i) => {
      if (i !== o.at) { one(k); return; }
      const I = ITEM[k], seen = o.how === 'mark'; P.ev.push(say(t, FO, `“${I.n} …”`, 'blue', { h: [1, seen ? k : null], l: ['ahead', k] })); t += 1.1; P.hit = t;
      P.ev.push(say(t, 'Tower', '“Can you be ready for departure in two minutes?”', 'amber', { h: [1, seen ? k : 'rmp'], l: ['ahead', 'rmp'], r: { [k]: 'hold' } }), say(t + 3.4, FO, seen ? `Finger stays on “${I.n}”. “Hold the list.” Then the answer` : '“Affirm, ready.” And a word about the delay', 'amber'));
      t += 7; P.back = t;
      if (o.how === 'on') { const nx = LIST[i + 1]; P.ev.push(say(t, FO, nx ? `“Where were we? ${ITEM[nx].n}, I think.”` : '“Where were we? That was the last one.”', 'red', { h: [1, null], l: ['ahead', nx || 'list'], r: { [k]: 'miss' } })); P.items.push({ k, n: I.n, t: P.hit + 0.6, st: 'skip' }); t += 2.2; }
      else if (o.how === 'mark') { P.ev.push(say(t, FO, `“Back to the list. We hold at ${I.n.toLowerCase()}.”`, 'green')); t += 1.8; one(k); }
      else { P.ev.push(say(t, FO, '“Once more from the top.”', 'green', { r: Object.fromEntries(LIST.map(q => [q, null])) })); t += 1.8; P.again = true; const keep = LIST.slice(0, i); P.items.length = 0; keep.forEach(q => one(q)); one(k); }
    });
    P.lost = lost; if (lost && lost !== 'flap') { P.mv0.flap = 1; } P.good = lost ? ITEM[lost].s : o.at < 0 ? 'Nobody disturbed the list. Every item was done' : 'The call changed nothing. Every item was done'; P.warnGood = !!lost;
    P.ev.push(say(t, FO, '“Before take-off checklist complete.”', lost ? 'red' : 'green', { h: [1, null], l: ['ahead', 'ahead'] })); t += 1.5; finishTaxi(P, t, lost !== 'flap', o.horn);
    if (lost && lost !== 'flap') { const e = P.ev[P.ev.length - 1]; e.w = 'Airborne, but'; e.c = 'amber'; } return P;
  }
  // Echte Fälle, stark gekürzt; Uhrzeiten und Worte aus den Untersuchungsberichten
  function casePlan(k) {
    const P = { kind: 'case', id: k, items: [], ev: [], mv0: { flap: 0, sb: 0, thr: 0 } }, it = (kk, n, t, st) => P.items.push({ k: kk, n, t, st });
    if (k === 'dtw') {
      P.ev.push(say(0, '20:34', 'Cleared to taxi to runway 3C. The crew had planned another runway', 'blue', { l: ['ahead', 'mcdu'], h: [1, 'mcdu'] }), say(5, '20:35', 'A new frequency is read back, but not tuned', 'amber', { h: [1, 'rmp'], l: ['ahead', 'rmp'] }),
        say(9.5, '20:35', 'First officer leaves the radio to get the new weather', 'amber', { h: [1, 'rmp'], l: ['ahead', 'rmp'] }), say(14, 'Not said', 'Normally the flaps go down about now', 'red', { h: [1, null], r: { flap: 'miss' }, l: ['ahead', 'mcdu'] }), say(18, '20:37', 'New runway: is the aircraft light enough? He checks the tables', 'amber', { h: [1, 'mcdu'], l: ['mcdu', 'mcdu'] }),
        say(23, 'Not said', 'Nobody calls for the taxi checklist. Its first item: flaps', 'red', { h: [1, null], l: ['ahead', 'ahead'] }), say(27.5, '20:42', 'Line up and wait. Behind schedule', 'blue')); it('flow', 'Habit', 14, 'skip'); it('list', 'Taxi checklist', 23, 'skip'); P.bad = 'Take-off at 20:44. 156 people died, one child survived'; return finishTaxi(P, 33, false, false);
    }
    if (k === 'dfw') {
      P.ev.push(say(0, '08:30 to 08:57', 'Long queue for take-off. A flight attendant visits the cockpit', 'amber', { l: [1, 0] }), say(5, 'Cockpit', 'Talk about other accidents, the election, drinks', 'amber', { l: [1, 0] }), say(10, '08:57', 'She leaves. The queue suddenly moves', 'blue', { l: ['ahead', 'ahead'] }), say(14, 'Flight engineer', '“Flaps?”', 'blue', { l: ['ahead', 'list'], r: { flap: 'hold' } }),
        say(16.2, FO, '“Fifteen, fifteen, green light.”', 'red', { l: ['ahead', 'ahead'], r: { flap: 'miss' } }), say(20, 'Recording', 'No sound of the flap lever moving is found on the tape', 'red', { l: ['ahead', 'ahead'] }), say(25, '08:59', 'Cleared for take-off', 'blue')); it('list', 'Answer: flaps', 16.2, 'said'); P.bad = 'The warning horn had a faulty switch. 14 of 108 died'; return finishTaxi(P, 30, false, false);
    }
    if (k === 'mad') {
      P.ev.push(say(0, '14:12', 'After start checklist. Next item: flaps', 'blue', { l: ['ahead', 'list'], r: { flap: 'hold' } }), say(3.6, CPT, '“Ask for taxi clearance.” The list stops here', 'amber', { h: [1, 'rmp'], l: ['ahead', 'rmp'], r: { flap: 'miss' } }), say(9, '14:15', 'Taxi checklist. The flaps are not checked here either', 'red', { h: [1, null], l: ['ahead', 'list'] }), say(15, 'Cockpit', 'Talk with a colleague on the third seat, and about a fault repaired before', 'amber', { l: [1, 0] }),
        say(20, '14:22', 'Last items, spoken fast: the flap values are said …', 'amber', { l: ['ahead', 'list'] }), say(23.5, 'Lever and lights', '… but the lever stands at 0, and nobody sees it', 'red', { l: ['ahead', 'ahead'] }), say(28, '14:23', 'Cleared for take-off', 'blue')); it('after', 'After start', 3.8, 'skip'); it('taxi', 'Taxi checklist', 10, 'skip'); it('last', 'Final items', 21.5, 'said'); P.bad = 'The warning stayed silent. 154 of 172 died'; return finishTaxi(P, 33, false, false);
    }
    // Charlotte 1974: Anflug im Bodennebel, Zeit etwa zweieinhalbmal schneller
    P.app = true; P.end = 40; P.ev.push(say(0, '07:32', 'Approach through patchy ground fog. The talk: politics, used cars', 'amber', { l: [1, 0] }), say(5, '07:32', 'Both look for the tower of an amusement park', 'amber', { l: ['side', 'side'] }), say(9, 'Terrain tone', 'Less than 1,000 ft above the ground. They hear it every day', 'red', { l: ['side', 'side'] }),
      say(17, 'Not said', 'The captain does not call out the altitudes', 'red', { l: ['ahead', 'ahead'] }), say(25, '07:33:24', 'Last fix: 450 ft lower than allowed here', 'red', { l: ['ahead', 'ahead'] }), say(30, CPT, '“All we got to do is find the airport.”', 'amber', { l: ['ahead', 'ahead'] }), say(38, '07:33:58', 'Model stops here, 3.3 miles before the runway. 72 of 82 died', 'red'));
    return P;
  }
  // Charlotte: Höhe über dem Platz (ft) und kleinste erlaubte Höhe zur Zeit t; Ross war mit 1800 ft MSL vorgeschrieben, geflogen 1350 (Platz 726 ft)
  const CLT = { fix: 25, floorFix: 1074, mda: 394 };
  function cltH(t) { return t < 9 ? lerp(1450, 1000, t / 9) : t < 25 ? lerp(1000, 624, (t - 9) / 16) : Math.max(12, lerp(624, 12, (t - 25) / 13)); }
  const cltFloor = t => t < CLT.fix ? CLT.floorFix : CLT.mda;
  const cltX = t => -5310 - 83 * 2.5 * (38 - Math.min(t, 38));             // Ort vor der Schwelle (m)
  // Zwei Arten der Liste und die Notliste, im Stand
  function listPlan(sty) {
    const P = { kind: 'list', sty, items: [], ev: [], park: true, mv0: { flap: 0, sb: 0, thr: 0 } }; let t = 0; const it = (k, tt, st) => P.items.push({ k, n: ITEM[k] ? ITEM[k].n : k, t: tt, st });
    if (sty === 'flow') {
      P.ev.push(say(0, FO, 'First the flow: all items from memory, one sweep', 'blue')); t = 2; LIST.forEach(k => { P.ev.push({ t, h: [1, k], l: ['ahead', k] }, { t: t + 0.9, r: { [k]: 'set' }, mv: k === 'flap' ? { flap: 1 } : {} }); t += 1.35; });
      P.ev.push(say(t, FO, 'Then the list. Every item is looked at a second time', 'green', { h: [1, null], l: ['ahead', 'list'] })); t += 2.6; P.mid = t;
      LIST.forEach(k => { P.ev.push(say(t, FO, `“${ITEM[k].n}?”`, 'blue', { l: [k, 'list'] }), say(t + 1.3, CPT, `Looks. “${ITEM[k].a}.”`, 'green', { l: [k, k], r: { [k]: 'ok' } })); it(k, t + 1.4, 'ok'); t += 2.7; }); P.ev.push(say(t, 'Two nets', 'What the flow forgets, the list can still find', 'green', { l: ['ahead', 'ahead'] }));
    } else if (sty === 'do') {
      P.ev.push(say(0, FO, 'Read one line, do it, read the next', 'blue', { l: ['ahead', 'list'] })); t = 2.4;
      LIST.forEach(k => { P.ev.push(say(t, FO, `Reads: “${ITEM[k].n}, ${ITEM[k].a.toLowerCase()}”`, 'blue', { h: [1, null], l: ['ahead', 'list'] }), { t: t + 1.1, h: [1, k], l: ['ahead', k] }, { t: t + 2, r: { [k]: 'set' }, mv: k === 'flap' ? { flap: 1 } : {} }); it(k, t + 2, 'set'); t += 2.9; }); P.ev.push(say(t, 'One net', 'Good for rare tasks. But a line that is skipped stays skipped', 'amber', { h: [1, null], l: ['ahead', 'ahead'] }));
    } else {
      P.ev.push(say(0, 'Fire warning', 'ENGINE 1 FIRE', 'red', { l: ['ewd', 'ewd'] }), say(2.6, CPT, 'Flies the aircraft first. “My controls. Memory items.”', 'blue', { l: ['ahead', 'ewd'] }), say(6, FO, '“Thrust lever 1, confirm?”', 'amber', { h: [1, 'thr'], l: ['thr', 'thr'], r: { thr: 'hold' } }), say(8.6, CPT, 'Looks. “Confirmed.” Only now does it move', 'green', { r: { thr: 'ok' } }),
        say(11.6, FO, '“Engine master 1, confirm?”', 'amber', { h: [1, 'mast'], l: ['mast', 'mast'], r: { mast: 'hold' } }), say(14.2, CPT, 'Looks. “Confirmed.” Off', 'green', { r: { mast: 'ok' } }), say(17.2, FO, 'Now the written list: read, do, next line', 'blue', { h: [1, null], l: ['ahead', 'list'] }), say(21, FO, 'Reads the first lines again, to verify what was done by heart', 'blue', { l: ['ahead', 'mast'] }), say(25, 'Later', 'Normal checklists come after the abnormal ones', 'green', { l: ['ahead', 'ahead'] })); P.abn = true;
      [['Thrust lever 1', 9], ['Engine master 1', 14.6], ['Read and do', 17.6], ['Verify', 21.5]].forEach(([n, q]) => P.items.push({ k: n, n, t: q, st: 'ok' })); t = 26;
    }
    P.end = t + 3.5; return P;
  }
  function planOf(o) { const P = o.kind === 'int' ? intPlan(o) : o.kind === 'case' ? casePlan(o.id) : listPlan(o.sty); P.ev.sort((a, b) => a.t - b.t); return P; }
  // Zustand zur Zeit t: letzte Worte, Hände, Blicke, Hebel, Ringe
  function stateAt(P, t) { const q = { w: '', s: '', c: '', h: [null, null], l: ['ahead', 'ahead'], mv: Object.assign({}, P.mv0), r: {}, tw: 0 }; for (const e of P.ev) { if (e.t > t + 1e-9) break; if (e.s) { q.w = e.w; q.s = e.s; q.c = e.c; q.tw = e.t; } if (e.h) q.h[e.h[0]] = e.h[1]; if (e.l) q.l = e.l; if (e.mv) Object.assign(q.mv, e.mv); if (e.r) Object.assign(q.r, e.r); } return q; }
  // Lauf auf der Piste: Weg (m ab Schwelle), Höhe (m), Nase (Grad), Tempo (kt)
  function takeoff(P, t) {
    if (!P.run || t < P.run) return null; const a = t - P.run, v0 = 56.6, ac = 2.4, x = 420 + v0 * a + ac * a * a / 2, v = v0 + ac * a, q = t - P.rot; let y = 0, pit = 0;
    if (q > 0) { pit = (P.flapSet ? 14 : 12) * smooth(q, 0.2, 3.4); if (P.flapSet) y = q < 1.8 ? 0 : 1.2 * (q - 1.8) * (q - 1.8) + 1.5 * (q - 1.8); else y = 7 * smooth(q, 2.2, 4.4) - 2.5 * smooth(q, 4.8, 8.5); } return { x, y, pitch: pit, kt: v / 0.5144 };
  }

  /* ---------- Flugprofil: sterile Zeit und kritische Phasen ---------- */
  const PROF = { normal: [[0, 0], [0.1, 0], [0.14, 0], [0.3, 10000 / 35000 * 35000], [0.42, 35000], [0.62, 35000], [0.75, 10000], [0.88, 2000], [0.93, 0], [0.955, 0], [1, 0]], low: [[0, 0], [0.1, 0], [0.14, 0], [0.27, 8000], [0.42, 8000], [0.62, 8000], [0.72, 8000], [0.88, 2000], [0.93, 0], [0.955, 0], [1, 0]] };
  PROF.normal[3] = [0.24, 10000];
  function prof(u, low) {
    const L = low ? PROF.low : PROF.normal; u = clamp(u, 0, 1); let i = 0; while (i < L.length - 2 && u > L[i + 1][0]) i++; const h = lerp(L[i][1], L[i + 1][1], clamp((u - L[i][0]) / (L[i + 1][0] - L[i][0]), 0, 1));
    const cr = low ? [0.27, 0.72] : [0.42, 0.62], ph = u < 0.02 || u > 0.98 ? 'Parked' : u < 0.1 ? 'Taxi out' : u < 0.14 ? 'Take-off run' : u < 0.17 ? 'Take-off flight path' : u < cr[0] ? 'Climb' : u <= cr[1] ? 'Cruise' : u < 0.85 ? 'Descent' : u < 0.93 ? 'Final approach' : u < 0.955 ? 'Landing roll' : 'Taxi in';
    const sterile = ph !== 'Parked' && ph !== 'Cruise' && h <= 10000 - 1e-6 + (u < 0.15 || u > 0.9 ? 1 : 0), critical = ['Take-off run', 'Take-off flight path', 'Final approach', 'Landing roll'].includes(ph); return { u, h, ph, sterile, critical };
  }

  /* ---------- Versuch: läutet die Kabine jetzt an? ---------- */
  // u: Ort im Profil, go: sofort melden; why: Begründung
  const CALLS = [
    { u: 0.05, s: '“Row 12 wants to know if they will catch their connection.”', go: 0, why: 'Not a matter of safety. It waits until after the climb.' },
    { u: 0.085, s: '“There is snow on the wing.”', go: 1, why: 'Safety, and only the cabin can see it. Call at once, sterile or not.' },
    { u: 0.2, s: '“The coffee machine in the galley does not work.”', go: 0, why: 'Below 10,000 ft in the climb. A coffee machine can wait.' },
    { u: 0.225, s: '“Smoke is coming out of a locker at the back.”', go: 1, why: 'Smoke is always for the cockpit, and every second counts.' },
    { u: 0.5, s: '“Would you like your lunch now?”', go: 1, why: 'Cruise is not sterile. This is the right moment for normal service.' },
    { u: 0.78, s: '“A passenger has collapsed and is not breathing.”', go: 1, why: 'The safety of a person on board. The crew may land somewhere closer.' },
    { u: 0.82, s: '“Which gate do we park at? Row 3 is asking.”', go: 0, why: 'Sterile again since 10,000 ft. The answer is easy after landing.' },
    { u: 0.875, s: '“Loud bang on the left, and I see flames at the engine.”', go: 1, why: 'The pilots cannot see their engines. Say where: left or right.' },
  ];

  /* ---------- Versuch: die Liste mit Störungen ---------- */
  const TALK = [
    { w: 'Tower', s: '“Taxi via Bravo, hold short of runway 28.”', q: 'Where do you hold?', a: ['Short of 28', 'Short of 10', 'On Bravo'], c: 0 }, { w: 'Cabin', s: '“Cabin ready. 187 passengers and one infant.”', q: 'How many passengers?', a: ['178', '187', '181'], c: 1 },
    { w: 'Ground', s: '“Give way to the 777 from the right.”', q: 'Who goes first?', a: ['We do', 'Nobody', 'The 777'], c: 2 }, { w: 'Company', s: '“Your slot is now 14:35, not 14:25.”', q: 'What is the new slot?', a: ['14:35', '14:25', '14:53'], c: 0 },
    { w: 'Tower', s: '“Wind is now 240 degrees, 12 knots.”', q: 'Which wind?', a: ['210 at 14', '240 at 12', '120 at 24'], c: 1 }, { w: 'Cabin', s: '“Seat 14C is empty, the bag is off again.”', q: 'Which seat?', a: ['14C', '40C', '14G'], c: 0 },
  ];
  function runPlan(seed) { const r = rng(seed); return { list: shuffle(ALL8, r), cut: [2 + Math.floor(r() * 2), 5 + Math.floor(r() * 2)], talk: shuffle(TALK.map((_, i) => i), r).slice(0, 4) }; }
  // taps: angetippte Punkte der Reihe nach; back: Stellen in taps, an denen es nach einer Störung weiterging
  function runScore(list, taps, back) { const miss = list.filter(k => !taps.includes(k)), twice = taps.length - new Set(taps).size; let lost = 0; for (const b of back) { const want = list.find(k => !taps.slice(0, b).includes(k)); if (taps[b] !== undefined && taps[b] !== want) lost++; } return { miss, twice, lost, ok: !miss.length }; }

  /* ---------- Versuch: hinsehen oder nur antworten ---------- */
  function lookPlan(seed) { const r = rng(seed), L = shuffle(ALL8, r).concat(shuffle(ALL8, r).slice(0, 2)); if (L[8] === L[7]) [L[8], L[9]] = [L[9], L[8]]; const a = 4 + Math.floor(r() * 3), b = Math.min(9, a + 2 + Math.floor(r() * 2)); return L.map((k, i) => ({ k, bad: i === a || i === b, is: i === a || i === b ? ITEM[k].x : ITEM[k].a })); }

  /* ---------- Daten ---------- */
  // Dismukes und Berman 2010: 60 Flüge, 899 Abweichungen, davon 194 bei Checklisten; dritte Zahl: bemerkt (null = nicht einzeln angegeben)
  const DEV = [['Check done as read and do', 48, 1], ['Answered without looking', 43, null], ['Item left out or incomplete', 42, null], ['List started at a bad time', 31, null], ['List done from memory', 17, null], ['List never started', 13, 10]];
  const DEVN = { flights: 60, all: 899, list: 194, caught: 28 };
  // Dodhia und Dismukes: Anteil, der nach einer Störung an die alte Aufgabe dachte
  const RESU = [['No help', 0.48, 0], ['Reminder before', 0.65, 1], ['Pause before', 0.65, 1], ['Pause after', 0.88, 2], ['“It is over” message', 0.90, 2]];
  // Sumwalt 1993: 63 Meldungen an ASRS über Störungen in der sterilen Zeit (%)
  const ASRS = [['Wrong altitude', 48], ['Off course', 14], ['Runway entered', 14], ['No effect', 14], ['No clearance', 8], ['Near collision', 2]];
  return { D, clamp, smooth, lerp, rng, shuffle, EYE, ITEM, LIST, ALL8, route, LTAX, ZT, X0, taxiS, planOf, stateAt, takeoff, cltH, cltFloor, cltX, CLT, PROF, prof, CALLS, TALK, runPlan, runScore, lookPlan, DEV, DEVN, RESU, ASRS };
})();
if (typeof module !== 'undefined') module.exports = R;
