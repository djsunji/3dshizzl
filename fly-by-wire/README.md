# Fly-by-Wire: Normal, Alternate und Direct Law (Control Laws & Protections)

`fly-by-wire/` (Seitentitel «Fly-by-Wire: Control Laws & Protections», auf Englisch) zeigt für 021 Airframe and Systems, 022 Instrumentation und 081 Principles of Flight, was die Flight Control Computer aus dem Ausschlag am Sidestick machen (Dejan, 21.12.2026). Reiter Lessons · Fly · Compare · Failures.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/fly-by-wire](https://djsunji.github.io/3dshizzl/fly-by-wire/)

- Sidestick unten links: mit Maus, Finger oder Pfeiltasten ziehen (ziehen = Nase hoch). Die A321neo fliegt sofort danach, gerechnet in sechs Freiheitsgraden. Im Direct Law kommt das Trimmrad dazu, im Mechanical backup auch die Pedale
- PFD und ECAM oben rechts: grüne «=» oder bernsteinfarbene «×» an den Grenzen, Fahrtband mit VLS, α prot, α max oder VSW, A.FLOOR, USE MAN PITCH TRIM, MAN PITCH TRIM ONLY
- Reiter Fly: Gesetz, Ausgangslage (250 kt, Sturzflug Richtung VMO, langsam, Landung mit Flare mode), Demonstrationen, Schub, Klappen, Fahrwerk, Alpha floor und Verlauf der letzten 20 Sekunden
- Reiter Compare: drei A321neo bekommen denselben Knüppelausschlag, je eine im Normal, Alternate und Direct Law
- Reiter Failures: ELAC, SEC, FAC, ADR, IR, Hydraulik und Notstrom ausfallen lassen; das Modell bestimmt das Gesetz, ausgefallene Ruder werden rot
- 21 Lektionen in vier Gruppen (What fly-by-wire does, Protections in normal law, When protections are lost, Failures and design), je mit Erklärung, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `fly-by-wire/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Flugrechnung, Regelgesetze, Ausfälle, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bild, Himmel, Beschriftungen; `25-welt.js` Felder, Volumenwolken, Piste; `30-flugzeug.js` A321neo, Ruder, Pfeile, Spur; `35-knueppel.js` Sidestick, Trimmrad, Pedale; `40-anzeigen.js` PFD, ECAM, Verlauf; `50-ablauf.js` Demonstrationen; `60-lektionen.js`; `70-start.js` Kameras, Menü, Bedienung).

```sh
node fly-by-wire/src/build.js
node fly-by-wire/src/pruefen.js
```

`build.js` fügt alles zu `fly-by-wire/index.html` zusammen und holt die A321neo aus `a321neo/`, den Rahmen und die Volumenwolken aus `gemeinsam/`. `pruefen.js` fliegt die Gesetze und Grenzen ohne Browser nach. `window.FBW` steht für Tests immer zur Verfügung.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Grenzwerte und Zuordnung der Ausfälle nach veröffentlichten Unterlagen zur A320-Familie, vereinfacht; Beiwerte, Anstellwinkel und Reglerwerte sind Lehrwerte, keine Herstellerdaten. Je nach Baustand des Flugzeugs weichen einzelne Werte ab (zum Beispiel Flare mode ab 100 ft). Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
