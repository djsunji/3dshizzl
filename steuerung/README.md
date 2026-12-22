# Steuerung, Trimmung und Flattern

`steuerung/` (Seitentitel «Flight Controls & Flutter», auf Englisch) zeigt Ruder, Handkraft, Hilfsruder, Trimmung und was der weiche Flügel daraus macht: negatives Wendemoment, Querruderumkehr, Divergenz und Flattern (081 Aerodynamik, 021 Zelle und Systeme; Dejan, 22.12.2026). Reiter Lessons · Controls · Forces · Flutter.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/steuerung](https://djsunji.github.io/3dshizzl/steuerung/)

- Cessna 172 mit dem Steuerhorn fliegen: Rollen, Nicken, Gieren, negatives Wendemoment mit Kugel; gleiche, differenzierte und Frise-Querruder
- Windkanal mit Höhenruder im Schnitt und zehn Bauarten: glatt, Hornausgleich, zurückgesetztes Scharnier, Innenausgleich, Trimm-, Ausgleichs-, Gegenausgleichs-, Servo- und Federruder, hydraulisch mit künstlichem Gefühl. Druckpfeile, Rauchlinien und Handkraft werden gerechnet
- Trimmen: Trimmklappe der Cessna 172 und verstellbare Höhenflosse der Boeing 747-8
- Querruderumkehr an der Boeing 747-8: äussere Querruder verdrehen den Flügel, darum Sperre, innere Querruder und Spoiler
- Flattern aus zwei gekoppelten Schwingungen: Steifigkeit, Massenlage, Massenausgleich, Spiel und Eis ändern, dazu die Dämpfung über der Fahrt
- 24 Lektionen in sechs Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `steuerung/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `25-welt.js` Himmel, Wolken und Halle; `28-verformen.js` Biegung und Drehung im Shader, Farben, Pfeile; `30-cessna.js`; `35-jumbo.js`; `40-kanal.js` Windkanal; `60-lektionen.js`; `65-tafeln.js` Diagramme; `70-start.js` Kameras, Schilder und Bedienung).

```sh
node steuerung/src/build.js
node steuerung/src/pruefen.js
```

`build.js` fügt alles zu `steuerung/index.html` zusammen und nimmt den Rahmen und die Volumenwolken aus `gemeinsam/`, die Cessna 172 über `propeller/src/c172-auszug.js` und die Boeing 747-8 über `gemeinsam/flugzeug-auszug.js`. Für automatische Prüfungen gibt es `window.STEU`.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Handkräfte, Rollraten, Umkehr-, Divergenz- und Flattergeschwindigkeiten sind Lehrwerte und keine Angaben der Hersteller. Bewegungen sind übertrieben und beim Flattern verlangsamt. Die echte Boeing 747 flattert im zugelassenen Bereich nicht, hier hat ihr Flügel für die Lektion nur die halbe Drehsteifigkeit. Das Frise-Querruder ist an der Cessna 172 nur als Vergleich gezeigt.
