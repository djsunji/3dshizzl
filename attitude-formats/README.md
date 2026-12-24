# Zwei Arten von Horizont (Moving Horizon or Moving Aircraft)

`attitude-formats/` (Seitentitel «Moving Horizon or Moving Aircraft: Two Ways to Show the Same Bank», auf Englisch) zeigt für 022 Instrumentation und 040 Human Performance, warum im westlichen Horizont die Welt kippt und im russischen das Flugzeug, und warum Piloten die beiden verwechseln (Dejan, 24.12.2026). Reiter Lessons · Compare · Test · Crossair · Practice. Wie ein Kreisel wandert, steht in `gyro-drift/`, die AHRS in `ahrs/`, Sinnestäuschungen in `orientierung/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/attitude-formats](https://djsunji.github.io/3dshizzl/attitude-formats/)

- Geteiltes Bild: links eine Kamera fest am Flugzeug, rechts eine, die waagrecht bleibt. Unter jedem Bild der Horizont, der genau das zeichnet. Dazu der Blick vom Pilotensitz der Diamond DA42 mit beiden Anzeigen auf dem Schirm
- Beide Instrumente aufgeschnitten nebeneinander: links trägt der Kreiselrahmen die Kugel, rechts dreht ein Zahnrad am Kreisel den Ring mit dem Flugzeugsymbol andersherum
- Der Umkehrfehler: ein rosa Flugzeug zeigt die falsch gelesene Lage, ein grünes die richtige Reaktion. Dazu die «leans» und eine gemischte Anzeige aus der Forschung
- Eigener Reaktionstest mit beiden Anzeigen (zwei Knöpfe oder Pfeiltasten). Die Ergebnisse der Studien und das eigene erscheinen als hundert kleine Flugzeuge
- Crossair 498: die letzten 40 Sekunden der Flugdaten mit einer Saab 340B bei Nacht. Dazu die Lage bei der Übergabe in Perm 2008
- 20 Lektionen in fünf Gruppen, je mit Erklärung, «Exam tip» und Frage; Reiter Practice mit gerechneten Aufgaben und Theoriefragen

## Bauen

Die Quellen liegen in `attitude-formats/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Anzeigearten, Flüge, Daten von Flug 498, Studien, Versuch und Aufgaben, auch mit `node` prüfbar; `10-basis.js` Zustand; `28-licht.js` Sonne, Spiegelbild des Himmels, Schatten, Lichtschein; `30-flugzeug.js` DA42, Saab 340B, farbige Schatten; `40-instrument.js` die offenen Instrumente; `45-feld.js` hundert kleine Flugzeuge; `50-anzeigen.js` gezeichnete Horizonte und Karten; `55-ablauf.js` Befehle und Reaktionstest; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, geteiltes Bild, Menü, Bedienung).

```sh
node attitude-formats/src/build.js
node attitude-formats/src/pruefen.js
```

`build.js` fügt alles zu `attitude-formats/index.html` zusammen und holt die DA42 aus `da42/`, Bühne und Welt aus `warnsysteme/`, Rahmen, Volumenwolken und Glasmensch aus `gemeinsam/`. `pruefen.js` prüft Anzeigen, Flüge, Messwerte von Flug 498, Lektionen und Aufgaben. `window.ATTI` steht für Tests immer zur Verfügung, `window.ATTI_STOP = true` hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Fehlerquoten nach Müller, Sadovitch und Manzey (2018), Müller, Roche und Manzey (2019) und Müller, Korff und Manzey (2020), alle TU Berlin, sowie Landman u. a. (2019), TU Delft. Flug 498 nach dem Schlussbericht des Büros für Flugunfalluntersuchungen: die genannten Werte stehen im Bericht, dazwischen ist geglättet. Perm nach dem MAK-Bericht und der Flight Safety Foundation, gezeigt mit der DA42 statt der Boeing 737. Das Getriebe ist vereinfacht, Umkehrfehler und «leans» sind Lehrabläufe. Die Saab 340B ist ein eigener, einfacher Nachbau.
