# Piper Arrow: Einziehfahrwerk und Verstellpropeller

`piper-arrow/` (auf Englisch) zeigt die Piper Arrow PA-28R-201 von aussen bis zum Kolben (021 Flugzeugkunde, 022 Instrumente, 081 Aerodynamik; Dejan, 22.12.2026). Neu gegenüber der Cessna 172 sind das hydraulische Einziehfahrwerk und der Propeller mit konstanter Drehzahl. Reiter Lessons · Parts · Run · View · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/piper-arrow](https://djsunji.github.io/3dshizzl/piper-arrow/)

- 29 Lektionen: Überblick, Verstellpropeller (Blattwinkel, Nabe, Regler, Ladedruck und Drehzahl, Propellercheck), Fahrwerk (Aufbau, Hydraulik, Wählhebel und Lampen, Notausfahren), Motor, Systeme, Start und Landung. Je mit Knöpfen, «Exam tip» und Frage
- Regler zum Hineinschauen: Fliehgewichte, Feder und Steuerschieber bewegen sich, das Öl fliesst zur Nabe oder zurück, die Blätter drehen sich mit
- Fahrwerk mit elektrischer Hydraulikpumpe, Druckschalter, Verriegelungen, drei grünen Lampen, Warnlampe und Horn, Sperre am Boden, Notablass und automatischem Ausfahren
- Motor IO-360 mit Einspritzung: anlassen, Magnet- und Propellercheck, aufschneiden, auseinanderziehen, in Zeitlupe oder von Hand drehen
- Start und Landung auf der Piste, dazu Störungen: Öldruck, Hydraulik und Motorpumpe
- 129 Bauteile zum Antippen, Ausblenden und Durchsichtigmachen. «Zoom to it» macht die Haut durchsichtig, wenn das Teil darunter liegt

## Bauen

Die Quellen liegen in `piper-arrow/src/`: `page.html` und `js/` (`00-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-zelle.js`; `12-fahrwerk.js`; `15-propeller.js`; `20-motor.js` und `25-motor-innen.js` nach der Cessna 172; `27-regler.js`; `30-systeme.js`; `35-hydraulik.js`; `40-texte.js`; `45-lektionen.js`; `50-lauf.js`; `60-bedienung.js`; `70-start.js`).

```sh
node piper-arrow/src/build.js
node piper-arrow/src/pruefen.js
```

`build.js` fügt alles zu `piper-arrow/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/`. Mit `DEBUG=1` entsteht `debug.html` für automatische Prüfungen (nicht einchecken).

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Hauptmasse, Grenzen und Systemwerte folgen dem Musterkennblatt 2A13 der FAA, dem Wartungshandbuch 761-639 und dem Flughandbuch. Angenähert sind die Konturen zwischen den bekannten Massen, das Innere von Nabe und Regler, Leitungen, Einbauorte kleiner Teile und die Fahrten, bei denen das automatische Ausfahren anspricht. Leistung und Flug sind vereinfacht. Es gilt das Flughandbuch des einzelnen Flugzeugs.
