// Baut enteisung/index.html aus page.html, dem gemeinsamen Rahmen (../../gemeinsam) und den Skripten in js/ (der Reihe nach).
// Bühne, Welt und Menschen kommen aus ../../unfall/src/js (hier verschneit), Schilder und base.css aus ../../lufttuechtigkeit/src,
// die Flugzeuge aus ihren eigenen Seiten: A321neo und Cessna 172. Fehlt eine Marke in den Quellen, bricht der Bau ab.
// Aufruf: node enteisung/src/build.js
const fs = require('fs'), path = require('path');
const here = __dirname, repo = path.join(here, '..', '..'), rdf = (...p) => fs.readFileSync(path.join(repo, ...p), 'utf8');
const need = (c, w) => { if (!c) throw new Error('Marke fehlt: ' + w); };
const cut = (s, a, b) => { const i = s.indexOf(a), j = b ? s.indexOf(b, i + 1) : s.length; need(i >= 0, a); need(j > i, b); return s.slice(i, j); };
const swap = (s, a, b) => { need(s.includes(a), a); return s.replace(a, () => b); };
const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8'), parts = fs.readdirSync(path.join(here, 'js')).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const vol = rdf('gemeinsam', 'volumenwolken.js').replace(/\nif \(typeof module[^\n]*\n?$/, '\n');
// Bühne: statt Rauch und Flammen zeichnet der Volumendurchgang Sprühnebel und Dampf (45-nebel.js liefert GLSL und Werte)
let bue = rdf('unfall', 'src', 'js', '20-szene.js');
bue = swap(bue, cut(bue, '  // Rauchfahne und Flammen', '  // Wolken: Schicht'), '${MIST_GLSL}\n');
bue = swap(bue, 'uniform vec4 uCl; uniform vec2 uClO;', 'uniform vec4 uCl; uniform vec2 uClO;\n${MIST_HEAD}');
bue = swap(bue, 'uClO: { value: new T.Vector2(0, 0) },', 'uClO: { value: new T.Vector2(0, 0) }, ...MISTU,');
// Welt: verschneit, Nebel einstellbar; der Boden bleibt unter dem Flugzeug stehen und verschiebt nur sein Muster (LOFF)
let welt = rdf('unfall', 'src', 'js', '25-welt.js');
welt = swap(welt, "const FOG_GLSL = '", "const FOG_GLSL = 'uniform float uFogK; ");
welt = swap(welt, 'uWet: { value: 0 },', 'uWet: { value: 0 }, uFogK: FOGK, uSnow: SNOWG, uOff: LOFF,');
welt = swap(welt, 'vec2 p = vW.xz; float px', 'vec2 p = vW.xz - uOff; float px');
welt = swap(welt, 'uniform vec3 uFire;', 'uniform float uSnow; uniform vec2 uOff; uniform vec3 uFire;');
welt = swap(welt, 'float lit = mix(', `{ float dr = fb(p / vec2(26.0, 9.0)), pl = 0.5 + 0.5 * sin(p.y * 1.1 + 2.0 * fb(p / 30.0)); vec3 sn = vec3(0.60, 0.645, 0.71) * (0.86 + 0.22 * fb(p / 17.0)) * (0.94 + 0.12 * mix(0.5, vn(p * 2.3), mid)) * (0.95 + 0.1 * mix(0.5, vn(p * 11.0), fine));
    float cov = mix(1.0, 0.16 + 0.62 * smoothstep(0.42, 0.72, dr) + 0.12 * pl * mid, pav); c = mix(c, sn, uSnow * cov); }
  float lit = mix(`);
welt = swap(welt, 'fogTo(c, vW, 0.00006)', 'fogTo(c, vW, uFogK)'); welt = swap(welt, 'fogTo(c, vW, 0.00007)', 'fogTo(c, vW, uFogK)');
welt = swap(welt, 'uGrey: U.uGrey }, vertexColors', 'uGrey: U.uGrey, uFogK: FOGK }, vertexColors');
welt = swap(welt, "mStd('#3f5a2c'", "mStd('#c9d3d4'"); welt = swap(welt, 'c.setHSL(0.24 + rnd() * 0.07, 0.3, 0.38 + rnd() * 0.3)', 'c.setHSL(0.42 + rnd() * 0.08, 0.14, 0.10 + rnd() * rnd() * 0.62)');
welt = swap(welt, "lin('#4d6349'), b = lin('#7d8a83')", "lin('#7f8f98'), b = lin('#e8eef4')");
welt = welt.replace(cut(welt, '// Löschfahrzeuge:', '// Pistenzahl 09'), '');
// Der Boden als feines Gitter um die Mitte, sonst verschluckt er wegen ungenauer Tiefe die Markierungen
welt = swap(welt, "{ const m = mesh(new T.PlaneGeometry(40000, 40000), groundM, LAND, [0, 0, 0], [-Math.PI / 2, 0, 0]); m.renderOrder = -5; }", "{ const e = [-20000, -4000, -900, -400, -200, -120, -80, -50, -30, -15, 0, 15, 30, 50, 80, 120, 200, 400, 900, 4000, 20000], n = e.length - 1, g = new T.PlaneGeometry(1, 1, n, n), p = g.attributes.position; for (let k = 0; k < p.count; k++) p.setXY(k, e[k % (n + 1)], e[n - Math.floor(k / (n + 1))]); g.computeBoundingSphere(); const m = mesh(g, groundM, scene, [0, 0, 0], [-Math.PI / 2, 0, 0]); m.renderOrder = -5; m.name = 'boden'; }");
welt = swap(welt, "polygonOffsetUnits: -8 }), LAND, [0, 0.012, 0]", "polygonOffsetUnits: -8 }), scene, [0, 0.012, 0]");
const mensch = swap(cut(rdf('unfall', 'src', 'js', '30-flugzeug.js'), '/* ---------- Menschen', '/* ---------- Spritzwasser'), 'const NP = 20', 'const NP = 8');
const lt = f => rdf('lufttuechtigkeit', 'src', 'js', f), teile = cut(lt('30-flugzeug.js'), '// Quader mit gerundeten Kanten') + '\n' + cut(lt('40-defekte.js'), 'function plate(', '// Fähnchen');
const bake = cut(rdf('feuerwehr', 'src', 'js', '20-szene.js'), 'function bake(g, keep) {', '\n}\n') + '\n}\n';
const EXTRA = { '15-nebel.js': [['unfall 20-szene.js (Nebel statt Rauch)', bue], ['unfall 25-welt.js (verschneit)', welt], ['unfall 30-flugzeug.js (Menschen)', mensch], ['lufttuechtigkeit (Quader, Schilder)', teile], ['feuerwehr (bake)', bake]] };
const js = '(function () {\n"use strict";\n/* ---- gemeinsam/volumenwolken.js ---- */\n' + vol + '\n' + parts.map(f => '/* ---- ' + f + ' ---- */\n' + fs.readFileSync(path.join(here, 'js', f), 'utf8') + (EXTRA[f] || []).map(([n, s]) => '\n/* ---- ' + n + ' ---- */\n' + s).join('')).join('\n') + '\n})();';
new Function(js);
const flug = [require('../../instrumente/src/c172-auszug.js')(path.join(repo, 'cessna-172', 'src', 'js')), require('../../a321neo/src/a321-auszug.js')(repo)].join('\n'); new Function(flug);
let out = page; for (const [k, v] of [['/*RAHMEN*/', rdf('gemeinsam', 'rahmen.css')], ['/*BASECSS*/', rdf('lufttuechtigkeit', 'src', 'base.css')], ['/*RAHMENJS*/', rdf('gemeinsam', 'rahmen.js')], ['/*FLUGZEUGE*/', flug], ['/*JS*/', js]]) out = swap(out, k, v.replace(/\n$/, ''));
fs.writeFileSync(path.join(here, '..', 'index.html'), out); console.log('enteisung/index.html', Buffer.byteLength(out), 'Bytes', '(' + parts.join(', ') + ')');
