/* ====================== RUNDGANG: DIE BESONDERHEITEN DER A350-900 ====================== */
/* Jede Station: sichtbare Teile, Schnitt, Kamera, Flugzeugzustand und ein Erklärtext. Zielgruppe: ATPL-Schüler. */
const TOUR = [
  { name: 'Die A350-900 im Überblick', tag: 'Masse', view: 'side', preset: 'aussen', cmp: true, set: { phase: 'park' },
    kurz: 'Die A350-900 ist 66,80 m lang und hat 64,75 m Spannweite. Der orange Umriss zeigt zum Vergleich eine A321neo am selben Haltepunkt.',
    html: '<p>Die A350 XWB (Extra Wide Body) ist das erste Airbus-Verkehrsflugzeug, dessen Rumpf und Flügel überwiegend aus kohlenstofffaserverstärktem Kunststoff bestehen. Erstflug war am 14. Juni 2013, im Januar 2015 ging sie bei Qatar Airways in Dienst. Zur Familie gehören die A350-900, die gestreckte A350-1000 und der Frachter A350F.</p><dl class="facts"><div><dt>Länge</dt><dd>66,80 m</dd></div><div><dt>Spannweite</dt><dd>64,75 m</dd></div><div><dt>Rumpf</dt><dd>5,96 m breit, 6,09 m hoch</dd></div><div><dt>Höchstabflugmasse</dt><dd>bis 283 t</dd></div><div><dt>Kraftstoff</dt><dd>ca. 141 000 L</dd></div><div><dt>Triebwerke</dt><dd>2 × Rolls-Royce Trent XWB-84</dd></div><div><dt>Sitze</dt><dd>300–350 typisch</dd></div><div><dt>Verbundwerkstoff</dt><dd>53 % der Struktur</dd></div></dl><p class="fine">Masse nach dem Airbus-Handbuch «Aircraft Characteristics – Airport and Maintenance Planning», Rev. Juli 2026.</p>' },
  { name: 'Der Bug mit der schwarzen Maske', tag: '53 / 56', view: 'nose', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Die sechs Cockpitscheiben sitzen in einem schwarz lackierten Band, das hinten rund endet und dessen Unterkante zur Mitte hin ansteigt: das Erkennungszeichen der A350, oft «Waschbärmaske» genannt.',
    html: '<p>Die schwarze Fläche lässt die Scheiben grösser wirken und verdeckt die Rahmen. Die Frontscheiben laufen von der Mitte schräg nach hinten aussen; das hinterste Seitenfenster ist hinten rund. Unter dem Bug sitzen Staurohre, Anstellwinkelgeber und die statischen Druckabnehmer, dahinter der Schacht des Bugfahrwerks.</p><ul class="exam"><li>Auge des Piloten: 3,04 m hinter der Nase, 0,53 m neben der Mitte (Airbus).</li><li>Sicht nach vorn unten: rund 20°, der Boden ist ab rund 14 m vor der Nase sichtbar.</li></ul>' },
  { name: 'Der CFK-Flügel', tag: '57', view: 'top', preset: 'struktur', set: { phase: 'park' },
    kurz: 'Der Flügel ist aus CFK gebaut, rund 31,9° gepfeilt und hat 442 m² Fläche. Die Schalen entstehen in Stade, ausgerüstet wird der Flügel in Broughton (Wales).',
    html: '<p>CFK erlaubt eine schlanke, stark gewölbte Form mit grosser Streckung bei geringem Gewicht. Der Mittelflügelkasten ist ebenfalls aus CFK. Im Reiseflug passt der Flügel seine Wölbung an: Die Klappen fahren dazu um kleine Winkel aus (Variable Camber), um Auftriebsverteilung und Wurzelbiegemoment zu optimieren.</p><ul class="exam"><li>Grössere Streckung ⇒ kleinerer induzierter Widerstand.</li><li>CFK ermüdet kaum und korrodiert nicht ⇒ längere Wartungsintervalle.</li><li>Die Hinterkante knickt innen (Yehudi): Platz für Fahrwerk und grosse innere Klappen.</li></ul>' },
  { name: 'Die hochgebogene Flügelspitze', tag: '57', view: 'tip', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Statt eines angesetzten Winglets biegt sich die Spitze in einer weichen Kurve rund 2 m nach oben. Sie verringert die Randwirbel und damit den induzierten Widerstand.',
    html: '<p>Ein Randwirbel entsteht, weil die Luft an der Spitze von der Unterseite (Überdruck) zur Oberseite (Unterdruck) strömt. Die hochgebogene Spitze vergrössert die wirksame Spannweite, ohne die Spannweite am Boden zu vergrössern: Mit 64,75 m bleibt die A350-900 in ICAO Code E und passt an dieselben Gates wie die 777 und die A330.</p><p>An der Hinterkante der Spitze sitzen das Positionslicht und das Blitzlicht (Strobe).</p>' },
  { name: 'Trent XWB: drei Wellen', tag: '72', view: 'eng', preset: 'triebwerk', set: { phase: 'park', eng: [true, true], thr: 0.05, doorCmd: 0, apu: true },
    kurz: 'Das Rolls-Royce Trent XWB-84 liefert 84 200 lbf Schub. Der Fan misst 3,00 m und hat 22 hohle Titanschaufeln.',
    html: '<p>Die Gondel ist hier durchsichtig: Man sieht Spinner, Fan, Leitschaufeln, den 8-stufigen Mitteldruckverdichter, den 6-stufigen Hochdruckverdichter, die Ringbrennkammer und die Turbinen. Der Fan dreht mit der Niederdruckwelle (N1), Mittel- und Hochdruckwelle (N2, N3) drehen schneller.</p><dl class="facts"><div><dt>Schub</dt><dd>84 200 lbf (375 kN)</dd></div><div><dt>Nebenstromverhältnis</dt><dd>ca. 9,3:1</dd></div><div><dt>Verdichter</dt><dd>Fan, 8 MD, 6 HD</dd></div><div><dt>Turbine</dt><dd>1 HD, 2 MD, 6 ND</dd></div><div><dt>Gondel</dt><dd>3,94 m Durchmesser</dd></div></dl><ul class="exam"><li>Drei Wellen: jede Verdichtergruppe läuft mit ihrer besten Drehzahl, die Wellen sind kurz und steif.</li><li>Im ECAM erscheinen darum N1, N2 und N3.</li></ul>' },
  { name: 'Hochauftrieb: Droop Nose, Vorflügel, Klappen', tag: '27', view: 'hl', preset: 'aussen', set: { phase: 'ldg', gearCmd: 1, air: true }, ghost: [],
    kurz: 'Für die Landung (CONF FULL) senkt sich innen die spaltlose Droop-Nose-Klappe, aussen fahren Vorflügel mit Spalt aus, die Klappen gehen nach hinten unten, und die Spoiler senken sich auf die Klappen.',
    html: '<p>Die A350 hat einfach spaltige Klappen (Adaptive Dropped Hinge Flaps). Den Spalt zwischen Flügel und Klappe formen die Spoiler, die mit den Klappen nach unten schwenken (Droop Spoilers). Die Droop Nose innen ist spaltlos und leiser als ein Vorflügel.</p><ul class="exam"><li>Klappenhebel 0, 1, 2, 3, FULL; am Boden gibt Stellung 1 auch Klappen frei (1+F).</li><li>Im Reiseflug: kleine Klappenausschläge für Variable Camber und Differential Flap Setting (innen und aussen verschieden).</li><li>Zwei Querruder je Flügel, beide hängen mit den Klappen leicht mit (Aileron Droop).</li></ul>' },
  { name: 'Vierrad-Hauptfahrwerk', tag: '32', view: 'gear', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Zwei Drehgestelle mit je vier Rädern tragen die Masse. Spurweite 10,60 m, Radstand 28,67 m, Achsabstand im Drehgestell 2,04 m.',
    html: '<p>Die Beine sind am Flügel hinter dem Hinterholm gelagert und schwenken zum Einfahren nach innen in den Schacht unter der Bauchverkleidung; das Bugfahrwerk fährt nach vorn ein. Bremsen aus Carbon mit Antiblockiersystem und Autobrake; dazu Brake-to-Vacate, das die Bremsung auf einen gewählten Abrollweg ausrichtet.</p><dl class="facts"><div><dt>Spurweite</dt><dd>10,60 m</dd></div><div><dt>Radstand</dt><dd>28,67 m</dd></div><div><dt>Hauptreifen</dt><dd>1400 × 530R23</dd></div><div><dt>Bugreifen</dt><dd>1050 × 395R16</dd></div></dl>', act: 'gear' },
  { name: 'Cockpit: Sidestick und Steuergesetze', tag: '22 / 27', view: 'cockpit', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Wie alle Fly-by-Wire-Airbusse fliegt die A350 mit Sidesticks. Die Steuergesetze Normal, Alternate und Direct sind dieselben wie in A320 und A330.',
    html: '<p>Im Normal Law befiehlt der Sidestick im Nicken ein Lastvielfaches, im Rollen eine Rollrate. Die Schutzfunktionen sind hart: Anstellwinkel, Querlage, Lastvielfaches und Geschwindigkeit lassen sich nicht überschreiten. Fallen Rechner oder Sensoren aus, geht die Steuerung in Alternate und zuletzt in Direct Law.</p><ul class="exam"><li>Gemeinsame Musterberechtigung mit der A330 (Cross Crew Qualification).</li><li>Sechs gleiche 15-Zoll-Anzeigen, Bedienung über KCCU mit Trackball.</li><li>Die Sidesticks sind nicht gekoppelt; bei gleichzeitiger Eingabe werden die Ausschläge addiert (DUAL INPUT).</li></ul>' },
  { name: 'Kabine und Fracht', tag: '25', view: 'top', preset: 'kabine', set: { phase: 'park' },
    kurz: 'Oben aufgeschnitten: Business-Suiten 1-2-1 vorn, dahinter Economy 3-3-3 mit neun Sitzen pro Reihe. Unter dem Boden stehen LD3-Container im vorderen und hinteren Frachtraum.',
    html: '<p>Die Kabine ist 5,61 m breit. Mit CFK-Rumpf darf die Kabinendruckhöhe höchstens 6 000 ft betragen, und die Luft kann feuchter bleiben; das mindert Müdigkeit auf Langstrecken. Der vordere Frachtraum fasst bis 20, der hintere bis 16 LD3-Container.</p><p>Mit dem Querschnitt (Rumpfschnitt › Quer) sieht man, wie Kabine, Frachtraum und Flügelkasten übereinander liegen.</p>' },
  { name: 'Systeme: 2H/2E', tag: '21–36', view: 'home', preset: 'roentgen', set: { phase: 'to' },
    kurz: 'Zwei Hydrauliksysteme (Grün und Gelb) mit 5 000 psi, dazu elektrische Rückfall-Stellzylinder: «2H/2E». Strom liefern vier Generatoren, Zapfluft speist Klima und Enteisung.',
    html: '<p>Die A350 ersetzt das dritte Hydrauliksystem durch elektrische Stellzylinder mit eigener kleiner Pumpe (EHA und EBHA). Der höhere Systemdruck von 5 000 psi spart Leitungsgewicht. Jedes Triebwerk treibt zwei Generatoren mit variabler Frequenz an.</p><ul class="exam"><li>Grün: 2 Pumpen am linken Triebwerk, Gelb: 2 Pumpen am rechten, beide mit Elektropumpe für den Boden.</li><li>RAT: liefert bei der A350 nur Strom, keine Hydraulik.</li><li>Kraftstoff: zwei Flügeltanks, Mitteltank, Inertisierung mit Stickstoff.</li></ul><p>Im Modus „Modell“ lässt sich jedes System einzeln einblenden und anklicken.</p>' }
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
