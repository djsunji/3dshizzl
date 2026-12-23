// Ablauf: Situation starten, Eingriffe der Crew, Bild im Kopf, Stufen der Automatik und das Spiel «Catch it».
let gm = null, msg = '', msgT = -1e9;
const GAME = { log: [], n: 0 };
function say_(t) { msg = t; msgT = performance.now(); }
const picOf = () => { const p = picState(S.pic); return Object.assign({}, fl.r, { x: p.x, z: p.z, h: p.h, v: p.v, psi: p.psi, bank: 0, pitch: 2 }); };
const ghostOn = () => S.bel && fl && fl.id !== 'lvl' && !(S.mode === 'game' && !S.shown) && !(S.mode === 'aw' && S.lv === 1 && fl.id !== 'scan');
const projOn = () => S.mode === 'aw' && S.lv === 3 && fl.id !== 'scan' || S.proj && fl.id !== 'scan';
const ghostS = () => S.pic ? picOf() : fl.g;
// Situation anlegen. pre: bis kurz vor die Eingabe vorrechnen
function start(id, opt) {
  S.scn = id; S.opt = opt || {}; S.t = 0; S.pic = null; S.play = true; msgT = -1e9; const D = SC[id]; useTerrain(D.W.gel); fl = newFlight(id, S.opt, htsOf(id) || undefined); fl.id = id;
  if (S.mode !== 'game') { let n = 0; while (!fl.on && n++ < 900 && (D.tc === null ? fl.r.h < 2560 : D.tc < 1e6 && fl.r.t < D.tc - Math.max(3, 2 * (D.tf || 1)))) stepFlight(fl, 0.1); }
  fl.t0 = fl.r.t; if (id === 'scan') { S.pic = newPic(fl.r); } if (id === 'lvl') setLevel(S.auto); fl.x0 = fl.r.x; fl.z0 = fl.r.z; fl.h0 = fl.r.h;
  resetTrails(); S._cut = true; lastScr = lastSlow = 0; if (typeof buildViews === 'function' && S._ui) { buildViews(); syncUi(); }
}
function setLevel(n) {
  S.auto = n; const s = fl.r; s.byHand = 0; s.hp = 0; s.aL = ''; s.aV = '';
  const set = (ap, at, fd, a, vm, l) => { eng(s, 'ap', ap); eng(s, 'at', at); eng(s, 'fd', fd); mode(s, 'a', a); mode(s, 'vm', vm); mode(s, 'l', l); };
  if (n === 1) { set(0, 0, 0, 'MAN THR', '', 'HDG'); s.byHand = 1; s.hp = 'gam'; s.hv = 0.15; } else if (n === 2) { set(0, 1, 1, 'SPEED', 'ALT', 'HDG'); s.sel.hdg = Math.round(s.psi); s.altH = 6000; }
  else if (n === 3) { set(1, 1, 1, 'SPEED', 'ALT', 'HDG'); s.sel.hdg = Math.round(s.psi); s.altH = 6000; } else { set(1, 1, 1, 'SPEED', 'ALT', 'NAV'); s.altH = 6000; }
}
/* ---------- Spiel: der Plan steht da, der Geist ist weg. Falsch oder richtig? ---------- */
const GAMEL = ['fpa', 'ga', 'mem', 'hdg', 'idle', 'ra', 'wpt'];
const rnd = Math.random; let lastG = [];
function newRound(id, clean) {
  if (!id) { do id = GAMEL[Math.floor(rnd() * GAMEL.length)]; while (lastG.includes(id)); lastG = [id, ...lastG].slice(0, 3); clean = rnd() < 0.3; }
  gm = { id, clean, hit: null, res: '' }; S.mode = 'game'; S.shown = false; S.bel = true; start(id, { clean: clean ? 1 : 0, delay: SC[id].tc === null ? 0 : Math.round(rnd() * 10) }); S.play = true;
}
const PENAL = { fpa: g => fmt(Math.abs(g.h)) + ' ft too low', ga: () => 'lowest height ' + Math.round(fl.r.hmin === undefined ? fl.r.h : fl.r.hmin) + ' ft', mem: g => fmt(Math.abs(g.h)) + ' ft below the expected path', hdg: () => f1(Math.abs(fl.r.z) / NM) + ' NM off the route', idle: g => Math.round(Math.abs(g.v)) + ' kt lost', ra: g => Math.round(Math.abs(g.v)) + ' kt lost', wpt: g => f1(g.side / NM) + ' NM off the planned track', drop: () => '' };
const CUE = { fpa: 'V/S −3300 instead of FPA −3.3°.', ga: 'G/S and LOC stayed green, and MAN MCT is not MAN TOGA.', mem: 'V/S −2600 instead of OP CLB.', hdg: 'HDG stayed green. NAV was only blue.', idle: 'THR IDLE instead of SPEED.', ra: 'FLARE and THR IDLE high above the ground.', wpt: 'The FMA was as expected. Only the navigation display showed the wrong point.' };
function gameHit() {
  if (!gm || gm.res) return; const tf = SC[gm.id].tf || 1, tm = (fl.r.t - fl.ton) / tf;
  if (!fl.on) { gm.res = 'false'; gm.txt = '<b>Too early</b>Nothing had been changed yet. The FMA was still the old one.'; }
  else if (gm.clean) { gm.res = 'false'; gm.txt = '<b>False alarm</b>Everything did what the crew wanted. The FMA matches the plan.'; }
  else { gm.res = 'hit'; gm.tm = tm; gm.txt = `<b>Caught after ${tm.toFixed(1)} s</b>${PENAL[gm.id](gapOf(fl))}. ${CUE[gm.id]}`; }
  gameEnd();
}
function gameEnd() { S.shown = true; S.play = false; GAME.n++; GAME.log.unshift([gm.res, SC[gm.id].n, gm.res === 'hit' ? gm.tm.toFixed(1) + ' s' : { false: 'false alarm', miss: 'missed', clean: 'correct' }[gm.res]]); GAME.log.length = Math.min(6, GAME.log.length); updTrails(true); syncUi(); if (['both', 'side', 'top'].indexOf(S.view) < 0) go(SC[gm.id].view); }
function gameStep() {
  if (!gm || gm.res) return; const tf = SC[gm.id].tf || 1;
  if (gm.clean && fl.on && (fl.r.t - fl.ton) / tf > 20) { gm.res = 'clean'; gm.txt = '<b>Right, nothing was wrong</b>You watched, and you left it alone. FMA and plan agree.'; gameEnd(); }
  else if (!gm.clean && fl.end) { gm.res = 'miss'; gm.txt = `<b>Missed</b>${fl.end} ${CUE[gm.id]}`; gameEnd(); }
}
/* ---------- Ein Bildschritt ---------- */
function advance(dt) {
  if (!S.play || !fl) return; const tf = SC[fl.id].tf || 1, D = dt * S.slow * tf; if (fl.end) { S.play = false; uiDirty = true; return; }
  const n = Math.max(1, Math.ceil(D / 0.1)); for (let i = 0; i < n; i++) { stepFlight(fl, D / n); if (S.pic) stepPic(S.pic, fl.W, D / n); pushTrail(); } S.t += dt * S.slow; if (S.mode === 'game') gameStep();
  if (fl.end) { updTrails(true); uiDirty = true; } else updTrails();
}
// Ausweg nach dem Ende oder zu früh gedrückt: bis kurz nach der Eingabe vorspulen, dann greift er
function catchUp() { const w = 3.5 * Math.max(1, SC[fl.id].tf || 1); let n = 0; while (n++ < 4000 && !fl.end && (!fl.on || fl.r.t < fl.ton + w)) { stepFlight(fl, 0.1); if (n % 3 === 0) pushTrail(); } updTrails(true); }
/* ---------- Knöpfe ---------- */
const parseO = q => { const o = {}; q.forEach(k => { o[k] = 1; }); return o; };
function act(c) {
  const i = c.indexOf(':'), k = i < 0 ? c : c.slice(0, i), v = i < 0 ? '' : c.slice(i + 1);
  if (k === 'scn') { const [id, ...o] = v.split('+'); if (S.mode === 'game') S.mode = 'fly'; if (S.mode !== 'aw' || id === 'lvl' || id === 'rwy') S.mode = id === 'lvl' || id === 'rwy' ? 'lvl' : S.mode === 'aw' ? 'aw' : 'fly'; const nw = id !== S.scn; start(id, parseO(o)); if (nw || !VIEWL().includes(S.view)) go(SC[id].view); }
  else if (k === 'aw') { S.mode = 'aw'; const nw = v !== S.scn; start(v, {}); if (nw) go(v === 'scan' ? 'both' : SC[v].view); }
  else if (k === 'fix') { if (fl.fixed && !fl.end && fl.fixed === v) say_('Already done. Watch what happens.'); else { if (fl.end || fl.fixed) start(S.scn, S.opt); catchUp(); applyFix(fl, v); S.play = true; say_(SC[fl.id].fix[v][0]); } }
  else if (k === 'view') go(v);
  else if (k === 'bel') { S.bel = v === '1'; updTrails(true); }
  else if (k === 'old') { S.old = v === '1'; lastSlow = 0; }
  else if (k === 'lv') { S.mode = 'aw'; S.lv = +v; if (fl.id === 'scan' || fl.end || fl.id === 'lvl' || fl.id === 'rwy') { start('fpa', {}); go('side'); } updTrails(true); }
  else if (k === 'proj') { S.proj = v === '1'; updTrails(true); }
  else if (k === 'look') { if (S.pic) { for (const q of v === 'all' ? ['alt', 'spd', 'hdg'] : [v]) look(S.pic, fl.r, q); updTrails(true); } }
  else if (k === 'auto') { const nw = fl.id !== 'lvl'; S.mode = 'lvl'; S.auto = +v; start('lvl', {}); if (nw) go('top'); }
  else if (k === 'col') { S.col = S.col === +v ? -1 : +v; if (S.col >= 0) say_(COLT[S.col]); lastScr = 0; }
  else if (k === 'game') { if (v === 'hit') gameHit(); else { newRound(); go('pfd'); } }
  else if (k === 'do' && v === 'again') { if (S.mode === 'game') newRound(gm.id, gm.clean); else start(S.scn, S.opt); }
  else if (k === 'slow') S.slow = +v;
  else if (k === 'pause') { S.play = !S.play; }
  else if (k === 'tab') Rahmen.show(v, true);
  syncUi();
}
function isAct(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'scn') { const [id, ...o] = v.split('+'); return S.mode !== 'game' && fl && fl.id === id && Object.keys(S.opt).filter(q => S.opt[q]).sort().join() === o.sort().join(); }
  if (k === 'aw') return S.mode === 'aw' && fl.id === v; if (k === 'fix') return fl && fl.fixed === v; if (k === 'view') return S.view === v; if (k === 'bel') return S.bel === (v === '1'); if (k === 'old') return S.old === (v === '1');
  if (k === 'lv') return S.mode === 'aw' && fl.id !== 'scan' && S.lv === +v; if (k === 'proj') return S.proj === (v === '1'); if (k === 'auto') return fl && fl.id === 'lvl' && S.auto === +v; if (k === 'col') return S.col === +v; if (k === 'slow') return S.slow === +v; return false;
}
