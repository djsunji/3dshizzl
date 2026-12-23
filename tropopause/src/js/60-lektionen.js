const LESSONS = [{ g: 'x' }, { t: 'Test', s: 'x', labels: [], set: { mode: 'globe', view: 'all' }, b: '<p>a</p>', acts: [['view:all', 'a']], x: 'x', q: { q: 'q', a: ['1', '2', '3', '4'], c: 0, why: 'w' } }];
let LES = null;
function buildLessons() { LES = Rahmen.lessons({ el: '#lessons', items: LESSONS, key: 'tropopause', open: openLesson, act, isActive }); }
// Reiter, Zeit und Ansicht nach einer Vorgabe einstellen; alles, was fehlt, fällt auf DEF zurück. pin setzt auch Länge und Breite
function useSet(s) {
  Object.assign(S, JSON.parse(JSON.stringify(DEF))); for (const n in DEF) if (s[n] !== undefined) S[n] = s[n]; if (s.pin) { S.lat = CITY[s.pin][1]; S.lon = CITY[s.pin][2]; } if (s.lon !== undefined) { S.lon = s.lon; S.lat = s.lat; S.pin = ''; }
  S.mode = s.mode; if (s.mode !== 'globe') S.tt[s.mode] = s.at || 0; S.play = s.play === undefined ? s.mode !== 'globe' : s.play; setMode(s.mode, s.view);
}
function openLesson(k) { S.quiz = null; useSet(LESSONS.filter(l => l.t)[k].set); }
const TAB1 = { when: 'globe', m: 'globe', day: 'globe', col: 'globe', open: 'globe', card: 'globe', shell: 'globe', jet: 'globe', pin: 'globe', place: 'storm', dT: 'storm', sheet: 'storm', board: 'storm', route: 'flight', fl: 'flight', fld: 'flight', lay: 'flight' }, BOOL = ['shell', 'jet', 'clouds', 'sheet', 'board', 'lay'];
function act(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1); if (k === 'tab') { Rahmen.show(v, true); return; } if (k === 'view') { go(v); syncUi(); return; }
  if (k === 't') { if (S.mode === 'globe') return; S.tt[S.mode] = +v; S.play = true; syncUi(); return; }
  if (k === 'run') { S.play = v === '1'; syncUi(); return; }
  if (TAB1[k] && S.mode !== TAB1[k]) setMode(TAB1[k]); if (BOOL.includes(k)) { S[k] = v === '1'; if (k === 'board' && S.view === 'side') go('side'); syncUi(); return; }
  if (k === 'when') { S.play = false; if (v === 'year') S.src = 'year'; else { S.src = 'days'; S.t = +v; S.cut = false; if (v === '15') S.play = false; } go(S.view); }
  else if (k === 'm') { S.src = 'year'; S.m = +v; S.play = false; } else if (k === 'day') { S.src = 'days'; S.t = +v; S.cut = false; S.play = false; }
  else if (k === 'open') { S.cut = v !== '0'; if (S.cut) { S.src = 'year'; S.wall = v; } go('all'); }
  else if (k === 'pin') { S.pin = v; S.lat = CITY[v][1]; S.lon = CITY[v][2]; go(S.view); }
  else if (k === 'place') { S.place = v; S.dT = null; S.tt.storm = 0; S.play = true; go(S.view); } else if (k === 'dT') { S.dT = +v; if (S.tt.storm > 99) { S.tt.storm = 0; S.play = true; } }
  else if (k === 'route') { S.route = v; S.tt.flight = 0; S.play = true; go(S.view); } else if (k === 'fl') S.fl = +v; else S[k] = v;
  syncUi();
}
function isActive(g) {
  const i = g.indexOf(':'), k = g.slice(0, i), v = g.slice(i + 1); if (k === 'tab' || k === 't') return false; if (k === 'view') return S.view === v; if (k === 'run') return S.play === (v === '1');
  if (k === 'when') return v === 'year' ? S.src === 'year' : S.src === 'days' && (v === '15') === (S.t > 14.5); if (k === 'm') return S.src === 'year' && Math.abs(S.m - v) < 0.3; if (k === 'day') return S.src === 'days' && Math.abs(S.t - v) < 0.3; if (k === 'open') return v === '0' ? !S.cut : S.cut && S.wall === v; if (k === 'dT') return !!ST && Math.abs(ST.dT - v) < 0.05;
  if (BOOL.includes(k)) return S[k] === (v === '1'); return String(S[k]) === v;
}
