// Anzeigen: Karte oben rechts (Vögel und Risiko, Flug mit N1, Energie oder Triebwerkswerte), Ansage oben links, Menü.
function setOut(id, v) { const e = typeof id === 'string' ? $(id) : id; if (e && e.textContent !== v) e.textContent = v; }
function setHtml(id, v) { const e = typeof id === 'string' ? $(id) : id; if (e && e._h !== v) { e._h = v; e.innerHTML = v; } }
function chartBase(cvs) { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); const cs = getComputedStyle(document.documentElement);
  return { g, ink: cs.getPropertyValue('--ar-text').trim() || TH.ink, muted: cs.getPropertyValue('--ar-muted').trim() || TH.muted, grid: cs.getPropertyValue('--ar-border').trim() || TH.grid }; }
const FNT = (w, s) => `${w} ${s}px Inter, system-ui, sans-serif`;
const mmss = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
const hudCv = $('#hudCv'), CF = ['0', '1', '1+F', '2', '3', 'FULL'];
const RISK = v => v < 25 ? ['Low', '#42e283'] : v < 55 ? ['Medium', '#ffc233'] : ['High', '#ff7a85'];
const inFlight = () => S.scene === 'fly';
function rowsHud(g, W, rows, y0, rh) { rows.forEach(([n, v, c], i) => { const y = y0 + i * rh; g.textAlign = 'left'; g.fillStyle = '#9fb0c6'; g.font = FNT(600, 22); g.fillText(n, 16, y); g.textAlign = 'right'; g.fillStyle = c || '#fff'; g.font = FNT(700, 24); g.fillText(v, W - 16, y); }); }
// Rundanzeige wie im ECAM
function dial(g, x, y, r, v, max, red, txt, name, unit) { const a0 = 0.75 * Math.PI, sp = 1.5 * Math.PI, A = q => a0 + sp * clamp(q / max, 0, 1); g.lineWidth = 5; g.strokeStyle = '#8b98aa'; g.beginPath(); g.arc(x, y, r, a0, A(red)); g.stroke(); g.strokeStyle = '#ff4f5e'; g.beginPath(); g.arc(x, y, r, A(red), a0 + sp); g.stroke();
  const c = v > red ? '#ff7a85' : '#42e283'; g.strokeStyle = c; g.lineWidth = 6; const a = A(v); g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.35, y + Math.sin(a) * r * 0.35); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke(); g.fillStyle = c; g.textAlign = 'center'; g.font = FNT(800, 24); g.fillText(txt, x, y + r * 0.72); g.fillStyle = '#9fb0c6'; g.font = FNT(600, 17); g.fillText(name + (unit ? ' ' + unit : ''), x, y + r * 0.72 + 23); }
function drawHud() {
  const g = hudCv.getContext('2d'), W = hudCv.width, H = hudCv.height; g.clearRect(0, 0, W, H); g.fillStyle = '#0b111c'; g.fillRect(0, 0, W, H); g.textBaseline = 'alphabetic'; const bl = (x, y, w, h, v, c) => { g.fillStyle = '#263145'; g.fillRect(x, y, w, h); g.fillStyle = c; g.fillRect(x, y, w * clamp(v, 0, 1), h); };
  if (S.scene === 'apt') { const [n, c] = RISK(HAB.risk);
    rowsHud(g, W, [['Gulls near the runway', String(GRP.gull.st === 'away' && GRP.gull.tau > 8 ? 0 : GRP.gull.cnt)], ['Starlings', String(GRP.star.st === 'away' && GRP.star.tau > 8 ? 0 : GRP.star.cnt)], ['Geese on the pond', String(GRP.goose.st === 'away' && GRP.goose.tau > 8 ? 0 : GRP.goose.cnt)], ['Buzzards', String(HAB.buzz)], ['Crossing each day', S.tip === 'open' ? 'Gulls' : 'None', S.tip === 'open' ? '#ffc233' : '#fff']], 40, 40);
    g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = FNT(800, 24); g.fillText('Attraction', 16, 254); g.textAlign = 'right'; g.fillStyle = c; g.fillText(n, W - 16, 254); bl(16, 270, W - 32, 16, HAB.risk / 100, c); }
  else if (S.scene === 'fly' && cur) { const i1 = cur.thr[0] * 100, i2 = cur.thr[1] * 100, n = v => 20 + v * 0.75 + (v > 0 ? 0 : 0);
    rowsHud(g, W, [['Height, ft', cur.h < 1 ? '0' : fmt(Math.round(cur.h / FT / 10) * 10)], ['Speed, kt', String(Math.round(cur.v))], ['Flaps · Gear', CF[Math.round(cur.conf)] + ' · ' + (cur.gear > 0.98 ? 'Down' : cur.gear < 0.02 ? 'Up' : 'Moving')]], 36, 37);
    const R = 62; dial(g, W * 0.27, 202, R, n(i1), 100, 98, n(i1).toFixed(0), 'N1 left', '%'); dial(g, W * 0.73, 202, R, n(i2), 100, 98, n(i2).toFixed(0), 'N1 right', '%'); if (RUN.hit && S.t > RUN.hit.t + 1) for (const [v, x] of [[i1, 0.27], [i2, 0.73]]) if (v < 12 && !(S.act === 'stop')) { g.fillStyle = '#ffc233'; g.textAlign = 'center'; g.font = FNT(800, 18); g.fillText('ENG FAIL', W * x, 122 + 14); } }
  else if (S.scene === 'imp' && S.part === 'engine') { const E = IM.e; dial(g, W * 0.27, 84, 60, E.n1, 104, 101, E.n1.toFixed(0), 'N1', '%'); dial(g, W * 0.73, 84, 60, E.egt, 1150, 1060, String(Math.round(E.egt / 5) * 5), 'EGT', '°C'); dial(g, W * 0.27, 222, 60, E.vib, 10, 6, E.vib.toFixed(1), 'Vibration'); dial(g, W * 0.73, 222, 60, E.thr, 104, 103, String(Math.max(0, Math.round(E.thr))), 'Thrust', '%'); }
  else if (S.scene === 'imp') { const r = impR(), b = BS.BIRDS[S.bird], P = BS.PARTS[S.part], mx = Math.max(r.E, r.L) * 1.05, cc = r.k < 0.25 ? '#42e283' : r.k < 1 ? '#ffc233' : '#ff7a85';
    rowsHud(g, W, [[b.n, b.m < 0.2 ? Math.round(b.m * 1000) + ' g' : b.m.toFixed(1) + ' kg'], ['Speed', S.kt + ' kt']], 38, 38);
    g.textAlign = 'left'; g.font = FNT(700, 22); g.fillStyle = '#fff'; g.fillText('Impact energy', 16, 130); g.textAlign = 'right'; g.fillStyle = cc; g.fillText((r.E / 1000).toFixed(r.E < 9950 ? 1 : 0) + ' kJ', W - 16, 130); bl(16, 142, W - 32, 18, r.E / mx, cc);
    g.textAlign = 'left'; g.fillStyle = '#9fb0c6'; g.fillText('Certified for', 16, 200); g.textAlign = 'right'; g.fillText((r.L / 1000).toFixed(0) + ' kJ', W - 16, 200); bl(16, 212, W - 32, 18, r.L / mx, '#7db4ff'); g.textAlign = 'left'; g.font = FNT(800, 22); g.fillStyle = cc; g.fillText(r.k < 1 ? `${Math.max(1, Math.round(r.k * 100))} % of the test` : `${r.k.toFixed(1)} × the test`, 16, 274); }
}
/* ---------- Ansage ---------- */
const callEl = $('#call');
function updCall() {
  let c = null;
  if (S.scene === 'fly' && RUN && S.view !== 'stat') { let e = null; for (const x of RUN.E) if (x.t <= S.t + 1e-6 && S.t - x.t < Math.max(4, 2.5 * S.rate) && !/^climb$/.test(x.k)) e = x; if (e) c = { k: /hit|over|dual/.test(e.k) || (e.k === 'td' && S.act === 'ga') ? 'red' : /rto|see|ga$/.test(e.k) ? 'amber' : /halt|pass|top|td|water/.test(e.k) ? 'green' : 'blue', s: mmss(e.t), b: e.b + (e.s ? ': ' + e.s : '') }; }
  else if (S.scene === 'apt' && FX.t >= 0 && FX.done) { const r = FX.res.res; c = { k: r === 'away' ? 'green' : r === 'circle' ? 'amber' : 'red', s: BS.MEANS[FX.mean].n, b: r === 'away' ? 'The flock leaves' : r === 'circle' ? 'They circle and land again' : 'They ignore it: habituation' }; if (r === 'stay' && FX.mean === 'laser' && !(S.dusk || isDark())) c.b = 'Hardly visible by day'; else if (r === 'stay' && FX.k === 'goose' && FX.mean === 'call') c.b = 'Geese hardly react to calls'; }
  else if (S.scene === 'imp' && S.view !== 'whole' && IM.tau > IMT + 0.2) { if (S.part === 'engine') { const r = IM.e.res; if (r) c = { k: r.out ? 'red' : r.surge ? 'amber' : 'green', s: BS.BIRDS[S.bird].n, b: r.out ? 'Engine fails, no thrust' : r.surge ? 'Bangs: compressor surge' : r.loss > 0.01 ? 'Small thrust loss' : 'Keeps running' }; } else { const l = impR().lvl; c = { k: ['green', 'green', 'amber', 'red'][l], s: BS.BIRDS[S.bird].n, b: S.part === 'wind' ? ['Only a smear', 'Only a smear', 'Outer ply cracks', 'Beyond the test'][l] : ['Only a smear', 'Scratches', 'Dent', 'Torn open, beyond the test'][l] }; } }
  const key = c ? c.k + c.s + c.b : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c.k : ''; callEl.innerHTML = c ? `<small>${c.s}</small><b>${c.b}</b>` : '';
}

/* ---------- Menü ---------- */
function aptPanel() {
  const [n] = RISK(HAB.risk), v = $('#aptVerdict'); v.className = 'verdict ' + (HAB.risk < 25 ? 'ok' : HAB.risk < 55 ? 'warn' : 'bad');
  setHtml(v, `<b>Attraction: ${n.toLowerCase()} (${HAB.risk} of 100)</b>${S.tip === 'open' ? 'Gulls fly between the lake and the landfill, straight across the runway. ' : ''}${S.pond ? 'The pond brings heavy geese next to the runway. ' : ''}${S.grass === 'short' ? 'Short grass suits gulls and starlings: easy food, free view.' : 'Longer grass keeps gulls and starlings away, but voles in it can bring buzzards.'}`);
  setHtml('#meanTab', '<tr><th>Means</th><th>Gulls</th><th>Starlings</th><th>Geese</th><th>Still works</th></tr>' + Object.entries(BS.MEANS).map(([k, m]) => `<tr class="${LASTM && LASTM.m === k ? 'now' : ''}"><td>${m.n}</td>${['gull', 'star', 'goose'].map(b => `<td>${m.e[b] > 0.6 ? 'good' : 'poor'}</td>`).join('')}<td><b>${Math.round(SCARE[k] * 100)} %</b></td></tr>`).join(''));
}
function flyPanel() {
  if (!RUN) return; const v = $('#flyVerdict'); let c = 'ok', h = '';
  if (S.run === 'climb') h = '<b>100 birds, 100 strikes</b>Each bird stands for 1 % of the reported strikes to airliners, drawn at its height.';
  else if (S.run === 'to') { const x = fmt(Math.round(RUN.stopX / 10) * 10); if (S.act === 'stop') { c = RUN.over > 0 ? 'bad' : 'ok'; h = RUN.over > 0 ? `<b>Off the end</b>Rejected after V<sub>1</sub>: the runway ends ${Math.round(RUN.over / 5) * 5} m too early.` : `<b>Stopped after ${x} m</b>${fmt(2800 - RUN.stopX)} m of runway left. Now have the engines inspected.`; }
    else if (S.hit === 'low') { c = 'warn'; h = '<b>Airborne with a damaged engine</b>It works, but you carry unknown damage into the air. At 80 kt stopping was easy.'; } else if (S.hit === 'mid') { c = 'bad'; h = '<b>Not airborne in time</b>One engine cannot bring the aircraft from 125 kt to V<sub>R</sub> before the runway ends.'; } else h = '<b>Airborne on one engine</b>After V<sub>1</sub> the performance is there: climb, checklist, return to land.'; }
  else if (S.run === 'geese') { c = 'bad'; h = `<b>${Math.round(RUN.sec / 5) * 5} seconds without thrust</b>Glide ratio about ${Math.round(RUN.gr)} to 1 in this model. The lake is within reach, the runway behind needs a longer turn.`; }
  else if (S.run === 'avoid') { const m = Math.round(Math.abs(RUN.miss) / FT / 10) * 10; c = RUN.hit ? 'bad' : S.act === 'up' ? 'ok' : 'warn'; h = RUN.hit ? '<b>Strike</b>You pushed down and the geese dived as well.' : `<b>Clear by ${m} ft</b>${S.act === 'up' ? 'You climbed, the birds dived: the gap opens on both sides.' : 'Only the birds moved. Climbing doubles the gap.'}`; }
  else { c = S.act === 'land' ? 'ok' : 'bad'; h = S.act === 'land' ? `<b>Landed and stopped after ${fmt(Math.round(RUN.stopX / 10) * 10)} m</b>At low thrust the engines take the starlings with little loss.` : '<b>Both engines lose thrust</b>High thrust makes the damage worse. The aircraft sinks onto the runway, slow and nose high.'; }
  v.className = 'verdict ' + c; setHtml(v, h);
  const host = $('#flyEv'); if (host._r !== RUN) { host._r = RUN; host.innerHTML = RUN.E.map(e => `<button type="button" class="ev" data-t="${e.t}"><span>${mmss(e.t)}</span><b>${e.b}</b><small>${[e.h > 2 ? ft(e.h) : '', e.s].filter(Boolean).join(' · ')}</small></button>`).join(''); host.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => { setTime(+b.dataset.t + 0.01); S.play = false; syncUi(); })); }
  let l = null; host.querySelectorAll('.ev').forEach(b => { b.classList.remove('now'); if (+b.dataset.t <= S.t) l = b; }); if (l) l.classList.add('now');
}
function drawEnergy() {
  const cvs = $('#enCv'), { g, ink, muted, grid } = chartBase(cvs), W = cvs.width, H = cvs.height, L = 58, R = W - 14, Tp = 30, Bo = H - 40, X = v => L + (R - L) * (v - 100) / 250, Y = e => Bo - (Bo - Tp) * Math.min(1.02, e / 60000);
  g.font = FNT(600, 17); g.textBaseline = 'middle'; for (let e = 0; e <= 60; e += 20) { g.strokeStyle = grid; g.lineWidth = 1; g.beginPath(); g.moveTo(L, Y(e * 1000)); g.lineTo(R, Y(e * 1000)); g.stroke(); g.fillStyle = muted; g.textAlign = 'right'; g.fillText(e, L - 8, Y(e * 1000)); }
  g.textBaseline = 'alphabetic'; g.textAlign = 'center'; g.fillStyle = muted; for (let v = 100; v <= 350; v += 50) g.fillText(v + (v === 350 ? ' kt' : ''), Math.min(X(v), R - 20), H - 14); g.textAlign = 'left'; g.fillText('kJ', 8, 18);
  const lim = BS.energy(1.8, BS.VC); g.strokeStyle = '#1d6fe0'; g.setLineDash([9, 6]); g.lineWidth = 2.5; g.beginPath(); g.moveTo(L, Y(lim)); g.lineTo(R, Y(lim)); g.stroke(); g.setLineDash([]); g.fillStyle = ink; g.fillText('test: 1.8 kg at Vc', L + 8, Y(lim) - 8);
  const COL = { star: '#7c3aed', gull: '#0f8b8d', buzz: '#b26b00', goose: '#d6246e' }; for (const k in BS.BIRDS) { g.strokeStyle = COL[k]; g.globalAlpha = k === S.bird ? 1 : 0.4; g.lineWidth = k === S.bird ? 5 : 3; g.beginPath(); for (let v = 100; v <= 350; v += 5) { const y = Y(BS.energy(BS.BIRDS[k].m, v)); v === 100 ? g.moveTo(X(v), y) : g.lineTo(X(v), y); } g.stroke(); g.globalAlpha = 1; }
  g.fillStyle = COL[S.bird]; g.beginPath(); g.arc(X(S.kt), Y(BS.energy(BS.BIRDS[S.bird].m, S.kt)), 9, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke();
}
function impPanel() {
  const e = S.part === 'engine', b = BS.BIRDS[S.bird], v = $('#impVerdict'); $('#afBox').hidden = e; $('#engBox').hidden = !e;
  if (e) { const r = BS.ingest(S.bird, NBIRD[S.bird], S.n1, S.core); v.className = 'verdict ' + (r.out ? 'bad' : r.surge ? 'warn' : 'ok'); setHtml(v, `<b>${NBIRD[S.bird] > 1 ? NBIRD[S.bird] + ' × ' : 'One '}${b.n.toLowerCase()}${NBIRD[S.bird] > 1 ? 's' : ''} into the ${S.core ? 'core' : 'bypass'}</b>${r.out ? 'The core is blocked and damaged: no usable thrust. Shut it down.' : `Thrust ${Math.round(r.thrust * 100)} %, ${r.surge ? 'bangs and vibration' : 'little to feel'}.`}`); }
  else { const r = impR(); v.className = 'verdict ' + ['ok', 'ok', 'warn', 'bad'][r.lvl]; setHtml(v, `<b>${(r.E / 1000).toFixed(1)} kJ at ${S.kt} kt</b>As much as one tonne falling from ${(r.E / 9806).toFixed(1)} m. The test for this part: ${BS.PARTS[S.part].r}.`); drawEnergy(); }
}
