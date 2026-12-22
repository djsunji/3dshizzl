// Baut hud/index.html aus page.html, base.css, dem gemeinsamen Rahmen (../../gemeinsam), der 787-9 (Aussenmodell über
// ../../gemeinsam/flugzeug-auszug.js, dazu das Cockpit aus ../../b787-9/src/js/06-interior.js) und den Skripten in js/.
// Gelände und Luftbild kommen zur Laufzeit aus ../luftraum/ (zh-data.js, zh-aerial.webp, zh-airport.webp).
// Aufruf: node hud/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..');
const rd = f => fs.readFileSync(f, 'utf8').replace(/\n$/, '');
const need = (c, w) => { if (!c) throw new Error('hud/src/build.js: ' + w + ' nicht gefunden'); };
const parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();

/* 787-9 mit Cockpit: Der gemeinsame Auszug lässt das Cockpit weg; hier kommt es aus derselben Quelle dazu */
let b787 = require(path.join(repo, 'gemeinsam', 'flugzeug-auszug.js'))(repo, 'b787-9', 'makeB7879');
{
  const src = rd(path.join(repo, 'b787-9', 'src', 'js', '06-interior.js')), end = src.search(/\nc = comp\(\{\s*id: 'kabine'/);
  need(end > 0, 'Ende des Cockpits in 06-interior.js');
  const ck0 = src.slice(0, end).split('T.sRGBEncoding').join('TEXENC').split('.convertSRGBToLinear()').join('[SRGB_FN]()');
  const mcp = "[['IAS', '300', 150], ['HDG', '274', 400], ['V/S', '', 590], ['ALT', '35000', 790]]"; need(ck0.includes(mcp), 'Werte im MCP');
  const ck = ck0.replace(mcp, "[['IAS', '140', 150], ['HDG', '137', 400], ['V/S', '', 590], ['ALT', '4000', 790]]");   // eingestellte Werte für diesen Anflug
  const mark = "if (typeof poseGear === 'function') poseGear(0);";
  need(b787.includes(mark), 'Marke poseGear'); b787 = b787.replace(mark, () => ck + '\n' + mark);
  need(b787.includes('  ROOT, root, comps, byId,'), 'Rückgabe'); b787 = b787.replace('  ROOT, root, comps, byId,', '  ROOT, root, comps, byId, CK, FT, gnd, GEARX, clamp, sstep,');
}
new Function(b787);
const dbg = '\nwindow.HUDX = { S, U, HZ, SIM, act, go, setLage, openLesson: (k, s) => LES.open(k, s || 0), lessonItems: LESSONS, camera, cabCam, controls, ctl2, renderer, scene, cab, ST: () => ST, REC: () => REC, frame, resize, get LES() { return LES; } };';
const js = '(function () {\n"use strict";\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + rd(path.join(here, 'js', f))).join('\n') + dbg + '\n})();';
new Function(js);
const out = rd(path.join(here, 'page.html')).replace('/*RAHMEN*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.css'))).replace('/*BASECSS*/', () => rd(path.join(here, 'base.css')))
  .replace('/*RAHMENJS*/', () => rd(path.join(repo, 'gemeinsam', 'rahmen.js'))).replace('/*B787*/', () => b787).replace('/*JS*/', () => js) + '\n';
const file = path.join(here, '..', 'index.html');
fs.writeFileSync(file, out);
console.log(path.relative(repo, file), Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
