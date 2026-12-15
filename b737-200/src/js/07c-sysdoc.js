/* ====================== SYSTEMFÜHRER NACH ATA-KAPITELN ======================
   Je System: gezeigte Bauteile (comps, deckend), Umfeld (ctx, deckend), Kamera (view), Kurztext, Ablauf, Cockpit, Prüfungswissen
   für die EASA-ATPL-Theorie (021, 022, 040, 050, 062, 081) und Vorführ-Schaltflächen (act). Werte gelten für die Boeing 737-200, gerundet;
   Ausstattung und Zahlen unterscheiden sich je nach Baujahr (Original oder Advanced) und Betreiber. */
const SYSDOC = [
  { id: 'klima', ata: '21', name: 'Klimaanlage und Kabinendruck', col: 0x57e3c4, comps: ['klima', 'zapfluft'], ctx: ['triebwerk', 'pylone', 'apu'],
    view: { dir: [-0.5, -0.28, 0.82], t: [11.95, -1.5, 0], span: 15 }, act: ['apu', 'eng'],
    kurz: 'Zwei Klimaaggregate (Packs) unter dem Mittelflügel machen aus heisser Zapfluft kühle, trockene Kabinenluft. Der Kabinendruck entsteht, weil laufend Luft hineinströmt und das Auslassventil hinten nur gedrosselt wieder hinauslässt. Die 737-200 hält rund 7,5 psi Druckdifferenz: Auf FL 350 liegt die Kabine bei etwa 8 000 ft.',
    ablauf: [
      'Zapfluft von den Triebwerken oder der APU strömt über die Pack-Ventile in die Klimaanlagenbucht unter dem Mittelflügel.',
      'Im Pack kühlt ein Wärmetauscher die Luft mit Stauluft, ein Verdichter erhöht Druck und Temperatur, ein zweiter Wärmetauscher kühlt erneut, in der Kühlturbine dehnt sich die Luft aus und wird sehr kalt (Air Cycle Machine). Ein Wasserabscheider trocknet sie.',
      'Ein Mischventil gibt warme Zapfluft am Kühlteil vorbei dazu, bis die gewählte Temperatur erreicht ist. Cockpit und Kabine haben getrennte Regler.',
      'Die Luft steigt in den Seitenwänden auf und strömt über Deckenkanäle in die Kabine; das Cockpit erhält eine eigene Leitung.',
      'Der Druckregler stellt das Auslassventil. Im Automatikbetrieb gibt die Crew Reiseflughöhe und Landeplatzhöhe vor; die Kabinenhöhe steigt und sinkt dann in einem flachen Profil mit.'
    ],
    cockpit: 'Überkopfpaneel: Pack-Schalter, Temperaturwahl für Cockpit und Kabine, Zapfluftschalter mit Kanaldruckanzeige; Druckpaneel mit Wahl der Reiseflughöhe und Landeplatzhöhe, Anzeigen für Kabinenhöhe, Steigrate und Druckdifferenz, Betriebsarten AUTO, STANDBY und MANUAL.',
    pruef: [
      'Höchste Druckdifferenz der 737-200 rund 7,5 psi. Sicherheitsventile öffnen knapp darüber; ein Unterdruckventil lässt Luft herein, wenn aussen mehr Druck herrscht als innen.',
      'Kabinenhöhe normal höchstens 8 000 ft; ab 10 000 ft ertönt die Kabinenhöhenwarnung (intermittierendes Horn); die Passagiermasken fallen bei rund 14 000 ft.',
      'Zeit nutzbaren Bewusstseins (TUC) in Ruhe: FL 250 ca. 3–5 min, FL 300 ca. 1–2 min, FL 350 ca. 30–60 s, FL 400 ca. 15–20 s; bei schneller Dekompression etwa die Hälfte.',
      'Schnelle Dekompression: Knall, Nebel durch Kondensation, Kälte, umherfliegender Staub, Ohrenschmerz. Sauerstoffmasken auf, dann Notabstieg.',
      'Steigt die Kabine schneller als das Flugzeug sinkt, kann der Unterdruck die Ohren belasten: Die Steigrate der Kabine wird darum begrenzt (rund 500 ft/min hoch, 350 ft/min runter).'
    ] },
  { id: 'autoflug', ata: '22', name: 'Autopilot und Flugdirektor', col: 0x3fd6ff, comps: ['cockpit', 'rechner'], ctx: [], view: 'pilot', act: ['ph_cruise', 'ph_ldg', 'ph_park'],
    kurz: 'Die 737-200 hat einen analogen Autopiloten (Sperry SP-77, bei späteren Advanced SP-177) mit Flugdirektor. Er hält Lage, Kurs und Höhe, folgt VOR- und Landekurssendern und fliegt ILS-Anflüge. Einen Flugmanagementrechner gab es anfangs nicht: Die Crew navigiert von Funkfeuer zu Funkfeuer, Leistungsdaten kommen aus Tabellen. Viele -200 erhielten später einen Autoschub.',
    ablauf: [
      'Die Crew stellt am Blendschutz-Bedienteil Kurs, Höhe und Modus ein und wählt an den Navigationsempfängern die Frequenzen.',
      'Der Autopilot arbeitet in zwei Schleifen: Die innere hält die Fluglage mit Kreiseln, die äussere führt auf Kurs, Höhe oder Leitstrahl.',
      'Die Servos des Autopiloten bewegen die Steuerseile und damit sichtbar Steuerhorn und Trimmrad; die Kraft liefert die Hydraulik System B.',
      'Der Flugdirektor zeigt im künstlichen Horizont zwei Balken. Fliegt der Pilot von Hand, folgt er ihnen; der Autopilot folgt denselben Befehlen.',
      'Im ILS-Anflug fängt der Autopilot zuerst den Landekurs, dann den Gleitweg. Im Modell: Reiseflug und Anflug wählen und im Pilotensitz auf die Rundinstrumente schauen.'
    ],
    cockpit: 'Autopilot-Bedienteil am Blendschutz mit Einschalthebeln, Kurven- und Nickrad, Modusschalter (HDG, VOR/LOC, APP, ALT HOLD); Flugdirektor-Schalter; Abschalttaster am Steuerhorn; Warnleuchte A/P DISC vor jedem Piloten.',
    pruef: [
      'Innere Regelschleife stabilisiert die Lage, äussere Schleife führt auf Kurs, Höhe oder Leitstrahl.',
      'Fail-passive: Ein Fehler schaltet den Autopiloten ohne grosse Ablage ab, der Pilot übernimmt. Fail-operational: Die Landung wird auch nach einem Fehler automatisch beendet (braucht mehrere Kanäle).',
      'Flugdirektor: zeigt Steuerbefehle an, die der Pilot von Hand nachfliegt; er steuert nichts selbst.',
      'Gierdämpfer (Yaw Damper): eigener Kanal, der das Seitenruder gegen die Taumelschwingung (Dutch Roll) bewegt; auch ohne Autopilot eingeschaltet.',
      'Vor dem Abschalten des Autopiloten die Trimmung beachten: Ein ausgetrimmtes Flugzeug springt beim Abschalten nicht.'
    ] },
  { id: 'funk', ata: '23', name: 'Funk und Kommunikation', col: 0xc5e86c, comps: ['sensoren', 'rechner'], ctx: [],
    view: { dir: [-0.32, 0.72, 0.62], t: [13.55, 0.4, 0], span: 27 }, act: [],
    kurz: 'Zwei bis drei UKW-Funkgeräte (VHF) für Sprechfunk, ein Kurzwellengerät (HF) für Ozeanflüge und ein Selektivruf (SELCAL). Die Antennen sitzen auf Rücken und Bauch, die HF-Antenne in der Vorderkante des Seitenleitwerks. Dazu Bordsprechanlage, Kabinenlautsprecher und der Cockpit-Sprachrekorder.',
    ablauf: [
      'Jeder Pilot wählt an seinem Audiopaneel, welche Funkgeräte er hört und auf welchem er sendet.',
      'Die Frequenzen werden an den Funkbediengeräten im Mittelpult eingestellt.',
      'UKW-Funk reicht nur auf Sichtlinie, je nach Höhe etwa 100 bis 200 NM.',
      'HF-Funk nutzt die Reflexion an der Ionosphäre und reicht über Tausende Kilometer; SELCAL meldet sich, wenn die Bodenstation das Flugzeug ruft.',
      'Der Cockpit-Sprachrekorder zeichnet die letzten 30 Minuten auf und sitzt im Heck, wo er einen Absturz am ehesten übersteht.'
    ],
    cockpit: 'Audiopaneele beim Kapitän und Copiloten; VHF- und HF-Bediengeräte im Mittelpult; Sendetaste am Steuerhorn; Kabinentelefon.',
    pruef: [
      'VHF 118–137 MHz, Kanalabstand 8,33 kHz oder 25 kHz; Reichweite ca. 1,23 · (√h₁ + √h₂) NM mit h in ft.',
      'HF 2–30 MHz, Raumwelle; tagsüber höhere, nachts tiefere Frequenzen.',
      'Transponder Mode A (Kennung), C (Höhe), S (selektiv, mit Datenaustausch). Codes 7500 Entführung, 7600 Funkausfall, 7700 Notfall.',
      'Notsender (ELT) auf 121,5 und 406 MHz.'
    ] },
  { id: 'elektrik', ata: '24', name: 'Elektrische Energie', col: 0xb48cff, comps: ['elektrik'], ctx: ['triebwerk', 'pylone', 'apu'],
    view: { dir: [-0.45, 0.2, 0.87], t: [8.66, -0.8, 0], span: 22 }, act: ['ext', 'apu', 'eng'],
    kurz: 'Zwei Generatoren an den Triebwerken, je hinter einem Konstantdrehzahlgetriebe (CSD), liefern 115 V Wechselstrom mit 400 Hz. Ein dritter Generator sitzt an der APU. Die beiden Seiten laufen nicht parallel: Jeder Generator speist seine eigene Sammelschiene (Split-Bus). Gleichrichter machen daraus 28 V Gleichstrom, die Batterie hält die wichtigsten Verbraucher am Leben.',
    ablauf: [
      'Am Boden kommt Strom vom Bodenstromgerät (Anschluss vorn rechts unter dem Rumpf) oder vom APU-Generator.',
      'Nach dem Triebwerksstart schaltet die Crew die Triebwerksgeneratoren zu; das CSD hält die Drehzahl und damit die Frequenz trotz wechselnder Triebwerksdrehzahl konstant.',
      'Fällt ein Generator aus, schaltet der Bus-Transfer seine Sammelschiene auf die andere Seite oder die Crew speist sie mit dem APU-Generator.',
      'Transformator-Gleichrichter (TR) versorgen die 28-V-Gleichstromschienen; ein Wechselrichter macht aus Batteriestrom die Standby-Wechselspannung für die wichtigsten Instrumente.',
      'Fallen beide Generatoren aus, versorgt die Batterie über Standby-Schienen Funk, Navigation und Grundinstrumente für rund 30 Minuten.'
    ],
    cockpit: 'Elektrikpaneel im Überkopfbereich mit Volt-, Ampere- und Frequenzmesser, Generator- und Bus-Transfer-Schaltern, CSD-Temperaturanzeige und CSD-Trennschalter, Batterieschalter und Standby-Power-Schalter.',
    pruef: [
      'Wechselstrom 115/200 V, 400 Hz, drei Phasen; hohe Frequenz erlaubt kleine, leichte Transformatoren und Motoren.',
      'CSD: hydromechanisches Getriebe, das die wechselnde Triebwerksdrehzahl in konstante Generatordrehzahl wandelt. Bei Überhitzung oder Öldruckverlust wird es getrennt (Disconnect) und lässt sich erst am Boden wieder einkuppeln.',
      'Split-Bus heisst: Generatoren werden nie parallel geschaltet, daher keine Phasen- und Lastaufteilung nötig. Spätere Muster (z. B. 747) laufen dagegen parallel.',
      'Nickel-Cadmium-Batterien können thermisch durchgehen (Thermal Runaway): Temperatur überwachen.',
      'Bei Generatorausfall Verbraucher abwerfen (Load Shedding), etwa Bordküchen.'
    ] },
  { id: 'kabine', ata: '25', name: 'Kabine und Notausrüstung', col: 0xe8d3b0, comps: ['kabine', 'sauerstoff'], ctx: ['tueren'], cut: 'oben', view: 'top', act: [],
    kurz: 'Die Kabine der 737-200 hat den Rumpfquerschnitt der 707: sechs Sitze pro Reihe mit einem Mittelgang. Typisch sind rund 115 Sitze in zwei Klassen, höchstens 130. Vorn liegen Bordküche und Toilette, hinten eine zweite Küche und Toilette. Zwei Notausstiege über den Flügeln ergänzen die vier Türen.',
    ablauf: [
      'Vier Türen: zwei Einstiegstüren links, zwei Servicetüren rechts. Viele -200 haben vorn eine eingebaute Treppe (Airstair), damit sie ohne Fluggasttreppe auskommen.',
      'Je Seite ein Notausstieg über dem Flügel; Passagiere steigen auf den Flügel und rutschen über die Hinterkante hinunter.',
      'An den Türen sind Notrutschen befestigt; im Notfall werden sie vor dem Öffnen am Boden eingehakt (armed) und blasen sich beim Öffnen auf.',
      'Notbeleuchtung mit Bodenleitsystem führt im Dunkeln zu den Ausgängen; sie hat eigene Batterien.',
      'Feuerlöscher, Sauerstoffflaschen, Megafone, Erste-Hilfe-Material und bei Überwasserflügen Schwimmwesten und Rettungsflösse liegen verteilt in der Kabine.'
    ],
    cockpit: 'Schalter für Anschnall- und Rauchverbotszeichen, Notbeleuchtung (ARMED, ON, OFF), Rufknöpfe zur Kabine; Anzeigeleuchten für offene Türen.',
    pruef: [
      'Evakuierung innerhalb von 90 Sekunden mit der Hälfte der Ausgänge (CS 25.803).',
      'Je 50 Passagiersitze ein Flugbegleiter (Mindestbesatzung).',
      'Die Zahl der Sitze ist durch die Notausgänge begrenzt, nicht durch die Kabinenlänge.',
      'Rauchschutzhauben (PBE) für die Besatzung; Feuerlöscher mit Halon für Kabinenbrände.'
    ] },
  { id: 'feuer', ata: '26', name: 'Brandschutz', col: 0xff4f4f, comps: ['brandschutz'], ctx: ['triebwerk', 'pylone', 'apu', 'fracht'],
    view: { dir: [-0.6, 0.38, 0.7], t: [16.55, -0.3, 0.5], span: 26 }, flow: ['fire'], act: [],
    kurz: 'Brandmeldeschleifen in jeder Triebwerksgondel, in der APU und im Fahrwerksschacht melden Feuer und Überhitzung. Zwei Löschflaschen im Hauptfahrwerksschacht bedienen wahlweise das linke oder rechte Triebwerk; die APU hat eine eigene Flasche. Die Frachträume der -200 waren ursprünglich ohne Löschanlage gebaut: Sie sind so dicht, dass ein Feuer aus Sauerstoffmangel erstickt.',
    ablauf: [
      'Ein Meldekreis (Fühlerschleife) misst die Temperatur entlang des Triebwerks. Wird sie zu hoch, ertönt die Feuerglocke, Master Fire Warning und der Feuergriff leuchten rot.',
      'Ziehen des Feuergriffs schliesst Kraftstoff, Hydraulik, Zapfluft und trennt den Generator.',
      'Drehen des Griffs nach links oder rechts entlädt eine der beiden Flaschen in das Triebwerk. Brennt es nach rund 30 Sekunden weiter, folgt die zweite Flasche.',
      'Die APU löscht ihre Flasche auf Knopfdruck, am Boden bei Feuer auch selbsttätig über die Bodenwarnung.',
      'Toiletten haben Rauchmelder und einen kleinen Löscher im Abfallbehälter; in der Kabine stehen Handfeuerlöscher.'
    ],
    cockpit: 'Brandschutzpaneel im hinteren Mittelpult mit den Feuergriffen für Triebwerk 1, APU und Triebwerk 2, Testschalter für Meldekreise und Flaschen, Anzeigen für entladene Flaschen; Feuerwarnleuchten vor beiden Piloten.',
    pruef: [
      'Brandklassen: A feste Stoffe, B Flüssigkeiten, C Gase, D Metalle. Wasser nur für Klasse A, Halon für A, B und C.',
      'Meldesysteme: Schleifen mit Eutektikum (Widerstand sinkt bei Hitze) oder Gas (Druck steigt); Einzelmelder (Thermoschalter). Rauchmelder optisch oder ionisierend.',
      'Frachtraumklassen: Klasse D (alt) erstickt Feuer durch Dichtheit, Klasse C mit Melder und Löscher. Seit 2008 müssen Klasse-D-Räume umgerüstet sein.',
      'Bremsbrand: kein Wasser auf heisse Bremsen; Feuerwehr nähert sich von vorn oder hinten, nicht seitlich (Felgen können bersten).'
    ] },
  { id: 'steuerung', ata: '27', name: 'Flugsteuerung (Seilzüge)', col: 0x4d7dff, comps: ['vorfluegel', 'klappen', 'querruder', 'spoiler', 'hoehenruder', 'seitenruder', 'hoehenleitwerk'], ctx: [],
    view: { dir: [-0.3, 0.75, 0.6], t: [17.55, -0.5, 0], span: 29 }, act: ['ctl', 'flaps'],
    kurz: 'Steuerhorn und Pedale bewegen Stahlseile bis zu hydraulischen Stelleinheiten (PCU) an Querrudern, Höhenrudern und Seitenruder. Die Hydrauliksysteme A und B arbeiten parallel. Fallen beide aus, lassen sich Quer- und Höhenruder direkt über die Seile und Ausgleichsruder bewegen (Manual Reversion): schwer, aber fliegbar. Dazu kommen Flugspoiler, Trimmflosse, Krügerklappen, Vorflügel und dreifach spaltige Landeklappen.',
    ablauf: [
      'Rollen: Das Steuerhorn bewegt die Querruder; ab rund 10° Ausschlag fahren auf dem kurveninneren Flügel die Flugspoiler mit aus und helfen beim Rollen.',
      'Nicken: Die Steuersäule bewegt die Höhenruder. Ein Steuerdruckrechner (Elevator Feel) erzeugt mit dem Staudruck eine Gegenkraft, damit der Pilot die Fahrt im Steuer spürt.',
      'Trimmen: Die ganze Höhenflosse verstellt sich elektrisch über die Trimmschalter am Steuerhorn, über den Autopiloten oder von Hand über die grossen Trimmräder neben den Schubhebeln.',
      'Gieren: Die Pedale bewegen das Seitenruder über eine hydraulische Einheit; ein Gierdämpfer dämpft die Taumelschwingung. Als Reserve gibt es eine Standby-Einheit.',
      'Klappen: Ein Hydraulikmotor (System B) treibt über Drehwellen und Spindeln alle Klappen; ab Klappen 1 fahren Krügerklappen und Vorflügel ganz aus. Als Ersatz fährt ein Elektromotor die Klappen langsam aus.'
    ],
    cockpit: 'Steuerhörner und Pedale; Klappenhebel mit Rasten 0 bis 40 und Klappenanzeige; Speed-Brake-Hebel mit Stellung ARMED; Trimmräder mit Anzeige der Flossenstellung; Trimm-Unterbrecherschalter (STAB TRIM CUTOUT); Paneel FLIGHT CONTROLS mit Schaltern für A und B, Standby-Seitenruder, Gierdämpfer und Ersatzklappen.',
    pruef: [
      'Manual Reversion: Ohne Hydraulik bewegen Ausgleichsruder (Balance Tabs) das Ruder aerodynamisch, der Pilot steuert über die Seile. Die Seitenruder-Hilfe fehlt, darum das Standby-System.',
      'Trimmflosse durchgehend (Runaway): Steuer halten, Autopilot aus, Trimm-Unterbrecher aus, Trimmrad von Hand festhalten.',
      'Ruderwirksamkeit: Ausschlag proportional zum Staudruck; Steuerdrücke wachsen mit v².',
      'Querruderumkehr bei hoher Fahrt: Der Flügel verwindet sich; darum wirken bei hoher Fahrt die Spoiler stärker mit.',
      'Mach-Trim: Mit steigender Machzahl verstellt ein Stellglied die Höhenruder-Neutrallage nach oben, gegen den Mach Tuck.'
    ] },
  { id: 'kraftstoff', ata: '28', name: 'Kraftstoffanlage', col: 0xff9c33, comps: ['kraftstoff'], ctx: ['triebwerk', 'pylone', 'apu'], view: 'top', act: ['eng', 'apu'],
    kurz: 'Drei Tanks: je ein Haupttank im linken und rechten Flügel und ein Mitteltank im Mittelflügel, zusammen rund 19 500 Liter bei der Advanced. In jedem Tank fördern zwei elektrische Pumpen. Normal versorgt jeder Haupttank sein Triebwerk; ein Querspeiseventil verbindet beide Seiten. Mitteltankkraftstoff wird zuerst verbraucht.',
    ablauf: [
      'Betankt wird über einen Druckanschluss unter der rechten Flügelvorderkante; ein Bedienfeld regelt die Füllung jedes Tanks.',
      'Vor dem Start laufen die Pumpen im Mitteltank; sie drücken stärker als die Flügeltankpumpen und werden darum zuerst leergefahren.',
      'Ist der Mitteltank leer, übernehmen die Pumpen der Haupttanks: Tank 1 versorgt Triebwerk 1, Tank 2 Triebwerk 2.',
      'Wird eine Seite schwerer, öffnet die Crew das Querspeiseventil und schaltet die Pumpen der leichteren Seite aus.',
      'Vor dem Triebwerk wärmt ein Wärmetauscher den Kraftstoff, damit Eiskristalle den Filter nicht verstopfen (Fuel Heat).'
    ],
    cockpit: 'Kraftstoffpaneel mit Pumpenschaltern und Druckwarnleuchten (LOW PRESSURE), Querspeiseschalter mit Ventilanzeige, Mengenanzeigen je Tank, Kraftstofftemperatur, Fuel-Heat-Schalter und Filterverstopfungsanzeige.',
    pruef: [
      'Jet A-1: Gefrierpunkt höchstens −47 °C. Dichte rund 0,8 kg/l.',
      'Fallen beide Pumpen eines Tanks aus, saugt die triebwerksgetriebene Pumpe den Kraftstoff an (Suction Feed); in grosser Höhe kann gelöstes Gas ausperlen, darum gilt eine Höhenbeschränkung.',
      'Kraftstoff im Flügel entlastet die Flügelwurzel (Biegemoment): Flügeltanks werden zuletzt geleert.',
      'Die 737-200 hat kein Kraftstoff-Ablasssystem; vor einer frühen Landung muss sie kreisen oder überschwer landen.'
    ] },
  { id: 'hydraulik', ata: '29', name: 'Hydraulik', col: 0x3fbf5f, comps: ['hyd_g', 'hyd_b', 'hyd_y'], ctx: ['vorfluegel', 'klappen', 'querruder', 'spoiler', 'hoehenruder', 'seitenruder', 'hauptfahrwerk', 'bugfahrwerk', 'triebwerk', 'pylone'],
    view: 'top', act: ['eng', 'eng1', 'yelec', 'rat'],
    kurz: 'Zwei Hauptsysteme mit 3 000 psi: System A mit zwei triebwerksgetriebenen Pumpen und System B mit zwei elektrischen Pumpen. Beide bewegen gemeinsam Querruder, Höhenruder und Seitenruder. Ein kleines Standby-System mit eigener Elektropumpe ist die Reserve für Seitenruder, Vorderkanten und Schubumkehrer. Grün im Modell ist A, Blau ist B, Gelb ist Standby.',
    ablauf: [
      'System A: Sobald ein Triebwerk läuft, liefert seine Pumpe Druck. Im Modell: „Nur Triebwerk 1“ zeigt, dass eine Pumpe das System hält.',
      'System B: Die Elektropumpen laufen, sobald Strom da ist und die Crew sie einschaltet, also auch am Boden mit APU oder Bodenstrom.',
      'A betätigt Fahrwerk, Bugradlenkung, Bodenspoiler, Schubumkehr und die Ersatzbremsen; B die Landeklappen, Vorderkanten und Normalbremsen.',
      'Die Behälter im Hauptfahrwerksschacht sind mit Zapfluft vorgespannt, damit die Pumpen nicht Luft ansaugen.',
      'Standby: Bei Ausfall von A oder B schaltet die Crew die Standby-Pumpe ein. Sie treibt die Standby-Seitenrudereinheit und kann die Vorderkanten ausfahren.'
    ],
    cockpit: 'Hydraulikpaneel mit Pumpenschaltern und LOW-PRESSURE-Leuchten für A und B, Druckanzeigen, Mengenanzeigen der Behälter; Paneel FLIGHT CONTROLS mit den Schaltern A, B und STBY RUD; Bremsdruckanzeige.',
    pruef: [
      'Druck p = F / A: Kleine Kolben mit hohem Druck erzeugen grosse Kräfte. Flüssigkeit ist praktisch inkompressibel.',
      'Pumpen mit konstantem Druck und veränderlicher Fördermenge (Axialkolben mit Schrägscheibe) sind Standard.',
      'Speicher (Akkumulator) glättet Druckspitzen und hält Druck für die Parkbremse.',
      'Hydraulikflüssigkeit Skydrol (Phosphatester): feuerbeständig, aber hautreizend und lackschädigend.',
      'Ausfall A und B: Quer- und Höhenruder mechanisch (Manual Reversion), Seitenruder über Standby, Fahrwerk durch Schwerkraft, Klappen elektrisch.'
    ] },
  { id: 'eis', ata: '30', name: 'Eis- und Regenschutz', col: 0xff70d0, comps: ['eisschutz'], ctx: ['zapfluft', 'triebwerk', 'pylone'],
    view: { dir: [-0.72, 0.5, 0.48], t: [14.05, -0.6, 6.0], span: 17 }, act: ['ai', 'eng'],
    kurz: 'Heisse Zapfluft enteist die Vorflügel und die Triebwerkseinläufe mit Lippe, Einlaufleitschaufeln und Nabe. Die Krügerklappen und das Höhenleitwerk werden nicht beheizt. Elektrisch beheizt werden die Frontscheiben, Staurohre, statische Druckentnahmen, Anstellwinkelgeber und Temperaturfühler. Gegen Regen gibt es Scheibenwischer und Regenabweiser.',
    ablauf: [
      'Wing Anti-Ice öffnet je ein Ventil; Zapfluft strömt durch Rohre mit Löchern (Piccolo Tubes) in die Vorflügel und tritt unten aus.',
      'Engine Anti-Ice führt Luft aus dem Hochdruckverdichter in Einlauflippe, Leitschaufeln und Nabe des JT8D.',
      'Fenster- und Sondenheizung laufen elektrisch, sobald die Crew sie einschaltet; die Scheiben werden auch weicher und damit vogelschlagfester.',
      'Regen: Wischer und auf Knopfdruck ein Regenabweiser, der Wasser von der Scheibe perlen lässt.',
      'Im Modell: „Eisschutz ein“ wählen. Ohne laufendes Triebwerk gibt es keine Heissluft.'
    ],
    cockpit: 'Überkopfpaneel mit Schaltern WING ANTI-ICE und ENGINE ANTI-ICE samt Ventilanzeigen, WINDOW HEAT je Scheibe, PITOT/STATIC HEAT mit Ausfallleuchten; Wischerschalter.',
    pruef: [
      'Vereisungsbedingungen: TAT unter +10 °C mit sichtbarer Feuchte (Wolken, Nebel unter 1 600 m Sicht, Regen, Schnee); am Boden auch auf nasser Piste.',
      'Anti-Icing verhindert Eisbildung, De-Icing entfernt gebildetes Eis. Die 737 nutzt am Flügel Anti-Icing mit Heissluft.',
      'Klareis (grosse Tropfen, −0 bis −10 °C) ist am gefährlichsten; Raueis (kleine Tropfen, kälter) bildet sich vorn.',
      'Enteisung am Boden: Typ-I-Flüssigkeit entfernt, Typ II und IV schützen eine Zeit lang (Holdover Time).',
      'Eis an der Vorderkante senkt CL,max und den kritischen Anstellwinkel: Überziehwarnung kommt zu spät.'
    ] },
  { id: 'anzeigen', ata: '31', name: 'Instrumente, Warnungen, Flugschreiber', col: 0xffb224, comps: ['cockpit', 'rechner'], ctx: [], view: 'pilot', act: ['ph_park', 'ph_to', 'ph_cruise'],
    kurz: 'Alles ist analog: Vor jedem Piloten steht das «T» aus Fahrtmesser, künstlichem Horizont, Höhenmesser und darunter dem Kurskreisel. In der Mitte die Triebwerksinstrumente: EPR, N1, EGT, N2 und Kraftstofffluss. Warnungen kommen über die rote Feuerwarnung und die gelbe Master Caution mit einer Sammelanzeige. Ein Flugdatenschreiber und der Sprachrekorder sitzen im Heck.',
    ablauf: [
      'Der Fahrtmesser ist eine Druckdose zwischen Gesamt- und statischem Druck; ein rot-weisser Zeiger (Barber Pole) zeigt die Höchstfahrt.',
      'Künstlicher Horizont und Kurskreisel werden von Kreiseln gespeist; ein Ersatzhorizont sitzt in der Mitte.',
      'Die Master Caution leuchtet bei jeder Störung gelb; die Sammelanzeige daneben sagt, in welchem Paneel die Ursache liegt.',
      'Akustische Warnungen: Feuerglocke, Startkonfigurationshorn (Klappen, Trimmung oder Spoiler falsch beim Gasgeben), Fahrwerkshorn, Overspeed-Klappern, Kabinenhöhenhorn.',
      'Flugschreiber: früher eine Metallfolie, später Magnetband und Halbleiterspeicher; der Sprachrekorder hält die letzten 30 Minuten.'
    ],
    cockpit: 'Instrumentenbrett mit Rundinstrumenten, Master Caution und Fire Warning vor beiden Piloten, Klappenanzeige und Fahrwerkslampen in der Mitte; Prüftaster für die Warnleuchten.',
    pruef: [
      'Fahrtmesser misst Staudruck, also IAS; CAS korrigiert Einbau- und Instrumentenfehler; EAS berücksichtigt die Kompressibilität; TAS die Dichte.',
      'Statische Öffnung verstopft: Höhenmesser bleibt stehen, Fahrtmesser zeigt im Steigflug zu viel, im Sinken zu wenig. Staurohr verstopft mit offenem Ablauf: Fahrt fällt auf null; mit geschlossenem: Fahrtmesser wirkt wie ein Höhenmesser.',
      'Kreiselfehler: Präzession, scheinbare Drift durch Erddrehung (15° · sin Breite pro Stunde).',
      'EPR = Druck am Austritt / Druck am Eintritt: bei JT8D das Mass für den Schub.',
      'GPWS (Bodenannäherungswarnung) wurde ab 1975 in den USA Pflicht und in viele -200 nachgerüstet.'
    ] },
  { id: 'fahrwerk', ata: '32', name: 'Fahrwerk und Bremsen', col: 0xd9dee4, comps: ['hauptfahrwerk', 'bugfahrwerk'], ctx: ['hyd_g', 'hyd_b'],
    view: { dir: [-0.62, -0.12, 0.78], t: [11.01, -2.0, 0], span: 19 }, act: ['gear'],
    kurz: 'Das Hauptfahrwerk klappt nach innen in den Rumpf ein, ganz ohne Fahrwerksklappen: Die Räder liegen offen im Schacht, die Radkappen schliessen bündig mit dem Rumpf ab. Das Bugfahrwerk fährt nach vorn ein und hat Klappen. Antrieb ist die Hydraulik System A, notfalls fällt das Fahrwerk durch Schwerkraft heraus.',
    ablauf: [
      'Fahrwerkshebel UP: Hydraulik A entriegelt die Fahrwerke, Stellzylinder ziehen sie ein, Uplocks halten sie oben.',
      'Die Hauptfahrwerksbeine schwenken quer ein; das äussere Rad liegt mit der Radkappe in einer Gummidichtung des Rumpfs.',
      'Fahrwerkshebel DOWN: Uplocks öffnen, Fahrwerke fallen und werden ausgefahren; Seitenstreben verriegeln sie. Drei grüne Lampen bedeuten ausgefahren und verriegelt.',
      'Notausfahren: Griffe im Cockpitboden ziehen über Seile die Uplocks auf; die Fahrwerke fallen durch Schwerkraft und Fahrtwind.',
      'Bremsen: Mehrscheibenbremsen aus Stahl, gespeist von System B, Ersatz von A; ein Antiblockiersystem verhindert Blockieren. Viele -200 Advanced haben Autobremse.'
    ],
    cockpit: 'Fahrwerkshebel mit roten und grünen Lampen in der Mitte des Instrumentenbretts; Notausfahrgriffe im Boden; Parkbremshebel; Bugradlenkrad (Tiller) links neben dem Kapitän; Antiskid- und Autobremsschalter.',
    pruef: [
      'Aquaplaning: Dynamisches Aufschwimmen ab etwa 9 · √p (kt, p in psi) beim drehenden Rad, rund 7,7 · √p beim stehenden.',
      'Reifen sind mit Stickstoff gefüllt (kein Sauerstoff, keine Feuchte). Schmelzsicherungen in der Felge lassen nach heissen Bremsungen Druck ab.',
      'Nach einem Startabbruch mit hoher Energie Bremsen abkühlen lassen; Brems-Energie hängt von v² ab.',
      'Bugradlenkung über den Tiller bis rund ±78°, über die Pedale nur wenige Grad.',
      'Für unbefestigte Pisten gab es einen Kiesbahnsatz (Gravel Kit): Abweiser am Bugrad und Blasdüsen vor den Triebwerken gegen Steinschlag.'
    ] },
  { id: 'licht', ata: '33', name: 'Beleuchtung', col: 0xff5a5a, comps: ['licht'], ctx: [], view: 'home', act: ['light'],
    kurz: 'Positionslichter zeigen die Flugrichtung: rot links, grün rechts, weiss am Heck. Weisse Blitzlichter und rote Drehlichter (Beacon) auf Rücken und Bauch machen das Flugzeug sichtbar. Dazu Landescheinwerfer, Abrollscheinwerfer, Rollscheinwerfer am Bugfahrwerk und Flügelscheinwerfer, mit denen die Crew nachts nach Eis am Flügel schaut.',
    ablauf: [
      'Vor dem Anlassen geht das Beacon an: Achtung, Triebwerke laufen gleich.',
      'Beim Rollen kommen Roll- und Abrollscheinwerfer dazu; beim Aufrollen auf die Piste Blitzlichter und Landescheinwerfer.',
      'Unter 10 000 ft bleiben die Landescheinwerfer an, damit andere das Flugzeug sehen und Vögel ausweichen.',
      'Im Modell: „Licht ein“ schaltet die Aussenbeleuchtung, Blitzlichter und Beacon blinken.'
    ],
    cockpit: 'Lichtschalter im Überkopfpaneel und am Blendschutz; Innenbeleuchtung mit Dimmern für Instrumente und Paneele.',
    pruef: [
      'Positionslichter: links rot, rechts grün, je 110° Sektor; Hecklicht weiss 140°.',
      'Antikollisionslichter (Beacon und Strobes) sind ab Anlassen Pflicht.',
      'Sieht man ein rotes Positionslicht links und ein grünes rechts, kommt das andere Flugzeug entgegen.'
    ] },
  { id: 'navigation', ata: '34', name: 'Luftdaten und Navigation', col: 0x58d68d, comps: ['sensoren', 'rechner'], ctx: [],
    view: { dir: [-0.5, 0.12, 0.86], t: [2.28, -0.3, 0], span: 8 }, act: ['radar'],
    kurz: 'Staurohre und statische Druckentnahmen vorn am Rumpf liefern Gesamt- und Umgebungsdruck; daraus messen Fahrtmesser, Höhenmesser und Variometer. Für die Navigation hat die 737-200 VOR, ILS, DME, ADF und Wetterradar. Für Langstrecken gab es ein Trägheitsnavigationssystem oder Doppler als Option. Kurskreisel werden von Magnetsonden in den Flügelspitzen nachgeführt.',
    ablauf: [
      'Die Staurohre sitzen links und rechts vor den Cockpitfenstern, die statischen Öffnungen an beiden Rumpfseiten, damit Seitenschiebeflug ausgeglichen wird.',
      'Zwei Anstellwinkelgeber an der Rumpfnase steuern die Überziehwarnung (Stick Shaker).',
      'VOR und ILS empfangen im UKW-Bereich; die Kursablage erscheint im Kurskreisel (HSI), der Gleitweg im künstlichen Horizont.',
      'Die Wetterradarantenne im Radom schwenkt hin und her; das Bild erscheint auf einem Radarschirm im Mittelpult.',
      'Ein Funkhöhenmesser misst die Höhe über Grund für den Anflug.'
    ],
    cockpit: 'Navigationsempfänger (NAV 1, NAV 2, ADF, DME) im Mittelpult, Kurswahl an den Kurskreiseln, Radarbediengerät und Radarschirm, Transponder.',
    pruef: [
      'VOR: 108–118 MHz, Radial aus dem Phasenvergleich. ILS: Landekurs 108–112 MHz, Gleitweg im UHF-Bereich, meist 3°.',
      'DME misst Schrägentfernung über Laufzeit; ADF peilt NDB im Langwellen- und Mittelwellenbereich.',
      'Trägheitsnavigation: Beschleunigungsmesser und Kreisel, keine Aussenhilfe, Drift wächst mit der Zeit.',
      'Höhenmessereinstellung: QNH unter der Übergangshöhe, 1013,25 hPa (STD) darüber.',
      'Wetterradar sieht Niederschlag, keine Turbulenz in klarer Luft; Antenne nach unten neigen, um Echos vom Boden zu unterscheiden.'
    ] },
  { id: 'sauerstoff', ata: '35', name: 'Sauerstoff', col: 0x9be86f, comps: ['sauerstoff'], ctx: ['kabine'], cut: 'oben', view: { dir: [-0.15, 0.95, 0.27], t: [10.42, 0, 0], span: 17 }, flow: ['oxy'], act: [],
    kurz: 'Die Piloten haben schnell aufsetzbare Masken an einer Hochdruckflasche. Für die Passagiere sitzen chemische Sauerstoffgeneratoren über jeder Sitzreihe; ein Zug an der Maske startet sie für rund 12 Minuten. Frühe -200 hatten auch für die Kabine Sauerstoffflaschen mit Leitungsnetz.',
    ablauf: [
      'Steigt die Kabinenhöhe über rund 14 000 ft, öffnen die Klappen der Serviceeinheiten, die Masken fallen herab.',
      'Ziehen an der Maske löst einen Zündstift: Natriumchlorat zerfällt und gibt Sauerstoff frei. Der Generator wird dabei sehr heiss.',
      'Die Crew setzt ihre Masken mit einer Hand in wenigen Sekunden auf und spricht über ein Mikrofon in der Maske.',
      'Gleich danach beginnt der Notabstieg auf 10 000 ft oder die Mindesthöhe, denn der Kabinensauerstoff reicht nur kurz.'
    ],
    cockpit: 'Crew-Masken in Behältern neben den Sitzen mit Druckanzeige der Flasche; Schalter zum manuellen Auslösen der Passagiermasken.',
    pruef: [
      'Druckverlust: Erst Maske auf, dann anderen helfen.',
      'Crew-Masken mit Verdünnungsautomat (Diluter Demand): mischen Kabinenluft und Sauerstoff je nach Höhe; Stellung 100 % bei Rauch.',
      'Chemische Generatoren lassen sich nicht abschalten und erzeugen Hitze; als Fracht sind sie Gefahrgut.',
      'Hypoxie: Euphorie, Sehstörungen, Fehlurteile; die Betroffenen bemerken sie oft selbst nicht.'
    ] },
  { id: 'pneumatik', ata: '36', name: 'Pneumatik (Zapfluft)', col: 0xff6a3d, comps: ['zapfluft'], ctx: ['triebwerk', 'pylone', 'apu', 'klima'],
    view: { dir: [-0.45, 0.62, 0.64], t: [13.05, -0.8, 1.8], span: 21 }, act: ['apu', 'eng'],
    kurz: 'Das JT8D gibt Druckluft aus seinem Hochdruckverdichter ab: normal aus der 8. Stufe, bei wenig Schub zusätzlich aus der 13. Stufe, damit der Druck reicht. Leitungen führen die Luft in den Rumpf, ein Trennventil koppelt beide Seiten, die APU kann einspeisen. Verbraucher sind Klimaanlage, Flügel- und Triebwerksenteisung, Triebwerksanlass und die Vorspannung der Hydraulik- und Wasserbehälter.',
    ablauf: [
      'Bei hohem Schub reicht die Luft aus der 8. Stufe; im Leerlauf öffnet das Ventil der 13. Stufe.',
      'Ein Druckregel- und Absperrventil begrenzt den Druck in der Leitung; Überhitzungsfühler entlang der Leitungen melden Lecks.',
      'Am Boden liefert die APU Zapfluft für Klimaanlage und Anlasser; das Trennventil verbindet dann beide Seiten.',
      'Der Anlasser ist eine kleine Luftturbine am Getriebe des Triebwerks: Zapfluft dreht N2 hoch, bis Zündung und Kraftstoff zugeschaltet werden.'
    ],
    cockpit: 'Zapfluftpaneel mit Schaltern für Triebwerks- und APU-Zapfluft, Trennventil, Doppelzeiger-Kanaldruckanzeige links und rechts, Warnleuchten für Leitungsüberhitzung (DUCT OVERHEAT).',
    pruef: [
      'Zapfluft kostet Schub und erhöht den Verbrauch und die EGT; für Startleistung daher Packs manchmal aus (Packs off takeoff).',
      'Zwei Entnahmestufen: niedrige Stufe für Wirtschaftlichkeit, hohe Stufe für genug Druck im Leerlauf.',
      'Leck in einer Zapfluftleitung kann Kabel und Strukturen beschädigen: Überhitzungswarnung und Absperren.',
      'Rauch in der Kabine aus der Klimaanlage deutet oft auf Öl in der Zapfluft (Fume Event).'
    ] },
  { id: 'wasser', ata: '38', name: 'Wasser und Abwasser', col: 0x6fb6ff, comps: ['wasser'], ctx: ['kabine'], view: { dir: [-0.45, 0.4, 0.8], t: [21.22, -0.6, 0], span: 16 }, flow: ['water'], act: [],
    kurz: 'Ein Trinkwassertank unter dem Kabinenboden versorgt Bordküchen und Waschbecken; Druckluft drückt das Wasser durch die Leitungen. Die Toiletten der 737-200 sind Umlauf-Spültoiletten: Jede hat einen eigenen Tank mit Chemie, der Spülwasser filtert und wiederverwendet.',
    ablauf: [
      'Gefüllt wird der Wassertank am Boden über einen Anschluss an der Rumpfunterseite.',
      'Zapfluft (oder am Boden ein Kompressor) setzt den Tank unter Druck.',
      'Abwasser aus Waschbecken läuft über beheizte Abflussmasten ins Freie, wo es sofort verdunstet.',
      'Die Toilettentanks werden am Boden über einen Servicepanel abgepumpt und neu mit Chemie befüllt.'
    ],
    cockpit: 'Keine Bedienung im Cockpit; Füllstandsanzeige am Paneel der Flugbegleiter.',
    pruef: [
      'Leitungen und Abflussmasten sind beheizt, damit nichts gefriert.',
      'Spätere Muster nutzen Vakuumtoiletten mit einem zentralen Tank; die Umlauf-Toilette braucht weniger Leitungen, aber mehr Wartung.'
    ] },
  { id: 'apu', ata: '49', name: 'Hilfstriebwerk (APU)', col: 0xc9b58a, comps: ['apu'], ctx: ['zapfluft', 'elektrik'], view: { dir: [0.72, 0.28, 0.64], t: [28.13, 0.4, 0], span: 7.5 }, act: ['apu'],
    kurz: 'Im Heckkonus sitzt hinter einem Brandschott eine kleine Gasturbine vom Typ AiResearch GTCP85. Sie liefert am Boden Strom und Zapfluft für Klimaanlage und Triebwerksanlass. Im Flug darf sie bei der -200 meist nur Strom liefern.',
    ablauf: [
      'Batterie an, APU-Schalter auf START: Die Einlassklappe öffnet, ein Elektroanlasser dreht die APU hoch.',
      'Bei rund 10 % Drehzahl kommen Zündung und Kraftstoff, die APU beschleunigt selbst auf 100 % und hält die Drehzahl konstant.',
      'Bei Betriebsdrehzahl leuchtet die Bereitschaftsanzeige; der Generator kann zugeschaltet und die Zapfluft geöffnet werden.',
      'Beim Abstellen läuft sie ohne Last noch eine Weile zum Abkühlen, dann schliesst die Einlassklappe.'
    ],
    cockpit: 'APU-Schalter (OFF, ON, START), EGT-Anzeige, Warnleuchten für Öldruck, Überhitzung und Überdrehzahl; APU-Feuergriff im Brandschutzpaneel.',
    pruef: [
      'APU-Drehzahl konstant, Leistung wird über die Kraftstoffmenge geregelt; Grenzwert ist die EGT.',
      'Zapfluftentnahme belastet die APU mehr als der Generator: Bei hoher EGT wird zuerst die Zapfluft reduziert.',
      'Bei Feuer am Boden schaltet die APU selbst ab und kann ihre Flasche selbsttätig entladen.'
    ] },
  { id: 'tueren', ata: '52', name: 'Türen und Notausgänge', col: 0xf2c14e, comps: ['tueren', 'fracht'], ctx: ['kabine'], view: 'side', act: ['door'],
    kurz: 'Vier Kabinentüren als Stopfentüren (Plug Doors): Der Kabinendruck presst sie in den Rahmen. Je Seite ein Notausstieg über dem Flügel. Zwei Frachttüren rechts unten öffnen nach innen und oben; sie werden von Hand bedient.',
    ablauf: [
      'Eine Stopfentür ist grösser als ihre Öffnung. Zum Öffnen zieht man sie erst nach innen, klappt Ober- und Unterkante ein und schwenkt sie dann nach aussen.',
      'Die Notrutsche liegt in einem Fach an der Tür; vor dem Abflug wird ihre Stange in Bodenbeschläge eingehängt (Slide armed).',
      'Der Notausstieg über dem Flügel ist ein Stopfen, den man nach innen zieht und hinauswirft.',
      'Frachttüren: Hebel lösen, Tür von Hand nach innen und oben schieben. Die Fracht wird lose geladen, Container passen nicht hinein.',
      'Im Modell: „Türen öffnen“.'
    ],
    cockpit: 'Warnleuchten für offene Türen und Frachttüren auf dem Überkopfpaneel.',
    pruef: [
      'Stopfentüren können unter Druck nicht geöffnet werden: Schon 1 psi drückt mit über einer Tonne auf die Tür.',
      'Ausgangstypen: Typ I (Bodentür, mindestens 61 × 122 cm), Typ III (Notausstieg über dem Flügel, 51 × 91 cm).',
      'Beim Entwaffnen (Disarm) der Rutsche vor dem Öffnen am Gate unbedingt gegenprüfen (Cross-Check).'
    ] },
  { id: 'triebwerke', ata: '70–80', name: 'Triebwerke P&W JT8D', col: 0x9fb4c8, comps: ['triebwerk', 'gondel', 'anbau', 'pylone'], ctx: [], view: 'eng', act: ['eng', 'rev'],
    kurz: 'Zwei Pratt & Whitney JT8D, Zweiwellen-Mantelstromtriebwerke mit kleinem Nebenstromverhältnis (rund 1:1). Sie hängen unter den Flügeln dicht an der Flügelunterseite, ohne langen Pylon. Je nach Version liefern sie 64 bis 71 kN (14 500 bis 16 000 lbf). Gesteuert wird hydromechanisch, Schubmass ist das Druckverhältnis EPR.',
    ablauf: [
      'Einlauf: Die Luft trifft auf einen zweistufigen Fan. Ein Teil strömt im langen Mantelkanal um den Kern herum.',
      'Der Rest geht in den Niederdruckverdichter (mit dem Fan sechs Stufen) und den siebenstufigen Hochdruckverdichter.',
      'Neun Brennkammern im Ring (Rohr-Ring-Brennkammer) verbrennen den Kraftstoff.',
      'Eine Hochdruckturbinenstufe treibt den Hochdruckverdichter (N2), drei Niederdruckstufen treiben Fan und Niederdruckverdichter (N1).',
      'Kern- und Mantelstrom mischen sich in einem Mischer und verlassen die Düse gemeinsam. Schubumkehr: Zwei Klappen (Buckets) schliessen sich hinter der Düse und lenken den Strahl nach vorn.'
    ],
    cockpit: 'Schubhebel mit Umkehrhebeln, Startschalter am Überkopfpaneel (GRD, OFF, FLT), Kraftstoffhebel unter den Schubhebeln; Instrumente EPR, N1, EGT, N2, Kraftstofffluss, Öldruck, Öltemperatur, Ölmenge, Vibration.',
    pruef: [
      'Nebenstromverhältnis = Luft durch den Mantel / Luft durch den Kern. Klein beim JT8D (≈ 1), gross bei modernen Fans (5 bis 12): weniger Lärm, weniger Verbrauch.',
      'EPR = Gesamtdruck am Düsenaustritt / Gesamtdruck am Einlauf; N1 ist bei modernen Triebwerken das Schubmass.',
      'Verdichterpumpen (Compressor Stall): Strömung reisst an den Schaufeln ab, Knall, EGT steigt. Abblasventile helfen beim Anlassen und in Teillast.',
      'Startprobleme: Heissstart (EGT zu hoch), hängender Start (Drehzahl bleibt stehen), Nassstart (keine Zündung).',
      'Schub nimmt mit Höhe und Temperatur ab; bei hoher Temperatur ist die EGT die Grenze (Flat Rating).'
    ] },
  { id: 'struktur', ata: '51–57', name: 'Rumpf, Flügel und Leitwerk', col: 0x8fa3b5, comps: ['struktur', 'fluegelstruktur'], ctx: ['hauptfahrwerk', 'bugfahrwerk', 'triebwerk', 'pylone'], view: 'home', act: [],
    kurz: 'Halbschalenbauweise aus Aluminium: Spanten geben die Form, Stringer versteifen die Haut, die Haut trägt mit. Der Rumpf hat oben den Querschnitt der 707 und 727. Der Flügel mit 25° Pfeilung hat zwei Holme und einen Mittelkasten, der auch Tank ist. Das Höhenleitwerk ist als ganze Flosse verstellbar.',
    ablauf: [
      'Der Rumpf ist ein Druckbehälter: Bei jedem Flug wird er aufgeblasen und wieder entspannt (Druckzyklus).',
      'Die Flügel sind am Mittelkasten befestigt; Fahrwerk und Triebwerke hängen an verstärkten Rippen und Holmen.',
      'Die Triebwerke sitzen kurz und dicht unter dem Flügel: Das hält das Flugzeug niedrig, damit es ohne Bodengeräte beladen werden kann.',
      'Das Seitenleitwerk hat eine lange Rückenflosse (Dorsal Fin), die bei grossem Schiebewinkel die Richtungsstabilität verbessert.'
    ],
    cockpit: 'Keine Bedienung; Überwachung durch Inspektionen nach Wartungsprogramm.',
    pruef: [
      'Safe-Life: Bauteil wird nach fester Lebensdauer getauscht. Fail-Safe: andere Bauteile übernehmen. Damage Tolerance: Risse wachsen langsam und werden bei Inspektionen gefunden.',
      'Lastvielfache für Verkehrsflugzeuge (CS-25): +2,5 g bis −1 g, mit Klappen +2 g bis 0 g.',
      'Ermüdung durch Druckzyklen ist bei Kurzstrecken besonders hoch: gezählt werden Flugzyklen, nicht nur Stunden. Der Unfall von Aloha 243 (1988, eine 737-200) zeigte die Folgen von Korrosion und Mehrfachrissen.'
    ] }
];
