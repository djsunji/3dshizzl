// Reiter Fly: der Lernende entscheidet, wann gestiegen wird. Farben und beste Lösung erscheinen erst am Ende.
const SCN = { calm: ['', 'Calm day', 'no wind, no traffic'], jet: ['wind', 'Jet stream', 'strong headwind aloft'], busy: ['warm,tfc', 'Traffic and warm air', 'FL 380 occupied'] };
const FY = { x: 0, on: '', cmds: [[R.a, 340]], n: 0, log: [], done: false, peek: false, run: null };
function flyRun() { FY.run = SC.run(FY.cmds, flags(FY.on)); FY.run.key = 'fly' + FY.n; FY.run.plan = FY.cmds; FY.n++; }
const say = (t, c) => { FY.log.unshift([FY.x, t, c || '']); FY.log.length = Math.min(FY.log.length, 8); uiDirty = true; };
function newFly(sc) { S.sc = sc; Object.assign(FY, { x: R.a, on: SCN[sc][0], cmds: [[R.a, 340]], log: [], done: false, peek: false }); S.tt.fly = R.a / R.L * 100; flyRun(); }
const flyFL = () => FY.cmds[FY.cmds.length - 1][1];
function flyCmd(d) {
  if (FY.done) return; if (FY.x < R.a) return say('Still climbing to FL 340.'); if (FY.x > R.b) return say('The descent has started.');
  const f = flyFL(), i = SC.FLS.indexOf(f) + d, n = SC.FLS[i]; if (!n) return say(d > 0 ? 'FL ' + f + ' is the highest level here.' : 'No lower level in this exercise.'); const a = SC.at(FY.run, FY.x), fl = flags(FY.on), mx = SC.max(a.m, { dT: SC.devT(FY.x, fl) }).fl;
  if (n > mx) return say(`Too heavy: MAX is FL ${Math.floor(mx)}.`, 'bad'); if (SC.blocked(FY.x, n, fl)) return say(`ATC: unable FL ${n}, traffic.`, 'bad'); FY.cmds.push([FY.x, n]); flyRun(); say((d > 0 ? 'Climb to FL ' : 'Descend to FL ') + n + ', ' + f1(a.m) + ' t', 'ok');
}
function flyTick() {   // laufende Prüfung: MAX unterschritten, Verkehr voraus, Ende
  if (FY.done) return; if (FY.x > R.a && FY.x < R.b) { const a = SC.at(FY.run, FY.x), fl = flags(FY.on), mx = SC.max(a.m, { dT: SC.devT(FY.x, fl) }).fl, f = flyFL(); if (Math.abs(a.fl - f) < 1 && (f > mx + 1 || SC.blocked(FY.x + 20, f, fl))) { const n = SC.FLS[SC.FLS.indexOf(f) - 1]; FY.cmds.push([FY.x, n]); flyRun(); say(f > mx + 1 ? `Warm air: MAX fell to FL ${Math.floor(mx)}. Down to FL ${n}.` : `ATC: descend FL ${n}, traffic ahead.`, 'bad'); } }
  if (FY.x >= R.L - 1) { FY.done = true; S.play = false; const r = flyRes(); say(r.t, r.c); syncUi(); }
}
function flySeek(x) { if (x < FY.x - 1) { FY.cmds = FY.cmds.filter((c, i) => !i || c[0] <= x); FY.log = FY.log.filter(l => l[0] <= x); flyRun(); } FY.x = x; FY.done = false; }
function flyRes() { const b = runOf('step', FY.on), f = runOf('fix', FY.on), d = FY.run.net - b.net, s = d < 60 ? 3 : d < 220 ? 2 : d < 600 ? 1 : 0; return { d, s, vs: f.net - FY.run.net, t: d < 15 ? 'As good as the best plan.' : `${t10(d)} kg more than the best plan.`, c: s > 1 ? 'ok' : 'bad' }; }
newFly('calm');
