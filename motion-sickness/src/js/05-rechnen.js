// Rechenkern der Reisekrankheit, ohne Bild und mit node prüfbar: Anteil der Menschen, die erbrechen (Modell von McCauley 1976),
// die drei Signale im Kopf, Bewegung des Flugzeugs je Platz, Gewöhnung, Flugstunde zum Führen und Prüfungsfragen.
const MS = (() => {
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, smooth = (v, a, b) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, TAU = Math.PI * 2, G = 9.81;

  /* ---------- Anteil, der erbricht: senkrechte Schwingung, ungewohnte Erwachsene (McCauley, Royal, Wylie, O'Hanlon, Mackie 1976) ---------- */
  const phi = z => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989422804 * Math.exp(-z * z / 2), p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return z > 0 ? 1 - p : p; };
  const RHO = -0.75, FLO = 0.08, FHI = 0.7;                                      // darunter und darüber gab es keine Versuche
  // f in Hz, a in g (Effektivwert), t in Minuten; Ergebnis in Prozent
  function msi(f, a, t) {
    if (a <= 1e-5 || t <= 0.01) return 0; const l = Math.log10(f), za = (Math.log10(a) - (0.87 + 4.36 * l + 2.73 * l * l)) / 0.47, zt = (Math.log10(t) - 1.46) / 0.76; return 100 * phi(za) * phi((zt - RHO * za) / Math.sqrt(1 - RHO * RHO));
  }
  const FWORST = Math.pow(10, -4.36 / (2 * 2.73));                              // rund 0,16 Hz

  /* ---------- Drei Signale: Auge, Innenohr und Körper, Erwartung ---------- */
  // eye, ear: Anteil der Bewegung, den der Sinn meldet; g, lag: Stärke und Verzug (rad) der Erwartung im Hirn; ad: nach der Gewöhnung
  const SIT = {
    read: { n: 'Reading', s: 'Eyes on a page', eye: 0, ear: 1, g: 0, lag: 0, ad: 0.86 },
    closed: { n: 'Eyes closed', s: 'No picture at all', eye: 0, ear: 1, g: 0.45, lag: 0.6, ad: 0.9, shut: true },
    window: { n: 'Looking outside', s: 'The horizon moves too', eye: 1, ear: 1, g: 0.9, lag: 0.5, ad: 0.97 },
    pilot: { n: 'Flying yourself', s: 'You know what comes', eye: 1, ear: 1, g: 0.97, lag: 0.08, ad: 0.99, hands: true },
    sim: { n: 'Simulator', s: 'Only the picture moves', eye: 1, ear: 0, g: 0.95, lag: 0, ad: 0.12, still: true },
    nod: { n: 'Head down in a turn', s: 'Several canals at once', eye: 0, ear: 1, g: 0.35, lag: 0, ad: 0.85, turn: true },
  };
  // Kopf nicken in der Kurve: alle 8 s nach vorn und zurück; das Innenohr taumelt nach, erwartet ist nur das kurze Nicken
  const nodAt = ph => { const t = ((ph / TAU * 5) % 8 + 8) % 8, up = smooth(t, 1, 1.8) - smooth(t, 5, 5.8); return { p: up, v: (t > 1 && t < 1.8 ? 1 : 0) - (t > 5 && t < 5.8 ? 1 : 0), t }; };
  const tumble = ph => { const { t } = nodAt(ph), k = (t0, s) => { const d = ((t - t0) % 8 + 8) % 8; return s * smooth(d, 0, 0.5) * Math.exp(-d / 1.5) * Math.cos(d * 3.2); }; return 1.35 * (k(1, 1) + k(5, -1)); };
  const waveOf = (sit, ph) => sit === 'nod' ? tumble(ph) : wave(ph);
  const wave = (ph, k) => Math.sin(ph) * 0.8 + 0.28 * Math.sin(ph * 1.62 + 1.1) * (k === undefined ? 1 : k);
  // Signale zur Phase ph (rad); ad 0 … 1: Gewöhnung
  function signals(sit, ph, ad) {
    const q = SIT[sit], gA = lerp(q.g, q.ad, ad || 0), lag = q.lag * (1 - (ad || 0)); const w = waveOf(sit, ph); if (sit === 'nod') return { eye: 0, ear: w, exp: lerp(0.7 * nodAt(ph).v, w * q.ad, ad || 0) };
    return { eye: q.eye * w, ear: q.ear * w, exp: gA * wave(ph - lag) };
  }
  // Widerspruch: Effektivwert von (gemeldet − erwartet), 1 = so gross wie die Bewegung selbst
  const CF = {};
  function conflict(sit, ad) {
    const k = sit + (ad || 0).toFixed(2); if (CF[k] !== undefined) return CF[k]; let s = 0, m = 0; for (let i = 0; i < 4000; i++) { const ph = i * 0.0713, q = signals(sit, ph, ad), w = waveOf(sit, ph); s += (q.ear - q.exp) ** 2; m += w * w; } return CF[k] = clamp(Math.sqrt(s / m), 0.06, 1);
  }

  /* ---------- Stufen der Reisekrankheit für einen durchschnittlichen Menschen ---------- */
  const STAGE = [
    { n: 'Well', s: 'No symptoms', to: 6, c: '#16a34a' },
    { n: 'Warning signs', s: 'Yawning, warmth, stomach awareness', to: 15, c: '#c9a30e' },
    { n: 'Pale, cold sweat', s: 'Quiet, less attentive', to: 30, c: '#f2a516' },
    { n: 'Nausea', s: 'Can hardly do any task', to: 50, c: '#e8590c' },
    { n: 'Vomiting', s: 'Unable to fly', to: 101, c: '#e0364b' },
  ];
  const stage = p => STAGE.findIndex(q => p < q.to);

  /* ---------- Bewegung im A321neo: Heben am Schwerpunkt, Nicken wächst mit dem Abstand ---------- */
  const XCG = 20.6, LEVER = 0.0052;                                              // g je Meter Hebel bei 0,1 g am Schwerpunkt, mal 10
  const seatAcc = (a, X) => a * Math.hypot(1, LEVER * 10 * (X - XCG));
  const amp = (f, a) => a * G * Math.SQRT2 / (TAU * f) ** 2;                      // Ausschlag in Metern
  const seatMsi = (f, a, t, X, k) => msi(f, seatAcc(a, X) * k, t);

  /* ---------- Gewöhnung: Studie II, Versuch 2 (zwei Stunden täglich, 0,25 Hz, 0,33 g) ---------- */
  const HAB = [{ d: 'Day 1', n: 14, k: 11 }, { d: 'Day 5', n: 9, k: 1 }, { d: 'One week later', n: 9, k: 4 }].map(q => Object.assign(q, { p: Math.round(q.k / q.n * 100) }));

  /* ---------- Weitere Zahlen ---------- */
  const NUM = {
    ear: { ld: [0, 10], no: [20, 20], vom: [15, 20] },                            // Sturm auf dem Nordatlantik: ohne Gleichgewichtsorgan, gesund
    nfo: { n: 92, hops: 13.1, once: 70.7, vom: 35.9, first: 28, second: 17 },     // Schüler der US-Marine
    simu: { instr: 60, stud: 12, old: 47, young: 18 }, rehab: [17, 22],
  };

  /* ---------- Flugstunde: der Schüler wird unwohl, die Fluglehrerin entscheidet ---------- */
  // f: Bewegung je Abschnitt (g, Hz), sit: was der Schüler gerade tut
  const LEG = [
    { n: 'Climb in calm air', a: 0.02, sit: 'pilot', d: 8 }, { n: 'Thermals below the clouds', a: 0.09, sit: 'pilot', d: 8 }, { n: 'Reading the chart', a: 0.09, sit: 'read', d: 8 },
    { n: 'Steep turns', a: 0.14, sit: 'window', d: 8 }, { n: 'Instruments only, view limiting device', a: 0.12, sit: 'read', d: 8 }, { n: 'Way back, still bumpy', a: 0.10, sit: 'window', d: 10 },
  ];
  const DO = {
    go: { n: 'Carry on', s: 'Follow the plan', g: 0 },
    look: { n: 'Eyes outside', s: 'Head still, look at the horizon', sit: 'window', a: 1, cool: 1 },
    give: { n: 'Let the student fly', s: 'Gentle, in trim', sit: 'pilot', a: 0.8, cool: 1 },
    air: { n: 'Fresh air, talk', s: 'Vents open, cooler', a: 1, cool: 3.2 },
    calm: { n: 'Climb to smooth air', s: 'Above the thermals', a: 0.25, cool: 1.2 },
    land: { n: 'End the lesson early', s: 'Short way to the runway', end: true },
  };
  const KEYS = Object.keys(DO), USE = { go: 1, look: 1, give: 0.55, air: 0.8, calm: 0.7, land: 0 };   // Lernwert des Abschnitts
  // Verlauf: L 0 … 100. Steigt mit Bewegung mal Widerspruch, sinkt mit der Ruhe. Lehrwerte.
  function lesson(list) {
    const pts = [[0, 0]], out = []; let L = 0, t = 0, learn = 0, done = false, peak = 0;
    for (let i = 0; i < list.length && i < LEG.length && !done; i++) {
      const g = LEG[i], q = DO[list[i]], a = q.end ? g.a * 0.7 : g.a * (q.a || 1), sit = q.end ? 'window' : q.sit || g.sit, cool = q.cool || 0.6, k = conflict(sit, 0), d = q.end ? 6 : g.d, L0 = L; let sick = false;
      for (let s = 0; s < d * 10; s++) { L = clamp(L + (a * k * 62 - cool * (L > 0 ? 0.5 + L / 90 : 0)) / 10, 0, 100); t += 0.1; if (s % 5 === 4) pts.push([t, L]); if (L > 78) { sick = true; break; } }
      peak = Math.max(peak, L); learn += (sick ? 0.2 : 1) * (q.end ? 0 : USE[list[i]] * (L > 50 ? 0.3 : L > 30 ? 0.7 : 1)); out.push({ leg: i, k: list[i], t0: t - d, t1: t, a, sit, L0, L1: L, sick }); if (sick || q.end) done = true;
    }
    return { pts, out, L, t, learn, peak, done: done || list.length >= LEG.length, sick: out.some(q => q.sick), early: out.some(q => DO[q.k].end) };
  }
  const levAt = (r, t) => { const p = r.pts; if (t <= 0) return 0; for (let i = 1; i < p.length; i++) if (p[i][0] >= t) return lerp(p[i - 1][1], p[i][1], (t - p[i - 1][0]) / (p[i][0] - p[i - 1][0])); return p[p.length - 1][1]; };
  const levStage = L => L < 12 ? 0 : L < 30 ? 1 : L < 50 ? 2 : L < 78 ? 3 : 4;
  function judge(r) {
    const l = [], n = r.out.length; l.push(r.sick ? ['bad', 'Your student vomited. Everything learned after the first signs is lost.'] : r.peak > 50 ? ['mid', 'Nausea, but nobody vomited. The first signs came earlier.'] : ['ok', 'Your student never got further than the early signs.']);
    if (r.early && r.peak < 30) l.push(['mid', 'You ended the lesson although the student was still fairly well.']); if (r.early && r.peak >= 30) l.push(['ok', 'You ended the lesson in time. That is good airmanship.']);
    if (r.out.filter(q => q.k === 'go').length === n && n > 2) l.push(['bad', 'You followed the plan and never reacted.']); const u = Math.round(r.learn / 6 * 100); l.push([u >= 65 ? 'ok' : u >= 35 ? 'mid' : 'bad', 'Useful training: ' + u + ' % of the plan.']);
    return { good: !r.sick && r.peak <= 50 && u >= 50, use: u, list: l };
  }

  /* ---------- Prüfungsfragen: die erste Antwort ist richtig, gemischt wird beim Stellen ---------- */
  const Q = (type, q, a, why) => ({ type, q, a, why });
  const QBANK = [
    Q('why', 'What is the generally accepted cause of motion sickness?', ['A mismatch between signals from the eyes, the vestibular system and what the brain expects', 'A lack of oxygen in the blood', 'Pressure in the middle ear', 'Too little food before the flight'], 'The theory is called sensory conflict or neural mismatch.'),
    Q('why', 'A passenger reads a book in bumpy air. Which signals disagree?', ['The eyes report rest, the inner ear reports motion', 'The eyes report motion, the inner ear reports rest', 'Both report rest', 'Both report the same motion'], 'The page moves with the cabin, so the picture on the retina stands still.'),
    Q('why', 'A pilot feels sick in a simulator without motion. Which signals disagree?', ['The eyes report motion, the inner ear reports rest', 'The eyes report rest, the inner ear reports motion', 'The ears report noise, the skin reports cold', 'None, it is imagination'], 'The conflict is the reverse of the reading passenger.'),
    Q('why', 'Which organ must work for motion sickness to occur?', ['The vestibular organ of the inner ear', 'The eardrum', 'The cochlea', 'The sinuses'], 'Ten people without a working vestibular organ stayed well in a storm in which all 20 healthy people fell ill.'),
    Q('why', 'Why does the pilot flying rarely feel sick while the passengers do?', ['The brain expects the motion that the hands command', 'The pilot sits in thicker air', 'The pilot is not moved at all', 'Pilots have no vestibular organ'], 'The expected and the felt motion agree.'),
    Q('why', 'Which statement about motion sickness is correct?', ['It is a normal reaction of a healthy person', 'It is a mental illness', 'It proves that a person cannot become a pilot', 'It only occurs in children'], 'Almost everybody can become sick if the motion is strong and long enough.'),
    Q('how', 'Which vertical motion makes people sick most easily?', ['Slow oscillation of about 0.2 Hz', 'Fast vibration of about 5 Hz', 'Vibration of about 20 Hz', 'A single bump'], 'One full swing takes about five seconds.'),
    Q('how', 'Where in an airliner is the motion smallest?', ['Near the wing', 'In the last row', 'In the first row', 'In the aft galley'], 'The aircraft pitches around its centre of gravity, which lies near the wing.'),
    Q('how', 'Two passengers feel the same motion for 20 and for 90 minutes. What is true?', ['The longer exposure makes sickness more likely', 'Time does not matter', 'The first minutes are always the worst', 'After 30 minutes nobody becomes sick'], 'Strength and time add up.'),
    Q('how', 'Which age group is most sensitive?', ['Children of about 7 to 12 years', 'Babies below one year', 'Adults of about 50 years', 'Adults of about 30 years'], 'Children below two years are hardly affected. After the peak the sensitivity falls.'),
    Q('how', 'What makes motion sickness worse?', ['Anxiety, alcohol, heat and strong smells', 'Cool fresh air', 'A view of the horizon', 'Holding the head still'], 'They do not cause it alone, but they lower the threshold.'),
    Q('how', 'The aircraft turns steadily and the pilot bends the head down to pick up a pen. What may happen?', ['A strong tumbling sensation with nausea', 'Nothing, the turn is steady', 'Sudden hypoxia', 'A blocked ear'], 'The Coriolis effect stimulates several semicircular canals at once.'),
    Q('do', 'Which symptoms come first?', ['Yawning, warmth and an uneasy stomach', 'Vomiting', 'Blue lips', 'Pain in the joints'], 'Pallor, cold sweat and nausea follow. Blue lips point to hypoxia.'),
    Q('do', 'A student feels sick. What does the instructor do first?', ['Fresh air, eyes on the horizon, head still, gentle flying', 'Continue with steep turns to train the student', 'Let the student read the checklist aloud', 'Ask the student to close the vents'], 'Acting on the first signs often prevents vomiting.'),
    Q('do', 'Where should a passenger who feels sick look?', ['Outside at the horizon', 'At a book', 'At the seat in front', 'At the phone'], 'Then eyes and inner ear report the same motion.'),
    Q('do', 'May a pilot take a sedating remedy against motion sickness and then fly?', ['No, it can cause drowsiness and impair performance', 'Yes, half a tablet is always fine', 'Yes, if a co-pilot is on board', 'Yes, but only by day'], 'MED.A.020 forbids flying after medication that is likely to interfere with safety.'),
    Q('do', 'When does a passenger take a tablet against motion sickness?', ['Before the journey starts', 'After vomiting', 'At the top of descent', 'Only after landing'], 'Most tablets need one to four hours to work, and they prevent better than they cure.'),
    Q('do', 'An aeroplane is flown out of trim with the ball to one side. Why does this matter for airsickness?', ['The sideways force and the swinging tail add motion that nobody expects', 'It lowers the cabin pressure', 'It has no effect on people', 'It cools the cabin'], 'Smooth and coordinated flying is the best service for passengers.'),
    Q('ad', 'What is the most effective long-term protection?', ['Repeated exposure, so that the body adapts', 'Coffee before each flight', 'Acupressure wristbands', 'Sitting at the back'], 'Habituation works better than any drug. Studies found no benefit of wristbands over a placebo.'),
    Q('ad', 'A pilot returns after a long break. What is likely?', ['Part of the adaptation is lost', 'The adaptation lasts for life', 'The pilot will never adapt again', 'The inner ear has shrunk'], 'In one study 1 of 9 people still vomited on day 5, and 4 of 9 after a week without motion.'),
    Q('ad', 'Who reports simulator sickness more often?', ['Experienced pilots', 'Beginners without flight hours', 'Both exactly equally', 'Only passengers'], 'Their brain knows exactly how the real aircraft should feel.'),
    Q('ad', 'What should a pilot consider after simulator sickness?', ['Symptoms can last for hours, so wait before flying or driving', 'It ends at once when the door opens', 'It helps to fly immediately', 'It only affects the eyes'], 'Most people recover within an hour, some need much longer.'),
    Q('ad', 'What does vomiting on the first training flights say about a student?', ['Little, most students adapt', 'The student is unfit to fly', 'The student is not motivated', 'The inner ear is damaged'], 'In a study of 92 students about 7 of 10 felt airsick at least once.'),
    Q('ad', 'What can a training programme for airsick military pilots achieve?', ['About 8 of 10 return to flying', 'Nobody returns to flying', 'Everyone is cured in one day', 'It only works with drugs'], 'The Canadian programme helped 17 of 22 student pilots.'),
  ];
  function question(rnd, type, not) { const L = QBANK.filter(q => (!type || q.type === type) && q.q !== not), q = L[Math.floor(rnd() * L.length)], o = [0, 1, 2, 3]; for (let i = 3; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return { type: q.type, q: q.q, a: o.map(i => q.a[i]), c: o.indexOf(0), why: q.why }; }

  return { clamp, lerp, smooth, TAU, G, phi, msi, FWORST, FLO, FHI, SIT, wave, waveOf, nodAt, signals, conflict, STAGE, stage, XCG, seatAcc, seatMsi, amp, HAB, NUM, LEG, DO, KEYS, lesson, levAt, levStage, judge, QBANK, question };
})();
if (typeof module !== 'undefined') module.exports = MS;
