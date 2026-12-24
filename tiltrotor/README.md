# Tiltrotor & Compound Helicopter

`tiltrotor/` (Seitentitel «Tiltrotor & Compound Helicopter», auf Englisch) zeigt zwei Wege aus der Fahrtgrenze des Hubschraubers, für das Fach 082 Principles of Flight Helicopter (Dejan, 23.12.2026): den Tiltrotor Leonardo AW609 und den Compound-Hubschrauber Airbus RACER, zum Vergleich mit der H145. Reiter Lessons · Fly · Compare · Practice. Wirbelring und Blattabriss im Einzelnen stehen in `rotorgrenzen/`, der Rotor im Vorwärtsflug in `translational-lift/`, Schweben mit Strahlschub in `f-35b/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/tiltrotor](https://djsunji.github.io/3dshizzl/tiltrotor/)

- AW609 mit schwenkenden Gondeln, Proprotoren mit 40° Verwindung, Flaperons, Verbindungswelle und Fahrwerk; RACER mit Kastenflügel und zwei Druckpropellern; beide neu gebaut, die H145 kommt aus `h145/`
- Gerechnete Umwandlung vom Schweben in den Flugzeugmodus und zurück, dazu zu früh und zu spät geschwenkt; auch von Hand mit dem Gondelschalter
- Conversion Corridor als Diagramm mit laufendem Punkt; die Flugbahn ist nach dem Flügelanteil gefärbt
- Kräfte als Pfeile: Rotorschub, Flügelauftrieb, Propeller, Widerstand, Gewicht
- Rotorstrahl auf dem Flügel (Download), Wirbelring an einem Rotor, Ausfall eines oder beider Triebwerke, Drehmomentausgleich ohne Heckrotor, langsamer drehender Rotor
- Drei Muster nebeneinander bei gleicher Fahrt: Leistung pro Tonne, Flügelanteil, Machzahl der Blattspitze, Flächenbelastung. Antippen eines Diagramms setzt die Fahrt
- 29 Lektionen in sechs Gruppen; Übung mit Korridor, Regeln und Rechnen

## Bauen

Die Quellen liegen in `tiltrotor/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `28-formen.js` und `30-modelle.js` Flugzeuge; `31-stellen.js` Flugzeuge stellen, Flug von Hand; `41-luft.js` Luftteilchen; `42-zeichen.js` Pfeile, Flugbahn, Schilder; `50-diagramme.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Ablauf, Kameras, Bedienung).

```sh
node tiltrotor/src/build.js
node tiltrotor/src/pruefen.js
```

`build.js` fügt alles zu `tiltrotor/index.html` zusammen. Szene, Flugplatz und Wolken kommen aus `helikopter-leistung/src/js/` und `circling/src/js/`, die Luftteilchen und das Gerüst der Diagramme aus `rotorgrenzen/src/js/`, die H145 über `gemeinsam/heli-auszug.js`, der Rahmen aus `gemeinsam/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.TILT`: `window.TILT_STOP = true` vor dem Laden hält die Schleife an, `TILT.advance(s)` und `TILT.render(now, dt)` rechnen und zeichnen ein Bild.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Echte Werte des AW609 (Leonardo, Pilotenbericht der Aviation Week): Abmessungen, 8 t, 275 kt, 25'000 ft, Gondeln 95° bis 0°, 40° Verwindung, Flaperons 66° im Schweben, 84 % Drehzahl im Flugzeugmodus. RACER nach Mitteilungen von Airbus: Erstflug 25.4.2024, 240 kt im Horizontalflug, Flügel trägt im Reiseflug etwa die Hälfte, Rotor bis 15 % langsamer, rechter Propeller im Schweben umgekehrt. Download und Autorotation (3100 ft/min bei 80 kt) stammen vom Versuchsträger XV-15 (NASA). Für den AW609 ist kein öffentlicher Korridor bekannt: die Fahrten zu jedem Gondelwinkel sind Lehrwerte, der Form der XV-15 nachgebildet. Lehrwerte sind auch Flügelflächen, Widerstand, Auftriebs- und Leistungskurven, der Anteil des Heckauslegers und die Abmessungen von Flügel und Propellern des RACER (aus Fotos gemessen). Die Form der AW609 ist nach Textangaben gebaut. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
