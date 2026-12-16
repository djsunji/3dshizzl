// Boeing 777 aus edto/src/js/30-flugzeug.js für andere Seiten: dort wird die 777-300ER sofort als TWIN gebaut, hier wird der
// Block zur Funktion makeB777(), die bei jedem Aufruf ein neues Flugzeug baut. Mit { neun: true } wird daraus die 777-9
// (Boeing, 777X Airport Planning): Rumpf 2,8 m länger, Flügel mit 71,8 m Spannweite und Klappspitzen, GE9X etwas grösser.
// Gebraucht von wirbelschleppen/ und rvsm/. Fehlt eine Stelle, bricht der Bau mit einer Meldung ab.
const fs = require('fs'), path = require('path');
module.exports = function b777Auszug(repo, o) {
  o = o || {};
  const need = (cond, what) => { if (!cond) throw new Error('777-Auszug: ' + what + ' nicht gefunden'); };
  const swap = (s, a, b) => { need(s.includes(a), a); return s.replace(a, () => b); };
  // 777-300ER aus EDTO: der sofort ausgeführte Block wird zur Funktion, die jedes Mal ein neues Flugzeug baut
  let b777 = fs.readFileSync(path.join(repo, 'edto', 'src', 'js', '30-flugzeug.js'), 'utf8');
  b777 = swap(b777, 'const TWIN = (() => {', 'function makeB777() {');
  if (o.neun) {
    // … und wird zur 777-9 (Boeing, 777X Airport Planning): Rumpf 2,8 m länger (1,4 m vor und 1,4 m hinter dem Flügel),
    // neuer Flügel mit 71,8 m Spannweite, aussen die Klappspitzen (am Boden hochgeklappt 64,8 m), GE9X etwas grösser.
    for (const [a, b] of [
      ['const L = 73.9, R = 3.1, X0 = 34;', 'const L = 76.7, R = 3.1, X0 = 35.4;'],
      ['const NOSE = 8, TAIL0 = 51.5;', 'const NOSE = 8, TAIL0 = 54.3;'],
      ['s < 63.6; s += 0.98) { if ([[18.0, 20.1], [39.5, 41.6], [52.0, 54.1]]', 's < 66.4; s += 0.98) { if ([[18.0, 20.1], [40.9, 43.0], [54.8, 56.9]]'],
      ['for (const s of [7.9, 19.05, 40.55, 53.05, 64.4])', 'for (const s of [7.9, 19.05, 41.95, 55.85, 67.2])'],
      ['g.moveTo(X(55.5), Y(TAU)); g.lineTo(X(L), Y(TAU)); g.lineTo(X(L), Y(TAU - 1.3)); g.quadraticCurveTo(X(61), Y(TAU - 0.4), X(55.5), Y(TAU));', 'g.moveTo(X(58.3), Y(TAU)); g.lineTo(X(L), Y(TAU)); g.lineTo(X(L), Y(TAU - 1.3)); g.quadraticCurveTo(X(63.8), Y(TAU - 0.4), X(58.3), Y(TAU));'],
      ['g.moveTo(X(55.5), Y(0)); g.lineTo(X(L), Y(0)); g.lineTo(X(L), Y(1.3)); g.quadraticCurveTo(X(61), Y(0.4), X(55.5), Y(0));', 'g.moveTo(X(58.3), Y(0)); g.lineTo(X(L), Y(0)); g.lineTo(X(L), Y(1.3)); g.quadraticCurveTo(X(63.8), Y(0.4), X(58.3), Y(0));'],
      ['[[0.4, 25.8, 14.6, 0.15], [3.1, 26.4, 13.8, 0.14], [11.2, 31.8, 8.6, 0.12], [22.0, 38.8, 5.3, 0.105], [29.4, 43.6, 3.7, 0.1], [32.4, 47.6, 1.4, 0.09]]',
       '[[0.4, 27.2, 15.8, 0.15], [3.1, 27.8, 15.0, 0.14], [12.0, 33.6, 9.2, 0.12], [24.0, 41.4, 5.6, 0.105], [32.3, 46.8, 3.6, 0.1], [32.4, 46.85, 3.55, 0.1], [35.9, 50.2, 1.3, 0.09]]'],
      ['fair.position.set(X0 - 33, -R * 0.6, 0);', 'fair.position.set(X0 - 34.4, -R * 0.6, 0);'],
      ['[[0.6, -59.6, 7.4, 0.11], [1.8, -60.4, 6.8, 0.11], [10.75, -67.4, 2.4, 0.1]]', '[[0.6, -62.4, 7.4, 0.11], [1.8, -63.2, 6.8, 0.11], [10.75, -70.2, 2.4, 0.1]]'],
      ['[[2.2, -56.0, 11.0, 0.11], [3.2, -57.0, 10.2, 0.11], [12.3, -65.8, 4.2, 0.1]]', '[[2.2, -58.8, 11.0, 0.11], [3.2, -59.8, 10.2, 0.11], [12.3, -68.6, 4.2, 0.1]]'],
      ['p.position.set(X0 - 62.6, 7.4, sd * 0.4);', 'p.position.set(X0 - 65.4, 7.4, sd * 0.4);'],
      ['xf = X0 - 26.4,', 'xf = X0 - 27.8,'],
      ['g.position.set(xf, yc, zc); root.add(g);', 'g.position.set(xf, yc, zc); g.scale.setScalar(1.045); root.add(g);'],
      ["span: 64.8, name: 'Boeing 777-300ER'", "span: 71.8, name: 'Boeing 777-9'"],
    ]) b777 = swap(b777, a, b);
    // Klappspitzen: eine feine dunkle Fuge an der Faltlinie (z = 32,4 m)
    b777 = swap(b777, '  for (const m of [false, true]) root.add(loft(wingSt, \'y\', M.wing, m));',
      '  for (const m of [false, true]) root.add(loft(wingSt, \'y\', M.wing, m));\n  for (const sd of [-1, 1]) { const s = wingSt[4], f = new T.Mesh(new T.BoxGeometry(s.c * 1.02, s.c * 0.11, 0.06), M.dark); f.position.set(s.x - s.c / 2, s.y, sd * 32.35); root.add(f); }');
  }
  need(/\}\)\(\);\s*$/.test(b777), 'Ende von TWIN'); b777 = b777.replace(/\}\)\(\);\s*$/, '}\n');
  return b777;
};
