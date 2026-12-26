# Gemeinsamer Aufbau

Alle Seiten haben dasselbe Menü («A · Panel rechts», gewählt von Dejan am 11.12.2026) und sind auf Englisch:

- Kopfzeile wie die App ATPLReady: Marke, Titel des Modells (ohne «3D»), Fach der EASA-Prüfung, Knöpfe «Hide menu» (Taste M) und «Full screen» (Taste F)
- Links das 3D-Bild mit den Kameraansichten unten links, rechts das Panel mit den Reitern Lessons · Parts · View · Info (bei den Triebwerken und bei der Cessna 172 zusätzlich Run; beim Luftraum Airspace und Fly, beim Flugprofil Flight und Fuel, bei GNSS Sky und Systems, bei der Funkausbreitung HF, VHF und Data link, beim Radar Ground und Weather, bei TCAS und Geländewarnung TCAS und Terrain statt Parts, bei den Fluginstrumenten Pitot-static, Gyros und Compass, bei der Druckkabine Pressure, Decompression, Oxygen und Hypoxia)
- Am Handy: 3D-Bild oben, Inhalt darunter, Reiter unten fest
- Farben und Schrift (Inter) wie die App, hell oder dunkel nach Einstellung des Geräts
- Lektionen «Schritt für Schritt» (gewählt von Dejan am 14.12.2026): Liste mit Fortschritt, Häkchen und «Continue»; jede Lektion in Schritten Watch · Try it · Exam tip · Question, «‹ Back» und «Next» fest unten (am Handy während der Lektion anstelle der Reiter), Marken auf der Zeitleiste für die Zeitsprünge der Lektion, die gewählte Einstellung in «Try it» mit Haken. Baustein `Rahmen.lessons()` in `gemeinsam/rahmen.js` (Beschreibung dort). Die Wetter-Apps behalten ihre Schritte und das Quiz, im selben Aussehen. Der Fortschritt bleibt im Browser (localStorage `ar-lessons:<modell>`).
- Weniger Beschriftung im Bild (Vorschlag B, gewählt von Dejan am 15.12.2026): oben rechts im Bild «Labels: Few · All · Off» (Taste L, gespeichert in localStorage `ar-labels`) und «Values». Bei «Few» zeigt ein Lektionsschritt nur die Schilder, deren Name im Text des Schritts vorkommt (höchstens drei), die anderen werden Punkte, die man antippen kann; ausserhalb der Lektionen zeigen die Schilder nur ihren Namen. Wertekarte (`#hud`) und Legende (`#legend`) erscheinen im Schritt «Try it», ausserhalb der Lektionen oder mit «Values». Eine Lektion kann die Schilder selbst nennen (`labels: ['Air parcel', …]`), ein Schild mit `data-ar-keep` bleibt immer ganz.

Der Rahmen liegt in `gemeinsam/` (`rahmen.css`, `rahmen.js`, Vorlage der Kopfzeile in `kopf.html`) und wird beim Bauen in jede Seite eingesetzt.

Seitentitel nach dem Lernstoff (11.12.2026): «How a Turbofan Engine Works», «Position, Distance & Direction on the Earth», «Runway Lighting, Markings & Radio Aids», «Principles of Flight & Aircraft Systems», «Pressure Systems, Fronts & Weather Hazards». Die Cessna 172 (12.12.2026) heisst «Piston Engine & Light Aircraft Systems». Der Luftraum Zürich (12.12.2026) heisst «Airspace Structure & Classes», das Flugprofil (12.12.2026) «Flight Profile: Climb, Cruise & Descent», die Satellitennavigation (13.12.2026) «Satellite Navigation: GNSS, DOP & RAIM», das Radar (13.12.2026) «Primary, Secondary & Weather Radar», die Funkausbreitung (15.12.2026) «Radio Propagation: HF, VHF & SATCOM», TCAS und Geländewarnung (13.12.2026) «Collision Avoidance: TCAS & Terrain Warning» (am Handy kurz «TCAS & Terrain Warning», damit die beiden Fächer daneben Platz haben), die Fluginstrumente (13.12.2026) «Flight Instruments: Pitot-Static, Gyros & Compass» (am Handy «Pitot-Static, Gyros & Compass»), die Druckkabine (13.12.2026) «Pressurisation, Oxygen & Hypoxia», der Hochgeschwindigkeitsflug (13.12.2026) «High-Speed Flight: Mach, Shock Waves & Swept Wings» (am Handy «Mach, Shock Waves & Swept Wings»). Die Wetter-Apps (15.12.2026) heissen «Foehn over the Alps», «Bise», «Mistral & Tramontane», «Bora», «Scirocco», «Hurricanes, Typhoons & Cyclones» (auf breiten Bildschirmen mit «Tropical Revolving Storms:» davor), «Monsoon, ITCZ & Trade Winds», «Supercells & Tornadoes» (breit mit «Severe Thunderstorms:» davor) und «Polar Lows & Arctic Outbreaks»; die Grundlagen behalten «Pressure Systems, Fronts & Weather Hazards». Am Handy dürfen Titel zwei Zeilen haben.

## Vorlesen

Gewünscht von Dejan am 24.12.2026 für alle Apps, ausdrücklich ohne Hintergrundton und Geräusche. Es ist der letzte Teil von `rahmen.js` («==== Vorlesen») und kommt beim Bauen in jede Seite, auch in die Wetter-Apps (`gemeinsam/wetter/build.js` schneidet den Teil heraus). Ein neues Modell muss dafür nichts tun.

- «Read aloud» steht in jedem Lektionsschritt und bei den Erklärungen der Flugzeug- und Triebwerksseiten. Es spricht die Stimme des Geräts (`speechSynthesis`), der gelesene Absatz ist hinterlegt, das Tempo ist wählbar (gespeichert als `ar-read-rate`). Nach «Next» liest es von selbst weiter, nach einer Antwort liest es die Erklärung.
- `ArLesen.sprich()` macht aus Einheiten, Zeichen und Abkürzungen gesprochene Wörter («FL350» → «flight level 3 5 0», «runway 27R» → «runway 2 7 right», «door 1L» → «door 1 left»). Ein eigener Behälter mit einer Überschrift `h2` bekommt den Knopf mit `ArLesen.beobachte(el)`.

## Durchsichtige Menschen im Cockpit

Menschen in einem Cockpit sind überall gläserne Körper wie in den Modellen zu Human Performance (gewünscht von Dejan am 23.12.2026): Gehirn, Augen, Herz, Lunge und Adern sind sichtbar, das Blut fliesst.

- `glasmensch.js`: der Mensch selbst, mit beweglichen Gelenken, Haltungen und Zuständen (Puls, Blässe, Gehirn wach oder nicht). Helm, Maske, Kopfhörer und Schulterklappen sind wählbar. Der Aufruf steht am Anfang der Datei.
- `glas-besatzung.js`: setzt solche Menschen in Szenen ein, deren Menschen sonst Instanzen sind (`HM` aus `unfall/`, `notfall/`, `sicherheit/`, `treibstoff/`).
- `jet-auszug.js` nimmt `glasmensch.js` mit, weil der Pilot der F/A-18C daraus besteht.

Benutzt in den Flugzeugseiten C-130, Concorde, F-22, F-35B, F/A-18C, PC-12, SR-71 und U-2A sowie in `compass-swing/`, `crm-tem/`, `druckkabine/`, `gesundheit/`, `incapacitation/`, `informationsverarbeitung/`, `kurvenflug/`, `notfall/`, `sicherheit/`, `treibstoff/`, `unfall/` und `vorflug/`. Nach Änderungen an `glasmensch.js` alle neu bauen.
