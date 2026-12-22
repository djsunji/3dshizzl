# Seitenwind und Landetechnik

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

## Bauen

Die Quellen liegen in `seitenwind/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern in sechs Freiheitsgraden, auch mit `node` prüfbar; `20-szene.js` Gelände, Himmel, Piste; `25-wolken.js`; `30-objekte.js` Flugzeug, Pfeile, Spuren; `35-flughafen.js`; `42-flug.js` abspielen und selber landen; `45-knueppel.js` Sidestick; `47-schilder.js`; `50-anzeige.js`; `60-lektionen.js`; `70-start.js`).

```sh
node seitenwind/src/build.js
node seitenwind/src/pruefen.js
```

`build.js` fügt alles zu `seitenwind/index.html` zusammen und nimmt den Rahmen und die Volumenwolken aus `gemeinsam/`, die A321neo aus `a321neo/` und die Höhendaten `15-landschaft.js` aus `vogelschlag/`. Die drei Luftbilder lädt die Seite aus `vogelschlag/`. Für automatische Prüfungen gibt es `window.XW`.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Technik nach dem Airbus-Merkblatt «Crosswind Landings», Airbus Safety First und dem AAIB-Bericht zur A321 G-EUXF, Zulassung nach CS-25. Die Heckgrenze von 9,7° bei eingefedertem Fahrwerk stimmt mit dem veröffentlichten Wert überein und ist am 3D-Modell gemessen. Beiwerte, Sinkraten, Strecken, Querlagegrenzen und das Rutschen auf glatter Piste sind Lehrwerte.
