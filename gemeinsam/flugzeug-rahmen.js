// Gemeinsamer Rahmen «A · Panel rechts» für die Flugzeugmodelle (a321neo, a350-900, a380, b737-200, b747-8, b777-9,
// b787-9, dash8-400). Dejan 15.12.2026: «bau menü etc für die flieger». Die Flugzeugseiten haben alle denselben Aufbau
// (#head mit #modes, #side mit #mPane/#sysPane/#pofPane, #stage, #info, #bar, #pofBar, #insp mit #ctl/#doc/#pofChart/
// #pofSliders, #tabs fürs Handy). Dieses Skript ordnet sie in den Rahmen der übrigen Modelle ein: Kopfzeile wie die App,
// 3D-Bild links, Panel rechts mit Reitern, Farben und Schrift der App (hell/dunkel), am Handy Reiter unten.
// Die Logik der Seiten bleibt: Reiter wählen den Modus über die (versteckten) Knöpfe in #modes.
//
// Aufruf: node gemeinsam/flugzeug-rahmen.js <shell.html> <rahmen.json> <ziel.html>
// rahmen.json: { title, short, sub, chip, chipTitle, about: [Absätze HTML] }
const fs = require('fs'), path = require('path');

function block(html, id, tag) {
  // ganzes Element mit id (verschachtelte gleiche Tags werden mitgezählt)
  const start = html.search(new RegExp('<' + tag + '\\b[^>]*\\bid="' + id + '"'));
  if (start < 0) return null;
  const re = new RegExp('<(/?)' + tag + '\\b[^>]*>', 'g'); re.lastIndex = start;
  let depth = 0, m;
  while ((m = re.exec(html))) {
    if (m[1]) { depth--; if (depth === 0) return { start, end: re.lastIndex, html: html.slice(start, re.lastIndex) }; }
    else if (!/\/>$/.test(m[0])) depth++;
  }
  throw new Error('kein Ende für #' + id);
}
const inner = b => b.html.replace(/^<[^>]+>/, '').replace(/<\/[a-z]+>$/, '');

const ICON = {
  parts: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5"/>',
  controls: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  systems: '<path d="M4 5h16v14H4zM8 9h8M8 13h5"/>',
  physics: '<path d="M3 15c4-7 14-7 18 0"/><path d="M12 4v7M9 8l3 3 3-3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>'
};

// Farben der alten dunklen Seite → Farben der App (Rahmen)
const CSSMAP = [
  [/#cbd5de/gi, 'var(--ar-text)'], [/#162130/gi, 'var(--ar-accent-bg)'], [/#22303f/gi, 'var(--ar-accent-bg)'],
  [/#2a2210/gi, 'var(--ar-accent-bg)'], [/#1a1204/gi, 'var(--ar-ptext)'], [/#0d1620/gi, 'var(--ar-bg)'],
  [/#121b25/gi, 'var(--ar-surface)'], [/#0c131b/gi, 'var(--ar-surface)'], [/#6b4d12/gi, 'var(--ar-border)'],
  [/#23506a/gi, 'var(--ar-border)'], [/#bfe6f7/gi, 'var(--ar-text)'], [/#3a4a5a/gi, 'var(--ar-border)'],
  [/rgba\(\s*12,\s*19,\s*27,\s*\.(\d+)\)/g, 'var(--ar-glass)'], [/rgba\(\s*18,\s*27,\s*37,\s*\.(\d+)\)/g, 'var(--ar-glass)'],
  [/rgba\(\s*255,\s*178,\s*36,\s*\.0?7\)/g, 'var(--ar-accent-bg)'], [/rgba\(\s*86,\s*194,\s*240,\s*\.0?7\)/g, 'var(--ar-accent-bg)'],
  [/#3a1214/gi, 'var(--ar-bad-bg)'], [/#ffe3e3/gi, 'var(--ar-bad)']
];

// Altes Layout (Raster des Körpers, Handy-Raster) entfernen, Rest bleibt für die Bausteine
function cleanCss(css) {
  // @media-Blöcke mit Layout für Breite (900, 1240 …) weg; Bewegung bleibt
  let out = '', i = 0;
  while (i < css.length) {
    const m = css.slice(i).match(/@media\s*\((max|min)-width[^)]*\)\s*\{/);
    if (!m) { out += css.slice(i); break; }
    const s = i + m.index; out += css.slice(i, s);
    let d = 0, j = s + m[0].length - 1;
    for (; j < css.length; j++) { if (css[j] === '{') d++; else if (css[j] === '}') { d--; if (d === 0) break; } }
    i = j + 1;
  }
  out = out.replace(/(^|\n)\s*body\s*\{[^}]*\}/, '$1')
    .replace(/body\[data-mode="(sys|pof)"\]\s*\{\s*grid-template-columns[^}]*\}/g, '')
    .replace(/:root\s*\{[^}]*\}/, '');
  CSSMAP.forEach(([a, b]) => { out = out.replace(a, b); });
  return out;
}

const VARS = `:root{--bg:var(--ar-bg);--panel:var(--ar-surface);--raise:var(--ar-bg);--line:var(--ar-border);--text:var(--ar-text);--muted:var(--ar-muted);--accent:var(--ar-primary);--cold:#1e8ff0;--hot:#e8590c;--font-display:var(--ar-font);--font-body:var(--ar-font);--font-mono:ui-monospace,"SF Mono",Menlo,Consolas,monospace}`;

// Neues Layout im Rahmen
const LAYOUT = `
body.ar-body{display:block;overflow:hidden}
@media (max-width:820px){body.ar-body{overflow:auto}}
.ar-side .pane{display:flex;flex-direction:column;flex:none;min-height:0}
.ar-side #list,.ar-side #sysList,.ar-side #lesText{overflow:visible;flex:none}
.ar-side .sec-h{padding:0 0 8px;font:700 12px/1.3 var(--ar-font);letter-spacing:.6px;text-transform:uppercase;color:var(--ar-muted)}
.ar-side .sec-h+*{margin-top:0}
.ar-side #presets{padding:0 0 14px;margin-bottom:6px}
.ar-side .grp-h{padding:14px 0 4px 2px}
.ar-side .grp-h h3,.ar-side .blk h3,.ar-side #doc h3,.ar-side #lesText h3{font:700 12px/1.3 var(--ar-font);letter-spacing:.6px;text-transform:uppercase;color:var(--ar-muted)}
.ar-side .row{padding:0 4px 0 2px;border-radius:10px}
.ar-side .row.sel{border-left-color:var(--ar-primary)}
.ar-side #ctl,.ar-side #doc,.ar-side #pofChart,.ar-side #pofSliders{display:block;padding:0;overflow:visible;flex:none;border:0}
.ar-side #ctl .sec-h{padding:0 0 8px}
.ar-side #pofChart{margin-top:16px;padding-top:14px;border-top:1px solid var(--ar-border)}
.ar-side #pofSliders{margin-top:16px}
.ar-side #pofChart .sec-h,.ar-side #pofSliders .sec-h,.ar-side #doc .sec-h{padding:0 0 8px}
.ar-side #doc{margin-bottom:18px}
.ar-side #doc:empty{display:none}
.ar-side #info{position:static;display:block;width:auto;max-width:none;max-height:none;margin:0 0 16px;box-shadow:var(--ar-shadow);background:var(--ar-surface);border:1px solid var(--ar-border);border-radius:14px}
.ar-side #info[hidden]{display:none}
.ar-side #lesList{border-bottom:1px solid var(--ar-border);margin-bottom:6px}
.ar-side #lesList button,.ar-side #sysList button{border-radius:8px}
.ar-side #doc h2,.ar-side #lesText h2,.ar-side #info h2{font:700 20px/1.2 var(--ar-font);letter-spacing:-.2px}
.ar-side .btn,.ar-side #presets button,.ar-side .grid-btn button,.ar-side .pn button{border-radius:10px;background:var(--ar-surface);font-family:var(--ar-font)}
.ar-side .btn.prim{background:var(--ar-primary);color:var(--ar-ptext)}
.ar-side .seg{border-radius:10px}
.ar-stage{background:radial-gradient(120% 90% at 50% 35%,var(--ar-surface) 0%,var(--ar-bg) 75%)}
.ar-stage #bar,.ar-stage #pofBar{position:absolute;left:12px;right:12px;bottom:12px;margin:0;justify-content:flex-start;max-width:none}
.ar-stage #bar .tool,.ar-stage #pofBar .tool{background:var(--ar-glass);border-color:var(--ar-border);border-radius:14px}
.ar-stage #hint{max-width:calc(100% - 40px);color:#3d4a5c;background:rgba(255,255,255,.72);padding:3px 8px;border-radius:6px}
.ar-stage #legend{bottom:auto;top:12px;left:auto;right:12px;align-items:flex-end}
body[data-mode="pof"] .ar-stage #bar{display:none}
.ar-stage #arOpt{position:absolute;left:12px;bottom:12px;z-index:6;display:inline-flex;align-items:center;gap:6px;padding:7px 12px;border:1px solid var(--ar-border);border-radius:999px;background:var(--ar-glass);color:var(--ar-text);font:600 13px/1 var(--ar-font);cursor:pointer;backdrop-filter:blur(8px)}
.ar-stage #arOpt svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}
body:not(.ar-opt) .ar-stage #bar{display:none}
body.ar-opt .ar-stage #bar{bottom:56px}
body[data-mode="pof"] .ar-stage #arOpt{display:none}
body:not([data-mode="pof"]) .ar-stage #pofBar{display:none}
body[data-mode="pof"] .ar-stage #pofBar{display:flex}
.ar-stage .lbl,.ar-stage .plbl{font-family:var(--ar-font);letter-spacing:.02em}
.ar-specs{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 6px;padding:0;list-style:none}
.ar-specs li{display:flex;flex-direction:column;gap:2px;padding:9px 11px;border:1px solid var(--ar-border);border-radius:12px;background:var(--ar-bg)}
.ar-specs b{font:600 15px/1.2 var(--ar-font);font-variant-numeric:tabular-nums}
.ar-specs span{font-size:12px;color:var(--ar-muted)}
#head,#tabs,#modes,.rpopen{display:none!important}
body[data-mode="sys"] .ar-side .rpback{display:block}
@media (max-width:820px){
  main.ar-stage#stage{position:sticky}
  .ar-stage #bar,.ar-stage #pofBar{left:6px;right:6px;bottom:6px;gap:4px;flex-wrap:nowrap;overflow-x:auto;touch-action:pan-x}
  .ar-stage #bar .tool,.ar-stage #pofBar .tool{flex:none;padding:4px 6px 5px}
  .ar-stage #legend,.ar-stage #hint{display:none}
  .ar-stage #arOpt{left:6px;bottom:6px}
  body.ar-opt .ar-stage #bar{bottom:46px}
}
@media (max-width: 820px) { #pofHud { left: 8px; top: 8px; right: 8px; max-width: none; padding: 5px 9px 6px; } #pofHud dl { gap: 1px 8px; grid-template-columns: repeat(4, minmax(0, auto)); justify-content: space-between; } #pofHud dl div { gap: 0; } #pofHud dt { font-size: 9.5px; } #pofHud dd { font-size: 12px; } #pofHud .st { margin-top: 4px; gap: 3px; max-width: none; } #pofHud .st span { font-size: 10px; padding: 2px 5px 2px 3px; } }   /* Handy: Werte klein, das Flugzeug bleibt sichtbar (Bug-Check 25.12.2026) */
@media (min-width:821px){.ar-tabs{gap:0}.ar-tab{white-space:nowrap;padding-left:9px;padding-right:9px}}`;

function build(shell, meta) {
  let h = shell;
  // Kopf: Sprache, Schrift (Inter wie die App, Google Fonts nur hier; die App ersetzt sie durch ../lib/fonts.css)
  h = h.replace(/<html lang="[a-z]+">/, '<html lang="en">')
    .replace(/<title>[^<]*<\/title>/, '<title>' + meta.title.replace(/&amp;/g, '&').replace(/&/g, '&amp;') + ' · ATPLReady</title>')
    .replace(/<link href="https:\/\/fonts\.googleapis\.com\/css2\?[^"]*" rel="stylesheet">/, '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">');
  h = h.replace(/<style>([\s\S]*?)<\/style>/, (m, css) => '<style>\n/*RAHMEN*/\n' + VARS + '\n' + cleanCss(css) + '\n' + LAYOUT + '\n</style>');
  h = h.replace('/*RAHMEN*/', () => fs.readFileSync(path.join(__dirname, 'rahmen.css'), 'utf8'));

  const body = block(h, 'stage', 'section'); if (!body) throw new Error('#stage fehlt');
  const get = (id, tag) => { const b = block(h, id, tag); if (!b) return ''; return b.html; };
  const head = get('head', 'header'), side = block(h, 'side', 'aside'), insp = block(h, 'insp', 'aside');
  const stage = get('stage', 'section'), info = get('info', 'section'), bar = get('bar', 'div'), pofBar = get('pofBar', 'div'), tabs = get('tabs', 'nav');
  const mPane = get('mPane', 'div'), sysPane = get('sysPane', 'div'), pofPane = get('pofPane', 'div');
  const ctl = get('ctl', 'section'), doc = get('doc', 'section'), pofChart = get('pofChart', 'section'), pofSliders = get('pofSliders', 'section');
  const modes = (head.match(/<div class="seg" id="modes"[\s\S]*?<\/div>/) || [''])[0];
  const specs = (head.match(/<ul class="specs"[\s\S]*?<\/ul>/) || [''])[0].replace('class="specs"', 'class="ar-specs"');
  const hasSys = /data-m="sys"/.test(modes), hasPof = /data-m="pof"/.test(modes);
  // Reiter: Parts · Controls · Systems (oder Tour) · Physics · Info
  const tabsDef = [['parts', 'Parts'], ['controls', 'Controls']];
  if (hasSys) tabsDef.push(['systems', meta.sysTab || 'Systems']);
  if (hasPof) tabsDef.push(['physics', 'Flight physics']);
  tabsDef.push(['info', 'Info']);
  const nav = '<nav class="ar-tabs" role="tablist" aria-label="Menu">' + tabsDef.map(([k, n], i) => '<button type="button" class="ar-tab" role="tab" data-tab="' + k + '" aria-selected="' + (i === 0) + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + (ICON[k] || ICON.systems) + '</svg>' + n + '</button>').join('') + '</nav>';
  const panel = (k, html, hidden) => '<div class="ar-panel" data-panel="' + k + '"' + (hidden ? ' hidden' : '') + '>\n' + html + '\n</div>';
  const about = (meta.about || []).map(p => '<p class="ar-intro">' + p + '</p>').join('\n');
  const panels = [
    panel('parts', info + '\n' + mPane, false),
    panel('controls', ctl, true),
    hasSys ? panel('systems', doc + '\n' + sysPane.replace('<div class="sec-h">', '<div class="sec-h ar-allsys">'), true) : '',
    hasPof ? panel('physics', pofPane + '\n' + pofChart + '\n' + pofSliders, true) : '',
    panel('info', '<h3 class="ar-h3">In numbers</h3>\n' + specs + '\n<h3 class="ar-h3">Keys</h3>\n<ul class="ar-intro" style="padding-left:18px"><li>Drag to rotate, scroll or pinch to zoom, right-click to pan</li><li>Click a part for its details, double-click to fly to it</li><li><b>M</b> menu · <b>F</b> full screen</li></ul>\n<h3 class="ar-h3">About the model</h3>\n' + about, true)
  ].join('\n');
  const stageNew = stage.replace(/^<section id="stage"/, '<main class="ar-stage" id="stage"').replace(/<\/section>$/, '') + '\n' + '<button type="button" id="arOpt" aria-expanded="false" aria-controls="bar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg><span>View options</span></button>' + '\n' + bar + '\n' + pofBar + '\n</main>';
  const headNew = `<header class="ar-head">
  <a class="ar-brand" href="../">ATPL<b>Ready</b></a><span class="ar-sep"></span>
  <div class="ar-title"><h1>${meta.long ? '<span class="lg">' + meta.long + '</span>' : ''}${meta.title}</h1><p>${meta.sub}</p></div><span class="ar-chip" title="${meta.chipTitle || meta.chip}">${meta.chip}</span>
  <div class="ar-act">
    <button type="button" class="ar-btn" data-ar="menu" aria-expanded="true" title="Hide menu (M)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v14H4zM15 5v14"/></svg><span class="ar-lbl">Hide menu</span></button>
    <button type="button" class="ar-btn" data-ar="fs" aria-pressed="false" title="Full screen (F)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg><span class="ar-lbl">Full screen</span></button>
  </div>
  <div hidden>${modes}</div>
</header>`;
  const layout = '<div class="ar">\n' + headNew + '\n' + stageNew + '\n<aside class="ar-side" aria-label="Menu">\n' + nav + '\n' + panels + '\n</aside>\n</div>\n' + tabs.replace('<nav id="tabs"', '<nav id="tabs" hidden') + '\n';
  // alles zwischen <body> und dem ersten <script> ersetzen; data-ar-fk="off": die Flugzeugseiten haben ihren eigenen Schalter für die Schilder
  // (Ansichtsoptionen), darum ohne «Labels · Values» aus rahmen.js
  const b0 = h.indexOf('<body'), b1 = h.indexOf('>', b0) + 1, s0 = h.indexOf('<script', b1);
  h = h.slice(0, b0) + h.slice(b0, b1).replace('<body', '<body class="ar-body" data-ar-fk="off"') + '\n' + layout + h.slice(s0);
  // Rahmen-Skript und Verbindung Reiter ↔ Modus vor </body>
  const glue = `<script>
/*RAHMENJS*/
(function () {
  var MODE = { parts: 'model', systems: 'sys', physics: 'pof' };
  function mode() { return document.body.dataset.mode; }
  function setMode(m) { if (mode() !== m) { var b = document.querySelector('#modes [data-m="' + m + '"]'); if (b) b.click(); } }
  var lock = false;
  Rahmen.init({ onTab: function (t) {
    if (lock) return;
    if (MODE[t]) setMode(MODE[t]);
    else if (t === 'controls' && mode() === 'pof') setMode('model');
  } });
  // Ein Bauteil im Bild gewählt: Karte oben im Reiter Parts
  var info = document.getElementById('info');
  if (info) new MutationObserver(function () { if (!info.hidden && mode() === 'model') { lock = true; Rahmen.show('parts'); lock = false; } }).observe(info, { attributes: true, attributeFilter: ['hidden'] });
  // «Controls» aus der Erklärung eines Systems und zurück
  new MutationObserver(function () {
    if (document.body.dataset.rp === 'ctl') { lock = true; Rahmen.show('controls'); lock = false; }
  }).observe(document.body, { attributes: true, attributeFilter: ['data-rp'] });
  var back = document.getElementById('rpBack');
  if (back) back.addEventListener('click', function () { lock = true; Rahmen.show('systems'); lock = false; });
  // System in der Liste gewählt: Erklärung oben zeigen
  var sl = document.getElementById('sysList'), pn = document.querySelector('[data-panel=systems]');
  if (sl && pn) sl.addEventListener('click', function () { setTimeout(function () { pn.scrollTop = 0; }, 0); });
  // Ansichts-Kästchen im Bild: zuerst versteckt (Dejan 15.12.), Knopf blendet sie ein
  var opt = document.getElementById('arOpt');
  if (opt) opt.addEventListener('click', function () {
    var on = document.body.classList.toggle('ar-opt');
    opt.setAttribute('aria-expanded', on ? 'true' : 'false');
    opt.querySelector('span').textContent = on ? 'Hide view options' : 'View options';
  });
})();
</script>
`;
  h = h.replace(/<\/body>/, glue + '</body>');
  h = h.replace('/*RAHMENJS*/', () => fs.readFileSync(path.join(__dirname, 'rahmen.js'), 'utf8'));
  return h;
}

if (require.main === module) {
  const [src, metaFile, out] = process.argv.slice(2);
  const html = build(fs.readFileSync(src, 'utf8'), JSON.parse(fs.readFileSync(metaFile, 'utf8')));
  fs.writeFileSync(out, html);
  console.log('Rahmen:', out, Buffer.byteLength(html), 'Bytes');
}
module.exports = build;
