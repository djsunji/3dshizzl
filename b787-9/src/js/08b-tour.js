/* ====================== RUNDGANG: DIE BESONDERHEITEN DER 787-9 ====================== */
/* Jede Station: sichtbare Teile, Schnitt, Kamera, Flugzeugzustand und ein Erklärtext. Zielgruppe: ATPL-Schüler. */
const TOUR = [
  { name: 'Der Dreamliner', tag: 'Masse', view: 'side', preset: 'aussen', cmp: true, set: { phase: 'park' },
    kurz: 'Die 787-9 ist 62,81 m lang und fliegt mit zwei Triebwerken bis rund 14 000 km weit. Der orange Umriss zeigt zum Vergleich eine A321neo am selben Haltepunkt.',
    html: '<p>Die 787 war 2011 das erste Verkehrsflugzeug, dessen Rumpf und Flügel überwiegend aus kohlenstofffaserverstärktem Kunststoff (CFK) bestehen, und das erste grosse Boeing-Muster ohne Zapfluft für die Kabine. Die Familie umfasst die 787-8, die hier gezeigte, um 6 m gestreckte 787-9 und die 787-10.</p><dl class="facts"><div><dt>Länge</dt><dd>62,81 m</dd></div><div><dt>Spannweite</dt><dd>60,12 m</dd></div><div><dt>Höhe</dt><dd>17,02 m</dd></div><div><dt>Rumpf</dt><dd>5,77 m breit, 5,94 m hoch</dd></div><div><dt>Höchstabflugmasse</dt><dd>254 t</dd></div><div><dt>Höchstlandemasse</dt><dd>192,8 t</dd></div><div><dt>Kraftstoff</dt><dd>126 372 L</dd></div><div><dt>Reichweite</dt><dd>ca. 14 000 km</dd></div><div><dt>Sitze</dt><dd>ca. 290 in 2 Klassen</dd></div></dl><p class="fine">Masse nach Boeing, Airport Planning Document D6-58333 Rev. Q (2025).</p>' },
  { name: 'Rumpf aus CFK-Tonnen', tag: '53', view: 'home', preset: 'struktur', set: { phase: 'park' },
    kurz: 'Der Rumpf besteht aus wenigen, in einem Stück gewickelten CFK-Tonnen statt aus Tausenden vernieteten Aluminiumblechen. Rund 50 % der Strukturmasse sind Verbundwerkstoff.',
    html: '<p>Für jede Rumpfsektion legen Roboter Kohlefaserbänder auf einen drehenden Kern; danach härtet die ganze Tonne im Autoklaven aus. Spanten und Längsstringer werden eingeklebt oder genietet, die Sektionen in Everett oder Charleston zusammengefügt.</p><ul class="exam"><li>CFK korrodiert nicht und ermüdet kaum: höhere Luftfeuchtigkeit in der Kabine und eine Kabinenhöhe von nur 6 000 ft sind möglich.</li><li>Grössere Fensterausschnitte schwächen die Struktur weniger als bei Aluminium.</li><li>Nachteil: Blitzschutz muss eingebaut werden (Kupfergitter in der Haut), Schäden sind von aussen schwerer zu sehen.</li></ul><p class="fine">Werkstoffanteile nach Masse: ca. 50 % CFK, 20 % Aluminium, 15 % Titan, 10 % Stahl.</p>' },
  { name: 'Biegsamer Flügel mit Raked Tips', tag: '57', view: 'fold', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Der CFK-Flügel ist lang und schlank und endet in einer stark nach hinten gezogenen Spitze (Raked Wingtip) statt in einem Winglet. Im Flug biegt er sich sichtbar nach oben.',
    html: '<p>Die nach hinten gezogene Spitze vergrössert die Spannweite und senkt so den induzierten Widerstand, ohne die Spitze stark zu belasten. Der Flügel ist an der Viertellinie rund 32° gepfeilt und biegt sich im Reiseflug um einige Meter; im Bruchversuch bog Boeing die Spitzen um 7,6 m nach oben.</p><ul class="exam"><li>Grössere Streckung ⇒ kleinerer induzierter Widerstand ⇒ weniger Verbrauch.</li><li>Variable Wölbung: Klappen und Flaperons fahren im Reiseflug um wenige Grad, um die Profilwölbung dem Gewicht anzupassen.</li><li>Am Boden hängt die Spitze tiefer als im Flug: auf die Freigabe zu Hindernissen achten.</li></ul>' },
  { name: 'GEnx-1B mit Chevrons', tag: '72', view: 'eng', preset: 'triebwerk', set: { phase: 'park', eng: [true, true], thr: 0.05, doorCmd: 0, apu: true },
    kurz: 'Der Fan misst 2,82 m. 18 CFK-Schaufeln, ein Nebenstromverhältnis von rund 9:1 und gezackte Düsenkanten (Chevrons) machen das GEnx sparsam und leise. Alternative ist das Rolls-Royce Trent 1000.',
    html: '<p>Die Gondel ist hier durchsichtig: Man sieht Spinner, Fan, die vier Booster-Stufen, den 10-stufigen Hochdruckverdichter, die Brennkammer und die Turbinen. Der Fan dreht mit der Niederdruckwelle (N1), der Verdichter mit der Hochdruckwelle (N2).</p><dl class="facts"><div><dt>Schub</dt><dd>bis 76 100 lbf</dd></div><div><dt>Nebenstromverhältnis</dt><dd>ca. 9:1</dd></div><div><dt>Verdichter</dt><dd>1 Fan, 4 Booster, 10 HD</dd></div><div><dt>Turbine</dt><dd>2 HD, 7 ND</dd></div></dl><p>Die Chevrons an der Hinterkante der Gondel und der Kerndüse mischen Mantel- und Kernstrom mit der Umgebungsluft sanfter: Das senkt den Strahllärm. Am 787 liefert das Triebwerk keine Zapfluft für die Kabine, nur heisse Luft für den eigenen Einlauf.</p>' },
  { name: 'Ohne Zapfluft: das elektrische Flugzeug', tag: '21 / 24 / 30', view: 'home', preset: 'luft', set: { phase: 'to' },
    kurz: 'Kabinenluft, Flügelenteisung, Triebwerksstart und Bremsen laufen elektrisch. Jedes Triebwerk treibt zwei Starter-Generatoren (VFSG) mit je 250 kVA an.',
    html: '<p>Bei der 787 strömt keine Zapfluft durch Rumpf und Flügel. Vier elektrische Kabinenverdichter (CAC) saugen Aussenluft durch eigene Stauluft-Einläufe am Bauch an und speisen die zwei Klimaanlagen. Die Flügelvorderkanten heizen Heizmatten statt heisser Luft.</p><dl class="facts"><div><dt>Generatoren</dt><dd>4 × 250 kVA VFSG, 2 × 225 kVA APU</dd></div><div><dt>Netz</dt><dd>235 V AC, ±270 V DC, 115 V AC, 28 V DC</dd></div><div><dt>Hydraulik</dt><dd>L, C, R mit 5 000 psi</dd></div></dl><ul class="exam"><li>Vorteil: Der Verdichter arbeitet nur so viel wie nötig, das Triebwerk verliert keine Verdichterluft ⇒ rund 3 % weniger Verbrauch.</li><li>Die APU (APS 5000) liefert nur Strom, keine Luft; die Triebwerke starten elektrisch über die VFSG.</li><li>Hydraulik C: zwei Elektropumpen, Notversorgung durch die RAT.</li></ul>' },
  { name: 'Hochauftrieb: Klappen, Slats, Drooped Spoilers', tag: '27', view: 'hl', preset: 'aussen', set: { phase: 'ldg', gearCmd: 1, air: true }, ghost: [],
    kurz: 'Für die Landung (Flaps 30) fahren die Vorflügel mit Spalt aus, die einfach spaltigen Klappen gehen nach hinten unten, und die Spoiler senken sich auf die Klappen.',
    html: '<p>Wie die 777X nutzt die 787 einfach spaltige Klappen. Den sauberen Spalt zwischen Flügel und Klappe formen die Spoiler: Sie schwenken mit den Klappen leicht nach unten (Drooped Spoilers). Das spart Gewicht und Mechanik gegenüber doppelt spaltigen Klappen.</p><ul class="exam"><li>Vorflügel: abgedichtet für den Start (wenig Widerstand), mit Spalt für die Landung (hoher maximaler Auftriebsbeiwert). Direkt innen neben dem Triebwerk sitzt eine Krügerklappe.</li><li>Flaperon: Querruder und Klappe zugleich, hinter dem Triebwerk.</li><li>Äussere Querruder: bei hoher Fahrt nur mit kleinem Ausschlag, sonst verwindet sich der elastische Flügel (Querruderumkehr).</li></ul>' },
  { name: 'Fahrwerk mit elektrischen Bremsen', tag: '32', view: 'gear', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Zwei Drehgestelle mit je vier Rädern tragen die 787-9. Gebremst wird elektrisch: Statt Hydraulikkolben drücken je Rad vier Elektromotoren die Karbonscheiben zusammen.',
    html: '<p>Elektrische Bremsen brauchen keine Hydraulikleitungen bis in die Räder. Jeder Aktuator lässt sich einzeln tauschen und überwachen, das Flugzeug darf mit einem ausgefallenen Aktuator weiterfliegen. Die Beine schwenken zum Einfahren nach innen in den Rumpf, das Bugfahrwerk fährt nach vorn ein.</p><dl class="facts"><div><dt>Spurweite</dt><dd>9,80 m</dd></div><div><dt>Radstand</dt><dd>25,83 m</dd></div><div><dt>Hauptreifen</dt><dd>54 × 21.0R23</dd></div><div><dt>Bugreifen</dt><dd>40 × 16.0R16</dd></div></dl>', act: 'gear' },
  { name: 'Cockpit: Fly-by-Wire, HUD und fünf grosse Anzeigen', tag: '22 / 27 / 31', view: 'cockpit', preset: 'aussen', set: { phase: 'park' },
    kurz: 'Fünf 15-Zoll-Bildschirme, zwei Head-up-Displays als Standard und Steuerhörner. Von aussen erkennt man die 787 an nur vier Cockpitfenstern.',
    html: '<p>Die Flugsteuerrechner arbeiten in drei Stufen: Normal, Secondary und Direct. Im Normal Mode schützen Hüllkurvenfunktionen vor Strömungsabriss, Überdrehzahl und zu grosser Querlage. Wie bei der 777 kann der Pilot diese Grenzen mit grosser Kraft am Horn übersteuern (weiche Grenzen).</p><ul class="exam"><li>Nicksteuerung C*U: Das Horn befiehlt Nickrate und Lastvielfaches, die Trimmung hält die Geschwindigkeit.</li><li>Gemeinsame Musterberechtigung mit der 777 (Common Type Rating): wenige Tage Differenzschulung.</li><li>HUD: Flugweg, Energie und Landebahn im Blickfeld, auch für Landungen bei schlechter Sicht.</li></ul>' },
  { name: 'Kabine und Fracht', tag: '25', view: 'top', preset: 'kabine', set: { phase: 'park' },
    kurz: 'Oben aufgeschnitten: Business 1-2-1 vorn, dahinter Economy 3-3-3 mit neun Sitzen pro Reihe. Unter dem Boden stehen LD3-Container im vorderen und hinteren Frachtraum.',
    html: '<p>Die Fenster sind die grössten aller Verkehrsflugzeuge (rund 27 × 47 cm) und haben keine Rollos: Die Passagiere dunkeln sie elektrochrom ab. Der Kabinendruck entspricht 6 000 ft statt 8 000 ft, die Luft ist feuchter, was Müdigkeit auf Langstrecken mindert.</p><p>Mit dem Querschnitt (Rumpfschnitt › Quer) sieht man, wie Kabine, Frachtraum und Flügelkasten übereinander liegen.</p>' }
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
