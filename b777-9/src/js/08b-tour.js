/* ====================== RUNDGANG: DIE BESONDERHEITEN DER 777-9 ====================== */
/* Jede Station: sichtbare Teile, Schnitt, Kamera, Flugzeugzustand und ein Erklärtext. Zielgruppe: ATPL-Schüler. */
const TOUR = [
  { name: 'Das längste Verkehrsflugzeug', tag: 'Masse', view: 'side', preset: 'aussen', cmp: true, set: { phase: 'park' },
    kurz: 'Mit 76,73 m Länge löst die 777-9 die 747-8 als längstes Verkehrsflugzeug ab. Der orange Umriss zeigt zum Vergleich eine A321neo am selben Haltepunkt.',
    html: '<p>Die 777X ist die dritte Generation der 777: ein gestreckter Rumpf der 777-300ER mit neuem Flügel, neuen Triebwerken und einer Kabine im Stil der 787. Boeing entwickelt zwei Versionen, die 777-9 für Passagiere und die 777-8F als Frachter.</p><dl class="facts"><div><dt>Länge</dt><dd>76,73 m</dd></div><div><dt>Spannweite</dt><dd>' + WGL_SPAN.toFixed(1).replace('.', ',') + ' m mit Winglets</dd></div><div><dt>Höhe</dt><dd>19,53 m</dd></div><div><dt>Höchstabflugmasse</dt><dd>351,5 t</dd></div><div><dt>Höchstlandemasse</dt><dd>266,3 t</dd></div><div><dt>Kraftstoff</dt><dd>197 356 L</dd></div><div><dt>Reichweite</dt><dd>ca. 13 500 km</dd></div><div><dt>Sitze</dt><dd>426 typisch in 2 Klassen</dd></div></dl><p class="fine">Stand Dezember 2026: Die Zulassung läuft, die erste Auslieferung erwartet Boeing für 2027.</p>' },
  { name: 'Winglets', tag: '57', view: 'winglet', preset: 'aussen', set: { phase: 'park' },
    kurz: 'An den Flügelspitzen biegen feste Winglets nach oben. Sie schwächen den Randwirbel und senken so den induzierten Widerstand.',
    html: '<p>An der Flügelspitze strömt Luft von der Unterseite (Überdruck) um die Spitze auf die Oberseite (Unterdruck). So entsteht der Randwirbel; er neigt die Anströmung nach unten und kostet induzierten Widerstand.</p><ol class="steps"><li>Das Winglet hält die Strömung an der Spitze zurück und verkleinert den Wirbel.</li><li>Am grössten ist der Gewinn bei hohem Auftriebsbeiwert, also im Steigflug und bei schwerem Flugzeug.</li><li>Ein Winglet wirkt ähnlich wie mehr Spannweite, braucht aber weniger Platz am Gate.</li></ol><p class="fine">Die Serien-777-9 löst das anders: Sie hat klappbare, schräg nach hinten gezogene Spitzen (71,75 m im Flug, 64,85 m am Boden). Dieses Modell zeigt feste Winglets.</p>' },
  { name: 'Der CFK-Flügel', tag: '57', view: 'top', preset: 'struktur', set: { phase: 'park' },
    kurz: 'Der Flügel ist aus kohlenstofffaserverstärktem Kunststoff gebaut, länger und dünner als bei der 777 und mit grösserer Streckung.',
    html: '<p>CFK erlaubt eine schlankere Form bei gleicher Festigkeit; Holme und Schalen werden in Everett in einer eigens gebauten Halle in Autoklaven ausgehärtet. Die Vorderkante ist rund 33° gepfeilt, die Hinterkante innen fast gerade (Yehudi), damit das Fahrwerk Platz hat und die Klappen innen gross sind.</p><ul class="exam"><li>Grössere Streckung ⇒ kleinerer induzierter Widerstand ⇒ weniger Verbrauch im Steigflug und Reiseflug.</li><li>Dünneres Profil ⇒ höhere kritische Machzahl möglich, aber weniger Tankvolumen je Meter.</li><li>Ein langer Flügel verwindet sich stärker: darum sitzt das wichtigste Querruder (Flaperon) innen.</li></ul>' },
  { name: 'GE9X: das grösste Triebwerk', tag: '72', view: 'eng', preset: 'triebwerk', set: { phase: 'park', eng: [true, true], thr: 0.05, doorCmd: 0, apu: true },
    kurz: 'Der Fan misst 3,40 m. Nur 16 CFK-Schaufeln mit Stahlkante, ein Gesamtdruckverhältnis von über 60:1 und Bauteile aus keramischem Verbundwerkstoff machen das GE9X rund 10 % sparsamer als das GE90-115B.',
    html: '<p>Die Gondel ist hier durchsichtig: Man sieht Spinner, Fan, Leitschaufeln, die Booster-Stufen, den 11-stufigen Hochdruckverdichter, die Brennkammer mit CMC-Auskleidung und die Turbinen. Der Fan dreht mit der Niederdruckwelle (N1), der Verdichter mit der Hochdruckwelle (N2).</p><dl class="facts"><div><dt>Schub 777-9</dt><dd>ca. 105 000 lbf</dd></div><div><dt>Zulassung</dt><dd>bis 134 300 lbf</dd></div><div><dt>Nebenstromverhältnis</dt><dd>ca. 10:1</dd></div><div><dt>Verdichter</dt><dd>1 Fan, 3 Booster, 11 HD</dd></div><div><dt>Turbine</dt><dd>2 HD, 6 ND</dd></div></dl><p>Wenige, breite Schaufeln bedeuten weniger Gewicht und einen langsameren, leiseren Fan. Die grosse Gondel braucht Bodenfreiheit: Darum sitzt das Triebwerk weit vorn und hoch am Flügel.</p>' },
  { name: 'Hochauftrieb: Klappen, Slats, Drooped Spoilers', tag: '27', view: 'hl', preset: 'aussen', set: { phase: 'ldg', gearCmd: 1, air: true }, ghost: [],
    kurz: 'Für die Landung (Flaps 30) fahren sieben Vorflügel mit Spalt aus, die Klappen gehen nach hinten unten, Flaperons und Querruder hängen mit, und die Spoiler senken sich auf die Klappen.',
    html: '<p>Die 777X nutzt einfach spaltige Klappen. Den sauberen Spalt zwischen Flügel und Klappe formen die Spoiler: Sie schwenken mit den Klappen leicht nach unten (Drooped Spoilers). Das spart Gewicht und Mechanik gegenüber doppelt spaltigen Klappen.</p><ul class="exam"><li>Vorflügel: abgedichtet für den Start (wenig Widerstand), mit Spalt für die Landung (hoher maximaler Auftriebsbeiwert).</li><li>Flaperon: Querruder und Klappe zugleich, hinter dem Triebwerk.</li><li>Äussere Querruder: im Reiseflug blockiert, sonst Querruderumkehr am elastischen Flügel.</li></ul>' },
  { name: 'Sechsrad-Hauptfahrwerk', tag: '32', view: 'gear', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Zwei Drehgestelle mit je sechs Rädern verteilen 351 t auf 12 Hauptfahrwerksräder. Die hinterste Achse lenkt mit, damit die Reifen in engen Kurven nicht radieren.',
    html: '<p>Mehr Räder bedeuten weniger Last je Rad und damit eine kleinere Pistenbelastung (ACR/PCR). So darf die 777-9 auf den gleichen Pisten landen wie die 777. Die Beine schwenken zum Einfahren nach innen; das Bugfahrwerk fährt nach vorn ein.</p><dl class="facts"><div><dt>Spurweite</dt><dd>10,82 m</dd></div><div><dt>Radstand</dt><dd>32,33 m</dd></div><div><dt>Hauptreifen</dt><dd>52 × 21.0R22, 15,4 bar</dd></div><div><dt>Bugreifen</dt><dd>43 × 17.5R17</dd></div></dl>', act: 'gear' },
  { name: 'Cockpit: Fly-by-Wire mit Steuerhorn', tag: '22 / 27', view: 'cockpit', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Boeing bleibt beim Steuerhorn, obwohl die 777 seit 1995 Fly-by-Wire fliegt. Die Hörner beider Piloten sind gekoppelt und bewegen sich mit dem Autopiloten.',
    html: '<p>Die Flugsteuerrechner (bei der 777X von BAE Systems) arbeiten in drei Stufen: Normal, Secondary und Direct. Im Normal Mode schützen Hüllkurvenfunktionen vor Strömungsabriss, Überdrehzahl und zu grosser Querlage. Anders als bei Airbus kann der Pilot diese Grenzen mit grosser Kraft am Horn übersteuern (weiche Grenzen).</p><ul class="exam"><li>Nicksteuerung C*U: Das Horn befiehlt Nickrate und Lastvielfaches, die Trimmung hält die Geschwindigkeit.</li><li>TAC: automatischer Seitenruderausschlag bei Triebwerksausfall.</li><li>Neu: Touchscreens und grössere Anzeigen nach dem Vorbild der 787.</li></ul>' },
  { name: 'Kabine und Fracht', tag: '25', view: 'top', preset: 'kabine', set: { phase: 'park' },
    kurz: 'Oben aufgeschnitten: Business-Suiten 1-2-1 vorn, dahinter Economy 3-4-3 mit zehn Sitzen pro Reihe. Unter dem Boden stehen LD3-Container im vorderen und hinteren Frachtraum.',
    html: '<p>Die dünneren Kabinenwände bringen rund 10 cm mehr Breite: Bei 10 Sitzen pro Reihe zählt jeder Zentimeter. Dazu kommen grössere, höhere Fenster, ein Kabinendruck entsprechend 6 000 ft und mehr Luftfeuchtigkeit, was Müdigkeit auf Langstrecken mindert.</p><p>Mit dem Querschnitt (Rumpfschnitt › Quer) sieht man, wie Kabine, Frachtraum und Flügelkasten übereinander liegen.</p>' },
  { name: 'Systeme im Überblick', tag: '21–36', view: 'home', preset: 'roentgen', set: { phase: 'to' },
    kurz: 'Drei Hydrauliksysteme (L, C, R) mit 3 000 psi, Zapfluft von den GE9X für Klima und Enteisung, zwei Generatoren und die APU. Die Streifen zeigen, wo gerade etwas fliesst.',
    html: '<p>Anders als die 787 ist die 777X kein „More Electric Aircraft“: Sie nutzt Zapfluft wie die 777. Neu sind ein leistungsfähigeres Stromnetz (ELMS von GE, rund 30 % mehr Leistung) und stärkere Backup-Generatoren.</p><ul class="exam"><li>Hydraulik L und R: Triebwerkspumpe plus Elektropumpe.</li><li>Hydraulik C: zwei Elektropumpen, zwei luftgetriebene Pumpen, Notversorgung durch die RAT.</li><li>Kraftstoff: zwei Haupttanks, Mitteltank, Querspeisung, Schnellablass.</li></ul><p>Im Modus „Modell“ lässt sich jedes System einzeln einblenden und anklicken.</p>' }
];
const MODE_TABS = { model: ['Teile', 'Info', 'Bedienung', 'Ansicht'], sys: ['Stationen', 'Erklärung', 'Bedienung', 'Ansicht'] };
const sysListEl = $('sysList'), docEl = $('doc');
TOUR.forEach((d, i) => {
  const li = document.createElement('li');
  li.innerHTML = '<button type="button" data-i="' + i + '"><span class="ata"><i style="--c:#ffb224"></i>Nr. ' + (i + 1) + '</span><b>' + esc(d.name) + '</b></button>';
  sysListEl.appendChild(li); d.btn = li.firstChild;
});
sysListEl.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; showStop(TOUR[+b.dataset.i]); if (PHONE.matches) setTab('info'); });
function setMode(m) {
  if (m === S.mode || !MODE_TABS[m]) return;
  S.mode = m; document.body.dataset.mode = m; document.body.dataset.rp = '';
  document.querySelectorAll('#modes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
  document.querySelectorAll('#tabs button').forEach((b, i) => { b.textContent = MODE_TABS[m][i]; });
  if (m === 'model') { S.lblOnly = null; select(null); setCompare(false); runPreset(PRESETS[0]); }
  if (m === 'sys') { select(null); showStop(S.stop || TOUR[0]); }
  setTab('teile'); lastLive = ''; syncLive(true); dirty = true;
}
$('modes').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) setMode(b.dataset.m); });
document.querySelectorAll('#tabs button').forEach((b, i) => { b.textContent = MODE_TABS.model[i]; });
const STOP_ACTS = {
  gear: () => '<button type="button" class="btn prim" data-a="gear">' + (A.gearCmd ? 'Fahrwerk einfahren' : 'Fahrwerk ausfahren') + '</button>'
};
function showStop(d) {
  S.stop = d;
  const p = PRESETS.filter(q => q.id === d.preset)[0];
  if (d.set.phase) setPhase(d.set.phase);
  Object.keys(d.set).forEach(k => { if (k !== 'phase') A[k] = Array.isArray(d.set[k]) ? d.set[k].slice() : d.set[k]; });
  syncCtl();
  comps.forEach(c => { c.vis = p.vis.indexOf(c.id) >= 0; const g = p.ghost.indexOf(c.id) >= 0; if (g !== c.ghost) { c.ghost = g; applyGhost(c); } });
  S.preset = p.id; S.cut = p.cut; applyCut(); applyVis(); setCompare(!!d.cmp);
  goView(d.view);
  TOUR.forEach(x => x.btn.setAttribute('aria-current', x === d));
  renderStop(); dirty = true;
}
function renderStop() {
  const d = S.stop, i = TOUR.indexOf(d);
  docEl.innerHTML = '<div class="dh"><div><p class="ata" style="--c:#ffb224"><i></i>Station ' + (i + 1) + ' von ' + TOUR.length + ' · ' + esc(d.tag) + '</p><h2>' + esc(d.name) + '</h2></div></div>' +
    '<p class="kurz">' + esc(d.kurz) + '</p>' + (d.act ? '<div class="demo">' + STOP_ACTS[d.act]() + '</div>' : '') + d.html +
    '<div class="demo"><button type="button" class="btn" data-a="prev"' + (i ? '' : ' disabled') + '>‹ Zurück</button><button type="button" class="btn prim" data-a="next"' + (i < TOUR.length - 1 ? '' : ' disabled') + '>Weiter ›</button></div>' +
    '<button type="button" class="btn" data-a="ctl" style="width:100%">Bedienung öffnen</button>';
  docEl.scrollTop = 0;
}
docEl.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, i = TOUR.indexOf(S.stop);
  if (a === 'next' && i < TOUR.length - 1) showStop(TOUR[i + 1]);
  if (a === 'prev' && i > 0) showStop(TOUR[i - 1]);
  if (a === 'gear') { A.gearCmd = A.gearCmd ? 0 : 1; if (!A.gearCmd) A.air = true; anyCmd(); renderStop(); }
  if (a === 'ctl') { document.body.dataset.rp = 'ctl'; if (PHONE.matches) setTab('bed'); }
});
$('rpBack').addEventListener('click', () => { document.body.dataset.rp = ''; });

/* ---------- Bildaufbau ---------- */
let CW = 1, CH = 1;
function resize() {
  const r = stage.getBoundingClientRect(); CW = Math.max(1, r.width); CH = Math.max(1, r.height);
  renderer.setSize(CW, CH, false); camera.aspect = CW / CH; camera.updateProjectionMatrix(); dirty = true;
}
const ro = new ResizeObserver(resize); ro.observe(stage); resize();
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
  const st = step(dt), cam = stepCam(dt);
  controls.update();
  if (st.active) syncLive();
  if (st.moved) shadowDirty = true;
  if (Object.keys(FS).some(k => FS[k])) { flowT += dt; FLOW.offset.x = -flowT * 0.9; }
  if (dirty || st.active || cam) {
    /* Nahebene mit dem Abstand mitführen: feinere Tiefenauflösung aus der Ferne, kein Flimmern an Schrift und Fenstern */
    if (!S.inside) { const n = clamp(camera.position.distanceTo(controls.target) * 0.012, 0.1, 0.6); if (Math.abs(n - camera.near) > 0.02) { camera.near = n; camera.updateProjectionMatrix(); } }
    if (shadowDirty) { renderer.shadowMap.needsUpdate = true; shadowDirty = false; }
    renderer.render(scene, camera); drawLabels(CW, CH); dirty = false;
  }
}
