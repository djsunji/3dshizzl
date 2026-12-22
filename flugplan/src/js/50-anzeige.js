// Texte zu den Feldern des Flugplans und zur NOTAM-Zeile, Anzeigen oben rechts und die Grafik der Slotliste.
const ITEMS = {
  7: ['Aircraft identification', `<b>RDY418</b>: the operator's three-letter designator and the flight number, 7 characters at most. Without a flight number the registration goes here, without a hyphen.`, 'apron'],
  8: ['Flight rules and type of flight', `<b>I</b> = IFR. V = VFR, Y = IFR first, then VFR, Z = VFR first, then IFR.<br><b>S</b> = scheduled. N = non-scheduled, G = general aviation, M = military, X = other.`, 'map'],
  9: ['Number, type and wake category', `<b>A21N</b> is the ICAO type designator of the A321neo. The number is only given for a formation.<br><b>M</b> = Medium: more than 7 t and less than 136 t. L = 7 t or less, H = 136 t or more, J = A380.`, 'apron'],
  10: ['Equipment and capabilities', `<b>S</b> standard: VHF, VOR and ILS · <b>D</b> DME · <b>G</b> GNSS · <b>I</b> inertial · <b>J1</b> CPDLC · <b>R</b> PBN approved · <b>W</b> RVSM approved · <b>Y</b> 8.33 kHz radio.<br>After the slash the surveillance: <b>L</b> Mode S with extended squitter and enhanced surveillance, <b>B1</b> ADS-B out.<br>List only what works <b>and</b> what the crew is qualified to use.`, 'apron'],
  13: ['Departure aerodrome and time', `<b>LSZH</b> and the estimated <b>off-block</b> time in UTC: <b>0940</b>. It is 10:40 on the clock in Zurich. No location indicator: write ZZZZ and DEP/ in item 18. Plan filed in the air: AFIL.`, 'apron'],
  15: ['Speed, level and route', `<b>N0448</b>: true airspeed 448 kt for the first cruise part (M078 would be a Mach number). <b>F360</b>: first cruising level.<br><b>DCT</b> joins points without an airway. <b>PEKAB/N0447F380</b>: at PEKAB a new speed and level.`, 'map'],
  16: ['Destination, total EET, alternates', `<b>LPPT</b>, then the total estimated elapsed time <b>${hm4(EET_TOTAL)}</b>: ${Math.floor(EET_TOTAL / 60)} h ${EET_TOTAL % 60} min. IFR: from take-off to the point where the approach starts. VFR: until overhead the destination. Then up to two alternates: <b>LPPR</b>, Porto.`, 'map'],
  18: ['Other information', `<b>PBN/</b> the specifications: B1 RNAV 5, D1 RNAV 1, O1 RNP 1, S2 RNP APCH with baro-VNAV. <b>DOF/</b> date of flight, year month day. <b>REG/</b> registration. <b>EET/</b> elapsed time from take-off to each FIR boundary. <b>CODE/</b> 24-bit address. <b>RMK/</b> remarks. Nothing to say: 0.`, 'map'],
  19: ['Supplementary information', `<b>E/</b> endurance ${hm4(ENDUR)} · <b>P/</b> persons on board · <b>R/</b> emergency radio · <b>S/</b> survival equipment · <b>J/</b> jackets · <b>D/</b> dinghies · <b>A/</b> colour · <b>C/</b> commander.<br>It is <b>not transmitted</b> with the plan. The operator keeps it ready for search and rescue.`, 'apron'],
};
const PLAN = Object.fromEntries(plan().map(x => [x[0], x[1].slice(1)])); PLAN['19'] = `E/${hm4(ENDUR)} P/${FL0.pob} R/UVE S/M J/LF D/06 330 C YELLOW A/WHITE C/MEIER`;
const QS = { MR: 'runway', MX: 'taxiway', AF: 'flight information region', OB: 'obstacle', RD: 'danger area', RT: 'temporary restricted area', FU: 'fuel availability', IC: 'instrument landing system' };
const QC = { LC: 'closed', TT: 'trigger NOTAM', CE: 'erected', CA: 'activated', AU: 'not available', AS: 'unserviceable' };
const utc = s => `${+s.slice(4, 6)} ${['Jan', 'Feb', 'Mar', 'Apr'][+s.slice(2, 4) - 1]} 20${s.slice(0, 2)}, ${s.slice(6, 8)}:${s.slice(8, 10)} UTC`;
// Bausteine eines NOTAM: [Text, Erklärung]; «|» trennt Zeilen
function notamParts(n) {
  const cc = coordOf(n.c), s = n.code.slice(1, 3), c = n.code.slice(3), E = [];
  E.push([n.id, `Series ${n.id[0]}, number ${+n.id.slice(1, 5)} of 2027.`], [' NOTAMN', 'N = new. NOTAMR replaces an earlier one, NOTAMC cancels it.'], '|', 'Q) ',
    [n.fir, 'The FIR concerned.'], '/', [n.code, `Q code. ${s} = ${QS[s]}, ${c} = ${QC[c]}.`], '/', [n.tr, n.tr === 'IV' ? 'Traffic: IFR and VFR.' : 'Traffic: IFR only.'], '/',
    [n.pu, { NBO: 'Purpose: N = bring to the immediate attention of crews, B = for the pre-flight bulletin, O = concerns flight operations.', BO: 'Purpose: B = for the pre-flight bulletin, O = concerns flight operations.', M: 'Purpose: miscellaneous. Not in the briefing, available on request.' }[n.pu]], '/',
    [n.sc, { A: 'Scope: aerodrome.', E: 'Scope: en-route.', W: 'Scope: navigation warning.' }[n.sc]], '/', [f3(n.lo), `Lower limit: FL ${f3(n.lo)}.`], '/', [f3(n.hi), n.hi === 999 ? 'Upper limit 999: unlimited, the default for aerodrome NOTAM.' : `Upper limit: FL ${f3(n.hi)}.`], '/',
    [n.c + f3(n.r), `Centre ${Math.abs(cc[0]).toFixed(1)}° N, ${Math.abs(cc[1]).toFixed(1)}° ${cc[1] < 0 ? 'W' : 'E'}, radius ${n.r} NM: the cylinder on the map.`], '|',
    ['A) ' + n.a, 'Where: aerodrome or FIR.'], ' ', ['B) ' + n.b, 'Start: ' + utc(n.b) + '. Year, month, day, hour, minute.'], ' ', ['C) ' + n.e.replace('EST', ' EST'), 'End: ' + utc(n.e) + (/EST/.test(n.e) ? '. EST = estimated: it stays in force until it is replaced or cancelled.' : '.')], '|', ['E) ' + n.t, n.plain]);
  if (n.f) E.push('|', ['F) ' + n.f, 'Lower limit in plain form.'], ' ', ['G) ' + n.g, 'Upper limit in plain form.']);
  return E;
}

function chartBase(cvs) {
  const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement), c = (n, d) => cs.getPropertyValue(n).trim() || d;
  return { g, ink: c('--ar-text', TH.ink), muted: c('--ar-muted', TH.muted), grid: c('--ar-border', TH.line) };
}
function rr(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

/* ---------- Oben rechts ---------- */
// Einflüge in den Sektor je Viertelstunde, hochgerechnet auf die Stunde, gegen die Kapazität
function drawEntries(cvs, t) {
  const { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, t0 = 570, n = 12, w = 15, b = binsOf(ALLOC.list, 'cto', t0, n, w).map(v => v * 4), x0 = 8, x1 = W - 8, y1 = H - 26, y0 = 10, mx = 64, X = m => x0 + (x1 - x0) * (m - t0) / (n * w), Y = v => y1 - (y1 - y0) * Math.min(v, mx) / mx;
  b.forEach((v, i) => { g.fillStyle = v > S.cap * 1.12 ? '#e5262b' : '#2f7de1'; g.globalAlpha = 0.85; rr(g, X(t0 + i * w) + 3, Y(v), (x1 - x0) / n - 6, Math.max(2, y1 - Y(v)), 5); g.fill(); }); g.globalAlpha = 1;
  g.strokeStyle = ink; g.lineWidth = 3; g.setLineDash([9, 6]); g.beginPath(); g.moveTo(x0, Y(S.cap)); g.lineTo(x1, Y(S.cap)); g.stroke(); g.setLineDash([]);
  g.strokeStyle = grid; g.beginPath(); g.moveTo(x0, y1); g.lineTo(x1, y1); g.stroke(); g.fillStyle = muted; g.font = '600 19px ' + FONT; g.textAlign = 'center'; [600, 660, 720].forEach(m => g.fillText(hhmm5(m), X(m), H - 6));
  const cx = clamp(X(t), x0, x1); g.strokeStyle = '#d6246e'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, y0 - 6); g.lineTo(cx, y1); g.stroke();
}
// Slotfenster: Zeitachse mit EOBT, TSAT ±5, CTOT −5/+10 und Jetzt
function drawWindow(cvs, t, slot, far) {
  const { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, a = far ? DAY.t0 : DAY.rea - 15, b = far ? slot.to + 12 : slot.to + 6, x0 = 14, x1 = W - 14, X = m => x0 + (x1 - x0) * (m - a) / (b - a), y = 74;
  g.fillStyle = grid; rr(g, x0, y, x1 - x0, 10, 5); g.fill(); g.fillStyle = '#16a34a'; rr(g, X(slot.from), y - 20, X(slot.to) - X(slot.from), 50, 8); g.globalAlpha = 0.28; g.fill(); g.globalAlpha = 1; g.strokeStyle = '#16a34a'; g.lineWidth = 2.5; g.stroke();
  const mk = (m, s, c, up) => { g.strokeStyle = c; g.lineWidth = 4; g.beginPath(); g.moveTo(X(m), y - 14); g.lineTo(X(m), y + 24); g.stroke(); g.fillStyle = c; g.font = '700 19px ' + FONT; g.textAlign = 'center'; const w = g.measureText(s).width / 2 + 2; g.fillText(s, clamp(X(m), x0 + w, x1 - w), up ? y - 32 : y + 50); };
  mk(FL0.eobt, 'EOBT', muted, false); if (!far) mk(slot.tsat, 'TSAT', '#2f7de1', true); mk(slot.ctot, slot.name || 'CTOT', '#16a34a', far);
  g.fillStyle = '#d6246e'; g.beginPath(); const cx = clamp(X(t), x0, x1); g.moveTo(cx, y - 4); g.lineTo(cx - 10, y - 24); g.lineTo(cx + 10, y - 24); g.fill(); g.fillRect(cx - 2, y - 6, 4, 26); void ink;
}

/* ---------- Slotliste: oben geplante, unten zugeteilte Zeiten über dem Sektor ---------- */
function drawSlots(cvs) {
  const { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, t0 = 582, t1 = 702, x0 = 16, x1 = W - 16, X = m => x0 + (x1 - x0) * (m - t0) / (t1 - t0), ya = 74, yb = H - 76;
  g.font = '700 19px ' + FONT; g.fillStyle = ink; g.textAlign = 'left'; g.fillText('Planned over the sector', x0, 26); g.fillText(S.reg ? 'Allocated: one every ' + f1(60 / S.cap) + ' min' : 'No regulation', x0, H - 12);
  g.strokeStyle = grid; g.lineWidth = 2; [ya, yb].forEach(y => { g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); }); g.fillStyle = muted; g.font = '600 16px ' + FONT; g.textAlign = 'center'; for (let m = 600; m <= 690; m += 30) g.fillText(hhmm5(m), X(m), yb + 40);
  const dr = (o, us) => { if (o.gone) { g.strokeStyle = muted; g.lineWidth = 2; const x = X(o.eto); if (x < x0 || x > x1) return; g.beginPath(); g.moveTo(x - 5, ya - 14); g.lineTo(x + 5, ya - 4); g.moveTo(x + 5, ya - 14); g.lineTo(x - 5, ya - 4); g.stroke(); return; }
    const a = X(o.eto), b = X(o.cto); if (a < x0 || a > x1) return; g.strokeStyle = us ? '#d6246e' : o.cto - o.eto > 1 ? '#f08a24' : muted; g.globalAlpha = us ? 1 : 0.6; g.lineWidth = us ? 5 : 2; g.beginPath(); g.moveTo(a, ya - 14); g.lineTo(a, ya); g.lineTo(Math.min(b, x1), b > x1 ? ya + (yb - ya) * (x1 - a) / (b - a) : yb); if (b <= x1) g.lineTo(b, yb + 14); g.stroke(); g.globalAlpha = 1; };
  const L = ALLOC.list.filter(o => !(o.f.us && S.way !== 'wait')); L.forEach(o => { if (!o.f.us) dr(o); }); const me = L.find(o => o.f.us); if (me) { dr(me, true); g.fillStyle = '#d6246e'; g.font = '700 18px ' + FONT; g.textAlign = 'center'; g.fillText('RDY418', X(me.eto), ya - 22); }
}
let hudKind = '';
function setOut(sel, v) { const e = $(sel); if (e && e._v !== v) { e._v = v; e.textContent = v; } }
function setHtml(sel, v) { const e = $(sel); if (e && e._v !== v) { e._v = v; e.innerHTML = v; } }
const curEvent = t => { let e = null; for (const x of EVENTS) if (x.t <= t + 0.01) e = x; return e; };
function updHud() {
  const k = S.mode === 'day' && S.scene === 'map' ? 'fly' : S.mode;
  if (k !== hudKind) { hudKind = k; $('#hudBody')._v = null; $('#hudBody').innerHTML = k === 'slot' ? '<canvas id="hudCv" width="456" height="170"></canvas>' : k === 'day' ? '<canvas id="hudCv" width="456" height="136"></canvas>' : k === 'fly' ? '<div class="big" id="hudBig"></div><div class="bar"><i id="hudBar"></i></div>' : '<div class="mono" id="hudBig"></div>'; }
  const dot = c => $('#hudDot').style.setProperty('--c', c), cv2 = $('#hudCv');
  if (k === 'form') { dot('#d6246e'); setOut('#hudT', 'Item ' + S.item + ': ' + ITEMS[S.item][0]); setOut('#hudBig', S.item === '15' ? 'N0448F360 TOLVA DCT KEVOR DCT …' : S.item === '18' ? 'PBN/B1D1O1S2 DOF/270302 …' : PLAN[S.item]); setOut('#hudCap', S.item === '19' ? 'Kept by the operator, not transmitted.' : ''); }
  else if (k === 'notam') { const o = NOBJ.find(x => x.n.id === S.sel), j = o.j || judge(o.n, S.path, ETOT); dot(NCOL[j.by]); setOut('#hudT', o.n.s); setOut('#hudBig', j.by === 'conflict' ? 'CONFLICT' : j.ok ? 'MATTERS' : 'NOT FOR US'); setOut('#hudCap', j.why); }
  else if (k === 'slot') { const over = entryRate(S.t) > S.cap * 1.12; dot(over ? '#e5262b' : '#2f7de1'); setOut('#hudT', 'Entries per hour, limit ' + S.cap); drawEntries(cv2, S.t); setOut('#hudCap', S.reg ? 'Regulated: the peak is spread out, later flights wait on the ground.' : S.cap < 36 ? 'No regulation: too many aircraft at once around 10:00.' : 'Enough room for everyone.'); }
  else if (k === 'day') { const e = curEvent(S.t), sl = S.t >= DAY.srm ? SLOT2 : SLOT1; dot('#16a34a'); setOut('#hudT', S.t < DAY.sam ? 'No slot yet' : `CTOT ${hhmm5(sl.ctot)} (${hhmm5(sl.from)}–${hhmm5(sl.to)})`); drawWindow(cv2, S.t, S.t < DAY.sam ? Object.assign({}, SLOT1, { ctot: ETOT, from: ETOT - 15, to: ETOT + 15, name: 'ETOT' }) : sl, S.t < DAY.rea - 15); setOut('#hudCap', e ? e.m + ': ' + e.n : 'Before the plan is filed'); }
  else { const u = clamp((S.t - DAY.to) / (DAY.ld - DAY.to), 0, 1); dot('#d6246e'); const d = distAt('filed', S.t - DAY.to), fir = [...FIRS].reverse().find(f => distTo('filed', f[1]) <= d); setOut('#hudT', u >= 1 ? 'Landed, flight plan closed' : fir ? fir[2] : 'Switzerland FIR'); setHtml('#hudBig', u >= 1 ? 'ARR<small>LPPT ' + hm4(DAY.ld) + '</small>' : 'FL ' + Math.round(flAt('filed', d)) + `<small>${hhmm5(S.t)} UTC</small>`); const b = $('#hudBar'); b.style.width = u * 100 + '%'; b.style.setProperty('--c', '#d6246e'); setOut('#hudCap', u >= 1 ? 'Nothing more for the crew to do.' : 'Lisbon at ' + hhmm5(DAY.ld)); }
}
