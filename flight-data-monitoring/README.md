# Flugdatenüberwachung (Flight Data Monitoring)

`flight-data-monitoring/` (Seitentitel «Flight Data Monitoring», auf Englisch) zeigt für die Fächer 022 Instrumentation und 070 Operational Procedures, wie eine Airline aus den Daten vieler normaler Flüge eine Gefahr erkennt, bevor etwas passiert (Dejan, Vorschlagsliste vom 23.12.2026, Nummer 4). Den Flugschreiber nach einem Unfall zeigt `unfall/`, das Sicherheitsmanagement `operator/`, den stabilen Anflug `stabilised-approach/`. Reiter Lessons · Fleet · Flight · Trends · Train.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/flight-data-monitoring](https://djsunji.github.io/3dshizzl/flight-data-monitoring/)

- Ein Jahr mit 1,244 Anflügen eines A321neo auf eine Piste. Jeder Flug ist einzeln gerechnet und als Linie gezeichnet, gefärbt nach der Stufe des Ereignisses.
- Acht Ereignisse mit je drei Stufen: Fahrt, Sinkrate, Gleitweg, Localizer, späte Klappen, wenig Schub, lange Landung, harte Landung. Die Schwelle lässt sich verschieben.
- Üblicher Bereich mit 90 % der Flüge, Durchgang bei 500 ft, ein Klotz je Landung auf der Piste, zwölf Monate als Bergrücken.
- Eine Geschichte im Jahr: Ab Mai verlangt die Flugsicherung 160 kt bis 4 NM, die Landungen werden länger, ohne dass eine einzige die höchste Stufe erreicht. Ab Oktober wirkt die Änderung.
- Ein Flug allein: Hinter dem Flugzeug steht die aufgezeichnete Messgrösse mit den Schwellen, dazu Pilotensicht und PFD. Drei Datenfehler zum Erkennen: Zacken, eingefrorener Wert, gestörter Localizer.
- Gläserner A321neo mit Messfühlern, Datensammler, QAR und FDR, dazu das Büro mit Analyst, Vertrauensperson und Besatzung als durchsichtige Hüllen.
- Train: «Analyst» (falsche Daten, nur Statistik oder nachgehen) und Übungsfragen nach Thema.
- 22 Lektionen in fünf Gruppen. Wolken als Volumenwolken.

## Bauen

Die Quellen liegen in `flight-data-monitoring/src/`: `page.html`, `base.css` und `js/` (`06-fdm.js` Flüge des Jahres, Ereignisse, Datenfehler; `10-basis.js` Zustand und Fälle; `31-flotte.js` Linien, Tor, Klötze, Monate; `33-flug.js` Kurve hinter dem Flugzeug; `36-studio.js` gläsernes Flugzeug, Büro, Menschen, Massengrenze; `60-lektionen.js`; `65-uebung.js` Fragen und Analyst; `70-start.js`). `flotte.js` rechnet alle Flüge und packt sie in die Seite, direkt aufgerufen zeigt es die Statistik je Monat. `build.js` holt Flugmodell, Gelände, Flugplatz, A321neo und Anzeigen aus `stabilised-approach/src/`, dazu `gemeinsam/` (Rahmen, Volumenwolken, `glasmensch.js`). Nach Änderungen dort neu bauen.

```sh
node flight-data-monitoring/src/build.js
node flight-data-monitoring/src/pruefen.js
```

baut `flight-data-monitoring/index.html` und prüft Flüge, Verlauf des Jahres, Schwellen, Datenfehler, Lektionen und Fragen (rund 5,000 Einzelprüfungen). Im Browser steht `window.FDM` für Tests bereit.

## Hinweis

Lernmodell, nicht für den Betrieb. Quellen: Pflicht ab 27,000 kg, straffreies Programm und Schutz der Besatzung nach ORO.AOC.130 mit AMC und GM sowie ICAO Annex 6; Aufbau eines Programms nach UK CAA CAP 739; Gefahrengruppen nach EASA EAFDM; die Zielwerte ab 2028 (80 % und 60 % der Flüge, 22 und 15 Tage) nach Zusammenfassungen von EASA Decision 2025/020/R auf Fachseiten. Der Wortlaut von ORO.AOC.130 und der Decision wurde nicht im Original nachgelesen.

Lehrwerte sind alle Schwellen, die Dauer von 3 s, die Häufigkeiten, der g-Wert beim Aufsetzen und das Flugmodell. Airline, Flugplatz Waldau, Gelände und die Geschichte des Jahres sind erfunden. Abweichungen vom Sollweg sind im Flottenbild vergrössert gezeichnet, der Faktor steht im Bild.
