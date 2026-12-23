# Boeing CH-47F Chinook: schwerer Transporthubschrauber mit zwei Rotoren

`ch-47/` (auf Englisch) zeigt die Boeing CH-47F Chinook von aussen bis zur Turbinenschaufel: Zelle mit Seitentanks und Heckrampe, zwei gegenläufige Dreiblattrotoren hintereinander, Synchronwelle und fünf Getriebe, zwei T55-GA-714A in Gondeln am hinteren Pylon, Steuerung mit Mischeinheit, Kraftstoff, Hydraulik, Elektrik, Feuerlöschanlage, Lasthaken und Cockpit (021 Flugzeugkunde und 082 Aerodynamik Hubschrauber; Dejan, 22.12.2026). Reiter Lessons · Parts · Run · View · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/ch-47](https://djsunji.github.io/3dshizzl/ch-47/)

- 80 Bauteile zum Antippen, Heranzoomen, Ausblenden und Durchsichtigmachen; Rampe öffnen, Kabine beladen, Triebwerke aufschneiden
- Zwei Rotoren ohne Heckrotor: Drehmoment, überlappende Blattkreise, Steuerung über Unterschiede zwischen vorn und hinten, zyklische Längstrimmung (LCT), Schwerpunkt zwischen den Rotoren
- APU und beide Triebwerke anlassen, schweben mit Bodeneffekt, Container an einem oder zwei Haken heben, ein Triebwerk ausfallen lassen, Autorotation, Triebwerksbrand
- Hydrauliksysteme, Generatoren, Querverbindung im Kraftstoff und Flugregelung einzeln schalten; die Anzeigen im Cockpit laufen mit
- 25 Lektionen, je mit Erklärung, Knöpfen, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `ch-47/src/`: `page.html` und `js/` (`00-rechnen.js` Rechenkern, auch mit `node` prüfbar; `05-grundlagen.js`; `07-flugplatz.js`; `10-zelle.js`; `20-antrieb.js`; `25-triebwerk.js`; `30-systeme.js`; `40-texte.js`; `45-lektionen.js`; `50-lauf.js`; `55-pfeile.js`; `60-bedienung.js`; `70-start.js`).

```sh
node ch-47/src/build.js
node ch-47/src/pruefen.js
```

`build.js` fügt alles zu `ch-47/index.html` zusammen und nimmt den Rahmen und die Volumenwolken aus `gemeinsam/`. Mit `DEBUG=1` entsteht `debug.html` für automatische Prüfungen; sie gehört nicht ins Repository.

## Quellen

- Boeing, Datenseite CH-47F: Rotordurchmesser, Länge, Breite, Höhe, Triebwerksleistung, Höchstmasse, Geschwindigkeit, Dienstgipfelhöhe
- TM 1-1520-240-10, Handbuch der CH-47D: Aufbau von Rotor, Antrieb, Steuerung und Systemen
- NASA 19840022225: Übersetzungen der Getriebe
- Fotos der CH-47F als Vergleich für die Form

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Angenähert und nicht aus einer Werksquelle bestätigt sind: Rotordrehzahl 225/min, Abstand der Rotorköpfe, Radstand und Spurweite, Masse der Kabine, Grenzen der Lasthaken und der Getriebe, Hydraulikdruck, Bauart der APU, Leitungsführung und das Innere der Triebwerke. Die Systeme folgen teils dem Handbuch der CH-47D; die CH-47F kann abweichen. Leistungsbedarf, Temperaturen, Zeiten beim Anlassen und die Autorotation sind vereinfacht gerechnet. Die Seriennummer ist erfunden. Es gilt das Flughandbuch des einzelnen Hubschraubers.

## Überarbeitung 23.12.

Form und Lack wurden mit Fotos verglichen: Nase, Fenster, Pylone, Gondeln und Rampe haben neue Umrisse. Die Sonne wirft echte Schatten; sie schalten sich aus, sobald die Haut durchsichtig ist. Die Scheiben sind von aussen getönt und von innen klar. `build.js` korrigiert ausserdem den Rand der Volumenwolken, der sonst türkis leuchtet.
