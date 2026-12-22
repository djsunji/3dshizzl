# Agusta A109S Grand: schneller Turbinenhubschrauber

`a109/` (auf Englisch) zeigt den Agusta A109S Grand (AgustaWestland, heute Leonardo) von aussen bis zur Turbine: Zelle, Einziehfahrwerk, Rotorkopf, Taumelscheibe, Getriebe, Freiläufe, Heckrotor, zwei PW207C, Kraftstoff, Hydraulik, Elektrik und Cockpit (021 Flugzeugkunde und 082 Aerodynamik Hubschrauber; Dejan, 22.12.2026). Reiter Lessons · Parts · Run · View · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/a109](https://djsunji.github.io/3dshizzl/a109/)

- Rund 80 Bauteile zum Antippen, Ausblenden und Durchsichtigmachen; das linke Triebwerk lässt sich aufschneiden (Radialverdichter, Umkehrbrennkammer, freie Nutzturbine, Untersetzungsgetriebe)
- Triebwerke mit FADEC anlassen, schweben, ein Triebwerk ausfallen lassen, Autorotation, Triebwerksbrand löschen
- Fahrwerk im Flug ein- und ausfahren; die Leistung ändert sich mit dem Widerstand
- Förderpumpen und Querventil: eine Pumpe versorgt beide Triebwerke
- 22 Lektionen in sechs Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `a109/src/`: `page.html` und `js/` (`00-rechnen.js` Rechenkern, auch mit `node` prüfbar; `05-grundlagen.js`; `07-flugplatz.js`; `10-zelle.js`; `12-fahrwerk.js`; `20-antrieb.js`; `25-triebwerk.js`; `30-systeme.js`; `40-texte.js`; `45-lektionen.js`; `50-lauf.js`; `55-pfeile.js`; `60-bedienung.js`; `70-start.js`). Der Aufbau folgt dem H145.

```sh
node a109/src/build.js
node a109/src/pruefen.js
```

`build.js` fügt alles zu `a109/index.html` zusammen und nimmt den Rahmen und die Volumenwolken aus `gemeinsam/`. Mit `DEBUG=1` entsteht `debug.html` für automatische Prüfungen; diese Datei gehört nicht ins Repository.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Hauptmasse, Massen und Grenzen nach den Musterzulassungen der EASA: R.005 (A109S) und IM.E.017 (PW207C). Einzelne Werte stammen von den Schwestermustern und sind bezeichnet: 384 RPM vom A109E, 140 KIAS für das Fahrwerk vom AW109SP. Die Kontur ist aus einem Seitenfoto zurückgerechnet und mit dem Dreiseitenriss verglichen. Angenähert sind das Innere von Getriebe und Triebwerk, der Einziehweg des Fahrwerks, die Aufteilung der Tanks, die Anordnung im Cockpit, Leitungen, Leistungskurve, Temperaturen und Autorotation. Es gilt das Flughandbuch des einzelnen Hubschraubers.
