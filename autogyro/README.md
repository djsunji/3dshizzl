# Autogyro

`autogyro/` (Seitentitel «Autogyro», auf Englisch) zeigt einen Tragschrauber, dessen Rotor ohne Motor dreht, für das Fach 082 Principles of Flight Helicopter (Dejan, 24.12.2026). Das Vorbild ist der AutoGyro MTOsport mit Rotax 914. Reiter Lessons · Fly · Practice. Die Autorotation des Hubschraubers steht in `autorotation/`, die Rotorköpfe in `rotorkoepfe/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/autogyro](https://djsunji.github.io/3dshizzl/autogyro/)

- Autogyro und R44 nebeneinander: Beim Hubschrauber geht die Luft nach unten durch den Rotor, beim Autogyro kommt sie von unten
- Angetriebener, antreibender und abgerissener Bereich auf der Scheibe, dazu die Kräfte am Blattschnitt zum Antippen
- Der Rotor findet seine Drehzahl selbst: zu langsam, zu schnell, schwerer, in der Kurve
- Rotorkopf aus der Nähe: Der Knüppel kippt den ganzen Kopf, die zwei Blätter wippen auf einem Gelenk
- Start mit Vorrotation, Balancieren und Beschleunigen; Schlagen der Blätter bei zu wenig Drehzahl; zu früh gestiegen
- Leistungskurve, senkrechtes Sinken ohne Strömungsabriss, schneller Flug
- Motorausfall, Gleiten, Flare und Höhe-Fahrt-Diagramm: Diagramm antippen, der Motor fällt genau dort aus
- Wenig Last am Rotor und das Überschlagen nach vorn bei hoher Schublinie
- Selber fliegen mit Tasten oder zwei Knüppeln auf dem Handy: Start, Landung, Motorausfall. Die Querlage hält das Modell, beim Flare hilft es
- 23 Lektionen in sechs Gruppen; Übung «Decide», Regeln und Rechnen mit Zufallswerten

## Bauen

Die Quellen liegen in `autogyro/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `06-karte.js` erzeugte Karte der Motorausfälle; `10-basis.js` Zustand; `29-lack.js` Lack mit gerechneten Farbfeldern und runde Formen; `30-modell.js` MTOsport und R44; `41-luft.js` Luftteilchen; `42-zeichen.js` Scheibe, Kräfte, Flugbahn, Schilder; `50-diagramme.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Bedienung, selber fliegen).

```sh
node autogyro/src/tabelle.js   # nur nach Änderungen am Rechenkern, rund 20 s
node autogyro/src/build.js
node autogyro/src/pruefen.js
```

`build.js` fügt alles zu `autogyro/index.html` zusammen. Szene, Flugplatz und Wolken kommen aus `helikopter-leistung/src/js/` und `circling/src/js/`, die Formen aus `rotor-configurations/src/js/`, Luftteilchen und Diagrammgerüst aus `rotorgrenzen/src/js/`. Berge, Bäume und Spiegelungen schärft `natur.js` beim Zusammenfügen nach (nur in diesem Modell), der Rest bleibt gleich, Rahmen, Volumenwolken und die gläsernen Menschen aus `gemeinsam/`, die R44 schneidet `gemeinsam/heli-auszug.js` aus den Quellen von `r44/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.GYRO`: `window.GYRO_STOP = true` vor dem Laden hält die Schleife an, `GYRO.advance(s)` und `GYRO.render(now, dt)` rechnen und zeichnen ein Bild.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Aus dem Flughandbuch des MTOsport (2010) stammen: Masse und Abmessungen, Drehzahlgrenzen (grün 200 bis 550, rot 610 RPM, im Flug mindestens 280), Vorrotation auf 200 RPM, VNE 104 kt, bestes Steigen 56 kt, langsamstes Sinken 35 kt, bestes Gleiten 52 kt mit rund 1 : 4, Startlauf 20 bis 170 m, Landelauf 0 bis 20 m, höchstens 60° Querlage, keine negative Last. Die Bereiche der Scheibe und das Verhalten folgen dem FAA Gyroplane Flying Handbook (FAA-H-8083-21), die Schublinie dem CAA Paper 2009/02.

Lehrwerte aus der eigenen Rechnung sind: Leistungskurve, Drehzahlverläufe, das Höhe-Fahrt-Diagramm, Aufsetzwerte und alle Fehlerfälle. Das Modell sinkt etwas schneller als das Handbuch angibt. Die 25 cm hohe Schublinie in «Power push-over» ist eine Lehrvariante, der echte MTOsport hat sie nahe am Schwerpunkt. Das 3D-Modell ist nach Massen und Beschreibungen gebaut, nicht mit einem Foto verglichen. Ein eigenes EASA-Lernziel für Autogyros ist nicht belegt: Prüfungsnah sind die Autorotation, die Bereiche der Rotorscheibe, die Auftriebsungleichheit und wenig Last am Rotor. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
