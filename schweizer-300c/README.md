# Schweizer 300C: Kolbenhubschrauber

`schweizer-300c/` (auf Englisch) zeigt den Schweizer 300C (Hughes 269C) von aussen bis zum Kolben: Zelle, Rotorkopf, Taumelscheibe, Riementrieb mit Kupplung, Freilauf, Getriebe, Motor und Cockpit (021 Flugzeugkunde und 082 Aerodynamik Hubschrauber; Dejan, 22.12.2026). Reiter Lessons · Parts · Run · View · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/schweizer-300c](https://djsunji.github.io/3dshizzl/schweizer-300c/)

- Rund 100 Bauteile zum Antippen, Ausblenden und Durchsichtigmachen; der Motor lässt sich aufschneiden und auseinanderziehen
- Motor anlassen, Rotor einkuppeln, Magnete prüfen, Nadeln trennen, abstellen. Doppeldrehzahlmesser und Instrumentenbrett laufen mit
- Schweben in 1 oder 10 m mit Bodeneffekt, Drehmoment und Pedale, Ausfall des Heckrotors, Autorotation auf die Piste, Bodenresonanz
- Rotorscheibe in Farbe: Anströmung am vorlaufenden und rücklaufenden Blatt je nach Fahrt
- 17 Lektionen in fünf Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `schweizer-300c/src/`: `page.html` und `js/` (`00-rechnen.js` Rechenkern, auch mit `node` prüfbar; `05-grundlagen.js`; `07-flugplatz.js`; `10-zelle.js`; `15-rotor.js`; `20-motor.js` und `25-motor-innen.js` aus der Cessna 172; `27-antrieb.js`; `30-systeme.js`; `40-texte.js`; `45-lektionen.js`; `50-lauf.js`; `60-bedienung.js`; `70-start.js`).

```sh
node schweizer-300c/src/build.js
node schweizer-300c/src/pruefen.js
```

`build.js` fügt alles zu `schweizer-300c/index.html` zusammen und nimmt den Rahmen und die Volumenwolken aus `gemeinsam/`. Mit `DEBUG=1` entsteht `debug.html` für automatische Prüfungen.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Hauptmasse, Drehzahlen und Grenzen nach dem [Flughandbuch S300C/269C](https://manualmachine.com/schweizer/s300c269c/20332856-user-manual). Konturen, Rohre, Leitungen und kleine Teile sind nach Fotos angenähert. Angenommen sind die Aufteilung der Untersetzung auf Riemen und Kegelräder und das Innere der Getriebe; das Höhen-Fahrt-Diagramm zeigt nur die typische Form. Leistung, Kräfte und Autorotation sind vereinfacht. Es gilt das Flughandbuch des einzelnen Hubschraubers.
