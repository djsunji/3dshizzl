# Autorotation

`autorotation/` (Seitentitel «Autorotation», auf Englisch) zeigt den Triebwerksausfall im Hubschrauber bis zum Aufsetzen, mit der R44, für das Fach 082 Principles of Flight Helicopter (Dejan, 23.12.2026). Reiter Lessons · Fly · Practice. Wirbelring und die weiteren Grenzen des Rotors stehen in `rotorgrenzen/`, die Flugleistungen in `helikopter-leistung/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/autorotation](https://djsunji.github.io/3dshizzl/autorotation/)

- Der ganze Flug aus der Rechnung: Ausfall, Kollektiv nach unten, Gleiten, Flare, Aufrichten und Abfangen. Die Flugbahn ist nach Phasen gefärbt
- Luft von unten als gelbe Teilchen, Abwind blau; angetriebener, antreibender und abgerissener Bereich auf der Rotorscheibe, auch im Vorwärtsflug
- Kräfte am Blattschnitt: das Blatt antippen und sehen, wo die Gesamtkraft nach vorn zeigt
- Was schiefgeht: Kollektiv zu spät, gar nicht, Flare zu hoch, zu spät oder keiner, zu früh gezogen, nicht aufgerichtet
- Gleiten vergleichen: 30, 55 und 90 kt, Wind, Masse, Dichtehöhe, Kurven
- Höhe-Fahrt-Diagramm zum Antippen: Das Triebwerk fällt genau dort aus
- Selber fliegen mit Tasten oder zwei Knüppeln auf dem Handy, nur das Kollektiv oder alles, auch mit überraschendem Ausfall. Hilfe in Bodennähe (Zeitlupe, das Heck bleibt frei) ist abschaltbar
- 24 Lektionen in vier Gruppen; Übung «Decide», Regeln und Rechnen mit Zufallswerten

## Bauen

Die Quellen liegen in `autorotation/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-heli.js`; `41-luft.js` Luftteilchen; `42-zeichen.js` Scheibe, Kräfte, Flugbahn, Höhenmass, Schilder; `50-diagramme.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Bedienung, selber fliegen).

```sh
node autorotation/src/build.js
node autorotation/src/pruefen.js
```

`build.js` fügt alles zu `autorotation/index.html` zusammen. Szene, Flugplatz und Wolken kommen aus `helikopter-leistung/src/js/` und `circling/src/js/`, die Luftteilchen und das Gerüst der Diagramme aus `rotorgrenzen/src/js/`, der Rahmen aus `gemeinsam/`, die R44 schneidet `gemeinsam/heli-auszug.js` aus den Quellen von `r44/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.AUTO`: `window.AUTO_STOP = true` vor dem Laden hält die Schleife an, `AUTO.advance(s)` und `AUTO.render(now, dt)` rechnen und zeichnen ein Bild.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Aus dem Flughandbuch der Robinson R44 II stammen: 70 KIAS im Gleiten, Rotordrehzahl 90 bis 108 %, Warnhorn unter 97 %, kleinste Sinkrate bei 55 kt und längste Strecke bei 90 kt mit 90 % (rund 1,350 ft/min und 4.7 : 1), Flare bei etwa 40 ft, Aufrichten bei etwa 8 ft, Höchstfahrt in Autorotation 100 KIAS und das Vorgehen beim Ausfall im Schwebeflug. Die Bereiche der Rotorscheibe folgen dem FAA Helicopter Flying Handbook. Lehrwerte aus der eigenen Rechnung sind: die Kurven des Höhe-Fahrt-Diagramms, Drehzahlverläufe, Reaktionszeiten, Aufsetzwerte und die Trägheit des Rotors. Beim Selberfliegen ist der Rotor etwas träger als in den Lektionen. Die Winkel am Blattschnitt sind grösser gezeichnet als in Wirklichkeit. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
