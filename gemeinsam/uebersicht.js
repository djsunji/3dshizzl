// Prüft die Startseite und schreibt die Modell-Liste in README.md neu.
//   node gemeinsam/uebersicht.js           prüfen und schreiben
//   node gemeinsam/uebersicht.js --pruefen nur prüfen (Fehler, wenn die Liste veraltet ist)
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), lies = f => fs.readFileSync(path.join(R, f), 'utf8'), da = f => fs.existsSync(path.join(R, f));

const html = lies('index.html');
const von = html.indexOf('var S = '), bis = html.indexOf('\nvar B = ', von);
if (von < 0 || bis < 0) throw new Error('index.html: Listen S, M, G und A nicht gefunden');
const { S, M, G, A, AN, P } = new Function(html.slice(von, bis) + '\nreturn { S, M, G, A, AN, P };')();

const fehler = [], B = {};
for (const m of M) {
  if (B[m.id]) fehler.push(`${m.id}: steht doppelt in M`);
  B[m.id] = m;
  for (const f of [`${m.id}/index.html`, `${m.id}/README.md`, `start/${m.id}.webp`]) if (!da(f)) fehler.push(`${m.id}: ${f} fehlt`);
  for (const c of m.s) if (!S[c]) fehler.push(`${m.id}: Fach ${c} unbekannt`);
}
// Ordner mit Seite, die auf der Startseite fehlen
for (const d of fs.readdirSync(R)) if (da(`${d}/index.html`) && !B[d]) fehler.push(`${d}: Eintrag in M fehlt`);
const inA = A.flatMap(a => a[2].split(' ')), inG = {};
for (const c in G) for (const g of G[c]) for (const id of g[1].split(' ')) {
  if (inG[id]) fehler.push(`${id}: steht mehrfach in G`);
  inG[id] = c;
  if (!B[id]) fehler.push(`${id}: in G, aber nicht in M`);
  else if (B[id].s[0] !== c) fehler.push(`${id}: in G unter ${c}, das erste Fach in M ist ${B[id].s[0]}`);
}
for (const k in P) if (!B[P[k]]) fehler.push(`${P[k]}: in P, aber nicht in M`);
for (const m of M) if (m.ac ? !inA.includes(m.id) : !inG[m.id]) fehler.push(`${m.id}: fehlt in ${m.ac ? 'A (Flugzeugart)' : 'G (Thema)'}`);

const zeile = (id, name) => `- [${name || B[id].t}](${id}/)`;
const teil = (titel, ids, namen) => { const l = ids.split(' ').filter(id => B[id]); return l.length ? `**${titel}**\n\n${l.map(id => zeile(id, namen && AN[id])).join('\n')}\n` : ''; };
const block = (titel, n, inhalt) => `<details>\n<summary><b>${titel.replace(/&/g, '&amp;')}</b> (${n})</summary>\n\n${inhalt.filter(Boolean).join('\n')}\n</details>\n`;
const liste = Object.keys(G).sort().map(c => block(`${c} ${S[c]}`, M.filter(m => !m.ac && m.s[0] === c).length, G[c].map(g => teil(g[0], g[1])))).join('\n') +
  '\n' + block('Aircraft', inA.filter(id => B[id]).length, A.map(a => teil(a[1], a[2], true)));
const kopf = `${M.length} Modelle, geordnet nach dem Hauptfach. Ein Fach anklicken, um es aufzuklappen.\n\n`;

const alt = lies('README.md');
const neu = alt.replace(/(<!-- liste:anfang[^\n]*-->\n)[\s\S]*(<!-- liste:ende -->)/, (_, a, b) => a + '\n' + kopf + liste + '\n' + b);
if (process.argv.includes('--pruefen')) { if (neu !== alt) fehler.push('README.md: Liste veraltet, node gemeinsam/uebersicht.js ausführen'); }
else if (neu !== alt) fs.writeFileSync(path.join(R, 'README.md'), neu);

if (fehler.length) { console.error(fehler.join('\n')); process.exit(1); }
console.log(`${M.length} Modelle in Ordnung`);
