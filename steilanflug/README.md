# Steilanflug nach London City

`steilanflug/` (Seitentitel «Steep Approach: London City», auf Englisch) zeigt den Anflug mit 5,5° auf die kurze Piste von London City mit der E195-E2, aus 070 Operational Procedures und 032 Performance (Dejan, 23.12.2026). Reiter Lessons · Approach · Fly · Numbers · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/steilanflug](https://djsunji.github.io/3dshizzl/steilanflug/)

- Das echte London von Canary Wharf bis zum Flughafen: 16'585 Gebäude mit ihrer Höhe, Themse, Docks und Satellitenbild
- Gleitwege mit 3°, 4,49° und 5,5° im Vergleich, mit dem Abstand zu den Türmen unter dem Anflug
- Ganze Anflüge auf Piste 09 und 27: Sinkrate, Schub, Spoiler im Steep-Modus, Gegen- und Rückenwind
- Abfangen normal, zu spät oder zu früh, Heckabstand, doppelte weisse Lichter 360 m nach der Schwelle, Ausrollen trocken und nass
- Durchstarten aus 200 ft, mit einem Triebwerk oder über den Lichtern, mit dem Höhenverlust
- PAPI für 5,5°, gesehen von 3° bis 6,5°
- Selber landen mit dem Sidestick, in drei Stufen, mit Bewertung
- 22 Lektionen in fünf Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage

Stabilisierter Anflug und Durchstarten im Allgemeinen sind hier nur kurz erwähnt.

## Bauen

Die Quellen liegen in `steilanflug/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `22-boden.js` Boden und Wasser; `24-himmel.js`; `25-wolken.js`; `26-stadt.js` Gebäude, O2, Seilbahn, Bäume; `27-platz.js` Piste, EMAS, Lichter, PAPI; `30-objekte.js` Flugzeug, Bahnen, Rauch; `42-flug.js` abspielen und selber landen; `45-knueppel.js` Sidestick; `47-schilder.js`; `50-anzeige.js`; `60-lektionen.js`; `70-start.js`).

```sh
node steilanflug/src/build.js
node steilanflug/src/pruefen.js
```

`build.js` fügt alles zu `steilanflug/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/` und die E195-E2 aus `e195-e2/`. Stadt und Bilder (`london-daten.js` und fünf `.webp`) liegen daneben, die Skripte dafür in `src/daten/`. Für automatische Prüfungen gibt es `window.STA`.

## Quellen

- Piste, Lichter, PAPI und Rückblick: Berichte der AAIB zu London City (unter anderem G-CFAH), Angaben des Flughafens
- Regeln: EASA CAT.POL.A.245 (ab 4,5°, Höhe an der Schwelle unter 60 ft, mindestens 35 ft), CAT.POL.A.230, CS-25 Appendix Q
- Stand zum Plan mit 4,49°: Dezember 2026, eine Entscheidung der CAA war nicht bekannt
- Gebäude, Wasser und Strassen: © OpenStreetMap contributors (ODbL) und weitere über Overture Maps, 16.12.2026
- Bild: Copernicus Sentinel-2, 25.05.2026

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Beiwerte, Gewicht, Schub, Spoiler-Wirkung, Nicklage und Höhenverlust der E195-E2 sind Lehrwerte, keine Herstellerdaten. Der Steep-Modus ist nach frei zugänglichen Beschreibungen gebaut, nicht nach dem Flughandbuch. Vereinfacht sind auch: Der Boden ist eben, das PAPI steht auf beiden Seiten der Piste (nicht geprüft), seine Stufen von 0,5° sind ein Lehrwert, und in den Übersichten ist das Flugzeug grösser gezeichnet.
