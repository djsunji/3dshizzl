/* ====================== MODI: SYSTEME (ATA) UND FLUGPHYSIK ====================== */
/* ---------- Vorführ-Aktionen ---------- */
const ACTS = {
  park: ['Parken', () => setPhase('park')],
  taxi: ['Triebwerke laufen', () => setPhase('taxi')],
  cruise: ['Reiseflug', () => setPhase('cruise')],
  to: ['Start', () => setPhase('to')],
  ldg: ['Landeanflug', () => setPhase('ldg')],
  eng1: ['Nur ENG 1 starten', () => { setPhase('park'); A.doorT = 0; ENG[0].on = true; A.cl = 3; A.pl = 0.08; A.phase = null; syncCtl(); }],
  ext: ['Bodenstrom ein/aus', () => { A.ext = !A.ext; syncCtl(); }],
  stby: ['Standby-Pumpe', () => { A.stby = !A.stby; syncCtl(); }],
  ptu: ['PTU ein/aus', () => { A.ptuSw = !A.ptuSw; syncCtl(); }],
  gear: ['Fahrwerk ein/aus', () => { A.gearT = A.gearT ? 0 : 1; if (A.gearT) { A.air = true; A.tas = Math.max(A.tas, 140); A.doorT = 0; ENG.forEach(e => { e.on = true; }); if (A.cl < 2) A.cl = 3; } syncCtl(); }],
  steer: ['Bugrad lenken', () => { A.air = false; A.yaw = A.yaw ? 0 : 1; syncCtl(); }],
  roll: ['Rollen rechts', () => { A.roll = A.roll ? 0 : 1; syncCtl(); }],
  pitch: ['Ziehen', () => { A.pitch = A.pitch ? 0 : 1; syncCtl(); }],
  yaw: ['Seitenruder rechts', () => { A.yaw = A.yaw ? 0 : 1; syncCtl(); }],
  flap35: ['Klappen 0 ↔ 35', () => { if (!ENG[0].on) setPhase('taxi'); A.flapT = A.flapT ? 0 : 35; syncCtl(); }],
  gs: ['Boden-Störklappen', () => { A.gsT = A.gsT ? 0 : 1; syncCtl(); }],
  deice: ['Boots ein/aus', () => { A.deice = !A.deice; syncCtl(); }],
  np1020: ['Condition MAX 1020', () => { if (!ENG[0].on) setPhase('taxi'); A.cl = 3; A.phase = null; syncCtl(); }],
  np850: ['Condition MIN 850', () => { if (!ENG[0].on) setPhase('cruise'); A.cl = 2; A.phase = null; syncCtl(); }],
  feather: ['Start & Feather', () => { if (!ENG[0].on) setPhase('taxi'); A.cl = 1; A.phase = null; syncCtl(); }],
  rev: ['Reverse', () => setPhase('roll')],
  door: ['Türen auf/zu', () => { A.doorT = A.doorT ? 0 : 1; syncCtl(); }],
  fuel: ['Tank fast leer / voll', () => { A.fuel = A.fuel > 30 ? 15 : 85; FUEL.plane.constant = lerp(1.38, 2.06, A.fuel / 100); syncCtl(); }],
  light: ['Licht ein/aus', () => { A.light = !A.light; syncCtl(); }]
};
const SYSDOC = [
  { id: 'ata21', ata: '21', name: 'Klimaanlage und Druckkabine', comps: ['klima', 'zapfluft', 'triebwerk'], view: 'home', act: ['taxi', 'cruise', 'park'],
    kurz: 'Zwei Klimapakete im Heck machen aus heisser Zapfluft kühle, trockene Kabinenluft und halten den Kabinendruck.',
    ablauf: ['Zapfluft der Triebwerke strömt durch den Flügel und den hinteren Rumpf zu den beiden Paketen.', 'Im Paket kühlt der Wärmetauscher mit Stauluft vor; die Air Cycle Machine verdichtet, kühlt erneut und entspannt die Luft über die Turbine, dabei wird sie sehr kalt.', 'Ein Wasserabscheider trocknet die Luft, Heissluft wird für die gewünschte Temperatur beigemischt.', 'Kanäle an der Kabinendecke verteilen die Luft, etwa ein Viertel geht ins Cockpit.', 'Das Auslassventil an der hinteren Druckwand lässt so viel Luft hinaus, dass die geplante Kabinenhöhe eingehalten wird.'],
    cockpit: 'Overhead: Bleed-Schalter 1 und 2, Pack-Schalter, Temperaturwähler Cockpit und Kabine; Druckregelung automatisch mit Landeplatzhöhe, Anzeige Kabinenhöhe, Steigrate und Druckdifferenz.',
    pruef: ['Air Cycle Machine: Kühlung durch Expansion in der Turbine (Bootstrap-Prinzip).', 'Der Kabinendruck wird über die ausströmende Luft (Outflow Valve) geregelt, nicht über die zuströmende.', 'Maximale Druckdifferenz Dash 8-400 rund 5,5 psi, Kabinenhöhe rund 8000 ft auf 25 000 ft.', 'Sicherheitsventile begrenzen Überdruck und verhindern negativen Differenzdruck.'] },
  { id: 'ata24', ata: '24', name: 'Elektrische Energieversorgung', comps: ['elektrik', 'triebwerk'], view: 'home', act: ['ext', 'eng1', 'taxi'],
    kurz: 'Gleichstrom aus Starter-Generatoren und Batterien, Wechselstrom mit wilder Frequenz aus Generatoren am Propellergetriebe.',
    ablauf: ['Ohne Triebwerk liefern Batterien oder der Bodenstromanschluss 28 V DC.', 'Beim Anlassen arbeitet der DC-Starter-Generator als Motor und dreht den Gasgenerator hoch (NH).', 'Läuft das Triebwerk selbständig, schaltet er auf Generatorbetrieb und speist das DC-Netz.', 'Dreht der Propeller, liefern die AC-Generatoren 115 V wilde Frequenz für Heizungen, Enteisung und grosse Verbraucher.', 'Statische Wechselrichter erzeugen aus Gleichstrom 115/26 V AC mit 400 Hz für Instrumente.'],
    cockpit: 'Overhead: Batterie-Schalter (Main, Aux, Standby), DC- und AC-Generator-Schalter, Bus-Tie, Bodenstrom; MFD-Seite ELECTRICAL.',
    pruef: ['Frequenzvariabler (wilder) Wechselstrom: Frequenz folgt der Propellerdrehzahl, gut für ohmsche Verbraucher wie Heizungen.', 'Starter-Generator: eine Maschine für Anlassen und Stromerzeugung.', 'Transformator-Gleichrichter (TRU) wandelt AC in DC, Wechselrichter (Inverter) DC in AC.', 'Bei Generatorausfall versorgt das andere Netz über Bus-Tie, mit Lastabwurf (Load Shedding).'] },
  { id: 'ata26', ata: '26', name: 'Brandschutz', comps: ['gondel', 'triebwerk', 'apu'], ghost: ['gondel'], view: 'eng', act: ['taxi'],
    kurz: 'Brandmelder in Gondeln und Gepäckräumen, Löschflaschen für die Triebwerke, Rauchmelder in den Toiletten.',
    ablauf: ['Melderschleifen in jeder Gondel erkennen Feuer oder Überhitzung.', 'Im Cockpit leuchtet der Feuergriff (PULL FUEL/HYD OFF) des betroffenen Triebwerks.', 'Ziehen des Griffs schliesst Kraftstoff- und Hydraulik-Absperrventile und trennt Zapfluft und Generator.', 'Dann wird eine Löschflasche in die Gondel entladen; die zweite steht bereit und kann ebenfalls in jede Gondel geschossen werden.'],
    cockpit: 'Glareshield: Feuergriffe ENG 1 und ENG 2, Schalter für vordere und hintere Löschflasche, Test der Melderschleifen.',
    pruef: ['Zwei Löschflaschen, jede kann in jedes Triebwerk geleitet werden (Two-Shot-System).', 'Feuergriff ziehen: Kraftstoff, Hydraulik und Zapfluft zu, Generator getrennt.', 'Gepäckräume mit Rauchmeldern; der hintere Gepäckraum wird mit Halon gelöscht.'] },
  { id: 'ata27', ata: '27', name: 'Flugsteuerung', comps: ['querruder', 'spoiler', 'hoehenruder', 'seitenruder', 'klappen'], view: 'rear', act: ['roll', 'pitch', 'yaw', 'flap35', 'gs'],
    kurz: 'Steuerhorn und Pedale: Querruder mechanisch, Höhen- und Seitenruder hydraulisch unterstützt, Roll-Störklappen und Fowler-Klappen.',
    ablauf: ['Das Steuerhorn bewegt über Seilzüge die Querruder direkt; ab kleinem Ausschlag fahren die Roll-Störklappen auf der abwärts gehenden Seite.', 'Die Steuersäule bewegt die Höhenruder, deren Kraft je drei Stellzylinder aus den Systemen 1, 2 und 3 liefern.', 'Die Pedale steuern das zweiteilige Seitenruder; das hintere Segment schlägt weiter aus.', 'Der Klappenhebel fährt die doppelt spaltigen Fowler-Klappen über Wellen auf 0, 5, 10, 15 oder 35°.', 'Nach dem Aufsetzen fahren alle Störklappen als Lift Dumper aus.'],
    cockpit: 'Steuerhörner, Pedale, Klappenhebel, Trimmschalter am Horn, Roll- und Pitch-Disconnect-Griffe, Gierdämpfer im Autopilot.',
    pruef: ['Roll-Störklappen verringern das negative Wendemoment (adverse yaw) der Querruder.', 'Fowler-Klappe: vergrössert Fläche und Wölbung, die Spalte energetisieren die Grenzschicht.', 'T-Leitwerk: Gefahr des Deep Stall, deshalb Stick Pusher.', 'Tandem-Seitenruder: hohe Seitenkraft für Vmca auf kleiner Fläche.'] },
  { id: 'ata28', ata: '28', name: 'Kraftstoff', comps: ['kraftstoff', 'triebwerk'], ghost: ['fluegel', 'gondel', 'rumpf'], view: 'top', act: ['taxi', 'fuel', 'park'],
    kurz: 'Zwei Integraltanks im Flügel mit Sammeltanks an den Gondeln, Strahlpumpen und elektrischen Zusatzpumpen.',
    ablauf: ['Strahlpumpen, angetrieben von Kraftstoff unter Druck, fördern aus dem Haupttank in den Sammeltank.', 'Die elektrische Zusatzpumpe drückt aus dem Sammeltank zum Triebwerk.', 'Die triebwerksgetriebene Hochdruckpumpe und die Zumesseinheit (FMU) liefern die Menge, die das FADEC verlangt.', 'Über Crossfeed versorgt ein Tank beide Seiten, Transfer gleicht Unterschiede aus.'],
    cockpit: 'Fuel-Panel: Tank-Zusatzpumpen 1 und 2, Transfer, Crossfeed; Tankinhalte und Kraftstofftemperatur auf dem Engine Display.',
    pruef: ['Integraltank: Der Flügelkasten selbst ist der Tank (abgedichtet).', 'Strahlpumpe (Ejector) ohne bewegliche Teile, nutzt einen Treibstrahl.', 'Kraftstoffmenge wird kapazitiv gemessen.', 'Dash 8-400: rund 5318 kg Normalkapazität.'] },
  { id: 'ata29', ata: '29', name: 'Hydraulik', comps: ['hyd1', 'hyd2', 'hyd3', 'hauptfahrwerk', 'bugfahrwerk', 'klappen', 'spoiler', 'hoehenruder', 'seitenruder', 'triebwerk'], view: 'top', act: ['eng1', 'ptu', 'stby', 'gear'],
    kurz: 'Drei getrennte 3000-psi-Systeme: Nr. 1 vom linken, Nr. 2 vom rechten Triebwerk, Nr. 3 elektrisch als Reserve für das Höhenruder.',
    ablauf: ['Jede Triebwerkspumpe (EDP) mit verstellbarer Fördermenge hält 3000 psi.', 'System 1 bedient Klappen, Bremsen, innere Spoiler, Seitenruder unten, Höhenruder aussen.', 'System 2 bedient Fahrwerk, Bugradlenkung, Parkbremse, äussere Spoiler, Seitenruder oben, Höhenruder Mitte.', 'Fehlt System 2 (z. B. Triebwerk 2 aus), treibt die PTU mit Druck aus System 1 eine Pumpe in System 2.', 'System 3 versorgt über einen Speicher die inneren Höhenruderzylinder.'],
    cockpit: 'Hydraulik-Panel: Standby-Pumpe, PTU-Schalter, Isolationsventile; Druck und Inhalt auf der MFD-Seite HYD.',
    pruef: ['Die PTU überträgt Leistung, nicht Flüssigkeit, zwischen zwei Systemen.', 'Ein Vorrangventil (Priority Valve) schützt die Flugsteuerung bei Druckabfall.', 'Druckspeicher puffern Spitzen und liefern Notbremsleistung (Parkbremse rund 6 Betätigungen).', 'Isolationsventile schliessen bei Leck, damit die Ruder Druck behalten.'] },
  { id: 'ata30', ata: '30', name: 'Eis- und Regenschutz', comps: ['eisschutz', 'propeller'], view: 'front', act: ['deice', 'cruise'],
    kurz: 'Pneumatische Boots an Flügel, Leitwerk und Einläufen, elektrische Heizung für Propeller, Scheiben und Sonden.',
    ablauf: ['Der Eisdetektor oder die Besatzung erkennt Vereisung, die Enteisung wird eingeschaltet.', 'Verteilventile blasen die Boots nacheinander mit Zapfluft auf (Fast- oder Slow-Zyklus).', 'Das aufgeblähte Gummi knackt die Eisschicht, der Fahrtwind reisst sie ab.', 'Zwischen den Zyklen saugt Unterdruck die Boots flach an die Kontur.', 'Die Propellerblätter werden elektrisch an den Wurzeln beheizt, die Frontscheiben ebenfalls.'],
    cockpit: 'Ice-Protection-Panel: Airframe Mode (Fast, Slow, Manual), Prop, Windshield, Pitot, Ref Speeds INCR.',
    pruef: ['Boots sind ein Enteisungssystem (de-icing), keine Vorbeugung (anti-icing).', 'Zu frühes Aufblasen kann bei alten Boots Eisbrücken bilden (klassische Prüfungsfrage).', 'Ref Speeds INCR: höhere Anfluggeschwindigkeiten und frühere Stallwarnung bei Vereisung.', 'Eis am Leitwerk kann zum Tailplane Stall führen, besonders beim Ausfahren der Klappen.'] },
  { id: 'ata32', ata: '32', name: 'Fahrwerk', comps: ['hauptfahrwerk', 'bugfahrwerk', 'hyd2'], ghost: ['gondel'], view: 'home', act: ['gear', 'steer', 'park'],
    kurz: 'Einziehfahrwerk: Hauptfahrwerk nach hinten in die Gondeln, Bugfahrwerk nach vorn, alles aus Hydraulik Nr. 2.',
    ablauf: ['Der Fahrwerkshebel steuert die Ventile von System 2.', 'Die Türen öffnen, Verriegelungen lösen sich, die Beine schwenken ein.', 'Uplocks halten die Beine oben, die Türen schliessen.', 'Beim Ausfahren verriegeln die Knickstreben (Downlocks), drei grüne Lampen.', 'Notausfahren: Griffe entriegeln, Schwerkraft und Luft fahren aus, die Handpumpe drückt nach.'],
    cockpit: 'Fahrwerkshebel mit Anzeige (3 grün), Notausfahr-Griffe, Lenkrad (Tiller) links.',
    pruef: ['Weight-on-Wheels-Schalter (WOW) sperren das Einfahren am Boden.', 'Anti-Skid verhindert blockierende Räder.', 'Notausfahren über Schwerkraft (free fall).', 'Bugradlenkung: Pedale kleiner Winkel, Tiller grosser Winkel.'] },
  { id: 'ata34', ata: '34', name: 'Navigation und Luftdaten', comps: ['avionik', 'cockpit'], ghost: ['rumpf'], view: 'front', act: ['light'],
    kurz: 'Staudruck- und statische Sonden für Fahrt und Höhe, Anstellwinkelgeber für den Stallschutz, Wetterradar, Funk- und Satellitennavigation.',
    ablauf: ['Pitotrohre messen den Gesamtdruck, statische Anschlüsse den Umgebungsdruck.', 'Air Data Computer rechnen daraus IAS, Höhe, Vertikalgeschwindigkeit, TAS und Mach.', 'Anstellwinkelgeber und Rechner lösen Stick Shaker und kurz vor dem Stall den Stick Pusher aus.', 'Das Wetterradar im Radom zeigt Niederschlag auf dem MFD.'],
    cockpit: 'PFD mit Fahrt, Höhe, Fluglage; MFD mit Navigation, Radar und TCAS; Standby-Instrument.',
    pruef: ['Pitotrohr verstopft, Drain offen: IAS fällt auf null; Pitot und Drain zu: IAS wirkt wie ein Höhenmesser.', 'Stick Pusher beim T-Leitwerk verhindert den Deep Stall.', 'Statische Anschlüsse beidseitig gleichen Schiebewinkel-Fehler aus.'] },
  { id: 'ata36', ata: '36', name: 'Zapfluft (Pneumatik)', comps: ['zapfluft', 'triebwerk', 'eisschutz'], view: 'home', act: ['taxi', 'deice'],
    kurz: 'Verdichterluft aus den Triebwerken versorgt Klima, Druck und Enteisungs-Boots.',
    ablauf: ['Bei hoher Leistung wird aus der Niederdruckstufe gezapft.', 'Bei niedriger Leistung öffnet das HP-Ventil und nimmt Luft aus der Hochdruckstufe.', 'Absperrventile trennen jede Seite, Leck- und Überhitzungsmelder überwachen die Leitungen.'],
    cockpit: 'Bleed 1 und 2, Bleed-Menge (Min, Norm, Max), Leak-Warnungen.',
    pruef: ['Zapfluftentnahme kostet Leistung: höhere ITT, kleineres verfügbares Drehmoment.', 'Für Starts mit knapper Leistung wird Bleed reduziert oder abgeschaltet.'] },
  { id: 'ata49', ata: '49', name: 'Hilfstriebwerk und Hotel-Modus', comps: ['apu', 'triebwerk'], ghost: ['rumpf'], view: 'rear', act: ['taxi'],
    kurz: 'Die APU im Heck ist bei der Dash 8-400 eine Option; ohne APU läuft am Boden oft das rechte Triebwerk mit Propellerbremse.',
    ablauf: ['Die APU wird elektrisch angelassen und liefert DC-Strom und Zapfluft.', 'Im Hotel-Modus hält die Propellerbremse den rechten Propeller fest, der Gasgenerator läuft und liefert Strom und Luft.'],
    cockpit: 'APU-Panel (falls eingebaut), Propellerbremse am Mittelsockel.',
    pruef: ['Die freie Arbeitsturbine erlaubt die Propellerbremse bei laufendem Gasgenerator.'] },
  { id: 'ata52', ata: '52', name: 'Türen', comps: ['tueren', 'kabine'], view: 'home', act: ['door'],
    kurz: 'Zwei Passagiertüren mit eingebauter Treppe links, dazu Gepäck- und Servicetüren.',
    ablauf: ['Die Treppentür klappt um die Unterkante nach aussen und bildet die Stufen.', 'Die Gepäcktüren schwenken nach oben.', 'Sensoren melden jede Tür an das Warnsystem; mit offener Tür gibt es eine Startwarnung.'],
    cockpit: 'Türanzeige auf dem MFD (DOORS), Warnlicht.',
    pruef: ['Plug-Türen werden vom Kabinendruck in den Rahmen gepresst.', 'Notausgänge müssen innerhalb der Evakuierungszeit nutzbar sein.'] },
  { id: 'ata61', ata: '61', name: 'Propeller', comps: ['propeller', 'triebwerk'], view: 'eng', act: ['np1020', 'np850', 'feather', 'rev'],
    kurz: 'Sechsblättrige Verstellpropeller mit konstanter Drehzahl, Segelstellung und Reverse.',
    ablauf: ['Der Condition Lever wählt die Propellerdrehzahl: 850 oder 1020 U/min, oder Start & Feather.', 'Im Flug hält der PEC die Drehzahl konstant: mehr Leistung oder mehr Fahrt bedeutet grösseren Blattwinkel.', 'Unterhalb Flight Idle (nur am Boden) stellt der Power Lever den Blattwinkel direkt ein (Beta-Bereich), bis Reverse.', 'Bei Triebwerksausfall stellt Autofeather den Propeller in Segelstellung, der Widerstand sinkt stark.', 'Overspeed-Regler und mechanische Anschläge schützen vor Überdrehzahl und zu kleinem Blattwinkel im Flug.'],
    cockpit: 'Condition Lever 1 und 2, Power Lever mit Flight-Idle-Sperre, Alternate Feather, Autofeather, NP-Anzeige auf dem ED.',
    pruef: ['Constant-Speed-Propeller: Drehzahl konstant, Blattwinkel variabel, guter Wirkungsgrad über weiten Fahrtbereich.', 'Segelstellung: Blattwinkel um 80°, Propeller steht, Widerstand minimal.', 'Ein windmühlender Propeller erzeugt grossen Widerstand und ein starkes Giermoment.', 'Beta-Bereich und Reverse nur am Boden; im Flug droht Kontrollverlust.'] },
  { id: 'ata72', ata: '72', name: 'Triebwerk PW150A', comps: ['triebwerk', 'propeller'], view: 'eng', preset: 'triebwerk', act: ['eng1', 'to', 'park'],
    kurz: 'Wellenturbine mit Zwei-Wellen-Gasgenerator und freier Arbeitsturbine, die über ein Getriebe den Propeller dreht.',
    ablauf: ['Luft kommt über den Einlauf unter dem Spinner und den S-Kanal zum Verdichter.', 'Drei Axialstufen (Niederdruck) und ein Radialverdichter (Hochdruck) verdichten die Luft.', 'In der Ringbrennkammer verbrennt Kerosin; HP- und LP-Turbine treiben die Verdichter (NH, NL).', 'Die zweistufige Arbeitsturbine treibt über eine Welle das Untersetzungsgetriebe und damit den Propeller (NP).', 'Das Abgas tritt seitlich aussen aus und liefert noch etwas Restschub.'],
    cockpit: 'Engine Display: Drehmoment (TRQ), NP, NH, ITT, Öldruck und Öltemperatur; Start über den Engine-Start-Wahlschalter.',
    pruef: ['Freie Turbine: Propeller und Gasgenerator mechanisch getrennt, leichter Start, Propellerbremse möglich.', 'Leistung = Drehmoment × Drehzahl; im Cockpit wird das Drehmoment angezeigt.', 'Die ITT ist beim Start die wichtigste Temperaturgrenze.', 'Flachratiert: volle Startleistung bis rund 37 °C auf Meereshöhe.'] },
  { id: 'ata76', ata: '76', name: 'Triebwerkssteuerung: Power und Condition Lever', comps: ['cockpit', 'propeller', 'triebwerk'], view: 'pilot', act: ['taxi', 'to', 'cruise', 'rev'],
    kurz: 'Zwei Hebel pro Triebwerk: Power Lever für die Leistung, Condition Lever für Propellerdrehzahl und Kraftstoff.',
    ablauf: ['Power Lever: von Max Reverse über Disc und Flight Idle bis Max; das FADEC setzt die Hebelstellung in Leistung (Drehmoment) um.', 'Condition Lever: Fuel Off, Start & Feather, Min 850, Max 1020; er bestimmt die Solldrehzahl des Propellers.', 'Zum Start: Condition auf 1020, Power Lever in die Rating-Raste; das FADEC liefert das Startdrehmoment.', 'Im Reiseflug: Condition 850 senkt Lärm und Verbrauch.', 'Nach der Landung: Power Lever über das Flight-Idle-Gate in Disc und Reverse.'],
    cockpit: 'Mittelsockel: Power Levers mit Gate, Condition Levers; Rating-Wahl (NTOP, MTOP, MCL, MCR).',
    pruef: ['Beim Turboprop regelt der Power Lever das Drehmoment, der Condition Lever die Drehzahl.', 'Die Flight-Idle-Sperre verhindert Beta im Flug.', 'Uptrim: Fällt ein Triebwerk aus, erhöht das FADEC die Leistung des anderen.'] }
];
const sysListEl = $('sysList'), docEl = $('doc');
SYSDOC.forEach((d, i) => {
  const li = document.createElement('li'), col = byId[d.comps[0]] ? byId[d.comps[0]].color : 0x888888;
  li.innerHTML = '<button type="button" data-i="' + i + '"><span class="ata"><i style="--c:' + hex(col) + '"></i>ATA ' + esc(d.ata) + '</span><b>' + esc(d.name) + '</b></button>';
  sysListEl.appendChild(li); d.btn = li.firstChild; d.col = col;
});
const BASEV = ['rumpf', 'tueren', 'fluegel', 'seitenleitwerk', 'hoehenleitwerk', 'gondel', 'propeller', 'klappen', 'querruder', 'spoiler', 'hoehenruder', 'seitenruder', 'hauptfahrwerk', 'bugfahrwerk', 'eisschutz'];
const SYSIDS = ['kraftstoff', 'hyd1', 'hyd2', 'hyd3', 'elektrik', 'zapfluft', 'klima', 'apu', 'triebwerk', 'avionik'];
function showSysDoc(d) {
  S.doc = d;
  SYSDOC.forEach(x => x.btn.setAttribute('aria-current', x === d));
  if (d.preset) runPreset(PRESETS.filter(p => p.id === d.preset)[0]);
  else {
    const inner = d.comps.some(id => SYSIDS.indexOf(id) >= 0), vis = d.comps.concat(inner ? SKINS.concat(['propeller', 'hauptfahrwerk', 'bugfahrwerk']) : BASEV);
    const ghost = d.ghost || (inner ? SKINS : []);
    comps.forEach(c => { c.vis = vis.indexOf(c.id) >= 0; const g = ghost.indexOf(c.id) >= 0; if (g !== c.ghost) { c.ghost = g; applyGhost(c); } });
    S.preset = null; S.cut = 'aus'; applyCut(); applyVis(); goView(d.view);
    if (!S.lblUser) { S.labels = true; syncBar(); }
  }
  docEl.innerHTML = '<div class="dh"><div><span class="ata"><i style="--c:' + hex(d.col) + '"></i>ATA ' + esc(d.ata) + '</span><h2>' + esc(d.name) + '</h2></div></div>' +
    '<p class="kurz">' + esc(d.kurz) + '</p><p class="live" id="docLive"></p>' +
    '<div class="demo">' + d.act.map(k => '<button type="button" class="btn" data-a="' + k + '">' + esc(ACTS[k][0]) + '</button>').join('') + '<button type="button" class="btn rpopen" data-a="__ctl">Alle Bedienelemente</button></div>' +
    '<h3>So funktioniert es</h3><ol class="steps">' + d.ablauf.map(t => '<li>' + esc(t) + '</li>').join('') + '</ol>' +
    '<h3>Im Cockpit</h3><p class="cock">' + esc(d.cockpit) + '</p>' +
    '<h3>Prüfungswissen ATPL</h3><ul class="exam">' + d.pruef.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' +
    '<h3>Bauteile im Modell</h3><div class="chips">' + d.comps.filter(id => byId[id]).map(id => '<button type="button" data-c="' + id + '"><i style="--c:' + hex(byId[id].color) + '"></i>' + esc(byId[id].name) + '</button>').join('') + '</div>' +
    '<div class="pn">' + (function () { const i = SYSDOC.indexOf(d), p = SYSDOC[i - 1], n = SYSDOC[i + 1];
      return '<button type="button" data-n="' + (i - 1) + '"' + (p ? '' : ' disabled') + '><small>‹ ATA ' + (p ? esc(p.ata) : '') + '</small>' + (p ? esc(p.name) : '') + '</button><button type="button" data-n="' + (i + 1) + '"' + (n ? '' : ' disabled') + '><small>ATA ' + (n ? esc(n.ata) : '') + ' ›</small>' + (n ? esc(n.name) : '') + '</button>'; })() + '</div>';
  docEl.scrollTop = 0; syncDocLive();
  if (PHONE.matches) setTab('info');
}
function syncDocLive() { const el = $('docLive'); if (!el || !S.doc) return; el.textContent = liveText(S.doc.comps[0]); }
sysListEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) showSysDoc(SYSDOC[+b.dataset.i]); });
docEl.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.a === '__ctl') { document.body.dataset.rp = 'ctl'; return; }
  if (b.dataset.a) { ACTS[b.dataset.a][1](); setTimeout(syncDocLive, 300); return; }
  if (b.dataset.c) { const c = byId[b.dataset.c]; if (!c.vis) { c.vis = true; applyVis(); } focusComp(c); return; }
  if (b.dataset.n != null) showSysDoc(SYSDOC[+b.dataset.n]);
});

/* ====================== FLUGPHYSIK TURBOPROP ====================== */
const PF = { tas: 150, pwr: 80, np: 1020, pl: 50, phi: 0, ice: 0, e1: 'run', boots: false, show: { forces: true, angles: true, flow: false } };
const KT = 0.5144, RHO0 = 1.225, PMAX = 3781e3, R75 = 0.75 * PR_R, ADISC = PI * PR_R * PR_R, WGT = 27000 * 9.81, SW = 63.1, ARW = 12.8;
const PCOL = { thr: '#0aac23', drag: '#dc3c3d', rot: '#ffb224', tas: '#56c2f0', res: '#e8e8e8', chord: '#ff6ad5', yaw: '#fbb315', rud: '#b070ff' };
/* Propeller an einem Betriebspunkt (75 % Radius): Helixwinkel, Blattwinkel (Constant Speed), Anstellwinkel, Schub */
function propPt(tas, pwr, np) {
  const V0 = Math.max(0.1, tas * KT), w = np / 60 * TAU, phi = Math.atan2(V0, Math.max(1, w * R75)) / D2R;
  const alpha = np < 50 ? 0 : 1.5 + 7 * pwr / 100, beta = np < 50 ? 80 : phi + alpha;
  const P = PMAX * pwr / 100, eta = 0.86 * (1 - Math.exp(-V0 / 32));
  const T0 = 0.75 * Math.cbrt(2 * RHO0 * ADISC * P * P);
  const Th = np < 50 ? 0 : Math.min(T0, eta * P / V0);
  return { V: V0, w, phi, alpha, beta, T: Th, P, u: w * R75 };
}
const thrTP = (tas, pwr) => propPt(tas, pwr, 1020).T;
const dragA = (tas, ice) => { const V0 = Math.max(25, tas * KT), q = 0.5 * RHO0 * V0 * V0, k = 1 / (PI * 0.8 * ARW), cl = WGT / (q * SW), cd0 = 0.027 * (1 + 0.6 * (ice || 0)); return q * SW * (cd0 + k * cl * cl); };
const VMD = Math.sqrt(2 * WGT / (RHO0 * SW)) * Math.pow(1 / (PI * 0.8 * ARW) / 0.027, 0.25) / KT;
/* Giermoment bei Ausfall links: rechts Startschub, links Windmühlen- oder Segelstellungswiderstand */
const deadDrag = (tas, st) => { const q = 0.5 * RHO0 * Math.pow(tas * KT, 2); return st === 'feather' ? 0.0015 * q * ADISC : 0.10 * q * ADISC; };
function yawReq(tas, st) { return (thrTP(tas, 100) + (st === 'run' ? -thrTP(tas, 100) : deadDrag(tas, st))) * (ZN + 0.45); }
const KRUD = 70;
const yawAvail = (tas, phi) => KRUD * Math.pow(tas * KT, 2) * (1 + 0.045 * clamp(phi, -5, 5));
function vmca(st, phi) { for (let t = 40; t < 260; t += 0.5) if (yawAvail(t, phi) >= yawReq(t, st === 'run' ? 'wind' : st)) return t; return 260; }
function iceCL(a, ice) { const amax = lerp(15.5, 9.5, ice), clmax = lerp(1.62, 1.12, ice), sl = (clmax - 0.25) / (amax - 1.2); const l0 = 0.25 + sl * a; if (a <= amax - 2) return l0; if (a <= amax) return lerp(l0, clmax, sstep(amax - 2, amax, a)); return clmax - (a - amax) * 0.09; }

const LESSONS = [
  { id: 'prop', no: 1, name: 'Blattwinkel und Anstellwinkel des Propellerblatts', chart: 'blatt', view: 'pprop', set: { tas: 150, pwr: 70, np: 1020, e1: 'run', ice: 0 }, show: { forces: true, angles: true, flow: false },
    html: '<p>Jedes Propellerblatt ist ein drehender Flügel. Sein Profil sieht eine Anströmung aus zwei Teilen: der Umfangsgeschwindigkeit <b>ω·r</b> aus der Drehung und der Fluggeschwindigkeit <b>TAS</b> von vorn. Zusammen ergeben sie die Bahn des Blatts entlang einer Schraubenlinie.</p><div class="fx">tan φ = TAS / (ω·r)<br>α = β − φ</div><p>φ ist der Helix- oder Steigungswinkel der Bahn, β der Blattwinkel (Profilsehne gegen die Drehebene), α der Anstellwinkel des Blattprofils. Weil ω·r nach aussen zunimmt, ist das Blatt verwunden: innen grosser, aussen kleiner Blattwinkel, damit α überall ähnlich bleibt.</p><p class="key"><span style="--c:#ffb224">ω·r Umfangsgeschwindigkeit</span> <span style="--c:#56c2f0">TAS</span> <span style="--c:#e8e8e8">Bahn des Blatts</span> <span style="--c:#ff6ad5">Profilsehne</span></p><p class="try">Ziehe die Fahrt TAS hoch: Bei festem Blattwinkel würde α kleiner, bis der Propeller keinen Schub mehr liefert. Der Constant-Speed-Regler vergrössert β, α bleibt im guten Bereich. Senke dann NP: φ wird grösser.</p>' },
  { id: 'cs', no: 2, name: 'Constant Speed, Beta, Reverse und Segelstellung', chart: 'bereich', view: 'pprop', set: { tas: 0, pwr: 10, np: 1020, pl: 10, e1: 'run' }, show: { forces: false, angles: true, flow: false },
    html: '<p>Der Propellerregler (PEC) hält im Flug die Drehzahl, die der Condition Lever vorgibt (850 oder 1020 U/min). Gibt man Leistung, würde der Propeller schneller drehen; der Regler vergrössert den Blattwinkel, bis die Drehzahl wieder stimmt. Der Pilot steuert mit dem Power Lever das Drehmoment, mit dem Condition Lever die Drehzahl.</p><p>Unter <b>Flight Idle</b> (nur am Boden, über eine Sperre) stellt der Power Lever den Blattwinkel direkt ein: den <b>Beta-Bereich</b> zum Rollen mit kleinem Schub, dahinter <b>Reverse</b> mit negativem Blattwinkel als Bremse. In der <b>Segelstellung</b> steht das Blatt fast parallel zur Anströmung (um 80°), der Propeller dreht nicht mehr und erzeugt kaum Widerstand.</p><div class="fx">Leistung P = Drehmoment Q × ω</div><p class="try">Bewege den Power Lever von +100 über Flight Idle (+25) und Disc (0) bis −100 und schau auf das Blattprofil; mit der Kamera «Vorn» siehst du die ganzen Blätter. Mit «Segelstellung» bei Triebwerk 1 drehen die Blätter in den Wind.</p>' },
  { id: 'schub', no: 3, name: 'Schub und Leistung: Turboprop gegen Jet', chart: 'schub', view: 'p34', set: { tas: 160, pwr: 100, np: 1020, e1: 'run' }, show: { forces: true, angles: false, flow: false },
    html: '<p>Eine Wellenturbine liefert annähernd konstante <b>Leistung</b>, ein Strahltriebwerk annähernd konstanten <b>Schub</b>. Beim Propeller gilt</p><div class="fx">T = η · P / TAS</div><p>Der Schub ist bei niedriger Fahrt sehr hoch (kurze Startstrecke, gute Beschleunigung) und fällt mit zunehmender Fahrt ab. Wo die Schubkurve die Widerstandskurve schneidet, liegt die höchste Horizontalgeschwindigkeit.</p><p>Für Propellerflugzeuge liegt die <b>beste Reichweite</b> bei der Geschwindigkeit des geringsten Widerstands (V<sub>md</sub>, bestes L/D), die <b>längste Flugdauer</b> bei der geringsten erforderlichen Leistung (V<sub>mp</sub> ≈ 0,76 V<sub>md</sub>). Beim Jet liegen beide höher (beste Reichweite ≈ 1,32 V<sub>md</sub>, längste Flugdauer bei V<sub>md</sub>).</p><p class="key"><span style="--c:#0aac23">Schub</span> <span style="--c:#dc3c3d">Widerstand</span></p><p class="try">Reduziere die Leistung: Die grüne Kurve sinkt, der Schnittpunkt mit dem Widerstand wandert nach links.</p>' },
  { id: 'asym', no: 4, name: 'Triebwerksausfall, kritisches Triebwerk und Vmca', chart: 'vmca', view: 'ptop', set: { tas: 130, pwr: 100, np: 1020, e1: 'wind', phi: 0 }, show: { forces: true, angles: false, flow: false },
    html: '<p>Fällt ein Triebwerk aus, erzeugt der Schub des anderen ein Giermoment um den Schwerpunkt. Ein <b>windmühlender</b> Propeller verstärkt es durch grossen Widerstand; in <b>Segelstellung</b> sinkt dieser Widerstand stark. Das Seitenruder muss das Moment ausgleichen; seine Kraft wächst mit dem Staudruck, also mit V².</p><div class="fx">V<sub>mca</sub>: Rudermoment(V) = Giermoment(V)</div><p>Beide Propeller der Dash 8-400 drehen von hinten gesehen im Uhrzeigersinn. Bei hohem Anstellwinkel liefert das abwärts gehende Blatt (rechts) mehr Schub (P-Faktor), die Schubachse wandert nach rechts. Das rechte Triebwerk hat dadurch den längeren Hebelarm: Fällt das <b>linke</b> aus, ist das Giermoment am grössten. Das linke Triebwerk ist das <b>kritische</b>.</p><p>Bis zu 5° Querlage zum laufenden Triebwerk verringern V<sub>mca</sub>, weil eine Komponente des Gewichts beim Ausgleich hilft und der Schiebewinkel kleiner wird.</p><p class="key"><span style="--c:#0aac23">Schub rechts</span> <span style="--c:#dc3c3d">Widerstand links</span> <span style="--c:#fbb315">Giermoment</span> <span style="--c:#b070ff">Ruderkraft</span></p><p class="try">Stelle Triebwerk 1 auf Segelstellung und sieh, wie V<sub>mca</sub> sinkt. Dann Querlage +5° (Richtung laufendes Triebwerk) und −5°.</p>' },
  { id: 'strahl', no: 5, name: 'Propellerstrahl, Drall und angeblasener Flügel', chart: 'strahl', view: 'prear', set: { tas: 110, pwr: 90, np: 1020, e1: 'run' }, show: { forces: true, angles: false, flow: true },
    html: '<p>Der Propeller beschleunigt die Luft nach hinten. Im Strahl ist der Staudruck höher als in der freien Strömung:</p><div class="fx">q<sub>Strahl</sub> / q<sub>∞</sub> = 1 + T / (q<sub>∞</sub> · A)</div><p>Bei niedriger Fahrt und hoher Leistung ist der Effekt gross. Der Flügel hinter dem Propeller trägt dann mehr (<b>angeblasener Flügel</b>): Leistung erhöhen verringert die Sinkrate, Leistung wegnehmen kostet Auftrieb.</p><p>Der Strahl dreht sich mit dem Propeller (<b>Drall</b>). Bei Rechtsdrehung von hinten gesehen trifft der obere Teil das Seitenleitwerk von links und drückt das Heck nach rechts: Die Nase giert nach links. Beim T-Leitwerk liegt das Höhenleitwerk über dem Strahl und bleibt weitgehend ungestört.</p><p class="try">Erhöhe die Leistung bei kleiner Fahrt und beobachte die Strahllinien und das Diagramm.</p>' },
  { id: 'eis', no: 6, name: 'Vereisung und pneumatische Enteisung', chart: 'eis', view: 'pwing', set: { tas: 180, pwr: 70, np: 850, e1: 'run', ice: 0.6 }, show: { forces: false, angles: false, flow: false },
    html: '<p>Schon wenige Millimeter raues Eis an der Vorderkante stören die Umströmung stark. Der maximale Auftriebsbeiwert sinkt, der Flügel überzieht bei <b>kleinerem Anstellwinkel</b> und oft ohne gewohnte Vorwarnung, der Widerstand steigt.</p><p>Die Dash 8-400 sprengt Eis mit <b>pneumatischen Boots</b> ab: Kammern aus Gummi werden zyklisch mit Zapfluft aufgeblasen. Weil der Stallschutz auf den sauberen Flügel abgestimmt ist, schaltet die Besatzung bei Vereisung <b>Ref Speeds INCR</b>: höhere Anfluggeschwindigkeiten und eine früher einsetzende Stallwarnung.</p><p class="key"><span style="--c:#56c2f0">sauberer Flügel</span> <span style="--c:#dc3c3d">vereister Flügel</span></p><p class="try">Erhöhe den Eisansatz, dann «Boots aufblasen». Das Eis bricht ab, die rote Kurve springt zurück.</p>' }
];
/* ---------- Szene: Pfeile, Bögen, Linien ---------- */
const POF = new T.Group(); scene.add(POF); POF.visible = false;
function pArrow(col) {
  const m = new T.MeshBasicMaterial({ color: new T.Color(col), depthTest: false, transparent: true, opacity: 0.95, toneMapped: false });
  const g = new T.Group(), sh = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 10), m), hd = new T.Mesh(new T.ConeGeometry(1, 1, 14), m);
  sh.renderOrder = hd.renderOrder = 20; g.add(sh, hd); POF.add(g); return { g, sh, hd };
}
function setArrow(a, from, dir, len, w) {
  w = w || 0.06; if (len < 0.02) { a.g.visible = false; return; } a.g.visible = true;
  const d = dir.clone().normalize(), hl = Math.min(len * 0.4, w * 5);
  a.g.position.copy(from); a.g.quaternion.setFromUnitVectors(V(0, 1, 0), d);
  a.sh.scale.set(w, len - hl, w); a.sh.position.set(0, (len - hl) / 2, 0); a.hd.scale.set(w * 2.4, hl, w * 2.4); a.hd.position.set(0, len - hl / 2, 0);
}
function pLine(col, n) {
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array((n || 64) * 3), 3));
  const l = new T.Line(g, new T.LineBasicMaterial({ color: new T.Color(col), depthTest: false, transparent: true, toneMapped: false })); l.renderOrder = 21; l.frustumCulled = false; POF.add(l); return l;
}
function setLine(l, pts) { const p = l.geometry.attributes.position, n = pts.length; for (let i = 0; i < p.count; i++) { const q = pts[Math.min(i, n - 1)]; p.setXYZ(i, q.x, q.y, q.z); } p.needsUpdate = true; l.visible = n > 1; }
function arcPts(c0, a, b, r, ang0, ang1, n) { const o = []; n = n || 32; for (let i = 0; i <= n; i++) { const t = lerp(ang0, ang1, i / n); o.push(c0.clone().addScaledVector(a, Math.cos(t) * r).addScaledVector(b, Math.sin(t) * r)); } return o; }
const PA = { rot: pArrow(PCOL.rot), tas: pArrow(PCOL.tas), res: pArrow(PCOL.res), thrL: pArrow(PCOL.thr), thrR: pArrow(PCOL.thr), drag: pArrow(PCOL.drag), dragL: pArrow(PCOL.drag), rud: pArrow(PCOL.rud) };
const PL = { chord: pLine(PCOL.chord, 2), plane: pLine('#8c9cab', 2), phi: pLine(PCOL.res, 33), alpha: pLine(PCOL.chord, 33), yaw: pLine(PCOL.yaw, 41), foil: pLine(PCOL.chord, 61), scale: pLine('#8c9cab', 61), bmark: pLine(PCOL.rot, 2), yawHead: pLine(PCOL.yaw, 3) };
/* Propellerstrahl als Schraubenlinien hinter beiden Propellern */
const SLIP = []; SIDES.forEach(side => { for (let k = 0; k < 3; k++) SLIP.push({ l: pLine(0x9fdcff, 120), side, k }); });
/* Eisansatz an der Flügelvorderkante */
const ICE = (function () {
  const g = []; SIDES.forEach(side => { [[1.47, 3.78], [5.04, ST - 0.18]].forEach(r => { g.push(gridGeo(stepsBy(r[0], r[1], 0.15), range(0, TAU, 10), (s, a) => { const p = foilPt(W, s, 0, true, side), rr = 0.055 * (1 + 0.35 * Math.sin(s * 9.1) * Math.sin(s * 3.3)) * (1 + 0.25 * Math.sin(a * 3 + s * 17)); return [p[0] - 0.02 + Math.cos(a) * rr * 0.8, p[1] + Math.sin(a) * rr + 0.012, p[2]]; })); }); });
  const m = new T.Mesh(merge(g), new T.MeshStandardMaterial({ color: lin(0xe9f4ff), roughness: 0.35, metalness: 0, transparent: true, opacity: 0.9, side: T.DoubleSide })); POF.add(m); return m;
})();
/* Beschriftungen */
const pofLblEl = $('pofLabels'), PLB = {};
function plbl(id, cls) { const d = document.createElement('div'); d.className = 'plbl ' + (cls || ''); pofLblEl.appendChild(d); PLB[id] = { d, p: V(), on: false }; return PLB[id]; }
['rot', 'tas', 'res', 'chord', 'phi', 'alpha', 'thrL', 'thrR', 'drag', 'dragL', 'yaw', 'rud', 'beta', 'pf', 'swirl'].forEach(k => plbl(k, ['phi', 'alpha', 'beta'].indexOf(k) >= 0 ? 'ang' : ''));
function setLbl(id, p, txt, col) { const L = PLB[id]; L.on = true; L.p.copy(p); if (L.t !== txt) { L.d.innerHTML = txt; L.t = txt; } L.d.style.setProperty('--c', col || '#8c9cab'); }
function drawPofLabels(w, h) {
  const top = PHONE.matches ? 70 : 130;
  Object.keys(PLB).forEach(k => {
    const L = PLB[k]; if (!L.on) { L.d.style.visibility = 'hidden'; return; }
    _v.copy(L.p).project(camera); if (_v.z > 1) { L.d.style.visibility = 'hidden'; return; }
    const x = clamp((_v.x + 1) / 2 * w, 8, w - L.d.offsetWidth - 8), y = clamp((1 - _v.y) / 2 * h, top, h - 80);
    L.d.style.visibility = 'visible'; L.d.style.transform = 'translate(' + Math.round(x + 6) + 'px,' + Math.round(y - 10) + 'px)';
  });
}
/* ---------- Kamera der Lektionen ---------- */
const PCL = V(XP, YP, ZN);
const PVIEWS = {
  pprop: { p: PCL.clone().add(V(-0.75, R75 + 7.5, -0.85)), t: PCL.clone().add(V(-0.7, R75, -0.9)) },
  pfront: { p: V(-3.6, 1.9, ZN + 2.2), t: PCL.clone().add(V(0, 0, -0.6)) },
  ptop: { p: V(17.0, 66, 0.01), t: V(17.0, 0, 0) },
  p34: { p: V(-13, 8.5, 24), t: V(14.2, 0.8, 0) },
  pside: { p: V(16.4, 1.4, 46), t: V(16.4, 1.4, 0) },
  prear: { p: V(46, 9, 16), t: V(18, 1.6, 0) },
  pwing: { p: V(6.6, 4.3, 13.2), t: V(14.2, 1.95, 8.4) }
};
function pofView(v, dur) {
  S.pview = v; const lv = v === 'lesson' ? (S.les ? S.les.view : 'p34') : v, w = PVIEWS[lv]; if (!w) return;
  if (camera.fov !== 30) { camera.fov = 30; camera.updateProjectionMatrix(); }
  flyTo(w.p.clone(), w.t.clone(), dur);
  document.querySelectorAll('#pofCam button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
}
$('pofCam').addEventListener('click', e => { const b = e.target.closest('button'); if (b) pofView(b.dataset.v); });
$('pofShow').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; PF.show[b.dataset.k] = !PF.show[b.dataset.k]; syncPof(); });

/* ---------- Lektionen laden, Regler ---------- */
const lesListEl = $('lesList'), lesTextEl = $('lesText');
LESSONS.forEach((l, i) => { const li = document.createElement('li'); li.innerHTML = '<button type="button" data-i="' + i + '"><span>' + l.no + '</span>' + esc(l.name) + '</button>'; lesListEl.appendChild(li); l.btn = li.firstChild; });
lesListEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) loadLesson(LESSONS[+b.dataset.i]); });
function loadLesson(l, dur) {
  S.les = l; LESSONS.forEach(x => x.btn.setAttribute('aria-current', x === l));
  Object.assign(PF, { tas: 150, pwr: 80, np: 1020, pl: 50, phi: 0, ice: 0, e1: 'run', boots: false }, l.set); PF.show = Object.assign({}, l.show);
  lesTextEl.innerHTML = '<h2>' + esc(l.name) + '</h2><p class="sub">Lektion ' + l.no + ' von ' + LESSONS.length + '</p>' + l.html;
  S.chart = l.chart; syncPof(); pofView('lesson', dur);
}
const SLD = [['pTas', 'tas', v => Math.round(v) + ' kt'], ['pPwr', 'pwr', v => Math.round(v) + ' %'], ['pNp', 'np', v => Math.round(v)], ['pPl', 'pl', v => plTxt(v / 100)], ['pPhi', 'phi', v => (v > 0 ? '+' : '') + nf(v, 1) + '°'], ['pIce', 'ice', v => Math.round(v * 100) + ' %']];
SLD.forEach(s => $(s[0]).addEventListener('input', e => { let v = +e.target.value; if (s[1] === 'ice') v /= 100; PF[s[1]] = v; if (s[1] === 'pl') PF.pwr = clamp((v / 100 - FL_IDLE) / (1 - FL_IDLE) * 100, 0, 100); syncPof(); }));
[['pE1run', 'run'], ['pE1wind', 'wind'], ['pE1fth', 'feather']].forEach(q => $(q[0]).addEventListener('click', () => { PF.e1 = q[1]; syncPof(); }));
$('pBoots').addEventListener('click', () => { PF.boots = true; PF.bootT = 0; syncPof(); });
$('pofReset').addEventListener('click', () => { if (S.les) loadLesson(S.les); });
$('chartSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.chart = b.dataset.c; syncPof(); } });

/* Flugzeugzustand aus den Reglern */
function pofApply() {
  const L = S.les ? S.les.id : '', ground = L === 'cs' && PF.pl / 100 < FL_IDLE;
  A.air = !ground; A.gear = A.gearT = ground ? 0 : 1; A.flap = A.flapT = L === 'strahl' ? 15 : 0; A.door = A.doorT = 0; A.gs = A.gsT = 0; A.tas = PF.tas;
  A.roll = 0; A.pitch = 0; A.yaw = L === 'asym' && PF.e1 !== 'run' ? clamp(yawReq(PF.tas, PF.e1) / yawAvail(PF.tas, PF.phi), 0, 1) : 0;
  const pp = propPt(PF.tas, PF.pwr, PF.np);
  ENG.forEach((e, i) => {
    const dead = i === 0 && PF.e1 !== 'run';
    e.on = true; e.nh = dead ? (PF.e1 === 'wind' ? 18 : 0) : 64 + 34 * PF.pwr / 100;
    if (L === 'cs') {
      const pl = PF.pl / 100; e.beta = dead && PF.e1 === 'feather' ? 80 : pl < FL_IDLE ? (pl < 0 ? lerp(0, -13, -pl) : lerp(2, 9, pl / FL_IDLE)) : pp.beta; e.np = dead && PF.e1 === 'feather' ? 0 : PF.np;
    } else { e.beta = dead ? (PF.e1 === 'feather' ? 80 : 18) : pp.beta; e.np = dead ? (PF.e1 === 'feather' ? 0 : 640) : PF.np; }
    e.tq = dead ? 0 : 7 + 88 * PF.pwr / 100; e.itt = dead ? 200 : 430 + 380 * PF.pwr / 100;
  });
}
function syncPof() {
  SLD.forEach(s => { const v = PF[s[1]]; $(s[0]).value = s[1] === 'ice' ? Math.round(v * 100) : v; $(s[0] + 'O').textContent = s[2](v); });
  const L = S.les ? S.les.id : '';
  /* nur die Regler zeigen, die in der Lektion wirken */
  const use = { prop: ['pTas', 'pPwr', 'pNp'], cs: ['pPl', 'pNp'], schub: ['pTas', 'pPwr'], asym: ['pTas', 'pPhi'], strahl: ['pTas', 'pPwr'], eis: ['pIce'] }[L] || [];
  SLD.forEach(s => { $(s[0]).closest('.sl').style.display = use.indexOf(s[0]) >= 0 ? '' : 'none'; });
  $('pE1run').closest('.blk').querySelector('.grid-btn').style.display = L === 'asym' || L === 'cs' || L === 'strahl' ? '' : 'none';
  $('pE1run').closest('.blk').querySelector('h3').style.display = L === 'asym' || L === 'cs' || L === 'strahl' ? '' : 'none';
  $('pBoots').style.display = L === 'eis' ? '' : 'none';
  [['pE1run', 'run'], ['pE1wind', 'wind'], ['pE1fth', 'feather']].forEach(q => $(q[0]).setAttribute('aria-pressed', PF.e1 === q[1]));
  document.querySelectorAll('#pofShow button').forEach(b => b.setAttribute('aria-pressed', !!PF.show[b.dataset.k]));
  document.querySelectorAll('#chartSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === S.chart));
  pofApply(); pofScene(); drawChart(); drawHud(); dirty = true;
}

/* ---------- 3D-Überlagerungen ---------- */
let swT = 0;
function pofScene() {
  Object.keys(PLB).forEach(k => { PLB[k].on = false; PLB[k].d.classList.remove('warn'); });
  Object.keys(PA).forEach(k => { PA[k].g.visible = false; }); Object.keys(PL).forEach(k => { PL[k].visible = false; });
  SLIP.forEach(s => { s.l.visible = false; });
  const L = S.les ? S.les.id : '', pp = propPt(PF.tas, PF.pwr, PF.np);
  ICE.visible = PF.ice > 0.01; ICE.material.opacity = 0.35 + 0.6 * PF.ice; const ks = 0.3 + 0.7 * PF.ice; ICE.scale.set(1, 1, 1);
  ICE.material.color.setRGB(0.85, 0.92 * ks + 0.05, 1);
  /* Geschwindigkeitsdreieck am oberen Blatt des linken Propellers bei 75 % Radius */
  if ((L === 'prop' || L === 'cs') && PF.show.angles) {
    const e = ENG[0], bd = L === 'cs' ? e.beta : pp.beta, b = bd * D2R, P0 = PCL.clone().add(V(0, R75, 0)), k = 0.011;
    const ur = pp.u * k, vt = pp.V * k, ex = V(-1, 0, 0), ez = V(0, 0, -1);
    if (L === 'prop') {
      setArrow(PA.rot, P0, ez, ur, 0.025); setLbl('rot', P0.clone().addScaledVector(ez, ur + 0.1), 'ω·r ' + Math.round(pp.u) + ' m/s', PCOL.rot);
      setArrow(PA.tas, P0.clone().addScaledVector(ez, ur), ex, vt, 0.025); setLbl('tas', P0.clone().addScaledVector(ez, ur).addScaledVector(ex, vt * 0.6), 'TAS ' + Math.round(PF.tas) + ' kt', PCOL.tas);
      const rd = ez.clone().multiplyScalar(ur).addScaledVector(ex, vt); setArrow(PA.res, P0, rd, rd.length(), 0.02); setLbl('res', P0.clone().addScaledVector(rd, 0.45).add(V(0.3, 0, 0)), 'Bahn des Blatts', PCOL.res);
      const ph = Math.atan2(vt, ur);
      setLine(PL.phi, arcPts(P0, ez, ex, 0.7, 0, ph, 32)); setLbl('phi', P0.clone().addScaledVector(ez, 0.75 * Math.cos(ph / 2)).addScaledVector(ex, 0.75 * Math.sin(ph / 2)), 'φ ' + nf(pp.phi, 1) + '°', PCOL.res);
      setLine(PL.alpha, arcPts(P0, ez, ex, 1.15, ph, b, 32)); setLbl('alpha', P0.clone().addScaledVector(ez, 1.2 * Math.cos((ph + b) / 2)).addScaledVector(ex, 1.2 * Math.sin((ph + b) / 2)), 'α ' + nf(pp.alpha, 1) + '°', PCOL.chord);
    }
    const cd = ez.clone().multiplyScalar(Math.cos(b)).addScaledVector(ex, Math.sin(b)), nrm = V(-Math.cos(b), 0, Math.sin(b)).multiplyScalar(-1);
    setLine(PL.chord, [P0.clone().addScaledVector(cd, -0.6), P0.clone().addScaledVector(cd, 1.9)]); setLbl('chord', P0.clone().addScaledVector(cd, 1.95), 'Sehne β ' + nf(bd, 1) + '°', PCOL.chord);
    setLine(PL.plane, [P0.clone().addScaledVector(ez, -0.6), P0.clone().addScaledVector(ez, 2.6)]);
    /* Profilschnitt des Blatts (vergrössert) */
    const ch = 0.8, pts = []; for (let i = 0; i <= 60; i++) { const u = i / 60, w = Math.abs(2 * u - 1), f = 1 - Math.cos(w * PI / 2), t = 0.10 * nacaT(f) * (u > 0.5 ? 1 : -1) + camb(f, 0.04); pts.push(P0.clone().addScaledVector(cd, (0.5 - f) * ch + 0.2).addScaledVector(nrm, t * ch)); }
    setLine(PL.foil, pts);
  }
  if (L === 'cs') {
    /* Blattwinkel-Skala vor dem linken Propeller: 0° = Drehebene, 90° = in Flugrichtung */
    const c0 = PCL.clone().add(V(-0.1, R75, 0)), r = 1.4, ez = V(0, 0, -1), ex = V(-1, 0, 0), b = ENG[0].beta;
    setLine(PL.scale, arcPts(c0, ez, ex, r, -15 * D2R, 85 * D2R, 60));
    const d = ez.clone().multiplyScalar(Math.cos(b * D2R)).addScaledVector(ex, Math.sin(b * D2R));
    setLine(PL.bmark, [c0, c0.clone().addScaledVector(d, r + 0.3)]);
    setLbl('beta', c0.clone().addScaledVector(d, r + 0.45), 'β ' + nf(b, 0) + '° · ' + (b > 70 ? 'Segelstellung' : b < -1 ? 'Reverse' : PF.pl / 100 < FL_IDLE ? 'Beta (Boden)' : 'Constant Speed'), PCOL.rot);
  }
  /* Schub- und Widerstandspfeile */
  if ((L === 'schub' || L === 'asym' || L === 'strahl') && PF.show.forces) {
    const sc = 1 / 9000, tR = pp.T, tL = PF.e1 === 'run' ? pp.T : 0, pf = L === 'asym' ? 0.45 : 0;
    const pR = V(XP - 0.9, YP, -ZN - pf), pLp = V(XP - 0.9, YP, ZN - pf);
    setArrow(PA.thrR, pR, V(-1, 0, 0), tR * sc, 0.08); setLbl('thrR', pR.clone().add(V(-tR * sc, 0.4, 0)), 'Schub ' + nf(tR / 1000, 0) + ' kN', PCOL.thr);
    if (tL > 0) { setArrow(PA.thrL, pLp, V(-1, 0, 0), tL * sc, 0.08); setLbl('thrL', pLp.clone().add(V(-tL * sc, 0.4, 0)), 'Schub ' + nf(tL / 1000, 0) + ' kN', PCOL.thr); }
    else { const dd = deadDrag(PF.tas, PF.e1); setArrow(PA.dragL, V(XP + 0.3, YP, ZN), V(1, 0, 0), Math.max(0.25, dd * sc * 2), 0.08); setLbl('dragL', V(XP + 1.4, YP + 0.5, ZN + 0.6), (PF.e1 === 'wind' ? 'Windmühle ' : 'Segelstellung ') + nf(dd / 1000, 1) + ' kN', PCOL.drag); }
    if (L === 'schub') { const D = dragA(PF.tas, 0); setArrow(PA.drag, V(17.0, 0.6, 0), V(1, 0, 0), D * sc * 2, 0.08); setLbl('drag', V(17.0 + D * sc * 2, 0.9, 0), 'Widerstand ' + nf(D / 1000, 0) + ' kN', PCOL.drag); }
    if (L === 'asym' && PF.e1 !== 'run') {
      const cg = V(14.5, 1.3, 0), nr = yawReq(PF.tas, PF.e1), na = yawAvail(PF.tas, PF.phi);
      const arc = arcPts(cg, V(-1, 0, 0), V(0, 0, 1), 4.0, -0.35, 0.9, 40); setLine(PL.yaw, arc);
      const e0 = arc[arc.length - 1], e1 = arc[arc.length - 3]; setLine(PL.yawHead, [e0.clone().add(V(0.35, 0, -0.25)), e0, e1.clone().add(V(-0.1, 0, -0.45))]);
      setLbl('yaw', e0.clone().add(V(0, 0.4, 0.3)), 'Giermoment ' + nf(nr / 1000, 0) + ' kNm', PCOL.yaw);
      const fr = Math.min(nr, na) / 17; setArrow(PA.rud, V(30.7, VT.base + 2.4, 0), V(0, 0, 1), fr * sc * 2.5, 0.07); setLbl('rud', V(30.7, VT.base + 2.9, fr * sc * 2.5 + 0.3), nr > na ? 'Ruder reicht nicht' : 'Ruderkraft', nr > na ? '#dc3c3d' : PCOL.rud);
      PLB.rud.d.classList.toggle('warn', nr > na);
      setLbl('pf', V(XP, YP - 1.2, -ZN - 0.5), 'Schubachse nach rechts versetzt (P-Faktor)', PCOL.thr);
    }
  }
  if (L === 'strahl' && PF.show.flow) setLbl('swirl', V(28.2, VT.base + 1.7, 0.8), 'Drall trifft das Seitenleitwerk von links', '#9fdcff');
  POF.visible = S.mode === 'pof';
}
function pofSlip(dt) {
  if (!(PF.show.flow && S.les)) { SLIP.forEach(s => { s.l.visible = false; }); return false; }
  swT += dt; const pp = propPt(PF.tas, PF.pwr, PF.np), vs = Math.sqrt(Math.max(0, pp.V * pp.V + 2 * pp.T / (RHO0 * ADISC))), pitch = TAU * Math.max(6, vs) / Math.max(10, pp.w) * 1.8;
  SLIP.forEach(s => {
    if (s.side > 0 && PF.e1 !== 'run') { s.l.visible = false; return; }
    const pts = [], c0 = V(XP, YP, ZN * s.side), r0 = PR_R * 0.62;
    for (let i = 0; i < 120; i++) { const x = i * 0.16, a = -(x / pitch * TAU) - s.k * TAU / 3 - swT * 1.5, r = r0 * (1 - 0.18 * sstep(0, 3, x)); pts.push(V(c0.x + x, c0.y + Math.cos(a) * r, c0.z + Math.sin(a) * r)); }
    setLine(s.l, pts);
  });
  return true;
}
/* ---------- Werte oben links ---------- */
function drawHud() {
  const L = S.les ? S.les.id : '', pp = propPt(PF.tas, PF.pwr, PF.np), it = [];
  it.push(['TAS', Math.round(PF.tas) + ' kt']); it.push(['NP', Math.round(ENG[1].np) + ' U/min']);
  if (L === 'prop' || L === 'cs') { it.push(['Helix φ', nf(pp.phi, 1) + '°']); it.push(['Blatt β', nf(ENG[1].beta, 1) + '°']); if (L === 'prop') it.push(['Blatt-α', nf(pp.alpha, 1) + '°']); it.push(['ω·r (75 %)', Math.round(pp.u) + ' m/s']); }
  if (L === 'schub' || L === 'strahl') { it.push(['Schub je Tw.', nf(pp.T / 1000, 1) + ' kN']); it.push(['Leistung je Tw.', Math.round(pp.P / 1000) + ' kW']); it.push(['Widerstand', nf(dragA(PF.tas) / 1000, 1) + ' kN']); }
  if (L === 'schub') it.push(['V_md', Math.round(VMD) + ' kt']);
  if (L === 'strahl') it.push(['q Strahl / q', nf(1 + pp.T / (0.5 * RHO0 * Math.max(1, pp.V * pp.V) * ADISC), 2)]);
  if (L === 'asym') { it.push(['Giermoment', nf(yawReq(PF.tas, PF.e1) / 1000, 0) + ' kNm']); it.push(['Ruder max.', nf(yawAvail(PF.tas, PF.phi) / 1000, 0) + ' kNm']); it.push(['V_mca', Math.round(vmca(PF.e1, PF.phi)) + ' kt']); }
  if (L === 'eis') { it.push(['Eisansatz', Math.round(PF.ice * 100) + ' %']); it.push(['C_L max', nf(lerp(1.62, 1.12, PF.ice), 2)]); it.push(['α Stall', nf(lerp(15.5, 9.5, PF.ice), 1) + '°']); }
  const st = [];
  if (L === 'asym') { if (PF.e1 === 'run') st.push(['info', 'i', 'Beide Triebwerke laufen: kein Giermoment']); else { const v = vmca(PF.e1, PF.phi); st.push(PF.tas < v ? ['crit', '!', 'Unter V_mca: Richtung nicht zu halten'] : ['good', '✓', 'Richtung mit Seitenruder haltbar']); st.push(['info', 'i', PF.e1 === 'wind' ? 'Propeller windmühlt' : 'Segelstellung']); } }
  if (L === 'cs') { const b = ENG[1].beta; st.push(ENG[0].beta > 70 ? ['warn', '!', 'Triebwerk 1 in Segelstellung'] : b < -1 ? ['ser', '!', 'Reverse, nur am Boden'] : PF.pl / 100 < FL_IDLE ? ['warn', '!', 'Beta-Bereich, nur am Boden'] : ['good', '✓', 'Constant Speed im Flug']); }
  if (L === 'prop') st.push(pp.alpha > 7.5 ? ['warn', '!', 'hohe Blattbelastung'] : ['good', '✓', 'Blatt im guten α-Bereich']);
  if (L === 'eis' && PF.ice > 0.3) st.push(['ser', '!', 'Ref Speeds INCR wählen']);
  const sub = s => esc(s).replace(/_(\w+)/, '<sub>$1</sub>');
  $('pofHud').innerHTML = '<dl>' + it.map(x => '<div><dt>' + sub(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd></div>').join('') + '</dl>' + (st.length ? '<div class="st">' + st.map(s => '<span class="' + s[0] + '"><b>' + s[1] + '</b>' + sub(s[2]) + '</span>').join('') + '</div>' : '');
}

/* ---------- Diagramm ---------- */
const pcEl = $('pc'), pcq = pcEl.getContext('2d'), pcTip = $('pcTip');
const KF_T = '500 11px "Barlow", Arial, sans-serif', KF_L = '600 11px "Barlow Condensed", Arial, sans-serif';
let CHM = null;
function drawChart() {
  if (S.mode !== 'pof') return;
  const box = $('pcBox').getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.max(200, box.width), h = Math.max(150, box.height);
  pcEl.width = w * dpr; pcEl.height = h * dpr; const q = pcq; q.setTransform(dpr, 0, 0, dpr, 0, 0); q.clearRect(0, 0, w, h);
  const m = { l: 40, r: 10, t: 10, b: 30 }, pw = w - m.l - m.r, ph = h - m.t - m.b;
  const chf = CHARTS[S.chart]; if (!chf) return; const d = chf();
  const X = x => m.l + (x - d.x[0]) / (d.x[1] - d.x[0]) * pw, Y = y => m.t + ph - (y - d.y[0]) / (d.y[1] - d.y[0]) * ph;
  q.strokeStyle = '#27394b'; q.lineWidth = 1; q.font = KF_T; q.fillStyle = '#8c9cab';
  d.xt.forEach(t => { q.beginPath(); q.moveTo(X(t), m.t); q.lineTo(X(t), m.t + ph); q.stroke(); q.textAlign = 'center'; q.fillText(String(t).replace('.', ','), X(t), h - m.b + 14); });
  d.yt.forEach(t => { q.beginPath(); q.moveTo(m.l, Y(t)); q.lineTo(m.l + pw, Y(t)); q.stroke(); q.textAlign = 'right'; q.fillText(String(t).replace('.', ','), m.l - 5, Y(t) + 4); });
  q.font = KF_L; q.textAlign = 'right'; q.fillText(d.xl, m.l + pw, h - 3); q.save(); q.translate(11, m.t); q.rotate(-PI / 2); q.textAlign = 'right'; q.fillText(d.yl, 0, 0); q.restore();
  (d.bands || []).forEach(b => { q.fillStyle = b.c; q.fillRect(X(b.x0), m.t, X(b.x1) - X(b.x0), ph); q.fillStyle = '#cbd5de'; q.font = KF_L; q.textAlign = 'center'; q.fillText(b.t, (X(b.x0) + X(b.x1)) / 2, m.t + 16 + (b.dy || 0)); });
  q.save(); q.beginPath(); q.rect(m.l, m.t, pw, ph); q.clip();
  d.lines.forEach(L => { q.strokeStyle = L.c; q.lineWidth = L.w || 2; q.setLineDash(L.dash ? [5, 4] : []); q.beginPath(); L.pts.forEach((p, i) => i ? q.lineTo(X(p[0]), Y(p[1])) : q.moveTo(X(p[0]), Y(p[1]))); q.stroke(); });
  q.setLineDash([]);
  (d.vlines || []).forEach(v => { q.strokeStyle = v.c; q.lineWidth = 1.2; q.setLineDash([3, 3]); q.beginPath(); q.moveTo(X(v.x), m.t); q.lineTo(X(v.x), m.t + ph); q.stroke(); q.setLineDash([]); q.fillStyle = v.c; q.font = KF_L; q.textAlign = X(v.x) > m.l + pw - 80 ? 'right' : 'left'; q.fillText(v.t.replace(/_/g, ''), X(v.x) + (q.textAlign === 'right' ? -3 : 3), m.t + ph - 6 - (v.dy || 0)); });
  (d.dots || []).forEach(p => { q.fillStyle = p.c; q.strokeStyle = '#121b25'; q.lineWidth = 2; q.beginPath(); q.arc(X(p.x), Y(p.y), 5, 0, TAU); q.fill(); q.stroke(); });
  q.restore();
  $('pcLeg').innerHTML = d.lines.filter(L => L.n).map(L => '<span><i class="' + (L.dash ? 'dash' : '') + '" style="--c:' + L.c + '"></i>' + L.n + '</span>').join('');
  $('pcCap').innerHTML = d.cap || ''; $('pcSub').textContent = d.sub || '';
  CHM = { d, m, pw };
}
const fnPts = (x0, x1, f, n) => range(x0, x1, n || 80).map(x => [x, f(x)]);
const CHARTS = {
  blatt: () => {
    const fix = 32, pp = propPt(PF.tas, PF.pwr, PF.np);
    return { x: [0, 360], y: [-20, 70], xt: [0, 60, 120, 180, 240, 300, 360], yt: [-20, 0, 20, 40, 60], xl: 'TAS in kt', yl: 'Winkel in °', sub: '75 % Radius, NP ' + Math.round(PF.np),
      lines: [{ n: 'Helixwinkel φ', c: PCOL.res, pts: fnPts(0, 360, t => propPt(t, PF.pwr, PF.np).phi) }, { n: 'Blattwinkel β (Constant Speed)', c: PCOL.chord, pts: fnPts(0, 360, t => propPt(t, PF.pwr, PF.np).beta) },
        { n: 'α bei festem β = 32°', c: PCOL.rot, dash: true, pts: fnPts(0, 360, t => fix - propPt(t, PF.pwr, PF.np).phi) }],
      dots: [{ x: PF.tas, y: pp.phi, c: PCOL.res }, { x: PF.tas, y: pp.beta, c: PCOL.chord }],
      cap: 'Mit fester Steigung fällt der Anstellwinkel des Blatts bei steigender Fahrt (gestrichelt), bei kleiner Fahrt wird er zu gross. Der Constant-Speed-Propeller führt β mit φ mit, α bleibt klein und günstig.' };
  },
  bereich: () => {
    const b = ENG[0].beta;
    return { x: [-20, 90], y: [0, 1], xt: [-20, 0, 20, 40, 60, 80], yt: [], xl: 'Blattwinkel β in ° (Lehrwerte)', yl: '', sub: 'Bereiche des Blattwinkels',
      bands: [{ x0: -15, x1: -1, c: 'rgba(220,60,61,.22)', t: 'Reverse', dy: 36 }, { x0: -1, x1: 10, c: 'rgba(251,179,21,.18)', t: 'Beta (Boden)', dy: 18 }, { x0: 10, x1: 60, c: 'rgba(10,172,35,.16)', t: 'Flugbereich, Constant Speed' }, { x0: 76, x1: 86, c: 'rgba(140,156,171,.25)', t: 'Feather', dy: 18 }],
      lines: [], vlines: [{ x: b, c: '#ffb224', t: 'β ' + nf(b, 0) + '°' }],
      cap: 'Flight Idle trennt den Flugbereich vom Beta-Bereich. Darunter steuert der Power Lever den Blattwinkel direkt, nur am Boden erlaubt. Die Winkel sind gerundete Lehrwerte, keine Herstellerdaten.' };
  },
  schub: () => {
    const v = PF.tas, D = t => dragA(t) / 1000, Tt = t => 2 * thrTP(t, PF.pwr) / 1000, Tj = t => 2 * 0.62 * thrTP(60, 100) / 1000 * (1 - 0.0011 * t);
    let vmax = 0; for (let t = 100; t <= 400; t += 1) if (Tt(t) >= D(t)) vmax = t;
    return { x: [0, 360], y: [0, 140], xt: [0, 60, 120, 180, 240, 300, 360], yt: [0, 40, 80, 120], xl: 'TAS in kt (Meereshöhe)', yl: 'Kraft in kN', sub: 'Leistung ' + Math.round(PF.pwr) + ' %',
      lines: [{ n: 'Schub Turboprop (2 Tw.)', c: PCOL.thr, pts: fnPts(5, 360, Tt) }, { n: 'Schub Jet (Vergleich)', c: '#8c9cab', dash: true, pts: fnPts(0, 360, Tj) }, { n: 'Widerstand', c: PCOL.drag, pts: fnPts(70, 360, D) }],
      vlines: [{ x: VMD * 0.76, c: '#56c2f0', t: 'V_mp', dy: 22 }, { x: VMD, c: '#ffb224', t: 'V_md' }].concat(vmax && vmax < 360 ? [{ x: vmax, c: PCOL.thr, t: 'V_max', dy: 28 }] : []),
      dots: [{ x: v, y: Tt(v), c: PCOL.thr }, { x: Math.max(70, v), y: D(Math.max(70, v)), c: PCOL.drag }],
      cap: 'Der Schub der Wellenturbine T = η·P/V fällt mit der Fahrt, der Jet-Schub bleibt fast gleich. Beste Reichweite des Propellerflugzeugs bei V<sub>md</sub> (' + Math.round(VMD) + ' kt EAS), längste Flugdauer bei V<sub>mp</sub>. Vereinfachtes Modell, 27 t.' };
  },
  vmca: () => {
    const st = PF.e1 === 'run' ? 'wind' : PF.e1, v = vmca(st, PF.phi);
    return { x: [60, 220], y: [0, 400], xt: [60, 100, 140, 180, 220], yt: [0, 100, 200, 300, 400], xl: 'Fahrt in kt', yl: 'Giermoment in kNm', sub: 'Ausfall links, rechts Startleistung',
      lines: [{ n: 'Giermoment, windmühlend', c: PCOL.drag, w: st === 'wind' ? 2.5 : 1.2, dash: st !== 'wind', pts: fnPts(60, 220, t => yawReq(t, 'wind') / 1000) }, { n: 'Giermoment, Segelstellung', c: PCOL.yaw, w: st === 'feather' ? 2.5 : 1.2, dash: st !== 'feather', pts: fnPts(60, 220, t => yawReq(t, 'feather') / 1000) },
        { n: 'Rudermoment max. (φ ' + nf(PF.phi, 1) + '°)', c: PCOL.rud, pts: fnPts(60, 220, t => yawAvail(t, PF.phi) / 1000) }],
      vlines: [{ x: v, c: '#ffb224', t: 'Vmca ' + Math.round(v) + ' kt' }], dots: [{ x: PF.tas, y: yawReq(PF.tas, st) / 1000, c: '#e8e8e8' }],
      cap: 'Links vom Schnittpunkt reicht das Seitenruder nicht mehr. Segelstellung senkt das Giermoment und damit V<sub>mca</sub>, ebenso bis 5° Querlage zum laufenden Triebwerk. Lehrmodell, keine zugelassenen Werte.' };
  },
  strahl: () => {
    const r = (t, p) => { const pp = propPt(t, p, PF.np); return 1 + pp.T / (0.5 * RHO0 * Math.max(1, pp.V * pp.V) * ADISC); };
    return { x: [60, 300], y: [1, 3], xt: [60, 120, 180, 240, 300], yt: [1, 1.5, 2, 2.5, 3], xl: 'TAS in kt', yl: 'q im Strahl / q frei', sub: 'Staudruck im Propellerstrahl',
      lines: [{ n: 'Leistung ' + Math.round(PF.pwr) + ' %', c: PCOL.thr, pts: fnPts(60, 300, t => r(t, PF.pwr)) }, { n: '100 %', c: '#8c9cab', dash: true, pts: fnPts(60, 300, t => r(t, 100)) }, { n: '30 %', c: '#56c2f0', dash: true, pts: fnPts(60, 300, t => r(t, 30)) }],
      dots: [{ x: clamp(PF.tas, 60, 300), y: r(clamp(PF.tas, 60, 300), PF.pwr), c: PCOL.thr }],
      cap: 'Bei kleiner Fahrt und hoher Leistung ist der Staudruck hinter dem Propeller ein Mehrfaches der freien Strömung: Der Flügel im Strahl trägt mehr, Leitwerksteile im Strahl wirken stärker.' };
  },
  eis: () => ({ x: [0, 20], y: [0, 1.8], xt: [0, 4, 8, 12, 16, 20], yt: [0, 0.5, 1, 1.5], xl: 'Anstellwinkel α in °', yl: 'C_L', sub: 'Flügel ohne Klappen',
    lines: [{ n: 'sauber', c: '#56c2f0', pts: fnPts(0, 20, a => iceCL(a, 0), 120) }, { n: 'Eisansatz ' + Math.round(PF.ice * 100) + ' %', c: PCOL.drag, pts: fnPts(0, 20, a => iceCL(a, PF.ice), 120) }],
    vlines: [{ x: lerp(15.5, 9.5, PF.ice), c: PCOL.drag, t: 'Stall vereist', dy: 14 }, { x: 15.5, c: '#56c2f0', t: 'Stall sauber' }],
    cap: 'Eis senkt C<sub>L max</sub> und den Anstellwinkel des Strömungsabrisses. Die Stallwarnung ist auf den sauberen Flügel abgestimmt, deshalb Ref Speeds INCR. Qualitatives Modell.' })
};
pcEl.addEventListener('pointermove', e => {
  if (!CHM) return; const r = pcEl.getBoundingClientRect(), x = e.clientX - r.left, d = CHM.d; if (!d.lines.length) { pcTip.hidden = true; return; }
  const xv = d.x[0] + (x - CHM.m.l) / CHM.pw * (d.x[1] - d.x[0]); if (xv < d.x[0] || xv > d.x[1]) { pcTip.hidden = true; return; }
  const rows = d.lines.map(L => { let best = L.pts[0]; L.pts.forEach(p => { if (Math.abs(p[0] - xv) < Math.abs(best[0] - xv)) best = p; }); return '<i style="--c:' + L.c + '"></i>' + (L.n || '') + ': ' + nf(best[1], best[1] < 10 ? 2 : 0); });
  pcTip.innerHTML = nf(xv, 0) + ' · ' + d.xl.split(' in ')[0] + '<br>' + rows.join('<br>'); pcTip.hidden = false;
  pcTip.style.transform = 'translate(' + Math.max(0, Math.min(x + 12, r.width - 210)) + 'px, 8px)';
});
pcEl.addEventListener('pointerleave', () => { pcTip.hidden = true; });

/* ---------- Moduswechsel ---------- */
function setMode(m) {
  if (m === S.mode) return; const prev = S.mode; S.mode = m; document.body.dataset.mode = m; document.body.dataset.rp = '';
  document.querySelectorAll('#modes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
  if (prev === 'pof') { ENV.g.visible = true; POF.visible = false; sun.castShadow = true; setPhase('park'); ENG.forEach(e => Object.assign(e, { nh: 0, np: 0, tq: 0, itt: 15, beta: 80 })); A.gear = A.gearT; A.flap = A.flapT; A.door = A.doorT; }
  if (m === 'pof') {
    select(null); runPreset(PRESETS[0], 0); ENV.g.visible = false; sun.castShadow = false; setInside(false);
    loadLesson(S.les || LESSONS[0]); POF.visible = true;
  }
  if (m === 'sys') { select(null); showSysDoc(S.doc || SYSDOC[0]); }
  if (m === 'model') { S.doc = null; runPreset(PRESETS[0]); }
  if (PHONE.matches) setTab('teile');
  setTimeout(() => { onResize(); drawChart(); }, 30); shadowDirty = true; dirty = true;
}
$('modes').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setMode(b.dataset.m); });
window.addEventListener('resize', () => { if (S.mode === 'pof') drawChart(); });
let docT = 0;
function modeFrame(dt) {
  if (S.mode === 'sys') { docT += dt; if (docT > 0.5) { docT = 0; syncDocLive(); } }
  if (S.mode !== 'pof') return false;
  pofApply();
  let act = pofSlip(dt);
  if (PF.boots) { PF.bootT = (PF.bootT || 0) + dt; A.deice = true; if (PF.bootT > 1.0 && PF.ice > 0) { PF.ice = Math.max(0, PF.ice - dt * 1.2); syncPof(); } if (PF.bootT > 3.5) { PF.boots = false; A.deice = false; } act = true; }
  /* Propeller steht in den Lektionen mit Blattschnitt, sonst dreht er */
  const still = S.les && (S.les.id === 'prop' || S.les.id === 'cs');
  if (still) ENG.forEach(e => { e.ang = 0; });
  return act || !still;
}
