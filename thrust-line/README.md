# Thrust Line & Pitch: warum mehr Schub die Nase hebt oder senkt

`thrust-line/` (Seitentitel «Thrust Line & Pitch», auf Englisch) zeigt für 081 Principles of Flight, was der Schub mit der Längslage macht, wenn er nicht durch den Schwerpunkt geht (Dejan, 23.12.2026). Reiter Lessons · Fly · Balance · Compare · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/thrust-line](https://djsunji.github.io/3dshizzl/thrust-line/)

- Vier Flugzeuge mit verschiedener Schublinie: Airbus A321neo (unter dem Schwerpunkt), Pilatus PC-24 (etwas darüber, mit abgelenktem Strahl), Cessna 172 (fast durch den Schwerpunkt, dafür Propellerstrahl am Leitwerk), Lake LA-4-200 (Druckpropeller hoch über dem Rumpf)
- Im Bild: gelbe Schublinie, Schwerpunkt, Hebelarm, Drehpfeile für Schub und Höhenruder, Propellerstrahl. Die Anzeige trennt das Moment nach Schublinie, Strahl, Höhenruder und Stabilität
- Reiter Fly: Durchstarten mit A321neo und Lake, langsamer Flug mit Trimmung weit Nase hoch, Abfangen aus dem Strömungsabriss und Fliegen nur mit Schub. Selbst fliegen, nach Lehrbuch oder mit typischen Fehlern ansehen, am Ende eine Auswertung. «Thrust only» ändert nur den Schub und lässt die Ruder stehen
- Reiter Balance: Schub, Fahrt, Trimmung und Schwerpunkt verstellen und ablesen, wie viel Höhenruder nötig ist und wann es nicht mehr reicht
- Reiter Compare: bis zu vier Flugzeuge oder Piloten nebeneinander, dazu die Flugwege
- Reiter Practice: «Which way?» (was tut die Nase, was tut die Hand) und 16 Prüfungsfragen
- 23 Lektionen in vier Gruppen (The lever arm, The tail joins in, Speed and trim, In operation), je mit Erklärung, «Exam tip» und Frage. Ereignisse: Bournemouth 2007, Bagdad 2003

## Bauen

Die Quellen liegen in `thrust-line/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Flugrechnung, Vorführungen, Piloten und Auswertung, auch mit `node` prüfbar; `10-basis.js` Zustand und Vergleiche; `28-lake.js` die Lake; `30-flugzeug.js` die vier Flugzeuge; `32-bild.js` Schublinie, Pfeile, Strahl, Flugweg; `35-horn.js` Steuerhorn und Sidestick; `40-anzeigen.js` Anzeige und Verlauf; `50-ablauf.js` Ablauf; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Menü, Bedienung).

```sh
node thrust-line/src/build.js
node thrust-line/src/pruefen.js
```

`build.js` fügt alles zu `thrust-line/index.html` zusammen und holt die A321neo aus `a321neo/`, die PC-24 aus `gemeinsam/flugzeug-auszug.js`, die Cessna 172 aus `instrumente/`, die Bauhilfen für die Lake aus `tailplane-stall/`, Bühne und Welt aus `warnsysteme/`, Rahmen und Volumenwolken aus `gemeinsam/`. Nach Änderungen dort neu bauen. `pruefen.js` fliegt alle Vorführungen ohne Browser ab und prüft die Aussagen und Knöpfe der Lektionen. `window.TLP` steht für Tests zur Verfügung.

## Quellen

- AAIB Aircraft Accident Report 3/2009, Boeing 737-3Q8 G-THOF, Bournemouth, 23. September 2007 (44° Nase hoch, 82 kt)
- FAA AC 120-109A, Stall Prevention and Recovery Training (zuerst Nase tief, Schub nach Bedarf)
- Berichte zum Airbus A300 der DHL, Bagdad, 22. November 2003 (Flug nur mit Schub)
- FAA, Summary of the Review of the Boeing 737 MAX (Zweck von MCAS)
- Kitplanes «Thrust Line Effects», AVweb und Wikipedia zur Lake, AOPA und AIN zur Düse der PC-24 (rund 3° nach oben)
- Lake LA-4-200: nach veröffentlichten Massen und einem Foto von Wikimedia Commons gebaut

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Hebelarme, Beiwerte, Schub, Hochlaufzeiten, Trimmgeschwindigkeiten und Höhenverluste sind Lehrwerte, keine Herstellerdaten. Bournemouth (Boeing 737-300) und Bagdad (A300) werden mit der A321neo nachgestellt, dafür ohne die Hilfe der Flugrechner. Bei langen Flugwegen sind die Höhen fünffach gezeichnet und im Bild so angeschrieben. Es gelten Handbuch und Verfahren des Betreibers. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
