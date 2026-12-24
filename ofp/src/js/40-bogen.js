// Der Bogen: Flugdurchführungsplan auf einer Leinwand (1000 Einheiten breit), im Aufbau üblicher Pläne. Alle Zahlen aus 05-rechnen.js.
// mkD() liefert die Angaben als Text; die Übung «Find the mistake» verändert eine davon. CELL[k] merkt sich, wo jede Angabe steht.
const KW = 1000, MONO = '"DejaVu Sans Mono", Menlo, Consolas, "Roboto Mono", "Courier New", monospace', HAND = '"Segoe Print", "Bradley Hand", "Comic Sans MS", cursive';
const NX = { wpt: [10, 112], fl: [112, 182], wind: [182, 318], temp: [318, 384], tas: [384, 452], mt: [452, 516], dist: [516, 582], eet: [582, 650], eto: [650, 736], ato: [736, 822], efob: [822, 906], afob: [906, 992] }, NAVY = 800, ROWH = 46, NAV0 = NAVY + 62;
const KH = NAV0 + ROWS.length * ROWH + 372, CELL = {};
const flS = r => r.fl < 20 ? 'GND' : p3(r.fl), oatS = v => (v < 0 ? 'M' : 'P') + String(Math.abs(v)).padStart(2, '0');
function mkD() {
  const F = P0.F, k = v => fmt(v).replace(',', '');
  return { reg: FLT.reg, date: FLT.date, no: FLT.no, dest: 'LEVC', std: clk(FLT.off), to: clk(TO), eta: clk(TO + F.tTrip), on: clk(TO + F.tTrip + FLT.on), sta: clk(FLT.sta),
    fuel: [['trip', 'TRIP LEVC', k(F.trip), hm(F.tTrip)], ['cont', 'CONT 5 PCT', k(F.cont), hm(F.tCont)], ['alt', 'ALTN LEAL', k(F.alt), hm(F.tAlt)], ['frf', 'FINAL RES', k(F.frf), hm(F.tFrf)], ['min', 'MIN T/O FUEL', k(F.min), hm(F.tTrip + F.tCont + F.tAlt + F.tFrf)], ['extra', 'EXTRA', k(F.extra), hm(F.tExtra)], ['tof', 'T/O FUEL', k(F.tof), hm(F.tTrip + F.tCont + F.tAlt + F.tFrf + F.tExtra)], ['taxi', 'TAXI', k(F.taxi), hm(FLT.taxi)], ['block', 'BLOCK FUEL', k(F.block), '']],
    mass: [['zfw', 'EZFW', k(P0.zfw), 'MZFW', k(LIM.mzfw)], ['tow', 'ETOW', k(P0.tow), 'MTOW', k(LIM.mtow)], ['lw', 'ELW', k(P0.lw), 'MLW', k(LIM.mlw)]],
    cor: [['ZFW P1000 KG', WC(COR.up), 'P0:00'], ['ZFW M1000 KG', WC(COR.dn), 'P0:00'], ...COR.fl.map(a => ['FL' + a.fl, WC(a.kg), (a.min < 0 ? 'M' : 'P') + '0:0' + Math.abs(a.min)])],
    rows: ROWS.map(r => ({ n: r.n, awy: r.awy, fl: flS(r), mora: r.d ? p3(r.mora / 100) : '', wind: r.d ? p3(r.dir) + '/' + p3(r.kt) : '', wc: r.d ? WC(r.wc) : '', sr: r.d ? String(r.sr) : '', oat: r.d ? oatS(r.oat) : '', dev: r.d ? oatS(r.dev) : '', tas: r.d ? '' + r.tas : '', gs: r.d ? '' + r.gs : '', mt: r.d ? p3(r.mt) : '', tt: r.d ? p3(r.tt) + 'T' : '', dist: r.d ? '' + r.dist : '', rem: '' + r.rem, eet: r.d ? hm(r.eet) : '', acc: r.d ? hm(r.acc) : '', eto: clk(TO + r.acc), fob: '' + r.fob, fir: r.fir })) };
}
const D0 = mkD();
// g: Zeichenfläche, D: Angaben, ent: Einträge der Besatzung (null = keine)
function drawSheet(g, D, ent) {
  const INK = '#11161f', GR = '#5b6675', reg = (k, x, y, w, h) => { (CELL[k] = CELL[k] || []).push([x, y, w, h]); };
  const t = (s, x, y, z, o) => { o = o || {}; g.font = `${o.w || 500} ${z}px ${o.f || MONO}`; g.textAlign = o.a || 'left'; g.textBaseline = 'middle'; g.fillStyle = o.c || INK; g.fillText(s, x, y); };
  const ln = (x0, y0, x1, y1, w, c, d) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineWidth = w || 1.2; g.strokeStyle = c || INK; g.setLineDash(d || []); g.stroke(); g.setLineDash([]); };
  const hand = (s, x, y, z, a) => t(s, x, y, z || 21, { f: HAND, c: '#1544c0', w: 700, a: a || 'center' });
  const cell = (k, cap, val, x, y, w, o) => { t(cap, x + 10, y + 14, 13.5, { c: GR }); t(val, x + 10, y + 36, (o && o.z) || 21, { w: 700 }); reg(k, x, y, w, 52); if (x > 10) ln(x, y + 4, x, y + 48, 1, '#a9b2be'); };
  for (const k in CELL) delete CELL[k]; g.fillStyle = '#fbfbf7'; g.fillRect(0, 0, KW, KH);
  // Kopf
  t('OPERATIONAL FLIGHT PLAN', 14, 20, 15, { c: GR }); t(`${D.no}  LSZH-${D.dest}`, 14, 49, 30, { w: 800 }); reg('title', 6, 6, 500, 64); t(D.date, 984, 49, 26, { w: 800, a: 'right' }); t('OFP NR 2 · COMPUTED 12JAN 0735Z', 984, 20, 15, { a: 'right' }); reg('rel', 560, 6, 434, 28); reg('date', 760, 34, 234, 36); ln(0, 74, KW, 74, 2.4);
  cell('reg', 'AIRCRAFT', D.reg, 0, 78, 140); cell('reg', 'TYPE', FLT.type, 140, 78, 140); cell('std', 'STD', D.std, 280, 78, 110); cell('tot', 'T/O', D.to, 390, 78, 110); cell('eta', 'LDG', D.eta, 500, 78, 110); cell('eta', 'ON BLOCK', D.on, 610, 78, 130); cell('std', 'STA', D.sta, 740, 78, 110); cell('alternate', 'ALTN', 'LEAL', 850, 78, 144); ln(0, 134, KW, 134);
  cell('speed', 'SPEED', `CI${FLT.ci} M.78`, 0, 138, 190); cell('level', 'LEVEL', 'FL' + FLT.fl, 190, 138, 120); cell('avg', 'AVG COMP', WC(AVG.wc), 310, 138, 140); cell('avgisa', 'AVG ISA', oatS(AVG.dev), 450, 138, 130); cell('nam', 'GND DIST', AVG.gd + ' NM', 580, 138, 190); cell('nam', 'AIR DIST', AVG.nam + ' NM', 770, 138, 224); ln(0, 194, KW, 194);
  t('ROUTE', 10, 212, 13.5, { c: GR }); t('LSZH SID KEPOL Z57 MOBLA UN85 RODAN UM12 EBRON STAR KASTO APP LEVC', 10, 236, 21, { w: 700 }); reg('route', 0, 198, KW, 56); ln(0, 258, KW, 258, 2.4);
  // Treibstoff links
  t('FUEL', 12, 277, 15, { w: 800 }); t('KG', 330, 277, 14, { c: GR, a: 'right' }); t('TIME', 430, 277, 14, { c: GR, a: 'right' });
  D.fuel.forEach(([k, n, v, tm], i) => { const y = 306 + i * 33, b = /min|tof|block/.test(k); if (b) ln(12, y - 16, 440, y - 16, 1.2); t(n, 12, y, 20, { w: b ? 800 : 500 }); t(v, 330, y, 21, { a: 'right', w: b ? 800 : 600 }); t(tm, 430, y, 19, { a: 'right' }); reg('f_' + k, 4, y - 16, 440, 33); });
  ln(456, 262, 456, 604, 1.2);
  // Massen und Korrekturen rechts
  t('MASSES  KG', 472, 277, 15, { w: 800 }); D.mass.forEach(([k, n, v, m, l], i) => { const y = 306 + i * 33; t(n, 472, y, 20, { w: 800 }); t(v, 640, y, 21, { a: 'right', w: 700 }); t(m, 700, y, 19, { c: GR }); t(l, 860, y, 21, { a: 'right' }); reg(k, 462, y - 16, 420, 33); });
  ln(456, 398, KW, 398, 1.2); t('CORRECTIONS', 472, 417, 15, { w: 800 }); t('TRIP KG', 800, 417, 14, { a: 'right', c: GR }); t('TIME', 910, 417, 14, { a: 'right', c: GR }); D.cor.forEach(([n, a, b], i) => { const y = 446 + i * 33; t(n, 472, y, 20); t(a, 800, y, 21, { a: 'right', w: 700 }); t(b, 910, y, 19, { a: 'right' }); reg(i < 2 ? 'c_zfw' : 'c_fl', 462, y - 16, 532, 33); });
  ln(0, 608, KW, 608, 2.4);
  // Einträge der Besatzung: wirkliche Zeiten, Treibstoff beim Anlassen
  t('CREW ENTRIES', 12, 627, 15, { w: 800 }); [['OFF BLK', 'off'], ['T/O', 'to'], ['LDG', 'ldg'], ['ON BLK', 'on'], ['BLOCK FUEL', 'blk']].forEach(([n, k], i) => { const x = 10 + i * 196; t(n, x + 4, 654, 14, { c: GR }); g.lineWidth = 1.2; g.strokeStyle = INK; g.strokeRect(x, 666, 186, 40); if (ent && ent[k]) hand(ent[k], x + 93, 687, 24); reg('crew', x, 644, 186, 64); });
  t('ATC CLR', 14, 742, 14, { c: GR }); g.strokeRect(100, 722, 890, 40); if (ent) hand('RDY624 cleared LEVC, KEPOL dep, FL380 by req, sq 3021', 114, 743, 20, 'left'); reg('clr', 6, 720, 986, 46); ln(0, 776, KW, 776, 2.4);
  // Streckenteil
  const H = { wpt: ['WPT', 'AWY'], fl: ['FL', 'MORA'], wind: ['WIND', 'COMP SR'], temp: ['OAT', 'ISA'], tas: ['TAS', 'GS'], mt: ['MT', 'TT'], dist: ['DIST', 'REM'], eet: ['EET', 'ACC'], eto: ['ETO', 'RTO'], ato: ['ATO', ''], efob: ['EFOB', ''], afob: ['AFOB', 'DIFF'] };
  t('NAVIGATION LOG', 12, 792, 15, { w: 800 }); for (const k in NX) { const m = (NX[k][0] + NX[k][1]) / 2; t(H[k][0], m, NAVY + 18, 16, { a: 'center', w: 800 }); t(H[k][1], m, NAVY + 40, 14, { a: 'center', c: GR }); } ln(0, NAVY + 54, KW, NAVY + 54, 1.6);
  const n2 = NAV0 + D.rows.length * ROWH;
  const reg2 = (k, c, i, h) => { const [a, b] = NX[c], y = NAV0 + i * ROWH; reg(k, a, h ? y + 21 : y, b - a, h === undefined ? ROWH : 23); };
  D.rows.forEach((r, i) => {
    const y = NAV0 + i * ROWH, a = y + 13, b = y + 33, c = (k, s, z, o) => t(s, (NX[k][0] + NX[k][1]) / 2, z === 2 ? b : a, z === 2 ? 17 : 19, Object.assign({ a: 'center', w: z === 2 ? 500 : 700 }, o)); if (i % 2) { g.fillStyle = 'rgba(40,70,120,.055)'; g.fillRect(0, y - 2, KW, ROWH); }
    t(r.n, 14, a, 20, { w: 800 }); t(r.awy, 14, b, 16, { c: GR }); if (r.fir) t('–' + r.fir, 62, b, 14, { c: '#6d28d9', w: 700 }); c('fl', r.fl); c('fl', r.mora, 2); c('wind', r.wind); if (r.wc) { t(r.wc, 196, b, 17, { w: 700 }); t(r.sr, 296, b, 17, { a: 'center' }); } c('temp', r.oat); c('temp', r.dev, 2); c('tas', r.tas); c('tas', r.gs, 2, { w: 700 }); c('mt', r.mt); c('mt', r.tt, 2); c('dist', r.dist); c('dist', r.rem, 2); c('eet', r.eet); c('eet', r.acc, 2); c('eto', r.eto); c('efob', r.fob);
    g.lineWidth = 1; g.strokeStyle = '#7b8594'; g.strokeRect(NX.ato[0] + 3, y + 1, 80, 40); g.strokeRect(NX.afob[0] + 3, y + 1, 80, 40);
    const e = ent && ent.r[i]; if (e) { if (e.ato) hand(e.ato, 779, y + 21, 21); if (e.afob) { hand(e.afob, 949, e.dif ? y + 13 : y + 21, e.dif ? 18 : 20); if (e.dif) hand(e.dif, 949, y + 31, 14); } if (e.rto) hand(e.rto, 693, b, 16); }
    reg2('wpt', 'wpt', i); if (r.fir) reg('fir', 60, y + 22, 52, 20); reg2('fl', 'fl', i, 0); if (i) { reg2('mora', 'fl', i, 1); reg2('wind', 'wind', i, 0); reg('comp', 182, y + 21, 72, 23); reg('sr', 274, y + 21, 44, 23); reg2('temp', 'temp', i); reg2('tas', 'tas', i); reg2('mt', 'mt', i); reg2('dist', 'dist', i); reg2('eet', 'eet', i); }
    reg2('eto', 'eto', i); reg2('ato', 'ato', i); reg2('efob', 'efob', i); reg2('afob', 'afob', i);
  });
  for (const k in NX) if (NX[k][0] > 20) ln(NX[k][0], NAVY + 6, NX[k][0], n2, 0.8, '#b8c0cb'); ln(0, n2, KW, n2, 2.4);
  // Höhenwinde
  let y = n2 + 20; t('WINDS ALOFT', 12, y, 15, { w: 800 }); WLP.forEach((n, j) => t(n, 300 + j * 270, y, 19, { w: 800, a: 'center' })); WLF.forEach((fl, i) => { const q = y + 30 + i * 29; t('FL' + fl, 12, q, 19, { w: fl === FLT.fl ? 800 : 500 }); WLP.forEach((n, j) => { const r = ROWS[rowI(n)], A = air(MAIN.pos(r.d)[0], fl); t(`${p3(Math.round(w360(A.dir) / 5) * 5)}/${p3(A.kt)} ${oatS(Math.round(A.oat))}`, 300 + j * 270, q, 19, { a: 'center', w: fl === FLT.fl ? 800 : 500 }); }); }); reg('lvl', 0, n2 + 2, KW, 156); y = n2 + 162; ln(0, y, KW, y, 2.4);
  // Ausweichflugplatz
  t('ALTERNATE LOG  LEVC-LEAL', 12, y + 20, 15, { w: 800 }); const A = [16, 170, 270, 420, 520, 620, 720, 820, 930]; ['WPT', 'FL', 'WIND', 'COMP', 'GS', 'MT', 'DIST', 'EET', 'EFOB'].forEach((s, i) => t(s, A[i], y + 48, 15, { w: 800, a: i ? 'center' : 'left', c: GR }));
  P0.alt.forEach((r, i) => { const q = y + 80 + i * 32; [r.n, i ? flS(r) : 'G/A', i ? p3(r.dir) + '/' + p3(r.kt) : '', i ? WC(r.wc) : '', i ? r.gs : '', i ? p3(r.mt) : '', i ? r.dist : '', i ? hm(r.eet) : '', r.fob].forEach((s, j) => t('' + s, A[j], q, 19, { w: j ? 500 : 800, a: j ? 'center' : 'left' })); }); reg('altlog', 0, y + 4, KW, 172);
  t('END OF OPERATIONAL FLIGHT PLAN RDY624', 500, KH - 18, 14, { a: 'center', c: GR });
}
/* ---------- Einträge der Besatzung zum jetzigen Zeitpunkt ---------- */
function entries() {
  if (S.quiz && S.quiz.D) return null; const r = RUN(), i = nowRow(), e = { off: clk(r.to - FLT.taxi), to: clk(r.to), blk: '' + P0.F.block, r: [] };
  if (S.t >= r.end - 0.01) { e.ldg = clk(r.to + r.end); e.on = clk(r.to + r.end + FLT.on); }
  const f0 = r.x[i].clock - ROWS[i].acc; ROWS.forEach((q, j) => { if (j <= i) { const d = r.x[j].fob - q.fob; e.r[j] = { ato: clk(r.x[j].clock), afob: j % 2 === 0 || j === ROWS.length - 1 || S.day !== 'plan' ? '' + r.x[j].fob : '', dif: Math.abs(d) >= 30 && j ? sgn(d) : '' }; } else if (Math.abs(f0 - TO) >= 2 && j <= i + 3) e.r[j] = { rto: clk(f0 + q.acc) }; }); return e;
}
const PAPER = (() => { const Q = COARSE ? 1.6 : 2, c = document.createElement('canvas'); c.width = KW * Q; c.height = KH * Q; const g = c.getContext('2d'); let key = null; return { c, update() { const k = S.quiz && S.quiz.D ? 'q' + S.quiz.id : S.day + nowRow() + (S.t >= tEnd() - 0.01); if (k === key) return false; key = k; g.setTransform(Q, 0, 0, Q, 0, 0); drawSheet(g, S.quiz && S.quiz.D ? S.quiz.D : D0, entries()); return true; } }; })();
PAPER.update();
