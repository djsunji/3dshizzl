// Ablauf: Situation starten, Handgriffe der Crew, Sender einstellen, Systeme und das Spiel «Catch it».
let gm = null, msg = '', msgT = -1e9, LES = null;
const GAME = { log: [], n: 0 }, _w = V(0, 0, 0);
function say_(t) { msg = t; msgT = performance.now(); }
const phone = () => matchMedia('(max-width:820px)').matches;
function start(id, opt) {
  S.scn = id; S.opt = opt || {}; S.t = 0; S.play = true; msgT = -1e9; fl = newFlight(id, S.opt); if (S.opt.at) { let n = 0; while (!fl.end && fl.t < S.opt.at && n++ < 9000) step(fl, 0.2); fl.hold = 0; } S._cut = true; lastScr = lastSlow = 0; sigK = ''; updTrails(true); if (S._ui) { buildViews(); syncUi(); }
}
// Zustände zum Anschauen (Signale, Systeme): Flug bis in den passenden Zustand vorrechnen, dann steht die Rechnung still
function demo(st) { S.sig = st; start(st === 'ok' ? 'norm' : st === 'jam' ? 'jam' : 'jump', { at: st === 'ok' ? 60 : st === 'jam' ? 560 : 172 }); syK = ''; }
/* ---------- Reichweite ---------- */
const DIRW = { ship: V(-0.93, 0, -0.37).normalize(), van: V(0.71, 0, -0.71).normalize() };
function rxState() { const r = S.rx, t = TXS[r.tx], a = { x: t.x + DIRW[r.tx].x * r.d, z: t.z + DIRW[r.tx].z * r.d }, hm = r.alt * FT, see = los(t, t.h, a, hm), cn = see ? cn0(r.w, r.d) : cn0(0), js = see ? jamAt(r.w, r.d) - SAT_DBW : -99, hit = see && cn < CN_LOSS; return { a, see, cn, js, st: !hit ? 'ok' : r.kind }; }
const reachR = () => Math.min(jamRange(S.rx.w), horizon(S.rx.alt * FT, TXS[S.rx.tx].h));
function placeRx() { const q = rxState(); fl.x = q.a.x; fl.z = q.a.z; fl.h = S.rx.alt; fl.gps.st = q.st; fl.gps.cn = q.cn; fl.kind = q.see ? 'jam' : ''; fl.psi = S.rx.tx === 'van' ? 225 : 112; fl.bank = 0; fl.D = Object.assign({}, SC.norm, { kind: 'jam', rte: null, tf: 0 }); fl.conf = S.rx.tx === 'van' ? 5 : 0; fl.gp = fl.gear = S.rx.tx === 'van' ? 1 : 0; fl.gam = 0; }
function reach(o) { S.mode = 'reach'; const nt = o && o.tx && o.tx !== S.rx.tx; Object.assign(S.rx, o || {}); if (nt) Object.assign(S.rx, S.rx.tx === 'van' ? { w: o.w || 0.02, alt: o.alt || 1500, d: o.d || 1200 } : { w: o.w || 2000, alt: o.alt || 35000, d: o.d || 250000 }); if (!fl || fl.D.rte !== null || fl.id !== 'norm') start('norm', {}); placeRx(); lastTr = 0; updTrails(true); S.play = true; }
/* ---------- Spiel ---------- */
const GAMEL = ['jam', 'jump', 'drag', 'circ', 'norm'], rnd = Math.random; let lastG = [];
function newRound(id) {
  if (!id) { do id = GAMEL[Math.floor(rnd() * GAMEL.length)]; while (lastG.includes(id)); lastG = [id, ...lastG].slice(0, 2); }
  gm = { id, res: '', want: id === 'norm' ? 'ok' : id === 'jam' ? 'jam' : 'spoof' }; S.mode = 'game'; S.shown = false; S.gh = true; start(id, { delay: Math.round(rnd() * 60), clk: 1 }); fl.terr = 0;
}
const NAMES = { jam: 'jamming', spoof: 'spoofing', ok: 'normal' }, CUE = { jam: 'GPS was lost, and nothing was false. That is jamming.', jump: 'Clock, GPS altitude and ground speed were all wrong at once.', circ: 'GPS altitude, speed and time did not fit the flight.', drag: 'Clock and altitude looked right. Only IRS and VOR/DME disagreed with GPS.', norm: 'All sources agreed the whole time.' };
const onset = () => fl.tL === null ? 1e9 : fl.id === 'drag' ? fl.tL + 75 : fl.tL;
function gameHit(a) {
  if (!gm || gm.res) return; const on = onset(), T = Math.max(0, fl.t - on);
  if (gm.want !== 'ok' && fl.t < on) { gm.res = 'no'; gm.short = 'too early'; gm.txt = '<b>Too early</b>All sources still agreed at that moment.'; }
  else if (gm.want === a) { gm.res = 'yes'; gm.short = Math.round(T) + ' s'; gm.txt = `<b>Right: ${NAMES[a]}</b>Found after ${Math.round(T)} s of flight. ${CUE[gm.id]}`; }
  else if (gm.want === 'spoof' && a === 'jam' && fl.gps.st === 'jam') { gm.res = 'yes'; gm.short = 'jamming first'; gm.txt = '<b>Right so far: jamming</b>In this round the false signals follow a few seconds later. Jamming often comes first.'; }
  else { gm.res = 'no'; gm.short = 'was ' + NAMES[gm.want]; gm.txt = `<b>No, it was ${NAMES[gm.want]}</b>${CUE[gm.id]}`; }
  gameEnd();
}
function gameEnd() { S.shown = true; S.play = false; GAME.n++; GAME.log.unshift([gm.res, SC[gm.id].n, gm.short]); GAME.log.length = Math.min(6, GAME.log.length); updTrails(true); syncUi(); if (!far()) go(SC[gm.id].view); }
function gameStep() {
  if (!gm || gm.res) return; if (gm.id === 'norm' && fl.t > 420) { gm.res = 'yes'; gm.short = 'left alone'; gm.txt = '<b>Right, nothing was wrong</b>You watched, and you left it alone.'; gameEnd(); }
  else if (gm.id !== 'norm' && fl.t > onset() + (gm.id === 'drag' ? 420 : 260)) { gm.res = 'no'; gm.short = 'missed'; gm.txt = `<b>Missed: ${NAMES[gm.want]}</b>${CUE[gm.id]}`; gameEnd(); }
}
/* ---------- Ein Bildschritt ---------- */
const live = () => S.mode === 'fly' || S.mode === 'game';
function advance(dt) {
  if (!S.play || !fl || !live() || S.view === 'sig') return; if (fl.end) { S.play = false; uiDirty = true; return; }
  if (fl.hold > 0) fl.hold -= dt; const D = dt * S.slow * tfNow(fl), n = Math.max(1, Math.ceil(D / 0.2)); for (let i = 0; i < n; i++) step(fl, D / n); S.t += dt; if (S.mode === 'game') gameStep(); updTrails(!!fl.end);
}
/* ---------- Knöpfe ---------- */
const SAID = { 'gps:0': 'GPS taken out of the FMS', 'gps:1': 'GPS back in the FMS', 'clk:int': 'Clock runs by itself (INT)', 'clk:gps': 'Clock follows GPS', 'terr:0': 'Look-ahead terrain function off', 'terr:1': 'Look-ahead terrain function on', 'lat:hdg': 'Heading mode', 'lat:nav': 'NAV: follow the FMS' };
function atc() { const o = fl.offN || 0, a = Math.abs(o); return fl.D.app ? '«Roger. ILS runway 22 available.»' : fl.D.ground ? '«Roger, GNSS unreliable.»' : a < 1 ? '«Radar contact, on track.»' : `«You are ${f1(a)} NM ${o * (fl.D.west ? -1 : 1) > 0 ? 'south' : 'north'} of track.»`; }
function act(c) {
  const i = c.indexOf(':'), k = i < 0 ? c : c.slice(0, i), v = i < 0 ? '' : c.slice(i + 1);
  if (k === 'scn') { const [id, ...o] = v.split('+'), nw = id !== S.scn || S.mode !== 'fly'; S.mode = 'fly'; const p = {}; o.forEach(q => { p[q] = 1; }); start(id, p); if (nw || !VIEWL().includes(S.view)) go(SC[id].view); }
  else if (['gps', 'clk', 'terr', 'lat'].includes(k)) { if (fl.end && S.mode === 'fly') start(S.scn, S.opt); CREW[k](fl, v); S.play = true; say_(SAID[c]); }
  else if (k === 'crew') { if (fl.end) start(S.scn, S.opt); if (v === 'pull' && !fl.warn && !fl.D.app) say_('No terrain alert at the moment'); else { CREW[v](fl); say_({ tell: atc(), pull: 'Pulling up', ga: 'Going around', gate: 'True gate position entered' }[v]); } S.play = true; }
  else if (k === 'view') go(v);
  else if (k === 'gh') { S.gh = v === '1'; updTrails(true); }
  else if (k === 'sig') { const m = S.mode === 'sys'; demo(v); S.mode = m ? 'sys' : 'fly'; if (!m) go('sig'); else go(S.view); }
  else if (k === 'sys') { S.sel = S.sel === v ? '' : v; syK = ''; }
  else if (k === 'tx') { reach({ tx: v }); go('over'); } else if (k === 'pw') { reach({ w: +v }); go(S.view); } else if (k === 'al') { reach({ alt: +v }); } else if (k === 'ds') { reach({ d: +v }); } else if (k === 'rk') { reach({ kind: v }); }
  else if (k === 'game') { if (v === 'new') { newRound(); go(phone() ? 'nd' : 'nd'); } else gameHit(v); }
  else if (k === 'do') { if (S.mode === 'game') { newRound(gm.id); go('nd'); } else if (live()) start(S.scn, S.opt); }
  else if (k === 'skip') { if (!live() || fl.end) start(S.scn, S.opt); let n = 0; while (!fl.end && fl.tL === null && n++ < 4000) step(fl, 0.2); while (!fl.end && fl.t < fl.tL + (+v || 0) && n++ < 9000) step(fl, 0.2); fl.hold = 0; S._cut = true; S.play = true; updTrails(true); }
  else if (k === 'tab') Rahmen.show(v, true);
  syncUi();
}
function isAct(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1); if (!fl) return false;
  if (k === 'scn') { const [id, ...o] = v.split('+'); return S.mode === 'fly' && fl.id === id && !S.opt.at && o.every(q => S.opt[q]) && (!!S.opt.pre === o.includes('pre')) && (!!S.opt.nodme === o.includes('nodme')); }
  if (k === 'gps') return fl.gpsSel === +v; if (k === 'clk') return fl.clk === (v === 'int' ? 'INT' : 'GPS'); if (k === 'terr') return fl.terr === +v; if (k === 'lat') return !fl.D.app && (fl.lat === 'HDG') === (v === 'hdg'); if (k === 'crew') return !!fl.done[v];
  if (k === 'view') return S.view === v; if (k === 'gh') return S.gh === (v === '1'); if (k === 'sig') return S.sig === v && (S.mode === 'sys' || S.view === 'sig'); if (k === 'sys') return S.sel === v; if (S.mode !== 'reach') return false;
  if (k === 'tx') return S.rx.tx === v; if (k === 'pw') return Math.abs(Math.log(S.rx.w / +v)) < 0.1; if (k === 'al') return S.rx.alt === +v; if (k === 'ds') return S.rx.d === +v; if (k === 'rk') return S.rx.kind === v; return false;
}
