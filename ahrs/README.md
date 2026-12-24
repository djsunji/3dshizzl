# AHRS und MEMS-Kreisel (AHRS & MEMS Gyros)

`ahrs/` (Seitentitel «AHRS & MEMS Gyros: Tiny Vibrating Sensors Replace the Spinning Gyro», auf Englisch) zeigt für 022 Instrumentation, wie winzige schwingende Sensoren den Kreisel ersetzen und wie daraus Lage und Kurs im Cockpit werden (Dejan, 23.12.2026). Reiter Lessons · Gyro · Fly · Practice. Wendezeiger und Kreiselgesetze stehen in `instrumente/`, der Laserkreisel und das IRS in `traegheitsnavigation/`, Deviation und Flux Valve in `compass-swing/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/ahrs](https://djsunji.github.io/3dshizzl/ahrs/)

- Der Chip: ein Stimmgabel-Kreisel aus Silizium auf dem Drehtisch. Zwei Massen schwingen gegeneinander, die Corioliskraft schiebt ihre Rahmen zur Seite, Kondensatorfinger messen den Weg. Drehrate und Stösse lassen sich einstellen, ein Oszilloskop zeigt die Signale
- Drehteller mit freier und geführter Kugel, zwei Beschleunigungsmesser (geneigt oder beschleunigt), Kreisel, Ringlaser und MEMS im gleichen Massstab, das offene Gerät mit drei Achsen, 48 driftende Kreisel, Nordsuche mit der Erddrehung
- Die Diamond DA42 fliegt mit gerechneten Sensoren und Lagefilter. Das rosa Flugzeug zeigt, was die AHRS glaubt, das PFD zeigt dasselbe. Kreisel allein, Beschleunigungsmesser allein, gemischt, mit GPS und Fahrt; in der Kurve, beim Startlauf, in Turbulenz und während einer Stunde
- GPS, Luftdaten, Magnetometer und Kreisel einzeln ausschalten: das PFD reagiert wie bei einem Garmin G1000 bis zum roten X, danach Ausrichten im Flug. Die Glasansicht zeigt Geräte und Leitungen
- Ausrichten am Boden: still, vom Schlepper gedreht, mit einem Lastwagen neben dem Magnetometer. Zwei AHRS mit Vergleich (ROL MISCOMP) und Notinstrument
- 24 Lektionen in fünf Gruppen, je mit Erklärung, «Exam tip» und Frage; Reiter Practice mit gerechneten Aufgaben und Theoriefragen

## Bauen

Die Quellen liegen in `ahrs/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Sensoren, Lagefilter, Flüge, Ausrichten, Stimmgabel, Drift und Aufgaben, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-flugzeug.js` DA42, rosa Schatten, Geräte und Leitungen; `40-labor.js` Chip, Beschleunigungsmesser, Drehteller, drei Kreisel, offenes Gerät; `45-zeiger.js` Fächer und Nordsuche; `50-anzeigen.js` PFD und Karten; `55-ablauf.js` Befehle; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Menü, Bedienung).

```sh
node ahrs/src/build.js
node ahrs/src/pruefen.js
```

`build.js` fügt alles zu `ahrs/index.html` zusammen und holt die DA42 aus `da42/`, Bühne und Welt aus `warnsysteme/`, Rahmen, Volumenwolken und Glasmensch aus `gemeinsam/`. `pruefen.js` fliegt alle Abläufe nach und prüft Lektionen und Aufgaben. `window.AHRS` steht für Tests immer zur Verfügung, `window.AHRS_STOP = true` hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Verhalten bei ausgefallenen Eingängen und Vergleichsgrenzen nach dem Garmin G1000 Pilot's Guide, Ausrichten nach FAA SAFO 14004 und CASA AWB 34-019, Chip nach Analog Devices (iMEMS). Filterzeiten, 40 s bis zum roten X, 18 s Ausrichten im Flug, Drift- und Temperaturkurven sind Lehrwerte. Die Bewegungen im Chip sind stark verlangsamt und vergrössert, die Einbauorte in der DA42 schematisch.
