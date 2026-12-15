/* ====================== RUNDGANG: DIE BESONDERHEITEN DER A380 ====================== */
/* Jede Station: sichtbare Teile, Schnitt, Kamera, Flugzeugzustand und ein Erklärtext. Zielgruppe: ATPL-Schüler. */
const TOUR = [
  { name: 'Das grösste Passagierflugzeug', tag: 'Masse', view: 'side', preset: 'aussen', cmp: true, set: { phase: 'park' },
    kurz: 'Die A380 ist 72,7 m lang, fast 80 m breit und 24 m hoch, und sie hat auf ganzer Länge zwei Passagierdecks. Der orange Umriss zeigt zum Vergleich eine A321neo am selben Haltepunkt.',
    html: '<p>Die A380-800 flog zum ersten Mal 2005 und kam 2007 bei Singapore Airlines in Dienst. Gebaut wurden bis 2021 genau 251 Stück, die meisten für Emirates. Die Spannweite blieb knapp unter 80 m, damit die A380 in die 80-m-Box der Flughäfen passt (ICAO-Flughafencode F).</p><dl class="facts"><div><dt>Länge</dt><dd>72,72 m</dd></div><div><dt>Spannweite</dt><dd>79,75 m</dd></div><div><dt>Höhe</dt><dd>24,1 m</dd></div><div><dt>Höchstabflugmasse</dt><dd>bis 575 t</dd></div><div><dt>Triebwerke</dt><dd>4 × Trent 900 oder GP7200</dd></div></dl><ul class="exam"><li>Code F: Spannweite 65 bis 80 m, Hauptfahrwerksspur bis 16 m.</li><li>Wirbelschleppenkategorie nach ICAO: Super (J), grössere Staffelung dahinter.</li></ul>' },
  { name: 'Zwei volle Decks', tag: '53', view: 'side', preset: 'aussen', set: { phase: 'park', doorCmd: 1 },
    kurz: 'Anders als die 747 hat die A380 zwei Decks über die ganze Länge. Der Rumpf ist darum kein Kreis, sondern ein hohes Oval: 7,14 m breit und 8,41 m hoch.',
    html: '<p>Hauptdeck und Oberdeck haben je eigene Türen: fünf unten und drei oben auf jeder Seite, zusammen 16. Die Oberdecktüren liegen fast 8 m über dem Boden; ihre Notrutschen sind entsprechend lang. Vorn führt eine breite gerade Treppe nach oben, hinten eine Wendeltreppe. Das Cockpit liegt zwischen den Decks.</p><dl class="facts"><div><dt>Türen</dt><dd>je Seite 5 unten, 3 oben</dd></div><div><dt>Schwellenhöhe</dt><dd>unten rund 5,1 m, oben rund 7,9 m</dd></div><div><dt>Rumpf</dt><dd>7,14 × 8,41 m</dd></div></dl><p>Mit Rumpfschnitt › Quer und dem Regler sieht man, wie Oberdeck, Hauptdeck und Frachtraum übereinander liegen.</p>' },
  { name: 'Riesenflügel mit Wingtip Fence', tag: '57', view: 'tip', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Der Flügel hat 845 m² Fläche und ist an der Wurzel über 2 m dick. Am Ende sitzt kein Winglet, sondern ein kleiner Fence, damit die Spannweite unter 80 m bleibt.',
    html: '<p>Für die Grösse der A380 ist die Spannweite eher knapp; darum ist der Flügel sehr tief und dick. Das gibt viel Platz für Kraftstoff, aber auch Widerstand. Der Wingtip Fence ragt nach oben und unten und schwächt den Randwirbel ab.</p><ul class="exam"><li>Grössere Streckung ⇒ kleinerer induzierter Widerstand; die A380 hat eine vergleichsweise kleine Streckung von rund 7,5.</li><li>Pfeilung rund 33,5° auf 25 % Tiefe ⇒ Reisemachzahl 0,85, MMO 0,89.</li><li>Die Querruder schlagen bei Böen symmetrisch aus und entlasten so den Flügel (Lastabminderung).</li></ul>' },
  { name: 'Vier Trent 900', tag: '72', view: 'eng', preset: 'triebwerk', set: { phase: 'park', eng: [true, true, true, true], thr: 0.05, doorCmd: 0, apu: true },
    kurz: 'Das Trent 900 ist ein Dreiwellentriebwerk mit 2,95 m Fan. Nur die beiden inneren Triebwerke haben eine Schubumkehr.',
    html: '<p>Die Gondel ist hier durchsichtig: Man sieht Spinner, 24 Titan-Fanschaufeln, Leitschaufeln, die Verdichter, die Brennkammer und die Turbinen. Beim Trent dreht der Fan allein mit der Niederdruckwelle (N1); Mittel- und Hochdruckteil laufen auf eigenen Wellen.</p><dl class="facts"><div><dt>Schub</dt><dd>70 000 bis 76 500 lbf je Triebwerk</dd></div><div><dt>Fan</dt><dd>2,95 m, 24 Schaufeln</dd></div><div><dt>Nummern</dt><dd>1 links aussen bis 4 rechts aussen</dd></div></dl><ul class="exam"><li>Schubumkehr nur an 2 und 3: die äusseren hängen über dem Pistenrand und würden Fremdkörper ansaugen; ausserdem spart es Gewicht.</li><li>Kritisches Triebwerk bei Ausfall: ein äusseres, weil sein Hebelarm am grössten ist.</li></ul>' },
  { name: 'Hochauftrieb: Droop Noses, Vorflügel, Klappen', tag: '27', view: 'hl', preset: 'aussen', set: { phase: 'ldg', gearCmd: 1, air: true },
    kurz: 'Für die Landung (CONF FULL) klappen innen die Droop Noses ab, aussen fahren sechs Vorflügel aus, und drei Fowler-Klappen je Seite fahren nach hinten unten.',
    html: '<p>Der Klappenhebel hat fünf Stellungen: 1, 1+F, 2, 3 und FULL. Bei 1 fahren nur die Vorflügel aus, ab 1+F auch die Klappen. Die Droop Noses innen klappen ohne Spalt nach unten, die Vorflügel aussen öffnen einen Spalt.</p><dl class="facts"><div><dt>VFE</dt><dd>1: 263 kt, 1+F: 222, 2: 220, 3: 196, FULL: 182</dd></div><div><dt>Spoiler</dt><dd>8 je Seite</dd></div><div><dt>Querruder</dt><dd>3 je Seite</dd></div></dl><ul class="exam"><li>Vorflügel: öffnet einen Spalt an der Nase, erhöht den maximalen Auftriebsbeiwert und den kritischen Anstellwinkel.</li><li>Fowler-Klappe: vergrössert zuerst die Fläche, dann die Wölbung.</li></ul>' },
  { name: '22 Räder auf fünf Fahrwerken', tag: '32', view: 'gear', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Bug, zwei Flügel- und zwei Rumpffahrwerke tragen zusammen 22 Räder. Die hintere Achse der Rumpffahrwerke lenkt in engen Kurven mit.',
    html: '<p>Die Flügelfahrwerke haben je vier, die Rumpffahrwerke je sechs Räder. So verteilen sich bis zu 575 t, dass die Pistenbelastung nicht über der einer 747 liegt. Die Flügelfahrwerke schwenken nach innen, die Rumpffahrwerke nach hinten in den Rumpf ein. Von den 20 Haupträdern sind 16 gebremst.</p><dl class="facts"><div><dt>Spur Flügelfahrwerk</dt><dd>12,46 m</dd></div><div><dt>Spur Rumpffahrwerk</dt><dd>5,26 m</dd></div><div><dt>Hauptreifen</dt><dd>1400 × 530 R23</dd></div></dl>', act: 'gear' },
  { name: 'Cockpit zwischen den Decks', tag: '31', view: 'cockpit', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Die Piloten sitzen rund 7 m über dem Boden, zwischen Haupt- und Oberdeck. Gesteuert wird mit Sidesticks; die Bedienung gleicht der übrigen Airbus-Familie.',
    html: '<p>Acht gleich grosse Bildschirme, zwei Multifunktionsanzeigen mit Tastatur und Trackball statt der alten FMS-Bedienteile und zwei Bordrechner-Bildschirme aussen. Die Flugsteuerung ist Fly-by-Wire mit Flugbereichsschutz (Normal Law).</p><ul class="exam"><li>Lange Maschine: Das Hauptfahrwerk liegt fast 30 m hinter den Piloten. Beim Rollen weit über die Kurve hinausfahren, sonst schneidet es die Kurve; Rollkameras helfen.</li><li>Cross Crew Qualification: kurze Umschulung zwischen A380 und A350 möglich.</li></ul>' },
  { name: 'Zwei Decks und Fracht', tag: '25', view: 'topf', preset: 'oberdeck', set: { phase: 'park' },
    kurz: 'Oberdeck aufgeschnitten: vorn Business Class, hinten Economy 2-4-2. Unten im Hauptdeck sitzt die Economy mit zehn Sitzen pro Reihe, darunter stehen Container.',
    html: '<p>Mit Rumpfschnitt › Hauptdeck sieht man die First Class vorn, die gerade Treppe hinter Tür 1 und die Economy 3-4-3. Hinten führt eine Wendeltreppe hinauf. Die Kabine ist leise, weil die Triebwerke weit vom Rumpf entfernt hängen.</p><p>Die Ansicht Kamera › Oberdeck stellt den Betrachter ins Oberdeck.</p>' },
  { name: 'Systeme im Überblick', tag: '21–36', view: 'home', preset: 'roentgen', set: { phase: 'to' },
    kurz: 'Nur zwei Hydrauliksysteme, dafür mit 5 000 psi, und elektrische Stellantriebe als Reserve. Dazu elf Tanks, vier Generatoren mit veränderlicher Frequenz, zwei Packs und die APU.',
    html: '<p>Die A380 hat als erstes Airbus-Verkehrsflugzeug die Architektur 2H/2E: zwei Hydrauliksysteme (Grün links, Gelb rechts) und zwei elektrische Netze, die über EHA und EBHA ebenfalls Ruder bewegen können.</p><ul class="exam"><li>Hydraulik: 5 000 psi, je Triebwerk zwei Pumpen, am Boden Elektropumpen.</li><li>Kraftstoff: kein Mitteltank; je Flügel fünf Tanks, dazu der Trimmtank im Höhenleitwerk.</li><li>Strom: 4 VFG mit 360 bis 800 Hz, 2 APU-Generatoren, Bodenstrom, RAT.</li></ul><p>Im Modus Modell lassen sich unter Bedienung Triebwerke, APU, Bodenstrom und Elektropumpen einzeln schalten.</p>' }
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
