# Wirbelring und Rotorgrenzen (Vortex Ring & Rotor Limits)

`rotorgrenzen/` (Seitentitel «Vortex Ring & Rotor Limits», auf Englisch) zeigt, wie ein Hubschrauber in den eigenen Abwind sinkt und wie man wieder herauskommt, dazu die weiteren Grenzen des Rotors, für das Fach 082 Principles of Flight Helicopter (Dejan, 22.12.2026). Reiter Lessons · Fly · Practice. Die Flugleistungen stehen in `helikopter-leistung/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/rotorgrenzen](https://djsunji.github.io/3dshizzl/rotorgrenzen/)

- Luftströmung um den Rotor als Teilchen: Abwind blau, Luft von unten hell, Luft, die ein zweites Mal durch den Rotor geht, orange. Dazu die Randwirbel als Ringe, als Schnitt oder rundherum
- Wirbelring mit fünf Reaktionen: nichts tun, mehr Kollektiv, Cyclic nach vorn, Vuichard, Autorotation. Der Höhenverlust kommt aus der Rechnung
- Ungewolltes Gieren (LTE) über einer Stadt, mit den drei Windsektoren und der Strömung am Heckrotor, mit der R44 und gespiegelt mit der H125
- Anstellwinkel und Machzahl auf der Rotorscheibe, Strömungsabriss am rücklaufenden Blatt, VNE nach Höhe und Masse
- Low-g und Mast Bumping mit Blick auf den Rotorkopf, zu tiefe Rotordrehzahl, dynamisches Überrollen
- Selber fliegen mit Tasten oder zwei Knüppeln auf dem Handy, mit demselben Rechenkern
- 22 Lektionen in vier Gruppen; Übung «Decide» (die Störung kommt im Flug, der erste Griff zählt), Regeln und Rechnen mit Zufallswerten

## Bauen

Die Quellen liegen in `rotorgrenzen/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-heli.js`; `40-stroemung.js` Luftteilchen und Wirbel; `42-zeichen.js` Windsektoren, Kräfte, Scheibe, Schilder; `50-diagramme.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Bedienung, selber fliegen).

```sh
node rotorgrenzen/src/build.js
node rotorgrenzen/src/pruefen.js
```

`build.js` fügt alles zu `rotorgrenzen/index.html` zusammen. Szene, Schauplätze und Wolken kommen aus `helikopter-leistung/src/js/` und `circling/src/js/`, der Rahmen aus `gemeinsam/`, R44 und H125 schneidet `gemeinsam/heli-auszug.js` aus den Quellen von `r44/` und `h125/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.ROTG`: `window.ROTG_STOP = true` vor dem Laden hält die Schleife an, `ROTG.advance(s)` und `ROTG.render(now, dt)` rechnen und zeichnen ein Bild.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Verfahren und Windsektoren nach FAA AC 90-95 und Helicopter Flying Handbook, Airbus Helicopters Safety Information Notices 3123, 3297 und 3463 und den Safety Notices von Robinson; Wirbelring nach Johnson (NASA TP-2005-213477). Lehrwerte aus der eigenen Rechnung sind: Höhenverluste, Sinkraten, Gierraten, Grenzfahrten, kritische Winkel und Leistungen. Sie sind keine Angaben aus dem Flughandbuch der R44 oder H125. Die Übungen sind so eingestellt, dass die Grenze sicher erreicht wird. Die Strömung ist vereinfacht und deutlicher gezeichnet als in Wirklichkeit. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
