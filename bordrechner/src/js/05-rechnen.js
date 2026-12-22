// Rechenkern ohne Browser (auch für node): Gatter, Schaltungen, Wandler, Zahlen, Programmablauf, ARINC-429-Wort, Abstimmung.
const R = (function () {
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u;
  const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };

  /* ---------- Gatter ---------- */
  // br: dieselbe Funktion aus Schaltern, parallele Zweige aus Schaltern in Reihe. '!A' öffnet, wenn A drückt.
  const GATES = {
    AND: { n: 2, f: (a, b) => a & b, br: [['A', 'B']], say: 'Output 1 only if both inputs are 1' },
    OR: { n: 2, f: (a, b) => a | b, br: [['A'], ['B']], say: 'Output 1 if at least one input is 1' },
    NOT: { n: 1, f: a => 1 - a, br: [['!A']], say: 'Output is the opposite of the input' },
    NAND: { n: 2, f: (a, b) => 1 - (a & b), br: [['!A'], ['!B']], say: 'AND with inverted output' },
    NOR: { n: 2, f: (a, b) => 1 - (a | b), br: [['!A', '!B']], say: 'OR with inverted output' },
    XOR: { n: 2, f: (a, b) => a ^ b, br: [['A', '!B'], ['!A', 'B']], say: 'Output 1 if the inputs differ' },
  };
  const closed = (s, a, b) => { const v = s.slice(-1) === 'A' ? a : b; return s[0] === '!' ? !v : !!v; };
  const branch = (g, a, b) => GATES[g].br.map(z => z.every(s => closed(s, a, b)));
  const rows = g => GATES[g].n === 1 ? [[0], [1]].map(r => [r[0], GATES[g].f(r[0])]) : [[0, 0], [0, 1], [1, 0], [1, 1]].map(r => [r[0], r[1], GATES[g].f(r[0], r[1])]);
  // Bodenspoiler, vereinfacht: beide Hauptfahrwerke am Boden UND ((bereit UND Leerlauf) ODER Schubumkehr)
  function spoiler(i) { const g = i.gl & i.gr, a = i.arm & i.idle, o = a | i.rev; return { g, a, o, out: g & o }; }
  // Speicher aus zwei NOR-Gattern (SR-Kippglied)
  function latch(s, r, q) { let qn = 1 - q; for (let i = 0; i < 4; i++) { q = 1 - (r | qn); qn = 1 - (s | q); } return { q, qn }; }

  /* ---------- Analog und digital ---------- */
  const WIN = 8;                                                             // gezeigte Sekunden
  const sig = (k, t) => k === 'wave' ? 5 + 3.6 * Math.sin(2 * Math.PI * t) : 5 + 2.5 * Math.sin(2 * Math.PI * 0.11 * t) + 1.15 * Math.sin(2 * Math.PI * 0.31 * t + 1);
  function adc(v, bits) { const n = Math.pow(2, bits), step = 10 / n, code = clamp(Math.round(v / step), 0, n - 1); return { code, step, n, v: code * step }; }
  const alias = (f, fs) => Math.abs(f - Math.round(f / fs) * fs);
  const bin = (n, w) => n.toString(2).padStart(w, '0'), hex = n => n.toString(16).toUpperCase().padStart(2, '0');
  const bcd = n => String(n).split('').map(d => bin(+d, 4)).join(' ');
  const days = (bits, hz) => Math.pow(2, bits) / hz / 86400;

  /* ---------- Programm im Rechner: Warnung bei zu kleiner Geschwindigkeit ---------- */
  const VMIN = 130, STEP = 4, F1 = 1.4, D1 = 2.2;
  const PROG = [
    { n: 'READ  airspeed', from: 'in', to: 'reg', say: 'Input to register' },
    { n: 'STORE in RAM', from: 'reg', to: 'ram', say: 'Register to RAM' },
    { n: 'COMPARE with 130', from: 'reg', to: 'alu', say: 'ALU: airspeed minus 130' },
    { n: 'SET   warning', from: 'alu', to: 'out', say: 'Result to the output' },
    { n: 'JUMP  to line 1', from: 'cu', to: 'cu', say: 'Start again' },
  ];
  const LOOP = PROG.length * STEP;
  // t in der Schleife, inp = beim Lesen gültige Eingabe, prev = Stand am Ende der letzten Schleife (null: gerade eingeschaltet)
  function cpu(t, inp, prev) {
    t = clamp(t, 0, LOOP - 1e-6); const pc = Math.floor(t / STEP), x = t - pc * STEP, done = k => t >= (k + 1) * STEP - 0.25, p = prev || { reg: null, ram: null, diff: null, out: 0 };
    const phase = x < F1 ? 'fetch' : x < D1 ? 'decode' : 'execute', u = phase === 'fetch' ? x / F1 : phase === 'decode' ? (x - F1) / (D1 - F1) : clamp((x - D1) / (STEP - D1 - 0.25), 0, 1);
    return { pc, phase, u, reg: done(0) ? inp : p.reg, ram: done(1) ? inp : p.ram, diff: done(2) ? inp - VMIN : p.diff, out: done(3) ? (inp < VMIN ? 1 : 0) : p.out };
  }

  /* ---------- ARINC 429 ---------- */
  // Bits 1 bis 32 stehen in w[1] … w[32]. Label: Bit 1 ist die höchste Stelle. BNR: Bit 28 = halber Bereich, Bit 29 = Vorzeichen.
  const PAR = { ias: { label: '206', name: 'Computed airspeed', unit: 'kt', half: 512, lsb: 15, min: 30, max: 450 }, alt: { label: '203', name: 'Pressure altitude', unit: 'ft', half: 65536, lsb: 12, min: 0, max: 45000 } };
  const SSM = { ok: [1, 1, 'Normal operation'], ncd: [0, 1, 'No computed data'], test: [1, 0, 'Functional test'], fail: [0, 0, 'Failure warning'] };   // Bits 31, 30
  function encode(par, val, ssm) {
    const p = PAR[par], w = new Array(33).fill(0), lab = parseInt(p.label, 8); for (let i = 0; i < 8; i++) w[1 + i] = lab >> (7 - i) & 1;
    let n = Math.round(Math.max(0, val) / (p.half / Math.pow(2, 28 - p.lsb))); for (let b = p.lsb; b <= 28; b++) { w[b] = n & 1; n >>= 1; }
    w[30] = SSM[ssm || 'ok'][1]; w[31] = SSM[ssm || 'ok'][0]; let s = 0; for (let i = 1; i < 32; i++) s += w[i]; w[32] = s % 2 ? 0 : 1; return w;
  }
  const ones = w => { let s = 0; for (let i = 1; i <= 32; i++) s += w[i]; return s; };
  function decode(par, w) {
    const p = PAR[par]; let v = 0, lab = 0; for (let b = p.lsb; b <= 28; b++) if (w[b]) v += p.half / Math.pow(2, 28 - b); if (w[29]) v -= p.half * 2; for (let i = 1; i <= 8; i++) lab = lab * 2 + w[i];
    const s = Object.keys(SSM).find(k => SSM[k][0] === w[31] && SSM[k][1] === w[30]); return { v, label: lab.toString(8).padStart(3, '0'), ssm: s, parity: ones(w) % 2 === 1 };
  }
  // Was der Empfänger tut: verwerfen (Parität), überlesen (fremdes Label), Flagge (SSM) oder anzeigen
  function receive(par, w) { const d = decode(par, w); return Object.assign(d, { act: !d.parity ? 'reject' : d.label !== PAR[par].label ? 'ignore' : d.ssm !== 'ok' ? 'flag' : 'show' }); }
  const field = b => b <= 8 ? 'label' : b <= 10 ? 'sdi' : b <= 29 ? 'data' : b <= 31 ? 'ssm' : 'par';
  const WT = 36;                                                             // 32 Bits und 4 Bits Pause

  /* ---------- Mehrfache Rechner ---------- */
  // n: 1, 2, 3 oder 'cm' (zwei Rechner mit Befehls- und Überwachungskanal). faults: Reihenfolge der Ausfälle [Kanal, 'hard' | 'hard2' | 'dead'].
  // bug: Softwarefehler, der alle Kanäle mit Programm A gleichzeitig abstellt. same: alle Kanäle haben Programm A.
  const CMD = 5, HARD = 15, TOL = 2;
  function vote(n, faults, bug, same) {
    const N = n === 'cm' ? 4 : n, soft = i => same ? 'A' : n === 'cm' ? 'ABCD'[i] : 'ABC'[i], ch = []; for (let i = 0; i < N; i++) ch.push({ v: CMD, dead: false, in: true, soft: soft(i) });
    let state = 'ok', on = 0; const alive = () => ch.filter(c => c.in);
    const judge = () => {
      if (n === 1) return;
      if (n === 'cm') { for (const k of [0, 1]) { const c = ch[2 * k], m = ch[2 * k + 1]; if (c.in && (c.dead || m.dead || Math.abs(c.v - m.v) > TOL)) c.in = m.in = false; } on = ch[0].in ? 0 : 1; return; }
      const a = alive(); if (a.length === 3) { a.forEach(c => { if (c.dead) c.in = false; }); const l = alive(); if (l.length === 3) { const m = l.map(c => c.v).sort((x, y) => x - y)[1]; l.forEach(c => { if (Math.abs(c.v - m) > TOL) c.in = false; }); } else if (l.length < 2) l.forEach(c => { c.in = false; }); }
      const b = alive(); if (b.length === 2 && (b[0].dead || b[1].dead || Math.abs(b[0].v - b[1].v) > TOL)) b.forEach(c => { c.in = false; });
    };
    if (bug) { ch.forEach(c => { if (c.soft === 'A') c.dead = true; }); judge(); }
    for (const [i, k] of faults) { if (i >= N || ch[i].dead) continue; if (k === 'dead') ch[i].dead = true; else ch[i].v = k === 'hard2' ? -HARD : HARD; judge(); }
    const a = alive(); let out = null;
    if (n === 1) { out = ch[0].dead ? null : ch[0].v; state = ch[0].dead ? 'lost' : Math.abs(out - CMD) > TOL ? 'wrong' : 'ok'; }
    else if (!a.length) state = 'passive';
    else { out = n === 'cm' ? ch[2 * on].v : a.length === 3 ? a.map(c => c.v).sort((x, y) => x - y)[1] : (a[0].v + a[1].v) / 2; state = Math.abs(out - CMD) > TOL ? 'wrong' : a.length < N ? 'reduced' : 'ok'; }
    return { ch, out, state, on };
  }
  // Softwarestufen (DO-178C / ED-12C): Folge des Fehlers, Wahrscheinlichkeit je Flugstunde nach AMC 25.1309, Zahl der Nachweise
  const DAL = [['A', 'Catastrophic', '10⁻⁹', 71], ['B', 'Hazardous', '10⁻⁷', 69], ['C', 'Major', '10⁻⁵', 62], ['D', 'Minor', '10⁻³', 26], ['E', 'No safety effect', '', 0]];
  // Flugsteuerung der A320-Familie: welcher Rechner welches Ruder bewegt, nach Ausfällen
  function fctl(dead) {
    const up = k => !dead.includes(k), el = up('ELAC 2') ? 'ELAC 2' : up('ELAC 1') ? 'ELAC 1' : up('SEC 2') ? 'SEC 2' : up('SEC 1') ? 'SEC 1' : null;
    return { elev: el, ail: up('ELAC 1') ? 'ELAC 1' : up('ELAC 2') ? 'ELAC 2' : null, spoil: ['SEC 1', 'SEC 2', 'SEC 3'].filter(up), rud: up('FAC 1') ? 'FAC 1' : up('FAC 2') ? 'FAC 2' : null };
  }
  return { clamp, lerp, smooth, GATES, closed, branch, rows, spoiler, latch, WIN, sig, adc, alias, bin, hex, bcd, days, VMIN, PROG, STEP, LOOP, cpu, PAR, SSM, encode, decode, receive, ones, field, WT, CMD, HARD, TOL, vote, DAL, fctl };
})();
if (typeof module !== 'undefined') module.exports = R;
