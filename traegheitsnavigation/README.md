# Trägheitsnavigation: Laserkreisel, Ausrichtung und Drift (Inertial Navigation)

`traegheitsnavigation/` (Seitentitel «Inertial Navigation: Laser Gyros & Drift», auf Englisch) zeigt das Inertial-Referenzsystem für die Fächer 062 Radio Navigation und 022 Instrumentation (Dejan, 18.12.2026, Vorschlag 6 der dritten Runde). Drei Orte: ein aufgeschnittenes ADIRU auf dem Prüftisch, Dejans A321neo beim Ausrichten am Standplatz in Zürich und ein Flug Zürich – New York JFK auf dem Globus. Reiter Lessons · Explore · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/traegheitsnavigation](https://djsunji.github.io/3dshizzl/traegheitsnavigation/)

- Gerät: Sensorblock mit drei Ringlaserkreiseln (Glaskeramik-Dreieck, zwei gegenläufige Strahlen, Spiegel, Detektor mit wandernden Streifen, Rüttelrad) und drei Beschleunigungsmessern (Prüfmasse am Gelenk), Rechnerkarten, Netzteil; Drehen um alle drei Achsen, Schub vorwärts, Mitnahme (lock-in) ohne Rütteln, daneben die alte kardanische Plattform und die gerechnete Plattform (strapdown)
- Standplatz: ADIRS-Bedienfeld (IR 1–3 OFF/NAV/ATT, ALIGN- und FAULT-Leuchten, ON BAT, Meldung), gerechnete Plattform über dem Avionikraum, die erst horizontiert und dann mit der Erddrehung nach Norden dreht; Schwerkraft, Erddrehung (parallel zur Erdachse) mit waagrechtem und senkrechtem Teil, kleine Erde mit gleich gerichteter Achse; Flughäfen Singapur, Zürich, Tromsø und 85° N; Position richtig oder falsch eingeben, Flugzeug bewegen, ATT
- Flug: wahre Position, IRS 1–3, MIX IRS und GNSS/IRS-Mischung auf dem Globus (Fehler überhöht ×10/×40/×100), Fehlerkurve über der Flugzeit, nur Kreiseldrift oder nur Beschleunigungsfehler (Schuler-Schwingung, 84,4 min), Schuler-Ansicht mit dem Lot durch wahre und gerechnete Position, GNSS-Satelliten, zwei Stunden GNSS-Ausfall
- 19 Lektionen in drei Gruppen (Inside the IRS, Alignment at the gate, In flight), je mit «Exam tip» und Frage; Übung mit Zahlenaufgaben (Erddrehung, Breite, Driftrate, Schuler, Neigung) und Wissensfragen; keine Wolken

## Bauen

Die Quellen liegen in `traegheitsnavigation/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Erddrehung, Ausrichtzeit und -ablauf, Sagnac, Schuler und Drift der drei IRS, MIX, Hybrid mit Ausfall, Grosskreis, Übungsfragen, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` aus `winddreieck/`; `30-geraet.js` ADIRU; `40-vorfeld.js` Standplatz und Plattform; `45-anzeige.js` ADIRS-Feld und Fehlerkurve; `50-globus.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js`). Die A321neo kommt über `a321neo/src/a321-auszug.js`, die Erde aus `navigationsglobus/earth.webp`.

```sh
node traegheitsnavigation/src/build.js
node traegheitsnavigation/src/pruefen.js
```

baut `traegheitsnavigation/index.html` und prüft den Rechenkern (2,075 Prüfungen: Schuler-Periode, Erddrehung und Breite, Ausrichtzeit und Grenze 78°, Ablauf der Ausrichtung, Laserkreisel, Schuler beschränkt, Drift wächst, MIX, Hybrid, Strecke, 1,000 Übungsfragen). Im Browser steht `window.INAV` für Tests bereit.

## Hinweis

Lernmodell, nicht für die Navigation. Lehrwerte, gerundet: Erddrehung 15,04°/h, Ausrichtung 5 bis 17 min je nach Breite (Zürich rund 10 min), keine normale Ausrichtung über 78,25°, Mitnahme unter 0,05°/s, Driftraten der drei IRS 0,5 bis 1 NM/h, Abweichung der eingegebenen Breite über 1° = ALIGN blinkt. Neigung und Nordfehler beim Ausrichten, das Rütteln und die Positionsfehler auf dem Globus sind viel grösser gezeichnet. Das Gerät ist vereinfacht und keinem bestimmten Hersteller nachgebaut. Inhalt nach den EASA-Lernzielen 062 und 022 (Trägheitsnavigation). Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
