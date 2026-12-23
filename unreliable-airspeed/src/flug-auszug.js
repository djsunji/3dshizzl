// Holt die Flugrechnung der A321neo (Normatmosphäre, Flugzeug, Drehungen, ein Schritt) aus upset-recovery/src/js/05-rechnen.js.
// Lagen, Pilot und Beurteilung bleiben dort; dieses Modell hat eigene in js/06-luftdaten.js. Fehlt eine Marke, bricht der Bau ab.
const fs = require('fs'), path = require('path');
module.exports = repo => {
  const t = fs.readFileSync(path.join(repo, 'upset-recovery', 'src', 'js', '05-rechnen.js'), 'utf8'), k = t.indexOf('/* ---------- Die Fluglagen ---------- */');
  if (k < 0 || !t.includes('function step(s, st, dt)')) throw new Error('Marke in upset-recovery/05-rechnen.js fehlt');
  return t.slice(0, k);
};
