# Helicopter Stability & Autopilot

`helicopter-stability/` (Seitentitel «Helicopter Stability & Autopilot», auf Englisch) zeigt an der R44 und der H145, warum ein Helikopter im Schwebeflug ohne Hilfe wegkippt und wie Dämpfung, Lagehaltung und Autopilot ihn ruhig halten, für die Fächer 082 Principles of Flight Helicopter und 022 Instrumentation (Dejan, 24.12.2026). Reiter Lessons · Fly · Practice. Der Autopilot der Flugzeuge steht in `cockpit-systeme/`, die Rotorköpfe in `rotorkoepfe/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/helicopter-stability](https://djsunji.github.io/3dshizzl/helicopter-stability/)

- Hände weg im Schwebeflug: eine Böe genügt, und jede Schwingung wird grösser. Statische und dynamische Stabilität, Rotorscheibe, Kopplung der Achsen
- R44 (halbstarrer Rotor) gegen H145 (gelenkloser Rotor), Schwebeflug gegen Reiseflug, Anforderungen für den Instrumentenflug
- Ansicht «Controls»: Kreisel, Rechner, Serie-Stellantrieb in der Steuerstange, Trimmmotor, Feder, Knüppel und Taumelscheibe bewegen sich mit dem gerechneten Flug
- SAS, Lagehaltung, automatisches Trimmen, Trim Release und Beep, Hover hold, Kurs, Höhe und Geschwindigkeit, drei oder vier Achsen
- Vergleich: dieselbe Böe mit und ohne Hilfe, die anderen Systeme als farbige Drahtfigur im gleichen Bild
- Ausfälle: ein Stellantrieb läuft weg (ein oder zwei Kanäle), der Autopilot schaltet ab, Reaktionszeit des Piloten
- Selber schweben mit Pfeiltasten oder rundem Feld auf dem Handy: 30 Sekunden im Kreis bleiben, mit Lagehaltung, mit SAS oder ganz ohne Hilfe
- 23 Lektionen in vier Gruppen; Übung «Decide», Regeln und Rechnen mit Zufallswerten

## Bauen

Die Quellen liegen in `helicopter-stability/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-heli.js` Helikopter und Bildschirme; `42-zeichen.js` Winkel, Kräfte, Böe, Weg, Drahtfiguren; `44-regler.js` Steuerkette; `50-diagramme.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Bedienung, selber fliegen).

```sh
node helicopter-stability/src/build.js
node helicopter-stability/src/pruefen.js
```

`build.js` fügt alles zu `helicopter-stability/index.html` zusammen. Bühne, Boden, Bäume und Wolken kommen aus `helikopter-leistung/src/js/` und `circling/src/js/`, das Gerüst der Diagramme aus `rotorgrenzen/src/js/`, Rahmen und Pilot (`glasmensch.js`) aus `gemeinsam/`, R44 und H145 schneidet `gemeinsam/heli-auszug.js` aus den Vollmodellen. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.HSTAB`: `window.HSTAB_STOP = true` vor dem Laden hält die Schleife an, `HSTAB.advance(s)` und `HSTAB.render(now, dt)` rechnen und zeichnen ein Bild.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Jeder Flug wird in sechs Freiheitsgraden gerechnet. **Gemessen** sind die Beiwerte der Flugmechanik aus NASA CR-3144 (Heffley und andere, 1979): BO 105 für die H145 (gleiche Rotorbauart) und UH-1H ohne Stabilisatorstange für die R44 (gleiche Rotorbauart, auf die Grösse der R44 umgerechnet). Eine echte R44 oder H145 verhält sich ähnlich, nicht gleich. Die Grenzen im Diagramm zum Instrumentenflug folgen 14 CFR Part 27 Appendix B, der Fall mit dem alten Kurs im Hover-Modus dem Bericht der AAIB zur AW189 G-MCGT (2021).

**Lehrwerte** sind: alle Verstärkungen des Autopiloten, der Weg der Stellantriebe (H145 ±5 % je Kanal, R44 ±8 %), das Tempo des Trimmmotors, der Pilot mit seiner Reaktionszeit, Böen und Ausfälle, damit auch alle angezeigten Zeiten und Winkel. SAS und Lagehaltung gibt es für die R44 zu kaufen, der Hover hold der R44 dient nur dem Vergleich. In der Ansicht «Controls» ist der Weg der Stellantriebe dreimal, die Neigung der Rotorscheibe viermal grösser gezeichnet. Es gelten das Flughandbuch und die Flugschule.
