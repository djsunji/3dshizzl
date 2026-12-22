# Dash 8-400, Turboprop-Systemmodell

`dash8-400/` ist ein interaktives 3D-Modell der De Havilland Canada Dash 8-400 (Q400) mit zwei Pratt & Whitney Canada PW150A und sechsblättrigen Dowty-R408-Propellern in der Lackierung «Horizont» von ATPLReady. Die Seite ist noch auf Deutsch und hat noch ihr eigenes Menü, nicht den gemeinsamen Rahmen.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/dash8-400](https://djsunji.github.io/3dshizzl/dash8-400/)

- Drei Modi: Modell (Bauteile ein- und ausblenden, Röntgen, Struktur, Schnitte, Cockpit, Kabine, Flugphasen, Fahrwerk, Klappen 0 bis 35°, Türen, Power und Condition Lever, drei Hydrauliksysteme mit PTU), Systeme (15 ATA-Kapitel mit Erklärung, Ablauf, Cockpit und Prüfungswissen) und Flugphysik (6 Lektionen am fliegenden Flugzeug: Blattwinkel, Constant Speed mit Beta, Reverse und Segelstellung, Schub und Leistung, Triebwerksausfall mit Vmca, Propellerstrahl, Vereisung)
- Die ganze Aussenform ist an drei Fotos von Wikimedia Commons eingemessen (rechte Seite beim Ausrollen, von vorn beim Rollen, Grundriss von unten): Kameraposen ausgeglichen, dann Nase, Cockpitscheiben, Rumpfrücken und Kiel, Fenster, Türen, Flügel, Gondeln, Leitwerk und Fahrwerk über die Fotos gelegt, Restfehler 1 bis 2 Pixel (3 bis 5 cm)
- Das Flugzeug steht wie im Original 0,85° nach vorn geneigt auf einem Standplatz frei nach dem Flughafen Zürich
- Überarbeitung vom 22.12.2026 (näher am Original): Flügel mit 18 % Dicke an der Wurzel und 13 % an der Spitze und 3° Schränkung, Höhenruder mit Hornausgleich, Fugen der Trimm- und Hilfsklappen, statische Entlader, vier Störklappen statt sechs (die Q400 hat keine eigenen Bodenstörklappen), einfache Spaltklappen im Text, Aussenlicht nach dem Betriebshandbuch (Anflug- und Abfanglichter in der Flügelvorderkante, weisse Blitzlichter auf der Leitwerksverkleidung und am Bauch, rotes Licht vor dem Flügel, Positionslicht am Heck, Flügel-, Triebwerks- und Logolichter), Antennen und Sonden (VHF, Transponder, DME, TCAS, GPS, Funkhöhenmesser, VOR/LOC an der Flosse, Staurohre, Eisdetektoren, Temperatursonde), Eisschutzplatten in der Propellerebene, Hecksporn, Ölkühler-Auslass, Joch und Nabenkappen am Hauptfahrwerk, Nickel-Kantenschutz an den Propellerblättern. Enteisungsmatten, Antennen und Lichter liegen jetzt in `js/05c-aussenteile.js` und gehören damit zum Aussenmodell, das andere Seiten einbauen. Dazu die feste Weiter-Leiste unten im Menü (Kapitel und Lektionen, auch am Handy)

## Bauen

```sh
dash8-400/src/build.sh
```

fügt `dash8-400/src/js/*.js` zu `dash8-400/dash8.js` zusammen und kopiert `shell.html` nach `index.html`. Die Seite lädt three.js r128.

Für andere Seiten schneidet `dash8-400/src/dash8-auszug.js` beim Bauen das Aussenmodell (Rumpf, Flügel, Leitwerk, Gondeln, Fahrwerk, Propeller) aus `js/01-core.js` bis `js/05c-aussenteile.js` aus und liefert `window.makeDash8(THREE, renderer)` mit `root`, `byId`, `ANIM`, `W` und `foilPt` (läuft auch mit three.js r147). Seit dem 15.12.2026 fliegt die Dash 8-400 so im Reiter Sweep von `hochgeschwindigkeit/` als Flugzeug mit geradem Flügel.

## Hinweis

Lehrmodell, kein offizielles Material von De Havilland Canada, Bombardier oder Pratt & Whitney Canada und nicht für operative Zwecke. Leitungsführung und Geräteorte sind schematisch, die Flugphysik rechnet mit vereinfachter Aerodynamik. Quellen der Überarbeitung: Jane's (Flügeldicke, Schränkung, Hornausgleich), Betriebshandbuch der Q400, Kapitel Lighting (Lage der Lichter). Die Lage der Antennen, Sonden, Hilfsklappen, des Hecksporns und des Ölkühler-Auslasses ist angenähert. Die linke Seite (Tür L1, vordere Fenster, Tür L3) ist nur nach Symmetrie und Herstellerangaben gebaut, die breitere Fensterlücke unter dem Flügel ist geschätzt. Höhe: Das Airport Planning Manual des Herstellers (D84APM) nennt für die Spitze des Seitenleitwerks 8,21 bis 8,26 m und für das Höhenleitwerk 7,82 bis 7,86 m über dem Boden, je nach Gewicht; die bekannten 8,34 m sind die Gesamthöhe aus dem Datenblatt. Seit dem 22.12.2026 ist die Flosse deshalb 0,115 m höher und das Modell steht bei 8,24 m (vorher 8,05 m). Offen: Laut demselben Handbuch liegen Propellerachse und Türschwellen rund 0,1 bis 0,15 m höher als im Modell, während Gondelunterkante, Flügelspitze und Rumpfrücken passen; das liess sich ohne Zeichnung nicht eindeutig zuordnen und ist unverändert.
