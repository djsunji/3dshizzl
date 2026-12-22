// Szenarien: Ausgangslage, was von selbst geschieht, was man tun kann. Danach die Knöpfe (act) und Tasten (key).
const LVL = o => Object.assign({ h: 10000, v: 250, gear: 0, thr: 0.55, vT: 250, sel: 10000 }, o);
const faultS = (n, s, id, o, more) => Object.assign({ n, s, view: 'ewd', init: () => LVL(o), each: (q, dt) => { if (q.t > 3 && !q.hit) { q.hit = 1; q.f[id] = 1; } if (q.fireOut && q.t > q.fireOut) q.f.fire = 0; }, acts: [['do:next', 'Do the next action'], ['key:mw', 'MASTER WARN'], ['key:mc', 'MASTER CAUT'], ['key:clr', 'CLR']] }, more);
const SCN = {
  to: { n: 'Take-off', s: 'Set the levers, then the thrust', view: 'seat', init: o => ({ gnd: 1, x: 60, h: 0, v: 0, conf: o.conf === undefined ? 2 : o.conf, sb: o.sb || 0, trim: o.trim === undefined ? 1 : o.trim, park: o.park || 0, sel: 5000, ap: 0, rwx: 0, law: o.dead ? 'alt' : 'normal', tows: o.dead ? 0 : 1 }),
    each(s) { if (s.mode === 'climbout' && s.h > 60 && !S.opt.dead) s.gear = 0; if (!s.gnd && s.h > 900) { s.end = 'Airborne. The take-off is done.'; s.good = 1; } if (s.brk && s.v < 0.5 && s.t > 2) { s.brk = 0; s.thrC = 0.2; } },
    acts: [['key:to', 'T.O CONFIG'], ['do:toga', 'Take-off thrust'], ['do:idle', 'Thrust idle, stop']] },
  over: { n: 'Overspeed', s: 'A descent that gets too fast', view: 'pfd', chart: 'lim', init: () => ({ h: 15000, v: 343, gam: -3.5, thr: 0.72, thrC: 0.72, gear: 0, mode: 'gam', gT: -3.5, sel: 10000, ap: 0 }),
    each(s) { if (!s.rec && (s.v > 372 || s.h < 5000)) act('do:slow'); if (s.rec && s.v < 338) { s.vT = 330; s.sb = 0; } }, acts: [['do:slow', 'Idle, speed brakes out'], ['key:mw', 'Try to cancel it'], ['scn:over', 'Again']] },
  stall: { n: 'Stall warning', s: 'Alternate law: nothing protects', view: 'vane', chart: 'cl', init: () => ({ h: 12000, v: 188, thr: 0.2, thrC: 0.2, gear: 0, law: 'alt', mode: 'pull', ap: 0, sel: 12000 }),
    each(s) { if (s.mode === 'pull' && s.t > 42) act('do:nose'); if (s.rec && s.t > s.rec + 5) { s.mode = 'level'; s.soft = 1; s.hT = s.h - 500; s.vT = 230; s.rec = 0; } }, acts: [['do:nose', 'Nose down'], ['key:mw', 'Try to cancel it'], ['scn:stall', 'Again']] },
  stalln: { n: 'Same, normal law', s: 'The protection acts first', view: 'vane', chart: 'cl', init: () => ({ h: 12000, v: 188, thr: 0.2, thrC: 0.2, gear: 0, law: 'normal', mode: 'pull', ap: 0, sel: 12000 }), each() {}, acts: [['scn:stall', 'In alternate law'], ['scn:stalln', 'Again']] },
  gear: { n: 'Gear not down', s: 'An approach with the gear up', view: 'seat', init: () => ({ h: 860, v: 153, gam: -3, conf: 4, gear: 0, thr: 0.45, mode: 'gam', gT: -3, vT: 153, sel: 4000, ap: 0, x: 0, rwx: 860 * FT / Math.tan(3 * DEG) - 330 }),
    each(s, dt) { if (!s.gnd && s.h < 230 && s.gp < 0.5 && s.mode === 'gam' && s.gT < 0) { s.gT = 7; s.vT = 165; s.thrC = 0.93; s.soft = 1; s.ga = 1; } if (!s.gnd && s.h < 45 && !s.ga) s.gT = -0.7; if (s.ga && s.h > 1400) s.end = 'Go-around flown.', s.good = 1; if (s.gnd && s.v < 1) s.end = 'Landed with the gear down.', s.good = 1; }, acts: [['do:gear', 'Gear down'], ['key:mw', 'MASTER WARN'], ['scn:gear', 'Again']] },
  alt: { n: 'Altitude alert', s: 'Climb to 6,000 ft and miss it', view: 'pfd', init: () => ({ h: 4850, v: 250, gam: 5, gear: 0, thr: 0.8, mode: 'gam', gT: 5, vT: 250, sel: 6000, ap: 0, altw: 1 }),
    each(s) { if (s.mode === 'gam' && s.h > 6900) { s.gT = 0; } if (s.auto && s.h > s.hT - 260 && s.mode === 'gam') s.mode = 'level'; }, acts: [['do:level', 'Level off at 6,000 ft'], ['key:mw', 'Silence it'], ['scn:alt', 'Again']] },
  fire: faultS('Engine 1 fire', 'Red warning with actions', 'fire'),
  cab: faultS('Cabin altitude', 'Red warning in the cruise', 'cab', { h: 35000, v: 262, vT: 262, sel: 35000, thr: 0.8 }, { each(s, dt) { s.cabA = s.cabA || 9150; if (s.mode === 'level') s.cabA = Math.min(14000, s.cabA + 70 * dt); if (s.cabA > 9550) s.f.cab = 1; if (s.mode === 'gam') { s.sb = 1; s.sel = 10000; if (s.h < 10600) { s.mode = 'level'; s.hT = 10000; s.sb = 0; s.vT = 250; s.low = 1; } } if (s.low) { s.cabA = Math.max(9000, s.cabA - 900 * dt); if (s.cabA < 9500) s.f.cab = 0; } } }),
  hyd: faultS('Green hydraulics', 'Amber caution, two systems hit', 'hyd'),
  gen: faultS('Generator 1', 'Amber caution, nothing else lost', 'gen'),
  dmc: faultS('Spare display computer', 'Message only, no light, no sound', 'dmc'),
  prio: { n: 'Several at once', s: '', view: 'seat', init: () => ({ h: 3000, v: 185, conf: 3, gear: 0, thr: 0.5, vT: 185, sel: 3000 }), each() {}, acts: [] },
};
const FLYLIST = ['over', 'stall', 'stalln', 'gear', 'alt', 'fire', 'cab', 'hyd', 'gen', 'dmc'];
let msg = '', msgT = 0, msgK = null;   // Rückmeldung oben links: gilt, bis sich die gezeigte Meldung ändert
const say_ = t => { msg = t; msgT = performance.now(); msgK = null; };
function start(id, opt) {
  S.scn = id; if (opt) S.opt = opt; else if (id !== 'to') S.opt = {}; const D = SCN[id]; st = newState(D.init(S.opt)); st.scn = id; st.confV = st.conf; FW = newFwc(); if (!st.gnd && id !== 'gear') FW.phase = 6; if (id === 'gear') FW.phase = 6;
  if (D.chart) S.chart = D.chart; S.t = 0; HIST.length = 0; msg = ''; S.play = true; fwcStep(FW, st, 0.001); uiDirty = true;
}
function advance(dt) {
  if (!S.play || !dt) return; let d = dt * S.slow;
  if (S.mode === 'bench') { S.t += d; S.al += (S.alT - S.al) * (1 - Math.exp(-d * 3)); FLAPB.tick(d); SHK.tick(d); sndTick(d); return; }
  if (S.mode === 'phase') { phAdvance(d); return; }
  const D = SCN[S.scn]; S.t += d; let r = d; while (r > 1e-5) { const h = Math.min(r, 1 / 30); step(st, h); if (!st.end) { D.each(st, h); fwcStep(FW, st, h); } r -= h; }
  st.confV += clamp(st.conf - st.confV, -d * 0.45, d * 0.45); if (st.end) { S.play = false; uiDirty = true; } sndTick(d); VANE.tick(d);
}
/* ---------- Tasten im Cockpit ---------- */
function key(k) {
  if (S.mode === 'bench') return; const m = press(FW, st, k); flashKey(k === 'rclh' ? 'rcl' : k); if (m) say_(m); if (k !== 'to') fwcStep(FW, st, 0.0001, S.mode === 'phase' ? phNow().ph : 0); else fwcStep(FW, st, 0.0001); lastSlow = 0; uiDirty = true;
}
/* ---------- Knöpfe: «scn:», «do:», «key:», «one:», «al:», «view:», «tab:», «inj:id@phase», «ph:», «a:», «to:conf=0,park=1», «chart:», «slow:», «sound:1» ---------- */
const parseO = v => { const o = {}; (v || '').split(',').filter(Boolean).forEach(p => { const [a, b] = p.split('='); o[a] = +b; }); return o; };
function act(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1), s = st; if (k !== 'view' && k !== 'sound') msg = '';
  if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { go(v); return; } if (k === 'key') { key(v); return; }
  if (k === 'slow') { S.slow = S.slow === +v ? 1 : +v; syncUi(); return; } if (k === 'chart') { S.chart = v; syncUi(); return; }
  if (k === 'sound') { setSound(!S.sound); return; }
  if (k === 'scn') { const nv = S.mode === 'fly' ? null : SCN[v].view; if (S.mode !== 'fly') setMode('fly', nv); start(v); syncUi(); return; }
  if (k === 'to') { if (S.mode !== 'fly') setMode('fly', 'seat'); start('to', parseO(v)); syncUi(); return; }
  if (k === 'dead') { if (S.mode !== 'fly') setMode('fly', 'out'); start('to', { conf: 0, dead: 1 }); act('do:toga'); return; }
  if (k === 'one' || k === 'al') { if (S.mode !== 'fly' || S.scn !== 'prio') { if (S.mode !== 'fly') setMode('fly', 'seat'); start('prio'); } if (k === 'one') { const was = st.f[v]; st.f = {}; fwcStep(FW, st, 0.0001); FW.emer = {}; if (!was || v) st.f[v] = 1; } else { if (v === 'none') st.f = {}; else v.split('+').forEach(q => { st.f[q] = v.includes('+') ? 1 : st.f[q] ? 0 : 1; }); } st.ap = st.f.apoff ? 0 : 1; S.play = true; fwcStep(FW, st, 0.0001); syncUi(); return; }
  if (k === 'inj' || k === 'ph') { if (S.mode !== 'phase') setMode('phase', S.view === 'ewd' ? 'ewd' : 'board'); if (k === 'ph') phGo(+v); else { const [a, b] = v.split('@'); phInject(a, +b); } syncUi(); return; }
  if (k === 'a') { S.alT = +v; if (S.mode !== 'bench') setMode('bench'); S.play = true; syncUi(); return; }
  if (k !== 'do') return; S.play = true; if (s.end) { start(S.scn, S.opt); return act(c); }
  const [d, x] = v.split('=');
  if (d === 'toga') { if (s.gnd) { s.thrC = 0.95; s.brk = 0; } } else if (d === 'idle') { s.thrC = 0.2; if (s.gnd && s.v > 0.5) s.brk = 1; }
  else if (d === 'conf' || d === 'sb' || d === 'trim' || d === 'park') { if (s.gnd && s.v > 30 && d !== 'conf') { say_('Too late to change this at speed.'); return; } s[d] = +x; S.opt[d] = +x; }
  else if (d === 'gear') { s.gear = 1; } else if (d === 'nose') { s.mode = 'recover'; s.thrC = 0.75; s.vT = null; s.rec = s.t; }
  else if (d === 'slow') { s.thrC = 0.2; s.vT = null; s.sb = 1; s.mode = 'level'; s.hT = s.h - 900; s.rec = 1; } else if (d === 'level') { s.hT = 6000; s.mode = s.h > 5740 ? 'level' : 'gam'; s.auto = 1; say_('Levels off at 6,000 ft.'); }
  else if (d === 'next') { const l = doAction(FW, s); say_(l ? 'Done: ' + l.replace(/^-/, '').replace(/\.{2,}/, ' → ') : FW.act && ecamList(FW).length ? 'No more actions. Now clear the message with CLR.' : 'No alert, nothing to do yet.'); }
  fwcStep(FW, s, 0.0001); lastSlow = 0; syncUi();
}
function isAct(c) {
  const i = c.indexOf(':'), k = c.slice(0, i), v = c.slice(i + 1);
  if (k === 'view') return S.view === v; if (k === 'slow') return S.slow === +v; if (k === 'chart') return S.chart === v; if (k === 'sound') return S.sound;
  if (k === 'scn') return S.mode === 'fly' && S.scn === v; if (k === 'dead') return S.scn === 'to' && !!S.opt.dead; if (k === 'a') return S.mode === 'bench' && S.alT === +v;
  if (k === 'to') { const o = parseO(v); return S.mode === 'fly' && S.scn === 'to' && !S.opt.dead && ['conf', 'sb', 'trim', 'park'].every(q => (S.opt[q] === undefined ? { conf: 2, sb: 0, trim: 1, park: 0 }[q] : S.opt[q]) === (o[q] === undefined ? { conf: 2, sb: 0, trim: 1, park: 0 }[q] : o[q])); }
  if (k === 'one' || k === 'al') { if (S.scn !== 'prio' || S.mode !== 'fly') return false; const on = Object.keys(st.f).filter(q => st.f[q]).sort().join('+'); return v === 'none' ? !on : v.includes('+') || k === 'one' ? on === v.split('+').sort().join('+') : !!st.f[v]; }
  if (k === 'inj') return S.mode === 'phase' && !!S.inj && S.inj.id + '@' + S.inj.ph === v; if (k === 'ph') return S.mode === 'phase' && phNow().ph === +v;
  if (k === 'do') { const [d, x] = v.split('='); if (x !== undefined) return st[d] === +x; if (d === 'gear') return !!st.gear; if (d === 'toga') return st.thrC > 0.8; }
  return false;
}
