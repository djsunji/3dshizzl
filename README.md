# 3dshizzl

Interaktive 3D-Modelle, die direkt im Browser laufen. Sie sind Schulungsunterlagen für Flugschülerinnen und Flugschüler der ATPL-Theorie und sollen später in die App ATPLReady.

**Startseite:** [djsunji.github.io/3dshizzl](https://djsunji.github.io/3dshizzl/) zeigt alle Modelle als Kacheln mit Vorschaubild, Fächern der EASA-Prüfung und Anzahl Lektionen. Auswahl nach Fach (Knöpfe oben, auch als Adresse, z. B. `#050`), Suche nach Stichwort (Taste /), angefangene Lektionen unter «Continue where you left off» mit Fortschritt aus dem Browser. Quelle `index.html` im Hauptordner (Liste `M` im Skript), Vorschaubilder `start/<ordner>.webp` (720 × 450, aus dem 3D-Bild der Seite ohne Menü). Neue Seite: Eintrag in `M` ergänzen und ein Bild ablegen.

## Gemeinsamer Aufbau

Alle Seiten haben dasselbe Menü («A · Panel rechts», gewählt von Dejan am 11.12.2026) und sind auf Englisch:

- Kopfzeile wie die App ATPLReady: Marke, Titel des Modells (ohne «3D»), Fach der EASA-Prüfung, Knöpfe «Hide menu» (Taste M) und «Full screen» (Taste F)
- Links das 3D-Bild mit den Kameraansichten unten links, rechts das Panel mit den Reitern Lessons · Parts · View · Info (bei den Triebwerken und bei der Cessna 172 zusätzlich Run; beim Luftraum Airspace und Fly, beim Flugprofil Flight und Fuel, bei GNSS Sky und Systems, bei der Funkausbreitung HF, VHF und Data link, beim Radar Ground und Weather, bei TCAS und Geländewarnung TCAS und Terrain statt Parts, bei den Fluginstrumenten Pitot-static, Gyros und Compass, bei der Druckkabine Pressure, Decompression, Oxygen und Hypoxia)
- Am Handy: 3D-Bild oben, Inhalt darunter, Reiter unten fest
- Farben und Schrift (Inter) wie die App, hell oder dunkel nach Einstellung des Geräts
- Lektionen «Schritt für Schritt» (gewählt von Dejan am 14.12.2026): Liste mit Fortschritt, Häkchen und «Continue»; jede Lektion in Schritten Watch · Try it · Exam tip · Question, «‹ Back» und «Next» fest unten (am Handy während der Lektion anstelle der Reiter), Marken auf der Zeitleiste für die Zeitsprünge der Lektion, die gewählte Einstellung in «Try it» mit Haken. Baustein `Rahmen.lessons()` in `gemeinsam/rahmen.js` (Beschreibung dort). Die Wetter-Apps behalten ihre Schritte und das Quiz, im selben Aussehen. Der Fortschritt bleibt im Browser (localStorage `ar-lessons:<modell>`).
- Weniger Beschriftung im Bild (Vorschlag B, gewählt von Dejan am 15.12.2026): oben rechts im Bild «Labels: Few · All · Off» (Taste L, gespeichert in localStorage `ar-labels`) und «Values». Bei «Few» zeigt ein Lektionsschritt nur die Schilder, deren Name im Text des Schritts vorkommt (höchstens drei), die anderen werden Punkte, die man antippen kann; ausserhalb der Lektionen zeigen die Schilder nur ihren Namen. Wertekarte (`#hud`) und Legende (`#legend`) erscheinen im Schritt «Try it», ausserhalb der Lektionen oder mit «Values». Eine Lektion kann die Schilder selbst nennen (`labels: ['Air parcel', …]`), ein Schild mit `data-ar-keep` bleibt immer ganz.

Der Rahmen liegt in `gemeinsam/` (`rahmen.css`, `rahmen.js`, Vorlage der Kopfzeile in `kopf.html`) und wird beim Bauen in jede Seite eingesetzt.

Seitentitel nach dem Lernstoff (11.12.2026): «How a Turbofan Engine Works», «Position, Distance & Direction on the Earth», «Runway Lighting, Markings & Radio Aids», «Principles of Flight & Aircraft Systems», «Pressure Systems, Fronts & Weather Hazards». Die Cessna 172 (12.12.2026) heisst «Piston Engine & Light Aircraft Systems». Der Luftraum Zürich (12.12.2026) heisst «Airspace Structure & Classes», das Flugprofil (12.12.2026) «Flight Profile: Climb, Cruise & Descent», die Satellitennavigation (13.12.2026) «Satellite Navigation: GNSS, DOP & RAIM», das Radar (13.12.2026) «Primary, Secondary & Weather Radar», die Funkausbreitung (15.12.2026) «Radio Propagation: HF, VHF & SATCOM», TCAS und Geländewarnung (13.12.2026) «Collision Avoidance: TCAS & Terrain Warning» (am Handy kurz «TCAS & Terrain Warning», damit die beiden Fächer daneben Platz haben), die Fluginstrumente (13.12.2026) «Flight Instruments: Pitot-Static, Gyros & Compass» (am Handy «Pitot-Static, Gyros & Compass»), die Druckkabine (13.12.2026) «Pressurisation, Oxygen & Hypoxia», der Hochgeschwindigkeitsflug (13.12.2026) «High-Speed Flight: Mach, Shock Waves & Swept Wings» (am Handy «Mach, Shock Waves & Swept Wings»). Die Wetter-Apps (15.12.2026) heissen «Foehn over the Alps», «Bise», «Mistral & Tramontane», «Bora», «Scirocco», «Hurricanes, Typhoons & Cyclones» (auf breiten Bildschirmen mit «Tropical Revolving Storms:» davor), «Monsoon, ITCZ & Trade Winds», «Supercells & Tornadoes» (breit mit «Severe Thunderstorms:» davor) und «Polar Lows & Arctic Outbreaks»; die Grundlagen behalten «Pressure Systems, Fronts & Weather Hazards». Am Handy dürfen Titel zwei Zeilen haben.

## CFM LEAP-1A, Triebwerk im Schnitt

`leap-1a/` ist ein interaktives Schnittmodell des Mantelstromtriebwerks CFM LEAP-1A, das den Airbus A320neo antreibt.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/leap-1a](https://djsunji.github.io/3dshizzl/leap-1a/)

- 11 Lektionen für das Fach 021 Powerplant: Funktionsweise, Fan und Booster, Hochdruckverdichter, Brennkammer, Turbinen und EGT, zwei Wellen, Anlassen, Schubumkehr, Stationen, jede mit Erklärung und «Exam tip»
- «Journey of an air parcel»: Ein Luftteilchen fliegt durch den Kern oder durch den Nebenstrom. Seine Farbe zeigt die Temperatur, seine Grösse das Volumen (es schrumpft im Verdichter und dehnt sich nach der Brennkammer aus). Eine Anzeige im Bild und ein Verlauf im Panel zeigen Druck, Temperatur, Geschwindigkeit und Volumen, zu jedem Abschnitt gibt es eine ausführliche Erklärung; Abspielen, Pause, Abschnitt vor und zurück, Kamera folgt dem Teilchen
- 32 Baugruppen mit Erklärung, Kenndaten und Bestandteilen, einzeln ein- und ausblenden oder durchsichtig schalten
- Längsschnitt (90°, 180°, 270°), Querschnitt und Explosionsansicht
- Triebwerkslauf vom Anlassen bis zum Startschub, mit Schubumkehr (Reiter Run)
- Beschriftungen, Messstationen mit Druck und Temperatur, Luftstrom

Ziehen dreht, Mausrad oder zwei Finger zoomen, Rechtsklick verschiebt. Ein Klick auf ein Bauteil zeigt Aufgabe und Kenndaten im Reiter Parts, ein Doppelklick fährt heran.

### Öffnen

Am einfachsten über GitHub Pages (Link oben). Lokal genügt es, `leap-1a/index.html` im Browser zu öffnen (zusammen mit `leap-1a/leap1a.js`). Die Seite lädt three.js (r128) und die Schriften aus dem Netz, braucht also eine Internetverbindung, aber keinen eigenen Server.

### Bauen

Die Quellen liegen in `leap-1a/src/`: `src/js/` enthält den Code in Teilen (Grundlagen, Fan, Kerntriebwerk, Wellen, Gondel, Systeme, Bedienung, Lektionen mit der Reise des Luftteilchens, Start), `src/shell.html` die Seite mit Layout und Stil.

```sh
sh leap-1a/src/build.sh
```

fügt alles zu `leap-1a/index.html` und `leap-1a/leap1a.js` zusammen.

### Hinweis

Lehrmodell mit den Hauptabmessungen des Originals, kein offizielles Material von CFM International. Grundlage sind öffentlich zugängliche Angaben: EASA-Kennblatt E.110, Schulungsunterlagen zum A320neo und Angaben von CFM. Innere Konturen, Schaufelzahlen und Leitungsverläufe sind angenähert und keine Herstellerdaten. Die Werte der Lektionen sind gerundete Lehrwerte für Startschub am Boden (Standardtag, Meereshöhe), aus Druckverhältnissen plausibel gerechnet.

## Pratt & Whitney PW1900G, Getriebefan

`pw1900g/` ist ein interaktives Schnittmodell des Getriebefans PW1900G, der die Embraer E195-E2 antreibt. Seitentitel «The Geared Turbofan» (14.12.2026). Aufbau, Bedienung und Lektionen wie beim LEAP-1A.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/pw1900g](https://djsunji.github.io/3dshizzl/pw1900g/)

- 12 Lektionen, darunter das Planetengetriebe (Star-Getriebe 1 : 3,0625) und die Reise des Luftteilchens
- 35 Baugruppen, zehn Schnellansichten (eigene Ansicht «Gearbox»), Längsschnitt, Querschnitt, Explosionsansicht
- Triebwerkslauf mit N1, ITT, N2 und Kraftstofffluss, Drehzahlen von Fan, N1 und N2

Bauen: `sh pw1900g/src/build.sh` fügt `src/shell.html`, den Rahmen und `src/js/*.js` zu `pw1900g/index.html` und `pw1900g/pw1900g.js` zusammen.

Hinweis: Lehrmodell, kein offizielles Material von Pratt & Whitney. Grundlage sind das EASA-Kennblatt IM.E.090, Angaben von Pratt & Whitney und MTU sowie Schulungsunterlagen zur PW1000G-Familie. Was davon angenommen ist (zum Beispiel Zähnezahlen, Zahl der Einspritzdüsen, Lage von Ölbehälter und Regler), steht auf der Seite.

## GE Aerospace GE9X, grösstes Serien-Mantelstromtriebwerk

`ge9x/` ist ein interaktives Schnittmodell des GE9X der Boeing 777X. Seitentitel «The Largest Turbofan» (14.12.2026). Aufbau, Bedienung und Lektionen wie beim LEAP-1A.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/ge9x](https://djsunji.github.io/3dshizzl/ge9x/)

- 12 Lektionen, darunter «How big is it?» mit einer Massstabsfigur von 1,80 m vor dem Einlauf (Schalter «Scale figure» im Reiter View, Taste G)
- 32 Baugruppen, Längsschnitt, Querschnitt, Explosionsansicht, Reise des Luftteilchens
- Triebwerkslauf vom Anlassen bis Startschub, mit Schubumkehr

Bauen: `sh ge9x/src/build.sh` fügt `src/shell.html`, den Rahmen und `src/js/*.js` zu `ge9x/index.html` und `ge9x/ge9x.js` zusammen.

Hinweis: Lehrmodell, kein offizielles Material von GE Aerospace. Grundlage sind das FAA-Kennblatt E00095EN, Angaben von GE Aerospace, Avio Aero und Safran sowie die Flughafenplanungs-Unterlagen der 777X (Bodenfreiheit der Gondel). Lage der Anbaugeräte, Lager und Leitungen ist angenähert.

## Pratt & Whitney JT8D, Mantelstromtriebwerk mit kleinem Nebenstromverhältnis

`jt8d/` ist ein interaktives Schnittmodell des JT8D, das die Boeing 737-200 antreibt. Seitentitel «The Low-Bypass Turbofan» (14.12.2026). Aufbau, Bedienung und Lektionen wie beim LEAP-1A.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/jt8d](https://djsunji.github.io/3dshizzl/jt8d/)

- 12 Lektionen, darunter Schubeinstellung mit EPR, die neun Rohrbrennkammern und die Klappen-Schubumkehr
- 35 Baugruppen, Längsschnitt, Querschnitt, Explosionsansicht, Reise des Luftteilchens durch Kern und Nebenstrom bis in die Mischstrecke
- Triebwerkslauf mit EPR (Zielmarke für Startschub), N1, EGT, N2 und Kraftstofffluss

Bauen: `sh jt8d/src/build.sh` fügt `src/shell.html`, den Rahmen und `src/js/*.js` zu `jt8d/index.html` und `jt8d/jt8d.js` zusammen.

Hinweis: Lehrmodell, kein offizielles Material von Pratt & Whitney. Grundlage sind das FAA-Kennblatt E2EA, Unfallberichte von NTSB, AAIB und TSB sowie NASA-Versuchsberichte. Die Werte im Lauf sind Richtwerte für das JT8D-9A.

## Pratt & Whitney Canada PW150A, Turboprop

`pw150a/` ist ein interaktives Schnittmodell des Turboprops PW150A mit dem Sechsblattpropeller Dowty R408, der die Dash 8-400 antreibt. Seitentitel «The Turboprop» (14.12.2026). Aufbau, Bedienung und Lektionen wie beim LEAP-1A.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/pw150a](https://djsunji.github.io/3dshizzl/pw150a/)

- 12 Lektionen: Propeller und Blattwinkel, Untersetzungsgetriebe und Drehmoment, Gasgenerator, Umkehrbrennkammer, Turbinen und ITT, freie Turbine und drei Wellen, Leistungshebel und Propellerdrehzahl, Anlassen, Lufteinlauf, Segelstellung, Zusammenfassung
- 35 Baugruppen, neun Schnellansichten, Längsschnitt, Querschnitt, Explosionsansicht
- Triebwerkslauf mit TRQ, NP, ITT, NH, NL und Kraftstofffluss; Leistungshebel von Rückschub über Disc und Flugleerlauf bis zur Raste, Propellerdrehzahl 1 020, 900 oder 850, Segelstellung

Bauen: `sh pw150a/src/build.sh` fügt `src/shell.html`, den Rahmen und `src/js/*.js` zu `pw150a/index.html` und `pw150a/pw150a.js` zusammen.

Hinweis: Lehrmodell, kein offizielles Material von Pratt & Whitney Canada. Grundlage sind die EASA-Kennblätter IM.E.049 (Triebwerk) und P.002 (Propeller), Schulungsunterlagen zur Dash 8-400, Unfallberichte und Angaben der Hersteller. Innere Konturen, Zähnezahlen und die Lage der Anbaugeräte sind angenähert.

## Cessna 172, Kolbenmotor und Flugzeugsysteme

`cessna-172/` (Seitentitel «Piston Engine & Light Aircraft Systems», auf Englisch) ist ein interaktives 3D-Modell der Cessna 172 Skyhawk für die Fächer 021 und 022: das ganze Flugzeug mit allen Systemen zum Ein- und Ausblenden und Bedienen, und als Hauptsache ein Lycoming-Vierzylinder-Boxer, der läuft, sich in Zeitlupe oder von Hand drehen und aufschneiden lässt.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/cessna-172](https://djsunji.github.io/3dshizzl/cessna-172/)

- 21 Lektionen (Lessons) in drei Gruppen. Flugzeug: Überblick. Kolbenmotor: Aufbau, vier Takte, Kurbeltrieb und Verdichtungsverhältnis, Zündfolge, Ventiltrieb und Steuerzeiten, Zündung, Vergaser, Vergaservereisung, Einspritzung, Gemisch, Schmierung, Kühlung, Ansaug- und Abgasanlage, Propeller, Anlassen mit Magnetcheck und Abstellen. Systeme: Kraftstoff, Elektrik, Steuerung mit Klappen und Trimmung, Fahrwerk und Bremsen, Pitot-Statik mit Unterdruck und Überziehwarnung. Jede Lektion stellt das Modell ein, hat einen «Exam tip» und meist Knöpfe, die das Modell bedienen
- Beim Öffnen steht nur die Cessna da: Motor und Strom aus, keine Strömungspunkte, keine Beschriftungen. Erst die Lektionen und der Reiter Run lassen den Motor laufen und zeigen, was fliesst
- Die Cessna steht auf einem kleinen Flugplatz: Abstellplatz 2 mit gelber Einfahrtslinie, Haltebalken für das Bugrad, Nummer und Verankerungsringen, Bremsklötze an den Haupträdern, Rollgasse mit Rollhalt vor der Piste, Hangar, Clubhaus mit Turm, Tankstelle und Windsack, dahinter Wald, Hügel und die Alpen. Bei dunkler Seite Abenddämmerung. Ist die Aussenhaut durchsichtig, wird die Umgebung dunkler, damit Leitungen und Strömungen gut zu sehen sind
- Motor innen mit richtiger Kinematik: Kurbelwelle mit vier Hubzapfen, Pleuel, Kolben mit Ringen, Nockenwelle mit sechs Nocken (je zwei gegenüberliegende Zylinder teilen sich einen Einlassnocken), Stössel, Stossstangen, Kipphebel, Ventile mit Federn, Steuerräder 2 : 1, zwei Magnete mit Dauermagnet, Spule und Verteiler, acht Kerzen. Zündfolge 1-3-2-4, Funke 25° vor OT, Steuerzeiten als typische Lehrwerte
- Schnitt (View): «Cylinders» nimmt die obere Hälfte von Zylindern und Köpfen weg, «Whole engine» auch die des Gehäuses, mit gefüllten Schnittflächen. Das Gas im Zylinder zeigt mit seiner Farbe den Takt, die Anzeige im Bild nennt ihn für alle vier Zylinder. Dazu eine Explosionsansicht des Motors
- Run: Anlassen, Magnetcheck und Abstellen als geführte Abläufe mit Erklärung zu jedem Schritt (der Einspritzmotor wie im Flughandbuch der 172S: vorpumpen, mit Gemisch auf «idle cut-off» anlassen, beim Anspringen reich), oder alles von Hand: Zündschloss, Gas, Gemisch, Tankwahlschalter, Vergaservorwärmung und Vereisung oder elektrische Kraftstoffpumpe. Anzeigen für Drehzahl, Durchfluss, EGT, CHT, Öltemperatur und Öldruck, Spannung, Batteriestrom und Unterdruck. Bewegung «Running», «Slow motion» oder «By hand» mit Kurbelwinkel, dazu Arbeitsdiagramm (p-V) und Steuerdiagramm für den gewählten Zylinder
- Gemischbildung umschaltbar: Einspritzung wie bei der 172S (IO-360-L2A: Regler, Verteiler, Düsen, Motorpumpe, elektrische Pumpe) oder Vergaser wie bei älteren 172 (O-320: durchsichtiger Schwimmervergaser mit Lufttrichter, Vorwärmung, Primer). Die Lektionen wählen die passende Bauart
- Zelle nach der 172S: Rumpf mit tiefer Motorhaube, Frontscheibe, Tür- und Seitenfenstern und Heckfenster, Flügel mit Streben, gepfeiltes Seitenleitwerk mit Rückenflosse, Höhenleitwerk, Fahrwerk mit Radverkleidungen. Das Flugzeug steht wie das Vorbild rund 4° mit der Nase hoch. Die Umrisse sind an einem Foto einer 172S im Flug abgeglichen, aus dem die Kamera zurückgerechnet wurde
- 115 Bauteile in 13 Gruppen (Parts), je mit Erklärung und Kenndaten: einzeln ein- und ausblenden, durchsichtig schalten, heranzoomen, nur das eigene System zeigen. Neun Schnellansichten
- Systeme mit Strömungspunkten, die nur laufen, wenn wirklich etwas fliesst: Kraftstoff aus dem gewählten Tank (der Füllstand sinkt), Öl (über den Kühler erst, wenn es warm ist), Ansaug- und Kühlluft, Abgas im Takt der Auslassventile, Strom vom Generator und zu den Verbrauchern, Unterdruck, Heizluft, Bremsflüssigkeit
- Bedienbar: Quer-, Höhen- und Seitenruder mit Steuerhorn und Pedalen, Trimmklappe, elektrische Klappen (ohne Strom bleiben sie stehen), Bugradlenkung, Bremsen, Türen, Lichter (Beacon und Blitzlichter blinken), Kabinenheizung. Das Instrumentenbrett im Cockpit zeigt die Werte des Motorlaufs
- Aussenhaut stufenlos durchsichtig, Motorhaube an, durchsichtig oder ab, sechs Kameraansichten bis ins Cockpit, Beschriftungen mit Linie zum Bauteil
- Oberfläche hell oder dunkel nach Einstellung des Geräts, Bedienung mit Maus oder Touch, eigenes Layout fürs Handy

Ziehen dreht, Mausrad oder zwei Finger zoomen, Rechtsklick oder zwei Finger verschieben. Ein Klick auf ein Bauteil zeigt Erklärung und Kenndaten im Reiter Parts, ein Doppelklick fährt heran. Die Leertaste hält die Animation an.

### Öffnen

Am einfachsten über GitHub Pages (Link oben). Lokal genügt es, `cessna-172/index.html` im Browser zu öffnen. Die Seite lädt three.js (r128) und die Schriften Inter und Barlow aus dem Netz, braucht also eine Internetverbindung, aber keinen eigenen Server.

### Bauen

Die Quellen liegen in `cessna-172/src/`: `page.html` (Seite, Layout und Stil) und `js/` mit dem Code in Teilen (Rechenkern, Grundlagen, Flugplatz, Zelle, Motor aussen, Motor innen, Systeme, Bauteiltexte, Lektionen, Motorlauf, Bedienung, Start).

```sh
node cessna-172/src/build.js
```

fügt alles zu `cessna-172/index.html` zusammen. Mit `DEBUG=1` entsteht stattdessen `debug.html` mit Zugängen für Tests; diese Datei gehört nicht ins Repository.

```sh
node cessna-172/src/pruefen.js
```

prüft den Rechenkern ohne Browser: Kurbeltrieb, Zündfolge, Steuerzeiten, Nockenwelle, Arbeitsdiagramm und den Motorlauf (Anlassen, Leerlauf, Standdrehzahl, Magnetcheck, Gemisch, Vergaservereisung, Elektrik, Kraftstoff, Klappen).

### Hinweis

Lehrmodell, kein offizielles Material von Textron Aviation oder Lycoming und nicht für operative Zwecke. Hauptabmessungen, Ruderausschläge und Systemdaten folgen den veröffentlichten Angaben zur Cessna 172S (Flughandbuch der 172S, Revision 5, und Kennblatt 3A12 der FAA); Die Aussenhaut folgt einem Foto mit zurückgerechneter Kamera, auf rund 2 cm genau; Leitungsführung und die Lage kleiner Bauteile sind angenähert, die Lackierung ist neutral und ohne Kennzeichen. Der Motor zeigt den Aufbau eines Lycoming-Vierzylinders mit den Massen des IO-360. Die Steuerzeiten sind typische Lehrwerte, der Rädertrieb ist vereinfacht (die Nockenwelle hängt direkt am Zahnrad der Kurbelwelle), je Ventil ist eine Feder gezeichnet und von den zwei Unterdruckpumpen der 172S eine. Der Motorlauf ist eine schematische Simulation für den Standlauf auf Meereshöhe mit plausiblen Werten, nicht mit Werten aus dem Flughandbuch; der Kraftstoffverbrauch läuft 15-fach beschleunigt, die Drehung ist stark verlangsamt dargestellt. Grenzwerte stehen immer im Flughandbuch des einzelnen Flugzeugs. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Turbolader und Dieselmotor (Turbocharger & Diesel Engine)

`turbolader/` (Seitentitel «Turbocharger & Diesel Engine», auf Englisch) zeigt den aufgeladenen Kolbenmotor und den Flugdiesel für das Fach 021 (Dejan, 22.12.2026). Vorbilder sind der Continental TSIO-360-RB der Piper Seneca V und der Austro Engine AE300 der Diamond DA42. Das Modell ergänzt `cessna-172/` (Saugmotor, Vergaser, Zündung) und wiederholt dessen Inhalt nicht. Reiter Lessons · Turbo · Cycle · Diesel.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/turbolader](https://djsunji.github.io/3dshizzl/turbolader/)

- Reiter Turbo: Turbolader im Schnitt mit Turbine, Verdichter, Welle und Öl im Lager. Wastegate mit Öldruck-Steller, Regler mit Balg, Ladeluftkühler, Überdruckventil. Steigflug bis 25,000 ft, kritische Höhe bei 19,500 ft. Zum Vergleich festes Wastegate, Motor ohne Lader und mechanischer Lader. Wastegate klemmt offen oder zu, Abstellen mit und ohne Leerlauf
- Reiter Cycle: Benzin- und Dieselzylinder im gleichen Massstab über den gleichen Kurbelwinkel, mit Flammenfront, Einspritzstrahlen, Klopfen, Last und Druckverlauf
- Reiter Diesel: AE300 aufgeschnitten mit Common Rail, Glühkerzen, Wasserkühlung, Drehschwingungsdämpfer, Getriebe 1.69 : 1 und ECU A/B. Ausfall von Strom und Ladedruckregelung
- 25 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `turbolader/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `25-formen.js` und `28-bauteile.js` Gussteile im Schnitt, Rohre, Zahnräder, Strömung; `30-turbo.js` Turbolader; `35-benzin.js` Seneca-Motor und mechanischer Lader; `40-diesel.js` AE300; `45-zylinder.js`; `60-lektionen.js`; `70-start.js` Kameras, Beschriftungen, Kurven, Bedienung).

```sh
node turbolader/src/build.js
node turbolader/src/pruefen.js
```

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Aus Unterlagen der Hersteller, dem EASA-Kennblatt und dem Flughandbuch der DA42 NG: Leistung, Drehzahl, Hubraum, Verdichtung, Gewicht, 19,500 ft der Seneca V, Ladedruck, Getriebe, Verbrauch und Temperaturgrenzen des AE300, 30 Minuten Pufferbatterie. Der Zwischenfall vom März 2007 stammt aus AVweb. Lehrwerte sind 38 inHg, Drehzahl und Temperaturen des Laders, Abkühlkurve, Zylinderdrücke, Raildruck und die kritische Höhe des AE300 (10,000 ft). Der Lader der Seneca ist vergrössert, Leitungen und Nebenteile sind zum Zeigen auseinandergezogen, der AE300 steht aufrecht statt geneigt. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Treibstoffplanung (Fuel Planning)

`treibstoffplanung/` (Seitentitel «Fuel Planning», auf Englisch) zeigt für das Fach 033 Flight Planning, mit Bezügen zu 070, wofür jeder Teil des Treibstoffs an Bord ist und wie man unterwegs entscheidet (Dejan, 22.12.2026). Reiter Lessons · Plan · Flight · Island · Practice · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/treibstoffplanung](https://djsunji.github.io/3dshizzl/treibstoffplanung/)

- Gläserner Tank neben der Karte: Taxi, Trip, Contingency, Alternate, Final Reserve, Additional, Extra und Discretionary als farbige Schichten. Dieselbe Farbe zeigt auf der Karte, wo dieser Treibstoff geflogen würde
- Reiter Plan: A321neo von Zürich nach Porto. Ausweichflugplatz, Methode für Contingency (5 %, 3 % mit ERA-Kreis, 20 Minuten, Entscheidungspunkt), Wind, Extra und Discretionary einstellen; der Flug verbraucht den Plan bis zum letzten Tropfen
- Reiter Flight: anderer Wind, tiefere Flugfläche, Warteschleife, Nebel. Ein Rahmen am Glas zeigt den erwarteten Treibstoff bei der Landung. Beide Möglichkeiten offen halten, sich auf Porto festlegen oder ausweichen, mit MINIMUM FUEL und MAYDAY FUEL
- Reiter Island: 787-9 von Santiago de Chile zur Osterinsel ohne Ausweichflugplatz, mit zwei Stunden Vorrat und dem Point of no return als Tor
- Reiter Practice: vier Lagen im Cockpit und neun Arten von Rechenaufgaben mit immer neuen Zahlen
- 22 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `treibstoffplanung/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `25-tank.js` Tank; `30-karte.js` Europa, Wege, Kreis; `35-insel.js` Pazifik und PNR; `40-wolken.js`; `50-anzeige.js` Anzeigen und Grafiken; `60-lektionen.js`; `70-start.js` Kameras und Bedienung).

```sh
node treibstoffplanung/src/build.js
node treibstoffplanung/src/pruefen.js
```

`build.js` fügt alles zu `treibstoffplanung/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/`, die Flugzeuge aus `a321neo/` und `b787-9/`, Kartenbild und Höhen aus `flugplan/src/` und die Küsten aus `navigationsglobus/land.js`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.FUELPLAN`; `window.FUEL_STOP = true` hält die Schleife an, `FUELPLAN.frame(now, dt)` zeichnet ein Bild.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Regeln nach Verordnung (EU) Nr. 965/2012, CAT.OP.MPA.181, 182 und 185 mit den AMC der EASA. Verbrauch, Zeiten und Strecken sind gerundete Lehrwerte, 3 % Mehrverbrauch je Stunde für mitgeführten Treibstoff ist eine Faustregel. Höhen, Flugzeuge, Warteschleifen und Osterinsel sind stark vergrössert.

## Flugtreibstoff (Aviation Fuel)

`treibstoff/` (Seitentitel «Aviation Fuel», auf Englisch) zeigt den Treibstoff selbst und das sichere Betanken für das Fach 021 (Dejan, 22.12.2026). Das Treibstoffsystem im Flugzeug steht in `systeme-e195/`, der Dieselmotor in `turbolader/`; beides wird hier nicht wiederholt. Reiter Lessons · Lab · Tank · Refuel.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/treibstoff](https://djsunji.github.io/3dshizzl/treibstoff/)

- Reiter Lab: sechs Versuche auf einem Labortisch. Sorten und Farben, Dichte mit Aräometer und Waage, Flammpunkt im geschlossenen Tiegel, Dampfblasen unter der Glocke, Kältebad, Wasserprobe mit Detektor
- Reiter Tank: Stück eines Flügeltanks im Schnitt. Woher das Wasser kommt, Bakterien und Pilze, Auskühlen im Reiseflug, Eis am Öl-Wärmetauscher
- Reiter Refuel: A321neo mit Druckbetankung, Liter und Kilogramm, Überlauf, Sicherheitszonen und Fluggästen an Bord. Cessna 172 mit Erdungskabel, Zapfpistolen, Drainprobe und Start mit falschem Treibstoff
- 27 Lektionen in sieben Gruppen, je mit Watch, Try it, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `treibstoff/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne und Licht; `28-menschen.js`; `30-labor.js`; `35-tank.js`; `40-vorfeld.js`, `43-acker.js`, `45-umgebung.js` und `47-betanken.js` für den A321neo; `50-cessna.js`; `60-lektionen.js`; `70-start.js` Kameras, Beschriftungen, Kurven, Bedienung). Die Flugzeuge kommen beim Bauen aus den Modellen des Repos.

```sh
node treibstoff/src/build.js
node treibstoff/src/pruefen.js
```

### Hinweis

Lehrmodell, nicht für operative Zwecke. Dichte, Flammpunkt, Gefrierpunkt, Dampfdruck, Farben und Stutzenmasse folgen veröffentlichten Datenblättern und FAA-Unterlagen. Lehrwerte sind die Dampfkurven zwischen den bekannten Punkten, die Wassermengen, das Auskühlen des Tanks, das Wachstum der Bakterien, das Eis am Wärmetauscher, der Durchfluss, die Spannung ohne Erdungskabel, die Oktanzahl von Gemischen und der verkürzte Start.

## Zapfluft und Klimaanlage (Air Conditioning & Bleed Air)

`klimaanlage/` (Seitentitel «Air Conditioning & Bleed Air», auf Englisch) zeigt den Weg der Luft vom Triebwerk durch die Klimageräte in die Kabine für das Fach 021 (Dejan, 22.12.2026). Der Kabinendruck steht in `druckkabine/`, die Enteisung in `vereisung/`; beides wird hier nicht wiederholt. Reiter Lessons · Bleed · Pack · Cabin · 787.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/klimaanlage](https://djsunji.github.io/3dshizzl/klimaanlage/)

- Reiter Bleed: das Zapfluftnetz in der durchsichtigen A321neo mit zwölf Situationen (Flug, Flügelenteisung, APU, Bodengerät, Anlassen, Triebwerk aus, zu viele Verbraucher, Leck, Start mit Packs off). Dazu das aufgeschnittene LEAP-1A mit beiden Zapfstellen, HP-Ventil, Regel- und Überdruckventil und Vorkühler; Ausfall der Kühlluft mit automatischer Abschaltung
- Reiter Pack: ein Klimagerät im Schnitt mit Wärmetauschern im Stauluftkanal, Verdichter, Turbine und Gebläse auf einer Welle, Nacherhitzer, Kondensator, Wasserabscheider, Bypassventil. Vier Tage vom heissen Vorfeld bis zur Reisehöhe, Kurve der Temperatur auf dem Weg. Zum Vergleich eine Dampfkälteanlage
- Reiter Cabin: Mischkammer mit Umluft und Filtern, Heissluftbeimischung für drei Zonen, Notstauluft. Kabinenquerschnitt der A321neo mit Luftströmung, CO2, Feuchte, Ozon und Öldämpfen
- Reiter 787: die Boeing 787-9 ohne Zapfluft, mit elektrischen Verdichtern und Heizmatten
- 28 Lektionen in vier Gruppen, je mit Watch, Try it, «Exam tip» und Frage. Farben zeigen überall die Temperatur der Luft

### Bauen

Die Quellen liegen in `klimaanlage/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand und Schaltungen des Netzes; `20-szene.js`, `25-formen.js`, `28-bauteile.js` Bühne und Bauteile aus `turbolader/`; `29-bauteile2.js` Ventile, Wärmetauscher, Temperaturfarben; `31-menschen.js`; `33-turbine.js`; `35-triebwerk.js`; `40-pack.js`; `45-dampf.js`; `48-mischer.js`; `50-flugzeug.js` A321neo mit Netz und Kabine; `55-b787.js`; `60-lektionen.js`; `70-start.js` Kameras, Beschriftungen, Kurven, Bedienung).

```sh
node klimaanlage/src/build.js
node klimaanlage/src/pruefen.js
```

`build.js` fügt alles zu `klimaanlage/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/`, die A321neo aus `a321neo/` und die Boeing 787-9 aus `b787-9/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.ACS3D`: `hold(true)` hält die Schleife an, `step(dt)` zeichnet ein Bild, `openLesson(k)` öffnet eine Lektion, `act(code)` drückt einen Knopf.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Druck, Temperaturgrenzen, Ventillogik, Durchflussstufen und Umluftanteil nach veröffentlichten Unterlagen zur A320-Familie und der HAW Hamburg (Scholz), Frischluft, CO2 und Ozon nach CS 25.831 und CS 25.832. Lehrwerte, gerechnet oder angenommen, sind: Drücke über der Leistung, Temperaturen und Wasser im Klimagerät, Anstieg der Abgastemperatur, Druckabfall bei zu vielen Verbrauchern, Verlauf von CO2 und Öldämpfen, Werte der Dampfkälteanlage. Leitungen und Ventile sind dicker gezeichnet als in Wirklichkeit, die Teile an Triebwerk, Klimagerät und Mischer auseinandergezogen.

## Fahrwerk, Räder und Bremsen (Landing Gear, Wheels & Brakes)

`fahrwerk/` (Seitentitel «Landing Gear, Wheels & Brakes», auf Englisch) zeigt das Haupt- und Bugfahrwerk des A321neo von innen für das Fach 021 (Dejan, 22.12.2026). Ein- und Ausfahren, Anzeigen und Autobrake stehen in `systeme-e195/`, Aquaplaning und Rutschwerte in `pistenzustand/`; beides wird hier nicht wiederholt. Reiter Lessons · Leg · Wheel · Brake · Nose.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/fahrwerk](https://djsunji.github.io/3dshizzl/fahrwerk/)

- Reiter Leg: Landung in Zeitlupe mit Öl und Stickstoff im aufgeschnittenen Federbein, richtig oder falsch gefüllt; Drehmomentschere; Seitenstrebe mit Knickverriegelung; Cessna 172, A321neo, 787-9 und 777-9 im Vergleich; Bugrad gegen Spornrad
- Reiter Wheel: Reifen im Schnitt mit abgeschälten Lagen (Radial und Diagonal), geteilte Felge, Schmelzsicherungen, Reifendruck mit Aufstandsfläche, Rutschmarken
- Reiter Brake: Bremspaket mit 4 Rotoren und 14 Kolben, Verschleissstift, Kohlenstoff und Stahl; Wärme nach Landung, Startabbruch und schleifender Bremse mit Schmelzsicherung und Gebläse; Anti-Skid mit Sensor, Rechner und Servoventil
- Reiter Nose: Lenkung mit Zahnstange, Schleppen mit Bypass Pin, Nachlauf, Flattern mit und ohne Dämpfer, Zentriernocken
- 29 Lektionen in sechs Gruppen, je mit Watch, Try it, «Exam tip» und Frage

Nachgeschlagen sind Reifengrösse, Last- und Geschwindigkeitsangaben, Zahl der Rotoren und Kolben, 70 MJ, Lenk- und Schleppwinkel, 9° Neigung und 50 mm Versatz am Bugrad, 177 °C der Schmelzsicherungen und die Druckgrenzen nach AC 20-97B. Der innere Aufbau des Federbeins ist ein vereinfachtes Lehrbuch-Federbein, nicht das genaue des A321. Drücke im Federbein, Dämpfung, Reibwerte, Bremswege, Temperaturverläufe und Radlasten sind Lehrwerte.

### Bauen

Die Quellen liegen in `fahrwerk/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `28-bauteile.js` Schnittflächen, Rohre, Strömung; `30-rad.js` Rad, Reifen, Bremse; `35-federbein.js` Hauptfahrwerk; `40-bugrad.js`; `45-szenen.js` Piste, Ventil, heisse Zonen, Flotte; `60-lektionen.js`; `70-start.js` Kameras, Beschriftungen, Kurven, Bedienung). Die vier Flugzeuge kommen beim Bauen aus den Modellen des Repos: nach Änderungen dort neu bauen.

```sh
node fahrwerk/src/build.js
node fahrwerk/src/pruefen.js
```

## Navigationsglobus, General Navigation auf der Kugel

`navigationsglobus/` ist ein interaktiver 3D-Globus für die ATPL-Theorie General Navigation: zwei Positionen setzen, Thema wählen, Konstruktion auf der Kugel ansehen und den Rechenweg ablesen. Die Seite ist auf Englisch, für angehende Linienpilotinnen und Linienpiloten, mit den Begriffen der EASA-Prüfung. Im gemeinsamen Menü stehen Themen und Übungen unter Lessons, die Route unter Parts, die Einstellungen des Globus unter View und Anleitung und Quellen unter Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/navigationsglobus](https://djsunji.github.io/3dshizzl/navigationsglobus/)

- Positionen eingeben, Beispiele laden oder eine von 197 Hauptstädten wählen (Suche auf Englisch oder Deutsch); A und B lassen sich direkt auf dem Globus verschieben
- Sieben Themen: Position, Departure, Convergency und Conversion Angle, Great Circle und Rhumb Line, Variation, Karten (Mercator, Lambert, polar-stereografisch), Zeit mit Sonnenstand und Tag-Nacht-Grenze. Auf den ersten Blick steht nur das Wichtigste da; Rechenweg, Theorie, Koordinaten und alle Werte lassen sich aufklappen
- Übungsmodus «Practice»: pro Thema mindestens 20 Aufgaben (zusammen 70 Arten von Rechenaufgaben und 75 Verständnisfragen), in Runden zu 20 Aufgaben mit Punktestand; nach dem Prüfen zeigt der Globus die Lösung
- Standardmässig Satellitenbild, umschaltbar auf ein Gradnetz im Stil einer Luftfahrtkarte; Oberfläche hell oder dunkel
- «Hide menu» (Taste M) zeigt nur noch den Globus, «Full screen» (Taste F) schaltet das Vollbild des Browsers, wo er es erlaubt
- Bedienung mit Maus, Tastatur oder Touch, eigenes Layout fürs Handy

Ziehen dreht, Mausrad oder zwei Finger zoomen, Pfeiltasten drehen. Ein Klick auf eine Hauptstadt setzt A oder B dorthin.

### Öffnen

Am einfachsten über GitHub Pages (Link oben). Lokal läuft die Seite auch direkt als Datei (`navigationsglobus/index.html`), nur das Satellitenbild braucht einen Webserver, weil es nachgeladen wird (ohne Server zeigt der Globus flache Ersatzfarben): zum Beispiel `python3 -m http.server` im Ordner `navigationsglobus/` starten und `http://localhost:8000` öffnen. Die Schrift Overpass kommt von Google Fonts.

### Bauen

Die Quellen liegen in `navigationsglobus/src/`: `page.html` (Seite, Layout und Stil), `math.js` (Rechenkern), `app.js` (Globus und Bedienung), `quiz.js` (Übungen), `boot.js` (Start) und `caps.js` (Hauptstädte).

```sh
node navigationsglobus/src/build.js
```

fügt alles zu `navigationsglobus/index.html` zusammen. Mit `DEBUG=1` entsteht stattdessen `debug.html` mit Zugängen für Tests; diese Datei gehört nicht ins Repository.

Die Daten entstehen mit den Werkzeugen in `navigationsglobus/src/daten/`:

- Küsten: `node navigationsglobus/src/daten/build_land.js land-50m.json 0.03 0.003 navigationsglobus/land.js`, mit `land-50m.json` aus dem npm-Paket world-atlas@2.0.2 (Natural Earth 1:50 Mio.)
- Hauptstädte: `node navigationsglobus/src/daten/build_caps.js ne_110m_populated_places.geojson cities.json navigationsglobus/src/caps.js`, mit Natural Earth (Populated Places) und dem npm-Paket cities.json (GeoNames)
- Satellitenbild: `python3 navigationsglobus/src/daten/build_earth.py earth-blue-marble.jpg navigationsglobus/earth.webp` (braucht Pillow), mit dem Bild der NASA aus dem npm-Paket three-globe

### Hinweis

Lernhilfe für die Theorie, nicht für Flugvorbereitung oder Navigation im Flug. Gerechnet wird wie in der Prüfung auf der Kugel mit 1′ Grosskreisbogen = 1 NM; Kurse sind rechtweisend. Variation aus dem World Magnetic Model WMM2025 (NOAA und British Geological Survey), gültig bis Ende 2029. Küsten und Hauptstädte: Natural Earth (gemeinfrei) und GeoNames (CC BY 4.0). Satellitenbild: NASA Earth Observatory, Blue Marble Next Generation mit Relief und Meerestiefen.

## Piste 09/27, Befeuerung, Markierungen und Funknavigation

`piste/` (Seitentitel «Runway 09/27», auf Englisch, mit 9 Lektionen) ist ein interaktives 3D-Modell einer Instrumentenpiste von 3000 × 45 m mit Markierungen, Pisten-, Rollweg- und Anflugbefeuerung nach ICAO Annex 14 und FAA, dazu ILS, DVOR/DME und NDB nach ICAO Annex 10, mitten in einer Landschaft.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/piste](https://djsunji.github.io/3dshizzl/piste/)

- Kategorie wählen: Nicht-Präzisionsanflug, CAT I, CAT II oder CAT III. Pisten- und Rollwegbefeuerung folgen der Kategorie: Mittellinien- und Aufsetzzonenfeuer, Haltebalken, Rollweg-Mittellinienfeuer und Abstand des Rollhalts
- Anflugbefeuerung je Kategorie in mehreren Bauarten: ICAO-Barretten, ICAO-Distanzcode (Calvert), FAA ALSF-2, ALSF-1, MALSR, MALSF, ODALS und einfache Anflugbefeuerung, dazu Lead-in-Feuer (RLLS) auf einem gekrümmten Anflugweg und REIL
- Leuchten als Feuerkörper: Unterflur- und Überflurfeuer, Masten mit Scheinwerfern, PAPI, Blitzfeuer und Runway Guard Lights; die Blitzfeuer laufen im Takt
- «Gerichtete Abstrahlung»: Feuer sind nur in ihrer Strahlrichtung hell, und beidseitige Feuer zeigen je nach Landerichtung 09 oder 27 andere Farben
- Funknavigation in echten Massen: Localizer mit 20 LPDA-Antennen (51 m breit, 300 m hinter dem Pistenende), Gleitweg als Null-Referenz-Antenne am 12-m-Mast 120 m neben der Achse mit DME, DVOR/DME mit 48 Seitenbandantennen auf dem Gegengewicht und NDB mit T-Antenne zwischen zwei Masten, je mit Technikgebäude, Monitorantenne und Zaun. Beim Start ausgeschaltet, weil es vor allem um Piste und Befeuerung geht; die Gruppe «Funknavigation» schaltet sie ein, «Ansehen» fährt zu jeder Anlage, ein Klick auf ein Bauteil erklärt es
- Abstrahlung als Animation: Localizer mit 90-Hz- und 150-Hz-Seite und Kurssektor, Gleitweg aus direkter und am Boden gespiegelter Welle mit Nullstellen bei 6° und 12° und falschen Gleitwegen bei 9° (Anzeige verkehrt) und 15°; nah an den Antennen laufen die Wellen in echter Wellenlänge (2,74 m und 0,90 m). VOR mit Bezugssignal und umlaufendem Signal, NDB-Bodenwelle mit 800 m Wellenlänge
- CAT III im ILS: ILS-Punkte A bis E (D und E nur bei CAT III), Entscheidungshöhen 200, 100 und 50 ft als Tore im Gleitweg, ILS-Schutzbereiche je Kategorie; beim Nicht-Präzisionsanflug nur Localizer
- 9 Lektionen (Lessons): Markierungen, Pistenbefeuerung bei Nacht, Anflugbefeuerung CAT I und CAT III, PAPI, ILS-Localizer, ILS-Gleitweg, VOR, NDB, Rollweg-Befeuerung und Haltebalken; jede stellt das Modell passend ein
- Menü (Parts) mit sechs aufklappbaren Gruppen (Pistenbefeuerung, Anflugbefeuerung, Rollwege, Markierungen, Umgebung, Funknavigation), je mit einem Schalter für die ganze Gruppe; darin 40 Ebenen einzeln, auch RVR-Messstellen, Windsack, Pistenstreifen mit RESA und Schilder, bei der Befeuerung mit Anzahl der Feuer. Kurze Erklärungen auf Wunsch, Schnellwahl «Standard», «Befeuerung», «Markierungen» und «Alle aus»
- Drei Ansichten (Übersicht, Pilotensicht, Draufsicht), Tag, Dämmerung und Nacht, Piste 45 m oder 60 m breit
- Landschaft mit Feldern, Hecken, Wäldern, Einzelbäumen, Weilern, Fluss und Hügeln; Anflugsektoren und der Weg der Lead-in-Feuer bleiben hindernisfrei
- PAPI-Anzeige für den Standort der Kamera, Bedienung mit Maus oder Touch, eigenes Layout fürs Handy

Ziehen dreht, Mausrad oder zwei Finger zoomen, Rechtsklick oder Shift verschiebt. Ein Klick auf eine Leuchte zeigt Bauart, Farbe, Abstrahlrichtung und Lage, ein Klick auf ein Bauteil einer Funkanlage seine Aufgabe.

### Öffnen

Am einfachsten über GitHub Pages (Link oben). Lokal genügt es, `piste/index.html` im Browser zu öffnen. Die Seite lädt three.js (r128) und die Schriften Inter und Barlow aus dem Netz, braucht also eine Internetverbindung, aber keinen eigenen Server.

### Bauen

Die Quellen liegen in `piste/src/`: `page.html` (Seite, Layout und Stil) und `js/` mit dem Code in Teilen (Grundlagen und Anflugbefeuerungen, Szene und Materialien, Bauteile, Landschaft, Funknavigation, Piste, Bedienung).

```sh
node piste/src/build.js
```

fügt alles zu `piste/index.html` zusammen. Mit `DEBUG=1` entsteht stattdessen `debug.html` mit Zugängen für Tests; diese Datei gehört nicht ins Repository.

### Hinweis

Schematisches Lernmodell, nicht für operative Zwecke. Grundlage sind ICAO Annex 14, Band I, und die FAA-Normen für Anflugbefeuerungen. Abstände und Anzahl der Feuer folgen diesen Vorgaben, Bauformen und Helligkeiten der Leuchten sind angenähert. Anflugbefeuerung, Aufsetzzonenfeuer, Lead-in-Feuer, PAPI und ILS gibt es nur für Piste 09. Die Aufsetzzonenmarkierung folgt Muster A. Die Funkanlagen folgen ICAO Annex 10, die Schutzbereiche dem Beispiel in Anhang C (B747). Die Abstrahlung ist stark verlangsamt und weiter weg als gestreckte Pulse gezeichnet. Flugplatz, Landschaft, Frequenzen und Kennungen sind erfunden.

## Embraer E195-E2, Systeme und Principles of Flight

`e195-e2/` ist ein interaktives 3D-Modell der Embraer E195-E2 (ICAO-Typcode E295) in der Lackierung «Horizont» von ATPLReady (seit dem 14.12.2026). Die Seite ist auf Englisch. Das Flugzeug wird nur in der Luft gezeigt (Dejan, 11.12.2026: am Boden bringt es nichts): Systeme (021, 022) und Principles of Flight (081) am fliegenden Flugzeug. Die Lektionen der Principles of Flight stehen unter Lessons, die Systeme unter Parts.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/e195-e2](https://djsunji.github.io/3dshizzl/e195-e2/)

- Systeme: 19 Systeme nach ATA-Kapitel einzeln ein- und ausblenden, von Primärstruktur, Kabine und Frachträumen über Flugsteuerung, Kraftstoff, Hydraulik, Elektrik, Zapfluft, Klima und Kabinendruck, Sauerstoff, Wasser und Feuerschutz bis zu Fahrwerk, Lichtern, Sensoren und Antennen, APU und Türen
- Zu jedem System eine Karte in drei Teilen: Overview (Aufgabe und Daten), Function und ATPL exam (das Wichtigste für die Prüfung, EASA-Lernziele 021 und 022). Die offene Karte ist eine Vorführung: Das System steht allein, nur mit seinen Beschriftungen, und zeigt, was dazugehört (Ruder und Klappen ausgeschlagen, Fahrwerk ausgefahren, Türen offen, RAT draussen, APU läuft, Lichter bei Nacht). Schliessen stellt das Modell wieder her wie vorher, ausser es wurde inzwischen von Hand etwas geändert. «Explain systems» führt vom ersten System an der Reihe nach durch alle
- Aussenhaut stufenlos durchsichtig, Längs- und Querschnitt, Beschriftungen und Abmessungen, zehn Ansichten bis ins Cockpit und in die Kabine
- Bewegliche Teile: Fahrwerk, Türen, RAT, APU, Klappen und Vorflügel, Spoiler und Ruder.
- Principles of Flight: Das Flugzeug fliegt. Pfeile zeigen Auftrieb, Gewicht, Schub, Widerstand und Höhenleitwerkslast, Bögen zeigen Anstellwinkel, Längsneigung und Bahnwinkel, Marken zeigen Schwerpunkt, Druckpunkt, aerodynamischen Neutralpunkt und Neutralpunkt auf der MAC; Teilchen zeigen die Strömung um das Flügelprofil
- 13 Lektionen in fünf Kapiteln: Grundlagen (Kräfte und Gleichgewicht; Anstellwinkel, Längsneigung und Bahnwinkel), Auftrieb und Widerstand (Auftrieb, Druckpunkt, Widerstand), Langsamflug und Kurven (Überziehen, Hochauftrieb, Kurvenflug), Stabilität und Steuerung (Längsstabilität, Steuerung um die drei Achsen) und Hochgeschwindigkeit (Machzahl und Verdichtungsstoss, Mach Tuck, Buffet-Grenzen und Coffin Corner)
- Jede Lektion in Schritten (Dejan, 9.12.2026: «Infos nur anzeigen, wenn sie für die Übung oder Demonstration relevant sind»): Watch mit Erklärung und Formeln, Try it mit einer Vorführung in drei oder vier Knöpfen (jeder stellt einen Fall ein und sagt, was er zeigt), darunter die eigenen Regler und das Diagramm, zuletzt der Exam tip. Im Bild und in den Flugwerten steht nur, was die Lektion braucht: ihre Pfeile, Winkel, Punkte auf der MAC, Strömung, Teile des Profilschnitts und Werte. Warnungen für Stall, Buffet, Stick Shaker und MMO erscheinen immer, wenn sie eintreten; Hinweise zu Mach Tuck, Leerlauf und instabilem Schwerpunkt in ihrer Lektion
- Beschriftungen im Bild klappen am rechten Rand auf die andere Seite und weichen einander aus
- Oberfläche hell oder dunkel nach Einstellung des Systems, Bedienung mit Maus oder Touch, eigenes Layout fürs Handy

Ziehen dreht, Mausrad oder zwei Finger zoomen, Rechtsklick verschiebt. Ein Klick auf ein Bauteil zeigt, wozu es gehört; von dort lässt sich heranzoomen, das System allein zeigen oder erklären.

### Öffnen

Am einfachsten über GitHub Pages (Link oben). Lokal genügt es, `e195-e2/index.html` im Browser zu öffnen. Die Seite lädt three.js (r147) und die Schriften aus dem Netz, braucht also eine Internetverbindung, aber keinen eigenen Server.

### Bauen

Die Quellen liegen in `e195-e2/src/`: `base_v2.html` ist das Grundmodell (Rumpf, Flügel, Leitwerk, Fahrwerk, Systeme und Bedienung), `rahmen_en.py` setzt den gemeinsamen Rahmen ein und übersetzt die Seite mit `english.json` ins Englische, dazu kommen `sys.js` (Systemerklärungen), `horizont.js` (Lackierung «Horizont», von `assemble.py` nach dem Rahmen eingesetzt), `livery.js` (Bemalung), `env.js` (Standplatz und Bodengeräte), `pof_model.js` (Aerodynamik), `lessons.js` (Lektionen) und `pof.js` (Flugmodus mit Pfeilen, Profilschnitt und Diagrammen).

```sh
python3 e195-e2/src/assemble.py e195-e2/index.html
```

fügt alles zu `e195-e2/index.html` zusammen. Die Quellen sind wieder auf dem Stand der Seite (14.12.2026): Änderungen in `src/` machen und neu bauen, nicht in `index.html`; neue deutsche Texte brauchen ein Paar in `english.json` (der Bau meldet Paare, die er nicht findet). Ändert sich das Flugzeug selbst, auch die Modelle neu bauen, die es aus `e195-e2/index.html` ausschneiden (Flugprofil, Druckkabine, TCAS, Radar, Startstrecken, Hochgeschwindigkeit).

### Hinweis

Lehrmodell, kein offizielles Material von Embraer und nicht für operative Zwecke. Rumpfkontur, Leitwerk, Fahrwerk, Türlagen und die Standlage am Boden (60 t) folgen den Zeichnungen und Tabellen im Airport Planning Manual der E-Jets E2 von Embraer; Leitungsführung, Sensor-, Antennen- und Geräteorte sowie Klappenwinkel sind schematisch, das Triebwerk ist ein Platzhalter. Die Systemerklärungen sind vereinfacht. Der Flugmodus rechnet mit der ISA-Atmosphäre und vereinfachter Aerodynamik mit plausiblen Werten, nicht mit Daten aus dem Flughandbuch; der Profilschnitt ist eine Joukowski-Näherung, Pfeile für Schub, Widerstand und Höhenleitwerkslast sind vergrössert. Standplatz, Terminal, Tower, Alpen und Bodengeräte sind frei gestaltet und zeigen keine echte Standplatzgeometrie des Flughafens Zürich.

## Airbus A321neo, Systemmodell und Aussenmodell für die anderen Seiten

`a321neo/` ist ein interaktives 3D-Modell des Airbus A321neo mit zwei CFM LEAP-1A in der Lackierung «Horizont» von ATPLReady (gewählt von Dejan am 14.12.2026: weisser Rumpf über nachtblauem Bauch, das blaue Band dazwischen steigt ins Leitwerk). Die Seite ist noch auf Deutsch und hat noch ihr eigenes Menü, nicht den gemeinsamen Rahmen.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/a321neo](https://djsunji.github.io/3dshizzl/a321neo/)

- Drei Modi: Modell (Bauteile ein- und ausblenden, Röntgen, Schnitte, Cockpit, Kabine, Flugphasen, Fahrwerk, Klappen, Türen), Systeme (21 ATA-Kapitel mit Erklärung, Ablauf, Cockpit und Prüfungswissen) und Flugphysik (12 Lektionen am fliegenden Flugzeug mit Kräften, Winkeln, Druckpunkt, Diagrammen)
- Nase, Cockpitfenster, Türen, Fenster und Triebwerkslage sind an einem Airbus-Bild und den Airbus-Unterlagen (Aircraft Characteristics) vermessen
- Standplatz frei nach dem Flughafen Zürich

Seit dem 14.12.2026 ist der A321neo das Flugzeug in den Seiten TCAS, Radar, Flugprofil, Startstrecken, Hochgeschwindigkeit, Vereisung, Karten, Verfahren, Orientierung, Wirbelschleppen und Stabilität (vorher die E195-E2). `a321neo/src/a321-auszug.js` schneidet dafür das Aussenmodell (Rumpf, Flügel, Leitwerk, Fahrwerk, Gondeln) aus den Quellen und verpackt es als `makeA321(THREE, renderer, opts)`; `a321neo/src/aussen-anim.js` beschreibt die Schnittstelle (Lage, `pose()`, Klappen, Fahrwerk, Flügelpunkte). Die Schnittstelle ist dieselbe wie beim früheren E195-Auszug, darum laufen die Seiten mit ihren alten Stellbefehlen weiter.

### Bauen

```sh
a321neo/src/build.sh
```

fügt `a321neo/src/js/*.js` zu `a321neo/a321.js` zusammen und kopiert `shell.html` nach `index.html`. `leap1a-geo.js` ist die Geometrie aus dem LEAP-1A-Schnittmodell. Die Seite lädt three.js r128; der Auszug läuft in den anderen Seiten unter r147. Nach einer Änderung am Modell die Seiten neu bauen, die es einsetzen (`node <seite>/src/build.js`).

### Hinweis

Lehrmodell, kein offizielles Material von Airbus oder CFM und nicht für operative Zwecke. Leitungsführung und Geräteorte sind schematisch, die Flugphysik rechnet mit vereinfachter Aerodynamik. Die Rechenwerte von Flugprofil (`flugprofil/werkzeug/a321-werte.js`: ZFM 68 t, Trip 5,6 t), Startstrecken (MTOM 89 t, 2 × 143 kN, CONF 1+F/2/3) und Hochgeschwindigkeit (S 122,6 m², MMO 0,82, FL 391) sind auf den A321neo umgestellt; die Vereisung nutzt zusätzlich `wm`, `slatMeshes` und `probes` der Schnittstelle. Die Stabilität verstellt Leitwerke und V-Stellung über `shape({ fin, tail, dih })` und rechnet mit 75 t, S 122,6 m², MAC 4,19 m; die Wirbelschleppen mit 73 t im Anflug. Druckkabine und Beladung nutzen den Auszug mit Kabine, Cockpit und Systemen (`a321Auszug(repo, { kabine: true })`, `window.makeA321Kabine`, Zusatz `src/kabine-anim.js`: Baugruppen `G`, Teile mit `pid`, Hautpunkte `fpt`, `tAtY`, `surfFrame`, Sitzreihen `rows`, Frachttore `doorsArr`). Die Beladung nutzt denselben Auszug (dazu `zAt`, `matsOf`, Tanks mit `pid` `tankL`). Offen: EFIS/Autopilot/FMS und Flugzeugsysteme zeigen weiter die E195-E2 in «Horizont», weil sie deren Kabine, Cockpit und Systeme brauchen.

## Boeing 747-8, Lehrmodell mit Oberdeck

`b747-8/` ist ein interaktives 3D-Modell der Boeing 747-8 Intercontinental mit vier GEnx-2B in der Lackierung «Horizont» von ATPLReady. Die Seite ist noch auf Deutsch und hat noch ihr eigenes Menü, nicht den gemeinsamen Rahmen.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/b747-8](https://djsunji.github.io/3dshizzl/b747-8/)

- Zwei Modi: Modell (Bauteile ein- und ausblenden, Röntgen, Schnitte Hauptdeck und Oberdeck, Cockpit, Kabinen, Flugphasen, Fahrwerk, Krüger- und Landeklappen, vier Hydrauliksysteme, Schubumkehr) und Rundgang (9 Stationen: Masse, Oberdeck und Buckel, Raked Wingtip, GEnx-2B, Hochauftrieb, 18 Räder, Cockpit, zwei Decks, Systeme)
- Rumpf, Buckel, Cockpitfenster, Türen, Fenster, Flügelgrundriss, Triebwerkslage und Leitwerke sind über die Seiten- und Draufsicht im Boeing-Dokument «747-8 Airplane Characteristics for Airport Planning» (D6-58326-3 Rev E) gelegt und mit Fotos einer Lufthansa 747-8 von Wikimedia Commons verglichen
- Standplatz frei nach dem Flughafen Zürich

### Bauen

```sh
b747-8/src/build.sh
```

fügt `b747-8/src/js/*.js` zu `b747-8/b747.js` zusammen und kopiert `shell.html` nach `index.html`. Die Seite lädt three.js r128.

### Hinweis

Lehrmodell, kein offizielles Material von Boeing oder GE und nicht für operative Zwecke. Leitungsführung und Geräteorte sind schematisch, das Cockpit innen ist vereinfacht. Ob die 747-8 an allen vier Triebwerken Schubumkehr hat, ist nicht belegt; das Modell zeigt sie an allen vier.

## Airbus A380, Lehrmodell mit zwei Decks

`a380/` ist ein interaktives 3D-Modell der Airbus A380-800 mit vier Rolls-Royce Trent 900 in der Lackierung «Horizont» von ATPLReady. Die Seite ist noch auf Deutsch und hat noch ihr eigenes Menü, nicht den gemeinsamen Rahmen.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/a380](https://djsunji.github.io/3dshizzl/a380/)

- Zwei Modi: Modell (Bauteile ein- und ausblenden, Röntgen, Struktur, Schnitte Hauptdeck und Oberdeck, Cockpit, Kabinen, Flugphasen, Fahrwerk, Droop Noses, Vorflügel und Landeklappen CONF 0 bis FULL, Hydraulik grün und gelb mit 5000 psi, Kraftstoff, Luft und Strom, Schubumkehr an den Triebwerken 2 und 3) und Rundgang (9 Stationen: Masse, zwei Decks, Flügel mit Wingtip Fence, Trent 900, Hochauftrieb, 22 Räder auf fünf Fahrwerken, Cockpit zwischen den Decks, Decks und Fracht, Systeme)
- Rumpf, Nase, Türen, Fenster, Flügelgrundriss, Triebwerkslage, Fahrwerk und Leitwerke sind über die Dreiseitenansicht im Airbus-Dokument «A380 Aircraft Characteristics, Airport and Maintenance Planning» gelegt (Masse, Türpositionen und Bodenfreiheiten aus demselben Dokument)
- Nase und Cockpitscheiben sind zusätzlich an drei Fotos von Wikimedia Commons eingemessen (Emirates A6-EEA von vorn, Emirates A6-EDU von der Seite, Frontnahaufnahme «Airbus.A380.Headshot»): Kameraposen und Scheibenumrisse gemeinsam ausgeglichen, Restfehler 1 bis 3 Pixel
- Standplatz frei nach dem Flughafen Zürich

### Bauen

```sh
a380/src/build.sh
```

fügt `a380/src/js/*.js` zu `a380/a380.js` zusammen und kopiert `shell.html` nach `index.html`. Die Seite lädt three.js r128.

### Hinweis

Lehrmodell, kein offizielles Material von Airbus oder Rolls-Royce und nicht für operative Zwecke. Leitungsführung und Geräteorte sind schematisch, das Cockpit innen ist vereinfacht.

## Dash 8-400, Turboprop-Systemmodell

`dash8-400/` ist ein interaktives 3D-Modell der De Havilland Canada Dash 8-400 (Q400) mit zwei Pratt & Whitney Canada PW150A und sechsblättrigen Dowty-R408-Propellern in der Lackierung «Horizont» von ATPLReady. Die Seite ist noch auf Deutsch und hat noch ihr eigenes Menü, nicht den gemeinsamen Rahmen.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/dash8-400](https://djsunji.github.io/3dshizzl/dash8-400/)

- Drei Modi: Modell (Bauteile ein- und ausblenden, Röntgen, Struktur, Schnitte, Cockpit, Kabine, Flugphasen, Fahrwerk, Klappen 0 bis 35°, Türen, Power und Condition Lever, drei Hydrauliksysteme mit PTU), Systeme (15 ATA-Kapitel mit Erklärung, Ablauf, Cockpit und Prüfungswissen) und Flugphysik (6 Lektionen am fliegenden Flugzeug: Blattwinkel, Constant Speed mit Beta, Reverse und Segelstellung, Schub und Leistung, Triebwerksausfall mit Vmca, Propellerstrahl, Vereisung)
- Die ganze Aussenform ist an drei Fotos von Wikimedia Commons eingemessen (rechte Seite beim Ausrollen, von vorn beim Rollen, Grundriss von unten): Kameraposen ausgeglichen, dann Nase, Cockpitscheiben, Rumpfrücken und Kiel, Fenster, Türen, Flügel, Gondeln, Leitwerk und Fahrwerk über die Fotos gelegt, Restfehler 1 bis 2 Pixel (3 bis 5 cm)
- Das Flugzeug steht wie im Original 0,85° nach vorn geneigt auf einem Standplatz frei nach dem Flughafen Zürich
- Überarbeitung vom 22.12.2026 (näher am Original): Flügel mit 18 % Dicke an der Wurzel und 13 % an der Spitze und 3° Schränkung, Höhenruder mit Hornausgleich, Fugen der Trimm- und Hilfsklappen, statische Entlader, vier Störklappen statt sechs (die Q400 hat keine eigenen Bodenstörklappen), einfache Spaltklappen im Text, Aussenlicht nach dem Betriebshandbuch (Anflug- und Abfanglichter in der Flügelvorderkante, weisse Blitzlichter auf der Leitwerksverkleidung und am Bauch, rotes Licht vor dem Flügel, Positionslicht am Heck, Flügel-, Triebwerks- und Logolichter), Antennen und Sonden (VHF, Transponder, DME, TCAS, GPS, Funkhöhenmesser, VOR/LOC an der Flosse, Staurohre, Eisdetektoren, Temperatursonde), Eisschutzplatten in der Propellerebene, Hecksporn, Ölkühler-Auslass, Joch und Nabenkappen am Hauptfahrwerk, Nickel-Kantenschutz an den Propellerblättern. Enteisungsmatten, Antennen und Lichter liegen jetzt in `js/05c-aussenteile.js` und gehören damit zum Aussenmodell, das andere Seiten einbauen. Dazu die feste Weiter-Leiste unten im Menü (Kapitel und Lektionen, auch am Handy)

### Bauen

```sh
dash8-400/src/build.sh
```

fügt `dash8-400/src/js/*.js` zu `dash8-400/dash8.js` zusammen und kopiert `shell.html` nach `index.html`. Die Seite lädt three.js r128.

Für andere Seiten schneidet `dash8-400/src/dash8-auszug.js` beim Bauen das Aussenmodell (Rumpf, Flügel, Leitwerk, Gondeln, Fahrwerk, Propeller) aus `js/01-core.js` bis `js/05c-aussenteile.js` aus und liefert `window.makeDash8(THREE, renderer)` mit `root`, `byId`, `ANIM`, `W` und `foilPt` (läuft auch mit three.js r147). Seit dem 15.12.2026 fliegt die Dash 8-400 so im Reiter Sweep von `hochgeschwindigkeit/` als Flugzeug mit geradem Flügel.

### Hinweis

Lehrmodell, kein offizielles Material von De Havilland Canada, Bombardier oder Pratt & Whitney Canada und nicht für operative Zwecke. Leitungsführung und Geräteorte sind schematisch, die Flugphysik rechnet mit vereinfachter Aerodynamik. Quellen der Überarbeitung: Jane's (Flügeldicke, Schränkung, Hornausgleich), Betriebshandbuch der Q400, Kapitel Lighting (Lage der Lichter). Die Lage der Antennen, Sonden, Hilfsklappen, des Hecksporns und des Ölkühler-Auslasses ist angenähert. Die linke Seite (Tür L1, vordere Fenster, Tür L3) ist nur nach Symmetrie und Herstellerangaben gebaut, die breitere Fensterlücke unter dem Flügel ist geschätzt. Höhe: Das Airport Planning Manual des Herstellers (D84APM) nennt für die Spitze des Seitenleitwerks 8,21 bis 8,26 m und für das Höhenleitwerk 7,82 bis 7,86 m über dem Boden, je nach Gewicht; die bekannten 8,34 m sind die Gesamthöhe aus dem Datenblatt. Seit dem 22.12.2026 ist die Flosse deshalb 0,115 m höher und das Modell steht bei 8,24 m (vorher 8,05 m). Offen: Laut demselben Handbuch liegen Propellerachse und Türschwellen rund 0,1 bis 0,15 m höher als im Modell, während Gondelunterkante, Flügelspitze und Rumpfrücken passen; das liess sich ohne Zeichnung nicht eindeutig zuordnen und ist unverändert.

## Boeing 787-9 Dreamliner, Lehrmodell ohne Zapfluft

`b787-9/` ist ein interaktives 3D-Modell der Boeing 787-9 Dreamliner mit zwei GE GEnx-1B in der Lackierung «Horizont» von ATPLReady. Die Seite ist noch auf Deutsch und hat noch ihr eigenes Menü, nicht den gemeinsamen Rahmen.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/b787-9](https://djsunji.github.io/3dshizzl/b787-9/)

- Zwei Modi: Modell (Bauteile ein- und ausblenden, Röntgen, Struktur, Schnitte längs, oben offen und quer, Cockpit, Kabine, Flugphasen, Fahrwerk und Türen, Klappenhebel UP bis 30, Speedbrake, Steuerhorn und Pedale, Hydraulik L, C und R mit 5000 psi, Kraftstoff, Luft und Strom ohne Zapfluft, Schubumkehr, Grössenvergleich mit dem A321neo) und Rundgang (9 Stationen: Masse, Rumpf aus CFK-Tonnen, biegsamer Flügel mit Raked Tips, GEnx-1B mit Chevrons, das elektrische Flugzeug ohne Zapfluft, Hochauftrieb mit Drooped Spoilers, Fahrwerk mit elektrischen Bremsen, Cockpit mit HUD, Kabine und Fracht)
- Rumpf, Flügelgrundriss, Triebwerkslage, Fahrwerk und Leitwerke sind über die Seiten-, Drauf- und Vorderansicht im Boeing-Dokument «787 Airplane Characteristics for Airport Planning» (D6-58333 Rev Q) gelegt und decken sich auf Strichbreite
- Nase, Radomnaht und Cockpitfenster sind zusätzlich an sechs Fotos von Wikimedia Commons eingemessen (EVA Air, Jetstar, Thai und Scoot schräg von vorn und von der Seite, Thomson G-TUIC und KLM PH-BHA genau von vorn): Kameraposen und Form gemeinsam ausgeglichen, mit den Linien der Boeing-Seiten- und Draufsicht als weiteren Beobachtungen, Restfehler 1 bis 2 Pixel; die Radomspitze ist rund
- Standplatz frei nach dem Flughafen Zürich

### Bauen

```sh
b787-9/src/build.sh
```

fügt `b787-9/src/js/*.js` zu `b787-9/b787.js` zusammen und kopiert `shell.html` nach `index.html`. Die Seite lädt three.js r128.

### Hinweis

Lehrmodell, kein offizielles Material von Boeing oder GE Aerospace und nicht für operative Zwecke. Leitungsführung und Geräteorte sind schematisch, das Cockpit innen ist vereinfacht. Die Triebwerksgondel ist vorn rund 0,1 m grösser als in der Boeing-Zeichnung.

## Boeing 737-200, Systemmodell der klassischen 737

`b737-200/` ist ein interaktives 3D-Modell der Boeing 737-200 mit zwei Pratt & Whitney JT8D in der Lackierung «Horizont» von ATPLReady. Die Seite ist noch auf Deutsch und hat noch ihr eigenes Menü, nicht den gemeinsamen Rahmen.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/b737-200](https://djsunji.github.io/3dshizzl/b737-200/)

- Drei Modi: Modell (Bauteile ein- und ausblenden, Röntgen, Struktur, Schnitte, Cockpit, Pilotensicht, Kabine, Flugphasen, Fahrwerk, Klappen UP bis 40, Krügerklappen, Speedbrake, Steuerhorn und Pedale, Hydraulik A, B und Standby, Kraftstoff, Luft, Schubumkehr mit Bucket-Klappen), Systeme (21 ATA-Kapitel mit Erklärung, Ablauf, Cockpit und Prüfungswissen) und Flugphysik (12 Lektionen am fliegenden Flugzeug, von den Kräften im Flug bis Mach Tuck und Coffin Corner)
- Rumpf, Flügelgrundriss, Fahrwerk und Leitwerke sind über die Dreiseitenansicht im Boeing-Dokument «737 Airplane Characteristics for Airport Planning» (D6-58325-6 Rev E) gelegt; Türlagen und die Radomspitze auf Höhe der Türschwelle nach den Türzeichnungen desselben Dokuments
- Nase und Cockpitscheiben sind zusätzlich an Fotos von Wikimedia Commons eingemessen (NASA 515 am Boden, Aviogenex YU-ANP und Delta N245WA im Anflug, eine 737 genau von vorn); Radom bis zum vorderen Druckschott mit Fuge, Blitzschutzstreifen nach dem Frontfoto; die oberen «Augenbrauenfenster» sind wie bei vielen Betreibern verschlossen
- Standplatz frei nach dem Flughafen Zürich

### Bauen

```sh
b737-200/src/build.sh
```

fügt `b737-200/src/js/*.js` zu `b737-200/b737.js` zusammen und kopiert `shell.html` nach `index.html`. Die Seite lädt three.js r128.

### Hinweis

Lehrmodell, kein offizielles Material von Boeing oder Pratt & Whitney und nicht für operative Zwecke. Leitungsführung und Geräteorte sind schematisch, die Flugphysik rechnet mit vereinfachter Aerodynamik. Die Lage der JT8D in Längsrichtung ist nicht eigens nachgemessen.

## Bombardier CRJ900, Systemmodell des Regionaljets

`crj900/` (auf Englisch) ist ein interaktives 3D-Modell des Bombardier CRJ900 mit zwei GE CF34-8C5 am Heck und T-Leitwerk in der ATPLReady-Lackierung (021 Flugzeugkunde und 081 Aerodynamik; Dejan, 22.12.2026). Reiter Parts · Controls · Systems · Flight physics · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/crj900](https://djsunji.github.io/3dshizzl/crj900/)

- Parts und Controls: Bauteile ein- und ausblenden, Röntgen, Struktur, Rumpfschnitte, Cockpit mit sechs Bildschirmen, Kabine mit 88 Sitzen; Flugphasen, Fahrwerk, Türen mit Fluggasttreppe, Vorflügel und Klappen 0 bis 45, Spoiler, Ruder, Höhenflossentrimmung, Schubumkehr, APU und Air-Driven Generator (ADG)
- Systems: 21 ATA-Kapitel mit Erklärung, Ablauf, Cockpit und Prüfungswissen; Knöpfe zeigen den Vorgang am Modell (drei Hydrauliksysteme, ADG nach Ausfall aller Generatoren, Triebwerksstart mit Zapfluft)
- Flight physics: 13 Lektionen am fliegenden Flugzeug, neu mit Stick Shaker und Stick Pusher und mit dem Deep Stall des T-Leitwerks
- Der Weiter-Knopf liegt in allen Reitern fest unten, am Handy über der Reiterleiste

### Bauen und prüfen

```sh
crj900/src/build.sh
node crj900/src/pruefen.js
```

`build.sh` fügt `crj900/src/js/*.js` zu `crj900/crj900.js` zusammen und setzt `shell.html` in den gemeinsamen Rahmen. `pruefen.js` vergleicht Abmessungen mit den Unterlagen und die Flugphysik mit den Aussagen der Lektionen. Die Seite lädt three.js r128.

### Hinweis

Lehrmodell, kein offizielles Material von Bombardier, MHI RJ oder GE Aerospace und nicht für operative Zwecke. Hauptmasse, Türen und Bodenwinkel nach dem Airport Planning Manual CSP C-020, Lage der MAC, Grenzen und Kraftstoff nach dem EASA-Datenblatt. Die Konturen zwischen den bemassten Punkten, das Innere des Triebwerks, die Leitungsführung und die Geräteorte sind angenähert. Die Flugphysik rechnet mit gerundeten Lehrwerten; der Winkel von rund 20° für den Nachlauf am Leitwerk folgt aus der Geometrie des Modells.

## Lockheed U-2A: Spionageflugzeug für 70 000 ft

`u-2a/` (auf Englisch) zeigt die Lockheed U-2A von aussen bis zur Turbine: langer, schmaler Flügel, abnehmbares Heck, zwei Fahrwerksbeine hintereinander, Stützräder (Pogos), J57-Triebwerk, Tanks, Seilsteuerung, Druckanzug, Kamera und Driftvisier (081 Aerodynamik, 033 Flugleistung, 021 Flugzeugkunde, dazu 040, 050, 061, 010; Dejan, 22.12.2026). Reiter Lessons · Parts · Fly · View · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/u-2a](https://djsunji.github.io/3dshizzl/u-2a/)

- 53 Bauteile zum Antippen, Ausblenden und Durchsichtigmachen; Heck abnehmen, Triebwerk aufschneiden
- «Coffin corner»: Überziehgeschwindigkeit und Mach-Schütteln laufen mit der Höhe zusammen, mit Kurvenlage und Masse
- Böenentlastung, Reisesteigflug über Stunden, Gleitflug nach Triebwerksausfall aus 70 000 ft
- Start mit abfallenden Pogos, Bodeneffekt, Landung mit Begleitauto und Ausrollen auf die Flügelkufe
- Gekrümmte Erde und dunkler Himmel in der Stratosphäre; die Wolkenfelder darunter sind Volumenwolken
- Kabine und Druckanzug beim Druckverlust, Kamera mit sieben Stellungen, Abdrift durch Seitenwind
- 22 Lektionen, je mit Erklärung, Knöpfen, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `u-2a/src/`: `page.html` und `js/` (`00-rechnen.js` Rechenkern, auch mit `node` prüfbar; `05-grundlagen.js`; `07-flugplatz.js` Vorfeld, Piste, Erde von oben; `10-zelle.js`; `12-fluegel.js` biegsamer Flügel; `15-cockpit.js`; `17-fahrwerk.js`; `18-boden.js` Begleitauto und Anlasswagen; `25-triebwerk.js`; `30-systeme.js`; `40-texte.js`; `45-lektionen.js`; `50-lauf.js`; `55-pfeile.js`; `60-bedienung.js`; `70-start.js`). Der Aufbau folgt der F/A-18C (`fa-18c/`).

```sh
node u-2a/src/build.js
node u-2a/src/pruefen.js
```

`build.js` fügt alles zu `u-2a/index.html` zusammen und nimmt den Rahmen und die Volumenwolken aus `gemeinsam/`. Mit `DEBUG=1` entsteht `debug.html` für automatische Prüfungen; diese Datei gehört nicht ins Repository.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Nach veröffentlichten Angaben (National Museum of the U.S. Air Force, aero-web, Merlin «Unlimited Horizons» der NASA, Wikipedia): Spannweite 80 ft, Länge 49 ft 7 in, Flügelfläche 600 sq ft, Streckung 10,67, Auslegung auf 2,5 g, 1335 US gal Kraftstoff, Schub rund 11 000 lbf. Es lag kein Dreiseitenriss vor: Die Umrisse sind aus diesen Massen und nach Beschreibungen angenähert. Ebenfalls angenähert oder als Lehrwerte gewählt sind Auftriebs- und Widerstandskurven, Grenzen für Überziehen und Mach-Schütteln, Massen und Zeiten der Flüge, das Innere des Triebwerks, Leitungen, Cockpit, Kamera und Geräteplätze. Die Landschaft ist erfunden.

## Boeing 777-9, Lehrmodell des längsten Verkehrsflugzeugs

`b777-9/` ist ein interaktives 3D-Modell der Boeing 777-9 (777X) mit zwei GE9X in der Lackierung «Horizont» von ATPLReady. Die Seite ist noch auf Deutsch und hat noch ihr eigenes Menü, nicht den gemeinsamen Rahmen.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/b777-9](https://djsunji.github.io/3dshizzl/b777-9/)

- Zwei Modi: Modell (Bauteile ein- und ausblenden, Röntgen, Struktur, Schnitte längs, oben offen und quer, Cockpit, Pilotensicht, Kabine, Flugphasen, Fahrwerk und Türen, Klappenhebel, Hydraulik L, C und R, RAT, APU, Grössenvergleich mit dem A321neo) und Rundgang (9 Stationen: Masse, Winglets, CFK-Flügel, GE9X, Hochauftrieb mit Drooped Spoilers, Sechsrad-Hauptfahrwerk, Cockpit, Kabine und Fracht, Systeme im Überblick)
- Rumpf, Flügelgrundriss, Triebwerkslage, Fahrwerk und Leitwerke sind über die Zeichnungen im Boeing-Dokument «777-9 Airplane Characteristics for Airport Planning» (D6-86073 Rev G) gelegt und decken sich in allen drei Ansichten auf Strichbreite; wo Zeichnung und Masszahl sich widersprechen, gilt die Masszahl
- Cockpitscheiben an einem Boeing-Foto der N779XW eingemessen (Kamerapose aus Türen und Bugrad, Restfehler 1,6 Pixel); jede Scheibe ist eine ebene Platte mit geraden Kanten, die Haut läuft darum herum in die runde Nase über
- Auf Wunsch von Dejan (15.12.2026, am 22.12.2026 bestätigt) feste Winglets statt der klappbaren Flügelspitzen der Serie: Spannweite rund 68,2 m statt 71,75 m (geklappt 64,85 m); die Texte weisen darauf hin
- Seit dem 22.12.2026: Der Flügel biegt sich im Flug nach oben (Vertex-Shader, `ANIM.flex.value` 0 bis 1, im Auszug für andere Seiten 0), fünf statt vier Klappenschienen-Verkleidungen je Seite und das Wirbelblech der Gondel nur auf der Rumpfseite (an Fotos der N779XW geprüft), Weiter-Leiste im Rundgang immer sichtbar
- Standplatz frei nach dem Flughafen Zürich

### Bauen

```sh
b777-9/src/build.sh
```

fügt `b777-9/src/js/*.js` zu `b777-9/b777.js` zusammen und kopiert `shell.html` nach `index.html`. Die Seite lädt three.js r128.

### Hinweis

Lehrmodell, kein offizielles Material von Boeing oder GE Aerospace und nicht für operative Zwecke. Leitungsführung und Geräteorte sind schematisch, das Cockpit innen ist vereinfacht. Die Gondelmitte liegt nach Mass bei 10,64 m seitlich, die Zeichnung zeigt rund 10,8 m.

## Airbus A350-900, Lehrmodell des CFK-Langstreckenflugzeugs

`a350-900/` ist ein interaktives 3D-Modell der Airbus A350-900 (A350 XWB) mit zwei Rolls-Royce Trent XWB in der Lackierung «Horizont» von ATPLReady. Die Seite ist noch auf Deutsch und hat noch ihr eigenes Menü, nicht den gemeinsamen Rahmen.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/a350-900](https://djsunji.github.io/3dshizzl/a350-900/)

- Zwei Modi: Modell (Bauteile ein- und ausblenden, Röntgen, Struktur, Schnitte längs, oben offen und quer, Cockpit, Pilotensicht, Kabine 3-3-3, Flugphasen, Fahrwerk und Türen, Klappenhebel 0 bis FULL mit Droop Nose, Vorflügeln und Klappen, Speedbrake und Bodenspoiler, Sidestick und Pedale, Schubumkehr, Hydraulik Grün und Gelb mit 5000 psi, Kraftstoff, Elektrik, Zapfluft und Klima, Enteisung, RAT, APU, Grössenvergleich mit dem A321neo) und Rundgang (10 Stationen: Masse, Bug mit der schwarzen Maske, CFK-Flügel, hochgebogene Flügelspitze, Trent XWB, Hochauftrieb, Vierrad-Hauptfahrwerk, Cockpit mit Sidesticks und Steuergesetzen, Kabine und Fracht, Systeme 2H/2E)
- Rumpf, Türen, Fenster, Flügelgrundriss, Triebwerkslage, Fahrwerk und Leitwerke sind über die Seiten-, Drauf- und Vorderansicht im Airbus-Dokument «A350 Aircraft Characteristics, Airport and Maintenance Planning» gelegt (Masse, Türpositionen und Bodenfreiheiten aus demselben Dokument)
- Cockpitscheiben und schwarze Maske sind an einem Airbus-Foto von vorn eingemessen und an einem Airbus-Rendering von der Seite nachgeprüft (Restabweichung 1 bis 2 cm); die Nase folgt der Airbus-Zeichnung mit runder Spitze und ist leicht an die Renderings angeglichen, die Lage der Spitze kommt aus der Masstabelle des Dokuments
- Standplatz frei nach dem Flughafen Zürich

### Bauen

```sh
a350-900/src/build.sh
```

fügt `a350-900/src/js/*.js` zu `a350-900/a350.js` zusammen und kopiert `shell.html` nach `index.html`. Die Seite lädt three.js r128.

### Hinweis

Lehrmodell, kein offizielles Material von Airbus oder Rolls-Royce und nicht für operative Zwecke. Leitungsführung und Geräteorte sind schematisch, das Cockpit innen ist vereinfacht, die Klappenstellungen sind vereinfachte Werte. Die Airbus-Renderings zeigen die Radomspitze rund 0,2 m weiter hinten und 0,15 m höher als die Masstabelle; das Modell folgt der Tabelle.

## Wetter-Apps, Flugwetter in Lektionen

Zehn Apps für das Fach 050 Meteorologie zeigen Wetter in 3D. Die Grundlagen stehen in einer App, fünf europäische Lokalwinde auf echtem Gelände und vier grosse Wettersysteme haben je eine eigene, ausführlichere App. Lektionen führen Schritt für Schritt durchs Modell und enden mit Prüfungsfragen, zusammen 51 Lektionen mit 340 Schritten und 340 Fragen. Alle Apps teilen sich einen Wetterkern (`gemeinsam/wetter/`) und verlinken sich gegenseitig im Reiter «Info» unter «More weather models». Sie sind auf Englisch; die deutsche Fassung öffnet sich mit `#de` in der Adresse.

| App | Inhalt | Lektionen, Schritte, Fragen |
|---|---|---|
| [Grundlagen](https://djsunji.github.io/3dshizzl/wettersystem/) (`wettersystem/`) | Tief, Hoch, Fronten, Gewitter, Föhn, Jetstream, Vereisung, Briefing | 13, 58, 74 |
| [Föhn](https://djsunji.github.io/3dshizzl/foehn/) (`foehn/`) | Südföhn, Nordföhn, Leewellen und Rotoren über den Alpen | 4, 25, 21 |
| [Bise](https://djsunji.github.io/3dshizzl/bise/) (`bise/`) | Kalter Nordostwind zwischen Jura und Alpen, Hochnebel unter der Inversion | 4, 31, 32 |
| [Mistral & Tramontane](https://djsunji.github.io/3dshizzl/mistral/) (`mistral/`) | Kalter Nordwind durchs Rhonetal, Tramontane und Genuatief | 4, 26, 21 |
| [Bora](https://djsunji.github.io/3dshizzl/bora/) (`bora/`) | Kalter Fallwind an der Adria: Jugo, Bora scura und Bora chiara | 4, 28, 24 |
| [Scirocco](https://djsunji.github.io/3dshizzl/scirocco/) (`scirocco/`) | Heisser Wind aus der Sahara: Ghibli, Saharastaub und Föhn in Palermo | 4, 28, 25 |
| [Hurrikan](https://djsunji.github.io/3dshizzl/hurrikan/) (`hurrikan/`) | Tropische Wirbelstürme: Lebenslauf, Weltkarte, Fliegerei | 5, 40, 40 |
| [Monsun & ITCZ](https://djsunji.github.io/3dshizzl/monsun/) (`monsun/`) | ITCZ, Passate, Monsune der Welt und der Monsun in Südasien | 4, 34, 32 |
| [Superzelle](https://djsunji.github.io/3dshizzl/superzelle/) (`superzelle/`) | Superzelle, Hagel, Tornado, Microburst und Windscherung | 5, 39, 40 |
| [Polartief](https://djsunji.github.io/3dshizzl/polartief/) (`polartief/`) | Kaltluftausbruch, Polartief und Landfall in Nordnorwegen, Arktiskarte mit Meereis, Fliegen bei Polartiefen | 4, 31, 31 |

### Was alle Wetter-Apps können

- Lektionen: Jeder Schritt stellt das Modell passend ein, wählt den Zeitpunkt und hebt die besprochenen Stellen hervor. Ein Quiz ist ab 75 % bestanden, der Fortschritt bleibt im Browser gespeichert; die bestandenen Lektionen zeigt auch die Startseite (`ar-lessons:<app>`)
- Zeitleiste (ausser in den Grundlagen): abspielen, Schieber oder Stadium wählen; Leertaste spielt ab, die Pfeiltasten springen von Stadium zu Stadium
- «Info»: Themen zum Nachschlagen mit Gefahren, Faustregeln und Codes, ein Klick fliegt zur passenden Ansicht; darunter die Legende und die Links zu den anderen Wetter-Apps
- «Parts»: alle Teile des Modells einzeln ein- und ausblenden
- «View»: Ansichten, Höhe überhöhen, Querschnitte, realistische Wolken mit Licht und Schatten oder einfache Wolken für schwächere Geräte
- «Hide menu» (Taste M): Das Modell füllt das ganze Bild, in einer Lektion bleibt unten eine Leiste zum Blättern (Pfeiltasten). Vollbild mit Taste F, wo der Browser es erlaubt
- Englisch, mit `#de` in der Adresse Deutsch; hell oder dunkel nach der Einstellung des Geräts, eigenes Layout fürs Handy
- Die Adresse merkt sich Sprache und Stelle, Links führen also direkt zu einem Schritt, zum Beispiel `#de,l-foehn.2` zu Schritt 2 der Föhn-Lektion in den Grundlagen, `#en,t-jet` zum Thema Jetstream auf Englisch oder `#de,hur-auge` (in `hurrikan/`) zum Schnitt durchs Auge. Alte Links auf die Szenen, die früher in den Grundlagen lagen, führen in die neue App weiter

Ziehen dreht, Mausrad oder zwei Finger zoomen, Rechtsklick verschiebt. Ein Klick auf eine Wolke, eine Front oder eine Beschriftung öffnet die Erklärung dazu.

### Grundlagen

`wettersystem/` zeigt eine Wetterlage über Westeuropa und den Alpen: Tief mit Warm-, Kalt- und Okklusionsfront, zwei Hochdruckgebiete, eine Gewitterzelle, Südföhn, Jetstream mit CAT, Tropopause und Nullgradgrenze.

- 13 Lektionen: Das Modell lesen, Atmosphäre und Höhenmesser, Druck und Wind, Tief und Polarfront, Warmfront, Kaltfront, Okklusion, Hoch und Nebel, Gewitter, Föhn und Leewellen, Jetstream und CAT, Vereisung, Flugwetter-Briefing mit METAR und TAF
- Querschnitte durch die Kaltfront (West–Ost), senkrecht zur Warmfront und durch den Föhn (Nord–Süd)
- «Info»: 14 Themen, geordnet nach Grundlagen, Druckgebilden, Fronten, Gefahren und Höhenwetter, mit Föhn-Rechner. Die Legende zeigt Frontsymbole, Farben im Modell, Wolken, METAR- und TAF-Codes, SIGMET und Significant Weather Chart, GAFOR und ISA-Tabelle

### Europäische Lokalwinde

Föhn, Bise, Mistral & Tramontane, Bora und Scirocco spielen auf echtem Gelände aus Höhendaten. Eine Zeitleiste zeigt die Lage über 60 bis 72 Stunden. Wolken, Niederschlag, Strömung, Isobaren und Böen ändern sich mit der Zeit, ebenso die METAR der Flugplätze im Bild. Jede App hat Schnitte durchs Gelände, eine Bodenkarte, ein Satellitenbild und vier Lektionen, die letzte davon übers Fliegen in dieser Lage.

- Föhn (60 Stunden): Südföhn mit Stau im Tessin, Föhnmauer am Alpenkamm und Föhnsturm im Reusstal, Leewellen, Lenticularis und Rotoren, danach Nordföhn. Schnitt Reusstal–Gotthard–Tessin, METAR von Zürich, Emmen, Buochs, Meiringen, St. Gallen-Altenrhein, Lugano, Locarno und Samedan
- Bise (72 Stunden): Kaltfront, Bise noire mit Hochnebel, Bisensturm am Genfersee, Düse zwischen Jura und Alpen, Hochnebel unter der Inversion und Nebel am Schluss. Der Druckunterschied Güttingen–Genf in der Zeitleiste zeigt die Stärke der Bise. Schnitte Jura–Mittelland–Alpen und La Dôle–Genf–Salève
- Mistral & Tramontane (72 Stunden): Kaltluft aus Norden schiesst durchs Rhonetal, die Tramontane durch die Lücke bei Carcassonne, im Lee der Alpen entsteht das Genuatief. Schnitte Lyon–Rhonetal–Meer und quer bei Montélimar, dazu Korsika und Bonifacio
- Bora (60 Stunden): Jugo mit Bora scura, dann Bora chiara. Die kalte Luft stürzt über den Velebit, bei Senj mit Böen-Pulsationen. Kvarner mit Rijeka und Krk, Triest und Karst, Schnitte bei Senj und von der Lika nach Maslenica
- Scirocco (72 Stunden): Ein Tief im Lee des Atlas zieht über Tunesien zum Balkan. Ghibli in Libyen, Saharastaub mit schlechter Sicht, Föhn in Palermo, dazu Sizilien, Malta und die Salzseen der Wüste. Schnitte Tripolis–Palermo und an der Küste Libyens

### Grosse Wettersysteme

Hurrikan, Monsun, Superzelle und Polartief zeigen, wie ein Wettersystem entsteht, lebt und sich auflöst. Hurrikan und Monsun haben zusätzlich eine Weltkarte, das Polartief eine Arktiskarte; beide laufen durchs Jahr.

- Hurrikan: Weltkarte der Wirbelsturmgebiete mit Meerestemperatur, typischen Zugbahnen, Namen und Jahreszeiten. Ein Hurrikan über zehn Tage, von der tropischen Welle über Kategorie 5 mit Auge, Hot Towers und Augenwand-Ersatz bis zum Landfall mit Sturmflut. Schnitt durchs Auge, Windradien und gefährlicher Halbkreis, Meerestemperatur mit kalter Spur und die Gefahren fürs Fliegen im Schnitt
- Monsun & ITCZ: Weltkarte mit ITCZ, Passaten und den Monsunen der Welt durch das Jahr, mit Harmattan, Meiyu und Baiu, dem Monsun in Nordaustralien und in Nordamerika, dazu AF447 an der ITCZ. Der Monsun in Südasien vom 1. April bis 31. Dezember nach den Normaldaten des indischen Wetterdienstes, mit Hitzetief, Somali-Jet, Tropischem Ostjet, Onset in Kerala, Vorstoss, Monsuntief, Pause, Rückzug, Nordostmonsun und Winternebel. Schnitte über die Westghats und quer durch Indien
- Superzelle: zweieinhalb Stunden von Cumulus und Zellteilung über Mesozyklone, Wandwolke und Hakenecho bis zum Tornado mit Seilstadium, zweiter Mesozyklone und verwaistem Amboss. Radarbild, Schnitt durch den Aufwind und der Weg eines Hagelkorns. Dazu ein Microburst im Anflug: drei gleiche Flugzeuge fliegen hinein, eines ohne Reaktion, eines mit Durchstart bei der Windscherwarnung und eines mit frühem Durchstart bei der Vorwarnung des Wetterradars. Die Zeitleiste zeigt Fahrt, Höhe, Sinkrate, Gegen- oder Rückenwind und Abwind des Flugzeugs, das bei der Warnung durchstartet
- Polartief: 36 Stunden über der Barentssee, vom Kaltluftausbruch mit Seerauch, Wolkenstrassen und offenen Zellen über Komma-Wolke und Auge bis zum Landfall in Troms. METAR von sieben Flugplätzen in Nordnorwegen, aus dem Modell berechnet. Arktiskarte in polarstereografischer Projektion mit Meereis und mittlerer Eiskante (NOAA/NSIDC, 1991–2020), Meerestemperatur, Kaltluftausbrüchen, Meeresströmungen und den Gebieten der Polartiefe im Nordatlantik und Nordpazifik mit ihrer Saison nach der Klimatologie von Stoll et al. (2022); dazu typische Zugbahnen und Flugplätze rund um die Arktis

### Öffnen

Am einfachsten über GitHub Pages (Links oben). Lokal genügt es, `<app>/index.html` im Browser zu öffnen. Die Seiten laden three.js (r147) und die Schriften aus dem Netz, brauchen also eine Internetverbindung, aber keinen eigenen Server.

### Bauen

Der Wetterkern liegt in `gemeinsam/wetter/`: `page.html` (Seite, Layout und Stil), `boot.js` (Sprachwahl und englische Texte der Seite), `js/` mit dem Code in Teilen (Grundlagen, Renderer und Kamera, Volumenwolken, Szenen mit Zeitleiste, Bedienung) und `extra/` mit Bausteinen, die nur einige Apps brauchen (Lokalwinde, Weltkarte). Jede App hat in `<app>/src/` ihre `app.json` (Titel, Untertitel, Quellen, Link-Kachel), die Legende und in `js/` ihre Themen, Lektionen und Szenen. Die englischen Texte der Themen und Lektionen stehen in eigenen Dateien neben den deutschen.

```sh
node gemeinsam/wetter/build.js            # alle Wetter-Apps
node gemeinsam/wetter/build.js foehn bise # nur diese
```

fügt alles zu `<app>/index.html` zusammen. Mit `DEBUG=1` entsteht stattdessen `debug.html` mit Zugängen für Tests; diese Datei gehört nicht ins Repository. Mit `OUT=<Ordner>` landen die Seiten in einem anderen Ordner. Eine neue App braucht ausser ihrem Ordner einen Eintrag in der Reihenfolge oben in `build.js`; danach alle Apps neu bauen, damit die Links stimmen.

Die Daten erzeugen vier Skripte in `gemeinsam/wetter/daten/`:

- `node gemeinsam/wetter/daten/gelaende.js [app …]`: Gelände der Lokalwinde aus den AWS Terrain Tiles (aus SRTM, GMTED und ETOPO) und Seen aus Natural Earth, nach `<app>/src/js/54-gelaende.js`
- `node gemeinsam/wetter/daten/kueste.js [app …]`: Küsten der Monsun- und der Polartief-Szene aus den Landflächen des Navigationsglobus (Natural Earth), nach `<app>/src/js/54-kueste.js`
- `python3 gemeinsam/wetter/daten/welt.py`: Weltkarte mit Meerestemperatur (NOAA OISST v2.1, 1991–2018), Niederschlag (GPCP v2.3, 1991–2020), Relief und Küsten, nach `gemeinsam/wetter/extra/57-weltdaten.js`; braucht numpy und h5py
- `python3 gemeinsam/wetter/daten/arktis.py`: Arktiskarte mit Meereis (NOAA/NSIDC Climate Data Record G02202 v4, 1991–2020), Meerestemperatur, Relief und Küsten in polarstereografischer Projektion, nach `polartief/src/js/57-arktisdaten.js`; nutzt die Hilfen und die Meerestemperatur von `welt.py` und braucht numpy und h5py

### Hinweis

Schematische Lernmodelle, nicht für Flugvorbereitung oder Flugwetterberatung. Die Wetterlagen sind erfunden oder idealisiert, Abstände und Höhen vereinfacht und die Höhe ist stark überhöht dargestellt. Werte und Faustregeln folgen der ICAO-Standardatmosphäre (Doc 7488), den Lernzielen der EASA für das Fach 050 und den Angaben der FAA (AC 00-24C zu Gewittern, AC 00-30C zur CAT, AC 00-54 zur Windscherung). Die Lokalwinde stützen sich auf MeteoSchweiz, Météo-France, EUMETrain und SKYbrary, der Hurrikan auf die Saffir-Simpson-Skala und die Klimatologie des NHC und der NOAA, der Monsun auf die Normaldaten des India Meteorological Department, die Superzelle auf das Modell von Lemon und Doswell, der Microburst auf Oseguera und Bowles (NASA TM-100632), das Polartief auf die European Polar Low Working Group, EUMETrain und die Klimatologie von Stoll et al. (2022), die Arktiskarte auf den Meereis-Datensatz von NOAA und NSIDC. Die Quellen jeder App stehen in ihrem Reiter «Info». Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Luftraum Zürich, Luftraumstruktur und Klassen

`luftraum/` (Seitentitel «Airspace Structure & Classes», auf Englisch) zeigt den echten Luftraum um den Flughafen Zürich für die Fächer 010 Air Law und 090 Communications: Kontrollzonen, Nahkontrollbezirk (TMA) und die Klassen C, D, E und G über echtem Gelände.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/luftraum](https://djsunji.github.io/3dshizzl/luftraum/)

- Gebiet 140 × 96 km von Olten bis St. Gallen, Gelände (250-m-Raster) und Luftbild SWISSIMAGE von swisstopo. Die Höhen sind überhöht: vierfach in den 3D-Ansichten, zehnfach in den Querschnitten (Regler im Reiter View)
- Lufträume aus den Geodaten des BAZL: CTR Zürich (D, GND bis 4500 ft), TMA Zürich (C) mit 17 Sektoren bis FL100, CTR und TMA Dübendorf (D, militärisch), dazu G bis 2000 ft über Grund, E darüber bis FL100 und C über FL100 (Swiss Radar)
- 15 Lektionen in vier Gruppen, je mit Erklärung, «Exam tip» und Frage: Aufbau und Klassen, rund um Zürich (CTR, TMA, E, G, über FL100, Dübendorf und HX-Sektoren), nahe am Boden (die Enge unter TMA 1) und Durchfliegen (VMC-Minima, 250 kt, drei Flüge)
- Querschnitt wie im Lehrbuch: die südliche oder östliche Hälfte weg, fester Boden im Schnitt, jede Klasse farbig mit Unter- und Obergrenze beschriftet, Höhenskala, Hintergrund im Dunst
- Drei Flüge (Reiter Fly): VFR von Fricktal-Schupfart nach Schaffhausen unter der TMA durch, IFR-Abflug Piste 32 und ILS-Anflug Piste 14. Eine Anzeige nennt an jeder Stelle Klasse, Höhe über Meer und über Grund, Freigabe, Funk, Transponder, Tempo, VMC oder Staffelung und die zuständige Stelle. Um den VFR-Flug zeigt ein Zylinder die Abstände von 1500 m und 1000 ft zu Wolken
- Schönwetter-Cumuli mit flacher Unterseite und Schatten am Boden, Himmel mit Sonne, bei dunkler Seite Nacht
- Reiter Airspace: alle Lufträume mit Grenzen, einzeln ein- und ausblenden; ein Klick zeigt die Regeln der Klasse

Ziehen dreht, Mausrad oder zwei Finger zoomen, Rechtsklick verschiebt. Ein Klick auf einen Luftraum zeigt seine Grenzen und Regeln.

### Öffnen

Am einfachsten über GitHub Pages (Link oben). Lokal braucht die Seite einen kleinen Webserver (zum Beispiel `python3 -m http.server` im Hauptordner), weil sie die Luftbilder als Dateien lädt. three.js (r147) und die Schriften kommen aus dem Netz.

### Bauen

Die Quellen liegen in `luftraum/src/`: `page.html` (Seite, Layout und Stil) und `main.js` (der Code).

```sh
node luftraum/src/build.js
```

fügt alles zu `luftraum/index.html` zusammen. Die Daten daneben (`zh-data.js` mit Lufträumen, Gelände und Flugplätzen, `zh-aerial.webp` und `zh-airport.webp`) entstehen mit den Python-Skripten in `luftraum/werkzeug/` aus den Geodaten des Bundes (geo.admin.ch): `fetch_dem.py` holt das Gelände, `compose.py`, `compose2.py` und `harmonize.py` setzen das Luftbild zusammen, `daten.py` schreibt `zh-data.js`.

### Hinweis

Lernmodell, nicht für die Flugvorbereitung. Massgebend sind die Luftfahrtkarte und das AIP der Schweiz. Seitliche Grenzen nach den Geodaten des BAZL, Höhen nach der Verfügung des BAZL vom 17.12.2025 und der AIC 001/2025 B: Die TMA Zürich reicht bis FL100 (die Geodaten nennen noch FL195). Regeln nach SERA (Verordnung (EU) Nr. 923/2012, Anhang 4 und SERA.5001) und ICAO Annex 11. Gelände und Luftbild © swisstopo. Die Flugwege sind Beispiele, keine veröffentlichten Verfahren. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Flugprofil Zürich–Lissabon, Steigflug, Reiseflug und Sinkflug

`flugprofil/` (Seitentitel «Flight Profile: Climb, Cruise & Descent», auf Englisch) zeigt einen typischen Linienflug von Zürich nach Lissabon mit dem Airbus A321neo für die Fächer 033 Flight Planning & Monitoring und 032 Performance: das senkrechte Flugprofil über echtem Gelände, mit Geschwindigkeiten, Treibstoff und Massen an jeder Stelle der Strecke.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/flugprofil](https://djsunji.github.io/3dshizzl/flugprofil/)

- Strecke auf dem Grosskreis von LSZH nach LPPT, 931 NM, Anfangskurs 242° rechtweisend. Gelände aus den offenen AWS Terrain Tiles (0,5-km-Raster entlang der Strecke) mit den Farben der Blue Marble und Schummerung, rundum eine Europakarte. Die Höhen sind in allen Ansichten fest fünffach überhöht (Dejan, 13.12.2026: ohne Regler), in der Ansicht «Aircraft» nahe am Boden ohne Überhöhung
- Die Bahn ist nach Phase gefärbt (Climb grün, Cruise blau, Descent orange, Approach rot), darunter ein Vorhang bis zum Boden. Marken für FL100, Crossover, Top of climb, Step climb, Top of descent und Gleitweg; im Profil Flugflächen, Tropopause und Meilen
- Das Flugzeug ist das A321neo-Aussenmodell aus `a321neo/` in ATPLReady-Bemalung. Fahrwerk und Klappen folgen der Flugphase: nach dem Start Fahrwerk ein, Klappen bis etwa 3000 ft über Platz ein; im Anflug Klappen in Stufen, Fahrwerk bei etwa 2000 ft aus, Landung mit voll ausgefahrenen Klappen
- Pisten in echter Lage und Grösse (OurAirports, Dezember 2026): Start auf Piste 28 in Zürich, 1,5 NM geradeaus, dann Linkskurve auf die Strecke; Landung auf Piste 20 in Lissabon (Schwelle 597 m versetzt) über den Endanflug auf dem Gleitweg. Markierungen und Befeuerung nach ICAO Annex 14, vereinfacht: Schwelle, Ziffern, Zielpunkt, Aufsetzzone, Achse, Rand-, Achsen-, Aufsetzzonen- und Anflugbefeuerung, PAPI (Farben nach dem Höhenwinkel des Flugzeugs). In der Ansicht «Aircraft» ist bis 1000 ft über dem Platz alles in echter Grösse; bis 15 000 ft wächst die Darstellung stetig in die Reiseflug-Ansicht
- 10 Lektionen in drei Gruppen, je mit Erklärung, «Exam tip» und Frage: der Flug (Profil lesen, Start und Steigflug bis FL100, erst CAS dann Mach mit Crossover, Top of climb und Reiseflughöhe, Step climb), die Ankunft (Top of descent mit 3 NM pro 1000 ft, erst Mach dann CAS, Anflug und Landung) und Treibstoff (Treibstoffplan, Treibstoff und Masse unterwegs). In den Lektionen zu Start und Landung spielen die Knöpfe «Watch the take-off» und «Watch the landing» den Abschnitt in der Ansicht «Aircraft» ab
- Reiter Flight: Abspielen oder Schieberegler über die ganze Strecke, Verlauf von Höhe und Treibstoff, Liste der Phasen. Eine Anzeige oben rechts nennt Phase, Fläche oder Höhe, Mach, CAS und Grundgeschwindigkeit (die gerade geflogene hervorgehoben), Strecke, Zeit, Treibstoff und Masse
- Reiter Fuel: Treibstoffplan wie auf einem Operational Flight Plan (Taxi, Trip, Contingency, Alternate Porto, Final reserve, Extra) und die Massen ZFM, TOM und LM
- Ansichten: Overview (schräg über die ganze Strecke), Profile (von der Seite, Schnitt durchs Gelände), From above und Aircraft (Kamera fliegt hinter dem Flugzeug mit). Am Handy eigene Blickwinkel, bei dunkler Seite Nacht

Ziehen dreht, Mausrad oder zwei Finger zoomen, Rechtsklick verschiebt.

### Öffnen

Am einfachsten über GitHub Pages (Link oben). Lokal braucht die Seite einen kleinen Webserver (zum Beispiel `python3 -m http.server` im Hauptordner), weil sie die Geländebilder als Dateien lädt. three.js (r147) und die Schriften kommen aus dem Netz.

### Bauen

Die Quellen liegen in `flugprofil/src/`: `page.html` (Seite und Stil), `base.css` (Bild und Beschriftungen), `main.js` (der Code) und `../../a321neo/src/a321-auszug.js`, das beim Bauen die Aussenhaut des A321neo aus `a321neo/src/js/` ausschneidet.

```sh
node flugprofil/src/build.js
```

fügt alles zu `flugprofil/index.html` zusammen. Ändert sich `e195-e2/index.html`, genügt es, neu zu bauen; fehlt eine der Marken, an denen geschnitten wird, bricht der Bau mit einer Meldung ab.

Die Daten daneben entstehen mit den Python-Skripten in `flugprofil/werkzeug/` (Zwischendateien in `werkzeug/out/`, nicht im Repo):

```sh
cd flugprofil/werkzeug
python3 korridor.py 47.4647 8.5492 38.7742 -9.1342 150 150 260 0.5 8 out/strip
python3 korridor.py 47.4647 8.5492 38.7742 -9.1342 700 700 1000 2 6 out/map
python3 relief.py ../../navigationsglobus/earth.webp ..
python3 profil.py
```

`korridor.py` holt das Gelände entlang der Strecke und rundum, `relief.py` malt `fp-relief.webp` und `fp-map.webp`, `profil.py` rechnet das Flugprofil (Höhen, Geschwindigkeiten, Zeiten, Treibstoff, Massen) und schreibt `fp-data.js`.

### Hinweis

Lernmodell mit typischen, gerundeten Werten für einen Airbus A321neo, nicht aus einem Flughandbuch und nicht für die Flugplanung. Grenzwerte nach den Angaben von Airbus (MTOW 97 000 kg, MLW 79 200 kg, höchstens M0.82), Leermasse und Reisemach (M0.78) nach öffentlichen Angaben; Verbrauch, Steig- und Sinkraten sind plausibel gerechnet. Treibstoffregeln nach Verordnung (EU) Nr. 965/2012 in der Fassung 2021/1296 (CAT.OP.MPA.181), Halbkreisregel nach SERA.5015 und ICAO Annex 2. Das Profil folgt der geraden Linie zwischen den Flughäfen; echte Abflug- und Anflugwege, Luftstrassen und Pisten sind nicht dargestellt. Gelände: AWS Terrain Tiles (Mapzen, aus SRTM, GMTED und ETOPO1), Farben: NASA Blue Marble. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Flugplan, NOTAM und Slots (Flight Plan, NOTAM & Slots)

`flugplan/` (Seitentitel «Flight Plan, NOTAM & Slots», auf Englisch) verfolgt einen Flug von Zürich nach Lissabon von der Flugplanaufgabe bis zur Landung, für 033 Flight Planning (Dejan, 22.12.2026). Reiter Lessons · Form · NOTAM · Slots · Flight · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/flugplan](https://djsunji.github.io/3dshizzl/flugplan/)

- Reiter Form: das ICAO-Formular des Flugs RDY418 (A321neo). Ein Feld antippen zeigt, was es beschreibt, am Flugzeug oder auf der Strecke; darunter die FPL-Meldung. «Find the mistake»: sieben Pläne mit je einem Fehler, mit der Angabe, ob IFPS ihn merkt
- Reiter NOTAM: zehn NOTAM im Originalformat, die Q-Zeile jeweils als Zylinder in richtiger Lage und Höhe. Für jede das Urteil nach Ort, Zeit und Höhe, für die eingereichte Route und die direkte Linie
- Reiter Slots: ein überlasteter Sektor als Glaskörper mit dem Verkehr darin. Kapazität, Regulierung und Streichungen einstellen, die Slotliste rechnet CTOT, Fenster (−5/+10 min) und TSAT aus. Vergleich von Warten, südlichem Umweg und tieferer Flugfläche
- Reiter Flight: der ganze Tag in UTC auf dem Vorfeld und über der Karte, von FPL, ACK, SAM, REA und SRM über Pushback, Rollen und Start im Slotfenster bis zur Landung
- 21 Lektionen in vier Gruppen, je mit Erklärung, «Try it», «Exam tip» und Frage

### Bauen

Die Quellen liegen in `flugplan/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Strecke, Flugplan, NOTAM und Slotliste, auch mit `node` prüfbar; `06-hoehen.js` Geländehöhen, erzeugt; `10-basis.js`; `20-szene.js`; `30-karte.js`; `32-notam.js`; `34-sektor.js`; `40-vorfeld.js`; `43-acker.js`; `45-umgebung.js`; `46-ablauf.js` Tagesablauf am Boden; `50-anzeige.js`; `60-lektionen.js`; `70-start.js` Zeit, Kameras, Bedienung).

```sh
node flugplan/src/build.js
```

`build.js` fügt alles zu `flugplan/index.html` zusammen und nimmt dazu den Rahmen und die Wolken aus `gemeinsam/` und den A321neo aus `a321neo/`. Das Kartenbild `flugplan/src/karte.webp` (wird eingebettet) und die Höhen rechnet `flugplan/werkzeug/karte.py` aus den Daten von `flugprofil/`. Für automatische Prüfungen gibt es `window.FPLAN`.

### Prüfen

```sh
node flugplan/src/pruefen.js
```

prüft Flugweg und Zeiten, die Flugplanmeldung und jedes Rätsel, Q-Zeilen und Urteile, die Slotliste und die Zahlen in den Lektionen ohne Browser.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Flug, Kennzeichen, NOTAM, Sektor und Verkehr sind erfunden, die Wegpunkte und FIR-Grenzen vereinfacht, die Höhen überhöht. Fristen nach SERA.4001 und SERA.4015, Slots nach den Angaben von EUROCONTROL. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Satellitennavigation, GNSS, DOP und RAIM

`gnss/` (Seitentitel «Satellite Navigation: GNSS, DOP & RAIM», auf Englisch) zeigt die Satellitennavigation im All für das Fach 062 Radio Navigation: Satelliten auf ihren Bahnen, wie der Empfänger die Position findet, wie gut sie ist (DOP) und wie er sich selbst prüft (RAIM), dazu EGNOS und GBAS.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/gnss](https://djsunji.github.io/3dshizzl/gnss/)

- Die Erde mit den 24 GPS-Satelliten auf den Plätzen der Grundkonstellation (6 Bahnebenen A bis F, 55°, 20 200 km), Bahnen nach Ebene gefärbt; Galileo, GLONASS und BeiDou (mit drei geostationären Satelliten) zuschaltbar. Die Zeit läuft (1 min, 10 min oder 1 h pro Sekunde), die Satelliten wandern
- Ein Flugzeug auf FL350 über Zürich ist der Empfänger: Linien zu allen Satelliten in Sicht, Leuchtpunkte für die Signale, gestrichelt grau unter dem Maskenwinkel. Oben rechts laufend Uhrzeit, Zahl der Satelliten, PDOP, HDOP, VDOP und der Zustand von RAIM
- Reiter Sky: Himmelskarte wie im Empfänger (Azimut und Höhenwinkel, Bahnen der nächsten Stunde), alle DOP-Werte, Uhrzeit und Maskenwinkel einstellen, Baro-Aiding, Satelliten einzeln abschalten oder fehlerhaft machen, «Leave only 5», «Poor geometry»
- Positionsbestimmung zum Anschauen: Kugeln um vier Satelliten treffen sich im Flugzeug; mit einem Uhrfehler des Empfängers (bis 1 ms) treffen sie sich nicht mehr, und drei Satelliten allein ergeben eine falsche Position (roter Punkt)
- RAIM als Lehrlogik: ab 6 Messungen Fehler finden und ausschliessen (FDE), mit 5 nur erkennen (Alarm), darunter keine Prüfung; Baro-Aiding zählt als eine Messung mehr. Ein unerkannter Fehler zeigt, wie weit die Position daneben liegt
- Ionosphäre als Schale (50 bis 1000 km) mit den Wegstücken der Signale darin; Kontrollsegment von GPS (Master control station, Bodenantennen, Überwachungsstationen); EGNOS mit Referenzstationen (RIMS), den Zentralen Torrejón und Fucino und den geostationären Satelliten PRN 121 (5° W) und PRN 136 (5° E); GBAS am Flughafen Zürich mit etwa 23 NM
- 12 Lektionen in vier Gruppen, je mit Erklärung, «Exam tip» und Frage: das System (drei Segmente, GPS-Konstellation, vier Systeme, Signale und Navigationsnachricht), die Position (Entfernung messen, vier Satelliten, Maskenwinkel), Genauigkeit und Integrität (DOP, Fehler und Ionosphäre, RAIM) und Ergänzungssysteme (SBAS mit EGNOS, GBAS)
- Ansichten: Overview, Over Europe, From the pole und At the aircraft; am Handy kürzer (Europe, Pole, Aircraft) und eigene Blickwinkel
- Aussehen (Fassung 2, 13.12.2026): Weltraum mit Milchstrasse und Sternen in beiden Farbmustern dunkel (nur die Bedienung folgt hell und dunkel); Erde mit Tag und Nacht nach dem Stand der Sonne, Stadtlichtern auf der Nachtseite, Sonnenglanz auf dem Meer und Atmosphäre; Satelliten mit Solarzellen und Leuchtpunkt in der Systemfarbe, feine Bahnen und eine Leuchtspur hinter jedem Satelliten

Ziehen dreht, Mausrad oder zwei Finger zoomen, Rechtsklick verschiebt. Ein Tipp auf einen Satelliten zeigt Höhenwinkel, Azimut, Entfernung und Laufzeit des Signals.

### Öffnen

Am einfachsten über GitHub Pages (Link oben). Lokal braucht die Seite einen kleinen Webserver (zum Beispiel `python3 -m http.server` im Hauptordner), weil sie das Erdbild aus `navigationsglobus/earth.webp` lädt (dazu `gnss/earth-night.webp` und `gnss/earth-water.webp`). three.js (r147) und die Schriften kommen aus dem Netz.

### Bauen

Die Quellen liegen in `gnss/src/`: `page.html` (Seite und Stil), `base.css` (Bild und Beschriftungen) und `js/` mit dem Code in Teilen (`10-basis.js` Bahnen und Zeit, `20-szene.js` Bild, `30-objekte.js` Satelliten, Flugzeug, Stationen, `40-rechnen.js` Sicht, DOP, RAIM und Kugeln, `50-anzeige.js` Beschriftungen und Anzeigen, `60-lektionen.js`, `70-start.js` Kamera und Bedienung).

```sh
node gnss/src/build.js
```

fügt alles zu `gnss/index.html` zusammen.

Die Nachtseite (Stadtlichter, NASA Black Marble) und die Wassermaske für den Sonnenglanz kommen wie das Tagbild aus dem npm-Paket three-globe:

```sh
python3 -I gnss/src/daten/build_textures.py <three-globe>/example/img gnss
```

### Hinweis

Lernmodell, nicht für die Navigation. GPS-Plätze nach dem GPS SPS Performance Standard (5. Ausgabe, 2020), Galileo, GLONASS und BeiDou nach ihren Nennwerten als Walker-Muster; Kreisbahnen, runde Erde, die Zeit ist ein Wintertag. Die Satelliten stehen also nicht dort, wo die echten heute sind. Bodenstationen von GPS und EGNOS an ungefähren Orten. Die RAIM-Anzeige ist eine vereinfachte Lehrlogik (Zahl der Messungen), kein echter Prüfalgorithmus mit Schutzradien. EGNOS-Satelliten nach dem Stand vom August 2025 (EUSPA), GBAS Zürich nach der Mitteilung des Flughafens Zürich (2013). Erdbild: NASA Blue Marble. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Radar: Primär-, Sekundär- und Wetterradar

`radar/` (Seitentitel «Primary, Secondary & Weather Radar», auf Englisch) zeigt das Radar für das Fach 062 Radio Navigation: wie Puls und Echo die Entfernung geben, das Primär- und das Sekundärradar der Flugsicherung rund um Zürich und das Wetterradar im Bug des A321neo mit Tilt, Gain und Abschattung.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/radar](https://djsunji.github.io/3dshizzl/radar/)

- Gelände und Luftbild rund um Zürich aus dem Luftraum-Modell (swisstopo), Höhen zweifach überhöht (Regler im Reiter View). Eine Radarstation an einem Beispielort auf einem Hügel 10 km nördlich des Flughafens: Antenne mit 15 Umdrehungen pro Minute, der Fächer des Strahls dreht im Bild mit
- Verkehr: ein Airbus im Anflug und einer im Abflug (Mode S), eine Cessna über dem Zürichsee (Mode A/C, Squawk wählbar), ein Segelflugzeug ohne Transponder, ein Helikopter im Linthtal (Höhe über Grund wählbar) und die eigene A321neo auf dem Weg zu den Gewittern
- Reiter Ground: der Radarschirm der Flugsicherung (PPI) mit Nachleuchten, PSR und SSR einzeln schaltbar, MTI gegen Bodenechos, Pulsfrequenz 400 bis 3000 pro Sekunde mit der grössten eindeutigen Entfernung und Echos aus dem zweiten Durchgang (second-trace), Reichweite 20, 40 oder 60 NM, Squawk 7000, 7500, 7600, 7700 und Ident, Liste aller Ziele mit dem, was das Radar von ihnen sieht
- Sichtlinie: Linien von der Antenne zu jedem Flugzeug, rot, wo ein Hügel dazwischen liegt; rote Fläche auf dem Gelände, wo ein Flugzeug in 500 bis 5000 ft über Grund verdeckt ist; Erdkrümmung mit 4/3-Erdradius
- Reiter Weather: das Wetterradar im Navigation Display (WX und MAP), Tilt −15° bis +15°, Gain, Reichweite 10 bis 80 NM, Flughöhe, Abstand zum Gewitter und ein Kurs 10 km weiter nördlich; darunter ein senkrechter Schnitt mit Strahl, Gewitterkernen und Nullgradgrenze. Im Bild zeigt die Fläche in der Mitte des Strahls die Echos in den Radarfarben, ein senkrechter Keil zeigt den Strahl von der Seite
- Vier Gewitterzellen (A bis D) als Wolken mit Amboss, Regenschleier und zuschaltbaren Kernen (20, 30, 40 und 50 dBZ). Starker Regen schwächt den Strahl (Dämpfung im X-Band): Zelle B liegt im Radarschatten hinter Zelle A
- 12 Lektionen in drei Gruppen, je mit Erklärung, «Exam tip» und Frage: wie Radar funktioniert (Puls und Echo, Pulsfrequenz und Reichweite, Sichtlinie und Radarhorizont), Bodenradar (PSR, SSR, Mode S, Squawks) und Wetterradar (X-Band und Farben, Tilt, Dämpfung und Radarschatten, Bodenabbildung, Gewitter umfliegen)
- Ansichten: Overview, Ground radar, Behind the A321 und Storms from the side; am Handy kürzer, bei dunkler Seite Nacht mit Blitzen. In den Bodenradar-Lektionen sind die Gewitter blass, damit Station und Verkehr frei sind
- Aussehen (Fassung 2, 13.12.2026): Gewitterwolken aus Blumenkohl-Buckeln mit Sonnen- und Schattenseite (das Sonnenlicht wird für jedes Bällchen durch die Wolke gerechnet), flacher Basis und glattem Amboss, darunter fallender Regen als Vorhang. Der Strahl des Wetterradars leuchtet mit einem schwenkenden Abtaststreifen; Echos in einer Wolke sieht man halb durchsichtig. Das Gelände geht am Rand in den Himmel über, ohne Erdwände

Ziehen dreht, Mausrad oder zwei Finger zoomen, Rechtsklick verschiebt. Ein Tipp auf ein Flugzeug wählt es aus, ein Tipp auf die Station öffnet den Radarschirm.

### Öffnen

Am einfachsten über GitHub Pages (Link oben). Lokal braucht die Seite einen kleinen Webserver (zum Beispiel `python3 -m http.server` im Hauptordner), weil sie Gelände und Luftbild aus `luftraum/` lädt (`zh-data.js`, `zh-aerial.webp`, `zh-airport.webp`). three.js (r147) und die Schriften kommen aus dem Netz.

### Bauen

Die Quellen liegen in `radar/src/`: `page.html` (Seite und Stil), `base.css` (Bild und Beschriftungen) und `js/` mit dem Code in Teilen (`10-basis.js` Gelände, Station, Gewitter und Verkehr, `20-szene.js` Bild, Himmel und Gelände, `30-objekte.js` Station, Flugzeuge, Wolken und Strahlen, `40-radar.js` Sichtlinie, Radarschirm, Wetterradar, `50-anzeige.js` Beschriftungen und Anzeigen, `60-lektionen.js`, `70-start.js` Kamera und Bedienung).

```sh
node radar/src/build.js
```

fügt alles zu `radar/index.html` zusammen und schneidet dabei die Aussenhaut des A321neo aus `a321neo/src/js/` aus (mit `a321neo/src/a321-auszug.js`).

### Hinweis

Lernmodell, nicht für die Flugvorbereitung. Ort der Radarstation, Verkehr und Gewitter sind Beispiele, keine echten Anlagen von Skyguide und kein echtes Wetter. Radarmeile 12,36 µs, grösste eindeutige Entfernung ≈ 81 000 / Pulsfrequenz NM, Radarhorizont 1,23 × (√h₁ + √h₂) NM, SSR auf 1030 und 1090 MHz, Mode C in 100-ft-Stufen bezogen auf 1013,25 hPa. Wetterradar im X-Band (9,3 GHz), Farben wie üblich auf dem Navigation Display (grün ab 20 dBZ, gelb ab 30, rot ab 40, magenta ab 50); Regenmenge aus Z = 200 R^1,6, Dämpfung vereinfacht. Ausweichregeln als Faustregeln (mindestens 20 NM, auf der Luvseite), massgebend sind die Vorgaben des Betreibers. Gelände und Luftbild © swisstopo. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## TCAS und Bodenannäherungswarnung

`tcas/` (Seitentitel «Collision Avoidance: TCAS & Terrain Warning», auf Englisch) zeigt die beiden Schutznetze im Cockpit für die Fächer 022 Instrumentation und 070 Operational Procedures: TCAS gegen Zusammenstösse in der Luft und die Bodenannäherungswarnung (GPWS und EGPWS) gegen den Flug ins Gelände.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/tcas](https://djsunji.github.io/3dshizzl/tcas/)

- Gelände und Luftbild rund um Zürich aus dem Luftraum-Modell (swisstopo), Höhen zweifach überhöht (wie beim Radar). Das eigene Flugzeug ist der A321neo (Aussenhaut aus `a321neo/`), Fahrwerk und Klappen je nach Lage
- Reiter TCAS: Begegnung über dem Zürcher Oberland auf 7000 ft, der andere kommt auf derselben Höhe entgegen. Wählbar sind ein Airbus A320 mit TCAS (Mode S), eine Cessna 172 mit Mode C, eine mit Mode A und ein Segelflugzeug ohne Transponder; die eigene Besatzung folgt der RA, beachtet sie nicht oder folgt einer Anweisung der Flugsicherung (wie in Überlingen 2002). Die Schutzräume für TA und RA um das Flugzeug sind nach Tau und DMOD gerechnet (TCAS II 7.1), Abstimmung zwischen zwei TCAS, verstärkte RA, Umkehr («CLIMB, CLIMB NOW») und «Clear of conflict»
- Anzeigen: TCAS im Variometer (rote und grüne Bögen, Symbole für RA, TA, nahen und anderen Verkehr, Höhenunterschied in Hunderten Fuss), Höhen beider Flugzeuge über der Zeit, Liste der Ansagen zum Hinspringen. Oben links im Bild steht die Ansage wie im Cockpit, auf Wunsch spricht sie die Computerstimme
- Reiter Terrain: Sinkflug in den Wolken gegen den Säntis mit EGPWS: Vorausschau mit Vorsicht etwa 60 s («CAUTION TERRAIN») und Warnung etwa 30 s («TERRAIN, TERRAIN, PULL UP»), Geländeanzeige mit den Farbpunkten nach der Höhe über oder unter dem Flugzeug (auf Wunsch auch auf dem Gelände im Bild), Seitenansicht entlang des Wegs; die Besatzung zieht sofort, 12 s zu spät oder gar nicht hoch. Dazu das alte GPWS mit dem Radiohöhenmesser in Zürich: Mode 1 (zu steil), Mode 3 (Sinken nach dem Start), Mode 4 (Fahrwerk nicht draussen) und Mode 5 (unter dem Gleitweg)
- Zeitleiste mit Abspielen, Anhalten und Springen; Ansichten Overview, Behind the A321 (die Kamera fliegt mit), From the side und From above
- 14 Lektionen in zwei Gruppen, je mit Erklärung, «Exam tip» und Frage: TCAS (was es tut, Sekunden statt Meilen, die Anzeige, TA, RA, RA vor ATC, was TCAS nicht sieht, Clear of conflict) und Geländewarnung (GPWS und EGPWS, Vorausschau, Geländeanzeige, Ausweichmanöver, Mode 1 und 3, Mode 2, 4 und 5)

Ziehen dreht, Mausrad oder zwei Finger zoomen, Rechtsklick verschiebt. Die Leertaste hält die Zeit an.

### Öffnen

Am einfachsten über GitHub Pages (Link oben). Lokal braucht die Seite einen kleinen Webserver (zum Beispiel `python3 -m http.server` im Hauptordner), weil sie Gelände und Luftbild aus `luftraum/` lädt (`zh-data.js`, `zh-aerial.webp`, `zh-airport.webp`). three.js (r147) und die Schriften kommen aus dem Netz.

### Bauen

Die Quellen liegen in `tcas/src/`: `page.html` (Seite und Stil), `base.css` (Bild und Beschriftungen) und `js/` mit dem Code in Teilen (`10-basis.js` Gelände, Lagen und TCAS-Schwellen, `20-szene.js` Bild, Himmel und Gelände mit den Farben der Geländeanzeige, `30-objekte.js` Flugzeuge, Schutzräume, Wege und Vorausschau, `40-tcas.js` die Begegnung, `45-gpws.js` Berg und GPWS-Modes, `50-anzeige.js` Beschriftungen, Ansage und Anzeigen, `60-lektionen.js`, `70-start.js` Zeit, Kamera und Bedienung).

```sh
node tcas/src/build.js
```

fügt alles zu `tcas/index.html` zusammen und schneidet dabei die Aussenhaut des A321neo aus `a321neo/src/js/` aus (mit `a321neo/src/a321-auszug.js`).

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Begegnungen, Wege und Besatzungen sind Beispiele, keine echten Flüge. TCAS-Schwellen nach FAA «Introduction to TCAS II Version 7.1» (Tau, DMOD, ZTHR, ALIM je Höhe; unter 1000 ft über Grund nur TA), Reaktion auf die erste RA in 5 s mit 0,25 g auf 1500 ft/min, auf eine verstärkte oder umgekehrte in 2,5 s mit 0,35 g; die Logik der Abstimmung, Verstärkung und Umkehr ist vereinfacht. EGPWS nach dem Pilotenhandbuch von Honeywell: Vorsicht etwa 60 s, Warnung etwa 30 s, Farben der Geländeanzeige; Mode 4 (500 ft und 190 kt, 245 ft und 159 kt) und Mode 5 (1,3 Punkte unter 1000 ft, 2 Punkte unter 300 ft) nach den Werten dort. Die Grenzen von Mode 1 bis 3 hängen vom Gerät ab: das Modell rechnet mit einfachen Grenzen und nennt in den Lektionen keine Zahlen dazu. Die Vorausschau folgt im Modell dem geraden Weg mit der jetzigen Steig- oder Sinkrate. Pflicht: ACAS II für Turbinenflugzeuge über 5700 kg oder mit mehr als 19 Sitzen, TAWS Klasse A über 5700 kg oder mit mehr als 9 Sitzen (EASA Air OPS). Gelände und Luftbild © swisstopo. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Fluginstrumente: Pitot-statisch, Kreisel, Kompass

`instrumente/` (Seitentitel «Flight Instruments: Pitot-Static, Gyros & Compass», auf Englisch) zeigt die Grundinstrumente für das Fach 022 Instrumentation, für ATPL und PPL. Eine Seite mit drei Teilen, je ein Reiter (Dejan, 13.12.2026).

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/instrumente](https://djsunji.github.io/3dshizzl/instrumente/)

- Reiter Pitot-static: Rumpfspitze mit Pitotrohr, Wasserloch und statischer Öffnung; offene Leitungen (orange Staudruck, blau statisch) führen zu Fahrtmesser, Höhenmesser und Variometer, die vergrössert über dem Rumpf stehen. Die Dosen bewegen sich mit, Punkte in den Leitungen zeigen, wohin die Luft fliesst. Flug: Reiseflug, Steigflug, beschleunigen, Sinkflug, verzögern. Fehler ab 10 s: Pitotrohr vereist mit offenem oder verstopftem Wasserloch, statische Öffnung verstopft, alternative statische Quelle in der Kabine. Oben rechts wahre und angezeigte Werte, im Panel die Verläufe und die Ereignisse
- Reiter Gyros: Kreisel in zwei Rahmen auf einem Ständer (Starrheit, mit und ohne drehenden Läufer; Präzession: Kraft oben, Wirkung 90° weiter), Lagekreisel (Achse senkrecht) und Kurskreisel (Achse waagrecht) in einem Flugzeug, Wendezeiger (ein Rahmen, Federn, Rate eins und zwei) und das scheinbare Wandern mit der Erddrehung auf der Erdkugel (15° × sin Breite je Stunde, Breite einstellbar). Das Zifferblatt des Instruments steht oben rechts und im Panel
- Reiter Compass: Kompass mit Rose und Magneten, die wie ein Pendel in Flüssigkeit hängen; Erdfeld mit H und Z, freie Nadel mit der Inklination, kleine Erdkugel mit Feldlinien. Kurven durch Nord und Süd (UNOS), Beschleunigen und Verzögern auf Ost, West und Nord (ANDS), Nord- oder Südhalbkugel, magnetische Breite einstellbar; Verlauf von Kurs und Anzeige
- 17 Lektionen in drei Gruppen, je mit Erklärung, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `instrumente/src/`: `page.html`, `base.css` und `js/` (`10-basis.js` Rechnungen: Normatmosphäre, Leitungen und Variometer, Kreisel, Kompass; `20-szene.js` Bild und Beschriftungen; `30-pitot.js`, `40-kreisel.js`, `50-kompass.js` die drei Teile; `60-lektionen.js`; `70-start.js` Zeit, Kameras, Anzeigen, Bedienung).

```sh
node instrumente/src/build.js
```

Die Erdkugel lädt `navigationsglobus/earth.webp`, darum lokal mit einem kleinen Webserver öffnen.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Drücke nach der Normatmosphäre (ISA), Variometer mit etwa 5 s Verzögerung, Kabinendruck etwa 1,6 hPa unter dem statischen Druck (typischer Wert). Scheinbares Wandern 15° × sin(Breite) je Stunde, im Norden liest der Kurskreisel mit der Zeit weniger (wie im Lehrbuch). Kompassfehler aus einem einfachen Pendelmodell (Fehler ∝ tan(Inklination) × Ostkomponente der Beschleunigung), Grösse typisch, Richtung stimmt immer. Inklination aus dem Dipolfeld (tan I = 2 tan magnetische Breite). Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Fehler, Zusammenarbeit und TEM im Cockpit

`crm-tem/` (Seitentitel «Human Error, CRM & Threat and Error Management», auf Englisch) zeigt Fehler und Zusammenarbeit im Cockpit für das Fach 040 Human Performance (040.03). Gebaut im Cockpit des A321neo aus `a321neo/` mit Kommandant und Copilot.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/crm-tem](https://djsunji.github.io/3dshizzl/crm-tem/)

- Reiter Swiss cheese: fünf Käsescheiben nach Reason (Organisation, Aufsicht, Voraussetzungen, Handlung, Abwehr), deren Löcher wandern; der Gefahrenstrahl kommt nur durch, wenn alle Löcher in einer Linie stehen. Löcher einzeln schliessen, Zeitleiste
- Reiter TEM: Anflug mit Gewitter und später Pistenwechsel (Threat), falsch eingestellte Höhe (Error), zu schnell bei 1000 ft (Undesired aircraft state), Durchstarten oder Weiterfliegen (Outcome); Bildschirme PFD, ND, FCU und Gespräch im Cockpit
- Reiter Crew: Autoritätsgefälle mit Regler, PACE (Probe, Alert, Challenge, Emergency), FOR-DEC
- Reiter Workload: umgekehrtes U (Yerkes–Dodson) für einfache und schwierige Aufgaben, Stufen der Automatisierung mit FMA
- 15 Lektionen in vier Gruppen, je mit Erklärung, «Exam tip» und Frage

### Bauen

Quellen in `crm-tem/src/` (`page.html`, `base.css`, `js/`: `10-basis.js`, `20-szene.js`, `30-flugzeug.js` Cockpit, Besatzung, Bildschirme; `40-kaese.js`; `50-szenen.js` TEM, Crew, Workload; `60-lektionen.js`; `70-start.js`). Das Flugzeug kommt aus `a321neo/src/a321-auszug.js` mit `{ kabine: true }`.

```sh
node crm-tem/src/build.js
```

Lernmodell, nicht für den Flugbetrieb. Quellen: EASA-Lernziele 040.03, ICAO Doc 9683 und Doc 9803 (LOSA/TEM), Reason 1990.

## Druckkabine, Sauerstoff und Hypoxie

`druckkabine/` (Seitentitel «Pressurisation, Oxygen & Hypoxia», auf Englisch) zeigt die Druckkabine für die Fächer 021 Airframe, Systems & Power Plant und 040 Human Performance, dazu das Notabsinken aus 070. Gebaut in der Kabine des A321neo aus `a321neo/` (seit 15.12.2026, vorher in der E195-E2): Packs, Mischkammer, Steigleitungen und Deckenkanäle, Auslassventil hinten rechts, Sicherheitsventile in der hinteren Druckkalotte, Masken aus den Serviceeinheiten unter den Gepäckfächern, Schnellmasken im A321-Cockpit.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/druckkabine](https://djsunji.github.io/3dshizzl/druckkabine/)

- Reiter Pressure: ganzer Flug mit Packs, Steigleitungen, Ausströmventil (Outflow valve), Sicherheitsventilen und Unterdruckventil; Kabinenhöhe, Druckdifferenz und Kabinenrate wie auf dem Kabinendruck-Bildschirm. Störungen: Ausströmventil klemmt zu (Sicherheitsventile öffnen bei 8,8 psi), beide Packs aus
- Reiter Decompression: langsame (Türdichtung), schnelle (Fenster) und explosive Dekompression (Frachttür) aus FL370 mit Luftstrom, Nebel, Masken bei 14'000 ft, Warnung über 10'000 ft und Notabstieg
- Reiter Oxygen: chemischer Generator der Fluggäste (aufgeschnitten, Zündstift, 15 min) und Schnellmaske der Piloten mit Regler N/100 %/Emergency; Tabelle der Sauerstoffmengen nach CAT.IDE.A.235
- Reiter Hypoxia: Luftproben in der Höhe (Moleküle O₂ und N₂), Sauerstoff-Partialdruck in der Lunge, Sättigung, Stufen der Hypoxie, Time of useful consciousness, Gasausdehnung im Körper
- 18 Lektionen in vier Gruppen, je mit Erklärung, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `druckkabine/src/`: `page.html`, `base.css`, und `js/`; das Flugzeug kommt beim Bauen aus `a321neo/src/a321-auszug.js` mit `{ kabine: true, auslassventil: false }` (`window.makeA321Kabine`, Schnittstelle in `a321neo/src/kabine-anim.js`). In `js/` liegen (`05-rechnen.js` Rechnungen: Normatmosphäre, Massenstrom durch Öffnungen, Druckregler, Dekompression, Alveolargas, Sättigung, TUC; auch mit node prüfbar; `10-basis.js`; `20-szene.js`; `30-flugzeug.js` Ventile, Luftstrom, Loch, Masken, Generator, Cockpit, Himmel; `40-hypoxie.js`; `60-lektionen.js`; `70-start.js`).

```sh
node druckkabine/src/build.js
```

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Der Druckverlauf ist ein typischer Verlauf für ein Verkehrsflugzeug (etwa 7,8 psi bis FL370, 8,4 psi darüber, Kabine höchstens 8000 ft, CS 25.841), nicht die Werte von Airbus. Druck nach der Normatmosphäre, Luftmengen aus einer einfachen Massenbilanz (Druckkörper 310 m³, Packs 1,6 kg/s), Grössen der Löcher als Beispiele (Türdichtung 140 cm², Fenster 0,09 m², Frachttor 2,2 m²). Masken fallen bei 14'000 ft Kabinenhöhe, Warnung über 10'000 ft. Sauerstoffmengen nach EASA Air OPS CAT.IDE.A.235 und CAT.OP.MPA.285, TUC nach den EASA-Lernzielen 040. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Start- und Landestrecken (Take-off & Landing Performance)

`startstrecken/index.html`: Dejans A321neo auf einer erfundenen Piste 27 (TORA 2'200 m, Stopway 200 m, Clearway 300 m, versetzte Schwelle 250 m) mit Lichtern, Markierungen, Flughafen und Gelände. Fach 032 Performance (Klasse A, CS-25).

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/startstrecken](https://djsunji.github.io/3dshizzl/startstrecken/)

- Take-off: alle Triebwerke, Ausfall bei V1 (weiter), Ausfall vor V1 (Abbruch), Abbruch nach V1 (falsch), Ausfall unter VMCG; Strecken TOR/TOD/ASD gegen TORA/TODA/ASDA, Balanced-Field-Grafik, Regler für Masse, Temperatur, Höhe, Wind, Neigung, Klappen, nass
- Climb: vier Segmente bis 1'500 ft mit einem und zwei Triebwerken, Netto-Flugbahn (−0,8 %), Hindernisbereich und Mast
- Landing: 50 ft über der Schwelle bis zum Stillstand, ÷ 0,6 und × 1,15, Alltagslandung mit Autobrake und Umkehrschub
- 21 Lektionen in fünf Gruppen, je mit Erklärung, «Exam tip» und Frage
- Flughafen mit Terminal, Fluggastbrücken, vier geparkten A321neo (beim Laden zu wenigen Netzen zusammengebacken), Hangars; Wolken mit Schatten; nachts Flugzeuglichter und Flutlicht; nasse Piste glänzt mit Gischt

### Bauen

Quellen in `startstrecken/src/`: `page.html`, `base.css`, `js/` (`05-rechnen.js` Rechnung, auch mit node prüfbar; `10-basis.js`; `20-szene.js` Gelände, Piste, Lichter; `30-objekte.js` Flugzeug und Zeichen; `40-ablauf.js`; `50-anzeige.js` Anzeigen und Grafiken; `60-lektionen.js`; `70-start.js`). Die A321neo wird beim Bauen aus `a321neo/src/js/` ausgeschnitten (`flugprofil/src/e195-auszug.js`, hier mit Option `srgb`).

```sh
node startstrecken/src/build.js
```

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Werte typisch für einen A321neo mit 89 t MTOM, nicht aus dem Flughandbuch. Regeln nach CS-25.107–.125 und CAT.POL.A.205–.235. Höhen im Climb-Teil 5-fach gestreckt.

## Grenzschicht und Überziehen (Boundary Layer & Stall)

`grenzschicht/` (Seitentitel «Boundary Layer & Stall», auf Englisch) zeigt Grenzschicht, Ablösung, Flügelformen und Deep Stall für das Fach 081 Principles of Flight im Windkanal (Dejan, 21.12.2026). Reiter Lessons · Layer · Stall · Wings · Tail.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/grenzschicht](https://djsunji.github.io/3dshizzl/grenzschicht/)

- Reiter Layer: Flügelschnitt (1 m Sehne) mit Rauchlinien, Grenzschicht als farbiges Band (laminar blau, turbulent orange, abgelöst rot, 5-fach vergrössert) und Lupe mit dem Geschwindigkeitsprofil an einer wählbaren Stelle; Fahrt, Anstellwinkel, rauhe Nase, drei Profile (rund, dünn, laminar), Druckfarben, Reibung entlang der Sehne; dazu glatte Kugel und Golfball
- Reiter Stall: Anstellwinkel bis 24°, der Ablösepunkt wandert nach vorne; Auftriebs- und Widerstandskurve, Druck auf der Oberseite, Druckpunkt; Wirbelerzeuger, Vorflügel, Klappe
- Reiter Wings: Rechteck, Ellipse, starke Zuspitzung und Pfeilflügel mit gleicher Fläche und Spannweite; wo die Strömung zuerst abreisst, Querruder, Nickmoment; Schränkung, Stall Strips, Grenzschichtzäune, Vorflügel aussen
- Reiter Tail: A321neo (tiefes Leitwerk, aus `a321neo/src/a321-auszug.js`) und CRJ900 (T-Leitwerk, aus `crj900/src` über `gemeinsam/flugzeug-auszug.js`) frei drehbar im Windkanal; drei Versuche mit Zeitleiste (tiefes Leitwerk, Deep Stall, Stick Pusher) und Nickmomentkurve
- 21 Lektionen in vier Gruppen, je mit Erklärung, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `grenzschicht/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `30-kanal.js` Windkanal, Rauch, Wollfäden; `40-profil.js` Profil, Grenzschicht, Lupe, Kugel; `50-fluegel.js` Flügelformen; `55-leitwerk.js` beide Flugzeuge auf dem Drehlager, Nachlauf; `60-lektionen.js`; `70-start.js`).

```sh
node grenzschicht/src/build.js
node grenzschicht/src/pruefen.js
```

`pruefen.js` prüft den Rechenkern ohne Browser. Mit `?debug` gibt es `window.__dbg` für automatische Prüfungen.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Die Strömung um das Profil kommt aus einem Panelverfahren, die Grenzschicht aus Thwaites (laminar), Michel (Umschlag) und Head (turbulent), die Flügelformen aus der Traglinientheorie. Ablösepunkt und Beiwerte nach dem Überziehen sind Lehrwerte (Kirchhoff), keine Messwerte. A321neo und CRJ900 haben ihre echten Proportionen; Überziehwinkel und Nickmomente sind Lehrwerte, so gewählt, dass ein typischer Deep Stall entsteht, keine Daten dieser Typen.

## Hochgeschwindigkeitsflug: Mach, Stosswellen, Pfeilung, Buffet

`hochgeschwindigkeit/` (Seitentitel «High-Speed Flight: Mach, Shock Waves & Swept Wings», auf Englisch) zeigt den Hochgeschwindigkeitsflug für das Fach 081 Principles of Flight am A321neo (Dejan, 13.12.2026). Reiter Lessons · Mach · Shock · Sweep · Buffet.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/hochgeschwindigkeit](https://djsunji.github.io/3dshizzl/hochgeschwindigkeit/)

- Reiter Mach: A321neo über einer Wolkendecke mit den Druckwellen, die sie aussendet (waagrecht und senkrecht), von M 0.2 bis M 1.6 (über M 1 der Machkegel, nur als Begriff). Höhe und Temperaturabweichung einstellbar; oben rechts TAS, IAS, Aussentemperatur, Schallgeschwindigkeit. Steigflug mit 290 kt und M 0.78 und Sinkflug zurück, mit der Übergangshöhe (crossover); Diagramme Schallgeschwindigkeit über der Höhe und IAS/Mach im Steigflug
- Reiter Shock: Flügelstück im Schnitt mit der örtlichen Machzahl als Farbe, Schalllinie, Überschallgebiet, Verdichtungsstoss oben und unten, abgelöster Strömung, Druckpfeilen und Druckpunkt. Normales oder überkritisches Profil, Machzahl, Anstellwinkel, Wirbelgeneratoren. Ansicht «Aircraft: Mach tuck» mit wanderndem Druckpunkt und Mach-Trimmung. Diagramme örtliche Machzahl entlang der Sehne und Widerstandsanstieg (Mcrit, MDD)
- Reiter Sweep: links Dejans Dash 8-400 mit geradem Flügel (aus dash8-400/src über `dash8-400/src/dash8-auszug.js`, Fahrwerk eingefahren, Propeller drehen), rechts der A321neo mit Pfeilflügel nach Regler (geschert), gleicher Massstab und dasselbe Profil; M · cos Λ, Querströmung, Wollfäden im Langsamflug (gepfeilt reisst aussen zuerst ab); Pfeilung des A321neo per Knopf
- Reiter Buffet: Buffet-Grenzen als grosse Tafel mit dem A321neo (Low- und High-speed buffet, Coffin corner, FL 391, MMO 0.82); Masse, Querneigung, Schwerpunkt und eine Böe verschieben die Grenzen. Diagramm CL nötig und CL bei Buffet-Beginn
- 21 Lektionen in fünf Gruppen, je mit Erklärung, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `hochgeschwindigkeit/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Normatmosphäre, Mach/IAS, Stossgleichungen, Profilmodell, Pfeilung, Buffet-Grenzen, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` Bild, Himmel, Wolken, Farbskala; `30-flugzeug.js` A321neo, Druckwellen, Farben auf dem Flügel, Mach tuck; `40-profil.js` Flügelschnitt; `50-pfeilung.js`; `55-grenzen.js` Buffet-Tafel; `60-lektionen.js`; `70-start.js` Kameras, Anzeigen, Bedienung).

```sh
node hochgeschwindigkeit/src/build.js
```

schneidet die Aussenhaut des A321neo aus `a321neo/src/js/` aus (mit `a321neo/src/a321-auszug.js`).

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Normatmosphäre (ISA), Schallgeschwindigkeit 38,95 √T kt, Stossgleichungen exakt (normaler Stoss). Die örtliche Machzahl am Profil kommt aus einem einfachen Modell (Prandtl-Glauert/Kármán-Tsien mit vorgegebener Druckverteilung), Mcrit und MDD sind typische Werte, keine Messungen. Pfeilung: einfache Theorie M · cos Λ und eine grobe Kurve für echte Flügel. Buffet-Grenzen des A321neo geschätzt aus Flügelfläche 122,6 m², Masse bis 97 t und einer typischen CL-Buffet-Kurve; MMO 0.82, höchste Flughöhe FL 410. Für echte Werte gilt das Flughandbuch. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## EDTO, Critical Point und Point of No Return

`edto/` (Seitentitel «EDTO, Critical Point & Point of No Return», am Handy «Critical Point & Point of No Return») zeigt einen Flug Zürich–New York mit Dejans Boeing 777-9 auf dem Globus, für die Fächer 033 Flight Planning und 061 General Navigation (Dejan, 14.12.2026). Reiter Lessons · EDTO · CP · PNR · Fuel.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/edto](https://djsunji.github.io/3dshizzl/edto/)

- Reiter EDTO: Strecke auf dem Grosskreis über den Nordatlantik, Ausweichflughäfen (Paris, London, Shannon, Keflavík, Lajes, Gander, Halifax, Boston) mit Kreisen für 60 Minuten und für die genehmigte Zeit (120, 138, 180 min) mit einem Triebwerk bei Windstille. Die Fläche aller Kreise zusammen ist eingefärbt (grün 60 min, blau genehmigte Zeit) mit klarem Umriss; was ausserhalb liegt, wird entlang der Strecke rot. Flughäfen lassen sich in der Liste oder per Klick auf ihr Schild auf dem Globus schliessen; dann zeigt das Modell die Lücke, die nötige Zeit, Eintritts- und Austrittspunkt des EDTO-Abschnitts und die Grenze durch das Frachtraum-Feuerlöschsystem. Diagramm Entfernung zum nächsten Flughafen entlang der Strecke. Wind ist hier ausgeblendet, weil die Regel bei Windstille gilt
- Reiter CP: gleichzeitiger Punkt (ETP) zwischen zwei Ausweichflughäfen, mit Wind; ein zweites, durchsichtiges Flugzeug fliegt zurück, beide kommen gleichzeitig an. Fälle normal, Triebwerksausfall, Druckverlust, beides. Formel D·H/(O+H) mit Zahlen
- Reiter PNR: Punkt ohne Rückkehr aus Treibstoff an Bord und Reserve, mit Wind; Formel E·O·H/(O+H)
- Reiter Fuel: kritischer Treibstoff nach AMC 20-6 (Druckverlust auf 10 000 ft, Triebwerksausfall, beides) von jedem ETP, mit 5 %, Vereisung, APU, 15 min Warteschleife, Anflug; Vergleich mit dem normalen Plan und Zusatztreibstoff. Seitenansicht mit dem Notabstieg
- 17 Lektionen in vier Gruppen (EDTO, ETP, PNR, Critical fuel), je mit Watch · Try it · Exam tip · Question
- Flugzeug: Dejans Boeing 777-9 aus `b777-9/` in der Lackierung «Horizont» (feste Winglets, GE9X), beim Bauen mit `gemeinsam/flugzeug-auszug.js` ausgeschnitten (wie in `rvsm/`) und in `edto/src/js/31-b777.js` auf den Globus gesetzt (Fahrwerk eingefahren, Lichter); das ausgefallene Triebwerk dreht im Fahrtwind. Die frühere eigene 777-300ER (`edto/src/js/30-flugzeug.js`) baut EDTO nicht mehr ein, `wirbelschleppen/` übernimmt sie aber weiter beim Bauen. In den fernen Ansichten markiert ein Ring das Flugzeug, auf der Zeitleiste zeigen Marken Eintritt, Austritt, ETP, PNR und Umleitung

### Bauen

Die Quellen liegen in `edto/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Strecke, EDTO-Abdeckung, ETP, PNR, kritischer Treibstoff, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` Erde, Wolken, Linien, Beschriftungen; `31-b777.js` die 777-9 aus `b777-9/` auf dem Globus; `40-karte.js` Flughäfen, Kreise, Strecke, Wind; `50-flug.js` Zeitleiste und Flug; `60-lektionen.js`; `70-start.js` Kameras, Anzeigen, Diagramme, Bedienung).

```sh
node edto/src/build.js
node edto/src/test.js
```

Wie die neueren Modelle lädt die Seite three.js r147. Sie braucht einen Webserver, weil sie die Erdbilder aus den Nachbarordnern lädt (`../navigationsglobus/earth.webp`, `../gnss/earth-water.webp`).

### Hinweis

Lernmodell, nicht für die Flugplanung. Geschwindigkeiten und Verbrauch sind gerundete Lehrwerte für die 777-9 (Reiseflug 7,5 t/h), nicht aus dem Flughandbuch oder einer Genehmigung. Regeln nach CAT.OP.MPA.140, SPA.ETOPS.110 bis .115 und AMC 20-6 (EASA). Höhen 12-fach gestreckt.

## Stabilität und Steuerbarkeit: statisch und dynamisch

`stabilitaet/` (Seitentitel «Stability & Control: Static & Dynamic Modes», am Handy «Static & Dynamic Modes», auf Englisch) zeigt die Stabilität des A321neo für das Fach 081 Principles of Flight (Dejan, 14.12.2026). Reiter Lessons · Static · Modes.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/stabilitaet](https://djsunji.github.io/3dshizzl/stabilitaet/)

- Reiter Static: Der A321neo ist im Schwerpunkt gelagert wie ein Modell im Windkanal und um eine Achse drehbar (Nicken, Gieren oder Rollen). «Disturb» lenkt ihn aus; Pfeile zeigen die zusätzliche Kraft und das Moment (grün zurück, rot weiter weg), Stromlinien den Wind. Nicken: Schwerpunkt und Neutralpunkt als Marken über dem Rumpf, Schwerpunkt und Grösse des Höhenleitwerks einstellbar, Diagramm Cm über α mit den Schwerpunktgrenzen. Gieren: Grösse des Seitenleitwerks (das Modell wächst mit), Pfeilung, Beiträge zu Cnβ. Rollen: V-Stellung (die Flügel drehen sich mit), Pfeilung, Hoch-, Mittel- oder Tiefdecker, Skizze von vorn und Beiträge zum dihedral effect. Dazu der Ausschlag über der Zeit
- Reiter Modes: Der A321neo fliegt frei, ohne Steuereingaben, mit Spur des Schwerpunkts, Spuren der Flügelspitzen (rechts grün, links rot), der getrimmten Bahn als gestrichelter Linie und Zeitmarken. Fünf Eigenformen mit der passenden Störung: Phygoide (15 kt zu langsam), Anstellwinkelschwingung (Nase 3° hoch), Rollbewegung (Querruder 3° für 3 s), Spiralbewegung (10° Querlage), Taumelschwingung (Seitenruder-Doublet). Einstellbar: FL 350 mit M 0.78 oder FL 100 mit 250 kt, Yaw damper, Schwerpunkt, Seitenleitwerk, V-Stellung. Verlauf der Grössen über der Zeit und eine Tabelle mit Periode, Dämpfungsgrad und Halbwertszeit aller fünf Eigenformen
- 17 Lektionen in drei Gruppen (statische Stabilität, Längsbewegung, Seitenbewegung), je mit Watch · Try it · Exam tip · Question

### Bauen

Die Quellen liegen in `stabilitaet/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Flugzustand, Beiwerte aus der Auslegung, Bewegungsgleichungen mit Runge-Kutta, Eigenwerte, statische Vorführung, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` Bild, Himmel, Wolken, Linien wie beim Hochgeschwindigkeitsflug; `30-flugzeug.js` A321neo im Schwerpunkt, Leitwerke und V-Stellung verstellbar, Marken; `40-statisch.js`; `50-modi.js` Spuren; `60-lektionen.js`; `70-start.js` Kameras, Anzeigen, Diagramme, Bedienung).

```sh
node stabilitaet/src/build.js
node stabilitaet/src/test.js
```

Der Bau schneidet die Aussenhaut des A321neo aus `a321neo/src/js/` aus (mit `a321neo/src/a321-auszug.js`). `test.js` prüft, dass der Rechenkern tut, was die Lektionen sagen (Vorzeichen, Grössenordnungen, Yaw damper, Spirale gegen Taumelschwingung, Simulation gegen Eigenwerte).

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Flügelfläche, Spannweite und mittlere Flügeltiefe nach den öffentlichen Angaben von Airbus und Dejans Modell; Masse (75 t), Trägheitsmomente, Neutralpunkt (46 % MAC), Schwerpunktgrenzen (10 bis 37 % MAC) und alle Stabilitätsbeiwerte sind plausible Lehrwerte für ein Flugzeug dieser Grösse, keine Daten von Embraer. Die Eigenformen kommen aus den linearen Gleichungen für kleine Störungen (Schwerkraft und Lagewinkel nichtlinear); die statische Vorführung hält das Flugzeug im Schwerpunkt fest, beim Rollen mit einem Schiebewinkel wie im Schiebeflug. Die Spuren sind entlang der Bahn verkürzt und Abweichungen teils vergrössert; die Legende im Bild nennt den Massstab. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Kartenprojektionen: Mercator, Lambert, polarstereografisch

`karten/` (Seitentitel «Chart Projections: Mercator, Lambert & Polar Stereographic», am Handy «Chart Projections», auf Englisch) zeigt für das Fach 061 General Navigation, wie aus der Erdkugel eine Karte wird (Dejan, 14.12.2026). Reiter Lessons · Chart · Route · Scale.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/karten](https://djsunji.github.io/3dshizzl/karten/)

- Um die Erdkugel (Küstenlinien aus dem Navigationsglobus) liegt ein Zylinder (Mercator, berührt den Äquator), ein Kegel (Lambert, schneidet die Kugel an zwei Standardparallelen) oder eine Ebene (polarstereografisch, berührt den Nordpol). Auf der Zeitleiste: Licht an, das Kartenbild entsteht zuerst dort, wo die Fläche die Kugel berührt; Projektionslinien von der Erdachse durch die Kugel zur Fläche (bei der polarstereografischen Karte alle vom Südpol, eine echte Perspektive; bei Mercator und Lambert für jede Breite von einem anderen Punkt, weil diese Karten gerechnet sind); dann rollt die Fläche zur flachen Karte ab und legt sich neben die Kugel
- Reiter Chart: Projektion wählen, beim Lambert beide Standardparallelen einstellen (Bezugsbreite und Kegelkonstante n = sin φ0 laufen mit), Projektionslinien und Massstabskreise (Tissot) ein- und ausschalten, die flache Karte im Menü und eine Tabelle der Eigenschaften
- Reiter Route: von Zürich nach New York, Tokio, Anchorage oder Lissabon, Grosskreis (magenta) und Loxodrome (blau) auf Kugel und Karte, Meridiane an beiden Enden. Der A321neo (stark vergrössert, als Sinnbild) fliegt den Grosskreis oder die Loxodrome auf der Kugel, ein Punkt zeigt sie auf der Karte; oben rechts der Kurs. Ausschnitt der Karte mit der Kartenkonvergenz, Tabelle mit Entfernungen, Kursen, Erdkonvergenz, Konversionswinkel und Kartenkonvergenz
- Reiter Scale: violetter Massstabskreis auf einer wählbaren Breite, Diagramm Massstabsfaktor über der Breite für alle drei Karten, Flächenfaktor, 1:1 000 000 und 10 NM umgerechnet
- Ansichten Overview, From the side, Over the pole und The flat chart; Tasten 1, 2, 3 wechseln die Projektion, die Leertaste hält an
- Optik: Meer mit Farbverlauf zum Äquator, Eis in hohen Breiten, Glanzlicht und Atmosphärensaum an der Kugel, Sterne im dunklen Modus, Lichtpunkte, die entlang der Projektionslinien wandern, Kondensstreifen hinter des A321neo, Rand um die abgerollte Karte
- Karten im Menü mit weichen Küsten, Gradzahlen am Rand und Anzeige von Breite, Länge und Massstabsfaktor unter dem Finger oder der Maus; liegt die Kegelspitze oder der Pol im Ausschnitt, zeigt ein grüner Bogen die Kartenkonvergenz
- 12 Lektionen in fünf Gruppen (vom Globus zur Karte, Mercator, Lambert, polarstereografisch, Karte wählen), je mit Erklärung, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `karten/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Grosskreis, Loxodrome, Konvergenz, die drei Projektionen mit Massstabsfaktor, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` Bild, Linien, Beschriftungen; `30-erde.js` Landmaske, Kartenbild im Shader, Kugel, Flächen, Abrollen, Projektionslinien; `40-flugzeug.js` A321neo auf der Strecke; `50-karte2d.js` Karten und Diagramm im Menü; `60-lektionen.js`; `70-start.js` Kameras, Anzeigen, Bedienung).

```sh
node karten/src/build.js
node karten/src/test.js
```

Der Bau setzt die Küstenlinien aus `navigationsglobus/land.js` ein und schneidet die Aussenhaut des A321neo aus `a321neo/src/js/` aus (mit `a321neo/src/a321-auszug.js`). `test.js` prüft die Rechnungen (Grosskreis und Loxodrome Zürich–New York, Konvergenz, Massstab der drei Projektionen, Perspektive vom Südpol, Sechstel-Regel).

### Hinweis

Lernmodell, nicht für die Navigation. Die Erde ist eine Kugel mit 3440 NM (6371 km) Radius; Projektionen, Grosskreis, Loxodrome und Massstabsfaktoren sind dafür exakt gerechnet (Mercator × sec φ, Lambert n = sin φ0 mit zwei Standardparallelen, polarstereografisch × 2 ÷ (1 + sin φ)). Der Lambert-Kegel ist als Schnittkegel durch die beiden Standardparallelen gezeichnet, die Projektionslinien bei Mercator und Lambert zeigen nur, wohin ein Punkt kommt. Der A321neo ist viel zu gross gezeichnet und könnte die langen Strecken nicht ohne Zwischenlandung fliegen. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Beladung: Masse und Schwerpunkt (Mass & Balance)

`beladung/` (Seitentitel «Mass & Balance: Loading, CG & Trim», auf Englisch) zeigt das Fach 031 Mass & Balance am A321neo am Stand (seit 15.12.2026, vorher an der E195-E2): Rumpf aufgeschnitten, 198 Sitze in vier Zonen (A Reihen 1–9 mit Business, B 10–22, C 23–29, D 30–35), vorderer und hinterer Frachtraum mit Bulk, Mitteltank und Flügeltanks. Reiter Lessons · Load · CG · Trim.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/beladung](https://djsunji.github.io/3dshizzl/beladung/)

- Reiter Load: Fluggäste je Zone (Standardmasse 84 kg oder 76 kg im Ferienflug), Gepäck und Fracht je Frachtraum, Treibstoff beim Start und Reisetreibstoff. Sechs Beispiele (typisch, voll, leer, bugschwer, hecklastig, zu schwer). Im Bild sitzen die Fluggäste in den Farben ihrer Zone, Koffer stapeln sich in den Frachträumen, die Tanks füllen sich von der Wurzel nach aussen. Tabelle der Massen (DOM, Traffic load, ZFM, TOM, LM) mit ihren Grenzen
- Reiter CG: Schwerpunkt als Kugel im Flugzeug mit Lot auf ein Lineal ab der Bezugslinie (Datum an der Nase), MAC-Lineal auf dem linken Flügel mit dem erlaubten Bereich, Wippe neben dem Flugzeug (Blöcke so hoch wie die Massen, der Keil steht im Schwerpunkt). Hüllkurve mit DOM, ZFM, TOM und LM und dem Weg beim Verbrennen, Momententabelle mit Rechnung, Umladen mit Δ CG = m · d ÷ M
- Reiter Trim: Trimmblatt mit Massen, zulässiger Startmasse (MZFM + TOF, MTOM, MLM + Trip, Underload), Index je Zone und Frachtraum, Hüllkurve in Indexeinheiten mit schrägen % MAC-Linien, Trimmung der Höhenflosse für den Start (im Bild drehbar) und Last-minute changes gegen das gedruckte Blatt
- Zeitleiste: Das Flugzeug fliegt, der Treibstoff nimmt ab, der Schwerpunkt wandert von TOM zu LM. Waagen unter den drei Fahrwerken für die Wägung der Leermasse
- 18 Lektionen in fünf Gruppen (Masses, Centre of gravity, Changing the load, Limits, Load & trim sheet), je mit Erklärung, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `beladung/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Massen, Momente, % MAC, Hüllkurve, zulässige Startmasse, Treibstoff im Flügel, Index, Trimmung, Wägung; `10-basis.js` mit den Beispielen; `20-szene.js` Bild und Vorfeld; `30-flugzeug.js` Fluggäste, Koffer, Tanks, Höhenflosse, Schwerpunkt, Lineale, Wippe, Waagen; `60-lektionen.js`; `70-start.js` Ansichten, Anzeigen, Diagramme, Trimmblatt, Bedienung).

```sh
node beladung/src/build.js
```

holt den A321neo mit Kabine, Frachträumen und Tanks aus `a321neo/src/a321-auszug.js` (`{ kabine: true }`, `window.makeA321Kabine`). Sitzplan, Frachträume und Flügelgrundriss stehen im Rechenkern (`05-rechnen.js`) und müssen zum Modell in `a321neo/` passen.

```sh
node beladung/src/pruefen.js
```

prüft den Rechenkern und die Zahlen in den Fragen der Lektionen ohne Browser.

### Hinweis

Lernmodell, nicht für die Beladung eines Flugzeugs. Höchstmassen (MTOM 93'500 kg, MLM 79'200 kg, MZFM 75'600 kg), Treibstoffmenge (18'440 kg, 23'490 L ohne Zusatztanks) und Höchstlasten der Frachträume (5'670 kg vorn, 7'167 kg hinten mit Bulk) sind typische Werte eines A321neo, nicht aus einem Wägebericht geprüft. Leermasse (48'400 kg) und ihr Schwerpunkt, DOM 50'100 kg, Schwerpunktgrenzen (15–20 % vorn, 38–33 % hinten), Indexformel (Bezug 20,5 m) und Trimmwerte sind Lehrwerte, nicht aus dem Flughandbuch. MAC 4,194 m, Vorderkante 19,53 m hinter der Nase (Airbus: 22,07 m hinter dem Datum, das 2,54 m vor der Nase liegt; im Modell ist die Nase das Datum). Treibstoff im Tank vereinfacht: Inhalt je Flügelstreifen ∝ Tiefe² · Dicke, gefüllt von innen nach aussen. Standardmassen nach Air OPS CAT.POL.MAB.100. Die Höhenflosse dreht im Bild doppelt so weit wie die Trimmeinheiten. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Atmosphäre: Stabilität, Temperaturgradienten und Wolken

`atmosphaere/` (Seitentitel «Stability, Lapse Rates & Clouds», auf Englisch) zeigt die Thermodynamik der Atmosphäre für das Fach 050 Meteorology (14.12.2026): Ein Luftpaket zieht vom Tessin über einen Alpenpass nach Zürich, steigt als Thermik über dem Mittelland auf oder wird in freier Luft angehoben und losgelassen. Neben dem Gelände steht ein Temperatur-Höhen-Diagramm, dessen Höhenachse genau auf den Höhen im Bild liegt. Reiter Lessons · Parcel · Stability · Clouds. Ergänzt das Wettersystem, das Fronten und Gefahren zeigt, aber nicht die Gradienten.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/atmosphaere](https://djsunji.github.io/3dshizzl/atmosphaere/)

- Reiter Parcel: «Over the Alps» (Stau, Wolkenbasis, orografische Wolke mit Regen oder Schnee, Föhnmauer, Linsenwolken, Föhn in Zürich; in labiler Luft ein Cumulonimbus über dem Kamm) oder «Thermal» (Thermik über dem Mittelland: Cumulus mit flacher Basis, unter einer Inversion breit, Cumulonimbus mit Amboss an der Tropopause, Blauthermik). Temperatur, Taupunkt und Sonneneinstrahlung einstellbar, sieben Wetterlagen per Knopf. Diagramm mit Umgebung, Paket (trocken orange, gesättigt grün), Taupunkt und roten oder blauen Flächen, wo das Paket wärmer oder kälter ist; Ergebnisse wie Wolkenbasis, Nullgradgrenze und Föhnwirkung
- Reiter Stability: Gradient der Umgebung (ELR), isotherme Schicht oder Inversion mit Dunst darunter. Ein trockenes oder gesättigtes Paket 1,000 ft anheben oder hinunterdrücken und loslassen: es schwingt zurück, bleibt oder läuft davon (etwa 40-fach beschleunigt). Fächer DALR, SALR, ELR mit den Bereichen absolut stabil, bedingt labil, absolut labil
- Reiter Clouds: die zehn Wolkengattungen in ihren Höhen über den Alpen, je mit Aussehen, Entstehung, Niederschlag, Vereisung und Turbulenz, dazu die drei Stockwerke
- Oben rechts Höhe, Temperatur des Pakets und der Umgebung, Taupunkt und relative Feuchte, Abkühlung gerade jetzt; oben links eine Ansage (Kondensation, freie Konvektion, Föhn)
- 18 Lektionen in vier Gruppen (Temperatur und Höhe, Wasserdampf und Wolke, Stabilität, Konvektion und Wolken), je mit «Exam tip» und Frage

### Bauen

Die Quellen liegen in `atmosphaere/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Umgebung, Paket trocken- und feuchtadiabatisch, Wolkenbasis, Föhn, Thermik, Stabilität, Auslenkung, auch mit `node` prüfbar; `10-basis.js` Massstab und Zustand; `20-szene.js` Bild, Himmel, Linien und Beschriftungen wie im Hochgeschwindigkeits-Modell; `25-gelaende.js` Alpen, Seen, Orte; `30-wolken.js` Wolkenballen, Niederschlag, die zehn Gattungen; `35-diagramm.js` Diagramme; `40-paket.js` Luftpaket, Wolken nach Rechnung, Tafel; `60-lektionen.js`; `70-start.js` Kameras, Anzeigen, Bedienung).

```sh
node atmosphaere/src/build.js
node atmosphaere/src/pruefen.js
```

baut `atmosphaere/index.html` und prüft den Rechenkern (Föhn, Wolkenbasis, Wetterlagen, Stabilität, Auslenkung). Mit `DEBUG=1` entsteht `debug.html` mit Zugängen für Tests; diese Datei gehört nicht ins Repository.

### Hinweis

Lernmodell, nicht für die Flugvorbereitung. Gerechnet wird mit den Werten der EASA-Prüfung: trockenadiabatisch 3 °C/1000 ft, Taupunkt im aufsteigenden Paket −0,5 °C/1000 ft (Wolkenbasis Spread × 400 ft), ISA 1,98 °C/1000 ft, Tropopause 36,000 ft. Der feuchtadiabatische Gradient wird aus Temperatur und ISA-Druck gerechnet (etwa 1,2 bis 2,8 °C/1000 ft). Im Lee sinkt die Luft trocken wie im Lehrbuch-Föhn; das Paket mischt sich nie mit der Umgebung. Gelände frei gestaltet (Tessin 1,000 ft, Pass 10,000 ft, Zürich 1,500 ft, Gipfel und Täler erfunden), Höhen doppelt gezeichnet, Wolkenformen schematisch. Höhen der Wolkengattungen nach den üblichen Stockwerken der mittleren Breiten. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## EFIS, Autopilot und FMS

`cockpit-systeme/` (Seitentitel «EFIS, Autopilot & FMS», auf Englisch) zeigt die Avionik eines Verkehrsflugzeugs für das Fach 022 Instrumentation: Bildschirme, Luftdaten, Trägheitsnavigation, Autopilot mit Flugmodusanzeige und FMS. Gebaut im Cockpit des A321neo aus `a321neo/` (seit 15.12.2026, vorher in der E195-E2), im Anflug auf Zürich Piste 27 (Dejan, 14.12.2026). Betriebsarten, FMA und Bedienung folgen der Airbus-Logik (FCU: ziehen = gewählt, drücken = verwaltet). Reiter Lessons · Displays · Air data · Autopilot · FMS.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/cockpit-systeme](https://djsunji.github.io/3dshizzl/cockpit-systeme/)

- Cockpit des A321neo mit sechs Bildschirmen (PFD, ND, obere und untere ECAM-Anzeige, ND, PFD), FCU und EFIS-Bedienfeldern im Blendschutz, Hauptwarnleuchten, zwei MCDUs, Schub- und Klappenhebel, Sidesticks, Überkopfpaneel. Die Seite zeichnet ihre Anzeigen auf die Bildschirme des A321 (1040 × 800 mittig auf dem quadratischen Bildschirm) und führt die FCU-Fenster (Striche und Punkt bei verwalteten Werten) und die Leuchtbalken von AP1, A/THR, FD und APPR. Oben rechts immer das PFD des Kapitäns. Im Cockpit führt ein Tipp auf einen Bildschirm, die FCU oder eine MCDU dorthin; aus der Nähe lassen sich an der FCU die Tasten drücken, die Drehknöpfe drehen (linke Hälfte zurück, rechte vor) und die Fenster antippen (ziehen oder drücken), an der MCDU die Seitentasten (F-PLN, DIR, PROG, PERF, INIT, DATA) und die linken Zeilentasten; ein Tipp aufs ND oder auf den Drehschalter am EFIS-Bedienfeld wechselt ARC/ROSE/PLAN
- Reiter Displays: Teile des PFD zum Antippen (FMA, Fluglage, Flight director, Fahrt- und Höhenband, Variometer, Kurs, ILS, Radiohöhe), ND als ARC, ROSE und PLAN mit 5 bis 80 NM, Tabelle der Farben (Airbus: aktiv grün, vorgewählt blau, verwaltete Ziele magenta, Flugplan grün)
- Reiter Air data: drei Staurohre, statische Anschlüsse, Anstellwinkelgeber und TAT-Sonde am Bug des A321, Weg der Daten zu den drei ADIRUs und über die Bildschirmrechner (DMC) zu den Anzeigen; was der Luftdatenrechner aus pt, ps und TAT rechnet; verstopftes Pitotrohr, verstopfte statische Öffnung, Ausfall ADR 1 mit Flaggen und Vergleich links/rechts (der betroffene Fühler wird rot). IRS: Ausrichtung am Gate mit Erddrehung (waagrechter und senkrechter Teil, über 78,25° keine Ausrichtung), Drift mit und ohne GNSS. Laserkreisel mit zwei Strahlen, Interferenzstreifen, Lock-in und Dither
- Reiter Autopilot: Steigflug mit NAV, OP CLB und ALT*, die V/S-Falle (Schub am Anschlag, Fahrt fällt), ILS-Anflug mit LOC und G/S bis zum Aufsetzen, freier Flug. FCU mit SPD, HDG, ALT, V/S und den Griffen ziehen/drücken; wer bedient, übernimmt, der Rest des Ablaufs fällt weg. FMA in der Airbus-Reihenfolge Schub · vertikal · seitlich · eingeschaltet, mit aktiven (grün) und vorgewählten (blau) Betriebsarten und Rahmen bei jedem Wechsel
- Reiter FMS: verwalteter Sinkflug aus FL150, MCDU mit F-PLN, PERF (Sinkflug), INIT, PROG und Position monitor, DIR TO über die Zeilentasten, Top of descent, Cost index
- 21 Lektionen in vier Gruppen, je mit Erklärung, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `cockpit-systeme/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Normatmosphäre, Luftdatenrechner, Flugzeug als Massenpunkt, Autopilot- und Autothrust-Modi, Route und VNAV-Pfad, IRS und Laserkreisel; auch mit `node` prüfbar; `10-basis.js`; `20-szene.js`; `30-flugzeug.js` A321 mit seinem Cockpit, Anker, FCU-Fenster und Leuchten, Sonden, ADIRUs und Bildschirmrechner; `35-welt.js` Gelände, Flughafen, ILS, Route; `40-anzeigen.js` PFD, ND, ECAM (E/WD und SD), MCDU und die Airbus-Namen der Betriebsarten (`abAt`, `abVert`, `abLat`; die Rechnung führt eigene Kürzel wie FLCH, ASEL, LNAV); `45-irs.js` Laserkreisel und Erddrehung; `60-lektionen.js`; `70-start.js` Kameras, Bedienung). Der A321neo kommt beim Bauen aus `a321neo/src/a321-auszug.js` mit `{ kabine: true }` (`window.makeA321Kabine`); `API.ck` in `a321neo/src/kabine-anim.js` gibt Bildschirme, FCU-Zeichnung, Leuchten, Hebel und die Umrechnung eines Treffers auf Blendschutz oder MCDU in mm. Rechenwerte: 75 t, 122,6 m², 2 × 130 kN (so gewählt, dass die Lektionen gleich ablaufen wie vorher), VMO 350 kt; typische Werte, keine Airbus-Daten. Die Bilder auf den Bildschirmen sind Lehrbilder, nicht die Airbus-Darstellung.

```sh
node cockpit-systeme/src/build.js
node cockpit-systeme/src/pruefen.js
```

`DEBUG=1 node cockpit-systeme/src/build.js` schreibt stattdessen `debug.html`.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Die Bildschirme folgen dem Aufbau der E-Jets (Primus Epic), sind aber vereinfacht gezeichnet und keine Kopie der echten Anzeigen. Die Flugphysik ist ein Massenpunkt (52 t, 103 m², einfache Polare), die Modi und ihre Namen (SPDt/SPDe, FLCH, ASEL, VPTH, VALT, LIM, RETARD) folgen den E-Jets, ihre Regeln sind vereinfacht. Wegpunkte, Höhen und Geschwindigkeiten der Route sind erfunden. Ausrichtzeiten des IRS (10, 12, 17 Minuten, keine Ausrichtung über 78,25°) und Drift sind typische Werte. Für echte Werte gelten das Flughandbuch und die Unterlagen der Flugschule. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Flugzeugsysteme: Hydraulik, Fahrwerk, Elektrik, Treibstoff, Feuer

`systeme-e195/` (Seitentitel «Airliner Systems: Hydraulics, Gear, Electrics & Fuel», auf Englisch) zeigt die Systeme eines Verkehrsflugzeugs für das Fach 021 Airframe, Systems & Power Plant. Gebaut im A321neo aus `a321neo/` mit durchsichtiger Haut (Regler im Reiter Lessons); Flüssigkeit, Strom und Löschmittel laufen als Punkte durch die Leitungen des Modells. Bis zum 15.12.2026 stand hier die E195-E2; der Ordnername ist geblieben, damit die Adresse gleich bleibt (Dejan, 14.12.2026). Alle Zahlen sind Lehrwerte, keine Airbus-Daten.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/systeme-e195](https://djsunji.github.io/3dshizzl/systeme-e195/)

- Reiter Hydraulics: Green, Blue und Yellow mit 3000 psi; Green von der Pumpe an Triebwerk 1, Yellow von Triebwerk 2 und einer elektrischen Pumpe, Blue von einer elektrischen Pumpe und der RAT; die PTU überträgt Leistung zwischen Green und Yellow. Fälle Triebwerksstart, Ausfall Triebwerk 1 (PTU hält Green), Leck in Green (zuerst RSVR LO LVL, dann SYS LO PR) und beide Triebwerke aus (RAT, nur Blue). Hydraulikseite, Verbraucherliste und Druckverlauf
- Reiter Gear: Einfahren und Ausfahren mit Klappen, Uplocks und Downlocks (drei grün, rot, keine Lampe), Notausfahren mit der Kurbel (Gravity Extension) bei Ausfall von Green; Landung auf der Piste mit Autobrake LO/MED oder Handbremsung, Anti-Skid ein/aus, Piste trocken/nass/überflutet mit Schlupf, Aquaplaning, Bremstemperatur und geplatztem Reifen
- Reiter Electrics: IDG mit konstanter Frequenz (400 Hz) gegen Generator direkt am Triebwerk (Regler N2), AC BUS 1/2, AC ESS, DC BUS 1/2, DC BAT, DC ESS, TR 1/2, ESS TR, statischer Wechselrichter, Batterien, EXT PWR, APU GEN und Notgenerator (vom blauen System angetrieben); Fälle Bodenstrom, Triebwerksstart, IDG-Ausfall und ELEC EMER CONFIG
- Reiter Fuel: Flügeltanks und Mitteltank (Strahlpumpen füllen die Flügeltanks nach), Crossfeed, Ungleichgewicht und Treibstoffleck (Kontrolle «FOB + F.USED», kein Crossfeed bei Leck)
- Reiter Fire: Triebwerksfeuer mit zwei Feuermeldeschleifen, ENG FIRE-Drucktaste und Agent 1/2, APU-Feuer am Boden mit automatischer Löschung, Rauch im hinteren Frachtraum (Klasse C) mit zwei Flaschen
- 21 Lektionen in fünf Gruppen, je mit «Watch», «Try it», «Exam tip» und Frage

### Bauen

Die Quellen liegen in `systeme-e195/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechnungen: Hydraulikdruck und Füllstand, Fahrwerk, Landung mit Anti-Skid, Stromverteilung, Treibstoff, Feuer; auch mit node prüfbar; `10-basis.js`; `20-szene.js`; `30-flugzeug.js` Leitungen mit Punkten, Pumpen, PTU, Räder, Bremsen, Tanks, Feuer, Bodenstrom, Piste; `40-anzeigen.js` Systemseiten und Verläufe; `60-lektionen.js`; `70-start.js`). Das Flugzeug kommt aus `a321neo/src/a321-auszug.js` mit `{ kabine: true }`; `a321neo/src/kabine-anim.js` liefert dazu die Leitungen (`tubes`), das Fahrwerk in Bug und Haupt getrennt (`gearSep`), die Räder (`wheels`), die RAT (`rat`) und die APU-Klappe (`apuFlap`). Testhaken im Browser: `window.SYS`.

```sh
node systeme-e195/src/build.js
```

## Räumliche Desorientierung: Gleichgewicht und Sehen

`orientierung/` (Seitentitel «Spatial Disorientation: Balance & Vision», auf Englisch) zeigt das Gleichgewichtsorgan und das Auge für das Fach 040 Human Performance & Limitations. Gebaut mit der Cessna 172 aus `cessna-172/`, des A321neo aus `a321neo/` und der Piste 27 (Dejan, 14.12.2026).

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/orientierung](https://djsunji.github.io/3dshizzl/orientierung/)

- Reiter Balance: Person auf dem Drehstuhl, daneben das vergrösserte Innenohr mit den drei Bogengängen (Endolymphe, Cupula) und dem Otolithenorgan (Kristalle auf der Gallertschicht). Drehen und Anhalten, Kopf senken in der Drehung (Coriolis), Zurückkippen, Beschleunigen und Bremsen auf dem Schlitten; rosa ist, was die Person spürt
- Reiter Flight: Cessna 172 in der Wolke mit rosa «gefühltem» Flugzeug und Künstlichem Horizont: the leans, graveyard spiral, Coriolis in der Kurve; A321neo beim Durchstarten in der Nacht (somatogravische Täuschung), nach Gefühl oder nach Instrumenten geflogen, mit GPWS-Warnung
- Reiter Vision: aufgeschnittenes rechtes Auge mit Hornhaut, Linse, Netzhaut (Zapfen und Stäbchen), Fovea und blindem Fleck; Tag, Nachtsehen mit Dunkelanpassung, Flugzeug auf Kollisionskurs im blinden Fleck, Leerfeld-Kurzsichtigkeit
- Reiter Approach: Anflug des A321neo auf die Piste 27, ansteigend, abfallend, schmal, breit und Black hole bei Nacht; 3°-Gleitweg gegen den geflogenen Weg, PAPI, Bild der Piste aus dem Cockpit im Vergleich
- 20 Lektionen in vier Gruppen, je mit Watch, Try it, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `orientierung/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechnungen: Bogengänge, Otolithen, gefühlte Lage, Flugfälle, Dichte der Zapfen und Stäbchen, Dunkelanpassung, Anflugwege, PAPI; auch mit node prüfbar; `10-basis.js`; `20-szene.js`; `30-kopf.js` Person, Stuhl, Innenohr; `40-flug.js` Cessna, A321neo, Gelände, Wolken; `45-auge.js`; `50-piste.js`; `60-lektionen.js`; `70-start.js`). Die Cessna wird aus `instrumente/src/c172-auszug.js`, der A321neo aus `a321neo/src/a321-auszug.js` (Option `srgb`) übernommen.

```sh
node orientierung/src/build.js
node orientierung/src/pruefen.js
```

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Aufbau angelehnt an die E-Jets (drei Hydrauliksysteme mit 3000 psi, zwei IDG, APU-Generator, RAT, zwei Flügeltanks), aber vereinfacht; Zeiten, Mengen und Drücke sind typische Werte. Landung mit 52 t und 130 kt, Reifendruck 180 psi, Aquaplaning nach 9 √p (Beginn) und 7,7 √p (drehender Reifen), Reibung auf nasser und überfluteter Piste geschätzt. Grundlagen: EASA CS 25.729 (Fahrwerk), 25.735 (Bremsen), 25.857 (Frachträume), 25.1351 (Elektrik) und 25.1195 bis 25.1203 (Feuerschutz), dazu die EASA-Lernziele 021. Für echte Werte gilt das Flughandbuch. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Instrumentenverfahren: Warteschleife, SID, STAR und Anflug

`verfahren/` (Seitentitel «Instrument Procedures: Holding, SID, STAR & Approach», auf Englisch) zeigt Instrumentenverfahren für die Fächer 010 Air Law, 033 Flight Planning und 062 Radio Navigation im echten Gelände um Zürich (Dejan, 14.12.2026). Der A321neo fliegt die Verfahren. Reiter Lessons · Hold · SID/STAR · Approach · View · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/verfahren](https://djsunji.github.io/3dshizzl/verfahren/)

- Reiter Hold: Warteschleife über dem VOR/DME RDY (Anflugkurs 222°, 7000 ft). Kurs beim Ankommen wählbar, die drei Sektoren leuchten auf und der A321neo fliegt das passende Einflugverfahren (direkt, parallel, versetzt). Rechts- oder Linkskurven, 7000 ft (1 min) oder FL150 (1,5 min), Wind mit dreifachem Vorhaltewinkel und angepasster Abflugzeit. Schutzraum mit 984 ft und 5-NM-Puffer, tiefste Wartehöhe aus dem Gelände
- Reiter SID/STAR: Abflug von Piste 28 mit Hindernisfläche 2,5 % ab 16 ft über dem Pistenende, 3,3 % und dem höheren Gradienten bis zu einer Höhe (SID mit Linkskurve oder gerade über die Lägern), Kurve nicht unter 394 ft über dem Pistenende. STAR von FL150 nach RDY mit Höhen- und Geschwindigkeitsbeschränkungen. Höhenprofil und Karte
- Reiter Approach: ILS oder LOC auf Piste 14 mit Anfangs-, Zwischen- und Endanflug als Wannen (Haupt- und Nebenzone, MOC 984/492/246 ft), Stufenfix, DA und MDA, CDFA, Landung oder Fehlanflug mit 2,5 %. Mindestsektorhöhen 25 NM
- 17 Lektionen in drei Gruppen, je mit Erklärung, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `verfahren/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Kurven, Wartesektoren und der Flug in der Warteschleife mit Wind, auch mit `node` prüfbar; `10-basis.js` Gelände, Piste, Wegpunkte, Zustand; `20-szene.js` Bild, Himmel, Gelände; `30-objekte.js` A321neo, Schutzräume, Sektoren, MSA; `40-flug.js` alle Flüge und Mindesthöhen aus dem Gelände; `45-lage.js` Bild der Lage; `50-anzeige.js` Beschriftungen, Karte, Profile; `60-lektionen.js`; `70-start.js` Zeit, Kameras, Bedienung).

```sh
node verfahren/src/build.js
node verfahren/src/pruefen.js
```

`build.js` fügt alles zu `verfahren/index.html` zusammen und schneidet die Aussenhaut des A321neo aus `a321neo/src/js/` aus (mit `a321neo/src/a321-auszug.js`). Gelände und Luftbild kommen zur Laufzeit aus `luftraum/` (`zh-data.js`, `zh-aerial.webp`, `zh-airport.webp`). `pruefen.js` prüft die Sektorgrenzen und fliegt die Warteschleife für alle Kurse und mehrere Winde.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Die Verfahren (Warteschleife RDY, STAR LUNOR 1R, SID TOLVA 1W, Anflüge auf Piste 14) sind für den Unterricht erfunden; die echten Karten stehen im Schweizer AIP. Mindesthöhen und Gradienten sind aus dem Geländemodell mit den Werten aus PANS-OPS (ICAO Doc 8168) gerechnet, die Flächen aber vereinfacht (Warteraum als runde Form, ILS-Flächen als eine schiefe Ebene, ohne Gebäude und Masten). Gelände und Luftbild © swisstopo. Höhen im Bild 3-fach gestreckt.

Lernmodell, nicht für den Flugbetrieb. Bogengänge als Hochpass erster Ordnung (Zeitkonstante 8 s, Schwelle etwa 2°/s), die gefühlte Lage gleitet mit 10 s zur Lotrichtung der Otolithen. Die senkrechten Bogengänge sind vereinfacht in den Ebenen der Achsen gezeichnet. Anflugwege so geflogen, dass der Winkel der Piste im Bild gleich bleibt; Black hole nach Kraft (1978). Dichte der Zapfen und Stäbchen nach Østerberg (1935), vereinfacht. Inhalte nach den EASA-Lernzielen 040. Three.js r147 wie die neueren Modelle. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Wirbelschleppen und Windscherung (Wake Turbulence & Windshear)

`wirbelschleppen/` (Seitentitel «Wake Turbulence & Windshear», auf Englisch) zeigt Wirbelschleppen, die Staffelung nach Kategorien und den Microburst für die Fächer 070 Operational Procedures, 050 Meteorology und 081 Principles of Flight (Dejan, 14.12.2026). Reiter Lessons · Vortices · Spacing · Windshear · Info. Piste 27 und Flughafen wie in `startstrecken/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/wirbelschleppen](https://djsunji.github.io/3dshizzl/wirbelschleppen/)

- Reiter Vortices: eine Boeing 777-9 (220 t, aus der 777-300ER von `edto/` beim Bauen umgebaut: 76,7 m lang, 71,8 m Spannweite mit Klappspitzen, GE9X; mit Fahrwerk), Dejans A321neo oder Dejans Cessna 172 im Anflug, beim Start oder waagrecht auf 3'000 ft. Die beiden Wirbel als Kerne (Farbe nach Stärke) und als Rauch, der um die Kerne kreist; Querschnitt mit Pfeilen (Abwind zwischen den Wirbeln, Aufwind aussen). Seitenwind, Gegen- oder Rückenwind, ruhige oder unruhige Luft. Grafiken: Weg der Kerne von hinten gesehen (Sinken, Bodeneffekt, Seitenwind) und Stärke über die Zeit
- Reiter Spacing: zwei Flugzeuge hintereinander, Anflug (NM) oder Start (s, von Abheben zu Abheben), ICAO Doc 4444 oder RECAT-EU mit Matrix der Mindestabstände. Das folgende Flugzeug fliegt auf dem Gleitweg, darunter oder darüber mit Aufsetzen hinter dem Aufsetzpunkt; beim Start rotiert es früh oder spät. Rollmoment der Wirbel gegen die volle Querruderwirkung, Querneigung, Fluglageanzeige, Ansicht aus der Nase
- Reiter Windshear: Microburst (1,7 km breit) im Anflug oder im Steigflug, mässig, stark oder schwer; die Besatzung fliegt weiter, fliegt das Escape-Manöver bei der Warnung oder weicht nach der vorausschauenden Warnung aus. Gewitterwolke, Regenschacht, Strömung bis zum Boden, Windpfeile entlang der Bahn, kleines PFD mit WINDSHEAR und Stick shaker, Grafiken Wind entlang der Bahn, Fahrt und F-Faktor
- 21 Lektionen in drei Gruppen, je mit Erklärung, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `wirbelschleppen/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Wirbelpaar mit Spiegelwirbeln am Boden, Zerfall, Begegnung mit Streifenmethode, Staffelungstabellen, Microburst nach Oseguera-Bowles und Flug des A321neo hindurch, auch mit `node` prüfbar; `10-basis.js`; `30-objekte.js` Flugzeuge, Fahrwerk der 777 und Lichter; `40-wirbel.js` Kerne, Rauch, Querschnitt, Microburst; `45-ablauf.js`; `50-anzeige.js` Anzeigen und Grafiken; `60-lektionen.js`; `70-start.js`).

```sh
node wirbelschleppen/src/build.js
```

Das Skript übernimmt beim Bauen `startstrecken/src/js/20-szene.js` (Gelände für den Anflug bis 30 km nach Westen verlängert und in der Anflugachse flach) und `startstrecken/src/js/35-flughafen.js`, schneidet der A321neo aus `a321neo/src/js/` aus (`a321neo/src/a321-auszug.js`, Option `srgb`) und die Cessna 172 aus `cessna-172/src/js` (`propeller/src/c172-auszug.js`) und die 777-300ER aus `edto/src/js/30-flugzeug.js`, die dabei zur 777-9 wird.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Wirbel nach dem Lehrbuch: elliptische Auftriebsverteilung (Abstand π/4 · Spannweite, Zirkulation m · g ÷ (ρ · V · b₀)), jedes Stück der Spur bewegt sich für sich (zwei Wirbel mit Spiegelwirbeln, Wind, Zerfall nach einer Lebensdauer von 5, 3 oder 2 Bezugszeiten je nach Luft). Rollmoment aus der Streifenmethode, Steuerung und Trägheit typische Werte. Microburst nach Oseguera und Bowles (NASA TM-100632), Flug als Massenpunkt mit typischen, gerundeten Werten des A321neo, keine Herstellerdaten. Mindestabstände nach ICAO Doc 4444 und RECAT-EU (EUROCONTROL, Abflug in Sekunden). Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## RVSM: Reduzierte vertikale Staffelung (Reduced Vertical Separation Minimum)

`rvsm/` (Seitentitel «RVSM: Reduced Vertical Separation», am Handy kurz «RVSM», auf Englisch) zeigt RVSM für die Fächer 070 Operational Procedures, 010 Air Law, 022 Instrumentation und 033 Flight Planning (Dejan, 15.12.2026). Reiter Lessons · Levels · Altimetry · Contingency. Alle Höhen im Massstab 1 : 1: 1000 ft sind 305 m, der A321neo ist 44,5 m lang.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/rvsm](https://djsunji.github.io/3dshizzl/rvsm/)

- Reiter Levels: ein Stapel Flugflächen von FL260 bis FL450 auf einer Luftstrasse über einer Wolkendecke, Ostflächen blau, Westflächen orange, Dejans A321neo rosa (über seiner Gipfelhöhe eine 787-9). Verkehr aus allen Flugzeugmodellen des Repos (A321neo, Boeing 777-9, 747-8, 787-9, 737-200, Airbus A350-900, A380, Dash 8-400 nur bis FL270), jeder Typ nur bis zu seiner Gipfelhöhe, mit Kondensstreifen und blinkenden Blitz- und Drehlichtern, in der Ferne als Flugzeugsymbol in Flugrichtung. Ansicht «Traffic around you»: alle 12,5 s kreuzt Gegenverkehr 1000 ft darüber oder darunter, beim Kreuzen in Zeitlupe. Darunter eine Wolkendecke auf FL210 mit Quellwolken, der Himmel spiegelt sich auf den Flugzeugen; die Flächen blassen nahe der Kamera aus und zeigen dort ein 1-km-Raster. Umschalten zwischen «Before RVSM» (2000 ft über FL290, 7 Flächen) und RVSM (1000 ft bis FL410, 13 Flächen), missweisender Kurs als Regler (Halbkreisregel), Tabelle der Reiseflughöhen FL250–FL510 zum Antippen, Schalter «RVSM approved» (aus: 2000 ft Schutzraum, die Flächen darüber und darunter bleiben frei), Massstab des RVSM-Luftraums FL290–FL410
- Reiter Altimetry: eigenes Flugzeug auf FL350, eine Boeing 777-9 auf FL360 kreuzt darüber (beim Kreuzen in Zeitlupe). Regler für die Höhenmesserfehler beider Flugzeuge (ASE), Autopilot und starke Turbulenz (FTE); Balken zeigen die wahre Höhe gegenüber der Fläche (TVE), ein Pfeil den wirklichen Abstand. Grafiken: Fehlerbudget ASE, FTE, TVE mit den Grenzen ±65, ±200 und ±300 ft und «Fuss je Hektopascal» über der Höhe (27 ft am Boden, 88 ft auf FL350). Ansicht «Static ports»: die Statikdruck-Abnahmen am Bug mit dem «RVSM critical area»
- Reiter Contingency, vier Abläufe mit Zeitleiste, Ereignissen und Grafik: Ausfall eines Luftdatenrechners (Höhenmesser über 200 ft auseinander, «UNABLE RVSM DUE EQUIPMENT», 2000 ft, Sinken auf FL280), Ausweichen ohne Freigabe über dem Ozean (30°, 5 NM, 500 ft, Draufsicht), Wirbelschleppe eines A380 von 1000 ft darüber (mit dem Vorfall der Challenger 604 über dem Arabischen Meer 2017) (Wirbel sinken 2,4 m/s, mit oder ohne SLOP 1,5 NM rechts) und Steigen auf FL330 gegen Verkehr auf FL340 (mit 3000 ft/min bis zuletzt TA und RA «LEVEL OFF», mit 1500 ft/min in den letzten 1000 ft kein RA), mit Höhenmessern oder Variometer samt RA-Band oben rechts
- 16 Lektionen in drei Gruppen (Why RVSM, Approval and equipment, Flying in RVSM airspace), je in Schritten Watch · Try it · Exam tip · Question

### Bauen

Die Quellen liegen in `rvsm/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Reiseflughöhen nach ICAO Annex 2, Normatmosphäre, Höhenfehler und die vier Abläufe, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` Bühne aus `orientierung/`; `30-objekte.js` Himmel, Wolken, Platten, Flugzeuge, Wirbel; `40-ablauf.js`; `60-lektionen.js`; `70-start.js`).

```sh
node rvsm/src/build.js
node rvsm/src/pruefen.js
```

Das Skript schneidet den A321neo aus `a321neo/src/js/` aus (`a321neo/src/a321-auszug.js`) und die übrigen Flugzeuge mit `gemeinsam/flugzeug-auszug.js` aus ihren Ordnern (`b777-9/`, `b747-8/`, `b787-9/`, `a350-900/`, `a380/`, `b737-200/`, `dash8-400/`), je als Funktion `makeB7779`, `makeB7478` usw. Die Seite baut jedes Modell erst, wenn es im Bild gross genug wird, höchstens eines je Bild; Kopien im Verkehr teilen Formen und Werkstoffe. Zum Prüfen im Browser: `window.RVSM` (Zustand, Lektionen, Ansichten).

### Flugzeuge für andere Seiten: `gemeinsam/flugzeug-auszug.js`

Schneidet das Aussenmodell einer Flugzeugseite aus ihren Quellen (Rumpf, Flügel, Leitwerk, Fahrwerk, Triebwerke; ohne Kabine, Cockpit, Systeme und Vorfeld) und gibt den Quelltext einer Baufunktion zurück. Geht für alle Seiten, deren `src/js/01-core.js` die Marken «Mathe», «const scene = new T.Scene();» und «Geometrie-Helfer» hat: heute `b747-8`, `b777-9`, `b787-9`, `a350-900`, `a380`, `b737-200` und `dash8-400`.

```js
const src = require('gemeinsam/flugzeug-auszug.js')(repo, 'b777-9', 'makeB7779');
// im Browser: const M = makeB7779(THREE, renderer, { srgb, low });
// M.ROOT (Nase nach +x, links −z), M.root (Achsen der Quelle), M.comps, M.ENG, M.poseGear(1 aus, 0 ein), M.spin(winkel)
```

Das Fahrwerk ist eingefahren. Fehlt eine Marke, bricht der Bau mit einer Meldung ab.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Grundlagen: ICAO Annex 2 (Tabelle der Reiseflughöhen), Doc 7030 und Doc 4444 (15.2 Ausweichen ohne Freigabe in ozeanischem Luftraum, 16.5 SLOP), EASA Part-SPA.RVSM und CS-ACNS, FAA AC 91-85B (Grenzen der Höhenhaltung und meldepflichtige Fehler: TVE 300 ft, ASE 245 ft, AAD 300 ft), ICAO-Unterlagen zur RVSM-Ausbildung (75 ft am Boden, 200 ft zwischen den Höhenmessern, 150 ft Überschwingen, 1500 ft/min in den letzten 1000 ft). Alle Flugzeuge fliegen mit 485 kt über Grund. Die TCAS-Logik ist vereinfacht (TA bei 48 s, RA bei 35 s wie über FL200), die Wirbel sinken gleichmässig. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Funkausbreitung: HF, VHF und SATCOM (Radio Propagation)

`funk/` (Seitentitel «Radio Propagation: HF, VHF & SATCOM», auf Englisch) zeigt, wie Funkwellen über den Nordatlantik kommen, für die Fächer 062 Radio Navigation und 090 Communications (Dejan, 15.12.2026). Reiter Lessons · HF · VHF · Data link · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/funk](https://djsunji.github.io/3dshizzl/funk/)

- Ansicht HF: eine senkrechte Wand auf dem Grosskreis von Shanwick Radio (Ballygreen, Irland) Richtung New York, darin die Schichten D, E, F1 und F2 als leuchtende Bänder. Tag und Nacht gleiten: D verschwindet, E wird schwach, F1 und F2 werden eine höhere F-Schicht. Strahlen der Raumwelle im Fächer (alle 6°) mit laufenden Strichen, gespiegelt an der scheinbaren Höhe auf der runden Erde; der steilste Strahl, der zurückkommt (weiss), bestimmt die Sprungdistanz. Bodenwelle (grün, über See oder Land), tote Zone (rot), in der D-Schicht geschluckte Strahlen (rot) und entweichende (grau). Frequenz von 200 kHz bis 30 MHz, Flugzeug auf dem Track mit Empfang, MUF und LUF
- Ansicht Globe: die Ionosphäre um die ganze Erde, auf der Tagseite dicht, auf der Nachtseite dünn
- Ansicht VHF: Sichtlinie zwischen der Station an der irischen Küste und dem Flugzeug über der 4/3-Erde (daher 1,23 × √h), Funkhorizont jeder Antenne, Reichweite in Flughöhe als Ring. Höhen in dieser Ansicht 15-fach, damit man die Wölbung der Erde sieht
- Ansicht SATCOM: geostationärer Satellit (bei 15° W, zur Veranschaulichung) mit Rand der Abdeckung, Iridium mit 66 Satelliten in 6 polaren Bahnen, Wege der Nachrichten Flugzeug – Satellit – Bodenstation – Shanwick OAC (Prestwick) oder Gander. Reiter Data link: CPDLC mit Logon EGGX/CZQX, Steigflug-Anfrage, ADS-C-Meldung und Übergabe bei 30° W
- 16 Lektionen in fünf Gruppen (Funkwellen, Ionosphäre, HF, VHF, über dem Ozean), je mit «Exam tip» und Frage

### Bauen

Die Quellen liegen in `funk/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Schichten, Strahlen, Sprungdistanz, tote Zone, MUF/LUF, Bodenwelle und VHF-Sicht, auch mit `node` prüfbar; `10-basis.js` Orte und der Schnitt; `20-szene.js` Erde und Weltraum wie in `gnss/`; `30-objekte.js` Wand, Strahlen, Stationen, Flugzeug, VHF, Satelliten; `40-rechnen.js`; `50-anzeige.js` Beschriftungen, Anzeigen, CPDLC; `60-lektionen.js`; `70-start.js` Kameras und Bedienung).

```sh
node funk/src/build.js
node funk/src/pruefen.js
```

Die Erdbilder kommen zur Laufzeit aus `navigationsglobus/earth.webp` und `gnss/earth-night.webp`, `gnss/earth-water.webp`. `pruefen.js` prüft den Rechenkern und die Fälle, die die Lektionen versprechen (zum Beispiel: 13,3 MHz nachts, Flugzeug auf 500 NM in der toten Zone, auf 5,6 MHz wieder Empfang).

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Strahlen an der scheinbaren Höhe gespiegelt (Sekantengesetz), Lehrbuchwerte für einen Wintertag bei mittlerer Sonnenaktivität (E 2,6 MHz, F1 4 MHz, F2 9 MHz auf 300 km am Tag, F 5 MHz auf 350 km in der Nacht). Dämpfung in der D-Schicht und Reichweite der Bodenwelle sind einfache Lehrformeln, keine Vorhersage. Höhen von Schichten, Strahlen und Flugzeug 3-fach gestreckt (VHF 15-fach), Satelliten in wahrer Höhe. Erdbilder NASA Blue Marble und Black Marble. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Staffelung im Reiseflug und Nordatlantik (En-route Separation)

`staffelung/` (Seitentitel «En-route Separation and the North Atlantic», auf Englisch) zeigt die Staffelung nach ICAO Doc 4444 (PANS-ATM) und die Verfahren im Nordatlantik für die Fächer 010 Air Law und 070 Operational Procedures (Dejan, 15.12.2026). Reiter Lessons · Longit. · Lateral · Radar · NAT. Die senkrechte Staffelung steht im RVSM-Modell (`rvsm/`).

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/staffelung](https://djsunji.github.io/3dshizzl/staffelung/)

- Reiter Longit.: Dejans A321neo hinter einer Boeing 777-9 auf FL350 ohne Radar. Zeit (15 min, 10 min mit Navigationshilfen, 5 und 3 min wenn der vordere 20 oder 40 kt schneller ist), DME (20 NM, 10 NM), Machzahl-Technik (10 bis 5 min) und Gegenkurs (senkrechte Staffelung 10 min vor und nach dem Kreuzen, früher mit DME). Grünes Band = Abstand, Tor = verlangtes Minimum, Grafik Abstand über die Zeit
- Reiter Lateral: beide überfliegen ein VOR, NDB oder einen Fix und fliegen auf Kursen mit wählbarem Winkel weg (15°, 30°, 45°); Ring 15 NM, die 777 darf auf FL350, sobald die Seitenstaffelung besteht. Draufsicht als Grafik
- Reiter Radar: 5 NM oder 3 NM als «Puck» (Radius = Minimum, ±1000 ft); kreuzende Kurse mit Radarvektor, Aufholen mit Geschwindigkeitskontrolle, Radarausfall (10 min nötig, der Lotse lässt sinken)
- Reiter NAT: organisiertes Track-System westwärts (Tracks 1° = 60 NM, 10 min hintereinander) und mit PBCS-Tracks (½°, 23 NM, 5 min), Karte des Nordatlantiks mit den Küsten aus `navigationsglobus/land.js` und der Track-Meldung; SLOP (bis 2 NM rechts) gegen eine 777 mit Höhenfehler; Ausweichen vor einer Gewitterzelle ohne Freigabe (300 ft ab 5 NM neben dem Track, Ost links sinken / rechts steigen, West umgekehrt)
- 18 Lektionen in fünf Gruppen, je mit Erklärung, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `staffelung/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Minima und alle Fälle als Flüge über der Zeit, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` und `30-objekte.js` Himmel, Wolkendecke und Flugzeuge wie in `rvsm/`; `35-marken.js` Bänder, Tore, Puck, Funkstation mit Ring, Gewitterzelle; `40-ablauf.js`; `60-lektionen.js`; `70-start.js` Kameras, Anzeigen, Grafiken, Karte).

```sh
node staffelung/src/build.js
node staffelung/src/pruefen.js
```

Das Skript nimmt den A321neo aus `a321neo/src/js/` (`a321neo/src/a321-auszug.js`), die 777-9 über `edto/src/b777-auszug.js` aus `edto/src/js/30-flugzeug.js` und die Küstenlinien aus `navigationsglobus/land.js`. Zum Debuggen: `window.SEP`.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Minima nach ICAO Doc 4444 (Kapitel 5, 8 und 15.2.4) und NAT Doc 007; die AIP der Staaten können abweichen. Alles in wahrer Grösse, ohne Wind (Mach 0.80 auf FL350 ≈ 461 kt). Die Nordatlantik-Tracks sind Beispiele, keine echte Track-Meldung. Three.js r147 wie die neueren Modelle. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## METAR to Sky: Wetterberichte in 3D

`metar/` (Seitentitel «METAR to Sky», auf Englisch) baut aus einem METAR oder TAF den Himmel über Zürich (Fach 050 Meteorology, 15.12.2026). Man tippt einen Bericht ein oder nimmt ein Beispiel, und die Szene zeigt Wind am Windsack, Sicht und RVR, Wetter, Wolkenschichten mit Ceiling und Niederschlag. Ein A321neo fliegt dazu den ILS 14 und landet oder startet durch. Reiter Lessons · METAR · TAF · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/metar](https://djsunji.github.io/3dshizzl/metar/)

- Reiter METAR: Eingabe, Beispiele und Zufallswetter (Hochnebel, Nebel, Regen, Schauer, Gewitter, Schnee, Bise, Föhn …), jede Gruppe einzeln entschlüsselt, Trend (BECMG/TEMPO/NOSIG) zuschaltbar. Unten Wind auf den Pisten 14, 28 und 16, Ceiling, CAVOK-Bedingungen und VFR in der CTR (SERA.5005). Anflugkategorie CAT I, II oder IIIA mit RVR-Minimum und Anflugverbot, Tag, Nacht oder Zeit aus dem Bericht
- Reiter TAF: Gültigkeit als Zeitleiste mit BECMG, TEMPO, PROB und FM; mit dem Schieber die Stunde wählen, TEMPO ein- oder ausblenden, der Himmel folgt
- Reiter Practice: «Decode» fragt eine Gruppe ab (Wind, Sicht, RVR, Wetter, Wolken, Ceiling, Temperatur, QNH, Seitenwind, VFR), «Read the sky» zeigt Wetter in 3D und man wählt das passende METAR. Punkte bleiben im Browser
- Ansichten Overview, Runway, Cockpit, Side, Above. Sicht nach Koschmieder (Extinktion 3 ÷ Sicht) in der Dunst- oder Nebelschicht, Pistenlichter (Anflugbefeuerung, Mittellinie, TDZ, PAPI) bis zur RVR sichtbar, im Cockpit Weiss in der Wolke
- Wolken als Schichten aus Rauschen (FEW 1–2, SCT 3–4, BKN 5–7, OVC 8 Achtel), Stratus, Cumulus, Cirrus, CB mit Amboss und TCU, Regen- und Schneefall, Blitze, nasse oder verschneite Piste
- 18 Lektionen in vier Gruppen (Reading a METAR, On the approach, TAF, Weather at Zürich), je mit «Exam tip» und Frage; Beschriftung sparsam nach Vorschlag B

### Bauen

Die Quellen liegen in `metar/src/`: `page.html`, `base.css` und `js/` (`05-metar.js` Lesen und Schreiben von METAR und TAF, Zufallswetter, Ceiling, CAVOK, Seitenwind, auch mit `node` prüfbar; `10-basis.js` Pisten, Anflug, Zustand; `20-szene.js` Bild, Himmel, Gelände, Sichtmodell; `30-wolken.js` Wolkenschichten, Türme, Niederschlag, Blitz; `35-flughafen.js` Lichter, Windsack, RVR-Messgeräte, A321neo; `40-wetter.js` Bericht in die Szene, Anflugentscheid; `50-berichte.js` Beispiele; `60-lektionen.js`; `65-uebung.js` Übung; `70-start.js` Kameras, Anzeigen, Bedienung).

```sh
node metar/src/build.js
node metar/src/pruefen.js
```

baut `metar/index.html` und prüft den Rechenkern (Gruppen, Trend, TAF-Änderungen, Ceiling, CAVOK, Seitenwind, 600 Zufallsberichte hin und zurück). Mit `DEBUG=1` entsteht `debug.html` (`window.MS`); diese Datei gehört nicht ins Repository. Gelände und Luftbild kommen zur Laufzeit aus `luftraum/` (`zh-data.js`, `zh-aerial.webp`, `zh-airport.webp`), der A321neo aus `a321neo/src/a321-auszug.js`.

### Hinweis

Lernmodell, nicht für die Flugvorbereitung. Alle Berichte sind erfunden. Gelände (250-m-Raster, nicht überhöht) und Luftbild SWISSIMAGE aus dem Luftraum-Modell, © swisstopo. Regeln nach ICAO Annex 3, EASA-Lernzielen 050.10 und Air OPS (Anflugverbot, CMV); Minima CAT I DA 200 ft/RVR 550 m, CAT II DH 100 ft/300 m, CAT IIIA DH 50 ft/200 m als Lehrwerte, keine Zürcher Verfahrensdaten. Wolkenformen und Sicht vereinfacht. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Driftdown und Reiseflugleistung (Driftdown & Cruise Performance)

`driftdown/` (Seitentitel «Driftdown & Cruise Performance», auf Englisch) zeigt die Flugleistung im Reiseflug für das Fach 032 Performance (Dejan, 15.12.2026). Reiter Lessons · Driftdown · Routes · Cruise.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/driftdown](https://djsunji.github.io/3dshizzl/driftdown/)

- Reiter Driftdown: Dejans A321neo fliegt von Zürich über die Alpen nach Turin (frei modellierter Streifen der Alpen, 314 × 104 km, Gipfel bis etwa 14'500 ft, Höhen dreifach). Triebwerk 1 fällt aus: MCT auf Triebwerk 2, green dot oder 300 kt, Driftdown bis zur Decke mit einem Triebwerk. Bruttobahn, Nettobahn (Gradient − 1,1 %), gelbes Band 2'000 ft über dem höchsten Gelände innerhalb 5 NM, rot, wo die Nettobahn zu tief kommt. Regler für Masse, Reiseflughöhe, Temperatur, Wind aus Norden, Enteisung und Ort des Ausfalls; vier Tage zur Auswahl; Profil im Menü
- Reiter Routes: weiter nach Turin, Umkehren nach Zürich oder Ausweichroute ab ESKAP durch ein Tal; für jeden Ort des Ausfalls, welcher Weg reicht, mit Entscheidungspunkt
- Reiter Cruise: beide Triebwerke, Widerstand (parasitär, induziert, Wellenwiderstand), Leistung und spezifische Reichweite über der IAS, VMD, VMP, Vx, Vy, MRC und LRC, Tangente aus dem Ursprung mit Wind, Vergleich mit einem Propellerflugzeug; Kräftepfeile am Flugzeug und die Kurve als Tafel im Bild
- 14 Lektionen in drei Gruppen, je mit Erklärung, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `driftdown/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` ISA, Polare und Schub, Gelände, Korridor, Driftdown, Entscheidungen und Reiseflugkurven, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` aus `atmosphaere/`; `25-gelaende.js`; `30-objekte.js` A321neo und Kräftepfeile; `40-bahn.js` Bahnen und Band; `45-anzeige.js` Grafiken; `60-lektionen.js`; `70-start.js`). Das Skript schneidet den A321neo aus `a321neo/src/js/` aus (`a321neo/src/a321-auszug.js`).

```sh
node driftdown/src/build.js
node driftdown/src/pruefen.js
```

Im Browser steht `window.DRIFT` für Tests bereit (Zustand, Knöpfe, Zeit, Lektionen).

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Gelände, Täler und der Punkt ESKAP sind erfunden. Der A321neo rechnet mit gerundeten Lehrwerten, keine Herstellerdaten: Polare CD = 0,021 + 0,040 · CL² ((L/D)max ≈ 17, mit stehendem Triebwerk + 0,0035), Wellenwiderstand über M 0,74, Schub ∝ σ^0,85, flach geregelt bis ISA +10 °C. Nettobahn und Abstände nach EASA CAT.POL.A.215 und CS 25.123 (2'000 ft im Sinkflug, 5 NM beidseits). Verbrauch während des Driftdowns nicht gerechnet. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Reichweite, Flugdauer und Cost Index (Range, Endurance & Cost Index)

`reichweite/` (Seitentitel «Range, Endurance & Cost Index», auf Englisch) zeigt für die Fächer 032 Performance und 081 Principles of Flight, wie Geschwindigkeit, Höhe, Wind und Masse Reichweite und Flugdauer bestimmen (Dejan, 20.12.2026). Reiter Lessons · Range · Holding · Climb · Cost index.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/reichweite](https://djsunji.github.io/3dshizzl/reichweite/)

- Bis zu vier echte Flugzeuge (A321neo oder Dash 8-400, beide mit ATPLReady-Bemalung) fliegen nebeneinander mit der gleichen Treibstoffmenge; Tabelle oben rechts und im Menü zeigt, wer am weitesten oder am längsten kommt
- Reiter Range: Vergleich der Geschwindigkeiten (VMD, MRC, LRC, schnell bzw. beim Propeller VMP, VMD, LRC, Höchstgeschwindigkeit), der Flughöhen, des Winds und der Masse; Tafeln Widerstand (parasitär, induziert, Welle), Verbrauch mit Tangente (auch aus dem Wind), spezifische Reichweite, Höhe
- Reiter Holding: Warteschleifen über eigenen Funkfeuern; Jet am längsten bei VMD und hoch, Propeller bei VMP und tief
- Reiter Climb: Steigen mit Vx und Vy von parallelen Pisten über einen Grat; Gleiten ohne Triebwerke mit VMD (am weitesten), VMP (am längsten) und schneller, mit Wind
- Reiter Cost index: drei A321neo mit CI 0, eigenem CI und CI 999 auf der gleichen Strecke; Kosten pro NM aus Treibstoff und Zeit
- 21 Lektionen in fünf Gruppen, je mit Erklärung, «Exam tip» und Frage

Lernmodell mit vereinfachter Polare, Wellenwiderstand und Verbrauch (Lehrwerte, keine Herstellerdaten).

### Bauen

Die Quellen liegen in `reichweite/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` ISA, Polare, Verbrauch Jet und Turboprop, Kennzahlen VMD/VMP/MRC/LRC/ECON, Reise-, Warte-, Steig- und Gleitflug, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` aus `driftdown/`; `22-puffwolken.js` aus `gemeinsam/`; `25-welt.js` Boden, Wolken, Pisten, Grat, Funkfeuer; `30-flieger.js` A321neo und Dash 8-400, Spuren; `40-ablauf.js` Bahnen; `45-tafeln.js` Grafiken; `60-lektionen.js`; `70-start.js`). A321neo aus `a321neo/src/a321-auszug.js`, Dash 8-400 aus `dash8-400/src/dash8-auszug.js`.

```sh
node reichweite/src/build.js
node reichweite/src/pruefen.js
```

Mit `DEBUG=1` entsteht `reichweite/debug.html` mit `window.RW` für Tests (nicht einchecken).

## Funknavigation: VOR, ADF, RMI und HSI (Radio Navigation Instruments)

`funknavigation/` (Seitentitel «Radio Navigation: VOR, ADF, RMI & HSI», auf Englisch) zeigt die Funknavigationsinstrumente für das Fach 062 Radio Navigation (Dejan, 15.12.2026). Ein A321neo fliegt um eine VOR/DME (ALP) und ein NDB (SBK); links im Bild stehen bis zu drei Instrumente, die mitlaufen. Reiter Lessons · Fly · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/funknavigation](https://djsunji.github.io/3dshizzl/funknavigation/)

- Instrumente als Zeichnung im Bild: RMI mit VOR-Nadel (grün, einfach) und ADF-Nadel (gelb, doppelt), ADF mit fester Rose (relative Peilung), CDI mit OBS, 2° je Punkt, TO/FROM und OFF-Flagge, HSI mit Kurspfeil, Ablagebalken (5° je Punkt), TO/FROM, Steuerkursmarke, DME und CRS
- Im Bild: Kompassrose der VOR (missweisend, alle 10°, Ringe alle 10 NM), gewählter Kurs mit Richtungspfeilen, Linien zur VOR und zum NDB, Spur am Boden, auf Wunsch TO- und FROM-Seite mit dem Bereich von ±10°, Kegel über der VOR (cone of confusion), Dreieck aus Schrägabstand, Grundabstand und Höhe für das DME
- Reiter Fly: Autopilot Heading, VOR course (Abfangen mit 30°, 45° oder 90° und Halten mit Luvwinkel), NDB homing, NDB track und DME arc; Kurs (OBS), Höhe, TAS, Wind, Zeitraffer ×1 bis ×16, Flugzeug auf ein Radial setzen, Nachteffekt am ADF
- Reiter Practice: zufällige Lage, man liest das Instrument (Radial, QDM, ADF, TO/FROM, Lage des Kurses, Schrägabstand, Abfangkurs); erst nach der Antwort zeigen Rose, Linien und Werte die Lösung. Punkte bleiben im Browser
- 14 Lektionen in drei Gruppen (VOR and the RMI, ADF and NDB, HSI and DME), je mit «Exam tip» und Frage; Beschriftung sparsam nach Vorschlag B
- Ansichten Overview, Behind the A321, Map und From the side; Pfeiltasten drehen das Flugzeug, Leertaste hält an

### Bauen

Die Quellen liegen in `funknavigation/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Peilungen, Radial, QDM/QDR, CDI mit TO/FROM, DME, Autopilot, Flugschritt mit Wind und Übungsfragen, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` aus `driftdown/`; `25-gelaende.js` Landschaft, Rose, Kurs, Kegel, DVOR und NDB; `30-objekte.js` A321neo, Spur und Linien; `40-instrumente.js` RMI, ADF, CDI, HSI; `60-lektionen.js`; `65-uebung.js`; `70-start.js`). Der A321neo kommt aus `a321neo/src/a321-auszug.js`.

```sh
node funknavigation/src/build.js
node funknavigation/src/pruefen.js
```

baut `funknavigation/index.html` und prüft den Rechenkern (Radiale, QDM, relative Peilung, CDI, Kegel, DME, Abfangen mit Wind, Homing, DME-Bogen, 700 Übungsfragen). Im Browser steht `window.NAVI` für Tests bereit.

### Hinweis

Lernmodell, nicht für die Navigation. VOR/DME ALP 115.70, NDB SBK 382 kHz, Flugplatz und Landschaft sind erfunden. Missweisung überall 3° Ost. Höhen und Abstände im echten Massstab, Flugzeug und Anlagen stark vergrössert, die Zeit läuft schneller (×8). Kegel ab 50° Höhenwinkel, Nachteffekt als zufälliges Wandern der ADF-Nadel. Inhalt nach den EASA-Lernzielen 062 (VOR, ADF/NDB, DME, RMI, HSI). Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Nebel und Allwetterflugbetrieb (Fog & Low Visibility Operations)

`nebel/` (Seitentitel «Fog & Low Visibility Operations», auf Englisch) zeigt Nebel über dem Mittelland bei Zürich (Fach 050 Meteorology und 070 Operational Procedures, 16.12.2026). Eine Zeitleiste läuft über 24 Stunden von 16:00 bis 16:00 an einem Dezembertag: Der Nebel bildet sich am Abend, wird in der Nacht dicker und gefriert, hebt sich nach Sonnenaufgang zu Hochnebel und löst sich auf. Ein A321neo fliegt im Nebel den ILS 14 mit CAT I, II, IIIA oder IIIB. Reiter Lessons · Fog · Approach.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/nebel](https://djsunji.github.io/3dshizzl/nebel/)

- Reiter Fog: drei Lagen. Strahlungsnebel mit «Try it» (Himmel klar oder bewölkt, Wind windstill, 5 oder 12 kt, Spread um 16:00 2, 5 oder 9 °C: Bodennebel, Nebel, kein Nebel oder Stratus), Hochnebel unter der Inversion mit Bise, Advektionsnebel aus milder Luft über Schnee. Diagramm über 24 Stunden (Temperatur, Taupunkt, Sicht, Nebel), Temperaturprofil mit Bodeninversion oder Absinkinversion, METAR zur gewählten Zeit
- Reiter Approach: Mindestwerte DH/DA und RVR für TDZ, MID und END gegen die gemessenen Werte, Anflugverbot unter 1,000 ft, Entscheid an der DH nach den Lichtern im Sichtfeld über der Nase, Sichtsegment in Metern, LVP-Stand, ILS-Schutzbereiche (kritisch und empfindlich) ein- und ausblenden
- Ansichten Overview, Runway (Auge auf der Pistenachse wie bei der RVR-Messung), Cockpit, Side (Entscheidungshöhe mit Sichtsegment; im Anflug folgt die Kamera dem Flugzeug), Plateau (Nebelmeer mit den Alpen in der Sonne)
- Nebel als Band mit Auslöschung nach Koschmieder (Boden bis Nebelobergrenze, beim gehobenen Nebel und Hochnebel Untergrenze bis Obergrenze, darunter Dunst); weiche Schicht als Nebelmeer von oben und als Wolkenunterseite, keine Kugeln. Pistenlichter verschwinden bei der RVR, RVR an drei Messstellen mit Schritten wie gemeldet
- 14 Lektionen in zwei Gruppen (Fog over the Swiss Plateau, Low visibility operations), je mit «Exam tip» und Frage; Beschriftung sparsam nach Vorschlag B

### Bauen

Die Quellen liegen in `nebel/src/`: `page.html`, `base.css` und `js/` (`05-nebel.js` Nebelmodell, RVR, Decke, METAR, LVP, Mindestwerte, Anflugverbot und Sichtsegment, auch mit `node` prüfbar; `10-basis.js` Pisten, Anflug, Zustand; `20-szene.js` Bild, Himmel, Gelände, Sichtmodell mit drei Schichten; `30-wolken.js` Schichten aus Scheiben; `35-flughafen.js` Lichter, Windsack, RVR-Messgeräte, A321neo, Höhenmassstab; `40-lage.js` Lage in die Szene, Anflugentscheid, Sichtsegment, ILS-Bereiche; `60-lektionen.js`; `70-start.js` Kameras, Anzeigen, Diagramme, Bedienung). Grundlage für Gelände, Pisten, Lichter und Anflug ist `metar/`.

```sh
node nebel/src/build.js
node nebel/src/pruefen.js
```

baut `nebel/index.html` und prüft das Nebelmodell (48 Prüfungen: Ablauf der Nacht, Wind, Himmel und Spread, Hochnebel, Advektion, RVR-Schritte, LVP, Anflugverbot mit MID und END, Sichtsegment, Profil). Mit `DEBUG=1` entsteht `debug.html` (`window.NEBEL`); diese Datei gehört nicht ins Repository. Gelände und Luftbild kommen zur Laufzeit aus `luftraum/`, der A321neo aus `a321neo/src/a321-auszug.js`.

### Hinweis

Lernmodell, nicht für die Flugvorbereitung. Der Nebel ist ein einfaches Lehrmodell mit typischen Werten, keine Vorhersage. Minima für Flugzeuge der Kategorie C nach EASA Air OPS als Lehrwerte: CAT I DA 200 ft/RVR 550 m, CAT II DH 100 ft/300 m, CAT IIIA DH unter 100 ft (hier 50 ft)/175 m (ältere Unterlagen und Fragenkataloge: 200 m), CAT IIIB DH unter 50 ft oder keine/75 m; MID 125 m, END 75 m ab CAT II. LVP ab RVR 550 m oder Decke 200 ft, LVTO unter 400 m. ILS-Schutzbereiche schematisch, keine Zürcher Verfahrensdaten. Gelände und Luftbild © swisstopo.

## Winddreieck und Koppelnavigation (Wind Triangle & Dead Reckoning)

`winddreieck/` (Seitentitel «Wind Triangle & Dead Reckoning», auf Englisch) zeigt das Winddreieck für das Fach 061 General Navigation (Dejan, 15.12.2026). Eine Cessna 172 fliegt auf 3'500 ft mit 110 kt TAS von Brunnau nach Seedorf, 60 NM auf Kurs 060 rechtweisend, im Seitenwind. Reiter Lessons · Fly · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/winddreieck](https://djsunji.github.io/3dshizzl/winddreieck/)

- Winddreieck als drei Pfeile im Bild: HDG/TAS (blau, eine Spitze), W/V (orange, drei Spitzen), TR/GS (grün, zwei Spitzen), wahlweise je 6 Minuten am Flugzeug oder seit dem letzten Fix (wächst mit der Zeit)
- Schönwetter-Cumulus auf 5'500 ft als Volumenwolken (`gemeinsam/volumenwolken.js`, fünf Formen, Bäusche nur als Ersatz ohne WebGL2), die mit dem Wind ziehen, mit Schatten am Boden; Dreieck zart gefüllt, Pfeile mit hellem Rand, Schatten der C172
- Luftmasse als Gitter, das mit dem Wind zieht, Luftposition als blasse Kopie der C172, Windfahnen, Spur am Boden, Strecke mit Marken alle 10 NM und Fächerlinien (5° und 10°)
- Koppelort (DR) mit dem vorhergesagten Wind gegen den wirklichen Standort; 1-in-60: Anhalten bei 10, 20 oder 30 NM, Ablage, Kursfehler und Schliesswinkel im Bild, dann «TE + CA» nach Seedorf oder «2 × TE» zurück auf die Linie
- CRP-5 (Windseite, Methode «wind down») als Zeichnung im Bild: Steuerkurs und GS finden in fünf Schritten, Wind finden in vier Schritten; Ring und Schieber bewegen sich
- Reiter Fly: Steuerkurs halten oder Luvwinkel fliegen, gewünschter Kurs, TAS, wirklicher und vorhergesagter Wind, Dreieck, Fix, CRP-5-Schritte, Zeitraffer ×10 bis ×60
- Reiter Practice: Steuerkurs und GS, Abtrift, Gegen- und Seitenwind auf der Piste, Uhrregel, 1-in-60, Wind finden, GS und ETA; Dreieck und Werte erst nach der Antwort. Punkte bleiben im Browser
- 14 Lektionen in vier Gruppen (The wind triangle, Quick mental methods, Dead reckoning and 1-in-60, CRP-5 and directions), je mit «Exam tip» und Frage; Beschriftung sparsam nach Vorschlag B
- Ansichten Overview, Behind the C172, Map und From the side; Pfeiltasten drehen das Flugzeug, Leertaste hält an

### Bauen

Die Quellen liegen in `winddreieck/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Winddreieck vorwärts und rückwärts, Anteile, Uhrregel, Wind finden, 1-in-60, Strecke, Flugschritt und Übungsfragen, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` aus `funknavigation/`; `25-gelaende.js` Landschaft und Flugplätze; `30-objekte.js` C172, Dreieck, Luftmasse, Windfahnen, 1-in-60, Fix und DR; `35-wolken.js` Volumen-Cumulus und Schatten; `40-crp.js` CRP-5; `60-lektionen.js`; `65-uebung.js`; `70-start.js`). Die Cessna 172 kommt aus `cessna-172/src/js` über `instrumente/src/c172-auszug.js`.

```sh
node winddreieck/src/build.js
node winddreieck/src/pruefen.js
```

baut `winddreieck/index.html` und prüft den Rechenkern (Dreieck hin und zurück, Anteile, Uhrregel, Wind finden, 1-in-60, Kurs halten mit richtigem und falschem Wind, 840 Übungsfragen). Im Browser steht `window.WIND` für Tests bereit.

### Hinweis

Lernmodell, nicht für die Navigation. Brunnau, Seedorf und die Landschaft sind erfunden. Alle Richtungen rechtweisend, Missweisung 2° Ost (nur für den missweisenden Steuerkurs). Der Wind ist überall und in jeder Höhe gleich. Abstände und Höhen im echten Massstab, das Flugzeug stark vergrössert, die Zeit läuft schneller (×30). Inhalt nach den EASA-Lernzielen 061 (Winddreieck, Koppelnavigation, 1-in-60, Navigationsrechner). Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Flugbereich: V-n-Diagramm, Böen und Trudeln (Flight Envelope)

`flugbereich/` (Seitentitel «Flight Envelope: V-n Diagram, Gusts & Spin», auf Englisch, am Handy «V-n Diagram, Gusts & Spin») zeigt den Flugbereich für das Fach 081 Principles of Flight (Dejan, 15.12.2026). Dejans Cessna 172 fliegt 5,000 ft über Feldern und Schönwetterwolken; hinter ihr steht als Tafel ihr V-n-Diagramm, auf dem ein Punkt mitläuft. Reiter Lessons · Envelope · Turn · Spin.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/flugbereich](https://djsunji.github.io/3dshizzl/flugbereich/)

- Im Bild: Auftrieb je Flügel (blau, 1 g = halbes Gewicht), Gewicht (grau), Spur der Flugbahn, g-Messer mit Schleppzeigern in der Wertekarte; beim Überziehen werden die Pfeile violett, über der Grenzlast rot
- Reiter Envelope: Manöver (Hochziehen oder Drücken auf ein gewähltes Lastvielfaches bei einer gewählten Fahrt, auch durch Tippen ins Diagramm) oder Böe (25, 50 oder 66 ft/s, nach oben oder unten, bei VA, VNO, VNE oder langsam); Kategorie Normal oder Utility, Masse 800 bis 1,157 kg, Klappen 30°. Das Diagramm zeigt Überziehkurven, Grenz- und Bruchlast, VS, VA, VC, VNE, VD, die Böenlinien und darunter die Bögen des Fahrtmessers
- Reiter Turn: Kurve mit fester Querlage und Fahrt, Lastvielfaches über der Querlage, Überziehgeschwindigkeit in der Kurve, Radius und Drehrate; zu langsam überzieht die Cessna in der Kurve
- Reiter Spin: Trudeln nach links mit Ausleiten nach PARE, Schritt für Schritt, Anströmung an beiden Flügelspitzen (der abwärts gehende Flügel hat den grösseren Anstellwinkel), dazu der Spiralsturz zum Vergleich
- 16 Lektionen in vier Gruppen (Load factor, The V-n diagram, Gusts and turbulence, Spin), je mit «Exam tip» und Frage; Beschriftung sparsam nach Vorschlag B
- Ansichten je Teil: From the side, From behind und The board (Manöver und Böe), Behind, Front und Above (Kurve), Follow, Side und Above (Trudeln); Leertaste hält an

### Bauen

Die Quellen liegen in `flugbereich/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Grenzen nach CS-23, Böenformel nach CS 23.341 mit Abminderungsfaktor, Kurve und die Flugbahnen für Manöver, Böe, Kurve, Trudeln und Spirale, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` aus `driftdown/`; `22-puffwolken.js` aus `gemeinsam/`; `25-welt.js` Boden, Wolken, Böe und Tafel; `30-flugzeug.js` Cessna, Pfeile und Spur; `40-flug.js`; `45-tafel.js` V-n-Diagramm, Kurvendiagramm und g-Messer; `60-lektionen.js`; `70-start.js`). Die Cessna 172 kommt über `instrumente/src/c172-auszug.js` aus `cessna-172/src/js`.

```sh
node flugbereich/src/build.js
node flugbereich/src/pruefen.js
```

baut `flugbereich/index.html` und prüft den Rechenkern (66 Prüfungen: VS, VA und Masse, Grenzlasten und Zonen, Böen bei VA, VC, VNE und VD, Kurve, Rate one, Überziehen, Trudeln mit Sinkrate und Höhenverlust, Spirale). Im Browser steht `window.FLUG` für Tests bereit.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Lehrwerte nahe einer Cessna 172S bei 1,157 kg (2,550 lb), keine Werte aus dem Flughandbuch: VS1 53 kt, VS0 48 kt, VA 103 kt (Utility 111 kt, bei 850 kg 88 kt), VNO 129 kt, VNE 163 kt, VD 181 kt, VFE 85 kt. Geschwindigkeiten als angezeigte Fahrt, in tiefer Höhe gleich EAS gesetzt; in den Manövern bleibt die Fahrt gleich. Grenzlasten nach CS-23 (Normal +3.8/−1.52 g, Utility +4.4/−1.76 g, Klappen +2.0 g, Bruchlast 1.5-fach). Trudeln und Spirale sind vorgegebene Abläufe mit typischen Werten (rund 3 s je Umdrehung, etwa 5,000 ft/min), keine Simulation. Ob und wie ein Flugzeug trudeln darf und wie es ausgeleitet wird, steht im Flughandbuch. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Trägheitsnavigation: Laserkreisel, Ausrichtung und Drift (Inertial Navigation)

`traegheitsnavigation/` (Seitentitel «Inertial Navigation: Laser Gyros & Drift», auf Englisch) zeigt das Inertial-Referenzsystem für die Fächer 062 Radio Navigation und 022 Instrumentation (Dejan, 18.12.2026, Vorschlag 6 der dritten Runde). Drei Orte: ein aufgeschnittenes ADIRU auf dem Prüftisch, Dejans A321neo beim Ausrichten am Standplatz in Zürich und ein Flug Zürich – New York JFK auf dem Globus. Reiter Lessons · Explore · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/traegheitsnavigation](https://djsunji.github.io/3dshizzl/traegheitsnavigation/)

- Gerät: Sensorblock mit drei Ringlaserkreiseln (Glaskeramik-Dreieck, zwei gegenläufige Strahlen, Spiegel, Detektor mit wandernden Streifen, Rüttelrad) und drei Beschleunigungsmessern (Prüfmasse am Gelenk), Rechnerkarten, Netzteil; Drehen um alle drei Achsen, Schub vorwärts, Mitnahme (lock-in) ohne Rütteln, daneben die alte kardanische Plattform und die gerechnete Plattform (strapdown)
- Standplatz: ADIRS-Bedienfeld (IR 1–3 OFF/NAV/ATT, ALIGN- und FAULT-Leuchten, ON BAT, Meldung), gerechnete Plattform über dem Avionikraum, die erst horizontiert und dann mit der Erddrehung nach Norden dreht; Schwerkraft, Erddrehung (parallel zur Erdachse) mit waagrechtem und senkrechtem Teil, kleine Erde mit gleich gerichteter Achse; Flughäfen Singapur, Zürich, Tromsø und 85° N; Position richtig oder falsch eingeben, Flugzeug bewegen, ATT
- Flug: wahre Position, IRS 1–3, MIX IRS und GNSS/IRS-Mischung auf dem Globus (Fehler überhöht ×10/×40/×100), Fehlerkurve über der Flugzeit, nur Kreiseldrift oder nur Beschleunigungsfehler (Schuler-Schwingung, 84,4 min), Schuler-Ansicht mit dem Lot durch wahre und gerechnete Position, GNSS-Satelliten, zwei Stunden GNSS-Ausfall
- 19 Lektionen in drei Gruppen (Inside the IRS, Alignment at the gate, In flight), je mit «Exam tip» und Frage; Übung mit Zahlenaufgaben (Erddrehung, Breite, Driftrate, Schuler, Neigung) und Wissensfragen; keine Wolken

### Bauen

Die Quellen liegen in `traegheitsnavigation/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Erddrehung, Ausrichtzeit und -ablauf, Sagnac, Schuler und Drift der drei IRS, MIX, Hybrid mit Ausfall, Grosskreis, Übungsfragen, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` aus `winddreieck/`; `30-geraet.js` ADIRU; `40-vorfeld.js` Standplatz und Plattform; `45-anzeige.js` ADIRS-Feld und Fehlerkurve; `50-globus.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js`). Die A321neo kommt über `a321neo/src/a321-auszug.js`, die Erde aus `navigationsglobus/earth.webp`.

```sh
node traegheitsnavigation/src/build.js
node traegheitsnavigation/src/pruefen.js
```

baut `traegheitsnavigation/index.html` und prüft den Rechenkern (2,075 Prüfungen: Schuler-Periode, Erddrehung und Breite, Ausrichtzeit und Grenze 78°, Ablauf der Ausrichtung, Laserkreisel, Schuler beschränkt, Drift wächst, MIX, Hybrid, Strecke, 1,000 Übungsfragen). Im Browser steht `window.INAV` für Tests bereit.

### Hinweis

Lernmodell, nicht für die Navigation. Lehrwerte, gerundet: Erddrehung 15,04°/h, Ausrichtung 5 bis 17 min je nach Breite (Zürich rund 10 min), keine normale Ausrichtung über 78,25°, Mitnahme unter 0,05°/s, Driftraten der drei IRS 0,5 bis 1 NM/h, Abweichung der eingegebenen Breite über 1° = ALIGN blinkt. Neigung und Nordfehler beim Ausrichten, das Rütteln und die Positionsfehler auf dem Globus sind viel grösser gezeichnet. Das Gerät ist vereinfacht und keinem bestimmten Hersteller nachgebaut. Inhalt nach den EASA-Lernzielen 062 und 022 (Trägheitsnavigation). Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## PBN: RNAV, RNP, RF-Legs und LPV (Performance-based Navigation)

`pbn/` (Seitentitel «PBN: RNAV, RNP, RF Legs & LPV», auf Englisch) zeigt die leistungsbasierte Navigation für die Fächer 062 Radio Navigation und 010 Air Law (Dejan, 18.12.2026). Ein A321neo fliegt RNP-Anflüge auf die Piste 24 eines erfundenen Alpentals. Das Modell ergänzt `gnss/` (Satelliten, DOP, RAIM, SBAS) und `verfahren/` (Holding, SID, STAR, Hindernisfreiheit) und wiederholt deren Inhalt nicht. Reiter Lessons · Fly · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/pbn](https://djsunji.github.io/3dshizzl/pbn/)

- Zwei Verfahren: «RNP Y RWY 24 (AR)» mit zwei RF-Legs durch das enge Tal (RNP 0.3, 0.15 oder 0.1) und «RNP Z RWY 24» als T-Anflug über das offene Becken mit den Minima LPV, LNAV/VNAV und LNAV; Fehlanflug als CF und DF mit Linkskurve
- Röhre für 1 × RNP (grün, 95 % der Flugzeit) und 2 × RNP (orange, Integritätsgrenze); die Röhre wird im Endanflug von 1 NM auf 0.3 NM schmal
- Gesamtfehler TSE = PDE + FTE + NSE als drei Balken am Flugzeug; Autopilot, Handflug, schlechtes Navigationssignal; EPU wächst nach «GNSS lost», bis NAV ACCUR DOWNGRAD und UNABLE RNP kommen und die Crew durchstartet
- Fly-by mit Kurvenvorhalt Y = R · tan(Δ/2) und Geister bei 140 kt und 230 kt, Fly-over mit Überschiessen; Bahnabschnitte IF, TF, CF, DF und RF; RF-Leg gegen Fly-by im Vergleich, Querneigung tan φ = GS² / (g · R) mit Wind
- Minima-Ebenen LPV DA, LNAV/VNAV DA und LNAV MDA, 3°-Pfad, Baro-VNAV bei Kälte und Hitze (wahrer Pfad zu tief oder zu hoch, Mindesttemperatur)
- Navigationsspezifikationen RNAV 10 bis RNP AR APCH als Tabelle; Gelände mit Fels, Schnee, Feldern, See und Fluss, Detailtextur nach Landbedeckung (Baumkronen, Klüfte, Wiese), 3D-Wald nahe den Bahnen, Dörfer mit Strassen, Satteldächern und Kirche, Flugplatz mit Turm und Hallen, Dunst in der Ferne, Schatten des Flugzeugs am Boden; Cumulus als Volumenwolken (`gemeinsam/volumenwolken.js`, Bäusche nur ohne WebGL2)
- 17 Lektionen in vier Gruppen (PBN basics, Waypoints and legs, RNP approach minima, RNP AR), je mit «Exam tip» und Frage; Beschriftung sparsam nach Vorschlag B
- Reiter Fly: Verfahren, Start (IAF, FAF, 4 km), RNP im AR-Endanflug, Landen oder Durchstarten, Wind, ISA-Abweichung, Fehler, Röhren, Pfade; Practice mit rund 35 Fragen (Navspecs, Errors, Legs, Minima, RNP AR), Punkte bleiben im Browser
- Ansichten Overview, Behind the A321, Pilot, Profile und Map

### Bauen

Die Quellen liegen in `pbn/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Fixpunkte, Verfahren, Bahnaufbau mit Fly-by, Fly-over, CF, DF und RF, Höhen, Geschwindigkeiten, RNP, Minima, Temperatur und Übungsfragen, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` aus `winddreieck/`; `25-gelaende.js` Tal, Textur, Piste und Dörfer; `27-baeume.js` 3D-Wald; `30-objekte.js` A321neo, Röhren, Pfade, Fixpunkte, Minima, Fehlerbalken; `35-wolken.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js`). Der A321neo kommt über `a321neo/src/a321-auszug.js`.

```sh
node pbn/src/build.js
node pbn/src/pruefen.js
```

baut `pbn/index.html` und prüft den Rechenkern (518 Prüfungen: Fixpunkte und Höhen, beide Bahnen, RF-Krümmung, Fly-by- und Fly-over-Geometrie, langsamer und schneller Kurvenflug, Fehlanflug, Querneigung, Wind, Temperatur, Reihenfolge der Minima, Navspecs, Übungsfragen). Im Browser steht `window.PBN` für Tests bereit.

### Hinweis

Lernmodell, nicht für die Navigation. Tal, Wegpunkte, Verfahren und Minima sind erfunden (Schwelle 1'500 ft, 3°-Gleitpfad, LPV DA 1'700 ft). Der Temperaturfehler von Baro-VNAV ist vereinfacht (wahre Höhe über der Schwelle im Verhältnis der absoluten Temperaturen). Die EPU wächst nach dem Ausfall von GNSS absichtlich schnell. Abstände und Höhen im echten Massstab, das Flugzeug vergrössert. Inhalt nach den EASA-Lernzielen 062 (PBN) und ICAO Doc 9613. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Pistenzustand: kontaminierte Pisten und Bremsen (Contaminated Runways)

`pistenzustand/` (Seitentitel «Contaminated Runways & Braking», auf Englisch) zeigt, wie eine Piste im Winter nass, verschneit und vereist wird und was das für Bremsen, Seitenwind und Landestrecke heisst, für die Fächer 032 Performance und 070 Operational Procedures (Dejan, dritte Vorschlagsrunde, 18.12.2026). Es ergänzt die Lektion «Wet runway» in `startstrecken/`; Flughafen, Piste 27 und Landschaft stammen von dort, das Flugzeug ist der A321neo.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/pistenzustand](https://djsunji.github.io/3dshizzl/pistenzustand/)

- Ein Wintertag in zehn Stufen (trocken, leichter Regen, Schauer, Regen wird Schnee, starker Schneefall, geräumt, kalte Nacht −17 °C, Eisregen, Tauwetter, enteist): die Piste wird dunkel und glänzt, Pfützen mit Regenringen, Slush, Schnee, Pressschnee, Eis mit Rissen, Schneewälle nach dem Räumen; Regen und Schnee fallen, Stratus als Volumenwolken.
- Reiter Runway: Belag, Tiefe und Bedeckung je Drittel, RWYCC je Drittel (Matrix nach GRF), «wet» oder «contaminated» (mehr als 25 % der Fläche), Pistenzustandsbericht ab dem Ende 09, Bremswirkung der Piloten.
- Reiter Landing: A321neo landet mit Autobrake LO, MED oder MAX und Umkehrschub (Leerlauf bei 70 kt); Gischt, Bugwelle, Aquaplaning (rotes Band, 9 × √p und 7.7 × √p), Verzögerung nach Bremsen, Umkehrschub, Luftwiderstand und Verdrängung; Seitenwind mit Abdriften (voller Umkehrschub drückt das Flugzeug weg, Abhilfe: Umkehrschub Leerlauf, Bremsen lösen); Landestrecke bei der Ankunft (× 1.15) und beim Dispatch (÷ 0.6, nass × 1.15).
- Reiter Take-off: Start oder Startabbruch in Slush und Wasser, Verdrängungs- und Aufprallwiderstand, kleinere V1, über 12.7 mm kein Start.
- 17 Lektionen in vier Gruppen (The runway surface, Braking, Aquaplaning, Limits and distances), je mit «Exam tip» und Frage; Beschriftung sparsam (nur der Code je Drittel).
- Ansichten: All, Surface, Thirds, TDZ (Piste) sowie All, Behind, Side, Wheels, Cockpit (Landung und Start).

### Bauen

Die Quellen liegen in `pistenzustand/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Matrix, Bericht, Reibung, Aquaplaning, Landung, Regeln und Start; `10-basis.js` Wintertag und Voreinstellungen; `20-szene.js` und `35-flughafen.js` aus `startstrecken/`; `25-wetter.js` Belag-Shader, Niederschlag, Wolken; `30-objekte.js` A321neo und Gischt; `40-ablauf.js` Abläufe; `50-anzeige.js` Werte und Tabellen; `60-lektionen.js`; `70-start.js`). `build.js` hängt `gemeinsam/volumenwolken.js`, den A321neo aus `a321neo/src/a321-auszug.js` und den Rahmen an.

```sh
node pistenzustand/src/build.js
node pistenzustand/src/pruefen.js
```

baut `pistenzustand/index.html` und prüft den Rechenkern (62 Prüfungen: RWYCC-Matrix, Bedeckung und Bericht, Aquaplaning, Landestrecken mit Autobrake und Umkehrschub, Seitenwind, Landestreckenregeln, Start in Slush). Im Browser steht `window.PZ` für Tests bereit.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Matrix und Regeln nach dem Global Reporting Format (ICAO Doc 9981, EASA AMC zu CAT.OP.MPA.311 und CAT.POL.A.230): nass bis 3 mm, Pressschnee Code 4 bei −15 °C oder kälter, sonst 3, Bedeckung 25/50/75/100 %, unter 10 % nicht gemeldet. Seitenwind-Grenzen sind Lehrwerte (38/38/29/25/20/15 kt für die Codes 6 bis 1), Distanzen Lehrwerte eines A321neo bei 73.5 t, keine Werte aus dem Flughandbuch.
## Airline-Geschäftsmodelle: Netze, Abfertigung und Freiheiten der Luft

`geschaeftsmodelle/` (Seitentitel «Airline Business Models: Networks, Turnarounds & Freedoms», auf Englisch) erklärt, wie Fluggesellschaften ihr Geschäft aufbauen: Drehkreuz oder Punkt-zu-Punkt, Low Cost oder Full Service, und welche Verkehrsrechte sie dafür brauchen (Dejan, 15.12.2026). Prüfungsnah für 010 Air Law (Freiheiten der Luft, Chicago-Abkommen, Leasing, Codeshare), 070 Operational Procedures (Betanken mit Fluggästen an Bord) und 033 (Cost Index, Tankering). Reiter Lessons · Network · Models · Turn · Rights · Info. Wenig Text in der Szene: nur die Codes der Drehkreuze und die Buchstaben der Staaten.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/geschaeftsmodelle](https://djsunji.github.io/3dshizzl/geschaeftsmodelle/)

- Reiter Network: Karte Europas als Tischplatte (Küsten aus `navigationsglobus/land.js`), ein ganzer Tag Flugbetrieb mit kleinen Flugzeugen auf Bögen und am Boden geparkt. Sechs Gesellschaften: Netzwerk-Carrier mit Drehkreuz Zürich (sechs Wellen, MCT 40 min, 24 A321neo und acht 777 auf der Langstrecke), Low-Cost ab Stansted, Bergamo und Charleroi, Ferienflieger in den Süden, Regionalgesellschaft mit Dash 8-400 als Zubringer, Paket-Integrator mit Nacht-Drehkreuz Leipzig, Allianz aus drei Drehkreuzen. Oben rechts Starts und Landungen je Stunde am Drehkreuz (Wellen) oder Flugzeuge in der Luft. Kennzahlen aus dem Flugplan (Blockstunden je Flugzeug und Tag), Märkte hervorheben (direkt oder mit Umsteigen, bei der Allianz in den Farben der Gesellschaften), Netzrechnung n(n − 1) ÷ 2 gegen n − 1
- Reiter Models: Sitzplan des A321neo je Modell (200, 239 oder 220 Sitze, Dash 8 mit 76) und Vergleichstabelle
- Reiter Turn: Vorfeld mit Terminal, Fluggastbrücke und Dejans A321neo. Low-Cost in 30 min (Treppen an 1L und 4L, Fluggäste zu Fuss, Betanken beim Einsteigen) gegen Full Service in 50 min (Brücke, Catering an 1R und 4R, Reinigung). Treppen, Bandlader mit laufenden Koffern, Gepäckzüge, Tankwagen mit Schlauch, Catering-Hubwagen, Schlepper und Zurückstossen; Türen und Frachttüren öffnen sich. Gantt-Plan mit kritischem Pfad
- Reiter Rights: die neun Freiheiten der Luft auf der Karte (Heimatstaat A = Schweiz, B gibt das Recht, C ein dritter Staat), Flugzeug fliegt die Abschnitte, grün mit Fluggästen dieser Freiheit, dazu das Schema aus dem Lehrbuch
- 20 Lektionen in vier Gruppen (Networks, Business models, Turnaround and cost, Freedoms of the air), je mit Erklärung, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `geschaeftsmodelle/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Flughäfen, Flugpläne aller Modelle, Kennzahlen, Wege durch das Netz, Abfertigung und Freiheiten, auch mit `node` prüfbar; `10-basis.js` Kartenprojektion und Zustand; `20-szene.js` Bild, Licht, Beschriftungen, Thema; `30-karte.js` Karte, Flughäfen, Strecken, Flugzeuge, Staaten; `40-vorfeld.js` Vorfeld, A321neo, Geräte und Fluggäste; `50-anzeige.js` Grafiken im Menü; `60-lektionen.js`; `70-start.js` Zeit, Kameras, Bedienung).

```sh
node geschaeftsmodelle/src/build.js
node geschaeftsmodelle/src/pruefen.js
```

`build.js` fügt alles zu `geschaeftsmodelle/index.html` zusammen, nimmt die Küstenlinien aus `navigationsglobus/land.js` und schneidet die Aussenhaut des A321neo aus `a321neo/src/js/` aus (mit `a321neo/src/a321-auszug.js`). `pruefen.js` prüft die Flugpläne (lückenlos, Bodenzeiten, Ankünfte und Abflüge in den Wellen), die Netzrechnung, den kritischen Pfad der Abfertigung und die Freiheiten. Mit `?debug` in der Adresse gibt es `window.GM` für automatische Prüfungen.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Die Gesellschaften sind erfunden und fliegen in ATPLReady-Farben, die Flugpläne sind für den Unterricht gemacht (Flugzeiten aus der Grosskreis-Entfernung mit gerundeten Geschwindigkeiten). Abfertigungszeiten sind typische Werte für einen A321neo, kein Verfahren einer Gesellschaft. Die Staaten sind auf der Karte als weiche Flecken gezeichnet, nicht als Grenzen. Regeln nach dem Chicago-Abkommen (1944) mit Transit- und Transportabkommen, EU Air OPS (VO (EU) Nr. 965/2012: ORO.AOC.110, ORO.AOC.115, CAT.OP.MPA.195 und 200) und ReFuelEU Aviation (VO (EU) 2023/2405). Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Höhenmesser-Einstellung: QNH, QFE und Standard (Altimeter Setting)

`hoehenmesser/` zeigt mit Dejans A321neo (ATPLReady-Bemalung) bei Zürich und über den Alpen, was der Höhenmesser mit den drei Einstellungen anzeigt und wo das Flugzeug wirklich fliegt. Fächer 010 Air Law, 050 Meteorology, 022 Instrumentation. Seitentitel «Altimeter Setting: QNH, QFE & Standard» (am Handy «QNH, QFE & Standard»), 20.12.2026.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/hoehenmesser](https://djsunji.github.io/3dshizzl/hoehenmesser/)

- Reiter **Settings**: der Block ist entlang der Strecke aufgeschnitten; auf der Schnittwand liegen Platz (QFE), Meereshöhe (QNH) und die Fläche 1013.25 hPa (Standard). Drei Stäbe vom Flugzeug zeigen Höhe, Höhe über Meer und Druckhöhe, im Menü drei Höhenmesser nebeneinander (Zählwerk, Zeiger, Fenster in hPa).
- Reiter **Transition**: Steigflug aus Zürich und Sinkflug nach Zürich durch Übergangshöhe (7,000 ft, Schweiz), Übergangsschicht und Übergangsfläche; die Einstellung wechselt nach Verfahren. Tiefes QNH hebt die Übergangsfläche. Im Modell ist die Übergangsfläche die tiefste Flugfläche rund 1,000 ft (mindestens 950 ft) über der Übergangshöhe, damit gilt FL80 in Zürich ab QNH 1012.
- Reiter **Errors**: Flug nach Süden über die Alpen mit Flugfläche, nicht nachgeführtem QNH Zürich oder lokalem QNH; QNH im Norden und Süden, Abweichung von der ISA. Die Druckfläche des Flugzeugs, die angezeigte und die wahre Höhe, das Profil im Menü; bei «Low and cold» fliegt die A321neo bei angezeigtem FL150 in einen Gipfel.
- 16 Lektionen mit Prüfungstipp und Frage. Höhen dreifach gezeichnet, in Transition sechsfach, in Errors 7,5-fach.

Rechnungen: Druckhöhe nach ISA, QNH = QFE mit der ISA auf Meereshöhe, Temperaturfehler 4 % je 10 °C (ICAO PANS-OPS), Gelände aus dem Modell «Driftdown». Prüfen: `node hoehenmesser/src/pruefen.js`. Bauen: `node hoehenmesser/src/build.js` (mit `DEBUG=1` entsteht `debug.html` mit `window.ALT`).

## Gefahrgut im Frachtraum (Dangerous Goods in the Cargo Hold)

`gefahrgut/` (Seitentitel «Dangerous Goods in the Cargo Hold», auf Englisch) zeigt das Lernziel 071.02.12 Transport of dangerous goods by air (Fach 070 Operational Procedures) am A321neo am Stand: Rumpf aufgeschnitten, Fluggäste in der Kabine, vorderer Frachtraum mit den Containern 11–15, hinterer mit 31–35 und Bulk 51 (Frachtraum-Klasse C), eigene durchsichtige LD3-45-Container. Reiter Lessons · Labels · Loading · NOTOC · Incidents.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/gefahrgut](https://djsunji.github.io/3dshizzl/gefahrgut/)

- Reiter Labels: alle 19 Gefahrzettel der Klassen 1 bis 9 (mit 1.4S, 7 I/II/III und 9A Lithium) und 4 Handhabungszeichen (Cargo Aircraft Only, Lithium-Batterie-Zeichen, Pfeile, «Keep away from heat») als Kisten in einem Regal neben dem Flugzeug; antippen fährt heran und erklärt Klasse, Gefahr und Beispiele
- Reiter Loading: neun Sendungen (Farbe UN 1263, Calciumnitrat UN 1454, Salzsäure UN 1789, Pflanzenschutzmittel UN 2810, Spraydosen UN 1950, Patronen UN 0012, Trockeneis UN 1845, radioaktiver Stoff UN 2915 mit TI 2.6, Lithium-Ionen-Batterien UN 3480 nur Frachtflugzeug), dazu frischer Fisch und ein Hund. Jede Sendung einem Container zuweisen oder ausladen; der Plan wird sofort geprüft. Der Entwurf hat fünf Fehler (CAO im Passagierflug, Klasse 3 neben 5.1, Gift neben Lebensmitteln, Trockeneis beim Tier, radioaktiv zu nahe an der Kabine), der korrigierte Plan keinen. Abnahme-Checkliste und Auszug aus der Gefahrgutliste (Mengen Passagier- und Frachtflugzeug)
- Radioaktive Stoffe: TI-Summe, Mindestabstand zur Kabine nach Tabelle (z. B. 2.6 → 0.70 m) und der echte Abstand im Container (am Boden 0.97 m, oben 0.57 m) als rote Zone im Bild
- Reiter NOTOC: Formular mit UN-Nummer, Klasse, Verpackungsgruppe, Menge, Drill code und Position, unterschreiben; Frachtraum-Klassen A bis F
- Reiter Incidents: auslaufende Säure beim Verladen, Rauch im vorderen Frachtraum im Flug (Zeitleiste 90 s: Warnung, Masken, Löschmittel, Umleitung, Meldung an ATC, Landung, Feuerwehr) und eine Gaskartusche im aufgegebenen Koffer
- 19 Lektionen in vier Gruppen (The rules, Classes and labels, Acceptance and loading, Information and emergencies), je mit Erklärung, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `gefahrgut/src/`: `page.html`, `base.css` und `js/` (`05-daten.js` Klassen, Sendungen, Container, Pläne, Prüfregeln, Abstände, NOTOC; `10-basis.js`; `15-etiketten.js` zeichnet die Gefahrzettel; `20-szene.js` Vorfeld; `30-flugzeug.js` Container, Pakete, Regal, Rauch, Leck, Koffer; `60-lektionen.js`; `70-start.js` Ansichten, Zeitleiste, Reiter, Bedienung).

```sh
node gefahrgut/src/build.js
```

holt den A321neo mit Kabine und Frachträumen aus `a321neo/src/a321-auszug.js` (`{ kabine: true }`).

```sh
node gefahrgut/src/pruefen.js
```

prüft Pläne, Trennregeln, Abstände und die Zahlen in den Fragen ohne Browser.

### Hinweis

Lernmodell, nicht für das Verladen von Gefahrgut. Grundlage ICAO Annex 18, Technical Instructions (Doc 9284) und Air OPS Part-SPA.DG; die Trenntabelle ist auf die Kernpaare verkürzt, Verpackungsanweisungen und Mengen sind Beispiele. Abstände für radioaktive Stoffe nach der Tabelle für Passagierflugzeuge (TI-Summe → Meter), Höhen im Container vereinfacht. Flug, Sendungen und Frachtbriefnummern sind erfunden, das Flugzeug fliegt in ATPLReady-Farben. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
## Innere Uhr: Müdigkeit, Schlaf und Jetlag (Body Clock)

`muedigkeit/` (Seitentitel «Body Clock: Fatigue, Sleep & Jet Lag», auf Englisch) zeigt den Stoff 040.02.03 (Schlaf, Müdigkeit, Alkohol, Medikamente, Handlungsunfähigkeit) aus 040 Human Performance (Dejan, 20.12.2026). Reiter Lessons · Jet lag · Sleep · Duty · Fit to fly · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/muedigkeit](https://djsunji.github.io/3dshizzl/muedigkeit/)

- Reiter Jet lag: Dejans 787-9 in ATPLReady-Bemalung fliegt über den Globus (Zürich–New York, New York–Zürich, Zürich–Singapur, Zürich–Johannesburg). Tag und Nacht auf der Erde, Zeitzonen als Streifen, die überflogenen Zonen hervorgehoben. Uhren an Abflug, Ziel und Flugzeug zeigen Ortszeit und Körperzeit; nach der Landung Tage regeln: 1,5 h pro Tag nach Westen, 1 h nach Osten
- Reiter Sleep: 24-Stunden-Zifferblatt mit Körpertemperatur als Wand (Tief 04–06, Hoch 17–21), WOCL 02:00–05:59, Schlafphasen als Säulen (90-Minuten-Zyklen, Tiefschlaf früh, REM spät), Schlafguthaben (2 pro Stunde Schlaf, −1 pro Stunde wach, höchstens 16), Alkohol am Abend verändert den Schlaf
- Reiter Duty: Tag-, Früh- und Nachtdienst mit und ohne Nickerchen, Wachheit aus Körperuhr und Schlafguthaben
- Reiter Fit to fly: Abend mit Getränken, Promillekurve (Abbau 0,15 ‰ pro Stunde), 8-Stunden-Regel und 0,2 ‰ bis zum Dienstbeginn; Medikamente (Antihistaminika, abschwellende Mittel, neue Medikamente: AME und 24 h) und Handlungsunfähigkeit (Zwei-Rufe-Regel)
- 19 Lektionen in fünf Gruppen (Body clock, Sleep, Jet lag, Fatigue on duty, Fit to fly), je mit Erklärung, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `muedigkeit/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Geo, Körpertemperatur, Schlafphasen, Schlafguthaben, Flüge und Anpassung, Promille, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bild, Erde mit Tag/Nacht und Zeitzonen; `31-flugzeug.js` 787-9; `40-globus.js` Strecke, Uhren; `45-uhr.js` Zifferblatt; `60-lektionen.js`; `70-start.js` Zeit, Kameras, Grafiken, Bedienung).

```sh
node muedigkeit/src/build.js
```

`build.js` fügt alles zu `muedigkeit/index.html` zusammen und schneidet die Aussenhaut der 787-9 aus `b787-9/` aus (mit `gemeinsam/flugzeug-auszug.js`). Die Erdtexturen kommen beim Öffnen aus `navigationsglobus/` und `gnss/`. Mit `?debug` gibt es `window.__dbg` für automatische Prüfungen.

### Hinweis

Lernmodell, nicht für den Flugbetrieb und keine medizinische Beratung. Kurven der Körpertemperatur, Schlafphasen und Wachheit sind vereinfachte Lehrbuch-Verläufe; Zeiten im Winter (ohne Sommerzeit). Zahlen wie im Kurs 040 (Schlafguthaben, Anpassung pro Tag, Promilleabbau) und WOCL nach ORO.FTL.105 (VO (EU) Nr. 965/2012). Die Lektionen ersetzen den Unterricht einer Flugschule und den Rat eines Fliegerarztes nicht.

## Der Körper im Flug: Herz, Blut, Gehör und G-Kräfte (The Body in Flight)

`koerper/` (Seitentitel «The Body in Flight: Heart, Blood, Hearing & G-Forces», auf Englisch) zeigt Kreislauf, Herzgesundheit, Blut, Gehör und Beschleunigungen für das Fach 040 Human Performance (Dejan, 22.12.2026). Das Modell ergänzt `druckkabine/` (Höhenhypoxie, Hyperventilation), `orientierung/` (Gleichgewicht, Sehen) und `muedigkeit/` und wiederholt deren Inhalt nicht. Reiter Lessons · Heart · Blood · Hearing · G-force.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/koerper](https://djsunji.github.io/3dshizzl/koerper/)

- Reiter Heart: gläserner Pilot mit allen grossen Gefässen, daneben das schlagende Herz aufgeschnitten, mit Klappen und fliessendem Blut. Puls, Schlagvolumen und Gefässwiderstand regeln, Blutdruck und EKG laufen mit. Herzkranzgefässe mit einstellbarer Verengung bis zu Angina und Infarkt, dazu der BMI
- Reiter Blood: aufgeschnittenes Gefäss mit roten und weissen Blutkörperchen und Blutplättchen. Weisse Punkte sind Sauerstoff, schwarze sind Kohlenmonoxid. Höhe, CO und Hämoglobin regeln; undichter Auspuff an der Kabinenheizung, Rauchen, Blutspende und die vier Arten der Hypoxie
- Reiter Hearing: Ohr im Schnitt vom Gehörgang bis zur Schnecke, Tonhöhe als Ort auf der Basilarmembran, Ton auf Wunsch hörbar. Lärmdosis (3 dB mehr halbiert die Zeit), Hörverlust im Audiogramm mit den Grenzen nach MED.B.080, Druckausgleich im Steigen und Sinken mit Valsalva
- Reiter G-force: Cessna 172 in der Kurve mit 60° Querlage (2 G) und Zentrifuge mit langsamem und schnellem Anstieg, negativen G und eigenem Verlauf. Blutsäule im Körper, Greyout, Tunnelblick, Blackout und G-LOC auch aus der Sicht des Piloten; Pressatmung, Anti-G-Hose, zurückgelehnter Sitz und schlechte Tagesform
- 28 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `koerper/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `25-formen.js` weiche Körper aus Abstandsfunktionen; `30-herz.js`; `35-koerper.js` Pilot und Gefässe; `40-blut.js`; `45-ohr.js`; `50-gkraft.js` Zentrifuge, Gelände, Cessna; `60-lektionen.js`; `70-start.js` Kameras, Beschriftungen, Grafiken, Bedienung).

```sh
node koerper/src/build.js
node koerper/src/pruefen.js
```

`build.js` fügt alles zu `koerper/index.html` zusammen, die Cessna kommt aus `instrumente/src/c172-auszug.js`, der Rahmen aus `gemeinsam/`.

### Hinweis

Lernmodell, nicht für den Flugbetrieb und keine medizinische Beratung. Grenzen für Blutdruck und Gehör nach MED.B.010 und MED.B.080, Lärm am Arbeitsplatz nach Richtlinie 2003/10/EG. G-Grenzen, CO-Verlauf, Sauerstoffsättigung, Druck im Mittelohr und der Durchfluss der Herzkranzgefässe sind vereinfachte Lehrwerte und je nach Person verschieden. Die Lektionen ersetzen den Unterricht einer Flugschule und den Rat eines Fliegerarztes nicht.

## Informationsverarbeitung: Aufmerksamkeit, Gedächtnis, Reaktion (Human Information Processing)

`informationsverarbeitung/` (Seitentitel «Human Information Processing», auf Englisch) zeigt, wie aus einem Reiz eine Handlung wird, für das Fach 040 Human Performance (040.03.01, Dejan, 22.12.2026). Das Modell ergänzt `crm-tem/` (Fehler, Zusammenarbeit, Stress), `muedigkeit/`, `koerper/` und `orientierung/` (Täuschungen im Flug) und wiederholt deren Inhalt nicht. Reiter Lessons · Mind · Attention · Memory · Reaction.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/informationsverarbeitung](https://djsunji.github.io/3dshizzl/informationsverarbeitung/)

- Gläserner Kopf: Reize von Auge, Ohr und Haut laufen durch Sinnesspeicher, Aufmerksamkeit, Wahrnehmung, Arbeitsgedächtnis mit sieben Plätzen, Entscheidung und Antwort. Menge der Reize, Blickrichtung der Aufmerksamkeit und Wiederholen regeln; Langzeitgedächtnis mit Fakten, Ereignissen und Fertigkeiten, auch bei Amnesie
- Fertigkeit, Regel, Wissen nach Rasmussen und die drei Phasen des Lernens als Weg durch denselben Kopf, mit Übungskurve
- Sechs Versuche im Cockpit des A321neo, der Lernende ist die Versuchsperson: Reaktionszeit mit 1 bis 8 Tasten (auch unter Zeitdruck, mit wandernden Tasten und als lange Wache), Ziffern merken (einzeln, in Gruppen, mit Unterbruch), Funk mit ähnlichen Rufzeichen, zwei Aufgaben zugleich, Warnungen zählen im Endanflug, Veränderung finden. Eigene Ergebnisse erscheinen in den Lektionen und Kurven
- Wahrnehmung: Kontext (B oder 13), Kippwürfel, Zeigerfeld, Müller-Lyer; Bedürfnispyramide nach Maslow
- 22 Lektionen in sechs Gruppen, je mit Watch, Try it, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `informationsverarbeitung/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `22-volumenwolken.js` Kopie aus `gemeinsam/`; `25-formen.js` weiche Körper; `30-kopf.js` Kopf mit Gehirn; `35-formen.js` Wahrnehmung und Pyramide; `40-cockpit.js`; `45-welt.js` Landschaft, Berge, Volumenwolken und zweites Flugzeug; `50-anzeigen.js`; `55-versuche.js`; `60-lektionen.js`; `70-start.js` Kameras, Beschriftungen, Grafiken, Bedienung).

```sh
node informationsverarbeitung/src/build.js
node informationsverarbeitung/src/pruefen.js
```

`build.js` fügt alles zu `informationsverarbeitung/index.html` zusammen, das Flugzeug kommt aus `a321neo/src/a321-auszug.js` mit `{ kabine: true }`, der Rahmen aus `gemeinsam/`.

### Hinweis

Lernmodell, nicht für den Flugbetrieb und kein psychologischer Test. Speicherzeiten, 0,15 s je Verdoppelung der Auswahl, Übungskurve und die Zeiten für Fertigkeit, Regel und Wissen sind Lehrwerte und je nach Person verschieden; die Kurve des Vergessens ist nach Peterson und Peterson (1959) vereinfacht. Gemessene Reaktionszeiten enthalten die Verzögerung von Bildschirm und Eingabe. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Circling: Platzrunde, Circling und Sichtanflug (Circling & Visual Approach)

`circling/` (Seitentitel «Circling & Visual Approach», auf Englisch) zeigt Platzrunde, Circling und Sichtanflug im Gelände für das Fach 010 Air Law (Dejan, vierte Vorschlagsrunde, 21.12.2026). Ein A321neo fliegt am erfundenen Flugplatz Waldau (1,400 ft, Piste 09/27, 2,600 m, Berge im Süden und Westen) das ILS 27 und landet nach dem Circling auf der 09; eine Cessna 172 fliegt die Platzrunde. Das Modell ergänzt `verfahren/` (Holding, SID, STAR, ILS) und wiederholt dessen Inhalt nicht. Reiter Lessons · Fly · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/circling](https://djsunji.github.io/3dshizzl/circling/)

- Schutzbereich der Kategorien A bis D auf dem Gelände (Bogen um beide Schwellen, mit Tangenten verbunden), gesperrter Sektor im Süden, massgebendes Hindernis, MOC und MDA als Massstab in der Seitenansicht, Wand vom Boden bis zur MDA.
- Flug in Echtzeit, ×3 oder ×6: Abdrehen um 45°, Gegenanflug, Zeit ab querab, Kurve in den Endanflug; Wind mit und ohne Vorhalten, zu schnell mit zu wenig Querneigung, vorgeschriebener Sichtflugweg (VPT).
- Sichtkontakt als Linie zur Piste (grün oder rot), Sichtweite und tiefe Wolken einstellbar; geht die Piste verloren, startet die Besatzung durch, mit Steigkurve zur Landepiste und Anschluss an den Fehlanflug des ILS 27. «Go around now» geht im Circling jederzeit.
- Sichtanflug auf die 27 mit Vergleich zur ILS-Route, Verkehr voraus und instabilem Anflug (Durchstarten bei 500 ft).
- Landschaft bis in die Nähe scharf: Felder mit Hecken, Reihen und Feldwegen aus dem Boden-Shader, dichter Wald rund um die Kamera, Fluss und See mit Spiegelung, Strassen, Dörfer und Höfe, Flugplatz mit Rollwegen, Vorfeld und Befeuerung.
- 20 Lektionen in vier Gruppen (Traffic circuit, Circling, Going around, Visual approach) und Übungsfragen, die einen passenden Flug zeigen. Wolken als Volumenwolken.
- Ansichten: All, Behind, Pilot, Rwy, Side, Map.

### Bauen

Die Quellen liegen in `circling/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Flugwege, Schutzbereiche, Hindernisse, Minima, Durchstarten und Übungsfragen, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` aus `pbn/`; `24-natur.js` Felder, Hecken und Wolkenschatten im Shader, Bänder für Strassen und Fluss; `25-gelaende.js` Gelände mit Schutzbereich im Boden-Shader; `26-flugplatz.js` Wasser, Strassen und Flugplatz; `27-baeume.js` Wald in zwei Stufen; `30-objekte.js` Flugzeuge, Bahnen, Sichtlinie; `32-schutz.js` Wand, MDA, Hindernisse, MOC, VPT; `35-wolken.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js`). `build.js` hängt die Flugzeuge, `gemeinsam/volumenwolken.js` und den Rahmen an.

```sh
node circling/src/build.js
node circling/src/pruefen.js
```

baut `circling/index.html` und prüft den Rechenkern (2,467 Prüfungen: Radien, Hindernisse und MDA je Kategorie, Flugwege bei vielen Winden, Abstand zum Gelände, Durchstarten, Sichtanflug, Platzrunde, Übungsfragen). Im Browser steht `window.CIRC` für Tests bereit.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Radien, Höchstgeschwindigkeiten und MOC nach ICAO Doc 8168 (PANS-OPS, 1,000 ft über dem Platz), Mindestwerte für MDH und Sicht nach EASA AMC7 CAT.OP.MPA.110, Platzrunde nach SERA.3225. Flugplatz, Hindernisse, Fixpunkte und Flugwege sind erfunden; Zeiten und Geschwindigkeiten sind Lehrwerte. Kein echtes Verfahren.

## Aerodrome Design: Hindernisflächen, Referenzcode und Sicherheitsflächen (Aerodrome Design)

`flugplatz/` (Seitentitel «Aerodrome Design», auf Englisch) zeigt für das Fach 010 Air Law, was nach ICAO Annex 14 rund um eine Piste frei bleiben muss (Dejan, fünfte Vorschlagsrunde, 22.12.2026). Schauplatz ist der erfundene Flugplatz Waldau aus `circling/` (Piste 09/27, 2,600 m, Code 4C). Das Modell ergänzt `piste/` (Befeuerung, Markierungen), `rollen/` (Schilder), `startstrecken/` (TORA bis LDA) und `verfahren/` und wiederholt deren Inhalt nicht. Reiter Lessons · Obstacles · Runway · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/flugplatz](https://djsunji.github.io/3dshizzl/flugplatz/)

- Referenzcode mit echten Flugzeugen auf der Piste (Cessna 172, Dash 8-400, A321neo, 777-9, A380) und ihren Spannweiten.
- Flächen am Boden: Streifen, planierter Teil, RESA, Stoppfläche, Freifläche und Fangbett (EMAS). Der A321neo rollt über das Pistenende, setzt zu kurz auf oder kommt seitlich ab.
- Hindernisbegrenzungsflächen in 3D: Anflug-, Übergangs-, innere Horizontal-, Kegel- und Abflugfläche, die hindernisfreie Zone (OFZ) und die neuen Flächen ab 2030 (Änderung 18). Masse nach Pistenart und Codezahl. Höhen in den weiten Ansichten überhöht (×5 oder ×3), umschaltbar auf wahre Höhen.
- Hindernisse selbst setzen: Kran, Gebäude, Mast, Windrad oder Lastwagen auf den Boden tippen oder mit Reglern verschieben. Der Teil über der tiefsten Fläche wird rot, dazu das Urteil (erlaubt, nur nach Studie, nicht erlaubt) und die Hindernisfeuer bei Nacht.
- 21 Lektionen in vier Gruppen und Übungsfragen, die eine passende Szene zeigen. Wolken als Volumenwolken.
- Ansichten: Overview, Map, Side, Along runway, Behind, Pilot, Obstacle.

### Bauen

Die Quellen liegen in `flugplatz/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Masse, Flächen, Beurteilung der Hindernisse, Fahrten und Übungsfragen, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` bis `27-baeume.js` und `35-wolken.js` aus `circling/`; `30-objekte.js` Flugzeuge; `32-flaechen.js` alle Flächen; `33-hindernis.js` Hindernisse; `60-lektionen.js`; `65-uebung.js`; `70-start.js`). `build.js` hängt die Flugzeuge, `gemeinsam/volumenwolken.js` und den Rahmen an.

```sh
node flugplatz/src/build.js
node flugplatz/src/pruefen.js
```

baut `flugplatz/index.html` und prüft den Rechenkern (50,074 Prüfungen: Masse je Code, Höhe der Flächen, Hindernisse, Fahrten, Übungsfragen). Im Browser steht `window.ADR` für Tests bereit.

### Hinweis

Lernmodell, nicht für Planung oder Bewilligung. Masse nach ICAO Annex 14 Band I (Kapitel 1, 3, 4 und 6) und Änderung 18, anwendbar ab 21.11.2030. Flugplatz, Gelände und Hindernisse sind erfunden; Verzögerung auf Gras und im Fangbett sind Lehrwerte.

## Höhenwind und Höhenkarten (Upper Winds & Contour Charts)

`hoehenwind/` (Seitentitel «Upper Winds & Contour Charts», auf Englisch) zeigt den Stoff 050.02 (Höhenwind, thermischer Wind, Strahlströme, CAT) und die Höhenkarten aus 050.10 (Dejan, 21.12.2026). Reiter Lessons · Levels · Thermal · Jet · Flight · Quiz.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/hoehenwind](https://djsunji.github.io/3dshizzl/hoehenwind/)

- Druckflächen von 850 bis 200 hPa als Relief über Europa und dem Nordatlantik, darunter dieselben Linien als Höhenkarte. Antippen setzt eine Marke: Höhe der Fläche, wahre Höhe, Temperatur mit ISA-Abweichung, Wind
- Kräfte am Luftteilchen (Druckgradient, Coriolis, Fliehkraft), geostrophischer Wind und Gradientwind im Trog und im Rücken
- Reiter Thermal: Windmast mit einem Pfeil je Niveau, thermischer Wind als Differenz zweier Pfeile, Rechts- und Rückdrehen mit der Höhe, zwei Luftsäulen (warm und kalt) mit verschiedener Dicke
- Reiter Jet: Polarfront- und Subtropenstrahlstrom als Röhren (80 und 120 kt), verschiebbarer Schnitt mit Isotachen, Isothermen und Tropopause, CAT nach der Scherung, Cirrus auf der warmen Seite als Volumenwolke, Karte mit den Zeichen der SIGWX-Karte (Pfeil, Fahnen, FL, 80-kt-Schicht, Doppelstrich, CAT-Gebiet)
- Reiter Flight: Eine A321neo folgt der Druckfläche von Algier nach Oslo und zurück oder über den Atlantik; wahre Höhe, Drift, Windkomponente und Flugzeit
- Drei Wetterlagen (Trog und Rücken, Westströmung, Kaltlufttropfen), 22 Lektionen in fünf Gruppen, je mit Erklärung, «Exam tip» und Frage, dazu ein Quiz mit Zufallsfragen

### Bauen

Die Quellen liegen in `hoehenwind/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Wetterfeld, Wind, Strahlströme, Scherung, Flug; `06-fragen.js` Quiz, beide auch mit `node` prüfbar; `10-basis.js` Zustand und Massstab; `20-szene.js` Bild; `25-karte.js` Karte, Windfahnen, SIGWX; `30-flaechen.js` Druckflächen; `35-strahl.js` Röhren, CAT, Cirrus, Schnitt; `40-saeule.js` Marke, Kräfte, Windmast, Luftsäulen; `50-flug.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Anzeigen, Bedienung).

```sh
node hoehenwind/src/build.js
```

fügt alles zu `hoehenwind/index.html` zusammen, mit dem Rahmen aus `gemeinsam/`, der A321neo aus `a321neo/src/a321-auszug.js` und den Küstenlinien aus `navigationsglobus/land.js`. Das Satellitenbild kommt beim Öffnen aus `navigationsglobus/`.

```sh
node hoehenwind/src/pruefen.js
```

prüft Wetterfeld, Wind, Strahlströme, CAT, Flüge, Quizfragen und den Aufbau der Lektionen ohne Browser.

### Hinweis

Lernmodell, nicht für die Flugplanung. Die Wetterlagen sind erfunden: Vorgegeben sind nur Bodendruck und Temperatur, daraus folgen Höhen (hydrostatisch) und Wind (geostrophisch, mit Krümmung). Höhen sind 200-fach überhöht, das Relief der Druckflächen nochmals dreifach. CAT-Schwellen nach FAA AC 00-30C (5 kt pro 1000 ft, 40 kt pro 150 Meilen), Zeichen für Strahlströme nach dem WAFS-SIGWX-Leitfaden. Die Regel «Temperatur steigt: steigen, fällt: sinken» ist eine Faustregel. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Rollen, Schilder und Runway Incursion (Taxiing)

`rollen/` (Seitentitel «Taxiing: Signs & Runway Incursion», auf Englisch) zeigt den Stoff aus 010 Air Law (Aerodromes, Rules of the Air) und 070 Operational Procedures zum Rollen am Boden. Es ergänzt `piste/`, das die Markierungen und Lichter der Piste zeigt. Reiter Lessons · Taxi · Signals · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/rollen](https://djsunji.github.io/3dshizzl/rollen/)

- Erfundener Flugplatz mit Piste 09/27 und kreuzender Piste 15/33, Rollwegen A, B, C, D, N1, N2, Vorfeld und Turm; Karte im Bild mit eigener Position, Freigabe, Haltebalken und Hot Spots (antippen zoomt)
- Reiter Taxi: mit Dejans A321neo vom Vorfeld zur Piste 27 rollen. Funk mit Rücklesen zur Auswahl, Abzweigungen, Tempo, Halt am Rollhalteort, Kreuzen der Piste 33 hinter einer startenden Dash 8, bedingte Freigabe hinter der landenden A321, Start. Wer ohne Freigabe über die Linie rollt, bekommt die Runway Incursion mit Schweregrad erklärt
- Reiter Signals: zehn Zeichen des Einwinkers und die Lichtsignale vom Turm am Boden und im Flug, mit Bestätigung (Ruder, Flügelwackeln, Landescheinwerfer)
- Reiter Practice: Fragen zu Schildern, Lichtsignalen, Einwinker und Regeln
- Tag, Nacht und Nebel (LVP mit CAT-II/III-Rollhalteort); Hauptfahrwerk schleppt in Kurven nach; Wolken als echte Volumen
- 20 Lektionen in sechs Gruppen (Leaving the stand, Reading the signs, The holding position, Crossing and lining up, Runway incursion, Signals without radio), je mit Erklärung, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `rollen/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Netz, Rollweg, Rollhalteorte, Schilder, Verkehr, Signale und Fragen; `10-basis.js` Zustand; `20-szene.js` Bild und Gelände; `30-objekte.js` A321neo und Cockpit; `32-flugplatz.js` Beläge, Markierungen, Lichter, Schilder; `35-flughafen.js` Terminal, Hangars, Turm; `38-verkehr.js` Verkehr, Einwinker, Lichtkanone, Wolken; `40-ablauf.js` Rollen und Funk; `50-anzeige.js` Karte und Werte; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Bedienung).

```sh
node rollen/src/build.js
node rollen/src/pruefen.js
```

`build.js` fügt alles zu `rollen/index.html` zusammen und schneidet die Aussenhaut der A321neo und der Dash 8 aus ihren Seiten aus. `pruefen.js` prüft den Rechenkern ohne Browser. `window.TAXI` ist für automatische Prüfungen immer da.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Flugplatz, Rufzeichen, Frequenz und Verkehr sind erfunden; Rollhalteorte, Muster A und B, Schilder und Lichter nach ICAO Annex 14 und EASA CS-ADR-DSN, Vorrang und Signale nach SERA.3210, SERA.3215 und Anhang 1, Schweregrade nach ICAO Doc 9870. Der Schweregrad im Spiel kommt vereinfacht nur aus dem Abstand des Verkehrs. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Rauch, Räumung und Notwasserung (Smoke, Evacuation & Ditching)

`notfall/` (Seitentitel «Smoke, Evacuation & Ditching», auf Englisch) zeigt den Stoff Rauch und Feuer an Bord, Räumung und Notwasserung aus 070 Operational Procedures am A321neo mit 202 Fluggästen. Reiter Lessons · Smoke · Evacuate · Ditching.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/notfall](https://djsunji.github.io/3dshizzl/notfall/)

- Reiter Smoke: aufgeschnittene Kabine im Reiseflug, Brand in der hinteren Toilette, Lithium-Batterie im Gepäckfach oder Ofen in der vorderen Küche. Der Rauch ist ein echtes Volumen aus zwölf Zonen, sammelt sich unter der Decke und wächst nach unten; Umluft an verteilt ihn überall, aus zieht er nach hinten ab. Reaktion der Crew (sofort, spät, niemand), Zeit bis zur Landung, Kurve von Feuer und Rauch. Ansichten Kabine, am Feuer, im Gang, am Boden, Cockpit
- Reiter Evacuate: Feuer (Triebwerk links oder rechts, Treibstoff unter dem Flügel), Wind, Fahrwerk (normal, Bug eingeknickt, links eingeknickt, Bauchlage) und jede der acht Türen einzeln. Rauch und Flammen sperren Türen, jeder Fluggast geht zur schnellsten offenen Tür, rutscht und läuft zum Sammelplatz gegen den Wind. Halbe Ausgänge 82 s, alle 48 s, zwei Türen 146 s
- Reiter Ditching: Kompass mit Dünung, zweiter Dünung und Wind, Landekurs frei wählbar. Aufprall, Fahrt und Seitenwind; nach harter Landung liegt das Heck tief und die hinteren Türen bleiben zu. Rutschenflösse an den Türen 1 und 4, Rutschen der Türen 2 und 3 als Schwimmhilfe
- 20 Lektionen in drei Gruppen (Fire and smoke, Evacuation, Ditching), je mit Erklärung, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `notfall/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Ausrüstung, Rauchzonen, Räumung, Notwasserung, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` Bild, Himmel, Volumen für Rauch, Flammen und Wolken; `25-welt.js` Piste und Meer; `30-flugzeug.js` Türen, Rutschen, Menschen, Ausrüstung; `40-ablauf.js` Abläufe; `60-lektionen.js`; `70-start.js` Kameras, Anzeigen, Bedienung).

```sh
node notfall/src/build.js
node notfall/src/pruefen.js
```

`build.js` holt den A321neo mit Kabine aus `a321neo/src/a321-auszug.js` und das Rauschen der Wolken aus `gemeinsam/volumenwolken.js`. `pruefen.js` prüft Rechnung, Regeln und die Zahlen in den Fragen ohne Browser. `window.NOT` dient automatischen Prüfungen.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Ausbreitung von Feuer und Rauch, Durchsatz der Rutschen, Aufprall und Schwimmlage sind vereinfachte Lehrwerte; Ausrüstung nach Air OPS (CAT.IDE.A), Rutschen und 90 Sekunden nach CS-25, Notwasserung nach FAA AIM 6-3-3. Bei der Notwasserung gilt immer das Handbuch des Flugzeugs. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Lasten, Ermüdung und Risse an der Zelle (Airframe Loads & Fatigue)

`struktur/` (Seitentitel «Airframe Loads & Fatigue», auf Englisch) zeigt den Stoff 021.01 (Zelle: Lasten, Bauweisen, Ermüdung und Unterhalt) aus 021 Airframe & Systems (Dejan, 21.12.2026). Reiter Lessons · Loads · Structure · Fatigue.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/struktur](https://djsunji.github.io/3dshizzl/struktur/)

- Reiter Loads: A321neo im Flug und am Boden. Lastvielfaches von −1 g bis 3,75 g, Masse und Treibstoff im Flügel regeln; der Flügel biegt sich mit, die Haut zeigt Druck (blau) und Zug (rot), Pfeile zeigen Auftrieb und Gewicht. Entlastung durch Treibstoff und Triebwerke, MZFM, Limit load und Ultimate load (× 1,5), Böen
- Reiter Structure: Prüfbank mit fünf Belastungsarten (Zug, Druck, Schub, Biegung, Torsion) und Zugversuch, aufgeschnittener Flügelkasten mit Holmen, Rippen und Stringern, Rumpftonne mit Spanten, Umfangs- und Längsspannung, runde und eckige Fenster, Aluminium, Kohlefaser und Wabenkern
- Reiter Fatigue: Druckzyklen, Riss ab dem Nietloch bis zur kritischen Länge, Rissstopper, viele kleine Risse, Korrosion, Wöhlerlinie, dazu drei Stände für Safe-life, Fail-safe und Damage tolerance mit Inspektionsplan
- 24 Lektionen in fünf Gruppen, je mit Erklärung, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `struktur/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Biegung, Rumpfdruck, Risswachstum, Wöhlerlinie und Prüfplan, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` und `25-welt.js` Licht, Himmel, Landschaft, Wolken und Prüfhalle; `28-verformen.js` Verformung und Spannungsfarben im Shader; `30-flugzeug.js`; `40-fluegelkasten.js`; `45-rumpf.js`; `50-pruefstand.js`; `55-konzepte.js`; `60-lektionen.js`; `65-tafeln.js` Diagramme; `70-start.js` Ansichten, Schilder, Zeitleiste, Bedienung).

```sh
node struktur/src/build.js
```

holt den A321neo aus `a321neo/src/a321-auszug.js` und die Volumenwolken aus `gemeinsam/volumenwolken.js`.

```sh
node struktur/src/pruefen.js
```

prüft Rechnungen, Lektionen und die Zahlen in den Fragen ohne Browser. `window.STR` steht für automatische Prüfungen immer bereit.

### Hinweis

Lernmodell, keine Herstellerdaten und nicht für Unterhalt oder Flugbetrieb. Massen, Spannungen, Risslängen und Lebensdauern sind gerundete Lehrwerte in der Grösse einer A321neo; Verformungen des Rumpfs sind stark überhöht. Regeln nach CS-25 (25.303, 25.305, 25.337, 25.571). Unfälle: de Havilland Comet 1954 (FAA Lessons Learned), Dan-Air Boeing 707 bei Lusaka 1977, Aloha Airlines 243 1988 (NTSB). Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Suche und Rettung (Search & Rescue)

`suche-rettung/` (Seitentitel «Search & Rescue», auf Englisch) zeigt den Stoff Search and Rescue aus 010 Air Law: vom letzten Funkspruch über den Notsender und die Satelliten bis zum Suchmuster und zur Winde (Dejan, 21.12.2026). Reiter Lessons · Alert · Search · Signals · Quiz.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/suche-rettung](https://djsunji.github.io/3dshizzl/suche-rettung/)

- Drei Orte: Satelliten über der Erde, Seegebiet zwischen Norvik und Skarholm (erfunden), Unfallstelle im Wald
- Reiter Alert: sechs Fälle (überfällig, Landung bleibt aus, MAYDAY, rauer Motor, Squawk 7500, Treibstoff aufgebraucht) mit Zeitachse und den Alarmstufen INCERFA (30 Minuten), ALERFA (5 Minuten) und DETRESFA; dazu Cospas-Sarsat mit LEOSAR (Doppler, Spiegelposition), MEOSAR und GEOSAR, GNSS-Position und Rückmeldung über Galileo
- Reiter Search: Dash 8-400 fliegt Expanding square, Sector, Parallel track, Creeping line, Track line, Contour und Homing; abgesuchter Streifen, Abdeckung C = W/S, Entdeckungswahrscheinlichkeit und Suchzeit; Schlauchboot treibt mit Strom und Wind, sein Ort bleibt verborgen, bis es in Sicht kommt; Koppelort mit Abdrift nach Stunden
- Reiter Signals: Bodenzeichen der Überlebenden (V, X, N, Y, →) und der Rettungstrupps (LLL, LL, ++, XX, NN, Pfeile), Grösse und Höhe wählbar; Antwort des Flugzeugs bei Tag und Nacht, Zeichen an ein Schiff, Rettungshelikopter mit Winde
- 21 Lektionen in vier Gruppen (Alerting, The beacon, The search, Signals and rescue) und ein Quiz mit zufälligen Fragen
- Wolken und Rauch sind Volumen (`gemeinsam/volumenwolken.js`)

### Bauen

Die Quellen liegen in `suche-rettung/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Fälle, Abdrift, Suchmuster, Abdeckung, Satelliten, Zeichen und Fragen, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js`; `25-welt.js` Erde und Satelliten; `30-gebiet.js` Meer und Küste; `35-objekte.js` Flugzeuge, Helikopter, Boot, Schiff; `40-platz.js` Unfallstelle; `45-wolken.js`; `50-suche.js` Alarmfall und Suche; `60-lektionen.js`; `65-uebung.js` Quiz; `70-start.js` Ansichten und Bedienung).

```sh
node suche-rettung/src/build.js
```

holt die Cessna 172 aus `instrumente/` und die Dash 8-400 aus `dash8-400/`. Die Erdtexturen kommen beim Öffnen aus `navigationsglobus/` und `gnss/`.

```sh
node suche-rettung/src/pruefen.js
```

prüft Alarmstufen, Suchmuster, Abdrift, Abdeckung, Satelliten und die Fragen ohne Browser.

### Hinweis

Lernmodell, nicht für den Einsatz. Grundlage ICAO Annex 11 und 12, IAMSAR-Handbuch (Doc 9731), ATS.TR.405 und Angaben von Cospas-Sarsat (2026). Orte, Unfall, Strom und Wind sind erfunden, Flugzeuge, Boot und Schiff in den weiten Ansichten vergrössert; die Satelliten laufen schneller als in Wirklichkeit und die Erddrehung fehlt. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Vulkanasche: Ausweichen und Begegnung (Volcanic Ash)

`vulkanasche/` (Seitentitel «Volcanic Ash: Avoidance & Encounter», auf Englisch) zeigt, wie eine Aschewolke über Europa zieht, was sie am Flugzeug anrichtet, was die Besatzung tut und welche Warnungen es gibt (050 Meteorologie und 070 Betriebsverfahren; Dejan, 21.12.2026). Reiter Lessons · Cloud · Flight · Damage · Alerts · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/vulkanasche](https://djsunji.github.io/3dshizzl/vulkanasche/)

- Reiter Cloud: Die Katla bricht 48 Stunden lang aus, die Asche treibt je Höhe mit einem anderen Wind. Als echte Volumenwolke, als Konzentrationskarte (QVA 0.2, 2, 5 und 10 mg/m³) auf einer wählbaren Flugfläche oder als Warngebiete in drei Schichten. 110 Strecken schliessen und öffnen nach der Grenze des Betreibers, Zürich–Oslo bekommt einen Umweg
- Reiter Flight: Dejans A321neo fliegt in FL350 in die Wolke. Umkehren (Leerlauf, sinkende 180°-Kurve) oder darüber steigen (Pumpen, beide Triebwerke aus, Wiederanlassen unter FL220). Elmsfeuer, Glühen im Einlauf, Flammen, falsche Fahrtanzeige, Verlauf als Grafik
- Reiter Damage: Dejans LEAP-1A aufgeschnitten, die Asche schmilzt in der Brennkammer und erstarrt als Glas auf den Leitschaufeln der Hochdruckturbine; Staurohr mit Fahrtmesser und drei Arten der Verstopfung; zerkratzte Frontscheibe im Nachtanflug
- Reiter Alerts: VAG mit +6, +12 und +18 Stunden, VAA, SIGMET (WV), ASHTAM und Alarmfarben, alles aus derselben Rechnung und passend zur Zeit
- 18 Lektionen in vier Gruppen, je mit Erklärung, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `vulkanasche/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Wind, Ausbreitung, Warnungen, Umweg, Triebwerk, beide Flüge und Fahrtmesser, auch mit `node` prüfbar; `10-basis.js` Zustand und Kartenprojektion; `20-szene.js` Bild und Licht; `30-karte.js` Landkarte; `35-aschewolke.js` Aschewolke, QVA, Warngebiete, Verkehr; `40-flug.js` Flug durch die Wolke; `45-schaden.js` Triebwerk, Sonden, Scheibe; `50-anzeige.js` Grafiken; `60-lektionen.js`; `70-start.js` Zeit, Kameras, Bedienung).

```sh
node vulkanasche/src/build.js
node vulkanasche/src/pruefen.js
```

`build.js` fügt alles zu `vulkanasche/index.html` zusammen, nimmt die Küstenlinien aus `navigationsglobus/land.js`, die Volumenwolken aus `gemeinsam/volumenwolken.js`, das Triebwerk aus `a321neo/leap1a-geo.js` und schneidet die Aussenhaut des A321neo aus `a321neo/src/js/` aus. Mit `?debug` gibt es `window.ASH` für automatische Prüfungen.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Der Ausbruch und alle Meldungen sind erfunden (sie tragen das Wort EXER). Die Ausbreitung ist vereinfacht und kommt nicht aus dem Modell eines VAAC; Temperaturen, Glasaufbau, Pumpabstand und Zeiten sind gerundete Lehrwerte, keine Angaben des Herstellers. Verfahren und Meldungen nach ICAO Doc 9691 und 9766, den ICAO-Notfallplänen, Annex 3 und 15 und den EASA-Unterlagen. In einer Begegnung gilt die Checkliste des Flugzeugs.

## Airbus H145: Turbinenhubschrauber mit Fenestron

`h145/` (auf Englisch) zeigt den Airbus H145 mit Fünfblattrotor (BK117 D-3) von aussen bis zur Turbinenschaufel: Zelle, gelenk- und lagerloser Rotorkopf, Taumelscheibe, Hauptgetriebe mit zwei Freiläufen, Heckwelle, Fenestron, zwei Arriel 2E, Kraftstoff, Hydraulik, Elektrik, Feuerlöschanlage und Helionix-Cockpit (021 Flugzeugkunde und 082 Aerodynamik Hubschrauber; Dejan, 22.12.2026). Reiter Lessons · Parts · Run · View · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/h145](https://djsunji.github.io/3dshizzl/h145/)

- 75 Bauteile zum Antippen, Ausblenden und Durchsichtigmachen; Türen öffnen, Triebwerke aufschneiden
- Beide Triebwerke anlassen, schweben mit Bodeneffekt, ein Triebwerk ausfallen lassen, Autorotation bis zum Aufsetzen, Triebwerksbrand
- Pfeile für Blattgeschwindigkeit, Einstellwinkel, Drehmoment, Abwind und Luft im Fenestron; Leistungskurve und Rotorscheibe als Grafik
- Tankpumpen, Hydrauliksysteme, Generatoren und Autopilot einzeln schalten; die Bildschirme im Cockpit laufen mit
- 21 Lektionen in sechs Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `h145/src/`: `page.html` und `js/` (`00-rechnen.js` Rechenkern, auch mit `node` prüfbar; `05-grundlagen.js`; `07-flugplatz.js`; `10-zelle.js`; `20-antrieb.js`; `25-triebwerk.js`; `30-systeme.js`; `40-texte.js`; `45-lektionen.js`; `50-lauf.js`; `55-pfeile.js`; `60-bedienung.js`; `70-start.js`).

```sh
node h145/src/build.js
node h145/src/pruefen.js
```

`build.js` fügt alles zu `h145/index.html` zusammen und nimmt den Rahmen und die Volumenwolken aus `gemeinsam/`. Mit `DEBUG=1` entsteht `debug.html` für automatische Prüfungen; sie gehört nicht ins Repository.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Hauptmasse, Massen und Leistungen nach Unterlagen von Airbus Helicopters und dem OEB-Bericht der EASA zum BK117 D-2. Konturen, Leitungen, Räder im Getriebe und das Innere der Triebwerke sind nach Fotos und Prinzipbildern angenähert. Leistungsbedarf, Temperaturen, Zeiten beim Anlassen und die Autorotation sind vereinfacht gerechnet. Bemalung und Kennzeichen sind erfunden. Es gilt das Flughandbuch des einzelnen Hubschraubers.

## Robinson R44 Raven II: Kolbenhubschrauber

`r44/` (Seitentitel «Helicopter Systems & Principles of Flight», auf Englisch) ist ein interaktives 3D-Modell des Robinson R44 Raven II für die Fächer 021 (Systeme) und 082 (Principles of Flight, Hubschrauber). Alle Systeme lassen sich ein- und ausblenden und bedienen, und der Hubschrauber schwebt, fliegt und landet mit stehendem Motor.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/r44](https://djsunji.github.io/3dshizzl/r44/)

- 21 Lektionen (Lessons). Hubschrauber: Überblick. Motor und Antrieb: Motor mit Gebläsekühlung, Keilriemen, Kupplung und Freilauf, Getriebe und Wellen, Gas, Regler und Low-RPM-Warnung. Rotor und Steuerung: Rotorkopf, Taumelscheibe, Hydraulik. Dazu Kraftstoff und Elektrik. Flug: Drehmoment und Heckrotor, Schweben und Bodeneffekt, Übergangsauftrieb und Leistungskurve, Auftriebsunterschied am vor- und rücklaufenden Blatt, Strömungsabriss am rücklaufenden Blatt, Autorotation, Motorausfall mit Landung, Höhen-Fahrt-Diagramm, Wirbelringstadium, Low g und Mast Bumping. Zum Schluss Anlassen und Abstellen
- 67 Bauteile (Parts) mit Erklärung: antippen, ausblenden, durchsichtig schalten, heranfahren, nur das eigene System zeigen. Zwölf Schnellansichten
- Run: Motor anlassen, Rotor einkuppeln, Regler, Schweben von 1 bis 100 ft, Reiseflug bis zur Höchstgeschwindigkeit und Motorausfall mit Autorotation bis zum Aufsetzen. Gas, Blatthebel, Steuerknüppel und Pedale bewegen Gestänge, Taumelscheibe, Blätter und Heckrotor
- Farbige Rotorscheibe mit Anströmung, Anstellwinkel oder den drei Bereichen der Autorotation; Luftstrom durch den Rotor und Kraftpfeile
- Instrumentenkonsole im Cockpit läuft mit; Türen, Lichter, Hydraulikschalter und Triebwerksverkleidung sind bedienbar
- Heliport mit Hangar, Wald und Alpen, Volumenwolken, hell oder dunkel nach Einstellung des Geräts, eigenes Layout fürs Handy

### Bauen

Die Quellen liegen in `r44/src/`: `page.html` (Seite, Layout und Stil) und `js/` mit dem Code in Teilen (Rechenkern, Grundlagen, Volumenwolken, Heliport, Zelle, Rotor, Antrieb, Systeme, Bauteiltexte, Lektionen, Motorlauf, Strömung, Bedienung, Start).

```sh
node r44/src/build.js
node r44/src/pruefen.js
```

`build.js` fügt alles zu `r44/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/`. Mit `DEBUG=1` entsteht `debug.html` mit Zugängen für Tests; diese Datei gehört nicht ins Repository. `pruefen.js` prüft den Rechenkern ohne Browser: Untersetzungen, Leistungsbedarf, Regler, Kupplung, Anlassen, Autorotation und Aufsetzen.

### Hinweis

Lehrmodell, kein offizielles Material von Robinson oder Lycoming und nicht für operative Zwecke. Hauptabmessungen, Untersetzungen, Drehzahlen und Grenzen folgen dem veröffentlichten Flughandbuch des R44 II. Die Aussenform ist an Fotos ausgemessen. Lage und Form der inneren Bauteile, Leitungen und Gestänge sind angenähert; Leistung, Strömung und Notfälle sind vereinfacht gerechnet. Es gilt immer das Flughandbuch des einzelnen Hubschraubers.

## Turbinenhelikopter: Airbus H125

`h125/` (Seitentitel «Airbus H125 · Turbine Helicopter», auf Englisch) ist der einmotorige Turbinenhelikopter Airbus H125 (Zulassung AS 350 B3 mit Arriel 2D) zum Anlassen, Schweben, Fliegen und Aufschneiden (021 Hubschraubersysteme und 082 Flugprinzip Hubschrauber; Dejan, 22.12.2026). Reiter Lessons · Parts · Run · View · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/h125](https://djsunji.github.io/3dshizzl/h125/)

- Form nach der Seitenansicht und den Fotos von Airbus, Hauptmasse nach dem EASA-Kennblatt R.008: Rumpf mit echten Fensterausschnitten, Türen (links hinten Schiebetür), Kufen, Heckausleger, Instrumentenbrett mit laufenden Anzeigen. Bemalung und Kennzeichen HB-ATPL sind erfunden
- Starflex-Kopf mit Stern, Hüllen, sphärischen Lagern und Frequenzadaptern, Taumelscheibe, Steuerstangen und Servos bewegen sich mit den Steuerknüppeln; Rotor von oben gesehen im Uhrzeigersinn
- Arriel 2D zum Aufschneiden und Auseinanderziehen, Hauptgetriebe mit Planetenstufe, Welle zum Heckrotor, zwei Hydrauliksysteme, Kraftstoff und Elektrik
- Reiter Run: Anlassen mit FADEC, Schweben mit und ohne Bodeneffekt, Reiseflug bis VNE, alle Steuerorgane, Systeme und Türen
- Pfeile und Strömung: Abwind, Drehmoment und Heckrotorschub, Anströmung des vor- und rücklaufenden Blatts, Phasenverschiebung, Zonen der Autorotation
- Umgebung: Heliport in den Bergen mit Volumenwolken
- 15 Lektionen in fünf Gruppen, je mit Watch · Try it · Exam tip · Question

### Bauen

Die Quellen liegen in `h125/src/`: `page.html` und `js/` (Übersicht der Teile oben in `build.js`; `00-rechnen.js` ist der Rechenkern und läuft auch mit `node`).

```sh
node h125/src/build.js
node h125/src/pruefen.js
```

`build.js` fügt alles zu `h125/index.html` zusammen und nimmt den Rahmen und die Volumenwolken aus `gemeinsam/`. Mit `DEBUG=1` entsteht `debug.html` mit Zugängen für automatische Prüfungen; sie gehört nicht ins Repository.

### Hinweis

Lernmodell, keine Unterlage von Airbus Helicopters oder Safran und nicht für den Flugbetrieb. Masse, Drehzahlen und Leistungsgrenzen nach EASA TCDS R.008 und der technischen Beschreibung des H125. Feine Konturen, Leitungen, das Innere der Getriebe und des Triebwerks und die Lage kleiner Bauteile sind sinnvoll angenähert. Die Flugrechnung ist eine einfache Rotortheorie bei 2100 kg auf Meereshöhe. Für echte Werte gilt das Flughandbuch.

## Lärmminderung: NADP 1 und 2, kontinuierlicher Sinkflug (Noise Abatement)

`laerm/` (Seitentitel «Noise Abatement: NADP 1 & 2, CDO», auf Englisch) zeigt die Lärmminderungsverfahren aus 070 Operational Procedures (Dejan, 21.12.2026). Reiter Lessons · Departure · Arrival · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/laerm](https://djsunji.github.io/3dshizzl/laerm/)

- Reiter Departure: Start des A321neo auf Piste 27. NADP 1 (Schub zurück ab 800 ft, V2 + 10 bis 20 kt mit Startklappen bis 3000 ft), NADP 2 (ab 800 ft beschleunigen und Klappen einfahren), beide gleichzeitig oder mit eigenen Höhen; Startschub voll oder reduziert, Abflugmasse, gerade oder auf der lärmgünstigen Route
- Reiter Arrival: Anflug aus 26 NM, kontinuierlicher Sinkflug gegen Stufenanflug mit Horizontalflug auf 4000 ft; Fahrwerk und Landeklappen spät oder früh
- Lärmteppich auf dem Boden: Spitzenpegel in Stufen von 5 dB(A) ab 50, er entsteht mit dem Flug. Mit zwei Flugzeugen zeigt die Karte, welches Verfahren wo leiser ist
- Landschaft mit Fluss, Seen, Strassen, Wäldern und Feldern in tiefer Nachmittagssonne; Dörfer mit Gassen, Gärten und Kirche, in der dunklen Ansicht mit Lichtern. Ringe am Boden zeigen den Schall, der vom Flugzeug wegläuft
- Sechs Dörfer als Messstellen (Birchwil, Hofmatt, Moosegg; Hochfeld, Rietdorf, Erlenau) mit Säule, laufendem Pegel und Spitzenpegel, auf Wunsch mit Ton. Fünf Ansichten, darunter «From the village» mit wahren Höhen
- 15 Lektionen in drei Gruppen, je mit Erklärung, «Try it», «Exam tip» und Frage

### Bauen

Die Quellen liegen in `laerm/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Flugbahn und Lärm, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Landschaft, Dörfer und Lärmteppich; `25-wolken.js` Volumenwolken; `30-objekte.js` und `36-zweites.js` die beiden Flugzeuge; `35-flughafen.js`; `40-ablauf.js` Bahnen und Messstellen; `50-anzeige.js`; `60-lektionen.js`; `70-start.js` Zeit, Kameras, Bedienung).

```sh
node laerm/src/build.js
```

`build.js` fügt alles zu `laerm/index.html` zusammen und nimmt dazu den Rahmen und die Wolken aus `gemeinsam/` und den A321neo aus `a321neo/`. Für automatische Prüfungen gibt es `window.NOISE`.

### Prüfen

```sh
node laerm/src/pruefen.js
```

prüft Flugbahnen, Verfahrensgrenzen, Pegel und die Zahlen in den Lektionen ohne Browser.

### Hinweis

Lernmodell, nicht für den Flugbetrieb und kein Lärmgutachten. Die Pegel kommen aus einem vereinfachten Modell (Triebwerk und Zelle, Ausbreitung, seitliche Dämpfung); die Unterschiede zwischen den Verfahren sind lehrbuchmässig, die absoluten Werte Richtwerte. Verfahren nach ICAO Doc 8168 (PANS-OPS), Zulassungsmesspunkte nach Annex 16. Dörfer, Routen und Flugzeugdaten sind Beispiele. In der Übersicht und von der Seite sind die Höhen überhöht. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Fly-by-Wire: Normal, Alternate und Direct Law (Control Laws & Protections)

`fly-by-wire/` (Seitentitel «Fly-by-Wire: Control Laws & Protections», auf Englisch) zeigt für 021 Airframe and Systems, 022 Instrumentation und 081 Principles of Flight, was die Flight Control Computer aus dem Ausschlag am Sidestick machen (Dejan, 21.12.2026). Reiter Lessons · Fly · Compare · Failures.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/fly-by-wire](https://djsunji.github.io/3dshizzl/fly-by-wire/)

- Sidestick unten links: mit Maus, Finger oder Pfeiltasten ziehen (ziehen = Nase hoch). Die A321neo fliegt sofort danach, gerechnet in sechs Freiheitsgraden. Im Direct Law kommt das Trimmrad dazu, im Mechanical backup auch die Pedale
- PFD und ECAM oben rechts: grüne «=» oder bernsteinfarbene «×» an den Grenzen, Fahrtband mit VLS, α prot, α max oder VSW, A.FLOOR, USE MAN PITCH TRIM, MAN PITCH TRIM ONLY
- Reiter Fly: Gesetz, Ausgangslage (250 kt, Sturzflug Richtung VMO, langsam, Landung mit Flare mode), Demonstrationen, Schub, Klappen, Fahrwerk, Alpha floor und Verlauf der letzten 20 Sekunden
- Reiter Compare: drei A321neo bekommen denselben Knüppelausschlag, je eine im Normal, Alternate und Direct Law
- Reiter Failures: ELAC, SEC, FAC, ADR, IR, Hydraulik und Notstrom ausfallen lassen; das Modell bestimmt das Gesetz, ausgefallene Ruder werden rot
- 21 Lektionen in vier Gruppen (What fly-by-wire does, Protections in normal law, When protections are lost, Failures and design), je mit Erklärung, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `fly-by-wire/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Flugrechnung, Regelgesetze, Ausfälle, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bild, Himmel, Beschriftungen; `25-welt.js` Felder, Volumenwolken, Piste; `30-flugzeug.js` A321neo, Ruder, Pfeile, Spur; `35-knueppel.js` Sidestick, Trimmrad, Pedale; `40-anzeigen.js` PFD, ECAM, Verlauf; `50-ablauf.js` Demonstrationen; `60-lektionen.js`; `70-start.js` Kameras, Menü, Bedienung).

```sh
node fly-by-wire/src/build.js
node fly-by-wire/src/pruefen.js
```

`build.js` fügt alles zu `fly-by-wire/index.html` zusammen und holt die A321neo aus `a321neo/`, den Rahmen und die Volumenwolken aus `gemeinsam/`. `pruefen.js` fliegt die Gesetze und Grenzen ohne Browser nach. `window.FBW` steht für Tests immer zur Verfügung.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Grenzwerte und Zuordnung der Ausfälle nach veröffentlichten Unterlagen zur A320-Familie, vereinfacht; Beiwerte, Anstellwinkel und Reglerwerte sind Lehrwerte, keine Herstellerdaten. Je nach Baustand des Flugzeugs weichen einzelne Werte ab (zum Beispiel Flare mode ab 100 ft). Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Schweizer 300C: Kolbenhubschrauber

`schweizer-300c/` (auf Englisch) zeigt den Schweizer 300C (Hughes 269C) von aussen bis zum Kolben: Zelle, Rotorkopf, Taumelscheibe, Riementrieb mit Kupplung, Freilauf, Getriebe, Motor und Cockpit (021 Flugzeugkunde und 082 Aerodynamik Hubschrauber; Dejan, 22.12.2026). Reiter Lessons · Parts · Run · View · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/schweizer-300c](https://djsunji.github.io/3dshizzl/schweizer-300c/)

- Rund 100 Bauteile zum Antippen, Ausblenden und Durchsichtigmachen; der Motor lässt sich aufschneiden und auseinanderziehen
- Motor anlassen, Rotor einkuppeln, Magnete prüfen, Nadeln trennen, abstellen. Doppeldrehzahlmesser und Instrumentenbrett laufen mit
- Schweben in 1 oder 10 m mit Bodeneffekt, Drehmoment und Pedale, Ausfall des Heckrotors, Autorotation auf die Piste, Bodenresonanz
- Rotorscheibe in Farbe: Anströmung am vorlaufenden und rücklaufenden Blatt je nach Fahrt
- 17 Lektionen in fünf Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `schweizer-300c/src/`: `page.html` und `js/` (`00-rechnen.js` Rechenkern, auch mit `node` prüfbar; `05-grundlagen.js`; `07-flugplatz.js`; `10-zelle.js`; `15-rotor.js`; `20-motor.js` und `25-motor-innen.js` aus der Cessna 172; `27-antrieb.js`; `30-systeme.js`; `40-texte.js`; `45-lektionen.js`; `50-lauf.js`; `60-bedienung.js`; `70-start.js`).

```sh
node schweizer-300c/src/build.js
node schweizer-300c/src/pruefen.js
```

`build.js` fügt alles zu `schweizer-300c/index.html` zusammen und nimmt den Rahmen und die Volumenwolken aus `gemeinsam/`. Mit `DEBUG=1` entsteht `debug.html` für automatische Prüfungen.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Hauptmasse, Drehzahlen und Grenzen nach dem [Flughandbuch S300C/269C](https://manualmachine.com/schweizer/s300c269c/20332856-user-manual). Konturen, Rohre, Leitungen und kleine Teile sind nach Fotos angenähert. Angenommen sind die Aufteilung der Untersetzung auf Riemen und Kegelräder und das Innere der Getriebe; das Höhen-Fahrt-Diagramm zeigt nur die typische Form. Leistung, Kräfte und Autorotation sind vereinfacht. Es gilt das Flughandbuch des einzelnen Hubschraubers.

## Vorflug, Lichter und Abfangen (Rules of the Air)

`vorflug/` (Seitentitel «Rules of the Air», auf Englisch) zeigt für das Fach 010 Air Law, wer in der Luft ausweicht, wie man Positionslichter liest und was bei einer Interception zu tun ist (Dejan, 22.12.2026). Vorflug am Boden und Lichtsignale des Turms stehen in `rollen/`, Kollisionswarnung in `tcas/`. Reiter Lessons · Traffic · Lights · Intercept · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/vorflug](https://djsunji.github.io/3dshizzl/vorflug/)

- Zwei Luftfahrzeuge auf Kollisionskurs, Winkel frei einstellbar: Gegenkurs, Kreuzen, Überholen mit dem 70°-Sektor. Das Modell bestimmt, wer ausweicht, und fliegt es; zum Vergleich weicht niemand aus, dreht jemand falsch oder reagiert erst im letzten Moment
- Rangfolge mit echten Mustern: Ballon, Segelflugzeug ASK 21, Zeppelin NT, Schleppzug, Cessna 172, Dash 8-400 und A321neo
- Landung auf Piste 27: der Tiefere zuerst, kein Hineindrängen, Segelflugzeug, Notlandung
- Positionslichter mit den Sektoren 110°, 110° und 140°, Beacon und Strobes, bei Tag und Nacht. Der Betrachter lässt sich um das Flugzeug drehen
- Abfangen durch zwei F/A-18C der Schweizer Luftwaffe: Annäherung in drei Phasen, Signalserien 1 bis 6 mit Antwort, Rennbahn neben einem langsamen Flugzeug, Sprechgruppen
- 23 Lektionen in sechs Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage, dazu Übungsfragen mit immer neuen Begegnungen

### Bauen

Die Quellen liegen in `vorflug/src/`: `page.html`, `base.css` und `js/` (`06-regeln.js` Rechenkern: Vorflug, Flugwege, Lichter, Abfangen, Fragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-flieger.js` ASK 21, Zeppelin NT, Ballon; `40-flotte.js` Flugzeuge und ihre Lichter; `45-bild.js` Wege, Sektoren, Nacht; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Menü, Bedienung).

```sh
node vorflug/src/build.js
node vorflug/src/pruefen.js
```

`build.js` fügt alles zu `vorflug/index.html` zusammen und holt Gelände und Flugplatz Waldau aus `circling/`, die A321neo aus `a321neo/`, die Dash 8 aus `dash8-400/`, die Cessna 172 aus `cessna-172/`, die F/A-18C aus `fa-18c/` (über `gemeinsam/jet-auszug.js`, ohne Innenteile) und den Rahmen und die Volumenwolken aus `gemeinsam/`. `pruefen.js` prüft ohne Browser die Vorflugregeln aus beiden Cockpits, die Abstände aller Begegnungen und Landungen, die Lichtsektoren, die Signale und die Fragen. `window.ROA` steht für Tests immer zur Verfügung.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Regeln nach SERA.3201 bis 3215 und SERA.11015 (EU 923/2012) und ICAO Annex 2. SERA nennt für «head-on» keinen Winkel; das Modell nimmt 15° auf jede Seite. Ausweichkurven, Abstände und Geschwindigkeiten sind Beispiele. In der Übersicht sind die Flugzeuge vergrössert. ASK 21, Zeppelin NT und Ballon sind nach veröffentlichten Hauptmassen gebaut, Einzelheiten angenähert. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Sikorsky UH-60L Black Hawk: Turbinenhubschrauber mit geneigtem Heckrotor

`uh-60/` (auf Englisch) zeigt den Sikorsky UH-60L Black Hawk (S-70) von aussen bis zur Turbinenschaufel: Zelle und Fahrwerk, voll gelenkiger Vierblattrotor mit Elastomerlagern, Taumelscheibe, Hauptgetriebe mit zwei Freiläufen, um 20° geneigter Heckrotor, Stabilator, zwei T700-GE-701C mit Staubabscheider, APU, Kraftstoff, Hydraulik, Elektrik, Feuerlöschanlage und Cockpit (021 Flugzeugkunde und 082 Aerodynamik Hubschrauber; Dejan, 22.12.2026). Reiter Lessons · Parts · Run · View · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/uh-60](https://djsunji.github.io/3dshizzl/uh-60/)

- 79 Bauteile zum Antippen, Ausblenden und Durchsichtigmachen; Türen öffnen, Triebwerke aufschneiden
- APU und beide Triebwerke anlassen, schweben mit Bodeneffekt, ein Triebwerk ausfallen lassen, Autorotation bis zum Aufsetzen, Triebwerksbrand
- Pfeile für Blattgeschwindigkeit, Einstellwinkel, Drehmoment, Abwind und Luft im Heckrotor; der Stabilator folgt der Geschwindigkeit
- Kraftstoffhebel, Hydrauliksysteme, Generatoren und Flugregelung einzeln schalten; die Anzeigen im Cockpit laufen mit
- 23 Lektionen, je mit Erklärung, Knöpfen, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `uh-60/src/`: `page.html` und `js/` (`00-rechnen.js` Rechenkern, auch mit `node` prüfbar; `05-grundlagen.js`; `07-flugplatz.js`; `10-zelle.js`; `20-antrieb.js`; `25-triebwerk.js`; `30-systeme.js`; `40-texte.js`; `45-lektionen.js`; `50-lauf.js`; `55-pfeile.js`; `60-bedienung.js`; `70-start.js`).

```sh
node uh-60/src/build.js
node uh-60/src/pruefen.js
```

`build.js` fügt alles zu `uh-60/index.html` zusammen und nimmt den Rahmen und die Volumenwolken aus `gemeinsam/`. Mit `DEBUG=1` entsteht `debug.html` für automatische Prüfungen; sie gehört nicht ins Repository.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Hauptmasse, Massen, Drehzahlen und Leistungen nach veröffentlichten Daten. Der Umriss ist an einem offenen Flugsimulator-Modell und den Hauptmassen abgeglichen, nicht an Werkszeichnungen oder Fotos. Leitungen, Räder im Getriebe und das Innere der Triebwerke sind angenähert. Leistungsbedarf, Temperaturen, Zeiten beim Anlassen und die Autorotation sind vereinfacht gerechnet. Die Seriennummer ist erfunden. Es gilt das Flughandbuch des einzelnen Hubschraubers.

## Agusta A109S Grand: schneller Turbinenhubschrauber

`a109/` (auf Englisch) zeigt den Agusta A109S Grand (AgustaWestland, heute Leonardo) von aussen bis zur Turbine: Zelle, Einziehfahrwerk, Rotorkopf, Taumelscheibe, Getriebe, Freiläufe, Heckrotor, zwei PW207C, Kraftstoff, Hydraulik, Elektrik und Cockpit (021 Flugzeugkunde und 082 Aerodynamik Hubschrauber; Dejan, 22.12.2026). Reiter Lessons · Parts · Run · View · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/a109](https://djsunji.github.io/3dshizzl/a109/)

- Rund 80 Bauteile zum Antippen, Ausblenden und Durchsichtigmachen; das linke Triebwerk lässt sich aufschneiden (Radialverdichter, Umkehrbrennkammer, freie Nutzturbine, Untersetzungsgetriebe)
- Triebwerke mit FADEC anlassen, schweben, ein Triebwerk ausfallen lassen, Autorotation, Triebwerksbrand löschen
- Fahrwerk im Flug ein- und ausfahren; die Leistung ändert sich mit dem Widerstand
- Förderpumpen und Querventil: eine Pumpe versorgt beide Triebwerke
- 22 Lektionen in sechs Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `a109/src/`: `page.html` und `js/` (`00-rechnen.js` Rechenkern, auch mit `node` prüfbar; `05-grundlagen.js`; `07-flugplatz.js`; `10-zelle.js`; `12-fahrwerk.js`; `20-antrieb.js`; `25-triebwerk.js`; `30-systeme.js`; `40-texte.js`; `45-lektionen.js`; `50-lauf.js`; `55-pfeile.js`; `60-bedienung.js`; `70-start.js`). Der Aufbau folgt dem H145.

```sh
node a109/src/build.js
node a109/src/pruefen.js
```

`build.js` fügt alles zu `a109/index.html` zusammen und nimmt den Rahmen und die Volumenwolken aus `gemeinsam/`. Mit `DEBUG=1` entsteht `debug.html` für automatische Prüfungen; diese Datei gehört nicht ins Repository.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Hauptmasse, Massen und Grenzen nach den Musterzulassungen der EASA: R.005 (A109S) und IM.E.017 (PW207C). Einzelne Werte stammen von den Schwestermustern und sind bezeichnet: 384 RPM vom A109E, 140 KIAS für das Fahrwerk vom AW109SP. Die Kontur ist aus einem Seitenfoto zurückgerechnet und mit dem Dreiseitenriss verglichen. Angenähert sind das Innere von Getriebe und Triebwerk, der Einziehweg des Fahrwerks, die Aufteilung der Tanks, die Anordnung im Cockpit, Leitungen, Leistungskurve, Temperaturen und Autorotation. Es gilt das Flughandbuch des einzelnen Hubschraubers.

## F/A-18C Hornet der Schweizer Luftwaffe

`fa-18c/` (auf Englisch) zeigt die F/A-18C Hornet der Schweizer Luftwaffe von aussen bis zur Turbine: Zelle mit Strakes (LEX) und schrägen Seitenflossen, Klappflügel, Fahrwerk, zwei F404-GE-402 mit Nachbrenner, Kraftstoff, Hydraulik, Elektrik, Radar und Cockpit (081 Aerodynamik, 021 Flugzeugkunde, 010 Abfangsignale; Dejan, 22.12.2026). Reiter Lessons · Parts · Fly · View · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/fa-18c](https://djsunji.github.io/3dshizzl/fa-18c/)

- 77 Bauteile zum Antippen, Ausblenden und Durchsichtigmachen; das linke Triebwerk lässt sich aufschneiden
- Wirbelauftrieb der Strakes bis 35° Anstellwinkel, Aufplatzen der Wirbel vor den Seitenflossen, Schütteln
- Beschleunigen durch Mach 1 mit Widerstandskurve, Stossfläche und Machkegel
- Kurvenflug bis 7,5 g mit Kräften, Radius und Drehrate; V-n-Diagramm mit der Grenze des Flügels und der Rechner
- Triebwerke mit der APU anlassen, Nachbrenner und Verstelldüse, Ausfall eines Triebwerks
- Beide Hydrauliksysteme und Generatoren einzeln abschalten; Tanks leeren sich mit dem Durchfluss
- Abfangsignale: Flügelwackeln, Wegdrehen, «Land here»
- 23 Lektionen, je mit Erklärung, Knöpfen, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `fa-18c/src/`: `page.html` und `js/` (`00-rechnen.js` Rechenkern, auch mit `node` prüfbar; `05-grundlagen.js`; `07-flugplatz.js`; `10-zelle.js`; `12-fluegel.js`; `15-cockpit.js`; `17-fahrwerk.js`; `25-triebwerk.js`; `30-systeme.js`; `40-texte.js`; `45-lektionen.js`; `50-lauf.js`; `55-pfeile.js`; `60-bedienung.js`; `70-start.js`). Der Aufbau folgt dem A109S.

```sh
node fa-18c/src/build.js
node fa-18c/src/pruefen.js
```

`build.js` fügt alles zu `fa-18c/index.html` zusammen und nimmt den Rahmen und die Volumenwolken aus `gemeinsam/`. Mit `DEBUG=1` entsteht `debug.html` für automatische Prüfungen; diese Datei gehört nicht ins Repository.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Die Umrisse folgen der Dreiseitenansicht der NASA (Dryden, 1998) und Fotos. Der Flügel ist als Trapez aus den Bezugsmassen der NASA gerechnet (Fläche 37,16 m², Spannweite 11,43 m, Streckung 3,5, Zuspitzung 0,35, Vorderkante 26,7° gepfeilt, 3° nach unten geneigt), das Klappgelenk liegt so, dass das Flugzeug gefaltet 8,4 m breit ist. Das Höhenleitwerk hat 47,2° Pfeilung und gerade abgeschnittene Spitzen. Die Lenkwaffen haben die Masse der AIM-9X (3,02 m, 127 mm) und der AIM-120C (3,66 m, 178 mm). Ruderausschläge nach [NASA 19920024160](https://ntrs.nasa.gov/citations/19920024160), Triebwerk nach dem Datenblatt F404 von GE. Angaben zur Schweizer Flotte (26 C und 8 D gekauft, 30 noch vorhanden) nach öffentlichen Quellen, Stand Dezember 2026. Angenähert oder als Lehrwerte gewählt sind Auftriebs- und Widerstandskurven, Klappenplan, Aufteilung der Tanks, Grenze von 7,5 g, Anflug mit 8,1° Anstellwinkel, Anlasszeiten, das Innere der Triebwerke, Leitungen und Geräteplätze. Die Hoheitszeichen sind kräftiger gezeichnet als am echten Flugzeug, und J-5011 steht für irgendein Flugzeug der Staffel.

## Mountain Flying (Gebirgsflug)

Eine Cessna 172S fliegt über den Gotthardpass, auf echtem Gelände mit echten Luftbildern und ohne Überhöhung. Gezeigt wird, was am Berg anders ist: dünne Luft, Talwind, Abwind im Lee, die richtige Höhe am Taleingang und die Umkehrkurve im engen Tal (050, 032). Foehn, Wellen und Rotoren stehen im Modell `foehn/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/gebirgsflug](https://djsunji.github.io/3dshizzl/gebirgsflug/)

- Vier Flüge: über den Pass, ins falsche Tal (Unteralp), Start in Ambrì mit Steigen im Tal, Talwind in der Leventina
- Höhe, Temperatur, Wind, Talseite, Winkel zum Pass, Fahrt und Querlage einstellen; der Flug wird jedes Mal neu gerechnet
- Aufwind grün, Abwind rot; Gelände auf Flughöhe rot eingefärbt; Höhenprofil zum Pass; Halbkreis der Umkehrkurve
- 19 Lektionen, je mit Erklärung, Knöpfen, «Exam tip» und Frage; dazu ein Übungsquiz

### Bauen

```sh
node gebirgsflug/src/build.js
node gebirgsflug/src/pruefen.js
```

`build.js` fügt `gebirgsflug/src/` zu `gebirgsflug/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/` und die Cessna 172 aus `instrumente/src/`. `gebirgsflug/werkzeug/gelaende.py` holt Höhenmodell und Luftbilder neu und schreibt `gotthard-data.js` und `gotthard-*.webp`.

### Hinweis

Lernmodell, nicht für den Flugbetrieb und nicht für die Navigation. Luftbilder: SWISSIMAGE © swisstopo. Höhen: Terrain Tiles (AWS Open Data). Höhe am Taleingang, 45° und Talseite nach dem [BAZL](https://www.bazl.admin.ch/en/fliegen-im-gebirge-en) und [SKYbrary](https://skybrary.aero/index.php/articles/flight-mountainous-terrain), Leistung der C172S nach den Eckwerten der [AOPA](https://www.aopa.org/go-fly/aircraft-and-ownership/aircraft-fact-sheets/cessna-172), dazwischen linear angenommen. Lehrwerte ohne Quelle sind die Stärke von Talwind und Lee-Abwind, die Beschleunigung im Pass und 10 % mehr Startstrecke je 1'000 ft Dichtehöhe. Es gilt das Flughandbuch.

## Helicopter Performance: Category A mit H145

`helikopter-leistung/` (auf Englisch) zeigt, was bei einem Triebwerksausfall im Start und in der Landung passiert: Eine H145 startet auf einem Flugplatz, einem Waldlandeplatz und dem Dach eines Spitals, eine H125 zeigt die Leistungsklasse 3 (034 Flugleistung Hubschrauber; Dejan, 22.12.2026). Reiter Lessons · Fly · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/helikopter-leistung](https://djsunji.github.io/3dshizzl/helikopter-leistung/)

- Entscheidungspunkt als violetter Ring: vor dem TDP zurück auf die Fläche (rot), ab dem TDP weiter (orange), bei der Landung dasselbe mit dem LDP
- Triebwerk jederzeit ausfallen lassen, Masse, Druckhöhe, Temperatur und Gegenwind einstellen; RTODR, TODR, VTOSS, Steigsegmente und Abstand zu Hindernissen rechnen mit
- Einmotoren-Stufen 30 Sekunden, 2 Minuten und dauernd, mit Marken am Triebwerksbalken und im Cockpit
- Leistungsklasse 2 mit DPATO und Expositionszeit, Klasse 3 mit Höhen-Fahrt-Diagramm und Autorotation
- Diagramme: Höhe über Strecke, Leistungskurve, Schwebemassen, Massengrenze WAT
- 20 Lektionen in fünf Gruppen; Übung «Decide» (abbrechen oder weiterfliegen), Regeln und Rechnen mit Zufallswerten

### Bauen

Die Quellen liegen in `helikopter-leistung/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `25-gelaende.js` bis `27-baeume.js` Schauplätze; `30-heli.js`; `32-wege.js` Flugwege und Punkte; `50-diagramme.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras und Bedienung).

```sh
node helikopter-leistung/src/build.js
node helikopter-leistung/src/pruefen.js
```

`build.js` fügt alles zu `helikopter-leistung/index.html` zusammen. Rahmen und Wolken kommen aus `gemeinsam/`, die beiden Hubschrauber schneidet `gemeinsam/heli-auszug.js` aus den Quellen von `h145/` und `h125/`.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Regeln nach EU 965/2012 (CAT.POL.H) und CS-29. TDP, LDP, VTOSS, Massengrenzen, Strecken und Leistungen sind gerechnete Lehrwerte und keine Angaben aus dem Flughandbuch der H145 oder H125. Die Schauplätze sind erfunden. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Seitenwind und Landetechnik

`seitenwind/` (Seitentitel «Crosswind & Landing Technique», auf Englisch) zeigt die Landung mit der A321neo aus 081 Principles of Flight und 070 Operational Procedures: Vorhaltewinkel, Ausrichten, Abfangen, Hüpfer, Tail Strike und Ausrollen (Dejan, 22.12.2026). Reiter Lessons · Wind · Landing · Fly · Limits · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/seitenwind](https://djsunji.github.io/3dshizzl/seitenwind/)

- Wind als Pfeil auf der Piste, zerlegt in Gegenwind und Seitenwind, mit Uhrregel und V<sub>APP</sub>
- Landungen mit 0 bis 38 kt Seitenwind von links oder rechts, mit Böen, auf trockener, nasser oder glatter Piste; Kurs, Spur und Vorhaltewinkel im Bild
- Sechs Arten auszurichten: ganz, teilweise, mit hängendem Flügel, gar nicht, zu früh, nur mit dem Seitenruder
- Abfangen normal, zu spät, zu hoch oder zu langsam; nach dem Hüpfer Pitch halten, durchstarten, drücken oder ziehen
- Federbeine, Ruder, Spoiler, Reifenspuren, Rauch und Funken am Heck folgen der Rechnung
- Selber landen mit Sidestick, Pedalen und Schubhebel, in drei Stufen, mit Bewertung
- Abstand von Heck, Triebwerk und Flügel zur Piste bei jeder Pitch- und Querlage
- 24 Lektionen in sechs Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `seitenwind/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern in sechs Freiheitsgraden, auch mit `node` prüfbar; `20-szene.js` Gelände, Himmel, Piste; `25-wolken.js`; `30-objekte.js` Flugzeug, Pfeile, Spuren; `35-flughafen.js`; `42-flug.js` abspielen und selber landen; `45-knueppel.js` Sidestick; `47-schilder.js`; `50-anzeige.js`; `60-lektionen.js`; `70-start.js`).

```sh
node seitenwind/src/build.js
node seitenwind/src/pruefen.js
```

`build.js` fügt alles zu `seitenwind/index.html` zusammen und nimmt den Rahmen und die Volumenwolken aus `gemeinsam/`, die A321neo aus `a321neo/` und die Höhendaten `15-landschaft.js` aus `vogelschlag/`. Die drei Luftbilder lädt die Seite aus `vogelschlag/`. Für automatische Prüfungen gibt es `window.XW`.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Technik nach dem Airbus-Merkblatt «Crosswind Landings», Airbus Safety First und dem AAIB-Bericht zur A321 G-EUXF, Zulassung nach CS-25. Die Heckgrenze von 9,7° bei eingefedertem Fahrwerk stimmt mit dem veröffentlichten Wert überein und ist am 3D-Modell gemessen. Beiwerte, Sinkraten, Strecken, Querlagegrenzen und das Rutschen auf glatter Piste sind Lehrwerte.

## Vogelschlag und Wildtiere

`vogelschlag/` (Seitentitel «Bird Strike & Wildlife», auf Englisch) zeigt Vögel am Flughafen, ihre Abwehr und den Vogelschlag an Zelle und Triebwerk aus 070 Operational Procedures (Dejan, 22.12.2026). Reiter Lessons · Airport · Flight · Impact · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/vogelschlag](https://djsunji.github.io/3dshizzl/vogelschlag/)

- Vier Vogelarten mit Federn und Flügelschlag: Star, Silbermöwe, Mäusebussard, Kanadagans
- Flughafen mit Deponie, Teich und See: Gras, Teich und Deponie ändern und sehen, welche Vögel bleiben; Kreis von 13 km; Dämmerung
- Vogelabwehr mit Pyrotechnik, Angstrufen und Laser. Wer immer dasselbe Mittel nimmt, sieht die Gewöhnung
- Flüge der A321neo: Vogelschlag bei 80 kt, 125 kt und gleich nach V1, Gänse in 2800 ft in beiden Triebwerken, Ausweichen, Stare im kurzen Endteil; jeweils mit beiden Entscheidungen
- Einschlag in Zeitlupe an Scheibe, Radom, Flügel und Leitwerk mit Energie gegen die Prüfung nach CS-25; Vögel im aufgeschnittenen LEAP-1A durch Nebenstrom oder Kern
- 20 Lektionen in vier Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `vogelschlag/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `15-landschaft.js` Höhen, Wasser und Wald; `20-szene.js` Gelände, Himmel, Piste, Bäume; `25-wolken.js`; `35-flughafen.js`; `28-voegel.js` Vögel; `38-gelaende.js` Deponie, Teich, Fahrzeug; `40-flughafen.js` Schwärme und Abwehr; `42-flug.js`; `45-einschlag.js`; `50-anzeige.js`; `60-lektionen.js`; `70-start.js`).

```sh
node vogelschlag/src/build.js
node vogelschlag/src/pruefen.js
```

`build.js` fügt alles zu `vogelschlag/index.html` zusammen und nimmt den Rahmen und die Volumenwolken aus `gemeinsam/` sowie die A321neo und das LEAP-1A aus `a321neo/`. Die Luftbilder `nah.webp`, `mitte.webp` und `fern.webp` liegen daneben und kommen wie `15-landschaft.js` aus `vogelschlag/src/werkzeug/landschaft.py`. Für automatische Prüfungen gibt es `window.BIRD`.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Statistik nach dem FAA-Bericht 1990 bis 2025, Regeln nach CS-25, CS-E, Air OPS und ICAO Doc 9137 Teil 3, Verhalten nach Airbus und Transport Canada. Schäden, Triebwerkswerte, Flugleistungen und die Wirkung der Abwehrmittel sind Lehrwerte. Die Landschaft ist das echte Seeland zwischen Murten-, Neuenburger- und Bielersee mit den Alpen im Süden: Luftbild SWISSIMAGE © swisstopo, Höhen AWS Terrain Tiles. Flughafen, Teich und Deponie sind erfunden.

## Minimum Altitudes & Route Charts (Mindesthöhen und Streckenkarte)

`mindesthoehen/` (auf Englisch) zeigt MEA, MOCA, Route MORA, Grid MORA und MSA als farbige Flächen über den echten Alpen zwischen Zürich und Mailand, für 033 Flight Planning und 061 General Navigation (Dejan, 22.12.2026). Eine A321neo fliegt auf erfundenen Luftstrassen darüber.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/mindesthoehen](https://djsunji.github.io/3dshizzl/mindesthoehen/)

- Alle Mindesthöhen sind aus dem Gelände gerechnet: höchster Punkt im Streifen, im 1°-Feld oder im Sektor, dazu der Zuschlag, aufgerundet auf 100 ft
- VOR-Empfang mit Sichtlinie: grüner Vorhang mit Signal, roter im Schatten der Berge; Change-over Point, MCA und MRA
- Höhenmesserfehler durch tiefen Druck, Kälte und Wind über dem Kamm; tiefste nutzbare Flugfläche für jeden Tag
- Direct abseits der Luftstrasse, Druckverlust über den Alpen
- Streckenkarte zum Schieben und Zoomen: jedes Zeichen lässt sich antippen
- 23 Lektionen; Reiter Lessons · Layers · Check · Practice

### Bauen

```sh
node mindesthoehen/src/build.js
node mindesthoehen/src/pruefen.js
```

`build.js` fügt `mindesthoehen/src/` zu `mindesthoehen/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/` und die A321neo aus `a321neo/`. `mindesthoehen/werkzeug/gelaende.py` holt Höhenmodell und Satellitenbild neu und schreibt `alpen-data.js` und `alpen-bild.webp`. Für automatische Prüfungen gibt es `window.MINALT`; `window.MINALT_STOP = true` hält die Bildschleife an.

### Hinweis

Lernmodell, nicht für die Flugplanung und nicht für die Navigation. Funkfeuer, Luftstrassen, Meldepunkte und FIR-Grenze sind erfunden. Höhen vierfach überhöht. Zuschläge nach Jeppesen (1'000 ft bis 5'000 ft Gelände, darüber 2'000 ft), Begriffe nach ICAO Annex 4 und Doc 8168, Regeln nach SERA.5015 und Air OPS. Das kleine «T» für die MOCA auf der Karte ist allgemeines Wissen und nicht an einer Quelle geprüft. Satellitenbild: enthält veränderte Copernicus-Sentinel-Daten 2025/2026. Höhen: Terrain Tiles (AWS Open Data).

## Diamond DA42: zweimotoriges Schulflugzeug

`da42/` (Seitentitel «Diamond DA42», auf Englisch) ist ein interaktives 3D-Modell der Diamond DA42 NG mit zwei Dieselmotoren Austro E4 für die Fächer 021 (Systeme), 081 (Principles of Flight) und 034 (Performance). Alle Systeme lassen sich ein- und ausblenden und bedienen, und das Flugzeug rollt, startet, reist und fliegt mit einem Motor weiter.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/da42](https://djsunji.github.io/3dshizzl/da42/)

- 21 Lektionen (Lessons) zu Zelle, Dieselmotor mit Turbolader und ECU, Verstellpropeller und Segelstellung, Fahrwerk, Steuerung, Kraftstoff mit Crossfeed, Elektrik und Enteisung, dazu Flug mit einem Motor: asymmetrischer Schub, kritischer Motor, VMCA, blaue Linie, Steigleistung und Motorausfall beim Start
- 74 Bauteile (Parts) mit Erklärung: antippen, ausblenden, durchsichtig schalten, heranfahren, nur das eigene System zeigen. Beim Heranfahren sucht die Kamera eine freie Sicht auf das Teil. Zwölf Schnellansichten
- Run: Motoren einzeln anlassen, ECU-Test, Start mit und ohne Motorausfall, Reiseflug, Flug mit einem Motor. Leistungshebel, Fahrwerk mit Notausfahren, Klappen, Tankwahl, Generatoren und Enteisung sind bedienbar
- Pfeile für Schub, Widerstand, Giermoment und Seitenruder, Punkte für den Fluss in Leitungen, Diagramme mit der eigenen Geschwindigkeit
- Flugplatz und Landschaft mit Volumenwolken, hell oder dunkel nach Einstellung des Geräts, eigenes Layout fürs Handy

### Bauen

Die Quellen liegen in `da42/src/`: `page.html` (Seite, Layout und Stil) und `js/` mit dem Code in Teilen (Rechenkern, Grundlagen, Volumenwolken, Platz, Zelle, Antrieb, Systeme, Bauteiltexte, Lektionen, Motorlauf, Pfeile, Bedienung, Start).

```sh
node da42/src/build.js
node da42/src/pruefen.js
```

`build.js` fügt alles zu `da42/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/`. Mit `DEBUG=1` entsteht `debug.html` mit Zugängen für Tests; diese Datei gehört nicht ins Repository. `pruefen.js` prüft den Rechenkern ohne Browser.

### Hinweis

Lehrmodell, kein offizielles Material von Diamond Aircraft, Austro Engine oder MT-Propeller und nicht für operative Zwecke. Hauptabmessungen, Grenzen, Geschwindigkeiten, Blattwinkel und Tankinhalte folgen dem veröffentlichten Flughandbuch der DA42 NG und dem EASA-Kennblatt A.005. Die Umrisse zwischen den veröffentlichten Massen sind an einem frei verfügbaren 3D-Modell (FlightGear) ausgemessen; Netz, Texturen und Code sind eigene Arbeit. Lage und Form der inneren Bauteile, Leitungen und Geräte sind angenähert; Steigleistung, VMCA und Vereisung sind vereinfacht gerechnet. Es gilt immer das Flughandbuch des einzelnen Flugzeugs.

## Piper Seneca V: zweimotoriges Kolbenflugzeug

`piper-seneca/` (auf Englisch) zeigt die Piper PA-34-220T Seneca V von aussen bis zum Kolben und lässt sie mit zwei und mit einem Motor fliegen (021 Flugzeugkunde, 022 Instrumente, 032 Flugleistung, 081 Aerodynamik; Dejan, 22.12.2026). Reiter Lessons · Parts · Run · View · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/piper-seneca](https://djsunji.github.io/3dshizzl/piper-seneca/)

- 124 Bauteile zum Antippen, Ausblenden und Durchsichtigmachen; der linke Motor lässt sich aufschneiden und auseinanderziehen
- Beide Motoren anlassen, abbremsen, fliegen, landen. Hebel, Magnete, Kraftstoffhähne, Alternatoren und Vakuumpumpen für links und rechts getrennt
- Motorausfall: Windmilling, Segelstellung, Ruder und Querneigung ohne Schieben, Steigrate, VMCA mit ihren Einflüssen, Verlust der Kontrolle und Ausleiten
- Turbolader mit Wastegate und Ladeluftkühler, Verstellpropeller mit Segelstellung, Crossfeed, hydraulisches Fahrwerk mit Notausfahren, Enteisung
- 21 Lektionen in vier Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `piper-seneca/src/`: `page.html` und `js/` (`00-rechnen.js` Rechenkern, auch mit `node` prüfbar; `05-grundlagen.js`; `07-flugplatz.js`; `10-zelle.js`; `20-motor.js`; `30-systeme.js`; `40-texte.js`; `45-lektionen.js`; `50-lauf.js`; `60-bedienung.js`; `70-start.js` und weitere).

```sh
node piper-seneca/src/build.js
node piper-seneca/src/pruefen.js
```

`build.js` fügt alles zu `piper-seneca/index.html` zusammen und nimmt den Rahmen und die Volumenwolken aus `gemeinsam/`. Mit `DEBUG=1` entsteht `debug.html` für automatische Prüfungen.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Motoren, Propeller, Grenzgeschwindigkeiten, Massen und Tankinhalt nach dem [EASA-Kennblatt IM.A.090](https://www.easa.europa.eu/nl/downloads/7346/en), Verfahren, Bögen und Leistung mit einem Motor nach dem [Flughandbuch der Seneca V](https://www.flyace.at/media/Handbuch_senecaV_FMW.pdf), Hauptmasse und Steigraten nach dem [Datenblatt PA-34-220T](https://www.airportal.go.kr/file/htmlOpen/upload/aircraft/PA-34-220T%20Seneca.pdf). Angenommen sind das Flügelprofil (Reihe 65), die Konturen zwischen den Hauptmassen, Fenster, Lufteinlässe und Sitzplätze, das Innere der Motoren, Rohre, Leitungen und die Drehpunkte des Fahrwerks. Kräfte, VMCA, Temperaturen und Lasten sind vereinfacht; Kraftstoff wird zwanzigmal schneller verbraucht. Es gilt das Flughandbuch des einzelnen Flugzeugs.

## Concorde: mit Mach 2 über den Atlantik

`concorde/` (auf Englisch) zeigt die Concorde von aussen bis in den Einlauf: Deltaflügel, Knicknase mit Visier, vier Olympus 593 mit Rampen, Nachbrenner und Schubumkehr, 13 Tanks, Hydraulik, Elektrik, Cockpit für drei und Kabine mit 100 Plätzen (081 Aerodynamik, 021 Flugzeugkunde, dazu 022, 032 und 040; Dejan, 22.12.2026). Die Bemalung ist erfunden, folgt aber dem Original: Rumpf, Flügel und Gondeln ganz weiss (wegen der Hitze bei Mach 2), Farbe nur an der Flosse und als feine Linie; Einlaufkanten schwarz, Düsen und Triebwerksklappen dunkles Metall, Hauptfahrwerk mit Teleskop-Seitenstrebe (abgeglichen mit Fotos auf Wikimedia Commons, 22.12.2026). Reiter Lessons · Parts · Fly · View · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/concorde](https://djsunji.github.io/3dshizzl/concorde/)

- 86 Bauteile zum Antippen, Ausblenden und Durchsichtigmachen; Triebwerk 1 mit Einlauf lässt sich aufschneiden
- Von Mach 0,95 bis Mach 2 beschleunigen: Machkegel, Wellenwiderstand, Hauttemperatur, Druckpunkt und Trimmung mit Kraftstoff
- Cockpitfenster wie beim Original: Frontscheibe aus zwei Scheiben, Visier aus sechs, je Seite zwei Fenster (nach Dreiseitenriss und heritageconcorde.com)
- Knicknase in allen Stellungen, auch mit Blick aus dem Cockpit; Wirbelauftrieb und Widerstand im Langsamflug
- Einlauf: schräge Stösse an den Rampen, Klappe im Boden, Triebwerksausfall bei Mach 2, Schubanteile von Einlauf, Triebwerk und Düse
- Anlassen mit Luftwagen, Start mit Nachbrenner, Landung mit und ohne Schubumkehr, Ausfall von Hydraulik und Generatoren
- Echte Schatten der Sonne; Innenteile unter der geschlossenen Haut werden nicht gezeichnet, und bei Ruckeln sinkt die Auflösung von selbst
- 25 Lektionen, je mit Erklärung, Knöpfen, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `concorde/src/`: `page.html` und `js/` (`00-rechnen.js` Rechenkern, auch mit `node` prüfbar; `05-grundlagen.js`; `07-flugplatz.js`; `10-zelle.js`; `12-steuerung.js`; `15-cockpit.js`; `17-fahrwerk.js`; `20-einlauf.js`; `25-triebwerk.js`; `30-systeme.js`; `40-texte.js`; `45-lektionen.js`; `50-lauf.js`; `55-pfeile.js`; `60-bedienung.js`; `70-start.js`).

```sh
node concorde/src/build.js
node concorde/src/pruefen.js
```

`build.js` fügt alles zu `concorde/index.html` zusammen und nimmt den Rahmen und die Volumenwolken aus `gemeinsam/`. Mit `DEBUG=1` entsteht `debug.html` für automatische Prüfungen; diese Datei gehört nicht ins Repository.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Schub, Stufenzahl und Schubanteile bei Mach 2 nach [Wikipedia, Olympus 593](https://en.wikipedia.org/wiki/Rolls-Royce/Snecma_Olympus_593), das Umpumpen von rund 20 t Kraftstoff und die Verschiebung des Schwerpunkts um etwa 2 m nach [Heritage Concorde](https://www.heritageconcorde.com/fuel-transfer); die Kontur folgt dem [Riss auf Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Concorde_v1.0.png). Hauptmasse, Massen, Tankinhalte, Nasen- und Klappenwinkel und Startfahrten sind allgemein veröffentlichte Werte und nicht mit dem Flughandbuch abgeglichen. Angenähert sind Auftrieb, Widerstand und Trimmung, Schub und Verbrauch zwischen den veröffentlichten Punkten, Hauttemperaturen, Winkel der Rampen, das Innere des Triebwerks, Umrisse der Tanks, Leitungen, Orte der Geräte und die Anordnung im Cockpit. Beschleunigung, Umpumpen und Verbrauch laufen gerafft ab.

## Lockheed SR-71 Blackbird: Mach 3,2 in 80 000 ft

`sr-71/` (auf Englisch) zeigt die Lockheed SR-71A von aussen bis in den Einlauf: Titanzelle mit Chines, Deltaflügel, verschiebbare Kegel, zwei J58, Kraftstofftanks, Hydraulik, Sternnavigation, zwei Cockpits und Bremsschirm (081 Aerodynamik und 021 Flugzeugkunde, dazu 022, 040 und 061; Dejan, 22.12.2026). Reiter Lessons · Parts · Fly · View · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/sr-71](https://djsunji.github.io/3dshizzl/sr-71/)

- 72 Bauteile zum Antippen, Ausblenden und Durchsichtigmachen; das linke Triebwerk mit Einlauf lässt sich aufschneiden
- Von Mach 0,9 durch den Sinkflug bei Mach 1 bis Mach 3,2 beschleunigen: Machkegel, Hauttemperatur, Druckpunkt und Trimmung mit Kraftstoff
- Einlauf: Kegelstoss, Kegelweg 66 cm, Bypassklappen, Unstart mit und ohne Dämpfung, Schubanteile von Einlauf, Triebwerk und Schubdüse
- J58 mit Startwagen und TEB anlassen, Nachbrenner, Umgehungsrohre ab Mach 2, Triebwerksausfall
- Kurvenradius bei Mach 3,2, lecke Tanks am Boden, Landung mit und ohne Bremsschirm
- 23 Lektionen, je mit Erklärung, Knöpfen, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `sr-71/src/`: `page.html` und `js/` (`00-rechnen.js` Rechenkern, auch mit `node` prüfbar; `05-grundlagen.js`; `07-flugplatz.js`; `10-zelle.js`; `12-steuerung.js`; `15-cockpit.js`; `17-fahrwerk.js`; `20-einlauf.js`; `25-triebwerk.js`; `30-systeme.js`; `40-texte.js`; `45-lektionen.js`; `50-lauf.js`; `55-pfeile.js`; `60-bedienung.js`; `70-start.js`).

```sh
node sr-71/src/build.js
node sr-71/src/pruefen.js
```

`build.js` fügt alles zu `sr-71/index.html` zusammen und nimmt den Rahmen und die Volumenwolken aus `gemeinsam/`. Mit `DEBUG=1` entsteht `debug.html` für automatische Prüfungen; diese Datei gehört nicht ins Repository.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Hauptmasse, Massen, Schub, Kegelweg, Rekorde und die Schubanteile bei Mach 2,2 und 3,2 sind veröffentlicht ([NASA FS-030](https://www.nasa.gov/centers/dryden/pdf/495839main_FS-030_SR-71.pdf), [NASA NTRS 19980217098](https://ntrs.nasa.gov/api/citations/19980217098/downloads/19980217098.pdf), [Aircraft Engine Historical Society](https://enginehistory.org/Convention/2013/SR-71Propul/SR-71Propul.shtml), [National Museum of the US Air Force](https://www.nationalmuseum.af.mil/Visit/Museum-Exhibits/Fact-Sheets/Display/Article/198054/)); die Kontur folgt dem [Dreiseitenriss auf Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Lockheed_SR-71A_3view.svg). Angenähert sind Auftrieb, Widerstand und Trimmung, Schub und Verbrauch zwischen den veröffentlichten Punkten, Hauttemperaturen, Stossfolge im Einlauf, das Innere des J58, Aufteilung der Tanks, Leitungen, Orte der Geräte und die Anordnung in den Cockpits. Beschleunigung, Erwärmung und Verbrauch laufen gerafft ab.

## F-22A Raptor

`f-22/` (auf Englisch) zeigt die F-22A Raptor der US Air Force von aussen bis zur Turbine: Zelle mit Kanten gegen das Radar, schräge Einläufe, Waffenschächte, zwei F119-PW-100 mit Nachbrenner und schwenkbarer Flachdüse, Kraftstoff, Hydraulik, Elektrik, Radar und Cockpit (081 Aerodynamik, 021 Flugzeugkunde, 040 Höhe und Sauerstoff, 062 Radar; Dejan, 22.12.2026). Reiter Lessons · Parts · Fly · View · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/f-22](https://djsunji.github.io/3dshizzl/f-22/)

- 72 Bauteile zum Antippen, Ausblenden und Durchsichtigmachen; das linke Triebwerk lässt sich aufschneiden
- Radarwellen an den Kanten, Reichweite eines Radars mit der vierten Wurzel der Echofläche, Türen der Waffenschächte und Aussentanks mit ihrem Widerstand
- Durch Mach 1 und ohne Nachbrenner im Überschall (Supercruise); schräger und senkrechter Stoss am Einlauf mit Druckverlust
- Kurvenflug bis 9 g, V-n-Diagramm, instabile Auslegung mit Neutralpunkt und Schwerpunkt
- Anstellwinkel bis 60° mit Schubvektor und zum Vergleich ohne; Rollen und Bremsen nur mit den Rudern
- Triebwerke mit der APU anlassen, Nachbrenner und Düse, Ausfall eines Triebwerks
- Hydrauliksysteme und Generatoren einzeln abschalten, Tanks leeren, in der Luft tanken, Radarstrahl schwenken
- Druckkabine und nutzbare Zeit ohne Sauerstoff
- 25 Lektionen, je mit Erklärung, Knöpfen, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `f-22/src/`: `page.html` und `js/` (`00-rechnen.js` Rechenkern, auch mit `node` prüfbar; `05-grundlagen.js`; `07-flugplatz.js`; `10-zelle.js`; `12-fluegel.js`; `15-cockpit.js`; `17-fahrwerk.js`; `25-triebwerk.js`; `30-systeme.js`; `40-texte.js`; `45-lektionen.js`; `50-lauf.js`; `55-pfeile.js`; `60-bedienung.js`; `70-start.js`). Der Aufbau folgt der F/A-18C.

```sh
node f-22/src/build.js
node f-22/src/pruefen.js
```

`build.js` fügt alles zu `f-22/index.html` zusammen und nimmt den Rahmen und die Volumenwolken aus `gemeinsam/`. Mit `DEBUG=1` entsteht `debug.html` für automatische Prüfungen; diese Datei gehört nicht ins Repository.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Nur öffentliche Quellen: Masse, Massen und Leistungen nach dem Datenblatt der US Air Force, Pfeilung, Neutralpunkt und Schwerpunkt nach den [Unterlagen von W. H. Mason (Virginia Tech)](https://archive.aoe.vt.edu/mason/Mason_f/F22Spr11.pdf), Werkstoffe nach [FlightGlobal](https://www.flightglobal.com/building-the-f-22/11042.article), Hydraulik und Elektrik nach globalsecurity.org, Sauerstoffprobleme 2011 nach der [Anhörung im US-Kongress](https://www.govinfo.gov/content/pkg/CHRG-112hhrg76215/html/CHRG-112hhrg76215.htm).

Angenähert oder als Lehrwerte gewählt sind Auftriebs- und Widerstandskurven, Klappenplan, die Grenze von 28° ohne Schubvektor, Aufteilung der Tanks, Kabinendruck, Ablenkung am Einlauf (10°), alle Echoflächen, Radstand und Spur, Neigung der Seitenflossen (28°), das Innere der Triebwerke, Leitungen, Geräteplätze und die Anzeigen im Cockpit. Die Kennung AF 09 000 ist ein Platzhalter.

## Piper Arrow: Einziehfahrwerk und Verstellpropeller

`piper-arrow/` (auf Englisch) zeigt die Piper Arrow PA-28R-201 von aussen bis zum Kolben (021 Flugzeugkunde, 022 Instrumente, 081 Aerodynamik; Dejan, 22.12.2026). Neu gegenüber der Cessna 172 sind das hydraulische Einziehfahrwerk und der Propeller mit konstanter Drehzahl. Reiter Lessons · Parts · Run · View · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/piper-arrow](https://djsunji.github.io/3dshizzl/piper-arrow/)

- 29 Lektionen: Überblick, Verstellpropeller (Blattwinkel, Nabe, Regler, Ladedruck und Drehzahl, Propellercheck), Fahrwerk (Aufbau, Hydraulik, Wählhebel und Lampen, Notausfahren), Motor, Systeme, Start und Landung. Je mit Knöpfen, «Exam tip» und Frage
- Regler zum Hineinschauen: Fliehgewichte, Feder und Steuerschieber bewegen sich, das Öl fliesst zur Nabe oder zurück, die Blätter drehen sich mit
- Fahrwerk mit elektrischer Hydraulikpumpe, Druckschalter, Verriegelungen, drei grünen Lampen, Warnlampe und Horn, Sperre am Boden, Notablass und automatischem Ausfahren
- Motor IO-360 mit Einspritzung: anlassen, Magnet- und Propellercheck, aufschneiden, auseinanderziehen, in Zeitlupe oder von Hand drehen
- Start und Landung auf der Piste, dazu Störungen: Öldruck, Hydraulik und Motorpumpe
- 129 Bauteile zum Antippen, Ausblenden und Durchsichtigmachen. «Zoom to it» macht die Haut durchsichtig, wenn das Teil darunter liegt

### Bauen

Die Quellen liegen in `piper-arrow/src/`: `page.html` und `js/` (`00-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-zelle.js`; `12-fahrwerk.js`; `15-propeller.js`; `20-motor.js` und `25-motor-innen.js` nach der Cessna 172; `27-regler.js`; `30-systeme.js`; `35-hydraulik.js`; `40-texte.js`; `45-lektionen.js`; `50-lauf.js`; `60-bedienung.js`; `70-start.js`).

```sh
node piper-arrow/src/build.js
node piper-arrow/src/pruefen.js
```

`build.js` fügt alles zu `piper-arrow/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/`. Mit `DEBUG=1` entsteht `debug.html` für automatische Prüfungen (nicht einchecken).

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Hauptmasse, Grenzen und Systemwerte folgen dem Musterkennblatt 2A13 der FAA, dem Wartungshandbuch 761-639 und dem Flughandbuch. Angenähert sind die Konturen zwischen den bekannten Massen, das Innere von Nabe und Regler, Leitungen, Einbauorte kleiner Teile und die Fahrten, bei denen das automatische Ausfahren anspricht. Leistung und Flug sind vereinfacht. Es gilt das Flughandbuch des einzelnen Flugzeugs.

## Satelliten- und Radarbilder

`satellitenbild/` (Seitentitel «Satellite & Radar Images», auf Englisch) zeigt Wolken von oben und dieselbe Lage im sichtbaren, im Infrarot- und im Radarbild aus 050 Meteorology (Dejan, 22.12.2026). Reiter Lessons · Images · Orbits · Radar · Quiz.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/satellitenbild](https://djsunji.github.io/3dshizzl/satellitenbild/)

- Europa mit Volumenwolken und drei Wetterlagen über 12 Stunden: Herbstfront, Sommergewitter, Winterhoch mit Nebel und Schnee
- Aus denselben Wolken gerechnete Bilder: sichtbar, infrarot, infrarot farbig, Wasserdampf, Nebelbild in der Nacht, Radar. Zwei Kanäle mit Schieber vergleichen, alle Sensoren übereinander, Schnitt durch die Wolken
- Marke auf eine Wolke setzen und ihre Werte in jedem Kanal lesen
- Umlaufbahnen massstäblich: Meteosat (MTG-I) über dem Äquator und Metop über den Polen, Streifen, Pixelgrösse und Parallaxe nach Breite
- Wetterradar auf dem Albis über echtem Gelände: Strahl je Elevation, Schatten hinter den Alpen, Bodenechos, helles Band, Überreichweiten bei Inversion
- 23 Lektionen in sechs Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage; Quiz mit Wolken zum Erkennen und Rechenaufgaben

### Bauen

Die Quellen liegen in `satellitenbild/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern und `06-fragen.js` Quiz, beide auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` Bild; `25-felder.js` Wolkenfelder und Bilder je Kanal; `30-wetter.js` Gelände, Volumenwolken, Fronten; `40-orbit.js` Globus und Satelliten; `50-radar.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Anzeigen, Bedienung).

```sh
node satellitenbild/src/build.js
node satellitenbild/src/pruefen.js
```

`build.js` fügt alles zu `satellitenbild/index.html` zusammen, mit dem Rahmen aus `gemeinsam/`. Die Karten `europa*.webp` und `albis*.webp` liegen daneben und kommen aus `satellitenbild/werkzeug/karten.py`; der Globus lädt die Erdbilder aus `navigationsglobus/` und `gnss/`. Für automatische Prüfungen gibt es `window.SAT`.

### Hinweis

Lernmodell, nicht für die Flugplanung. Das Wetter ist erfunden. Bahnen und Bildtakt nach EUMETSAT und ESA, Nebelbild nach dem RGB-Rezept «Night Microphysics», Radar nach MeteoSchweiz, Lernziele nach EASA 050.10. Dicke, Temperatur und Echostärke der Wolken und die Geschwindigkeit der Front sind Lehrwerte; das Radar zeigt acht statt 20 Elevationen, die Farbstufen sind vereinfacht. Karten: NASA Blue Marble, Höhen AWS Terrain Tiles, Luftbild SWISSIMAGE © swisstopo.

## Globale Zirkulation und Klimazonen

`zirkulation/` (Seitentitel «Global Circulation & Climate», auf Englisch) zeigt Luftzellen, Druckgürtel, Winde und Klimazonen auf dem Globus aus 050 Meteorology (allgemeine Zirkulation und Klimatologie; Dejan, 22.12.2026). Reiter Lessons · Cells · Pressure · Climate · Flight · Quiz.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/zirkulation](https://djsunji.github.io/3dshizzl/zirkulation/)

- Hadley-, Ferrel- und Polarzelle als bewegte Schleifen, die Erde mit und ohne Drehung, Schnitt durch die Atmosphäre mit Tropopause und Strahlströmen; dazu dieselben Zellen aus gemessenen Winden
- Gürtel und Winde wandern mit der Sonne durch das Jahr; Volumenwolken an ITCZ und Polarfront
- Gemessenes Monatsmittel 1990–2019: Isobaren, Wind, Regen, Temperatur, Hochs und Tiefs mit Werten; eine Marke liest jeden Ort ab
- Klimazonen auf der Karte, neun Stationen mit Klimadiagramm, Bedeutung für Piloten
- Flug der A350-900 auf FL390 von Zürich nach Johannesburg, von Los Angeles nach Sydney und zwischen Tokio und Los Angeles mit dem mittleren Wind des Monats
- 22 Lektionen in fünf Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage, dazu ein Quiz mit Klimadiagrammen

### Bauen

Die Quellen liegen in `zirkulation/src/`: `page.html`, `base.css` und `js/` (`02-klimadaten.js` Klimadaten, erzeugt; `05-rechnen.js` Rechenkern und `06-fragen.js` Quiz, beide auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js`; `25-globus.js` Erde, Farbflächen, Wolken; `30-winde.js` Winde, Isobaren, ITCZ, Strahlströme; `35-zellen.js`; `40-tafel.js` Stationen und Diagramme; `50-flug.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Anzeigen, Bedienung).

```sh
node zirkulation/src/build.js
node zirkulation/src/pruefen.js
```

`build.js` fügt alles zu `zirkulation/index.html` zusammen, mit dem Rahmen aus `gemeinsam/` und der A350-900 aus `a350-900/`. Die Satellitenbilder kommen beim Öffnen aus `navigationsglobus/` und `gnss/`. `zirkulation/src/werkzeug/klima.py` lädt und verdichtet die Klimadaten neu. Für automatische Prüfungen gibt es `window.GCM`.

### Hinweis

Lernmodell, nicht für die Flugplanung. Klimadaten: ERA5-Monatsmittel 1990–2019 (enthält veränderte Informationen des Copernicus Climate Change Service), Klimazonen nach Köppen-Geiger (Rubel u. a.), Stationswerte 1991–2020 gerechnet aus GHCN-Daily (NOAA). Die Lehrbuch-Ansicht mit gleichmässigen Gürteln ist vereinfacht, die Lage der ITCZ schematisch. Höhen sind stark überhöht. Flugzeiten gelten für den Reiseflug auf dem Grosskreis mit dem mittleren Wind. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Forced Landing (Notlandung)

Der Motor einer Cessna 172S bleibt über der Orbe-Ebene bei Yverdon stehen, auf echtem Gelände mit echten Luftbildern. Gezeigt wird der Weg bis zum Stillstand: bestes Gleiten, Feldwahl, Einteilung mit High Key und Low Key, Aufsetzen (081, 070; Dejan, 22.12.2026). Was nach der Landung passiert, steht im Modell `suche-rettung/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/notlandung](https://djsunji.github.io/3dshizzl/notlandung/)

- Vier Flüge: Notlandung im Feld, Ausfall nach dem Start in Yverdon (geradeaus oder Umkehrkurve), Gleitflug mit drei Geschwindigkeiten, Wasserung im Neuenburgersee
- Selber fliegen: Querlage, Fahrt, Klappen und Seitengleitflug mit Knöpfen oder Tastatur; danach die Auswertung mit Aufsetzpunkt, Sinkrate und Rollstrecke
- Feld, Höhe, Wind, Masse, Querlage, Zielpunkt und Fehler im Anflug einstellen; die Volte wird jedes Mal neu gerechnet
- Gleitreichweite mit Wind und Gelände als Farbe auf dem Boden; Höhenprofil; Ansicht aus dem Cockpit mit laufenden Instrumenten
- Sechs Felder: Wiese, Acker, Mais, kurzer Streifen mit Stromleitung, Stoppelfeld, Weide am Hang
- 25 Lektionen, je mit Erklärung, Knöpfen, «Exam tip» und Frage; dazu ein Übungsquiz

### Bauen

```sh
node notlandung/src/build.js
node notlandung/src/pruefen.js
```

`build.js` fügt `notlandung/src/` zu `notlandung/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/` und die Cessna 172 aus `instrumente/src/`. `notlandung/werkzeug/gelaende.py` holt Höhenmodell und Luftbilder neu und schreibt `orbe-data.js`, `orbe-maske.png` und `orbe-*.webp`. Für automatische Prüfungen gibt es `window.NOTL`; `window.NOTL_STOP = true` hält die Bildschleife an.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Luftbilder: SWISSIMAGE © swisstopo. Höhen: Terrain Tiles (AWS Open Data). Geschwindigkeiten, Notverfahren und Landestrecken nach dem Flughandbuch der Cessna 172S, Einteilung nach der neuseeländischen CAA, Umkehrkurve nach der AOPA. Lehrwerte ohne Quelle sind der Widerstand von Klappen und Seitengleitflug, die Bremswirkung auf Gras, Acker und Mais, der Wind in Bodennähe und das Rollen auf Gras (+45 %). Die Felder gibt es wirklich, ihre Oberflächen, das Vieh und die Stromleitung hat das Modell gesetzt. Es gilt das Flughandbuch, und geübt wird mit Fluglehrer.

## Unfalluntersuchung und Flugschreiber (010, 022)

`unfall/` (Seitentitel «Accident Investigation & Flight Recorders», auf Englisch) zeigt Flugschreiber, Stimmenrekorder und den Ablauf einer Untersuchung nach Annex 13 (Dejan, 22.12.2026). Reiter Lessons · Recorders · Search · Replay · Annex 13.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/unfall](https://djsunji.github.io/3dshizzl/unfall/)

- FDR und CVR im Heck der aufgeschnittenen A321neo, mit den Datenwegen von den Sensoren und den vier Tonkanälen aus dem Cockpit; wann sie aufzeichnen und wann nicht
- Recorder zum Aufklappen, fünf Crashtests nach ED-112A und der Endlosspeicher mit 30 Minuten, 2 oder 25 Stunden
- Suche in 3900 m Tiefe: Sender mit 37,5 und 8,8 kHz, Tiefe des Horchgeräts, Batterie und Ankunftstag
- Karte Westeuropas mit den fünf Staaten nach Annex 13, Meldewegen, Fristen und zwölf Fällen zum Einstufen
- Erfundener Unfallflug Ready 731: Landung mit Datenschrieb und Abschrift, Uhrenabgleich von FDR und CVR, vier Faktoren zum Wegnehmen, Unfallort am Tag danach
- 24 Lektionen in fünf Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `unfall/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Unfallflug, Schall, Staaten und Fälle, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bild, Licht und Volumen; `25-welt.js` Piste und Umland; `30-flugzeug.js` A321neo, Menschen, Spritzwasser; `35-rekorder.js`; `40-meer.js`; `45-karte.js`; `50-ablauf.js`; `55-tafeln.js` Datenschrieb und Übungen; `60-lektionen.js`; `70-start.js`).

```sh
node unfall/src/build.js
node unfall/src/pruefen.js
```

`build.js` fügt alles zu `unfall/index.html` zusammen und nimmt den Rahmen und das Rauschen der Volumenwolken aus `gemeinsam/`, die A321neo mit Kabine aus `a321neo/` sowie Kartenbild und Höhen aus `flugplan/src/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.ACCI`.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Regeln nach ICAO Annex 13, Verordnung (EU) Nr. 996/2010 und Air OPS (EU) 965/2012, Prüfungen nach EUROCAE ED-112A. Der Flug Ready 731 und sein Unfall sind erfunden. Bremswege, Schallreichweiten und Suchbahn sind einfach gerechnete Lehrwerte; Schiff, Horchgerät, Heckteil und Recorder im Meer sind vergrössert. Der Recorder zeigt das Prinzip, kein bestimmtes Produkt.

## Steuerung, Trimmung und Flattern

`steuerung/` (Seitentitel «Flight Controls & Flutter», auf Englisch) zeigt Ruder, Handkraft, Hilfsruder, Trimmung und was der weiche Flügel daraus macht: negatives Wendemoment, Querruderumkehr, Divergenz und Flattern (081 Aerodynamik, 021 Zelle und Systeme; Dejan, 22.12.2026). Reiter Lessons · Controls · Forces · Flutter.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/steuerung](https://djsunji.github.io/3dshizzl/steuerung/)

- Cessna 172 mit dem Steuerhorn fliegen: Rollen, Nicken, Gieren, negatives Wendemoment mit Kugel; gleiche, differenzierte und Frise-Querruder
- Windkanal mit Höhenruder im Schnitt und zehn Bauarten: glatt, Hornausgleich, zurückgesetztes Scharnier, Innenausgleich, Trimm-, Ausgleichs-, Gegenausgleichs-, Servo- und Federruder, hydraulisch mit künstlichem Gefühl. Druckpfeile, Rauchlinien und Handkraft werden gerechnet
- Trimmen: Trimmklappe der Cessna 172 und verstellbare Höhenflosse der Boeing 747-8
- Querruderumkehr an der Boeing 747-8: äussere Querruder verdrehen den Flügel, darum Sperre, innere Querruder und Spoiler
- Flattern aus zwei gekoppelten Schwingungen: Steifigkeit, Massenlage, Massenausgleich, Spiel und Eis ändern, dazu die Dämpfung über der Fahrt
- 24 Lektionen in sechs Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `steuerung/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `25-welt.js` Himmel, Wolken und Halle; `28-verformen.js` Biegung und Drehung im Shader, Farben, Pfeile; `30-cessna.js`; `35-jumbo.js`; `40-kanal.js` Windkanal; `60-lektionen.js`; `65-tafeln.js` Diagramme; `70-start.js` Kameras, Schilder und Bedienung).

```sh
node steuerung/src/build.js
node steuerung/src/pruefen.js
```

`build.js` fügt alles zu `steuerung/index.html` zusammen und nimmt den Rahmen und die Volumenwolken aus `gemeinsam/`, die Cessna 172 über `propeller/src/c172-auszug.js` und die Boeing 747-8 über `gemeinsam/flugzeug-auszug.js`. Für automatische Prüfungen gibt es `window.STEU`.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Handkräfte, Rollraten, Umkehr-, Divergenz- und Flattergeschwindigkeiten sind Lehrwerte und keine Angaben der Hersteller. Bewegungen sind übertrieben und beim Flattern verlangsamt. Die echte Boeing 747 flattert im zugelassenen Bereich nicht, hier hat ihr Flügel für die Lektion nur die halbe Drehsteifigkeit. Das Frise-Querruder ist an der Cessna 172 nur als Vergleich gezeigt.

## Kosmische Strahlung (Cosmic Radiation)

`strahlung/` (Seitentitel «Cosmic Radiation», auf Englisch) zeigt die Strahlendosis im Flug je nach Höhe, magnetischer Breite und Sonnenaktivität für die Fächer 040 Human Performance und 070 Operational Procedures (Dejan, 22.12.2026). Reiter Lessons · Shield · Air · Flight · Storm.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/strahlung](https://djsunji.github.io/3dshizzl/strahlung/)

- Reiter Shield: Erde mit Magnetfeld und gerechneten Bahnen geladener Teilchen. Schwache werden abgelenkt, starke kommen überall an. Die Farben auf dem Globus zeigen die Dosisleistung für Flugfläche und Sonnenaktivität, dazu acht Orte zum Antippen
- Reiter Air: Atmosphäre massstäblich vom Boden bis 85 000 ft über dem Seeland. Teilchenschauer, Messrahmen zum Verschieben, Maximum bei rund 60 000 ft, A321neo und Cessna 172 auf ihren Höhen
- Reiter Flight: Boeing 777-9 von Zürich nach New York, Los Angeles, Singapur, Johannesburg und São Paulo. Eine Wand über der Strecke zeigt die Dosisleistung, ihre Fläche ist die Dosis des Fluges; Jahresdosis gegen 1, 6 und 20 mSv, Schwangerschaft
- Reiter Storm: Flare, Protonen und Plasmawolke. Bleiben, sinken oder nach Süden drehen und die Dosis vergleichen; Stufen MOD und SEV der Weltraumwetter-Meldung; Forbush-Abfall in den Tagen danach
- 20 Lektionen in vier Gruppen, je mit Watch, Try it, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `strahlung/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne und Erde; `30-schild.js` Magnetfeld und Teilchen; `40-luft.js` Atmosphäre und Schauer; `50-flug.js` Strecke, Dosiswand, Sonnensturm; `60-lektionen.js`; `70-start.js` Kameras, Grafiken, Bedienung).

```sh
node strahlung/src/build.js
node strahlung/src/pruefen.js
```

`build.js` fügt alles zu `strahlung/index.html` zusammen und nimmt Rahmen, Volumenwolken und den Flugzeug-Auszug aus `gemeinsam/`, dazu die Boeing 777-9, die A321neo, die Cessna 172 und die Höhen aus `vogelschlag/`. Beim Öffnen lädt die Seite Bilder aus `navigationsglobus/`, `gnss/` und `vogelschlag/`. Für automatische Prüfungen gibt es `window.RAD3D`.

### Hinweis

Lernmodell, nicht für den Flugbetrieb, keine Strahlenschutzberechnung und keine medizinische Beratung. Dosisleistungen zwischen FL 310 und FL 390 folgen den ICRU-Referenzwerten (nach Mertens et al. 2013), darunter und darüber sind sie Lehrwerte. Grenzen nach Richtlinie 2013/59/Euratom, Stufen MOD und SEV nach den Weltraumwetter-Meldungen der ICAO. Das Magnetfeld ist ein verschobener Dipol mit regionaler Korrektur. Der Sonnensturm ist an das Ereignis vom 11. November 2025 angelehnt, Verlauf und Zeiten der Reaktion sind Lehrwerte. Luftbild SWISSIMAGE © swisstopo, Höhen AWS Terrain Tiles.

## VFR Navigation (Sichtnavigation)

Eine Cessna 172 fliegt nach Karte, Uhr und Kompass von Lausanne-La Blécherette nach Langenthal, 60 NM über die echte Schweiz. Die Luftfahrtkarte ICAO 1:500 000 liegt massstäblich auf dem Gelände und lässt sich gegen das Luftbild schieben (061; Dejan, 22.12.2026). Winddreieck und Kartenprojektionen haben eigene Modelle (`winddreieck/`, `karten/`).

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/sichtnavigation](https://djsunji.github.io/3dshizzl/sichtnavigation/)

- 23 Lektionen in vier Gruppen: auf der Karte planen, die Strecke fliegen, neben der Linie (1:60, Schliesswinkel, drei Korrekturen), wenn es schwieriger wird (Dunst, Kreiseldrift, Zielversatz, Ausweichen, Ort unsicher)
- «Fly»: fünf Flüge mit Wind, Korrektur, Höhe, Sicht, Karte auf dem Boden, Fächerlinien, 5-NM-Streifen und TMA Bern
- «Navigate»: selber navigieren mit unbekanntem Wind; Marken auf der Karte setzen, daraus Kursfehler, Schliesswinkel, Geschwindigkeit und Drehung; am Schluss der wahre Weg
- «Practice»: «Where are you?» (Blick aus dem Cockpit, Ort auf der Karte antippen) und Fragen mit wechselnden Zahlen
- Ansicht aus dem Cockpit mit Umschauen, Kniebrett mit Karte in Flugrichtung

### Bauen

```sh
node sichtnavigation/src/build.js
node sichtnavigation/src/pruefen.js
```

`build.js` fügt `sichtnavigation/src/` zu `sichtnavigation/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/` und die Cessna 172 aus `instrumente/src/`. `sichtnavigation/werkzeug/gelaende.py` holt Höhenmodell, Luftbilder und Karte neu und schreibt `route-data.js`, `route-see.png` und `route-*.webp`. Für automatische Prüfungen gibt es `window.VFRNAV`; `window.VFRNAV_STOP = true` hält die Bildschleife an.

### Hinweis

Lernmodell, nicht für die Navigation: Karte und Lufträume sind ein Stand für den Unterricht. Lehrwerte ohne Quelle: Winde, Drift des Kreisels, Sicht und Wolken. Die TMA Bern ist nach der Karte vereinfacht nachgezeichnet. Karte (Luftfahrtkarte ICAO 1:500 000) und Luftbilder (SWISSIMAGE) © swisstopo; Höhen: Terrain Tiles auf AWS (SRTM, EU-DEM u. a.).

## Polar- und Gitternavigation (Polar & Grid Navigation)

`polar-grid/` (Seitentitel «Polar & Grid Navigation», auf Englisch) zeigt, warum der Kompass am Pol versagt und wie man mit einem Gitter statt mit rechtweisend Nord navigiert, für das Fach 061 General Navigation (Dejan, 22.12.2026). Reiter Lessons · Compass · Grid · Gyro · Practice. Kartenprojektionen und Grosskreise stehen in `karten/` und `navigationsglobus/`, Trägheitsnavigation in `traegheitsnavigation/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/polar-grid](https://djsunji.github.io/3dshizzl/polar-grid/)

- Reiter Compass: Eine A350-900 fliegt von Helsinki über den Nordpol nach Tokio, eine Boeing 787-9 von Santiago an der Antarktis vorbei nach Sydney. Drei Kursrosen (TRUE, GRID, MAG), Pfeile für alle drei Nordrichtungen, Kompasszonen unter 2000 und 6000 nT, Isogonen, Isogriven, Polargebiete der FAA, Kurven von Kurs und Horizontalkraft
- Reiter Grid: Der Globus rollt sich zur polarstereographischen Karte ab. Breite, Länge, Kurs und Bezugsmeridian einstellen oder auf die Karte tippen; die Formel rechnet Gitterkurs, Grivation und missweisenden Kurs Schritt für Schritt
- Reiter Gyro: Eine Boeing 737-200 fliegt nur nach dem Kurskreisel von Yellowknife nach Resolute Bay. Erddrehung, Breitenkorrektur, Transport, eigene Drift und Kontrollen ändern den geflogenen Weg. Dazu die Sonne am Nordpol als Kompass (Gitterrichtung = 15° × UTC) und die Polarnacht
- Reiter Practice: Prüfungsaufgaben in sieben Arten mit immer neuen Zahlen und Lösungsweg
- 18 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `polar-grid/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand und Abrollen zur Karte; `20-szene.js` Erde, Gitter, Zonen, Linien; `30-flieger.js` Flugzeuge und Nordrose; `40-strecke.js` Strecken und Beschriftungen; `45-tafel.js` Kursrosen und Kurven; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras und Bedienung).

```sh
node polar-grid/src/build.js
node polar-grid/src/pruefen.js
```

`build.js` fügt alles zu `polar-grid/index.html` zusammen und nimmt den Rahmen und den Flugzeug-Auszug aus `gemeinsam/`, dazu A350-900, 787-9 und 737-200. Beim Öffnen lädt die Seite Bilder aus `navigationsglobus/` und `gnss/`. Für automatische Prüfungen gibt es `window.POLAR`.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Magnetfeld nach dem World Magnetic Model WMM2025 (NOAA NCEI und BGS), gerechnet für den 1.1.2027. Strecken mit gerundeten Punkten nach echten Flügen (Finnair 73, Qantas 28), ohne Wind und mit fester Geschwindigkeit. Der Kreisel ist ein vereinfachter freier Kreisel. Meereis und Polarlicht sind schematisch. Zum Unfall in Resolute Bay: Bericht A11H0002 der TSB.

## Grundlagen der Elektrik (Electrical Basics)

`elektrik/` (Seitentitel «Electrical Basics», auf Englisch) zeigt für das Fach 021, wie Generator, Motor, Transformator und Gleichrichter von innen funktionieren (Dejan, 22.12.2026). Das Bordnetz als System steht in `systeme-e195/`. Reiter Lessons · Circuit · DC · AC · Convert.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/elektrik](https://djsunji.github.io/3dshizzl/elektrik/)

- Der Strom läuft überall als Pfeile durch die Drähte, in der Stärke und Richtung aus der Rechnung. Ein Oszilloskop in der Szene zeichnet die Spannung mit
- Reiter Circuit: Batterie, Sicherungsautomat, Schalter und Lampen auf einer Tafel, in Reihe oder parallel. Kurzschluss, aufgeschnittener Automat mit Bimetall, aufgeschnittene Bleibatterie mit Ladung, Last und Kälte
- Reiter DC: dieselbe Maschine als Generator und als Motor. Schleifringe oder Kommutator, eine, zwei oder sechs Spulen, Feld, Last, Spannungsregler, Kräfte auf die Drähte, Nebenschluss- und Reihenschlussmotor mit Kennlinien
- Reiter AC: bürstenloser Generator mit Permanentmagnet, Erreger, umlaufenden Dioden und Hauptgenerator (115/200 V, 400 Hz), Regelung durch die GCU, kVA und kW; Asynchronmotor mit Drehfeld, Schlupf und vertauschten Phasen
- Reiter Convert: Transformator mit Windungszahl und 400 Hz, 50 Hz oder Gleichstrom, Diode von innen, Einweg- und Brückengleichrichter mit Kondensator, TRU mit sechs Dioden, Wechselrichter
- 28 Lektionen in sechs Gruppen, je mit Watch, Try it, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `elektrik/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `28-teile.js` Spulen, Blechpakete, Strompfeile, Oszilloskop; `30-stromkreis.js`; `35-gleichstrom.js`; `40-drehstrom.js`; `45-wandler.js`; `60-lektionen.js`; `70-start.js` Kameras, Grafiken, Bedienung).

```sh
node elektrik/src/build.js
node elektrik/src/pruefen.js
```

`build.js` fügt alles zu `elektrik/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/`. Für automatische Prüfungen gibt es `window.ELEK3D`.

### Hinweis

Lernmodell, nicht für Betrieb oder Wartung. Die Maschinen sind vereinfacht und keinem Hersteller nachgebaut. Innenwiderstände, Schlupf, Auslösezeit, Kennlinien, Verluste und Feldströme sind Lehrwerte. Die Drehung ist stark verlangsamt, 400 Hz wären sonst nicht zu sehen.

## Parallelpisten: zwei Anflüge nebeneinander (Parallel Runways)

`parallelpisten/` (Seitentitel «Parallel Runways», auf Englisch) zeigt für das Fach 010 Air Law, wie zwei parallele Pisten gleichzeitig benützt werden (Dejan, Vorschlagsliste vom 22.12.2026, Nummer 2). Schauplatz ist der erfundene Flugplatz Waldau aus `circling/` mit einer zweiten Piste: 27L im Süden, 27R im Norden. Das Modell ergänzt `verfahren/`, `staffelung/` und `wirbelschleppen/` und wiederholt deren Inhalt nicht. Reiter Lessons · Operate · Monitor · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/parallelpisten](https://djsunji.github.io/3dshizzl/parallelpisten/)

- Betriebsarten: unabhängige Anflüge, abhängige Anflüge, unabhängige Abflüge, getrennter Betrieb, dazu halb gemischt und gemischt.
- Der A321neo und der A350-900 aus dem Repo fliegen auf zwei ILS nebeneinander. Vektoren zum Endanflug, 1,000 ft oder 3 NM bis beide auf dem Localizer sind, Überschiessen beim Eindrehen.
- NOZ und NTZ am Boden und als Körper im Raum. Der A350 kommt vom Kurs ab, der A321neo bricht den Anflug ab (Break-out). Winkel, Reaktionszeit und Abstand einstellbar, der kleinste Abstand wird gerechnet.
- Pistenabstand 600 bis 2,000 m und versetzte Schwellen bis 600 m: Das Modell zeigt, welche Betriebsart noch erlaubt ist, mit Diagonalabstand 1.0, 1.5 oder 2.0 NM.
- Monitor: selbst am Bildschirm des Überwachungslotsen sitzen und den Break-out im richtigen Moment geben.
- 20 Lektionen in sechs Gruppen und 31 Übungsfragen. Wolken als Volumenwolken, auch von innen.
- Ansichten: Overview, Pair, Behind, Pilot, Traffic, Side, Map.

### Bauen

Die Quellen liegen in `parallelpisten/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Regeln, Flüge als Zeitreihen und Übungsfragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` bis `27-baeume.js` aus `circling/`, in `26-flugplatz.js` die zweite Piste; `30-objekte.js` Flugzeuge, Spuren und Abstandslinien; `32-zonen.js` NOZ und NTZ; `35-wolken.js`; `36-radar.js` Lotsenbildschirm; `60-lektionen.js`; `65-uebung.js` Fragen und Lotsen-Übung; `70-start.js`). `build.js` hängt die Flugzeuge, `gemeinsam/volumenwolken.js` und den Rahmen an.

```sh
node parallelpisten/src/build.js
node parallelpisten/src/pruefen.js
```

baut `parallelpisten/index.html` und prüft den Rechenkern (rund 4 Millionen Einzelprüfungen: Grenzwerte, Flüge in allen Betriebsarten, Abstände, Break-out nie unter 400 ft, Übungsfragen). Im Browser steht `window.PRW` für Tests bereit.

### Hinweis

Lernmodell, nicht für den Betrieb. Regeln nach ICAO Doc 9643 (2. Ausgabe), Doc 4444 Kapitel 6.7 und EASA ATS.TR.255. Doc 9643 nennt für abhängige Anflüge je nach Pistenabstand 1.0, 1.5 oder 2.0 NM; ältere Prüfungsfragen rechnen oft überall mit 2.0 NM (allgemeines Wissen, keine Quelle nachgeschlagen). Flugplatz, Gelände, Verfahren, Geschwindigkeiten und Kurvenflug sind Lehrwerte.

## Bordrechner und Datenbusse (Computers & Data Buses)

`bordrechner/` (Seitentitel «Computers & Data Buses», auf Englisch) zeigt für das Fach 022, wie Flugzeugrechner rechnen, miteinander reden und Ausfälle überstehen (Dejan, 22.12.2026). Das Modell ergänzt `cockpit-systeme/` und `fly-by-wire/` und wiederholt deren Inhalt nicht. Reiter Lessons · Digital · Computer · Buses · Backup.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/bordrechner](https://djsunji.github.io/3dshizzl/bordrechner/)

- Reiter Digital: Analog-Digital-Wandlung mit Abtastrate und Bitzahl, Binärzahl mit antippbaren Bits und Überlauf, sechs Logikgatter, die Logik der Bodenspoiler und ein Speicher für kurze Störungen
- Reiter Computer: offener Rechner, der sein Programm Schritt für Schritt ausführt (Eingang, ROM, RAM, Steuerwerk, ALU, Ausgang), dazu die Software-Stufen A bis E
- Reiter Buses: Wer hört wem zu im Elektronikraum der A321neo, ein ARINC-429-Wort mit Label, SDI, Daten, SSM und Parität samt Störung zum Einschalten, das doppelte AFDX-Netz der A350-900
- Reiter Backup: ein, zwei oder drei Rechner, Vergleicher und Mehrheitsentscheid, gleicher Softwarefehler in allen Rechnern und verschiedene Software dagegen, Ausfall von ELAC und SEC an der A321neo
- 23 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `bordrechner/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `25-bauteile.js` Leitungen, Rechnergehäuse, Lampen, Schalter; `30-digital.js`; `40-rechner.js`; `45-bus.js` ARINC-Wort; `50-flugzeuge.js` A321neo und A350; `55-abstimmung.js`; `60-lektionen.js`; `70-start.js` Kameras, Schilder und Bedienung).

```sh
node bordrechner/src/build.js
node bordrechner/src/pruefen.js
```

`build.js` fügt alles zu `bordrechner/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/`, die A321neo mit ihren Rechnern über `a321neo/src/a321-auszug.js` und die A350-900 über `gemeinsam/flugzeug-auszug.js`. Für automatische Prüfungen gibt es `window.BUS3D`.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Leitungswege, Netzaufbau und Programme sind vereinfacht, Abläufe stark verlangsamt. Schwellen der Spoilerlogik und des Warnrechners sowie die Fehlerbilder sind Lehrwerte. Aufteilung der Steuerflächen und Reihenfolge der Übernahme bei ELAC und SEC sind vereinfacht dargestellt.

## Lufttüchtigkeit und MEL (Airworthiness & MEL)

`lufttuechtigkeit/` (Seitentitel «Airworthiness & MEL», auf Englisch) beantwortet die Frage «Darf das Flugzeug mit diesem Defekt fliegen?» für die Fächer 010 Air Law und 070 Operational Procedures (Dejan, 22.12.2026). Reiter Lessons · Dispatch · Papers · Calendar · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/lufttuechtigkeit](https://djsunji.github.io/3dshizzl/lufttuechtigkeit/)

- Reiter Dispatch: 15 Defekte an der A321neo aus `a321neo/`, vom Schubumkehrer über Klimaanlage, APU, Bremse und Recorder bis zur fehlenden Verkleidung und zum Treibstoffleck. Rumpf oder Verkleidung sind dort offen, wo der Defekt sitzt. «Secure it» zeigt Sicherungsstifte, Fähnchen und Schilder. Nacht, Vereisung, Gewitter, Regen, EDTO und kurze Piste ändern Bild und Entscheid, auch mit zwei Defekten zugleich
- Reiter Papers: Musterzulassung, Eintragung, Lufttüchtigkeitszeugnis, ARC und Freigabe stehen als Dominosteine vor dem Flugzeug. Sieben Fälle zeigen, was umfällt, dazu das Permit to fly, die Papiere an Bord und wer wofür zuständig ist
- Reiter Calendar: Fristen A, B, C und D als Bahn aus Tagesfeldern. Der Tag der Entdeckung zählt nicht, die Verlängerung ist gelb, am Ende steht die Schranke
- Reiter Practice: zwölf Situationen mit Entscheid (Dispatch, Dispatch with limits, No dispatch) und Begründung
- Lektion zum Beginn des Fluges: Zurückstossen am Schlepper, dann Rollen mit eigener Kraft. Ab dort gilt die MEL nicht mehr
- 22 Lektionen in vier Gruppen, je mit Watch, Try it, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `lufttuechtigkeit/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Defekte, Entscheid, Fristen, Papiere und Übungsfälle, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-flugzeug.js` A321neo; `40-defekte.js` Teile, Kameras und Schilder je Defekt; `45-papiere.js`; `48-kalender.js`; `50-ablauf.js`; `60-lektionen.js`; `70-start.js` Kameras und Bedienung).

```
node lufttuechtigkeit/src/build.js
node lufttuechtigkeit/src/pruefen.js
```

`build.js` fügt alles zu `lufttuechtigkeit/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/`, die A321neo mit Kabine aus `a321neo/`, Bild, Umland und Menschen aus `unfall/src/` sowie Treppe und Schlepper aus `geschaeftsmodelle/src/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.MELAPP`.

Schematisches Lernmodell, nicht für operative Zwecke. Die MEL-Einträge sind für die Lektionen geschrieben, nach dem Muster von CS-MMEL und veröffentlichten MMEL. Nummern und Grenzen, zum Beispiel FL 315 mit einer Klimaanlage, stammen nicht aus einer echten MEL der A321neo.

## Niederschlag (Precipitation)

`niederschlag/` (Seitentitel «Precipitation», auf Englisch) zeigt, wie aus Tröpfchen und Eiskristallen in der Wolke Regen, Schnee und Hagel werden, für das Fach 050 Meteorology (Dejan, 22.12.2026). Reiter Lessons · Growth · Cloud · Winter · Types.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/niederschlag](https://djsunji.github.io/3dshizzl/niederschlag/)

- Reiter Growth: Blick wie durch ein Mikroskop. Grössen im Vergleich, Kondensations- und Eiskeime, Zusammenstossen und Zusammenfliessen, Form und Zerfall der Regentropfen, Bergeron-Prozess, Kristallformen nach Temperatur, Schneeflocken, Bereifen bis zum Graupel, Schmelzschicht, Hagelkorn aufgeschnitten
- Reiter Cloud: Cumulus, Nimbostratus, Cumulonimbus, Stratus und Virga als Volumenwolken über dem Seeland. Eine Lupe folgt einem Teilchen auf seinem Weg; im Cumulonimbus bestimmt der Aufwind die Grösse des Hagels
- Reiter Winter: Warmfront im Winter mit Schnee, Eiskörnern, gefrierendem Regen und Regen, dazu die Temperatur mit der Höhe
- Reiter Types: die Niederschlagsarten nebeneinander mit Grösse, Wolke und METAR-Kürzel
- 24 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `niederschlag/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `25-teilchen.js` Tropfen, Kristalle, Graupel, Hagel; `30-mikro.js` Szenen im Mikroskop; `40-himmel.js` Landschaft, Wolken, Lupe; `45-front.js` Warmfront; `60-lektionen.js`; `70-start.js` Kameras, Grafiken, Bedienung).

```sh
node niederschlag/src/build.js
node niederschlag/src/pruefen.js
```

`build.js` fügt alles zu `niederschlag/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/`, dazu die A321neo und die Höhen aus `vogelschlag/`. Beim Öffnen lädt die Seite `vogelschlag/fern.webp`. Für automatische Prüfungen gibt es `window.PRECIP`.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Tröpfchen sind grösser und näher beieinander als in Wirklichkeit, die Zeit läuft schneller, Höhen an der Warmfront sind rund 19-fach überhöht, Lupe und A321neo vergrössert. Aufwinde, Wassergehalt, Hagelgrössen, Schmelz- und Gefrierstrecken und die Temperaturen der Front sind Lehrwerte. Niederschlagsarten und ihre Wolken nach dem International Cloud Atlas der WMO. Luftbild SWISSIMAGE © swisstopo, Höhen AWS Terrain Tiles.

## Blitzschlag und statische Elektrizität (Lightning & Static)

`blitzschlag/` (Seitentitel «Lightning & Static», auf Englisch) zeigt den Blitzschlag am Flugzeug, den Schutz und die Kontrolle danach für die Fächer 050 Meteorology und 021 Airframe & Systems, mit Bezügen zu 062 und 070 (Dejan, 22.12.2026). Reiter Lessons · Strike · Protect · Static · Ground. Das Gewitter selbst steht in `superzelle/` und `wettersystem/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/blitzschlag](https://djsunji.github.io/3dshizzl/blitzschlag/)

- Reiter Strike: Einschlag in die A321neo in Zeitlupe mit echter Uhr. Ladungen, zwei Leitblitze, Hauptentladung, wandernder Fusspunkt vom Bug zum Heck, drei Stromwege. Dazu die Gewitterwolke mit Einschlägen nach Höhe, Temperaturen und Ladungen
- Reiter Protect: Prüfhalle mit fünf Ständen (Hautproben aus Aluminium und Kohlefaser mit und ohne Kupfernetz, Tankhaut, Masseband, Kabel mit Oszilloskop, Rumpf als Faradaykäfig), Blitzzonen 1A bis 3 und Werkstoffe auf der A321neo
- Reiter Static: Aufladung in Schnee, Eis und Regen, statische Entlader an und aus, Korona, Rauschen in ADF, HF und VHF, Elmsfeuer
- Reiter Ground: Kontrolle nach dem Einschlag mit acht Fundstellen zum Antippen, Tanken mit Masseverbindung Schritt für Schritt, Gewitter über dem Vorfeld mit Abstand und Donner
- 24 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage. «Soft flashes» dämpft das Blitzen, bei reduzierter Bewegung ist es von Anfang an ein

### Bauen

Die Quellen liegen in `blitzschlag/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Zeitverlauf, Strom, Aufladung, Schmelztiefe, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` und `25-welt.js` Licht, Himmel, Wolken, Vorfeld, Halle; `26-blitz.js` Blitzkanäle und Stromlinien; `30-flugzeug.js` A321neo mit Zonen, Brandspuren und Entladern; `35-einschlag.js`; `40-wolke.js`; `45-labor.js`; `50-vorfeld.js`; `60-lektionen.js`; `65-tafeln.js` Grafiken; `70-start.js` Ansichten, Schilder, Bedienung).

```sh
node blitzschlag/src/build.js
node blitzschlag/src/pruefen.js
```

`build.js` fügt alles zu `blitzschlag/index.html` zusammen und nimmt Rahmen, Volumenwolken und den Flugzeug-Auszug aus `gemeinsam/` und die A321neo aus `a321neo/`. Beim Öffnen lädt die Seite das Luftbild `vogelschlag/fern.webp`. Für automatische Prüfungen gibt es `window.ZAP`: `ZAP.stop = true` hält die Schleife an, `ZAP.frame(now, dt)` zeichnet ein Bild.

### Hinweis

Lernmodell, nicht für Flugbetrieb oder Unterhalt. Prüfströme A bis D und Zonen nach FAA AC 20-53A, Häufigkeit, Höhe und Ablauf nach Airbus «Safety First», Boeing AERO, SKYbrary und MIT (2018), Elkton 1963 nach FAA «Lessons Learned», Masseverbindung beim Tanken nach Airbus und SKYbrary. Lehrwerte sind: Verteilung über die Höhen, Verweil- und Wiederholzeiten, Zonengrenzen am Flugzeug, Schmelztiefen, Spannungen und Ströme der Aufladung, Spannungen in den Kabeln und die Abstände 8 und 5 km auf dem Vorfeld. Blitzkanal, Ladungszeichen und Korona sind grösser gezeichnet als in Wirklichkeit. Luftbild SWISSIMAGE © swisstopo.

## Normatmosphäre und Dichtehöhe (Standard Atmosphere & Density Altitude)

`isa/` (Seitentitel «Standard Atmosphere & Density Altitude», auf Englisch) zeigt die Normatmosphäre vom Meer bis in die Stratosphäre und warum eine Cessna 172 kaum steigt, wenn es heiss und hoch ist (050 Meteorology, 032 Performance; Dejan, 22.12.2026). Reiter Lessons · Air · Take-off · Practice. Stabilität und Wolken stehen in `atmosphaere/`, der Höhenmesser in `hoehenmesser/`, der Flug über den Pass in `gebirgsflug/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/isa](https://djsunji.github.io/3dshizzl/isa/)

- Luftsäule bis 82'000 ft über dem Oberengadin, im gleichen Massstab wie das Gelände: Kurven für Temperatur, Druck und Dichte, Tropopause, Ballon und ein Kasten Luft mit Teilchen. U-2, Concorde, A321neo und Cessna 172 stehen auf ihren Höhen
- Luft verändern: Temperatur, QNH und Feuchte, dazu Polarwinter und Tropen; Druckhöhe und Dichtehöhe als Linien in der Säule
- Start in Samedan (5'600 ft) auf echtem Gelände, neben derselben Cessna auf Meereshöhe in blau: Rollstrecke, 50-ft-Tor, Steigen und Talboden bis St. Moritz
- Temperatur, QNH, Feuchte, Masse, Gegenwind und Piste einstellen; die Rechnung steht Schritt für Schritt daneben; Diagramme für Höhenprofil, Steigen und Leistung
- 22 Lektionen, je mit Watch, Try it, «Exam tip» und Frage; dazu ein Übungsteil mit immer neu gerechneten Fragen

### Bauen

Die Quellen liegen in `isa/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `25-gelaende.js` und `27-baeume.js` Gelände; `30-objekte.js` Cessna, Bahnen und Marken; `35-wolken.js` Volumenwolken; `40-diagramme.js`; `45-saeule.js` Luftsäule; `47-kasten.js` Luftkästen; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras und Bedienung).

```sh
node isa/src/build.js
node isa/src/pruefen.js
```

`build.js` fügt alles zu `isa/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/` und die Flugzeuge aus ihren eigenen Ordnern. Beim Öffnen lädt die Seite `samedan-data.js` und fünf Luftbilder daneben; `isa/werkzeug/gelaende.py` holt sie neu. Für automatische Prüfungen gibt es `window.ISA3D`.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Normatmosphäre nach ICAO bis 32 km. Startstrecken und Steigen nach den Tabellen im Flughandbuch der Cessna 172S (kurzer Start, 2'550 lb); einzelne Werte bei 40 °C und alles über 12'000 ft sind ergänzt. Platzdaten und Regeln (120 ft je °C, 27 ft je hPa) nach dem Pilotenbriefing des Flughafens Samedan. Lehrwerte sind der Einfluss der Masse, die Leistungskurven, die Profile für Pol und Tropen, die Flugwege und die Stärke des Abwinds. Flugzeuge, Ballon und Luftteilchen sind in der Säule vergrössert. Luftbilder: SWISSIMAGE © swisstopo. Höhen: Terrain Tiles (AWS Open Data).

## Induzierter Widerstand und Winglets (Induced Drag & Winglets)

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/winglets](https://djsunji.github.io/3dshizzl/winglets/)

`winglets/index.html`, Fach 081. 22 Lektionen in fünf Gruppen (Where it comes from, Speed weight and span, Shape of the wing, Winglets and other tips, Ground effect), dazu vier freie Reiter: **Wing** (Grundriss, Streckung, Schränkung, Klappen), **Tips** (Winglet, längerer Flügel, Raked Tip, Fence im Vergleich und an echten Flugzeugen), **Fly** (acht Flugzeuge, Geschwindigkeit, Masse, Querlage, Widerstandskurve) und **Ground** (Höhe über der Piste, Landung und Start zum Abspielen).

- **Orte:** Prüfflügel mit 2 m² Fläche in der Windkanalhalle, ein Flugzeug am Himmel, vier Flugzeuge auf gleiche Flügelfläche gebracht nebeneinander, A321neo oder Cessna 172 über der Piste.
- **Rechnung** (`src/js/05-rechnen.js`, ohne Browser prüfbar): eine Reihe Hufeisenwirbel entlang von Flügel, Winglet und Fence. Daraus folgen Auftriebsverteilung, Abwind, induzierter Widerstand (weit hinter dem Flügel gerechnet), Biegung an der Wurzel und das Aufrollen der Wirbelschicht. Der Boden ist das Spiegelbild dieser Wirbel.
- **Bild:** Wirbelschicht, Rauchfäden, Abwindpfeile und Auftriebsberg stammen aus dieser Rechnung (`30-stroemung.js`). In der Seitenansicht ist der Prüfflügel aufgeschnitten.
- **Flugzeuge:** A321neo, 737-200, CRJ900, A380, 787-9, F/A-18C, Cessna 172 und ASK 21 aus dem Repo. Ihre Flügelmasse stehen in `R.AC` und passen auf die Modelle. Der Boden (`26-boden.js`) ist neu, Halle, Himmel und Volumenwolken kommen aus `steuerung/` und `gemeinsam/`.
- **Vergrössert oder vereinfacht:** Die Neigung des Auftriebs ist 4.5-fach gezeichnet, die Wirbel rollen sich rund 1.5-mal schneller auf. Rumpf, Triebwerke und Verdichtung der Luft fehlen in der Rechnung. Der übrige Widerstand, die Reibung der Flügelspitzen und die Geschwindigkeiten sind gerundete Lehrwerte, keine Herstellerdaten.
- **Quellen:** [Bodeneffekt, FAA-Lehrtext](https://www.faatest.com/books/FLT/Chapter17/GroundEffect.htm) (1.4, 23.5 und 47.6 % weniger bei 1, 1/4 und 1/10 Spannweite; die Rechnung trifft diese Werte auf rund 3 Prozentpunkte), [Airbus zu Sharklets](https://www.airbus.com/en/newsroom/news/2017-02-winglets-a-tip-top-solution-for-more-efficient-aircraft) (2.4 m, bis 4 %), [National Academies zu Winglets](https://www.nationalacademies.org/read/11839/page/18) (737: 1.5 % auf 250 NM, 4 % auf 2,000 NM), [SKYbrary Ground Effect](https://www.skybrary.aero/index.php/Ground_Effect).

Bauen: `node winglets/src/build.js`, prüfen: `node winglets/src/pruefen.js` (262 Prüfungen). Nach Änderungen an den Flugzeugen, an `steuerung/src/js/20-szene.js`, `25-welt.js`, `vorflug/src/js/30-flieger.js` oder an `gemeinsam/` neu bauen. Für Tests steht `window.WGL` bereit: `WGL.stop = true` hält die Bildschleife an, `WGL.frame(jetzt, dt)` zeichnet ein Bild, `WGL.openLesson(k, schritt)` öffnet eine Lektion.

## Hydraulik-Bauteile (Hydraulic Components)

`hydraulik/` (Seitentitel «Hydraulic Components», auf Englisch) zeigt die Bauteile einer Flugzeughydraulik aufgeschnitten und in Funktion, für das Fach 021 Airframe & Systems (Dejan, 22.12.2026). Reiter Lessons · Supply · Valves · Actuators · Circuit. Die Hydraulik eines ganzen Flugzeugs mit PTU und RAT steht in `systeme-e195/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/hydraulik](https://djsunji.github.io/3dshizzl/hydraulik/)

- Die Farbe der Flüssigkeit zeigt den Druck (blau 0, violett 1000, rosa 2000, rot 3000 psi), weisse Pfeile zeigen den Fluss
- Reiter Supply: Taumelscheibenpumpe mit neun Kolben, Druckregler, Magnetventil und Sollbruchstelle, Zahnradpumpe mit Umschaltventil, Behälter mit Standrohr und Kavitation, drei Arten Druckspeicher
- Reiter Valves: Rückschlag-, Überdruck-, Wähl-, Wechsel-, Prioritäts- und Druckminderventil, Sicherung, Filter mit Umgehung und Drossel
- Reiter Actuators: Gesetz von Pascal, Dichtungen und Flüssigkeiten, drei Arten Zylinder, Servosteuerung vom Knüppel zum Querruder mit und ohne Druck
- Reiter Circuit: alle Teile in einem Kreislauf, mit Pumpenausfall, klemmendem Regler und Leck
- 30 Lektionen, je mit Watch, Try it, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `hydraulik/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Pumpenkennlinie, Speicher, Druckstoss, Ventile, Zylinder und Kreislauf, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Licht und Schilder; `25-formen.js` und `28-bauteile.js` Grundformen; `29-optik.js` Oberflächen von Flüssigkeit, Schnittflächen und Guss, Werkbank und Schautafel; `30-oel.js` Flüssigkeit, Schnittgehäuse, Federn und Pfeile; `35-pumpe.js`; `40-speicher.js`; `45-ventile.js`; `50-aktuator.js`; `55-kreislauf.js`; `60-lektionen.js`; `70-start.js` Ansichten, Beschriftungen, Bedienung).

```sh
node hydraulik/src/build.js
node hydraulik/src/pruefen.js
```

`build.js` fügt alles zu `hydraulik/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/`. Für automatische Prüfungen gibt es `window.HYD3D`: `HYD3D.hold(true)` hält die Schleife an, `HYD3D.step(dt, n)` rechnet weiter.

### Hinweis

Lernmodell, nicht für Flugbetrieb oder Unterhalt. Die Bauteile sind vereinfacht und keinem Hersteller nachgebaut. Lehrwerte sind: Fördermenge 140 l/min, Einschaltdruck 2600 psi, Einstellwerte der Ventile, Flüssigkeit pro Bremsung, Druckstoss 4400 psi, Kavitationsgrenze und Kolbenflächen.

## Flugsicherungsdienste (Air Traffic Services)

`flugsicherung/` (Seitentitel «Air Traffic Services», auf Englisch) zeigt die Flugverkehrsdienste aus 010 Air Law auf einem Flug: eine A321neo fliegt von Zürich nach Mailand und wird von neun Stellen betreut, eine Cessna 172 fliegt nach VFR über den Gotthard und spricht mit dem Fluginformationsdienst (Dejan, 22.12.2026). Reiter Lessons · Flight · Airspace · Practice. Funkphrasen kommen nicht vor, dafür gibt es den Funktrainer. Luftraumklassen stehen in `luftraum/`, Staffelung in `staffelung/`, die Suche in `suche-rettung/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/flugsicherung](https://djsunji.github.io/3dshizzl/flugsicherung/)

- Karte mit echtem Gelände: CTR, TMA und CTA von Zürich und Mailand als durchscheinende Körper, der Raum der zuständigen Stelle leuchtet, ein Strahl führt von der Stelle zum Flugzeug. Der Flugweg hat die Farbe der Stelle
- Flugplatz aus der Nähe: Zurückstossen, Rollen, Start, Blick aus der Turmkanzel, Vorfeld und Manövrierfläche eingefärbt, Fahrzeug auf der Piste mit Durchstart, Start bei VMC und im Nebel
- Kette der Stellen zum Antippen, von Delivery bis Ground in Mailand. «Milan not ready»: Zürich behält den Flug und lässt ihn warten
- Fluginformationsdienst mit Gewitter, ausgefallenem VOR, Freiballon und Gegenverkehr, AFIS in Samedan, Alarmdienst mit den drei Phasen
- 22 Lektionen in sieben Gruppen, je mit Watch, Try it, «Exam tip» und Frage; Übung mit 31 Fragen und «Who is it?» mit immer neuen Stellen auf dem Flug

### Bauen

Die Quellen liegen in `flugsicherung/src/`: `page.html`, `base.css`, `js/` (`05-rechnen.js` Lufträume, Flug, Übergaben und Fragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `25-gelaende.js`; `30-objekte.js` Flugzeuge, Türme, Strahl; `32-luftraum.js`; `35-wolken.js` Gewitter; `38-verkehr.js` Verkehr, Hinweise, Alarmdienst; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras und Bedienung) und `platz/40-platz.js` (Flugplatz).

```sh
node flugsicherung/src/build.js
node flugsicherung/src/pruefen.js
```

`build.js` fügt alles zu `flugsicherung/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/`, den Flugplatz aus `rollen/src/js/`, dazu A321neo, Dash 8-400 und Cessna 172. Beim Öffnen lädt die Seite `alpen-data.js` und `alpen-bild.webp` aus `mindesthoehen/`. Für automatische Prüfungen gibt es `window.ATS`; `window.ATS_STOP = true` vor dem Laden hält die Schleife an.

### Hinweis

Lernmodell, nicht für die Navigation. Lufträume, Sektoren, Route, Höhen und Übergabepunkte sind vereinfacht, die FIR-Grenze folgt grob dem Alpenkamm. Der Flugplatz ist ein Modellplatz mit Piste 27, nicht der echte Flughafen Zürich. Höhen sind 1,8-fach überhöht, das Gelände ist im Bild leicht geglättet, Flugzeuge und Gebäude auf der Karte vergrössert, die Zeiten am Boden gekürzt. Regeln nach (EU) 2017/373 (Part-ATS), ICAO Annex 11 und PANS-ATM. Enthält veränderte Copernicus-Sentinel-Daten 2025/2026.

## Sensoren und Triebwerksanzeigen (Sensors & Engine Instruments)

`sensoren/` (Seitentitel «Sensors & Engine Instruments», auf Englisch) zeigt für das Fach 022, wie Druck, Temperatur, Drehzahl, Schub, Drehmoment, Schwingung, Treibstoff und Radiohöhe gemessen werden (Dejan, 22.12.2026). Fahrtmesser, Höhenmesser und Kreisel stehen in `instrumente/`, die Rechner und Datenbusse in `bordrechner/`. Reiter Lessons · Pressure · Temp · Engine · Fuel · Height.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/sensoren](https://djsunji.github.io/3dshizzl/sensoren/)

- Jeder Fühler ist aufgeschnitten und bewegt seinen Zeiger wirklich. Alle Werte kommen aus demselben Rechenkern
- Reiter Pressure: Absolut-, Über- und Differenzdruck nebeneinander, Bourdonrohr mit Zahnsegment und Ritzel, Halbleitersensor mit Brückenschaltung
- Reiter Temp: Bimetall, Widerstandsfühler mit Atomen und Elektronen, Leitungsbruch und Kurzschluss, Thermoelement mit Vergleichsstelle, acht Sonden im Abgas, TAT-Sonde mit Heizung
- Reiter Engine: JT8D der Boeing 737-200 mit fünf Anzeigen und vereister Pt2-Sonde (Air Florida 90), Drehzahlmesser mit Welle oder drei Drähten, Zahnrad und Spule, Drehmoment der PW150A, Schwingungsaufnehmer
- Reiter Fuel: Schwimmer und Kapazitätssonden im Tank mit Querlage, Temperatur und Wasser, Volumen- und Massendurchfluss, verbrauchter Treibstoff und Leck
- Reiter Height: Radiohöhenmesser am A321neo, im Anflug über ein Tal zur Piste 27 oder waagrecht über Hügel, mit Frequenzdiagramm und Ansagen
- 30 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `sensoren/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `28-teile.js` Teile und Oszilloskop; `29-geraete.js` Zeigergeräte, Tafeln, Zahnräder; `30-druck.js`; `35-temperatur.js`; `40-triebwerk.js`; `45-treibstoff.js`; `50-radiohoehe.js`; `60-lektionen.js`; `70-start.js` Kameras, Grafiken, Bedienung). `jt8d-auszug.js` holt das Triebwerk aus `jt8d/`, der A321neo kommt aus `a321neo/`. Nach Änderungen an diesen beiden neu bauen.

```sh
node sensoren/src/build.js
node sensoren/src/pruefen.js
```

`build.js` fügt alles zu `sensoren/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/`. Für automatische Prüfungen gibt es `window.SENS3D`.

### Hinweis

Lernmodell, nicht für Betrieb oder Wartung. Belegt sind die EPR-Werte von Air Florida 90 (2.04 angezeigt, rund 1.70 wirklich) und das Band des Radiohöhenmessers (4,200 bis 4,400 MHz). Lehrwerte sind die Kurven des JT8D, Schwingungswerte, Tankgrösse, Wirkung von Wasser, Heizfehler der TAT-Sonde und der Frequenzhub von 100 MHz in 5 ms. Verdrehung, Durchbiegung und Unwucht sind stark übertrieben, Drehungen stark verlangsamt.

## Reduzierter Startschub und Startoptimierung (Reduced Thrust & Take-off Optimisation)

`startschub/` (Seitentitel «Reduced Thrust», auf Englisch) zeigt den Start mit Flex-Temperatur und die Suche nach der besten Startkonfiguration für das Fach 032 Performance (Dejan, 22.12.2026). Reiter Lessons · Flex · Optimise · Practice · Info. Die Grundlagen zu V1, VR, V2 und den Pistenlängen stehen in `startstrecken/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/startschub](https://djsunji.github.io/3dshizzl/startschub/)

- Zwei A321neo starten gleichzeitig: einer mit Flex-Temperatur, ein blauer mit vollem Schub zum Vergleich. Dazu Triebwerksausfall, Startabbruch, TOGA und die falsch eingegebene Temperatur nach dem Vorfall von Belfast 2017
- Sechs Säulen für Piste, Steigen, Hindernis, Bremsen, Reifen und Struktur. Eine höhere angenommene Temperatur senkt sie, bis die erste die Startmasse berührt
- Reiter Flex: Temperatur von Hand einstellen, mit Kurve, Flat Rating, 40-%-Grenze und Derate. Reiter Optimise: Klappen, V2, Packs, Enteisung, Wind, Pistenzustand, Kreuzung und Mast, mit dem Ziel der höchsten Flex-Temperatur oder der höchsten Masse
- Neun Ansichten, darunter Pistenende, Mast mit Netto- und Bruttobahn, Cockpit mit MCDU und FLX-Raste und ein aufgeschnittenes LEAP-1A, das je nach Abgastemperatur glüht
- 20 Lektionen, je mit Watch, Try it, «Exam tip» und Frage. Reiter Practice mit festen und immer neu gerechneten Aufgaben

### Bauen

Die Quellen liegen in `startschub/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Schub, Grenzen und Flug, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js`, `25-wolken.js` und `35-flughafen.js` Landschaft, Volumenwolken, Flughafen; `30-objekte.js` Flugzeug, Streckenbänder; `32-mast.js`; `34-saeulen.js`; `36-vergleich.js` zweites Flugzeug; `40-ablauf.js`; `45-triebwerk.js`; `47-cockpit.js`; `50-anzeige.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Bedienung).

```sh
node startschub/src/build.js
node startschub/src/pruefen.js
```

`build.js` fügt alles zu `startschub/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/` und die A321neo aus `a321neo/`. Für automatische Prüfungen gibt es `window.FLEX3D`; `window.FLEX3D_HOLD = true` vor dem Laden hält die Schleife an.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Schub, Strecken, Steigwinkel, Geschwindigkeiten, Bremsenergie, Reifengeschwindigkeit, VMCG, Zapfluft, N1, EGT und Derate-Stufen sind gerundete Lehrwerte aus einer einfachen Rechnung, keine Herstellerdaten. Flughafen, Hügel und Mast sind erfunden. Regeln zum reduzierten Schub nach FAA AC 25-13 und EASA AMC 25-13, Belfast nach dem Bericht der AAIB (2/2018).

## ADS-B und Surveillance (ADS-B & Surveillance)

`adsb/` (Seitentitel «ADS-B & Surveillance», auf Englisch) vergleicht für das Fach 062 Radio Navigation, wie die Flugsicherung ein Luftfahrzeug sieht: Primärradar, SSR Mode S, ADS-B, Multilateration und ADS-C (Dejan, 22.12.2026). Reiter Lessons · Sensors · Ocean · Practice. Wie ein Radar im Innern arbeitet, steht in `radar/`, Kollisionswarnung in `tcas/`, Staffelung in `staffelung/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/adsb](https://djsunji.github.io/3dshizzl/adsb/)

- Alpen: echtes Gelände mit sechs Luftfahrzeugen (A321neo, 777-9, Dash 8-400, H145, Cessna 172, ASK 21). Für jedes wird laufend gerechnet, welcher Sensor es hat und warum nicht (hinter einem Berg, kein Transponder, zu wenig Stationen, keine GNSS-Position)
- Abdeckung als Fläche in wählbarer Höhe für jeden Sensor und jede Gruppe von Stationen
- Multilateration: Puls in Zeitlupe mit Ankunftszeiten, Hyperbeln aus zwei bis vier Stationen, Unsicherheit und DOP
- ADS-B-Nachricht mit den echten 112 Bit für das gewählte Luftfahrzeug (CPR und Prüfsumme gerechnet)
- GNSS gestört und gefälscht, Transponder aus
- Ansicht «Controller»: Bildschirm mit Quellen je Ziel, auf Wunsch mit der Wirklichkeit dahinter. Ansicht «Cockpit»: ADS-B In, TCAS und TIS-B
- Reiter Ocean: 777-9 von Zürich nach New York mit ADS-C-Verträgen (periodic, event, demand, emergency), Küstenstationen und 66 Satelliten
- 23 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage, dazu Übungsfragen, auch gerechnete

### Bauen

Die Quellen liegen in `adsb/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern und `06-fragen.js` Fragen, beide auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `25-gelaende.js` Alpen; `28-flieger.js` Luftfahrzeuge; `30-sensoren.js` Radartürme, Stationen, Abdeckung, Funkwege, Pulse, Hyperbeln; `35-wolken.js`; `40-ozean.js` Erde, Meldungen, Satelliten; `45-schirm.js` Lotsenbildschirm und Cockpit; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras und Bedienung).

```sh
node adsb/src/build.js
node adsb/src/pruefen.js
```

`build.js` fügt alles zu `adsb/index.html` zusammen und nimmt Rahmen, Volumenwolken und Flugzeug-Auszüge aus `gemeinsam/`, dazu `a321neo/`, `b777-9/`, `dash8-400/`, `h145/`, `cessna-172/` und die ASK 21 aus `vorflug/`. Nach Änderungen dort neu bauen. Beim Öffnen lädt die Seite `mindesthoehen/alpen-data.js`, `mindesthoehen/alpen-bild.webp`, `navigationsglobus/earth.webp` und `gnss/earth-water.webp`. Für automatische Prüfungen gibt es `window.ADSB`; `window.ADSB_STOP = true` vor dem Laden hält die Bildschleife an.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Berge und Orte sind echt, das Netz aus Radars und Stationen, die Flüge und die 24-Bit-Adressen sind erfunden. Höhen sind 1.8-fach überhöht und im Bild leicht geglättet, Luftfahrzeuge und Masten stark vergrössert. Reichweiten (60 und 200 NM), Antennendrehung (5 s), Messfehler, die Grenze von 0.5 NM für ein verworfenes Ziel und die Ereignisgrenzen 300 ft und 5 NM sind Lehrwerte. Nach ICAO (ADS-B- und ADS-C-Unterlagen, Doc 4444), Verordnung (EU) 2023/1770, Eurocontrol «Wide Area Multilateration», EASA SIB 2022-02 und Aireon. Aus Allgemeinwissen und nicht nachgeschlagen: Satellitenhöhe 780 km, die Zahlen zu NIC 8, NACp 9 und SIL 3 und 8 bis 12 s Drehzeit bei Streckenradars. Satellitenbild: enthält veränderte Copernicus-Sentinel-Daten 2025/2026, Erde NASA Blue Marble, Höhen AWS Terrain Tiles.

## Leistung kleiner Flugzeuge, Klasse B (Light Aircraft Performance, Class B)

`klasse-b/` (Seitentitel «Light Aircraft Performance, Class B», auf Englisch) zeigt für das Fach 032 Performance, wie viel Bahn eine Cessna 172S für Start und Landung braucht und was die Vorschrift verlangt (Dejan, 22.12.2026). Reiter Lessons · Take-off · Landing · Practice · Info. Klasse A mit V1 steht in `startstrecken/`, verschneite und vereiste Pisten in `pistenzustand/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/klasse-b](https://djsunji.github.io/3dshizzl/klasse-b/)

- Kurze Bahn mit Belag oder Gras, trocken oder nass, Neigung bis 3 %, Stopway, Clearway und einer Baumreihe hinter dem Ende. Start, Abbruch bei halber Bahn und Landung laufen auf der Zeitleiste
- Farbiger Balken neben der Bahn: Handbuchwert, Höhe und Temperatur, Wind, Gras, Gefälle, Sicherheitsfaktor, jeder Zuschlag so lang wie in Wirklichkeit
- Blasse zweite Cessna zum Vergleich (Meereshöhe, leichter, Belag, ohne Wind, V<sub>Y</sub> statt V<sub>X</sub>)
- Reiter Take-off und Landing: alle Bedingungen einstellbar, Rechnung Schritt für Schritt, Ausschnitt aus der Handbuchtabelle, höchste erlaubte Masse
- 19 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage. Reiter Practice mit Rechenfragen und immer neuen Zahlen

### Bauen

Die Quellen liegen in `klasse-b/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Tabellen, Faktoren, Abläufe und Übungsfragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Licht, Himmel, Gelände; `25-platz.js` Bahn, Bäume, Gebäude, Windsack, Gras; `30-objekte.js` Cessna, Instrumente, Balken und Zeichen; `35-wolken.js`; `40-ablauf.js`; `50-anzeige.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Ansichten und Bedienung).

```sh
node klasse-b/src/build.js
node klasse-b/src/pruefen.js
```

`build.js` fügt alles zu `klasse-b/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/` und die Cessna 172 aus `cessna-172/`. Für automatische Prüfungen gibt es `window.CLSB`; `window.CLSB_STOP = true` vor dem Laden hält die Schleife an.

### Hinweis

Lernmodell, nicht für die Flugvorbereitung. Strecken nach dem Handbuch der Cessna 172S (Short Field, 2550 lb und 2200 lb), Faktoren nach EASA Part-CAT CAT.POL.A.305, .330, .335 und .340 mit AMC und GM. Lehrwerte sind: Umrechnung auf andere Massen, Landestrecke bei weniger als 2550 lb, Verlängerung bei zu hoher Fahrt oder Höhe, Bremswirkung beim Abbruch, Steigen nach 50 ft und die Baumreihe (15 m hoch, 120 m nach dem Bahnende). Die Kontrolle «70 % der Abhebefahrt bei halber Bahn» ist gute Praxis und keine Vorschrift.

## Türen, Scheiben und Regenschutz (Doors, Windows & Rain Protection)

`tueren/` (Seitentitel «Doors, Windows & Rain Protection», auf Englisch) zeigt Türen, Frachttüren, Cockpit- und Kabinenscheiben und den Regenschutz für das Fach 021 Airframe & Systems (Dejan, 22.12.2026). Reiter Lessons · Doors · Windows · Rain. Druckkabine, Notrutschen und Vereisung stehen in `druckkabine/`, `notfall/` und `vereisung/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/tueren](https://djsunji.github.io/3dshizzl/tueren/)

- Reiter Doors: alle Türen der A321neo mit Türseite des ECAM, durchsichtige Kabinentür mit Anschlägen, Griff und Druckregler, Restdruck, Tür ohne Sicherung (Alaska 1282), Frachttür mit Haken, Riegel und Vent Door samt grossem Modell, DC-10 mit einbrechendem Kabinenboden, Cockpittür bei Druckverlust
- Reiter Windows: Frontscheibe in Schichten zum Auseinanderziehen, Heizung mit Regler und Temperaturkurve, Vogelschlagversuch warm und kalt, Risse, Lichtbogen an der Heizung (Sichuan 8633), Einbau von innen oder aussen (BA 5390), Kabinenfenster mit drei Scheiben
- Reiter Rain: Anflug auf Piste 28 aus dem Cockpit der A321neo. Tropfen und Wasserfilm brechen das Bild, dazu Wischer links und rechts, Regenabweiser, wasserabweisender Belag, Warmluft und Scheibenheizung
- 29 Lektionen in vier Gruppen, je mit Watch, Try it, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `tueren/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Druckkräfte, Türweg, Frachttür, Heizung, Vogelschlag, Wischer, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` und `25-welt.js` Licht, Himmel, Vorfeld, Halle; `30-flugzeug.js` A321neo mit Türen und Scheibenebene; `35-tuer.js`; `40-fracht.js`; `45-scheiben.js`; `50-regen.js` Welt im Regen und Scheiben-Shader; `60-lektionen.js`; `65-tafeln.js` ECAM und Temperaturkurve; `70-start.js` Ansichten, Schilder, Bedienung).

```sh
node tueren/src/build.js
node tueren/src/pruefen.js
```

`build.js` fügt alles zu `tueren/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/` und die A321neo mit Kabine und Cockpit aus `a321neo/`. Für automatische Prüfungen gibt es `window.DOORS3D`: `DOORS3D.stop = true` hält die Schleife an, `DOORS3D.frame(now, dt)` zeichnet ein Bild.

### Hinweis

Lernmodell, nicht für Flugbetrieb oder Unterhalt. Türen nach CS 25.783 und AC 25.783-1A, Scheiben nach CS 25.775, Sicht im Regen nach CS 25.773, Restdruck und Druckwarnleuchte nach Airbus «Safety First», Regenschutz nach SKYbrary, Unfälle nach den Berichten von BEA, AAIB, NTSB und CAAC. Lehrwerte sind: Reibung an den Anschlägen und Kraft am Griff, Schichtdicken, Heiztemperaturen und Aufwärmzeit, Festigkeit der Zwischenschicht, klare Sicht in Prozent, Wischertempo und Verteilung des Regenabweisers. Das grosse Riegelmodell zeigt das Prinzip, nicht die Mechanik eines bestimmten Typs. Nicht auf einer Seite nachgeschlagen, sondern Allgemeinwissen: rund 700 ft beim Öffnen der Tür in Daegu.

## Betrieb, AOC und Sicherheitsmanagement (Operator, AOC & Safety Management)

`operator/` (Seitentitel «Operator, AOC & Safety Management», auf Englisch) zeigt, wer hinter einem Flug steht und wofür, für die Fächer 070 Operational Procedures und 010 Air Law (Dejan, 22.12.2026). Reiter Lessons · Airline · Manual · Commander · Safety.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/operator](https://djsunji.github.io/3dshizzl/operator/)

- Reiter Airline: aufgeschnittenes Gebäude der erfundenen «Ready Air» neben der A321neo, mit Accountable Manager, vier benannten Personen, Safety und Compliance samt Berichtslinien. Sechs Fälle zeigen Befunde der Behörde (Level 1 und 2), das AOC auf der Terrasse fällt um. Dazu vier Schranken (AOC, Aircraft, Area, Approvals): neun Flüge, auch Dry und Wet Lease, fünf Genehmigungen zum Einschalten
- Reiter Manual: vier Bücher A bis D zum Öffnen, Kapitel nach AMC3 ORO.MLR.100, zehn Fragen «Where is it?»
- Reiter Commander: sechs Entscheide am Flugzeug, dazu ein Flug mit zwei Bändern der Verantwortung und einem Notfall
- Reiter Safety: ein Beinahe-Unfall am Triebwerk, einmal gemeldet (Weg des Berichts bis zur neuen Haltelinie, mit Tageszähler für 72 Stunden, 30 Tage und 3 Monate) und einmal verschwiegen. Risikomatrix mit drei Gefahren und Massnahmen, vier Pfeiler des SMS
- 25 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `operator/src/`: `page.html` und `js/` (`05-rechnen.js` Posten, Schranken, Handbuch, Meldung und Matrix, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-flugzeug.js` A321neo und Treppe; `40-haus.js` Gebäude; `42-stand.js` Entscheide, Schlepper, Haltelinie; `45-studio.js` Schranken, Flug, Bücher, Matrix, Pfeiler; `50-ablauf.js` Leute, Meldung, Licht; `60-lektionen.js`; `70-start.js` Kameras und Bedienung).

```
node operator/src/build.js
node operator/src/pruefen.js
```

`build.js` fügt alles zu `operator/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/`, die A321neo mit Kabine aus `a321neo/`, Bild, Umland und Menschen aus `unfall/src/`, Papiere, Schilder und `base.css` aus `lufttuechtigkeit/src/` sowie Fahrzeugteile aus `geschaeftsmodelle/src/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.OPAPP`.

Schematisches Lernmodell, nicht für operative Zwecke. Regeln nach Verordnung (EU) Nr. 965/2012 (ORO.GEN, ORO.AOC, ORO.MLR, CAT.GEN.MPA, ARO.GEN), (EU) Nr. 376/2014, ICAO Annex 6 und 19. Die Risikomatrix folgt dem Muster aus ICAO Doc 9859; Betrieb, Leute, Ereignis, Tage und die Bewertung der drei Gefahren sind erfunden.

## ICAO und internationales Luftrecht (ICAO & International Air Law)

`luftrecht/` (Seitentitel «ICAO & International Air Law», auf Englisch) zeigt für das Fach 010 Air Law, wem der Himmel gehört und welches Abkommen wann gilt (Dejan, 22.12.2026). Reiter Lessons · World · Airspace · ICAO · Liability · Practice. Die neun Freiheiten der Luft stehen in `geschaeftsmodelle/`, die Signale beim Abfangen in `vorflug/`, die Unfalluntersuchung in `unfall/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/luftrecht](https://djsunji.github.io/3dshizzl/luftrecht/)

- Reiter World: Weltkugel mit antippbaren Staaten, eingefärbt nach ICAO, Rat, Transit- und Transportabkommen, Montréal 1999, EASA, EUROCONTROL und ECAC. Drei Flüge (Zürich–Boston und Zürich–Johannesburg mit A350-900, Sydney–Santiago mit 787-9) durch farbige Lufträume, die an den Grenzen als Wände stehen
- Reiter Airspace: massstäblicher Block mit zwei Staaten, 12 NM Küstenmeer und hoher See. Sechs Fälle: Grenzen, Linien- und Privatflug (Artikel 5 und 6), Staatsluftfahrzeug (F/A-18C), Abfangen (Artikel 3 bis), Straftat an Bord (Tokio 1963) mit den zwei Zeitbegriffen von «in flight», Schaden am Boden (Rom 1952)
- Reiter ICAO: Versammlung mit 193, Rat mit 40, Kommission mit 21 Plätzen. Ein Blatt Papier wandert in sieben Schritten vom Vorschlag zum Standard. Flugplatz mit 19 nummerierten Nadeln, eine je Annex
- Reiter Liability: gilt Montréal 1999 für dieses Ticket? Forderung und Zahlung als Münzstapel (1 Münze = 100 SZR), Grenzen von 1999, 2019 und 2024, Rechner für EG 261/2004
- 23 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage, dazu Übungsfragen mit Bild

### Bauen

Die Quellen liegen in `luftrecht/src/`: `page.html`, `base.css` und `js/` (`02-laender.js` Grenzen, erzeugt mit `werkzeug/laender.js`; `05-rechnen.js` Mitgliederlisten, Flugstrecken und Haftung, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne, Linien, Schilder; `30-globus.js`; `35-luftraum.js`; `40-saal.js`; `45-annexe.js`; `50-muenzen.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Werte, Bedienung).

```sh
node luftrecht/src/build.js
node luftrecht/src/pruefen.js
```

`build.js` fügt alles zu `luftrecht/index.html` zusammen und nimmt Rahmen und Flugzeug-Auszüge aus `gemeinsam/`, die Flugzeuge aus `a350-900/`, `b787-9/`, `a321neo/`, `fa-18c/` und `h145/` und die Cessna 172 aus `instrumente/`. Beim Öffnen lädt die Seite `navigationsglobus/earth.webp` und `gnss/earth-water.webp`. Für automatische Prüfungen gibt es `window.LAW`: `LAW.hold(true)` hält die Schleife an, `LAW.step(dt)` zeichnet ein Bild.

### Hinweis

Lernmodell, keine Rechtsberatung. Stand Dezember 2026. Nachgeschlagen: Chicagoer Abkommen, Rat mit 40 und Kommission mit 21 Mitgliedern seit 12. Juni 2026 und die vier neuen Ratsmitglieder vom 20. November 2026 (ICAO), Vertragsparteien des Transit- und Transportabkommens, Beträge von Montréal 1999 seit 28. Dezember 2024, Text von Tokio 1963 und Rom 1952, Reform der EG 261 (Verordnung (EU) 2026/2202, gilt ab 23. Oktober 2027). Viele Fragenkataloge nennen noch 36 Ratssitze, 19 Kommissionsmitglieder und die alten Beträge. Die Liste der Parteien von Montréal 1999 hat keinen Stichtag, einzelne neuere Beitritte können fehlen. Aus allgemeinem Lehrwissen ohne eigene Quelle: Wortlaut der Artikel 9, 16, 18, 29, 31, 33, 38, 84 und 90, Einzelheiten zu Den Haag, Montréal 1971 und Peking. Grenzen aus Natural Earth 1:50 Mio., vereinfacht, ohne Aussage zu strittigen Gebieten. Die Wände auf der Kugel sind stark überhöht, Flugzeuge vergrössert, die Strecken Grosskreise, der Block mit den Staaten A und B ist erfunden.

## Health & Toxic Hazards: Tauchen, Essen, Tropen, Giftstoffe

[`gesundheit/`](gesundheit/): interaktives 3D-Lernmodell zu Gesundheit und giftigen Stoffen für ATPL 040. Oberfläche auf Englisch mit den EASA-Begriffen. Herz, Blut, Gehör und G-Kräfte sind in [`koerper/`](koerper/), Hypoxie in [`druckkabine/`](druckkabine/), Alkohol und Medikamente in [`muedigkeit/`](muedigkeit/), Rauch und Evakuierung in [`notfall/`](notfall/).

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/gesundheit](https://djsunji.github.io/3dshizzl/gesundheit/)

- Reiter Diving: ein Block Meer mit Taucher, Boot und Cessna 172. Tiefe, Tauchzeit, Wartezeit und Flughöhe sind einstellbar, derselbe Lauf ist im Blutgefäss und im durchsichtigen Piloten zu sehen (Bends, Creeps, Chokes, Staggers). Auch ohne Tauchen bis 43 000 ft, mit Sauerstoff vor dem Steigen. Dazu eine Flasche zum Gesetz von Henry
- Reiter Food: Staphylokokken auf dem Crew-Essen unter der Lupe, nach Temperatur und Zeit, mit hitzefestem Gift. Danach ein achtstündiger Flug im Cockpit der A321neo mit gleichem oder verschiedenem Essen und vier Erregern
- Reiter Tropics: Anopheles und Aedes nach Tageszeit, Malaria in den roten Blutkörperchen über drei Wochen, Weltkugel mit Malaria und Gelbfieber, Tabelle mit sieben Krankheiten
- Reiter Toxic: neun Stoffe an der durchsichtigen A321neo zum Antippen, vier Wege in den Körper, Quecksilber auf Aluminium bis zum Riss, Dämpfe im Cockpit mit und ohne Masken
- 25 Lektionen in vier Gruppen, je mit Watch, Try it, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `gesundheit/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Stickstoff, Keime, Mücken, Malaria, Quecksilber, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `42-tauchen.js`; `44-keime.js`; `46-flugzeug.js` Besatzung und Gefahrenstellen; `48-tropen.js`; `49-laender.js` Ländergrenzen, erzeugt mit `laender-bauen.js`; `50-globus.js`; `52-gift.js`; `60-lektionen.js`; `70-start.js` Ansichten, Schilder, Bedienung).

```sh
node gesundheit/src/build.js
node gesundheit/src/pruefen.js
```

`build.js` fügt alles zu `gesundheit/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/`, den Piloten und das Blutgefäss aus `koerper/`, die A321neo aus `a321neo/` und die Cessna 172 aus `cessna-172/`. Für automatische Prüfungen gibt es `window.HEALTH3D`: `hold(true)` hält die Schleife an, `step(dt)` zeichnet ein Bild.

### Hinweis

Lernmodell, keine medizinische Beratung, **keine Tauchtabelle** und nicht für den Flugbetrieb. Nachgeschlagen: Wartezeiten nach dem Tauchen (EASA zu CAT.GEN.MPA.100, FAA AIM, Divers Alert Network), Dekompressionskrankheit (FAA-Broschüre), Beginn von Lebensmittelvergiftungen (CDC), Malaria, Gelbfieber, Dengue und Hepatitis A (WHO), Länder mit Malaria und Gelbfieber (WHO, Stand 2021), Ozon (CS-25.832), Lithiumbrand (FAA AC 120-80A), Quecksilber (ATSDR und US-Bericht ADA043160), Hydraulikflüssigkeit (Sicherheitsdatenblatt Skydrol PE-5). Lehrwerte sind: Menge und Ort der Blasen, Wachstum und Gift der Keime, Stechlust nach Uhrzeit, Fieberkurve, Zeiten bei Quecksilber und bei den Dämpfen im Cockpit. Aus Allgemeinwissen und nicht auf einer Quelle bestätigt: Cholera, Typhus, Hepatitis B, Tollwut, Mefloquin, Blausäure und Chlorwasserstoff aus brennendem Kunststoff, Regeln zum Crew-Essen im Betriebshandbuch. Der Stickstoff folgt sieben Gewebegruppen nach Bühlmann ZH-L16C. Ländergrenzen: Natural Earth.

## Luftmassen und Sicht (Air Masses & Visibility)

`luftmassen/` (Seitentitel «Air Masses & Visibility», auf Englisch) zeigt für 050 Meteorology, woher die Luft kommt, wie sie sich unterwegs ändert und was das für Wolken und Sicht heisst (Dejan, 22.12.2026). Fronten stehen in `wettersystem/`, Nebel und RVR in `nebel/`, die allgemeine Zirkulation in `zirkulation/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/luftmassen](https://djsunji.github.io/3dshizzl/luftmassen/)

- Reiter Journey: Karte von Kanada bis Russland und zur Sahara. Sechs Luftmassen (mA, mP, zurückkehrende mP, cP, mT, cT) ziehen nach Zürich, im Januar und im Juli. Eine Luftsäule zeigt Temperatur, Wärmefluss und Durchmischung, dazu Volumenwolken, Schnitt entlang des Wegs, Temperatur und Taupunkt über der Höhe
- Reiter Visibility: Seeland mit sechs schwarzen Tafeln von 1 bis 40 km. Polarluft, Tropikluft, trockener Dunst, feuchter Dunst, Staub, Rauch, Regen, Niesel und Schnee, mit Feuchte, Höhe der Dunstschicht und Niederschlagsrate. Blick vom Boden, von oben, aus der Cessna 172, senkrecht auf die Piste, im Anflug und vom Turm. Zwei Luftmassen nebeneinander mit Schieber
- Reiter METAR: Sicht in acht Richtungen einstellen, vorherrschende Sicht und Meldung ablesen
- 24 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage, dazu ein Quiz mit fünf Themen

### Bauen

Die Quellen liegen in `luftmassen/src/`: `page.html`, `base.css` und `js/` (`02-klima.js` ERA5-Klimawerte; `05-rechnen.js` Luftsäule, Sicht, Meldung und `06-fragen.js` Quiz, beide auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js`; `25-karte.js` Karte, Wege, Wolken, Säule, Schnitt; `40-sicht.js` Dunst, Himmel, Gelände, Tafeln, Niederschlag; `50-tafeln.js` Grafiken; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Ansichten, Schilder, Bedienung).

```sh
node luftmassen/src/build.js
node luftmassen/src/pruefen.js
```

`build.js` fügt alles zu `luftmassen/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/`, die Cessna 172 aus `cessna-172/` und die Höhen des Seelands aus `vogelschlag/`. Beim Öffnen lädt die Seite `karte.webp` und `karte-hoehe.webp` daneben und die Luftbilder aus `../vogelschlag/`. Karte und Klimawerte entstehen mit `werkzeug/karte.py` und `werkzeug/klima.py`. Für automatische Prüfungen gibt es `window.AIRM`: `window.AIRM_STOP = true` hält die Schleife an, `AIRM.frame(now, dt)` zeichnet ein Bild.

### Hinweis

Lernmodell, nicht für die Flugplanung. Jede Säule beginnt mit dem mittleren Profil ihres Quellgebiets (ERA5 1990 bis 2019, Januar und Juli) und trifft auf die mittleren Oberflächentemperaturen ihres Wegs. Das Modell rechnet Stunde für Stunde Wärme und Wasser von unten, Durchmischung und Wolken. Ein echter Tag weicht vom Mittel ab. Definition der Sicht nach ICAO Annex 3, Meldestufen nach den METAR-Regeln der WMO, VMC-Werte nach SERA.5001, Eigenschaften der Luftmassen nach Met Office und SKYbrary. Lehrwerte sind: Zugwege und Tempo, Teilchenmengen, Grenzen der Dunstschichten und die Sicht bei Regen, Niesel und Schnee. Höhen auf der Karte sind 84-mal überhöht, die Landschaft im Seeland ist massstäblich, der Flugplatz ist erfunden. Enthält veränderte Informationen des Copernicus Climate Change Service (ERA5). Karte: NASA Blue Marble, Terrain Tiles (AWS Open Data). Luftbild SWISSIMAGE © swisstopo.

## Kompass kompensieren und Magnetismus (Compass Swing & Magnetism)

`compass-swing/` (Seitentitel «Compass Swing & Magnetism», auf Englisch) zeigt für die Fächer 061 General Navigation und 022 Instrumentation, warum ein Kompass im Flugzeug falsch zeigt und wie man ihn kompensiert (Dejan, 22.12.2026). Reiter Lessons · Swing · Magnets · Practice. Drehfehler, Beschleunigungsfehler und Inklination stehen in `instrumente/`, das Erdmagnetfeld in hohen Breiten in `polar-grid/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/compass-swing](https://djsunji.github.io/3dshizzl/compass-swing/)

- Magnettisch: 315 kleine Kompassnadeln um einen Stabmagneten (hartes Eisen), einen Stab aus weichem Eisen, Aluminium oder einen Draht mit Strom
- Cessna 172 auf der Kompassrose: Erdfeld, P, Q und Kompass-Nord als Pfeile, die Deviation auf jedem Kurs als Band am Boden (aussen Ost, innen West), Eisenteile in der durchsichtigen Zelle, Blick auf Kompass und Deviationskarte
- Reiter Swing: von Hand drehen, ablesen, A, B und C ausrechnen, Schrauben stellen und das Ergebnis mit Karte prüfen, auch mit einem Flugzeug mit zufälligen Werten. Oder zwei ganze Abläufe ansehen: mit Koeffizienten und Kurs für Kurs (N und E ganz, S und W halb)
- Grosser Kompass mit den zwei Magnetpaaren der Kompensierung, Fluxvalve mit drei Schenkeln, Vermessung des Kompassplatzes mit Kabel, Halle, Stahlbeton und Schlepper
- 24 Lektionen in vier Gruppen, je mit Watch, Try it, «Exam tip» und Frage. Practice stellt Aufgaben mit immer neuen Zahlen

### Bauen

Die Quellen liegen in `compass-swing/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Felder, Deviation, Abläufe, Kompassplatz und Aufgaben, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-flugzeug.js` Cessna 172; `35-kompass.js` Kompass, Pfeile, Karte; `40-platz.js`; `45-tisch.js`; `48-flux.js`; `50-ablauf.js`; `60-lektionen.js`; `70-start.js` Kameras und Bedienung).

```sh
node compass-swing/src/build.js
node compass-swing/src/pruefen.js
```

`build.js` fügt alles zu `compass-swing/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/`, die Cessna 172 aus `cessna-172/` (mit `instrumente/src/c172-auszug.js`), Bild, Umland und Menschen aus `unfall/src/` und den Schlepper aus `geschaeftsmodelle/src/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.SWING`.

### Hinweis

Lernmodell, nicht für den Flugbetrieb oder den Unterhalt. Grenzwerte und Abläufe nach FAA AC 43-215, dem CASA-Bulletin zur Kompasskalibrierung, CAAS AC SAR-2, UK MAA RA 3521 und 14 CFR 25.1327. Lehrwerte sind: Grösse aller Störungen im Flugzeug, durch Funk und Kopfhörer, Stärke der Störquellen am Kompassplatz und ihr Abstand. Das Erdfeld ist ein Dipol mit magnetischer Breite.

## Triebwerksstart und Störungen (Engine Start & Malfunctions)

`triebwerksstart/` (Seitentitel «Engine Start & Malfunctions», auf Englisch) zeigt das Anlassen eines Strahltriebwerks und was dabei und im Flug schiefgehen kann, für das Fach 021 (Dejan, 22.12.2026). Vorbild ist das CFM LEAP-1A der A321neo. Das Modell ergänzt `leap-1a/` (Weg der Luft, normaler Start), `systeme-e195/` (Brandschutz als System) und `vulkanasche/` (Asche im Triebwerk). Reiter Lessons · Start · Oil · In flight.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/triebwerksstart](https://djsunji.github.io/3dshizzl/triebwerksstart/)

- Reiter Start: normaler Start, Heissstart, hängender Start, keine Zündung, N1 steht, kein Öldruck, Startventil bleibt offen, Schubrohrbrand, krummer Rotor. Automatisch (FADEC bricht ab) oder von Hand mit Master off, Dry crank, Starterluft und Feuerknopf. «Mystery start» mit unbekanntem Fehler
- Luftstarter im Schnitt mit Ventil, Turbine, Planetengetriebe, Klinkenkupplung und Sollbruchstelle, dazu der Weg der Kraft bis zum Hochdruckrotor
- Reiter Oil: Ölkreislauf auf eine Ebene ausgelegt, mit Pumpen, Überdruckventil, Filter mit Umgehung, Lager mit Labyrinthdichtungen, Magnetstopfen und Kühler. Acht Störungen
- Reiter In flight: Pumpen, Flammabriss mit Bereich zum Wiederanlassen, EGT über der Grenze, Vibration, festgefressenes Triebwerk und Triebwerksbrand mit zwei Löschflaschen. Flammen, Rauch und Nebel sind Volumen
- Triebwerksanzeige mit N1, EGT, N2, Treibstofffluss, Öl und Kurven bleibt immer sichtbar
- 24 Lektionen in vier Gruppen, je mit Watch, Try it, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `triebwerksstart/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `25-formen.js` und `28-bauteile.js` Formen und Strömungspfeile aus `turbolader/`; `30-triebwerk.js` Triebwerk mit Schnitt, Teilchen und Funken; `35-flammen.js` Flammen und Rauch; `40-oel.js` Ölkreislauf; `45-starter.js` Luftstarter; `60-lektionen.js`; `70-start.js` Kameras, Beschriftungen, Anzeige, Kurven, Bedienung). Das Triebwerk kommt aus `a321neo/leap1a-geo.js`.

```sh
node triebwerksstart/src/build.js
node triebwerksstart/src/pruefen.js
```

Für automatische Prüfungen gibt es `window.START3D`: `hold(true)` hält die Bildschleife an, `step(dt)` rechnet ein Bild, `openLesson(k)`, `act(code)` und `setTime(t)` bedienen das Modell.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Aus dem EASA-Kennblatt E.110: Grenzen für EGT, Öltemperatur und Öldruck. Aus einer Wartungsübersicht zum LEAP-1A (keine amtliche Quelle): Schritte des Starts in % N2, Grenzen des Starters, Wartezeiten. Vorgehen bei Störungen nach dem FAA-Lehrtext zu Triebwerksstörungen und Airbus «Safety First». Lehrwerte sind alle Kurven über der Zeit, Leerlaufdrehzahlen, Schwingungswerte, Ölmenge, Öldruck im Betrieb und die Grenzen zum Wiederanlassen. Das Startventil schliesst hier bei 63 % N2, in `leap-1a/` bei 60 %. Der Ölkreislauf ist ausgelegt, der Luftstarter vergrössert, der krumme Rotor stark übertrieben. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Wirbelring und Rotorgrenzen (Vortex Ring & Rotor Limits)

`rotorgrenzen/` (Seitentitel «Vortex Ring & Rotor Limits», auf Englisch) zeigt, wie ein Hubschrauber in den eigenen Abwind sinkt und wie man wieder herauskommt, dazu die weiteren Grenzen des Rotors, für das Fach 082 Principles of Flight Helicopter (Dejan, 22.12.2026). Reiter Lessons · Fly · Practice. Die Flugleistungen stehen in `helikopter-leistung/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/rotorgrenzen](https://djsunji.github.io/3dshizzl/rotorgrenzen/)

- Luftströmung um den Rotor als Teilchen: Abwind blau, Luft von unten hell, Luft, die ein zweites Mal durch den Rotor geht, orange. Dazu die Randwirbel als Ringe, als Schnitt oder rundherum
- Wirbelring mit fünf Reaktionen: nichts tun, mehr Kollektiv, Cyclic nach vorn, Vuichard, Autorotation. Der Höhenverlust kommt aus der Rechnung
- Ungewolltes Gieren (LTE) über einer Stadt, mit den drei Windsektoren und der Strömung am Heckrotor, mit der R44 und gespiegelt mit der H125
- Anstellwinkel und Machzahl auf der Rotorscheibe, Strömungsabriss am rücklaufenden Blatt, VNE nach Höhe und Masse
- Low-g und Mast Bumping mit Blick auf den Rotorkopf, zu tiefe Rotordrehzahl, dynamisches Überrollen
- Selber fliegen mit Tasten oder zwei Knüppeln auf dem Handy, mit demselben Rechenkern
- 22 Lektionen in vier Gruppen; Übung «Decide» (die Störung kommt im Flug, der erste Griff zählt), Regeln und Rechnen mit Zufallswerten

### Bauen

Die Quellen liegen in `rotorgrenzen/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-heli.js`; `40-stroemung.js` Luftteilchen und Wirbel; `42-zeichen.js` Windsektoren, Kräfte, Scheibe, Schilder; `50-diagramme.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Bedienung, selber fliegen).

```sh
node rotorgrenzen/src/build.js
node rotorgrenzen/src/pruefen.js
```

`build.js` fügt alles zu `rotorgrenzen/index.html` zusammen. Szene, Schauplätze und Wolken kommen aus `helikopter-leistung/src/js/` und `circling/src/js/`, der Rahmen aus `gemeinsam/`, R44 und H125 schneidet `gemeinsam/heli-auszug.js` aus den Quellen von `r44/` und `h125/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.ROTG`: `window.ROTG_STOP = true` vor dem Laden hält die Schleife an, `ROTG.advance(s)` und `ROTG.render(now, dt)` rechnen und zeichnen ein Bild.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Verfahren und Windsektoren nach FAA AC 90-95 und Helicopter Flying Handbook, Airbus Helicopters Safety Information Notices 3123, 3297 und 3463 und den Safety Notices von Robinson; Wirbelring nach Johnson (NASA TP-2005-213477). Lehrwerte aus der eigenen Rechnung sind: Höhenverluste, Sinkraten, Gierraten, Grenzfahrten, kritische Winkel und Leistungen. Sie sind keine Angaben aus dem Flughandbuch der R44 oder H125. Die Übungen sind so eingestellt, dass die Grenze sicher erreicht wird. Die Strömung ist vereinfacht und deutlicher gezeichnet als in Wirklichkeit. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Flughafenfeuerwehr (Rescue & Fire Fighting)

`feuerwehr/` (Seitentitel «Rescue & Fire Fighting», auf Englisch) zeigt den Rettungs- und Feuerwehrdienst am Flughafen für die Fächer 010 Air Law und 070 Operational Procedures: Eingreifzeit, Kategorien, Löschmittel, heisse Bremsen und Handzeichen (Dejan, 22.12.2026). Reiter Lessons · Response · Category · Agents · Signals. Rauch in der Kabine und die Räumung selbst stehen in `notfall/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/feuerwehr](https://djsunji.github.io/3dshizzl/feuerwehr/)

- Reiter Response: Eine A321neo brennt auf der Piste, zwei Löschfahrzeuge rücken aus. Lage der Wache, Unfallort, Zeit bis zum Ausrücken, Nebel, Schnee und Wind sind wählbar. Die Uhr läuft vom ersten Alarm bis zum ersten Schaum, dazu die Kurve der Eingreifzeit über der ganzen Piste mit 2 und 3 Minuten
- Reiter Category: sechs echte Flugzeuge von der Cessna 172 bis zum A380 mit Länge, Rumpfbreite, kritischer Fläche, Wassermenge als Würfel in wahrer Grösse und Fahrzeugen. Dazu weniger als 700 Bewegungen, reine Frachtflüge und die Frage, welche Kategorie ein Flug am Ziel oder Ausweichplatz braucht
- Reiter Agents: Wanne mit Kerosin auf Wasser, im Schnitt sichtbar. Schaum, Pulver, beides, CO₂ oder Wasserstrahl. Dazu die heisse oder brennende Bremse mit sicheren und gefährlichen Sektoren
- Reiter Signals: vier Handzeichen der Feuerwehr an die Piloten, auch als Übung
- 22 Lektionen in sechs Gruppen, je mit Watch, Try it, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `feuerwehr/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Kategorie, Wassermengen, Fahrt, Löschen, Bremstemperatur, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bild, Himmel, Volumen für Feuer, Rauch, Pulver, Nebel und Wolken; `25-welt.js` Flugplatz, Bäume, Strahlen, Schaumteppich; `26-fahrzeug.js` Löschfahrzeug; `27-wache.js` Feuerwache; `30-flugzeug.js` A321neo mit Rutschen, Flotte, Menschen; `40-ablauf.js` Abläufe und Schilder; `60-lektionen.js`; `70-start.js` Kameras, Grafiken, Bedienung).

```sh
node feuerwehr/src/build.js
node feuerwehr/src/pruefen.js
```

`build.js` holt die Flugzeuge aus ihren Ordnern und Rahmen und Volumenwolken aus `gemeinsam/`. `pruefen.js` prüft Rechnung, Regeln und die Zahlen in den Fragen ohne Browser. `window.RFF` dient automatischen Prüfungen.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Flugplatz, Wache und Löschfahrzeuge sind erfunden. Kategorien, Eingreifzeit und Regeln zu Bewegungen und Fracht nach EASA ADR.OPS.B.010 (AMC und GM), Mengen nach der Tabelle von ICAO Annex 14, Planungswerte nach ICAO Annex 6 (gelesen in CAAS AC 121-2-8), Handzeichen nach IFALPA, Bremsbrände nach SKYbrary. Lehrwerte sind: Wachstum des Feuers, Ausbreitung des Schaums, Zeit bis zum Ausrücken, Fahrleistung, Bremstemperaturen und die Breite der Sektoren. Nebel ist dünner gezeichnet als in Wirklichkeit. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.

## Warnsysteme (Warning Systems)

`warnsysteme/` (Seitentitel «Warning Systems», auf Englisch) zeigt für das Fach 022 Instrumentation, wie ein Verkehrsflugzeug warnt: Lichter, Töne, Stimmen und Meldungen im Cockpit der A321neo, und welche Warnung zuerst kommt (Dejan, 22.12.2026). Reiter Lessons · Situations · Take‑off · Priority · Phases. TCAS, die Bildschirme selbst und die Steuergesetze stehen in `tcas/`, `cockpit-systeme/` und `fly-by-wire/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/warnsysteme](https://djsunji.github.io/3dshizzl/warnsysteme/)

- Reiter Situations: Overspeed, Stall im Alternate law und im Normal law, Fahrwerk nicht ausgefahren, Höhenwarnung, Triebwerkbrand, Kabinenhöhe, Hydraulik und Generator als laufende Flüge. Tasten MASTER WARN, MASTER CAUT, CLR, RCL, STS und EMER CANC im Bild oder direkt im Cockpit. Dazu ein Prüfstand mit Flapper switch, Stick shaker und Stick pusher
- Reiter Take‑off: Klappen, Speed brake, Trimmung und Parkbremse falsch stellen, mit T.O CONFIG prüfen oder Startschub setzen, auch mit totem Warnsystem wie in Madrid 2008
- Reiter Priority: mehrere Warnungen zugleich einschalten, zu hören ist immer nur die wichtigste
- Reiter Phases: ein ganzer Flug mit den zehn Flugphasen des Warnrechners. Störung und Phase wählen und sehen, ob die Meldung gleich kommt oder zurückgehalten wird
- 24 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage. Die Töne sind zu Beginn aus und lassen sich mit dem Lautsprecher einschalten

### Bauen

Die Quellen liegen in `warnsysteme/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Flugmechanik, Warnlogik, Reihenfolge, Flugphasen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` und `25-welt.js` Licht, Himmel, Boden, Wolken; `30-flugzeug.js` A321neo mit Cockpit, Lampen, Tasten und Signalwegen; `35-pruefstand.js`; `40-anzeigen.js` Bildschirme und Töne; `50-ablauf.js` Abläufe; `55-phasen.js` Flugphasen; `60-lektionen.js`; `70-start.js` Ansichten, Bedienung).

```sh
node warnsysteme/src/build.js
node warnsysteme/src/pruefen.js
```

`build.js` fügt alles zu `warnsysteme/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/` und die A321neo aus `a321neo/`. Für automatische Prüfungen gibt es `window.WARN`: `window.__stop = true` hält die Schleife an, `WARN.frame(now, dt)` zeichnet ein Bild, `WARN.step(s)` rechnet weiter.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Alarmstufen nach FAA AC 25.1322-1, Stall- und Startwarnung nach 14 CFR 25.207 und 25.703, Overspeed, Vorrang und Flugphasen nach Airbus «Safety First» und A320-Unterlagen. Lehrwerte sind: Warnwinkel, Fluggeschwindigkeiten beim Überziehen, erlaubter Trimmbereich, Höhenwarnung 750 ft vor der gewählten Höhe, die Reihenfolge unterhalb von TCAS, die Sperren einzelner Meldungen und der gekürzte Wortlaut der Checklisten. Die Töne sind nachgebildet, keine Originalaufnahmen.

## Lizenzen und Dienstzeiten (Licences & Flight Time Limits)

`lizenzen/` (Seitentitel «Licences & Flight Time Limits», auf Englisch) zeigt Lizenzen, Ratings, Medicals und Dienstzeiten als Laufbahn eines Piloten für die Fächer 010 Air Law und 070 Operational Procedures (Dejan, 22.12.2026). Reiter Lessons · Career · Validity · Duty · Practice. Schlaf, Müdigkeit und Jetlag stehen in `muedigkeit/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/lizenzen](https://djsunji.github.io/3dshizzl/lizenzen/)

- Reiter Career: bemalte Bahn auf dem Vorfeld vom ersten Alleinflug mit 16 bis zum Privatflug mit 70. Zehn Stationen mit Cessna 172, DA42, Dash 8-400, A321neo und 777-9, Schranke bei 65. Dazu sechs Glasröhren für die 1500 Stunden der ATPL
- Reiter Validity: sechs Karten vor dem Flugzeug (Lizenz, Rating, Medical, Übung, Alter, Fitness), die umfallen, wenn etwas fehlt. Zeitbänder für Medicals nach Alter, zwei Airline-Jahre mit allen Checks, zu früh und zu spät verlängern
- Reiter Duty: Flugdienst auf einer 24-Stunden-Uhr mit Grenze, Ermessen des Kommandanten, Bereitschaft, geteiltem Dienst, verstärkter Besatzung und Ruhezeit, mit eigenem Tag zum Einstellen. Dienstplan über 42 Tage mit rollenden Fenstern, zwei Jahre Flugzeit
- Reiter Practice: 14 Situationen zum Entscheiden
- 27 Lektionen in vier Gruppen, je mit Watch, Try it, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `lizenzen/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` alle Regeln und Rechnungen, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-flotte.js` Flugzeuge; `40-karriere.js` Bahn, Schilder, Karten; `44-studio.js` Zeitbänder und Röhren; `48-uhr.js` Uhr und Dienstplan; `50-ablauf.js` Sichtbarkeit, Leute, Licht; `60-lektionen.js`; `70-start.js` Ansichten, Beschriftungen, Bedienung).

```sh
node lizenzen/src/build.js
node lizenzen/src/pruefen.js
```

`build.js` fügt alles zu `lizenzen/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/`, Vorfeld, Himmel und Leute aus `unfall/` und die Flugzeuge aus ihren Ordnern. Neu dafür ist `da42/src/da42-auszug.js`, das die DA42 auch anderen Modellen gibt. Für automatische Prüfungen gibt es `window.LICAPP`: `LICAPP_STOP = true` vor dem Laden hält die Schleife an, `LICAPP.frame(t)` zeichnet ein Bild.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Es gelten die Verordnung, das Handbuch und das genehmigte Dienstzeitenschema des Betreibers. Zahlen nach Part-FCL und Part-MED (EU 1178/2011), Subpart FTL und ORO.FC (EU 965/2012) und CS-FTL.1 für akklimatisierte Besatzungen im Linien- und Charterverkehr. Lufttaxi, Ambulanzflug und Betrieb mit einem Piloten haben eigene Regeln. Die Laufbahn, die Stunden pro Monat und die Dienstpläne sind erfunden, die Abstände auf der Bahn nicht massstäblich.

## Local Winds & Turbulence

`lokalwinde/` (Seitentitel «Local Winds & Turbulence», auf Englisch) zeigt die örtlichen Winde und die Turbulenz in Bodennähe über einen Sommertag für das Fach 050 Meteorology (Dejan, 22.12.2026). Reiter Lessons · Day · Fly · Practice. Leewellen und Rotoren stehen in `foehn/`, Bise und Kanalwinde in `bise/`, Schichtung und Wolken in `atmosphaere/`, CAT in `hoehenwind/`, das Fliegen im Tal in `gebirgsflug/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/lokalwinde](https://djsunji.github.io/3dshizzl/lokalwinde/)

- Eine erfundene Küste mit Flugplatz 09/27, Ebene, Tal und Bergen. Uhrzeit frei wählbar oder laufend: Sonne, Temperaturen, Wind, Wolken und Nebel folgen der Zeit
- Küste: Land- und Seewind im Schnitt mit Druckflächen und Rückstrom, Seewindfront mit Quellwolken, Pistenwechsel, Drehung durch die Corioliskraft, Einfluss des allgemeinen Winds
- Berge: Hangaufwind und Hangabwind, Talwind und Bergwind, Kaltluftsee mit Talnebel, Düse in der Talenge
- Boden: Thermikquellen, Wolkenbasis aus dem Spread, Windprofil am Tag und in der Nacht mit Low-Level-Jet, Wirbel hinter den Hallen, Böe und Squall im METAR
- Reiter Fly: fünf Flüge mit der Cessna 172 (Ebene, Seewindfront, Anflug hinter den Hallen, Start in der Dämmerung, Turbulenzstufen) mit Streifen des Lastvielfachen; Höhe, Geschwindigkeit, Uhrzeit und Stärke wählbar
- 26 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage, dazu Übungsfragen nach Thema

### Bauen

Die Quellen liegen in `lokalwinde/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Tagesgang, Winde, Thermik, Wirbel, Flüge und Fragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Licht über Tag und Nacht; `24-natur.js` bis `27-baeume.js` Gelände, Meer, Flugplatz, Bäume; `30-objekte.js` Cessna 172, Windsäcke, Boote; `35-wolken.js` Volumenwolken und Nebel; `40-wind.js` Luftteilchen, Schnitt, Druckflächen, Front, Windprofil; `45-tafel.js` Tageskurve und Laststreifen; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Ansichten, Schilder, Bedienung).

```sh
node lokalwinde/src/build.js
node lokalwinde/src/pruefen.js
```

`build.js` fügt alles zu `lokalwinde/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/` und die Cessna 172 über den Auszug aus `instrumente/`. Für automatische Prüfungen gibt es `window.LOWI`; `window.LOWI_STOP = true` hält die Schleife an, `LOWI.frame(dt)` zeichnet ein Bild.

### Hinweis

Lernmodell, nicht für die Navigation. Landschaft und Tag sind erfunden, die Winde sind ein Lehrmodell mit typischen Werten: Seewind 10 bis 15 kt und 1,000 bis 3,000 ft dick, Landwind um 5 kt, Talwind 10 bis 15 kt (Bureau of Meteorology, EUMeTrain, NWCG), Low-Level-Jet 20 bis 50 kt (Flight Safety Foundation), Turbulenzstufen nach ICAO (mässig 0.5 bis 1.0 g, stark über 1.0 g), Abstand von Gebäuden 35-mal die Höhe (NASF Guideline B). Uhrzeiten, Reichweite der Front, Böenfaktor und die Stärke der Turbulenz auf den Flügen sind Lehrwerte. Höhen sind doppelt so hoch gezeichnet, nur am Flugplatz stimmt in Bodennähe der Massstab. Die Neigung der Druckflächen ist stark übertrieben.

## Hochauftriebshilfen (High-Lift Devices)

`hochauftrieb/` (Seitentitel «High-Lift Devices», auf Englisch) zeigt Klappen, Vorflügel und Krueger-Klappen im Windkanal und am Flugzeug für das Fach 081 Principles of Flight, mit Bezügen zu 021 und 032 (Dejan, 22.12.2026). Reiter Lessons · Section · Aircraft · Operation. Grenzschicht und Überziehen im Einzelnen stehen in `grenzschicht/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/hochauftrieb](https://djsunji.github.io/3dshizzl/hochauftrieb/)

- Reiter Section: Flügelschnitt zum Zusammenstellen im Windkanal. Fünf Klappenarten (Plain, Split, Slotted, Fowler, Double-slotted) und drei Vorderkanten (Slat, Krueger, Droop nose), stufenlos ausfahrbar. Berechnete Stromlinien um alle Teile, Luft durch die Schlitze in Türkis, abgelöste Strömung in Rot, dazu Druckbild, Wollfäden und Pfeile für Auftrieb und Widerstand
- Reiter Aircraft: A321neo, Boeing 747-8 und Cessna 172 mit allen Klappenstufen, Fluglage, Überziehgeschwindigkeit und VFE
- Reiter Operation: Anflug Stufe für Stufe, Einfahren nach dem Start, zu frühes Einfahren mit Strömungsabriss, unsymmetrische Klappen mit und ohne Wing Tip Brakes, Klappenwahl für den Start
- 24 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `hochauftrieb/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` und `25-welt.js` Bühne, Himmel, Wolken; `30-kanal.js` Windkanal; `40-profil.js` Flügelschnitt und Strömung; `50-flugzeuge.js`; `60-lektionen.js`; `65-tafeln.js` Diagramme; `70-start.js` Ansichten, Schilder, Bedienung).

```sh
node hochauftrieb/src/build.js
node hochauftrieb/src/pruefen.js
```

`build.js` fügt alles zu `hochauftrieb/index.html` zusammen und nimmt Rahmen, Volumenwolken und Flugzeug-Auszüge aus `gemeinsam/` sowie die drei Flugzeuge aus ihren Ordnern. Für automatische Prüfungen gibt es `window.HLD`; mit `window.HLD_STOP = true` vor dem Laden steht die Schleife still.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Die Stromlinien kommen aus einem reibungsfreien Panelverfahren, die Ablösung ist vereinfacht. Beiwerte, kritische Winkel, Widerstände, Überziehgeschwindigkeiten, Rollstrecken und Steiggradienten sind gerundete Lehrwerte, die Zunahme von CLmax lehnt sich an Lehrbuchwerte an. Klappenwinkel und VFE der Flugzeuge sind nicht mit einem Handbuch abgeglichen.

## Woher der Auftrieb kommt (Where Lift Comes From)

`auftrieb/` (Seitentitel «Where Lift Comes From», auf Englisch) erklärt Kontinuität, Bernoulli, Druckverteilung und Zirkulation für das Fach 081 Principles of Flight (Dejan, 22.12.2026). Reiter Lessons · Tube · Wing · Vortex · Flight. Grenzschicht und Strömungsabriss stehen in `grenzschicht/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/auftrieb](https://djsunji.github.io/3dshizzl/auftrieb/)

- Reiter Tube: Venturirohr aus Glas mit Luftpaketen gleichen Volumens, Wassersäulen für den statischen Druck, Pitotrohr und den Druckkräften auf ein Paket
- Reiter Wing: Profil im Windkanal (Cessna 172, symmetrisch, stärker gewölbt, auf dem Rücken) mit gerechneten Stromlinien, Rauchwölkchen, Druckpfeilen und Druckfarben, Druckpunkt und Neutralpunkt, Druckverlauf und Auftriebskurve
- Reiter Vortex: drehender Zylinder, Flügel mit einstellbarer Zirkulation und Kutta-Bedingung, Schleppversuch im Wasser mit Anfahr- und Stoppwirbel
- Reiter Flight: Cessna 172 über einer Nebelschicht, erfasste Luft, Abwind und Graben im Nebel, Anstellwinkel nach Geschwindigkeit, Höhe und Masse
- 26 Lektionen in vier Gruppen, je mit Watch, Try it, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `auftrieb/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `30-kanal.js` Windkanal; `35-rohr.js` Venturirohr; `40-profil.js` Profil und Zylinder; `45-schlepp.js` Schleppversuch; `50-flug.js` Cessna und Nebel; `60-lektionen.js`; `65-tafeln.js` Grafiken; `70-start.js` Kameras und Bedienung).

```sh
node auftrieb/src/build.js
node auftrieb/src/pruefen.js
```

`build.js` fügt alles zu `auftrieb/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/` und die Cessna 172 aus dem Repo. Für automatische Prüfungen gibt es `window.LIFT`: `LIFT.HOLD.on = true` hält die Schleife an, `LIFT.frame(dt, n)` zeichnet n Schritte.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Rohr, Profil und Zylinder rechnen mit Luft ohne Reibung (Panelverfahren), deshalb gibt es dort keinen Strömungsabriss und etwas mehr Auftrieb als in Wirklichkeit. Alles läuft in Zeitlupe. Lehrwerte sind die Auftriebskurve der Cessna 172 (Anstieg 4,6 je Radiant, Nullauftrieb bei −2,1°, grösster Beiwert 1,53), der Durchmesser der erfassten Luft und die Tiefe des Grabens im Nebel.

## Kurvenflug (Turning Flight)

`kurvenflug/` (Seitentitel «Turning Flight», auf Englisch) zeigt, warum und wie ein Flugzeug kurvt, für das Fach 081 Principles of Flight (Dejan, 22.12.2026). Eine Cessna 172, die A321neo und die F/A-18C fliegen über der Orbe-Ebene, alles wird laufend gerechnet. Das V-n-Diagramm selbst steht in `flugbereich/`, die Ruder und das negative Wendemoment in `steuerung/`. Reiter Lessons · Turn lab · Fly · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/kurvenflug](https://djsunji.github.io/3dshizzl/kurvenflug/)

- 23 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage: Kräfte und Lastvielfaches, Radius und Drehrate, Slip und Skid, Steil-, Steig- und Sinkkurven, Grenzen
- Vergleiche nebeneinander: gleiche Fahrt mit verschiedener Querlage, gleiche Querlage mit verschiedener Fahrt, Rate one, Masse, Höhe, Kurven im Wind, früh oder erst am Wegpunkt eindrehen
- Turn lab: Flugzeug, Querlage, Fahrt, Höhe, Seitenruder und Wind einstellen oder im Diagramm der Drehrate einen Punkt antippen
- Fly: die Cessna selbst fliegen, mit Aufgaben (Steilkurve 45°, Kurve in 2 Minuten) und Auswertung
- Practice: Fragen gemischt oder nach Thema, mit passender Kurve im Bild
- Ansichten: Übersicht, Karte, von hinten, vorne, seitlich, oben und aus dem Cockpit der Cessna

### Bauen

Die Quellen liegen in `kurvenflug/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Flugphysik und Fragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-flieger.js` Flugzeuge und Instrumente; `35-wolken.js` Volumenwolken; `40-kraefte.js` Pfeile, Kreise, Spuren; `45-anzeigen.js` Anzeigen und Diagramm; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Schilder, Bedienung).

```sh
node kurvenflug/src/build.js
node kurvenflug/src/pruefen.js
```

`build.js` fügt alles zu `kurvenflug/index.html` zusammen und nimmt Rahmen, Volumenwolken und den Flugzeug-Auszug aus `gemeinsam/`, Gelände und Bühne aus `notlandung/src/` und die drei Flugzeuge aus ihren Ordnern. Nach Änderungen dort neu bauen. Beim Öffnen lädt die Seite das Gelände `notlandung/orbe-*`. Für automatische Prüfungen gibt es `window.TURN`; `window.TURN_STOP = true` vor dem Laden hält die Schleife an.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Radius, Drehrate, Lastvielfaches und wahre Fahrt folgen den Formeln und der Standardatmosphäre. Lehrwerte sind: Widerstand, Schub, Seitenkraft, Rollgeschwindigkeiten, Masse und Überziehgeschwindigkeit von A321neo und F/A-18C sowie das Abkippen nach dem Strömungsabriss. Die Seitenkraft und der Unterschied zwischen den Flügelspitzen sind vergrössert gezeichnet, das steht im Text der Lektion. Luftbild SWISSIMAGE © swisstopo.

## Cargo Loading & Floor Limits: Fracht, Bodenbelastung und Verzurren (031)

Wie Fracht in den vorderen Frachtraum einer Boeing 777-9 kommt, was der Boden trägt und wie viele Gurte eine Kiste hält. Schwerpunkt und Trimmung stehen in `beladung/`, gefährliche Güter in `gefahrgut/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/fracht](https://djsunji.github.io/3dshizzl/fracht/)

- Reiter ULDs: loses Gepäck, LD3, LD6, PAG und PMC auf dem Vorfeld, gefüllt mit Blumen, Paketen, Früchten oder Maschinenteilen. Man sieht, ob zuerst das Volumen oder die Masse voll ist
- Reiter Hold: aufgeschnittener Frachtraum mit Rollen und Sperren. Hubwagen und Tor beladen ihn Reihe für Reihe, Säulen unter dem Rumpf zeigen die Streckenlast. Eigene Ladung zusammenstellen, und ein Startlauf mit offener Sperre, bei dem drei Reihen nach hinten rollen
- Reiter Floor: Kiste auf einem Stück Frachtraumboden mit Bodenlast und Streckenlast, drehen und Bohlen längs oder quer unterlegen
- Reiter Straps: Kiste mit Gurten, Winkel und Zahl einstellen, Versuch nach vorn, hinten, seitlich und oben. Reichen die Gurte nicht, reissen sie
- Reiter Practice: zehn Arten von Prüfungsrechnungen mit immer neuen Zahlen
- 22 Lektionen in vier Gruppen, je mit Watch, Try it, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `fracht/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Ladeeinheiten, Bodenlast, Frachtraum, Gurte und Aufgaben, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-flugzeug.js` 777-9 mit Schnitt; `35-ladung.js` Container und Paletten; `40-frachtraum.js`; `45-boden.js`; `50-ablauf.js` Leute und Licht; `60-lektionen.js`; `70-start.js` Ansichten, Schilder, Bedienung).

```sh
node fracht/src/build.js
node fracht/src/pruefen.js
```

`build.js` fügt alles zu `fracht/index.html` zusammen und nimmt den Rahmen und den Flugzeug-Auszug aus `gemeinsam/`, die Boeing 777-9 aus `b777-9/`, Licht, Vorfeld und Leute aus `unfall/` und Bauteile vom Vorfeld aus `geschaeftsmodelle/`. Für automatische Prüfungen gibt es `window.CARGO`: `CARGO.frame(t)` zeichnet genau ein Bild und hält die Schleife an.

### Hinweis

Lernmodell, nicht für Flugbetrieb. Nach Boeing: Masse und Türen der Container und Paletten LD3, LD6 und PAG, 26 LD3 und das Tor von 2,69 × 1,70 m im vorderen Frachtraum der 777-9. 9 g nach vorn nach CS 25.561, Bagram 2013 nach NTSB und FAA. Lehrwerte sind: Streckenlast 2100 kg/m, Grenze des Frachtraums 40 820 kg, 1,5 g und 3 g für den unteren Frachtraum, Dichten der Güter, Gewicht der Bohlen und die Bewegung nach dem Reissen. Die Bodenlast von 732 kg/m² (68 kg/ft²) ist ein üblicher Wert, nicht der einer bestimmten Maschine.

## Zeit, Sonnenaufgang und Dämmerung (Time, Sunrise & Twilight)

`zeit/` (Seitentitel «Time, Sunrise & Twilight», auf Englisch) zeigt UTC, Ortszeit, Zeitzonen, Datumsgrenze, Jahreszeiten, Auf- und Untergang und die Dämmerung an der drehenden Erde, für das Fach 061 General Navigation (Dejan, 22.12.2026). Reiter Lessons · Time · Sun · Year · Flight · Practice. Navigation auf der Kugel steht in `navigationsglobus/`, Jetlag und Müdigkeit im Modell dazu.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/zeit](https://djsunji.github.io/3dshizzl/zeit/)

- Reiter Time: Blick auf den Nordpol mit einem 24-Stunden-Ring aus Ortszeit (LMT), echte Zeitzonen mit Sommerzeit, Karte der Kalendertage und Datumsgrenze. Ort wählen oder auf die Erde tippen, die Umrechnung steht Schritt für Schritt daneben
- Reiter Sun: Tag, bürgerliche, nautische und astronomische Dämmerung als Bänder auf der Erde, als gläserne Himmelskuppel und vom Boden neben einer Cessna 172. Zeiten für jeden Ort und Tag, Jahresdiagramm und Tafel wie im Almanach
- Reiter Year: Umlaufbahn mit Neigung der Achse, Perihel und Aphel, Sternentag und Sonnentag, Zeitgleichung und Deklination
- Reiter Flight: Concorde London–New York (die Sonne geht im Westen auf), A350-900 Boston–Zürich (kurze Nacht), 787-9 Auckland–Honolulu und zurück über die Datumsgrenze
- Reiter Practice: Prüfungsaufgaben in sieben Arten mit immer neuen Zahlen und Lösungsweg
- 26 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `zeit/src/`: `page.html`, `base.css` und `js/` (`02-zonen.js` Zeitzonen, Orte und Datumsgrenze; `05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Erde und Linien; `25-uhr.js` Ring und Schilder; `30-umlauf.js` Umlaufbahn; `35-himmel.js` Kuppel und Horizont; `40-flug.js` Flugzeuge und Strecken; `45-tafel.js` Kurven; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras und Bedienung).

```sh
node zeit/src/build.js
node zeit/src/pruefen.js
```

`build.js` fügt alles zu `zeit/index.html` zusammen und nimmt den Rahmen und die Flugzeug-Auszüge aus `gemeinsam/` (neu: `concorde-auszug.js`), dazu Concorde, A350-900, 787-9 und Cessna 172. `src/werkzeug/zonen.py` macht aus den Zonengrenzen die Karte `zonen.png` und `02-zonen.js`; das ist nur nötig, wenn sich Zeitzonen ändern. Beim Öffnen lädt die Seite Bilder aus `navigationsglobus/` und `gnss/`. Für automatische Prüfungen gibt es `window.ZEIT`.

### Hinweis

Lernmodell, nicht für den Flugbetrieb; amtlich sind AIP und Almanach. Alle Zeiten gelten für das Jahr 2027. Sonnenstand nach Meeus, verglichen mit PyEphem auf rund eine Minute. Auf- und Untergang für den oberen Sonnenrand bei freiem Horizont auf Meereshöhe, FL 390 ohne Refraktion auf dem längeren Lichtweg. Zeitzonen nach IANA tzdata 2026f, Grenzen aus [timezone-boundary-builder](https://github.com/evansiroky/timezone-boundary-builder) (© OpenStreetMap-Mitwirkende, ODbL). Flüge auf dem Grosskreis mit fester Geschwindigkeit und gerundeten Zeiten, keine echten Flugpläne. Im Bild Sternentag/Sonnentag ist der Schritt auf der Bahn mit 24° statt 1° gezeichnet, Grössen und Abstände im Sonnensystem sind nicht massstäblich.

## Widerrechtliche Eingriffe und Security (Unlawful Interference & Security)

`sicherheit/` (Seitentitel «Unlawful Interference & Security», auf Englisch) zeigt Security aus der Sicht der Crew nach den öffentlichen ICAO- und EASA-Regeln für die Fächer 010 Air Law und 070 Operational Procedures (Dejan, 22.12.2026). Reiter Lessons · Cabin · Flight · Airport.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/sicherheit](https://djsunji.github.io/3dshizzl/sicherheit/)

- Reiter Cabin: aufgeschnittene A321neo mit Menschen an Bord. Cockpittür (anrufen, schauen, öffnen), Security Check und Security Search, besondere Passagiere, vier Stufen störender Passagiere, verdächtiger Gegenstand mit «Least risk bomb location» und Umsetzen der Passagiere, Kabinendruck. Dazu Regler für Abflugmasse und Sitze: braucht das Flugzeug eine gesicherte Cockpittür?
- Reiter Flight: Code 7500 im Reiseflug mit und ohne Kontakt zur Flugsicherung, Höhenversatz 500 oder 1000 ft gegenüber dem übrigen Verkehr (787-9 und A350-900), Radarbild des Lotsen
- Reiter Airport: vier Abstellpositionen mit 100-m-Ring und unterirdischer Treibstoffleitung, Bombendrohung oder Entführung, Wind und Sammelplatz, Zonen Landside, Airside und Security restricted area
- 20 Lektionen in vier Gruppen (The rules, In the cabin, Hijacking, Bomb threat), je mit Watch, Try it, «Exam tip» und Frage

### Bauen

Die Quellen liegen in `sicherheit/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Grenzwerte, Umsetzen, Druck, Flugwege, Positionen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne und Wolken; `25-welt.js` Flughafen; `30-flugzeug.js` A321neo und Menschen; `35-dinge.js` Cockpittür, Gegenstand, Ringe, Flugflächen; `40-ablauf.js` Abläufe; `60-lektionen.js`; `70-start.js` Kameras und Bedienung).

```sh
node sicherheit/src/build.js
node sicherheit/src/pruefen.js
```

`build.js` fügt alles zu `sicherheit/index.html` zusammen und nimmt Rahmen, Volumenwolken und den Flugzeug-Auszug aus `gemeinsam/`, die A321neo mit Kabine aus `a321neo/` sowie `b787-9/` und `a350-900/`. Für automatische Prüfungen gibt es `window.SECU`; `window.SECU_STOP = true` vor dem Laden hält die Zeichenschleife an.

### Hinweis

Lernmodell auf Prüfungsniveau, nicht für den Flugbetrieb. Es gelten die Verfahren des Betreibers. Der Flughafen ist erfunden. Zeiten, Abstand der umgesetzten Passagiere und die hintere rechte Tür als «Least risk bomb location» sind Lehrwerte. Flugzeuge im Luftraum sind vierfach vergrössert und langsamer, die Höhen stimmen.

## Sinkflugplanung (Descent & Glide Path Planning)

`sinkflug/` (Seitentitel «Descent & Glide Path Planning», auf Englisch) zeigt, wo der Sinkflug beginnt und wie man ihn im Kopf rechnet, für die Fächer 033 Flight Planning und 061 General Navigation (Dejan, 22.12.2026). Eine A321neo sinkt über die echten Alpen nach Zürich, Piste 34. Reiter Lessons · Fly · Calculate · Practice. Das ganze Flugprofil steht in `flugprofil/`, der leise Sinkflug (CDO) in `laerm/`, die Mindesthöhen in `mindesthoehen/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/sinkflug](https://djsunji.github.io/3dshizzl/sinkflug/)

- 23 Lektionen in sechs Gruppen, je mit Watch, Try it, «Exam tip» und Frage: Top of Descent, 3-Grad-Regel, Meilen zum Bremsen, Sinkrate aus der Groundspeed, Wind, Mach und CAS, Geschwindigkeit, Gewicht und Enteisung, zu hoch, zu tief, Berge, Abkürzung, Höhenfenster, falscher Gleitpfad, stabil auf 1,000 ft
- Sollweg (grün) und geflogener Weg (rosa, orange zu hoch, blau zu tief) im Gelände und im Höhenprofil unten im Bild
- Reiter Fly: Aufgabe mit Flughöhe, Wind und Gewicht, selbst sinken mit Leerlauf, 1,000 ft/min, Geschwindigkeit, Bremsklappen und Fahrwerk, danach Vergleich mit dem idealen Weg
- Reiter Calculate: Top of Descent, Punkt in einer Höhe überfliegen, Sinkrate, je mit Rechenweg und passendem Bild
- Reiter Practice: 22 Fragen und Rechenaufgaben mit immer neuen Zahlen

### Bauen

Die Quellen liegen in `sinkflug/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Strecke, Atmosphäre, Sinkprofil, Flüge und Fragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Licht und Himmel; `25-gelaende.js`; `30-objekte.js` A321neo, Wege, Marken; `32-bahn.js` Piste, Gleitpfad, Höhenfenster, Mindesthöhen, Wind; `35-wolken.js`; `40-profil.js` Höhenprofil; `45-spiel.js` Reiter Fly; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Beschriftungen, Bedienung).

```sh
node sinkflug/src/build.js
node sinkflug/src/pruefen.js
```

`build.js` fügt alles zu `sinkflug/index.html` zusammen und nimmt Rahmen, Volumenwolken und den Flugzeug-Auszug aus `gemeinsam/` und die A321neo aus `a321neo/`. Beim Öffnen lädt die Seite Gelände und Luftbild aus `mindesthoehen/` (`alpen-data.js`, `alpen-bild.webp`). Für automatische Prüfungen gibt es `window.DESC`; `window.DESC_STOP = true` vor dem Laden hält die Bildschleife an.

### Hinweis

Lernmodell, nicht für den Flugbetrieb. Strecke, Wegpunkte, Höhenfenster und Mindesthöhen sind erfunden (Mindesthöhen aus dem Gelände gerechnet), Höhen sind 2.2-fach überhöht, das Flugzeug ist vergrössert. Widerstand, Leerlaufschub und Verbrauch der A321neo sind Lehrwerte, keine Herstellerdaten. Faustregeln (3 NM je 1,000 ft, 1 NM je 10 kt, 5 × Groundspeed, 10 % je 40 kt Wind) sind Näherungen. Rechenweg des Flugrechners und Tor auf 1,000 ft nach Airbus «Safety First», Einfluss von Gewicht und Geschwindigkeit nach Unterlagen von ICAO und Airbus zum CDO, falsche Gleitpfade nach dem niederländischen Untersuchungsrat (OVV). Luftbild: enthält veränderte Copernicus-Sentinel-Daten, Höhen: AWS Terrain Tiles.
