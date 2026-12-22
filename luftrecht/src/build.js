// Baut luftrecht/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam) und den Skripten in js/.
// Flugzeuge beim Bauen ausgeschnitten: A350-900, 787-9, A321neo, F/A-18C, H145, Cessna 172. Bilder zur Laufzeit: ../navigationsglobus/earth.webp, ../gnss/earth-water.webp.
// Aufruf: node luftrecht/src/build.js   (window.LAW steht für Prüfungen bereit)
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), G = f => require(path.join(repo, 'gemeinsam', f));
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const ac = [G('flugzeug-auszug.js')(repo, 'a350-900', 'makeA359'), G('flugzeug-auszug.js')(repo, 'b787-9', 'makeB7879'), require(path.join(repo, 'a321neo', 'src', 'a321-auszug.js'))(repo), G('jet-auszug.js')(repo, 'fa-18c', 'makeFA18C'), G('heli-auszug.js')(repo, 'h145', 'makeH145')].join('\n');
const c172 = require(path.join(repo, 'instrumente', 'src', 'c172-auszug.js'))(path.join(repo, 'cessna-172', 'src', 'js'));
const js = '(function () {\n"use strict";\n' + c172 + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + rd(path.join(here, 'js', f)).replace(/\nif \(typeof module[^\n]*$/, '')).join('\n') + '\n})();';
new Function(js); new Function(ac);
let out = rd(path.join(here, 'page.html')) + '\n';
for (const [k, v] of [['/*RAHMEN*/', rd(path.join(repo, 'gemeinsam', 'rahmen.css'))], ['/*BASECSS*/', rd(path.join(here, 'base.css'))], ['/*RAHMENJS*/', rd(path.join(repo, 'gemeinsam', 'rahmen.js'))], ['/*FLUGZEUGE*/', ac], ['/*JS*/', js]]) {
  if (!out.includes(k)) throw new Error('Marke fehlt: ' + k); out = out.replace(k, () => v);
}
fs.writeFileSync(path.join(here, '..', 'index.html'), out);
console.log('luftrecht/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
