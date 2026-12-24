// Rechnet die Karte Höhe über Fahrt (Motorausfall mit richtiger Landung, 450 kg, Meereshöhe) und schreibt js/06-karte.js. Nur nach Änderungen
// am Rechenkern nötig, dauert rund 20 s.   Aufruf: node autogyro/src/tabelle.js
const fs = require('fs'), path = require('path'), R = require('./js/05-rechnen.js');
const KT = [...Array(13)].map((_, i) => 30 + i * 5), FT = [5, 10, 20, 30, 40, 50, 60, 80, 100, 125, 150, 175, 200, 250, 300, 400, 500];
const Z = FT.map(h0 => KT.map(kt => ({ ok: '0', hard: '1', crash: '2' })[R.flight({ kind: 'land', h0, kt, m: 450 }).end]).join(''));
fs.writeFileSync(path.join(__dirname, 'js', '06-karte.js'), `// Erzeugt von tabelle.js: Ausgang der Landung nach Motorausfall je Höhe (Zeile, ft) und Fahrt (Spalte, kt). 0 sicher, 1 hart, 2 Aufschlag.\nconst HVT = { kt: ${JSON.stringify(KT)}, ft: ${JSON.stringify(FT)}, z: ${JSON.stringify(Z).replace(/"/g, "'")} };\nif (typeof module !== 'undefined') module.exports = HVT;\n`);
console.log(Z.map((z, i) => String(FT[i]).padStart(4) + ' ' + z).join('\n'));
