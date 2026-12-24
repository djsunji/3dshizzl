# Rotor Configurations

`rotor-configurations/` (Seitentitel «Rotor Configurations», auf Englisch) vergleicht die Rotoranordnungen des Hubschraubers für das Fach 082 Principles of Flight Helicopter (Dejan, 23.12.2026): Einzelrotor mit Heckrotor (UH-60L), Tandem (CH-47F), koaxial (Kamov Ka-32) und ineinandergreifend (Kaman K-MAX). Reiter Lessons · Controls · Compare · Practice. Heckrotor, Fenestron und NOTAR im Einzelnen stehen in `heckrotor/`, der CH-47F als ganzes Flugzeug in `ch-47/`, Tiltrotor und Compound in `tiltrotor/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/rotor-configurations](https://djsunji.github.io/3dshizzl/rotor-configurations/)

- Ka-32 und K-MAX neu gebaut, UH-60L und CH-47F kommen als volle Modelle aus `uh-60/` und `ch-47/`; alle vier auch nebeneinander
- Drehmomente auf den Rumpf als Bogen und Balken: der Heckrotor hält dagegen, zwei gegenläufige Rotoren heben sich auf
- Nicken, Rollen, Gieren und Steigen bei jedem Muster: was macht welcher Rotor, was macht der Rumpf. Auch von Hand mit Reglern
- Luft als Teilchen: der hintere Rotor des Tandems und der untere Rotor des Koaxialen arbeiten in bewegter Luft
- Umkehr der Pedalwirkung bei wenig Leistung und in der Autorotation, mit und ohne Umschalter
- Abstand der Blattspitzen beim Koaxialen über der Fahrt, Blattabstand beim K-MAX je nach Stellung der Rotoren zueinander, Servoklappen am Blatt
- Sieben Diagramme: Leistung über der Fahrt, Leistung im Schweben, Flächenbelastung, Pedalwirkung, Blattspitzen, Gleichlauf, hinterer Rotor
- 25 Lektionen in fünf Gruppen; Übung mit Erkennen, Regeln und Rechnen

## Bauen

Die Quellen liegen in `rotor-configurations/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `28-formen.js` und `30-modelle.js` Hubschrauber; `31-stellen.js` Hubschrauber stellen und steuern; `41-luft.js` Luftteilchen; `42-zeichen.js` Pfeile, Bögen, Scheiben, Schilder; `50-diagramme.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Ablauf, Kameras, Bedienung).

```sh
node rotor-configurations/src/build.js
node rotor-configurations/src/pruefen.js
```

`build.js` fügt alles zu `rotor-configurations/index.html` zusammen. Szene, Flugplatz und Wolken kommen aus `helikopter-leistung/src/js/` und `circling/src/js/`, die Luftteilchen und das Gerüst der Diagramme aus `rotorgrenzen/src/js/`, die Person als Massstab aus `offshore-hoist/src/js/`, UH-60L und CH-47F über `gemeinsam/heli-auszug.js`, der Rahmen aus `gemeinsam/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.ROCO`: `window.ROCO_STOP = true` vor dem Laden hält die Schleife an, `ROCO.advance(s)` und `ROCO.render(now, dt)` rechnen und zeichnen ein Bild.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Echte Werte: Ka-32A11BC nach EASA-Musterzulassung R.133 (Rotor 15.90 m, 272 rpm, 11'000 kg, VNE 140 kt, 2 × 2200 shp), Abstand der Rotoren 1.40 m nach Jane's; K-MAX nach Musterzulassung der K-1200 (Rotor 14.73 m, Maste 25° auseinander, 260 rpm, 3175 kg ohne und 5443 kg mit Aussenlast, 1350 shp, VNE 100 kt). Der Verlauf des Abstands der Blattspitzen über der Fahrt und die rund 5 % Vorteil des Koaxialrotors im Schweben folgen der NASA TP-3675. Lehrwerte sind Widerstandsflächen, Einfluss der Rotoren aufeinander, Leistungskurven, Blatttiefe des K-MAX, Grösse der Steuerausschläge und die Grenze von 0.25 m für den Blattabstand. Schräglage der Scheiben und Bewegung des Rumpfs sind zur Deutlichkeit überzeichnet. Vereinfacht: der Abstand der Blattspitzen ist rund um die Scheibe gleich gezeichnet, und beim Rollen neigen sich am K-MAX beide Scheiben. Die Kennzeichen HB-XKA und HB-ZMX sind erfunden. Eine Nummer der EASA-Lernziele wurde nicht geprüft. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
