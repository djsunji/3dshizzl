// Anzeigen oben links: DME-Anzeige wie im Cockpit; darunter je nach Lektion Zeitachse, Impulse mit Decoder, Stroboskop mit Suchtor,
// Frequenzband, Kennung, Fehlerkurve, Tempo, Auslastung oder Schnittwinkel. Dazu die Morsezeichen zum Hören.
const insC = $('#insC'), insG = insC.getContext('2d'), auxC = $('#auxC'), auxG = auxC.getContext('2d');
for (const [c, w, h] of [[insC, 330, 168], [auxC, 330, 168]]) { c.width = w * 2; c.height = h * 2; c.getContext('2d').scale(2, 2); }
const F2 = (g, px, w) => { g.font = `${w || 600} ${px}px Inter, system-ui, sans-serif`; };
function backdrop(g) { g.clearRect(0, 0, 330, 168); g.fillStyle = '#0b1119'; g.fillRect(0, 0, 330, 168); }
const txt = (g, s, x, y, px, c, w, al) => { F2(g, px, w || 600); g.fillStyle = c || '#cfd9e6'; g.textAlign = al || 'left'; g.fillText(s, x, y); };
const ttl = (g, a, b, c) => { txt(g, a, 12, 17, 11.5, '#a9b8ca', 700); if (b) txt(g, b, 318, 17, 11.5, c || '#fff', 700, 'right'); };
const rr = (g, x, y, w, h, c, r) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, Math.max(1, w), h, r === undefined ? 3 : r); g.fill(); };

/* ---------- Empfänger: Verfolgung läuft in echter Zeit ---------- */
let TK = newTrk(), row0 = 0;
const RX = { nm: 0, kt: 0, min: null, st: 'track', sl: 0, gr: 0 };
const range0 = () => readNm(S.ac, stn(), S.zero);
function targets() { const L = []; if (!S.sta) return L; if (sight().own) L.push(range0()); if (S.echo) L.push(range0() + echoNm(S.ac, stn(), MIR)); return L.sort((a, b) => a - b); }
function receive(dt) {
  if (S.reg) { const s = Math.hypot(S.rd, (S.rft - HS_FT) / 6076.12); Object.assign(RX, { nm: s, st: S.los ? (regSee() ? 'track' : 'none') : 'none', kt: 0, min: null }); return; }
  RX.sl = slantNm(S.ac, stn()); RX.gr = groundNm(S.ac, stn());
  if (dt < 0) { TK = newTrk(); const t = targets(); if (!S.srch && t.length) { TK.st = 'track'; TK.g = TK.nm = t[0]; } } else if (dt > 0) stepTrk(TK, Math.min(dt, 0.5), targets());
  const q = speedOf(S.scn, S.t, S, stn()); RX.st = TK.st; RX.nm = TK.nm; const ok = TK.st !== 'search' && isFlight(); RX.kt = ok ? Math.abs(q.kt) : 0; RX.clo = q.kt; RX.min = ok ? q.min : null; row0 += Math.max(0, dt) * 5;
}
function drawIns() {
  const g = insG, reg = S.reg, s = reg ? STN.WAL : stn(), c = chanOf(S.f), st = RX.st, off = st === 'search' || st === 'none'; backdrop(g);
  rr(g, 10, 10, 196, 92, '#05080c', 8); txt(g, off ? '--.-' : RX.nm < 100 ? RX.nm.toFixed(1) : RX.nm.toFixed(0), 156, 78, 58, off ? '#64748b' : '#4ade80', 700, 'right'); txt(g, 'NM', 163, 78, 16, '#4ade80', 700);
  rr(g, 10, 110, 94, 48, '#05080c', 8); txt(g, off || !isFlight() ? '---' : String(Math.round(RX.kt)), 70, 143, 25, '#4ade80', 700, 'right'); txt(g, 'KT', 75, 143, 12, '#4ade80', 700);
  rr(g, 112, 110, 94, 48, '#05080c', 8); txt(g, RX.min === null || RX.min > 99 ? '--' : RX.min.toFixed(RX.min < 10 ? 1 : 0), 164, 143, 25, '#4ade80', 700, 'right'); txt(g, 'MIN', 169, 143, 12, '#4ade80', 700);
  const L = [[reg ? 'Station' : s.id, '', '#fff'], ['VHF', S.f.toFixed(2)], ['Channel', c.n + c.m], ['Status', { search: 'SEARCH', track: 'LOCKED', mem: 'MEMORY', none: 'NO SIGNAL' }[st], { search: '#fbbf24', track: '#4ade80', mem: '#fbbf24', none: '#ff7a85' }[st]]];
  txt(g, s.id + ' DME', 218, 32, 16, '#5eead4', 800); L.slice(1).forEach(([a, b, k], i) => { txt(g, a, 218, 58 + i * 38, 11, '#a9b8ca'); txt(g, b, 218, 74 + i * 38, 14.5, k || '#fff', 700); });
}
/* ---------- Zeitachse eines Umlaufs ---------- */
function drawTime() {
  const g = auxG, own = V(S.ac.x, Y(S.ac.ft), S.ac.z), c = cycle(own.distanceTo(SP(S.st)), S.m), all = Math.max(c.all, 60), T1 = S.slow ? Math.min(CYC.T, all) : all, X = t => 74 + 244 * t / all, ok = S.sta && sight().own; backdrop(g); ttl(g, 'Time since the interrogation', Math.round(T1) + ' µs', '#fff');
  const lane = (y, n) => { txt(g, n, 12, y + 4, 11, '#cfd9e6', 700); g.fillStyle = '#263447'; g.fillRect(74, y + 11, 244, 1.5); }; lane(50, 'Aircraft'); lane(98, 'Station'); const pu = (t, y, col) => { if (T1 < t) return; rr(g, X(t), y - 12, Math.max(3.5, X(PW) - X(0)), 23, col, 2); };
  c.q.forEach(t => pu(t, 50, COL.ask)); c.at.forEach(t => ok && pu(t, 98, COL.ask)); if (ok) { c.r.forEach(t => pu(t, 98, COL.rep)); c.got.forEach(t => pu(t, 50, COL.rep));
    if (T1 > c.up) { const x0 = X(c.up), x1 = X(Math.min(T1, c.back)); g.strokeStyle = '#ffd166'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, 116); g.lineTo(x0, 122); g.lineTo(x1, 122); g.lineTo(x1, 116); g.stroke(); txt(g, 'delay ' + MODES[S.m].dl + ' µs', clamp((X(c.up) + X(c.back)) / 2, 115, 280), 135, 11, '#ffd166', 700, 'center'); } }
  g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(X(T1) - 0.7, 28, 1.4, 86);
  const done = ok && T1 >= c.end; txt(g, done ? `(${Math.round(c.end)} − ${MODES[S.m].dl}) ÷ 12.36 = ${((c.end - MODES[S.m].dl) / USNM).toFixed(1)} NM` : ok ? 'waiting for the reply …' : 'no reply', 12, 158, 13, done ? '#4ade80' : '#a9b8ca', 700);
}
/* ---------- Impulspaare und Decoder ---------- */
function drawPair() {
  const g = auxG, k = Math.floor(S.clk / 6), u = S.clk / 6 % 1, L = pairScene(k), M = MODES[S.m], X = t => 12 + 306 * t / 310, T1 = u * 1.15 * 310; backdrop(g); ttl(g, 'Everything on the frequency', S.m + ' reply: ' + M.qr + ' µs apart', '#5eead4');
  g.fillStyle = '#263447'; g.fillRect(12, 80, 306, 1.5); g.fillRect(12, 148, 306, 1.5); const D = decode(L, M.qr);
  L.forEach(p => { if (p.t > T1) return; const mine = p.own === M.qr; rr(g, X(p.t), 80 - (mine ? 44 : 30 + 14 * h01(Math.round(p.t * 7), k, 2)), Math.max(3.4, 306 * PW / 310), mine ? 44 : 30 + 14 * h01(Math.round(p.t * 7), k, 2), mine ? COL.rep : '#64748b', 1); });
  g.fillStyle = 'rgba(255,255,255,.5)'; if (T1 < 310) g.fillRect(X(T1), 28, 1.2, 120); txt(g, 'After the decoder', 12, 106, 11.5, '#a9b8ca', 700); D.forEach(t => { if (t > T1) return; rr(g, X(t) - 1, 118, 6, 30, '#4ade80', 1); }); txt(g, 'single pulses and wrong pairs are gone', 318, 162, 10.5, '#a9b8ca', 600, 'right');
}
/* ---------- Stroboskop: jede Zeile eine Frage, waagrecht die Zeit bis zur Antwort ---------- */
function drawStrobe() {
  const g = auxG; backdrop(g); const nr = 22, i0 = Math.floor(row0), X = t => 12 + 306 * t / WIN, near = S.srch || RX.st !== 'track', sg = sight(), o = { nm: range0(), m: S.m, n: S.crowdN || 100, jit: S.jit, sta: S.sta, block: !sg.own, echo: S.echo && sg.a !== false ? echoNm(S.ac, stn(), MIR) : 0 };
  ttl(g, 'Replies after each interrogation', { search: 'searching', track: 'locked', mem: 'memory', none: '' }[TK.st], TK.st === 'track' ? '#4ade80' : '#fbbf24');
  const gx = X(usOf(TK.g, S.m)); rr(g, gx - 8, 24, 16, 118, TK.st === 'track' ? 'rgba(74,222,128,.22)' : 'rgba(251,191,36,.25)', 3); g.strokeStyle = TK.st === 'track' ? '#4ade80' : '#fbbf24'; g.lineWidth = 1.2; g.strokeRect(gx - 8, 24, 16, 118);
  for (let r = 0; r < nr; r++) { const y = 138 - r * 5.2, i = i0 - r; if (i < 0 && r > 0 && !S.srch) { /* Vorgeschichte mitzeichnen */ } for (const p of strobe(i + 5000, o)) { if (p.t > WIN) continue; rr(g, X(p.t) - 2, y, 4, 3.6, p.k === 'own' ? '#2dd4bf' : p.k === 'echo' ? COL.bad : '#8194b0', 1); } }
  for (const n of [0, 10, 20, 30]) { const x = X(usOf(n, S.m)); if (x > 318) continue; g.fillStyle = '#3a4a5e'; g.fillRect(x, 143, 1, 4); txt(g, n + (n === 0 ? ' NM' : ''), x, 158, 10.5, '#a9b8ca', 600, 'center'); } txt(g, 'reply time', 318, 158, 10.5, '#a9b8ca', 600, 'right');
}
/* ---------- Frequenzband ---------- */
function drawChan() {
  const g = auxG, c = chanOf(S.f), F = freqOf(c), X = f => 14 + 302 * (f - 960) / 256; backdrop(g); ttl(g, `VHF ${S.f.toFixed(2)} MHz`, `channel ${c.n}${c.m}`, '#5eead4');
  rr(g, X(962), 62, X(1213) - X(962), 12, '#1d3b45', 2); rr(g, X(1025), 92, X(1150) - X(1025), 12, '#4a3413', 2); txt(g, 'ground replies 962 to 1,213', 14, 55, 10.5, '#7dd3c8'); txt(g, 'aircraft asks 1,025 to 1,150', X(1150) + 1, 120, 10.5, '#e2b464', 600, 'right');
  for (const f of [960, 1000, 1050, 1100, 1150, 1200]) { g.fillStyle = '#3a4a5e'; g.fillRect(X(f), 128, 1, 5); txt(g, f.toLocaleString('en-US'), clamp(X(f), 26, 306), 145, 10, '#a9b8ca', 600, 'center'); } txt(g, 'MHz', 318, 160, 10, '#a9b8ca', 600, 'right');
  rr(g, X(F.r) - 2, 59, 4, 18, '#2dd4bf', 1); rr(g, X(F.q) - 2, 89, 4, 18, '#fbbf24', 1); g.strokeStyle = '#fff'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(X(F.q), 88); g.lineTo(X(F.q), 83); g.lineTo(X(F.r), 83); g.lineTo(X(F.r), 78); g.stroke();
  txt(g, `asks ${F.q.toLocaleString('en-US')}`, 14, 36, 12.5, '#fbbf24', 700); txt(g, `reply ${F.r.toLocaleString('en-US')}`, 318, 36, 12.5, '#2dd4bf', 700, 'right'); txt(g, '63 MHz', 165, 36, 12.5, '#fff', 700, 'center'); txt(g, `pairs ${MODES[c.m].qi} / ${MODES[c.m].qr} µs`, 14, 160, 10.5, '#cfd9e6', 700);
}
/* ---------- Kennung: 40 s ---------- */
const IDT = [0, 10, 20, 30];
function drawId() {
  const g = auxG, u = S.clk % 40, X = t => 12 + 306 * t / 40; backdrop(g); ttl(g, 'Identification, 40 seconds', u.toFixed(0) + ' s', '#fff'); const q = morse('WAL');
  const line = (y, n, col, at) => { txt(g, n, 12, y - 24, 11.5, col, 700); g.fillStyle = '#263447'; g.fillRect(12, y + 1, 306, 1.5); for (const t0 of at) for (const [t, d] of q.L) { const a = t0 + t * 0.125; if (a < 40) rr(g, X(a), y - 15, Math.max(1.6, X(d * 0.125) - X(0)), 15, col, 1); } }; line(66, 'VOR: 1,020 Hz', '#4ade80', IDT.slice(0, 3)); line(124, 'DME: 1,350 Hz', '#2dd4bf', [30]);
  g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(X(u), 28, 1.4, 104); txt(g, 'W  A  L   ·−−  ·−  ·−··', 12, 156, 13, '#fff', 700);
}
/* ---------- Fehler der Schrägentfernung ---------- */
function drawErrC() {
  const g = auxG, h = Math.max(0.01, (S.ac.ft - stn().ft) / 6076.12); backdrop(g); ttl(g, 'DME reading against ground distance', RX.sl.toFixed(1) + ' / ' + RX.gr.toFixed(1) + ' NM', '#fff'); const mx = 16, X = v => 30 + 284 * v / mx, y = v => 142 - 112 * v / mx;
  g.strokeStyle = '#2b394b'; g.lineWidth = 1; for (const v of [0, 4, 8, 12, 16]) { g.beginPath(); g.moveTo(X(0), y(v)); g.lineTo(X(mx), y(v)); g.stroke(); txt(g, String(v), 25, y(v) + 3.5, 10, '#a9b8ca', 600, 'right'); txt(g, String(v), X(v), 156, 10, '#a9b8ca', 600, 'center'); }
  g.strokeStyle = COL.gr; g.setLineDash([4, 4]); g.lineWidth = 1.6; g.beginPath(); g.moveTo(X(0), y(0)); g.lineTo(X(mx), y(mx)); g.stroke(); g.setLineDash([]); g.strokeStyle = '#a78bfa'; g.lineWidth = 2.6; g.beginPath(); for (let v = 0; v <= mx; v += 0.25) { const s = Math.min(mx, Math.hypot(v, h)); v ? g.lineTo(X(v), y(s)) : g.moveTo(X(v), y(s)); } g.stroke();
  const gx = Math.min(mx, RX.gr); g.fillStyle = '#fff'; g.beginPath(); g.arc(X(gx), y(Math.min(mx, Math.hypot(gx, h))), 5, 0, TAU); g.fill(); txt(g, 'slant range', 40, y(Math.min(15, h)) - 8, 11, '#c4b5fd', 700); txt(g, 'ground distance', X(7.4), y(3.2), 11, '#4ade80', 700);
}
/* ---------- Tempo entlang des Flugs ---------- */
function drawKt() {
  const g = auxG, F = FLY[S.scn], mx = Math.max(200, Math.ceil(F.kt / 100) * 100), X = t => 34 + 282 * t / F.end, y = v => 140 - 108 * v / mx; backdrop(g); ttl(g, 'Speed on the DME', Math.round(RX.kt) + ' of ' + F.kt + ' kt', '#fff'); g.strokeStyle = '#2b394b'; g.lineWidth = 1; for (const v of [0, mx / 2, mx]) { g.beginPath(); g.moveTo(34, y(v)); g.lineTo(316, y(v)); g.stroke(); txt(g, String(v), 29, y(v) + 3.5, 10, '#a9b8ca', 600, 'right'); }
  g.strokeStyle = '#fff'; g.setLineDash([5, 4]); g.lineWidth = 1.6; g.beginPath(); g.moveTo(34, y(F.kt)); g.lineTo(316, y(F.kt)); g.stroke(); g.setLineDash([]); g.strokeStyle = '#2dd4bf'; g.lineWidth = 2.6; g.beginPath(); for (let i = 0; i <= 90; i++) { const t = F.end * i / 90, v = Math.abs(speedOf(S.scn, t, S, stn()).kt); i ? g.lineTo(X(t), y(v)) : g.moveTo(X(t), y(v)); } g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(X(S.t), y(RX.kt), 5, 0, TAU); g.fill(); txt(g, 'ground speed', 40, y(F.kt) + (y(F.kt) < 45 ? 14 : -6), 11, '#fff', 700); txt(g, 'time', 316, 158, 10.5, '#a9b8ca', 600, 'right');
}
/* ---------- Auslastung ---------- */
function drawLoad() {
  const g = auxG, L = LOAD, W = 306, X = v => 12 + W * clamp(v / 5400, 0, 1); backdrop(g); ttl(g, S.n + ' aircraft', L.no ? L.no + ' without an answer' : 'all served', L.no ? '#ff7a85' : '#4ade80');
  txt(g, 'Interrogations per second', 12, 44, 12, '#cfd9e6', 700); txt(g, fmt(L.D), 318, 44, 12, '#fbbf24', 700, 'right'); rr(g, 12, 51, W, 17, '#1e2937', 4); if (L.D) rr(g, 12, 51, X(L.D) - 12, 17, COL.ask, 4);
  txt(g, 'Pulse pairs sent per second', 12, 100, 12, '#cfd9e6', 700); txt(g, fmt(L.out), 318, 100, 12, '#5eead4', 700, 'right'); rr(g, 12, 107, W, 17, '#1e2937', 4); if (L.rep > 1) rr(g, 12, 107, X(L.rep) - 12, 17, COL.rep, 4); if (L.squit > 1) rr(g, X(L.rep), 107, X(L.out) - X(L.rep), 17, COL.sq, 4);
  g.fillStyle = '#ffd166'; g.fillRect(X(CAP) - 1.2, 103, 2.4, 26); txt(g, 'limit 2,700', X(CAP) + 6, 143, 11, '#ffd166', 700); if (L.squit > 1) txt(g, 'violet: random fillers', 12, 143, 11, '#c4b5fd', 700); txt(g, L.ok ? 'farthest served: ' + Math.round(L.far) + ' NM' : 'nobody asks', 12, 161, 11, '#a9b8ca');
}
/* ---------- DME/DME ---------- */
function drawDdC() {
  const g = auxG, al = cutAng(S.ac, STN.WAL, STN.BRG), X = a => 34 + 282 * a / 180, y = v => 140 - 108 * Math.min(v, 1.5) / 1.5; backdrop(g); ttl(g, 'Position error against cut angle', Math.round(al) + '°', ddOk(al) ? '#4ade80' : '#ff7a85'); rr(g, X(30), 30, X(150) - X(30), 110, 'rgba(34,197,94,.14)', 0); g.strokeStyle = '#2b394b'; g.lineWidth = 1;
  for (const v of [0, 0.5, 1, 1.5]) { g.beginPath(); g.moveTo(34, y(v)); g.lineTo(316, y(v)); g.stroke(); txt(g, v.toFixed(1), 30, y(v) + 3.5, 10, '#a9b8ca', 600, 'right'); } for (const a of [30, 90, 150]) txt(g, a + '°', X(a), 156, 10.5, '#a9b8ca', 600, 'center'); txt(g, 'NM', 34, 27, 10, '#a9b8ca'); g.strokeStyle = '#fff'; g.lineWidth = 2.4; g.beginPath(); let f = 1; for (let a = 11; a <= 169; a += 2) { const v = ddErr(a, RAD); if (v > 1.5) continue; f ? g.moveTo(X(a), y(v)) : g.lineTo(X(a), y(v)); f = 0; } g.stroke(); g.fillStyle = ddOk(al) ? '#4ade80' : '#ff7a85'; g.beginPath(); g.arc(X(al), y(ddErr(al, RAD)), 5.5, 0, TAU); g.fill(); txt(g, 'usable: 30° to 150°', X(90), 45, 11, '#86efac', 700, 'center');
}
const AUX = { time: drawTime, pair: drawPair, strobe: drawStrobe, chan: drawChan, id: drawId, err: drawErrC, kt: drawKt, load: drawLoad, dd: drawDdC };
function drawInst() {
  const on = S.inst && !S.quiz && !(phone() && stage.clientHeight < 260), solo = (phone() || innerHeight < 480) && S.aux !== 'none'; $('#inst').hidden = !on; if (!on) return; const ax = AUX[S.aux]; $('#auxF').hidden = !ax; $('#insF').hidden = solo || (S.reg && !S.los); drawIns(); if (ax) ax();
}

/* ---------- Morsezeichen hören ---------- */
let AC = null;
function playId(hz) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); const t0 = AC.currentTime + 0.08, g = AC.createGain(), o = AC.createOscillator(); o.frequency.value = hz; g.gain.value = 0; o.connect(g); g.connect(AC.destination); const q = morse('WAL'), u = 0.11; for (const [t, d] of q.L) { g.gain.setTargetAtTime(0.16, t0 + t * u, 0.004); g.gain.setTargetAtTime(0, t0 + (t + d) * u, 0.004); } o.start(t0); o.stop(t0 + q.len * u + 0.2); } catch (e) {} }
