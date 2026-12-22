# Lockheed U-2A: Spionageflugzeug für 70 000 ft

`u-2a/` (auf Englisch) zeigt die Lockheed U-2A von aussen bis zur Turbine: langer, schmaler Flügel, abnehmbares Heck, zwei Fahrwerksbeine hintereinander, Stützräder (Pogos), J57-Triebwerk, Tanks, Seilsteuerung, Druckanzug, Kamera und Driftvisier (081 Aerodynamik, 033 Flugleistung, 021 Flugzeugkunde, dazu 040, 050, 061, 010; Dejan, 22.12.2026). Reiter Lessons · Parts · Fly · View · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/u-2a](https://djsunji.github.io/3dshizzl/u-2a/)

- 53 Bauteile zum Antippen, Ausblenden und Durchsichtigmachen; Heck abnehmen, Triebwerk aufschneiden
- «Coffin corner»: Überziehgeschwindigkeit und Mach-Schütteln laufen mit der Höhe zusammen, mit Kurvenlage und Masse
- Böenentlastung, Reisesteigflug über Stunden, Gleitflug nach Triebwerksausfall aus 70 000 ft
- Start mit abfallenden Pogos, Bodeneffekt, Landung mit Begleitauto und Ausrollen auf die Flügelkufe
- Gekrümmte Erde und dunkler Himmel in der Stratosphäre; die Wolkenfelder darunter sind Volumenwolken
- Kabine und Druckanzug beim Druckverlust, Kamera mit sieben Stellungen, Abdrift durch Seitenwind
- 22 Lektionen, je mit Erklärung, Knöpfen, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `u-2a/src/`: `page.html` und `js/` (`00-rechnen.js` Rechenkern, auch mit `node` prüfbar; `05-grundlagen.js`; `07-flugplatz.js` Vorfeld, Piste, Erde von oben; `10-zelle.js`; `12-fluegel.js` biegsamer Flügel; `15-cockpit.js`; `17-fahrwerk.js`; `18-boden.js` Begleitauto und Anlasswagen; `25-triebwerk.js`; `30-systeme.js`; `40-texte.js`; `45-lektionen.js`; `50-lauf.js`; `55-pfeile.js`; `60-bedienung.js`; `70-start.js`). Der Aufbau folgt der F/A-18C (`fa-18c/`).

```sh
node u-2a/src/build.js
node u-2a/src/pruefen.js
```

`build.js` fügt alles zu `u-2a/index.html` zusammen und nimmt den Rahmen und die Volumenwolken aus `gemeinsam/`. Mit `DEBUG=1` entsteht `debug.html` für automatische Prüfungen; diese Datei gehört nicht ins Repository.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Nach veröffentlichten Angaben (National Museum of the U.S. Air Force, aero-web, Merlin «Unlimited Horizons» der NASA, Wikipedia): Spannweite 80 ft, Länge 49 ft 7 in, Flügelfläche 600 sq ft, Streckung 10,67, Auslegung auf 2,5 g, 1335 US gal Kraftstoff, Schub rund 11 000 lbf. Es lag kein Dreiseitenriss vor: Die Umrisse sind aus diesen Massen und nach Beschreibungen angenähert. Ebenfalls angenähert oder als Lehrwerte gewählt sind Auftriebs- und Widerstandskurven, Grenzen für Überziehen und Mach-Schütteln, Massen und Zeiten der Flüge, das Innere des Triebwerks, Leitungen, Cockpit, Kamera und Geräteplätze. Die Landschaft ist erfunden.
