# Kurvenflug (Turning Flight)

`kurvenflug/` (Seitentitel «Turning Flight», auf Englisch) zeigt, warum und wie ein Flugzeug kurvt, für das Fach 081 Principles of Flight (Dejan, 22.12.2026). Eine Cessna 172, die A321neo und die F/A-18C fliegen über der Orbe-Ebene, alles wird laufend gerechnet. Das V-n-Diagramm selbst steht in `flugbereich/`, die Ruder und das negative Wendemoment in `steuerung/`. Reiter Lessons · Turn lab · Fly · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/kurvenflug](https://djsunji.github.io/3dshizzl/kurvenflug/)

- 23 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage: Kräfte und Lastvielfaches, Radius und Drehrate, Slip und Skid, Steil-, Steig- und Sinkkurven, Grenzen
- Vergleiche nebeneinander: gleiche Fahrt mit verschiedener Querlage, gleiche Querlage mit verschiedener Fahrt, Rate one, Masse, Höhe, Kurven im Wind, früh oder erst am Wegpunkt eindrehen
- Turn lab: Flugzeug, Querlage, Fahrt, Höhe, Seitenruder und Wind einstellen oder im Diagramm der Drehrate einen Punkt antippen
- Fly: die Cessna selbst fliegen, mit Aufgaben (Steilkurve 45°, Kurve in 2 Minuten) und Auswertung
- Practice: Fragen gemischt oder nach Thema, mit passender Kurve im Bild
- Ansichten: Übersicht, Karte, von hinten, vorne, seitlich, oben und aus dem Cockpit der Cessna

## Bauen

Die Quellen liegen in `kurvenflug/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Flugphysik und Fragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-flieger.js` Flugzeuge und Instrumente; `35-wolken.js` Volumenwolken; `40-kraefte.js` Pfeile, Kreise, Spuren; `45-anzeigen.js` Anzeigen und Diagramm; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Schilder, Bedienung).

```sh
node kurvenflug/src/build.js
node kurvenflug/src/pruefen.js
```

`build.js` fügt alles zu `kurvenflug/index.html` zusammen und nimmt Rahmen, Volumenwolken und den Flugzeug-Auszug aus `gemeinsam/`, Gelände und Bühne aus `notlandung/src/` und die drei Flugzeuge aus ihren Ordnern. Nach Änderungen dort neu bauen. Beim Öffnen lädt die Seite das Gelände `notlandung/orbe-*`. Für automatische Prüfungen gibt es `window.TURN`; `window.TURN_STOP = true` vor dem Laden hält die Schleife an.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Radius, Drehrate, Lastvielfaches und wahre Fahrt folgen den Formeln und der Standardatmosphäre. Lehrwerte sind: Widerstand, Schub, Seitenkraft, Rollgeschwindigkeiten, Masse und Überziehgeschwindigkeit von A321neo und F/A-18C sowie das Abkippen nach dem Strömungsabriss. Die Seitenkraft und der Unterschied zwischen den Flügelspitzen sind vergrössert gezeichnet, das steht im Text der Lektion. Luftbild SWISSIMAGE © swisstopo.
