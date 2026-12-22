# Funknavigation: VOR, ADF, RMI und HSI (Radio Navigation Instruments)

`funknavigation/` (Seitentitel «Radio Navigation: VOR, ADF, RMI & HSI», auf Englisch) zeigt die Funknavigationsinstrumente für das Fach 062 Radio Navigation (Dejan, 15.12.2026). Ein A321neo fliegt um eine VOR/DME (ALP) und ein NDB (SBK); links im Bild stehen bis zu drei Instrumente, die mitlaufen. Reiter Lessons · Fly · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/funknavigation](https://djsunji.github.io/3dshizzl/funknavigation/)

- Instrumente als Zeichnung im Bild: RMI mit VOR-Nadel (grün, einfach) und ADF-Nadel (gelb, doppelt), ADF mit fester Rose (relative Peilung), CDI mit OBS, 2° je Punkt, TO/FROM und OFF-Flagge, HSI mit Kurspfeil, Ablagebalken (5° je Punkt), TO/FROM, Steuerkursmarke, DME und CRS
- Im Bild: Kompassrose der VOR (missweisend, alle 10°, Ringe alle 10 NM), gewählter Kurs mit Richtungspfeilen, Linien zur VOR und zum NDB, Spur am Boden, auf Wunsch TO- und FROM-Seite mit dem Bereich von ±10°, Kegel über der VOR (cone of confusion), Dreieck aus Schrägabstand, Grundabstand und Höhe für das DME
- Reiter Fly: Autopilot Heading, VOR course (Abfangen mit 30°, 45° oder 90° und Halten mit Luvwinkel), NDB homing, NDB track und DME arc; Kurs (OBS), Höhe, TAS, Wind, Zeitraffer ×1 bis ×16, Flugzeug auf ein Radial setzen, Nachteffekt am ADF
- Reiter Practice: zufällige Lage, man liest das Instrument (Radial, QDM, ADF, TO/FROM, Lage des Kurses, Schrägabstand, Abfangkurs); erst nach der Antwort zeigen Rose, Linien und Werte die Lösung. Punkte bleiben im Browser
- 14 Lektionen in drei Gruppen (VOR and the RMI, ADF and NDB, HSI and DME), je mit «Exam tip» und Frage; Beschriftung sparsam nach Vorschlag B
- Ansichten Overview, Behind the A321, Map und From the side; Pfeiltasten drehen das Flugzeug, Leertaste hält an

## Bauen

Die Quellen liegen in `funknavigation/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Peilungen, Radial, QDM/QDR, CDI mit TO/FROM, DME, Autopilot, Flugschritt mit Wind und Übungsfragen, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` aus `driftdown/`; `25-gelaende.js` Landschaft, Rose, Kurs, Kegel, DVOR und NDB; `30-objekte.js` A321neo, Spur und Linien; `40-instrumente.js` RMI, ADF, CDI, HSI; `60-lektionen.js`; `65-uebung.js`; `70-start.js`). Der A321neo kommt aus `a321neo/src/a321-auszug.js`.

```sh
node funknavigation/src/build.js
node funknavigation/src/pruefen.js
```

baut `funknavigation/index.html` und prüft den Rechenkern (Radiale, QDM, relative Peilung, CDI, Kegel, DME, Abfangen mit Wind, Homing, DME-Bogen, 700 Übungsfragen). Im Browser steht `window.NAVI` für Tests bereit.

## Hinweis

Lernmodell, nicht für die Navigation. VOR/DME ALP 115.70, NDB SBK 382 kHz, Flugplatz und Landschaft sind erfunden. Missweisung überall 3° Ost. Höhen und Abstände im echten Massstab, Flugzeug und Anlagen stark vergrössert, die Zeit läuft schneller (×8). Kegel ab 50° Höhenwinkel, Nachteffekt als zufälliges Wandern der ADF-Nadel. Inhalt nach den EASA-Lernzielen 062 (VOR, ADF/NDB, DME, RMI, HSI). Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
