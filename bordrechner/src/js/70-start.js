// Start: Labor wählen, Kameras, Beschriftungen, Werte, Knöpfe, Bildschleife.
let uiDirty = true;
const runT = () => ({ cpu: R.LOOP, wire: R.WT })[S.mode] || 0;
const PLAYS = { adc: 1, num: 1, net: 1 };                                  // Szenen ohne Zeitleiste, die laufen
function changed() { uiDirty = true; renderer.shadowMap.needsUpdate = true; }
function setTime(t) { S.t = clamp(t, 0, (runT() || 1) - 0.001); changed(); }
const FL0 = { adc: [-1.05, 18, 9], num: [-1.45, 19, 7], gate: [-3.75, 18, 7], spoil: [-6.2, 19, 9], mem: [-2.6, 17, 7], cpu: [-0.55, 21, 14], dal: [0, 18, 7], wire: [-2.35, 28, 8], bay: [0, 52, 44], net: [0, 1, 1], vote: [-4.0, 24, 9] };
function setMode(m, t, view) {
  if (m === 'net') needNet(); for (const k in LG) LG[k].visible = k === m; placeAC(m); if (m !== S.mode || !t) CP.reset(); S.mode = m; if (m === 'cpu' && t) CP.prev = { reg: S.ias, ram: S.ias, diff: S.ias - R.VMIN, out: S.ias < R.VMIN ? 1 : 0 }; if (m === 'wire') WI.fresh();
  const f = FL0[m]; FLOOR.put(f[0], f[1], f[2], m !== 'net'); const big = m === 'bay'; keyL.position.set(big ? -20 : -5, big ? 40 : 13, big ? 26 : 10); keyL.target.position.set(0, 0, 0); keyL.target.updateMatrixWorld(); buildViews(); setTime(t || 0); go(view || 'all'); changed();
}

/* ---------- Kameras ---------- */
const VIEWS = {
  adc: [['all', 'Converter', 'All'], ['bits', 'Bits', 'Bits']], num: [['all', 'All bits', 'All']], gate: [['all', 'Gate and switches', 'Both'], ['gate', 'Gate', 'Gate'], ['sw', 'Switches', 'Switches']], spoil: [['all', 'Circuit and aircraft', 'All'], ['ac', 'Aircraft', 'Aircraft'], ['log', 'Circuit', 'Circuit']], mem: [['all', 'Memory cell', 'All']],
  cpu: [['all', 'Whole computer', 'All'], ['cpu', 'Processor', 'CPU'], ['mem', 'Memory', 'Memory'], ['io', 'Input and output', 'In/out']], dal: [['all', 'All levels', 'All'], ['a', 'Level A', 'A'], ['e', 'Level E', 'E']],
  wire: [['all', 'Whole bus', 'All'], ['word', 'Word', 'Word'], ['cable', 'Cable', 'Cable'], ['rx', 'Display', 'Display']], bay: [['bay', 'Avionics bay', 'Bay'], ['nose', 'Nose', 'Nose'], ['fc', 'Flight controls', 'Controls'], ['fcb', 'Their computers', 'ELAC/SEC']],
  net: [['all', 'Whole aircraft', 'All'], ['top', 'From above', 'Top'], ['front', 'Front', 'Front'], ['tail', 'Tail', 'Tail']], vote: [['all', 'Computers and elevator', 'All'], ['comp', 'Computers', 'Computers'], ['elev', 'Elevator', 'Elevator']],
};
const TAB = { dig: ['adc', 'num', 'gate', 'spoil', 'mem'], comp: ['cpu', 'dal'], bus: ['bay', 'wire', 'net'], vote: ['vote'] };
function buildViews() {
  const seg = $('#camSeg'); if (seg._k === S.mode) return; seg._k = S.mode; seg.hidden = VIEWS[S.mode].length < 2;
  seg.innerHTML = VIEWS[S.mode].map(([v, w, s]) => `<button type="button" data-v="${v}"><span class="w">${w}</span><span class="s">${s}</span></button>`).join(''); seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { go(b.dataset.v); syncUi(); }));
}
// Freie Fläche im Bild neben Wertekarte, Knöpfen und Zeitleiste: das Bild rückt in ihre Mitte (setViewOffset)
const phone = () => matchMedia('(max-width:820px)').matches;
function free() {
  const W = Math.max(1, stage.clientWidth), H = Math.max(1, stage.clientHeight), ph = phone(), hud = !document.body.classList.contains('ar-fk-nov'), b = ph ? 46 : Math.min(130, $('#camSeg').offsetHeight + 28), c = CAM[S.mode][S.view], q = c ? c[6] / c[7] : 1.5, size = (r, t) => Math.min((W - r - 16) / q, H - t - b);
  let r = 0, t = ph ? (hud ? Math.min(150, H * 0.34) : 46) : 52; if (hud && !ph) { const under = Math.min(H * 0.34, $('#hud').offsetHeight + 62); if (size(268, 52) >= size(0, under)) r = 268; else t = under; }   // Karte daneben oder darüber: was mehr Platz lässt
  return { W, H, w: Math.max(120, W - r - 16), h: Math.max(90, H - t - b), x: r / 2, y: (b - t) / 2 };
}
const off = { x: null, y: 0, w: 0, h: 0 };
function shift(dt) {
  const F = free(), k = off.x === null || !dt ? 1 : 1 - Math.exp(-dt / 0.18), x = off.x === null ? F.x : off.x + (F.x - off.x) * k, y = off.x === null ? F.y : off.y + (F.y - off.y) * k; if (Math.abs(x - off.x) < 0.2 && Math.abs(y - off.y) < 0.2 && off.x !== null && off.w === F.W && off.h === F.H) return;
  Object.assign(off, { x, y, w: F.W, h: F.H }); camera.setViewOffset(F.W, F.H, x, y, F.W, F.H);
}
// x, y, z: Ziel; d: Richtung zur Kamera; w, h: was ins Bild muss
const CAM = {
  adc: { all: [0, 2.0, 0.6, 0.12, 0.22, 1, 15.6, 8.0], bits: [0, 0.6, 2.2, 0, 0.25, 1, 9, 4] }, num: { all: [0, 2.0, 0, 0.05, 0.16, 1, 14.8, 8.0] },
  gate: { all: [0, 0.45, 0, 0.1, 0.1, 1, 14.0, 8.6], gate: [0, 2.5, 0, 0.12, 0.12, 1, 13.4, 4.2], sw: [0, -1.75, 0, 0.1, 0.12, 1, 13.6, 4.2] }, spoil: { all: [0, -0.7, -0.5, 0.06, 0.12, 1, 16.0, 13.0], ac: [1.2, 3.2, -1.8, 0.05, 0.42, 1, 8.5, 5.0], log: [0, -1.9, 0, 0.08, 0.08, 1, 15.6, 8.8] }, mem: { all: [0, 0.6, 0, 0.1, 0.12, 1, 15.0, 7.0] },
  cpu: { all: [0, 0, 0.35, 0.0, 1.25, 1, 15.4, 10.6], cpu: [0, 0.3, 0, 0, 1.6, 1, 6.4, 7.2], mem: [-4.7, 0.3, -0.1, 0, 1.5, 1, 5.2, 7.8], io: [4.7, 0.3, -0.1, 0, 1.5, 1, 5.2, 7.8] }, dal: { all: [0, 2.1, 0, 0.08, 0.2, 1, 15.2, 5.8], a: [-5.8, 2.3, 0, 0.3, 0.2, 1, 4.4, 5.6], e: [5.8, 0.8, 0, -0.1, 0.2, 1, 4.4, 3.0] },
  wire: { all: [0.1, 0.4, 0, 0.06, 0.16, 1, 23.6, 7.0], word: [0, 1.5, 0, 0.04, 0.1, 1, 16.0, 4.4], cable: [0, -0.9, 0, 0.35, 0.4, 1, 12, 3.4], rx: [9.7, -0.2, 0, -0.2, 0.1, 1, 5, 4.4] },
  bay: { bay: [14.4, 2.35, 0, 0.5, 0.5, 1, 3.6, 1.7], nose: [15.6, 2.9, 0, 0.35, 0.4, 1, 8.0, 3.6], fc: [-1, 3.4, 0, -0.75, 0.75, 1, 46, 24], fcb: [14.4, 2.35, 0, -0.45, 0.6, 1, 3.8, 1.8] },
  net: { all: [0, 0.5, 0, 0.35, 0.42, 1, 60, 24], top: [0, 0, 0, 0.0, 1.6, 1, 62, 20], front: [22, 0, 0, 0.35, 0.6, 1, 22, 9], tail: [-20, 0.8, 0, -0.25, 0.5, 1, 22, 9] }, vote: { all: [0.6, -0.1, 0, 0.05, 0.14, 1, 21.4, 8.8], comp: [-3.0, 0, 0, 0.05, 0.12, 1, 13.0, 8.4], elev: [5.9, -1.3, 1.4, -0.3, 0.5, 1, 6.4, 3.8] },
};
CAM.bay.all = CAM.bay.bay;
function camPose(id) { const c = CAM[S.mode][id], F = free(), tn = Math.tan(camera.fov / 2 * DEG) / F.H, k = Math.max(c[7] / 2 / tn / F.h, c[6] / 2 / tn / F.w), t = V(c[0], c[1], c[2]); return { t, p: t.clone().addScaledVector(V(c[3], c[4], c[5]).normalize(), k) }; }
let tw = null, lastMode = '';
function go(id, instant) {
  const L = VIEWS[S.mode].map(v => v[0]); if (L.indexOf(id) < 0) id = L[0]; S.view = id; const fresh = lastMode !== S.mode; lastMode = S.mode; const near = S.mode === 'bay' && id !== 'fc'; camera.near = near ? 0.05 : 0.2; camera.updateProjectionMatrix();
  $$('#camSeg [data-v]').forEach(b => { const on = b.dataset.v === id; b.setAttribute('aria-pressed', on); if (on && b.parentNode.scrollWidth > b.parentNode.clientWidth) b.parentNode.scrollLeft = b.offsetLeft - 20; }); const c = camPose(id); renderer.shadowMap.needsUpdate = true;
  if (instant || fresh || matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(c.p); controls.target.copy(c.t); controls.update(); tw = null; return; } tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: c.p, t1: c.t, s: performance.now(), d: 1000 };
}

/* ---------- Beschriftungen ---------- */
const at = (m, ...v) => () => S.mode === m && (!v.length || v.includes(S.view)), W3 = (x, y, z) => { const p = V(x, y, z); return () => p; };
label('Analogue signal', 'any value', K.amber, () => V(-3.4, R.sig(S.sig, AD.clock - R.WIN * 0.76) / 2 + 0.15, 0.1), at('adc', 'all'), 1); label('Digital value', 'only steps', K.blue, () => V(3.6, R.adc(R.sig(S.sig, Math.floor((AD.clock - R.WIN * 0.22) * S.fs) / S.fs), S.bits).v / 2 + 0.1, 1), at('adc', 'all'), 1); label('Bits now', '', K.blue, () => V(-S.bits * 0.46 - 0.5, 0.45, 2.5), at('adc'), 3);
label('Gate', '', '#1d6fe0', W3(0.2, 3.85, 0), at('gate', 'all', 'gate'), 1); label('The same with switches', '', '#f2b01c', W3(0, 0.12, -0.4), at('gate', 'all', 'sw'), 1); label('Output', '', K.on, W3(5.5, 3.2, 0), at('gate', 'all', 'gate'), 2);
label('Both on ground', '', K.blue, W3(-2.4, 1.5, 0), at('spoil', 'all', 'log'), 2); label('Armed and idle', '', K.blue, W3(-2.4, -1.8, 0), at('spoil', 'all', 'log'), 2); label('or reverse', '', K.violet, W3(0.9, -2.3, 0), at('spoil', 'all', 'log'), 2); label('Extend', '', K.on, W3(6.6, -0.6, 0), at('spoil', 'all', 'log'), 1);
label('Stored bit', '', '#ff9d1c', W3(3.4, 2.25, 0), at('mem'), 1); label('Crossed wires', '', K.on, W3(0.1, 0.75, 0), at('mem'), 1);
label('Processor', 'CPU, lid removed', '#7c3aed', W3(0, 0.4, -3.3), at('cpu', 'all', 'cpu'), 1); label('ROM', 'keeps its content', K.amber, W3(-4.7, 0.5, -3.9), at('cpu', 'all', 'mem'), 1); label('RAM', 'empty without power', K.blue, W3(-4.7, 0.5, 0.95), at('cpu', 'all', 'mem'), 2); label('Input', '', K.teal, W3(4.7, 0.5, -3.6), at('cpu', 'all', 'io'), 2); label('Output', '', K.violet, W3(4.7, 0.5, 0.95), at('cpu', 'all', 'io'), 2); label('Data bus', 'shared by all', '#c99a3c', W3(3.0, 0.1, 0.3), at('cpu', 'all', 'io'), 3);
R.DAL.forEach((d, i) => { label('Level ' + d[0], `${d[1]}, ${d[3] || 'no'} objectives`, ['#c8283c', '#e0701c', '#d9a514', '#2b8a5a', '#7f8ea3'][i], W3(DL.X(i), 1.15 + d[3] * 0.05, 0), () => S.mode === 'dal' && (S.view === 'all' || (S.view === 'a' && i === 0) || (S.view === 'e' && i === 4)), i + 1).d.setAttribute('data-ar-keep', ''); });
label('Transmitter', 'ADIRU 1', '#12964f', W3(-9.4, 1.1, 0), at('wire', 'all'), 1); label('Receiver', 'display', '#5a6b80', W3(9.7, 1.9, 0), at('wire', 'all', 'rx'), 1); label('Twisted pair', 'inside a shield', '#e0364b', W3(0, -0.98, 0.1), at('wire', 'all', 'cable'), 2); label('Parity bit', '', '#c02a88', () => V(WI.X(32), 3.35, 0.2), at('wire', 'word'), 1);
const up = k => { const p = V(0, 0, 0); return () => BY && BY.u[k] ? p.copy(BY.u[k].p).setY(BY.u[k].p.y + 0.12) : p; }, bus = k => () => S.mode === 'bay' && ['bay', 'nose'].includes(S.view) && (S.src === k || (FEED[S.src] || []).includes(k));
for (const k of ['ADIRU 1', 'ADIRU 2', 'DMC 1', 'DMC 2', 'FMGC 1', 'FMGC 2', 'ELAC 1', 'ELAC 2', 'FAC 1', 'FAC 2', 'ATC 1', 'ATC 2', 'RA 1', 'FWC 1', 'MMR 1']) { const o = label(k, '', K.blue, up(k), bus(k), 1); o.d.setAttribute('data-ar-keep', ''); o.pc = k; }
for (const k of ['ELAC 1', 'ELAC 2', 'SEC 1', 'SEC 2', 'SEC 3', 'FAC 1', 'FAC 2']) label(k, '', TYPC[k.split(' ')[0]], up(k), at('bay', 'fcb'), 2).d.setAttribute('data-ar-keep', '');
label('Displays', '', '#1d9bf0', () => BY ? BY.disp.clone().add(V(0, 0.3, 0)) : V(0, 0, 0), () => S.mode === 'bay' && S.view === 'nose' && S.src === 'DMC 1', 1).d.setAttribute('data-ar-keep', '');
const SU = [['Elevators', 'elev', () => AC.H[1].pt(3.4, 0.6, 1)], ['Ailerons', 'ail', () => AC.W[1].pt(14.6, 0.7, 1)], ['Spoilers', 'spoil', () => AC.W[1].pt(8.5, 0.7, 1)], ['Rudder', 'rud', () => V(-20.0, 9.6, 0)]].map(([n, k, p]) => { const o = label(n, '', K.blue, () => AC ? p() : V(0, 0, 0), at('bay', 'fc'), 1); o.k = k; o.n = n; o.d.setAttribute('data-ar-keep', ''); return o; });
for (const [k, x, y, z] of [['Displays', 30, 1.7, 0], ['Computers', 24.2, -0.6, 0], ['Left wing', 2, 0.1, -8], ['Right wing', 2, 0.1, 8], ['Landing gear', -4.5, -1.0, 0], ['Tail', -25, 2.3, 0]]) label(k, '', '#8fd0ff', W3(x, y, z), at('net'), k === 'Displays' ? 1 : 3); label('Switch A2', '', K.blue, W3(10, 1.0, -1.5), at('net'), 2); label('Switch', 'passes messages on', K.amber, W3(-6, 1.0, 1.5), at('net', 'all', 'front'), 2);
label('Output', 'to the elevator', K.on, W3(2.1, 1.3, 0.6), at('vote', 'all', 'comp'), 2);

/* ---------- Werte oben rechts ---------- */
const hudTab = $('#hudTab'), row = (n, a, bad, mi) => `<tr${mi ? ' class="mi"' : ''}><td>${n}</td><td class="${bad ? 'bad' : 'ok'}">${a}</td></tr>`;
function truth(g) { const n = R.GATES[g].n, r = R.rows(g); return `<tr><th>${n === 1 ? 'A' : 'A &nbsp; B'}</th><th>${g}</th></tr>` + r.map(q => { const on = q[0] === S.a && (n === 1 || q[1] === S.b); return `<tr class="${on ? 'cur' : ''}"><td>${q.slice(0, n).join(' &nbsp; ')}</td><td class="ok">${q[n]}</td></tr>`; }).join(''); }
const FN = { ok: 'none' };
function hudHtml() {
  const m = S.mode;
  if (m === 'adc') { const c = AD.last || R.adc(5, S.bits); return row('Signal', f1(AD.v || 5) + ' V') + row('Stored value', f1(c.v) + ' V') + row('Bits', S.bits + ' = ' + fmt(c.n) + ' steps') + row('One step', c.step >= 0.1 ? c.step.toFixed(2) + ' V' : (c.step * 1000).toFixed(c.step < 0.01 ? 1 : 0) + ' mV', 0, 1) + row('Samples', (S.fs < 2 ? f1(S.fs) : S.fs) + ' per second') + (S.sig === 'wave' ? row('Seen as', R.alias(1, S.fs) < 0.99 ? 'one swing in ' + Math.round(1 / R.alias(1, S.fs)) + ' s' : 'one swing in 1 s', R.alias(1, S.fs) < 0.99) : ''); }
  if (m === 'num') return row('Decimal', S.num) + row('Binary', R.bin(S.num, 8).replace(/(....)/, '$1 ')) + row('Hexadecimal', R.hex(S.num)) + row('BCD', R.bcd(S.num));
  if (m === 'gate') return truth(S.gate); if (m === 'mem') return row('Fault signal', S.set > 0 ? 1 : 0) + row('Reset signal', S.rst > 0 ? 1 : 0) + row('Stored bit', S.q); if (m === 'spoil') { const r = R.spoiler(S.sp); return row('Both gears on ground', r.g ? 'yes' : 'no') + row('Armed and idle', r.a ? 'yes' : 'no') + row('… or reverse', r.o ? 'yes' : 'no') + row('Spoilers', r.out ? 'extended' : 'retracted'); }
  if (m === 'cpu') { const c = CP.now || {}; return row('Phase', S.power ? c.phase : 'no power', !S.power) + row('Line', S.power ? (c.pc + 1) + ' of ' + R.PROG.length : '–') + row('Airspeed', S.ias + ' kt', S.ias < R.VMIN) + row('Warning', c.out ? 'on' : 'off', c.out); }
  if (m === 'dal') return `<tr><th>Failure is</th><th>Per hour</th></tr>` + R.DAL.slice(0, 4).map(d => row(d[0] + ' · ' + d[1], '≤ ' + d[2])).join('');
  if (m === 'wire') { const d = WI.rx || R.receive(S.par, WI.word()), n = R.ones(WI.w || WI.word()); return row('Label', d.label + ' octal', d.act === 'ignore') + row('Data', fmt(d.v) + ' ' + R.PAR[S.par].unit) + row('Status', R.SSM[d.ssm][2], d.ssm !== 'ok') + row('Number of ones', n + (d.parity ? ', odd' : ', even'), !d.parity) + row('Receiver', { show: 'accepts', reject: 'rejects', flag: 'shows a flag', ignore: 'wrong label' }[d.act], d.act !== 'show'); }
  if (m === 'bay') { if (S.view === 'fc' || S.view === 'fcb') { const f = R.fctl(S.dead); return row('Elevators', f.elev || 'lost', !f.elev) + row('Ailerons', f.ail || 'lost', !f.ail) + row('Spoilers', f.spoil.length ? 'SEC ' + f.spoil.map(x => x.slice(-1)).join(', ') : 'lost', !f.spoil.length) + row('Rudder functions', f.rud || 'lost', !f.rud); } return row('Sends', S.src) + row('Listen here', FEED[S.src].length) + row('Limit', S.src === 'DMC 1' ? 'own link' : '20 receivers') + row('Direction', 'one way'); }
  if (m === 'net') { const s = NW.st; return row('Network A', S.cutA ? 'failed' : S.swA ? 'switch A2 failed' : 'works', S.cutA || S.swA) + row('Network B', S.cutB ? 'failed' : 'works', S.cutB) + row('Messages arriving', (s.got || 0) + ' of ' + (s.tot || 4), s.got < s.tot) + row('Speed', '100 Mbit/s'); }
  const r = VO.r || R.vote(S.n, S.faults, S.bug, S.same); return row('Demand', R.CMD + '°') + row('Output', r.out === null ? 'none' : f1(r.out) + '°', r.out === null || r.state === 'wrong') + row('State', { ok: 'normal', reduced: 'works, less reserve', passive: 'switched off', lost: 'no output', wrong: 'wrong, unnoticed' }[r.state], !/ok|reduced/.test(r.state)) + row('Behaviour', { 1: 'no protection', 2: 'fail-passive', 3: 'fail-operational', cm: 'fail-operational' }[S.n], S.n === 1);
}
const HT = { adc: 'A/D converter', num: 'One byte', gate: 'Truth table', spoil: 'Ground spoilers', mem: 'Flip-flop', cpu: 'Computer', dal: 'Allowed probability', wire: 'ARINC 429 word', bay: 'A321neo', net: 'A350, AFDX', vote: 'Elevator control' };
function setHtml(e, h) { if (e._h !== h) { e._h = h; e.innerHTML = h; } }
const setOut = (id, v) => { const e = $(id); if (e && e.textContent !== String(v)) e.textContent = v; };

/* ---------- Ansage oben links ---------- */
const callEl = $('#call');
function updCall() {
  let c = null; const m = S.mode;
  if (m === 'adc' && S.sig === 'wave' && S.fs < 2) c = ['red', 'Aliasing', 'A wave that does not exist']; else if (m === 'num' && NU.wrap > 0) c = ['red', 'Overflow', '255 + 1 = 0']; else if (m === 'mem') c = S.set > 0 ? ['red', 'Signal', 'Fault occurs'] : S.rst > 0 ? ['blue', 'Signal', 'Reset'] : S.q ? ['amber', 'Signal is gone', 'The light stays on'] : null;
  else if (m === 'spoil') { const r = R.spoiler(S.sp); c = r.out ? ['green', 'All conditions met', 'Spoilers extend'] : ['grey', 'Spoilers stay in', !r.g ? (S.sp.gl || S.sp.gr ? 'Only one gear down' : 'Not on the ground') : 'Not armed and idle, no reverse']; }
  else if (m === 'cpu') { const n = CP.now; if (!S.power) c = ['red', 'No power', 'RAM is empty']; else if (n && n.pc >= 0) c = [{ fetch: 'blue', decode: 'grey', execute: 'amber' }[n.phase], n.phase, n.phase === 'fetch' ? 'Line ' + (n.pc + 1) + ' from ROM' : n.phase === 'decode' ? 'Control unit reads it' : R.PROG[n.pc].say]; }
  else if (m === 'wire') { const d = WI.rx; if (d && d.act === 'reject') c = ['red', 'Parity error', 'Word rejected']; else if (d && d.act === 'flag') c = ['red', R.SSM[d.ssm][2], 'Value removed']; else if (d && d.act === 'ignore') c = ['red', 'Wrong label', 'Taken for other data']; else if (S.flip.length) c = ['red', 'Error not found', 'Wrong value shown']; }
  else if (m === 'bay' && (S.view === 'fc' || S.view === 'fcb')) { const f = R.fctl(S.dead); if (S.dead.length) c = f.ail ? ['green', 'Next computer takes over', 'Elevators: ' + (f.elev || 'lost')] : ['amber', 'Ailerons lost', f.spoil.length ? 'Roll with the spoilers' : 'Roll control lost']; }
  else if (m === 'net') { if (S.cutA && S.cutB) c = ['red', 'Both networks failed', 'No messages']; else if (S.cutA || S.swA || S.cutB) c = ['green', S.cutA ? 'Network A failed' : S.cutB ? 'Network B failed' : 'Switch A2 failed', 'The other copy arrives']; }
  else if (m === 'vote' && VO.r) { const s = VO.r.state, all = VO.r.ch.every(x => x.dead); c = s === 'wrong' ? ['red', 'Wrong output', 'Nobody notices'] : s === 'reduced' ? ['green', 'One failure', 'The work goes on'] : s === 'passive' ? (all ? ['red', 'Common mode failure', 'All computers fail together'] : ['amber', 'Computers disagree', 'System switches off']) : s === 'lost' ? ['red', 'No output', 'Computer failed'] : null; if (S.n === 'cm' && s === 'reduced') c = ['green', VO.r.on ? 'Computer 1 is off' : 'Computer 2 is off', VO.r.on ? 'Computer 2 takes over' : 'Computer 1 goes on']; }
  const key = c ? c.join('|') : ''; if (callEl._k === key) return; callEl._k = key; callEl.className = c ? 'on ' + c[0] : ''; callEl.innerHTML = c ? `<small>${c[1]}</small><b>${c[2]}</b>` : '';
}

/* ---------- Handeln: Knöpfe der Lektionen, des Menüs und Teile im Bild ---------- */
const SPS = { air: [0, 0, 1, 1, 0], one: [1, 0, 1, 1, 0], both: [1, 1, 1, 1, 0], rev: [1, 1, 0, 0, 1] }, spsKey = () => ['gl', 'gr', 'arm', 'idle', 'rev'].map(k => S.sp[k]).join();
const FSET = { '': [], hard: [[0, 'hard']], two: [[0, 'hard'], [1, 'hard2']], mon: [[1, 'hard']], both: [[0, 'hard'], [2, 'hard']] };
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), to = (m, w) => { if (S.mode !== m) setMode(m, 0, w); };
  if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { go(v); syncUi(); return; }
  if (k === 'mode') { S.play = true; setMode(v, 0); } else if (k === 't') { if (!runT()) to('cpu'); setTime(+v); S.play = +v === 0; } else if (k === 'play') { S.play = v === '1'; if (S.mode === 'num') S.count = S.play; }
  else if (k === 'bits') { to('adc'); S.bits = +v; } else if (k === 'fs') { to('adc'); S.fs = +v; } else if (k === 'sig') { to('adc'); S.sig = v; } else if (k === 'num') { to('num'); S.num = +v; }
  else if (k === 'cnt') { to('num'); S.num = +v; S.count = S.play = true; } else if (k === 'gate') { to('gate'); S.gate = v; } else if (k === 'ab') { S.a = +v[0]; S.b = +v[1]; } else if (k === 'sp') S.sp[v] = 1 - S.sp[v]; else if (k === 'sps') { to('spoil'); ['gl', 'gr', 'arm', 'idle', 'rev'].forEach((q, j) => { S.sp[q] = SPS[v][j]; }); }
  else if (k === 'set') { to('mem'); S.set = 0.8; S.rst = 0; } else if (k === 'rst') { to('mem'); S.rst = 0.8; S.set = 0; } else if (k === 'ias') { to('cpu'); S.ias = +v; if (S.t > R.STEP) { S.t = 0; CP.reset(); } S.play = true; } else if (k === 'pow') { to('cpu'); S.power = v === '1'; CP.reset(); S.t = 0; S.play = true; }
  else if (k === 'src') { to('bay', 'bay'); S.src = v; if (v === 'DMC 1') go('nose'); else if (S.view !== 'bay') go('bay'); } else if (k === 'pc') { if (S.view === 'fc' || S.view === 'fcb') { if (/^(ELAC|SEC|FAC)/.test(v)) S.dead = S.dead.includes(v) ? S.dead.filter(x => x !== v) : S.dead.concat(v); } else if (FEED[v]) S.src = v; } else if (k === 'dead') { to('bay', 'fc'); if (S.view !== 'fc' && S.view !== 'fcb') go('fc'); S.dead = v ? v.split(',') : []; }
  else if (k === 'val') { const [p, n] = v.split(':'); to('wire'); S.par = p; S.val = +n; S.flip = []; S.t = 0; S.play = true; } else if (k === 'ssm') { to('wire'); S.ssm = v; S.flip = []; S.t = 0; S.play = true; } else if (k === 'flips') { to('wire'); S.flip = v ? v.split(',').map(Number) : []; S.t = 24; S.play = true; } else if (k === 'flip') { const b = +v; S.flip = S.flip.includes(b) ? S.flip.filter(x => x !== b) : S.flip.concat(b); }
  else if (k === 'net') { to('net'); const same = v === 'sw' && S.swA; S.swA = v === 'sw' && !same; S.cutA = v === 'a' || v === 'ab'; S.cutB = v === 'ab'; }
  else if (k === 'n') { to('vote'); S.n = v === 'cm' ? 'cm' : +v; S.faults = []; S.bug = false; } else if (k === 'f') { to('vote'); S.bug = false; S.faults = FSET[v].map(q => q.slice()); } else if (k === 'vf') { const q = +v; S.bug = false; S.faults = S.faults.some(x => x[0] === q) ? S.faults.filter(x => x[0] !== q) : S.faults.concat([[q, S.faults.length ? 'hard2' : 'hard']]); } else if (k === 'sw') { to('vote'); S.same = v === 'same'; S.bug = false; S.faults = []; } else if (k === 'bug') { to('vote'); S.faults = []; S.bug = v === '1'; }
  changed(); syncUi();
}
function isActive(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), near = (a, b) => Math.abs(a - b) < 0.01;
  switch (k) {
    case 'view': return S.view === v; case 'mode': return S.mode === v; case 'play': return (S.mode === 'num' ? S.count && S.play : S.play) === (v === '1'); case 'bits': return S.bits === +v; case 'fs': return near(S.fs, +v); case 'sig': return S.sig === v; case 'num': return !S.count && S.num === +v; case 'gate': return S.gate === v; case 'ab': return S.a === +v[0] && (S.b === +v[1] || R.GATES[S.gate].n === 1);
    case 'sps': return spsKey() === SPS[v].join(); case 'set': return S.set > 0; case 'rst': return S.rst > 0; case 'ias': return S.ias === +v; case 'pow': return S.power === (v === '1'); case 'src': return S.mode === 'bay' && S.src === v; case 'dead': return S.dead.join() === v; case 'val': return S.mode === 'wire' && S.par + ':' + S.val === v && !S.flip.length; case 'ssm': return S.ssm === v; case 'flips': return S.flip.join() === v;
    case 'net': return ({ ok: !S.cutA && !S.cutB && !S.swA, sw: S.swA, a: S.cutA && !S.cutB, ab: S.cutA && S.cutB })[v]; case 'n': return S.mode === 'vote' && String(S.n) === v; case 'f': return !S.bug && JSON.stringify(S.faults) === JSON.stringify(FSET[v]); case 'sw': return S.same === (v === 'same'); case 'bug': return S.bug === (v === '1');
  } return false;
}
$$('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
const slide = (id, fn) => $(id + 'Sl').addEventListener('input', e => { fn(+e.target.value); changed(); syncUi(); });
slide('#fs', v => { S.fs = v; }); slide('#bt', v => { S.bits = v; }); slide('#ia', v => { S.ias = v; }); slide('#va', v => { S.val = v; S.flip = []; });
$('#lblBtn').addEventListener('change', e => { S.labels = e.target.checked; });
const PLAY_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', PAUSE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
function togglePlay() { S.play = !S.play; syncUi(); } $('#playBtn').addEventListener('click', togglePlay); $('#restartBtn').addEventListener('click', () => { CP.reset(); setTime(0); S.play = true; syncUi(); });
const tSl = $('#tSl'); tSl.addEventListener('input', () => { S.play = false; setTime(+tSl.value); syncUi(); });
document.addEventListener('keydown', e => { if (/INPUT|BUTTON|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === ' ') { togglePlay(); e.preventDefault(); } else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && runT()) { S.play = false; setTime(S.t + (e.key === 'ArrowRight' ? 1 : -1) * 0.5); syncUi(); e.preventDefault(); } });
/* Teile im Bild antippen */
const ray = new T.Raycaster(), P2 = new T.Vector2(); let dn = null;
function hit(e) { const b = cv.getBoundingClientRect(); P2.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(P2, camera); const L = PICK.filter(p => seen(p.o)); let best = null, d = 1e9; for (const p of L) { const h = ray.intersectObject(p.o, true); if (h.length && h[0].distance < d) { d = h[0].distance; best = p; } } return best; }
cv.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY, performance.now()]; }); cv.addEventListener('pointerup', e => { if (!dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 7 || performance.now() - dn[2] > 600) return; const p = hit(e); if (p) { p.act(); changed(); syncUi(); } });
let hovT = 0; cv.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons || performance.now() - hovT < 60) return; hovT = performance.now(); cv.style.cursor = hit(e) ? 'pointer' : ''; });

const good = s => `<span class="good">${s}</span>`, bad = s => `<span class="bad">${s}</span>`;
function syncUi() {
  const m = S.mode; $$('[data-act]').forEach(b => b.setAttribute('aria-pressed', isActive(b.dataset.act))); $$('#camSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.view)); $$('[data-for]').forEach(b => { b.hidden = !b.dataset.for.split(' ').includes(m); });
  const fc = m === 'bay' && (S.view === 'fc' || S.view === 'fcb'); $('#srcBox').hidden = m !== 'bay' || fc; $('#fcBox').hidden = !fc; for (const [id, v, o] of [['#fs', S.fs, (S.fs < 2 ? f1(S.fs) : S.fs) + ' per second'], ['#bt', S.bits, S.bits + ' bits'], ['#ia', S.ias, S.ias + ' kt'], ['#va', S.val, fmt(S.val) + ' ' + R.PAR[S.par].unit]]) { const e = $(id + 'Sl'); if (id === '#va') { const p = R.PAR[S.par]; e.min = p.min; e.max = p.max; e.step = S.par === 'ias' ? 1 : 100; } if (document.activeElement !== e) e.value = v; setOut(id + 'Out', o); }
  setHtml($('#digOut'), { adc: `<b>${S.bits} bits</b> give ${fmt(Math.pow(2, S.bits))} steps.`, num: `<b>${S.num}</b> = ${R.bin(S.num, 8)} binary = ${R.hex(S.num)} hexadecimal.`, gate: `<b>${S.gate}</b>: ${R.GATES[S.gate].say}.`, spoil: 'Both gears down <b>AND</b> ((armed <b>AND</b> idle) <b>OR</b> reverse).', mem: 'Two NOR gates hold <b>one bit</b>.' }[m] || '');
  if (m === 'vote') { const r = R.vote(S.n, S.faults, S.bug, S.same); setHtml($('#voOut'), { ok: good('Normal.') + ' All channels agree.', reduced: good('The system still works.') + ' One more failure and the reserve is gone.', passive: bad('Switched off.') + (r.ch.every(c => c.dead) ? ' All channels failed together.' : ' The channels disagree and nobody knows who is right.'), wrong: bad('Wrong output.') + ' There is nothing to compare with.', lost: bad('No output.') }[r.state]); }
  const T0 = runT(), run = T0 || PLAYS[m]; $('#timebar').hidden = !run; $('#timebar').classList.toggle('mini', !T0); stage.classList.toggle('ar-has-time', !!run); tSl.max = T0 || 1; tSl.value = S.t; const pb = $('#playBtn'); pb.innerHTML = S.play ? PAUSE_I : PLAY_I; pb.setAttribute('aria-label', S.play ? 'Pause' : 'Play'); $('#lblBtn').checked = S.labels;
  setOut('#hudT', m === 'bay' && fc ? 'Who moves what' : HT[m]); if (LES) LES.refresh(); uiDirty = true;
}
function buildInfo() { const sp = [['Values with n bits', '2ⁿ'], ['One byte', '8 bits'], ['ARINC 429 word', '32 bits'], ['ARINC 429 speed', '12.5 or 100 kbit/s'], ['ARINC 429 receivers', 'up to 20'], ['AFDX speed', '100 Mbit/s'], ['Catastrophic failure', '≤ 10⁻⁹ per hour'], ['Software document', 'DO-178C, ED-12C']]; $('#specs').innerHTML = sp.map(([a, b]) => `<li><b>${b}</b><span>${a}</span></li>`).join(''); }

/* ---------- Bild ---------- */
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const a = camera.aspect; off.x = null; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (Math.abs(a - w / h) > 0.08 && lastMode) go(S.view, true); uiDirty = true; }
window.addEventListener('resize', resize); new MutationObserver(() => { applyTheme(); changed(); syncUi(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyTheme(); changed(); });
new MutationObserver(() => { const n = document.body.classList.contains('ar-fk-nov'); if (n !== resize.nov) { resize.nov = n; if (lastMode && !tw) { go(S.view); } } }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
const STEPF = { adc: AD, num: NU, gate: GT, spoil: SP, mem: ME, cpu: CP, dal: DL, wire: WI, vote: VO }; let last = performance.now(), lastUi = 0, hold = false, shT = 0;
function frame(now, dt) {
  const m = S.mode, d = S.play ? dt : 0; if (S.play && runT()) { S.t += dt * (m === 'wire' ? 5 : 1); if (S.t >= runT()) S.t %= runT(); }
  if (tw) { const u = clamp((now - tw.s) / tw.d, 0, 1), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (u >= 1) tw = null; camera.lookAt(controls.target); } else controls.update(); shift(dt);
  const q0 = S.q, s0 = S.set + S.rst; if (m === 'bay') BY.step(dt); else if (m === 'net') NW.step(d); else STEPF[m].step(m === 'adc' ? d : dt); stepToggles(dt); stepWires(dt); if (m === 'mem' && (q0 !== S.q || (s0 > 0) !== (S.set + S.rst > 0))) syncUi();
  shT += dt; if (shT > 0.08 && m !== 'dal' && m !== 'net') { shT = 0; renderer.shadowMap.needsUpdate = true; }
  if (now - lastUi > 120 || uiDirty) { lastUi = now; uiDirty = false; setHtml(hudTab, hudHtml()); setOut('#tOut', m === 'cpu' ? 'Line ' + (Math.floor(S.t / R.STEP) + 1) : S.t < 32 ? 'Bit ' + (Math.floor(S.t) + 1) : 'Pause'); if (document.activeElement !== tSl) tSl.value = S.t;
    if (m === 'bay') { for (const o of SU) { const f = R.fctl(S.dead)[o.k], l = Array.isArray(f) ? (f.length ? 'SEC ' + f.map(x => x.slice(-1)).join(', ') : 'lost') : f || 'lost'; setLabel(o, o.n, l); } for (const o of LB) if (o.pc) o.d.style.setProperty('--c', o.pc === S.src ? K.on : K.blue); } }
  renderer.render(scene, camera); updLabels(); updCall(); if (callEl.classList.contains('on')) $('#hint').classList.add('gone');
}
function tick(now) { requestAnimationFrame(tick); const dt = clamp((now - last) / 1000, 0, 0.1); last = now; if (!hold && !document.hidden) frame(now, dt); }

/* ---------- Start ---------- */
buildLessons(); buildInfo(); applyTheme(); setMode('adc', 0, 'all');
Rahmen.init({ onTab: n => { if (TAB[n] && !TAB[n].includes(S.mode)) { S.play = true; setMode(TAB[n][0], 0); } syncUi(); }, onLayout: resize });
resize(); go(S.view, true); syncUi(); $('#load').classList.add('done'); setTimeout(() => { $('#hint').classList.add('gone'); }, 9000); requestAnimationFrame(tick);
// Für Prüfungen: hold(true) hält die Schleife an, step(dt) zeichnet ein Bild
window.BUS3D = { S, R, act, go, setMode, setTime, syncUi, camera, controls, LESSONS, scene, renderer, LB, PICK, VO, WI, CP, NU, AD, get BY() { return BY; }, get NW() { return NW; }, get AC() { return AC; }, openLesson: (k, s) => LES.open(k, s || 0), hold: v => { hold = v; }, step: dt => { const n = performance.now(); if (tw) tw.s = n - 1e4; lastUi = 0; frame(n, dt || 0); } };
