// Rechenkern für node: das Flugmodell aus stabilised-approach/ (ohne dessen Situationen und Fragen) und js/06-fdm.js.
const fs = require('fs'), path = require('path');
const repo = path.join(__dirname, '..', '..');
const swap = (t, a, b) => { if (t.split(a).length !== 2) throw new Error('Marke fehlt: ' + a); return t.replace(a, () => b); };
function flug() {
  let t = fs.readFileSync(path.join(repo, 'stabilised-approach', 'src', 'js', '05-rechnen.js'), 'utf8');
  t = t.slice(0, t.indexOf('/* ---------- Situationen ---------- */')) + 'const rng = s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };\n';
  t = swap(t, 'else if (o.fix && nm <= o.fix[0] && s.tG === null)', 'else if (o.fix && nm <= o.fix[0] && nm > (o.fix[2] || -9) && s.tG === null)');   // Schub nur eine Zeit lang vergessen
  return swap(t, "vc = kt > VREF + 6 ? -(60 + agl * 9) : -(110 + agl * 13)", "vc = (kt > VREF + 6 ? -(60 + agl * 9) : -(110 + agl * 13)) * (o.flk || 1)");   // eigene Art, abzufangen
}
const NAMEN = 'NMK FTK KT THR_FT THR27 GS RWY_LEN VREF VAPP RDT fly at landing gsDots locDots pathFt xAt rng MON MFL NFL M0 monOf FNM DRIFT flightOpt EVT EI RAWV recorded held peaks lvl pctl gOfFpm clampN'.split(' ');
const kern = () => new Function(flug() + fs.readFileSync(path.join(__dirname, 'js', '06-fdm.js'), 'utf8') + '\nreturn { ' + NAMEN.join(', ') + ' };')();
module.exports = { repo, swap, flug, kern };
