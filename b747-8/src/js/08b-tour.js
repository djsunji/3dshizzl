/* ====================== RUNDGANG: DIE BESONDERHEITEN DER 747-8 ====================== */
/* Jede Station: sichtbare Teile, Schnitt, Kamera, Flugzeugzustand und ein Erklärtext. Zielgruppe: ATPL-Schüler. */
const TOUR = [
  { name: 'Die letzte und längste 747', tag: 'Masse', view: 'side', preset: 'aussen', cmp: true, set: { phase: 'park' },
    kurz: 'Mit 76,25 m ist die 747-8 die längste 747 und war bis zur 777-9 das längste Verkehrsflugzeug. Der orange Umriss zeigt zum Vergleich eine A321neo am selben Haltepunkt.',
    html: '<p>Die 747-8 ist die dritte Generation des Jumbos: gegenüber der 747-400 um 5,6 m gestreckt, mit neuem Flügel, neuen Triebwerken und einer Kabine im Stil der 787. Es gab sie als Passagierflugzeug 747-8 Intercontinental (hier im Modell) und als Frachter 747-8F. Die letzte von 1 574 gebauten 747 ging im Januar 2023 an Atlas Air.</p><dl class="facts"><div><dt>Länge</dt><dd>76,25 m</dd></div><div><dt>Spannweite</dt><dd>68,40 m</dd></div><div><dt>Höhe</dt><dd>19,4 m</dd></div><div><dt>Höchstabflugmasse</dt><dd>447,7 t</dd></div><div><dt>Triebwerke</dt><dd>4 × GEnx-2B</dd></div></dl><ul class="exam"><li>Vier Triebwerke: kein ETOPS nötig, beim Triebwerksausfall bleiben 75 % Schub.</li><li>ICAO-Flughafencode F wegen der Spannweite über 65 m.</li></ul>' },
  { name: 'Oberdeck und Buckel', tag: '53', view: 'side', preset: 'aussen', set: { phase: 'park', doorCmd: 1 },
    kurz: 'Der Buckel ist das Erkennungszeichen der 747. Darin liegen das Cockpit und das Oberdeck, das bei der 747-8 rund 4,1 m länger ist als bei der 747-400.',
    html: '<p>Ursprünglich war die 747 als Frachter gedacht: Die Nase sollte sich hochklappen lassen, darum sitzt das Cockpit über dem Hauptdeck. Den Raum dahinter nutzen die Airlines als Oberdeck mit eigener Tür und einer Treppe hinter Tür 1. Im Querschnitt sieht man das eiförmige Oberdeckprofil über dem fast runden Hauptdeck.</p><dl class="facts"><div><dt>Türen Hauptdeck</dt><dd>5 je Seite</dd></div><div><dt>Oberdeck</dt><dd>1 Tür je Seite, Ende bei x 29,8 m</dd></div><div><dt>Augpunkt</dt><dd>8,71 m über Grund</dd></div></dl><p>Mit Rumpfschnitt › Quer und dem Regler sieht man, wie Oberdeck, Hauptdeck und Frachtraum übereinander liegen.</p>' },
  { name: 'Neuer Flügel mit Raked Wingtip', tag: '57', view: 'tip', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Statt der Winglets der 747-400 hat die 747-8 eine stärker gepfeilte, nach hinten ausgezogene Flügelspitze. Die Spannweite wächst auf 68,40 m.',
    html: '<p>Der Flügel wurde neu gerechnet: dicker, mit neuem Profil und mehr Fläche (554 m²), aber weiterhin aus Aluminium. Die Raked Wingtips senken den induzierten Widerstand vor allem im Steigflug und sind leichter als Winglets.</p><ul class="exam"><li>Grössere Spannweite ⇒ kleinerer induzierter Widerstand.</li><li>Flügelpfeilung 37,5° auf 25 % Tiefe ⇒ hohe Reisemachzahl (Mach 0,855).</li><li>Die äusseren Querruder sind bei eingefahrenen Klappen blockiert, um Querruderumkehr zu vermeiden.</li></ul>' },
  { name: 'Vier GEnx-2B', tag: '72', view: 'eng', preset: 'triebwerk', set: { phase: 'park', eng: [true, true, true, true], thr: 0.05, doorCmd: 0, apu: true },
    kurz: 'Das GEnx-2B ist die 747-Version des 787-Triebwerks: kleinerer Fan (2,66 m), dafür mit Zapfluft. Gezackte Ränder (Chevrons) an Gondel und Kerndüse machen es leiser.',
    html: '<p>Die Gondel ist hier durchsichtig: Man sieht Spinner, 18 CFK-Fanschaufeln, Leitschaufeln, die Booster-Stufen, den Hochdruckverdichter, die Brennkammer und die Turbinen. Der Fan dreht mit der Niederdruckwelle (N1), der Verdichter mit der Hochdruckwelle (N2).</p><dl class="facts"><div><dt>Schub</dt><dd>ca. 66 500 lbf je Triebwerk</dd></div><div><dt>Fan</dt><dd>2,66 m, 18 Schaufeln</dd></div><div><dt>Nummern</dt><dd>1 links aussen bis 4 rechts aussen</dd></div></dl><ul class="exam"><li>Zapfluft vom Hochdruckverdichter speist Klima, Enteisung und Bedarfspumpen.</li><li>Kritisches Triebwerk bei Ausfall: ein äusseres, weil sein Hebelarm am grössten ist.</li></ul>' },
  { name: 'Hochauftrieb: Krüger-Klappen und Landeklappen', tag: '27', view: 'hl', preset: 'aussen', set: { phase: 'ldg', gearCmd: 1, air: true },
    kurz: 'Für die Landung (Flaps 30) schwenken die Krüger-Klappen unter der Vorderkante nach vorn, die Landeklappen fahren nach hinten unten: innen doppelt, aussen einfach spaltig.',
    html: '<p>Die 747 hat keine Vorflügel, sondern Krüger-Klappen über die ganze Vorderkante; zehn davon verändern beim Ausfahren ihre Wölbung (Variable Camber). Die dreifach spaltigen Klappen der 747-400 wurden bei der 747-8 durch einfachere ersetzt; der grössere Flügel gleicht das aus.</p><ul class="exam"><li>Krüger-Klappe: verlängert die Profilnase von unten, erhöht den maximalen Auftriebsbeiwert und den kritischen Anstellwinkel.</li><li>Spaltklappe: energiereiche Luft durch den Spalt hält die Strömung auf der Klappe anliegend.</li><li>Inneres Querruder hinter dem inneren Triebwerk arbeitet immer, das äussere nur mit ausgefahrenen Klappen.</li></ul>' },
  { name: '18 Räder auf fünf Fahrwerken', tag: '32', view: 'gear', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Bug, zwei Flügel- und zwei Rumpffahrwerke tragen zusammen 18 Räder. Die Rumpffahrwerke lenken in engen Kurven mit, damit die Reifen nicht radieren.',
    html: '<p>Vier Hauptfahrwerke mit je vier Rädern verteilen bis zu 448 t so, dass die Pistenbelastung im Rahmen bleibt. Die Flügelfahrwerke schwenken nach innen, die Rumpffahrwerke nach vorn in den Rumpf ein. Die Rumpffahrwerkslenkung (Body Gear Steering) schaltet ab rund 20° Bugradeinschlag zu.</p><dl class="facts"><div><dt>Spur Flügelfahrwerk</dt><dd>10,99 m</dd></div><div><dt>Spur Rumpffahrwerk</dt><dd>3,83 m</dd></div><div><dt>Hauptreifen</dt><dd>52 × 21.0R22</dd></div></dl>', act: 'gear' },
  { name: 'Cockpit im Oberdeck', tag: '31', view: 'cockpit', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Die Piloten sitzen 8,7 m über dem Boden und nur 2,3 m vor dem Bugrad. Das Zwei-Mann-Cockpit der 747-400 wurde mit Technik der 777 ergänzt.',
    html: '<p>Sechs grosse Bildschirme, elektronische Checklisten und eine Vertikalprofil-Anzeige im Navigationsdisplay. Für 747-400-Piloten reicht ein kurzer Differenzkurs. Gesteuert wird mit Steuerhörnern: Höhen- und Seitenruder hängen an Seilzügen, Querruder und Spoiler werden bei der 747-8 elektrisch angesteuert.</p><ul class="exam"><li>Hohe Sitzposition: beim Rollen weit über die Kurve hinausfahren (Oversteering), sonst schneidet das Hauptfahrwerk die Kurve.</li></ul>' },
  { name: 'Zwei Decks und Fracht', tag: '25', view: 'topf', preset: 'oberdeck', set: { phase: 'park' },
    kurz: 'Oberdeck aufgeschnitten: Business Class 2-2 im Buckel. Unten im Hauptdeck sitzt die Economy mit zehn Sitzen pro Reihe, darunter stehen Container im Frachtraum.',
    html: '<p>Mit Rumpfschnitt › Hauptdeck sieht man die First Class in der Nase, die Business Class hinter Tür 1 mit der Treppe ins Oberdeck und die Economy 3-4-3. Neu gegenüber der 747-400 ist die Innenausstattung im Stil der 787 mit grösseren Gepäckfächern und LED-Licht.</p><p>Die Ansicht Kamera › Oberdeck stellt den Betrachter in das Oberdeck.</p>' },
  { name: 'Systeme im Überblick', tag: '21–36', view: 'home', preset: 'roentgen', set: { phase: 'to' },
    kurz: 'Vier Hydrauliksysteme mit 3 000 psi, je eines pro Triebwerk, Zapfluft für drei Klimaaggregate, vier Generatoren und die APU. Die Streifen zeigen, wo gerade etwas fliesst.',
    html: '<p>Die Systeme der 747 sind vierfach angelegt: Jedes Triebwerk treibt eine Hydraulikpumpe und einen Generator. Fällt ein Triebwerk aus, übernimmt die Bedarfspumpe seines Systems.</p><ul class="exam"><li>Hydraulik 1 bis 4: je eine Triebwerkspumpe und eine Bedarfspumpe.</li><li>Kraftstoff: Mitteltank, vier Haupttanks, zwei Reservetanks und Höhenleitwerkstank; normal Tank zu Triebwerk.</li><li>Strom: 4 IDG, 2 APU-Generatoren, Bodenstrom.</li></ul><p>Im Modus Modell lassen sich unter Bedienung Triebwerke, APU, Bodenstrom und Bedarfspumpen einzeln schalten.</p>' }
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
