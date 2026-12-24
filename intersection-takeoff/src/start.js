// Startrechnung aus startschub/ mit zwei Zusätzen für dieses Modell: c.lt (Hauptfahrwerk steht so viele m nach dem Anfang der angegebenen
// Strecken) und c.la (Bugrad). TORA und TODA schrumpfen um c.lt, ASDA um c.la. Von build.js und pruefen.js gleich benutzt.
const fs = require('fs'), path = require('path');
module.exports = function (repo) {
  let s = fs.readFileSync(path.join(repo, 'startschub', 'src', 'js', '05-rechnen.js'), 'utf8');
  for (const [a, b] of [
    ['const startX = c => RWY[c.pos] || 0;', 'const baseX = c => RWY[c.pos] || 0, startX = c => baseX(c) + (c.lt || 0);'],
    ['const decl = c => { const t = RWY.len - startX(c); return { tora: t, asda: t, toda: t + RWY.clear }; };', 'const decl = c => { const t = RWY.len - startX(c); return { tora: t, asda: RWY.len - baseX(c) - (c.la || 0), toda: t + RWY.clear }; };'],
    ['decl, startX, field', 'decl, baseX, startX, field'],
  ]) { if (s.split(a).length !== 2) throw new Error('Startrechnung: Stelle nicht genau einmal da: ' + a); s = s.replace(a, () => b); }
  return s;
};
