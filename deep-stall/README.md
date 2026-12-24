# Deep Stall & T-Tail: wenn das Leitwerk im Windschatten des Flügels liegt

`deep-stall/` (Seitentitel «Deep Stall & T-Tail», auf Englisch) zeigt für 081 Principles of Flight, warum ein Flugzeug mit T-Leitwerk im Strömungsabriss gefangen bleiben kann: Der Nachlauf des Flügels trifft das Höhenleitwerk, und die Nase kommt nicht mehr herunter (Dejan, 24.12.2026). Geflogen wird mit dem Bombardier CRJ900, zum Vergleich mit dem A321neo und seinem tiefen Leitwerk. Reiter Lessons · Fly · Tunnel · Compare · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/deep-stall](https://djsunji.github.io/3dshizzl/deep-stall/)

- Nachlauf von Flügel und Triebwerksgondeln, abgerissene Flächen in Rot, Wollfäden auf dem Leitwerk, Anstellwinkel zwischen Nase und Flugweg, Nickmoment als Bogen am Heck
- Sieben Abläufe: Rüttler, Drücker, Deep Stall mit ausgeschaltetem Drücker, Höhenruder ohne Hydraulik, weglaufende Trimmung, Bremsschirm am Heck und tiefes Leitwerk. Jeder läuft richtig, zu spät, falsch oder ohne Reaktion
- Reiter Fly: Steuersäule, Schub, Trimmung, Drücker und Schirm selbst bedienen, am Ende folgt eine Auswertung. «Surprise me» verbirgt den Anstellwinkel wie in den meisten Cockpits
- Reiter Tunnel: Anstellwinkel, Höhenruder, Trimmung und Schwerpunkt frei einstellen, dazu die Momentenkurve
- Reiter Compare: sechs Vergleiche mit zwei oder drei Flugzeugen
- Reiter Practice: Lage an den Zeichen im Cockpit erkennen und den ersten Griff wählen, dazu 16 Prüfungsfragen
- 23 Lektionen in acht Gruppen, je mit Erklärung, «Exam tip» und Frage

`grenzschicht/` zeigt den Abriss am Flügel, `tailplane-stall/` das vereiste Leitwerk, `upset-recovery/` das Abfangen eines A321neo.

## Bauen

Die Quellen liegen in `deep-stall/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Flugrechnung, Piloten und Auswertung, auch mit `node` prüfbar; `10-basis.js` Zustand und Vergleiche; `30-flugzeug.js` CRJ900 und A321neo mit beweglichem Leitwerk; `32-bild.js` Nachlauf, Winkel, Moment, Wollfäden, Schirm, Flugweg; `35-saeule.js` Steuersäule; `40-anzeigen.js`; `50-ablauf.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Menü, Bedienung).

```sh
node deep-stall/src/build.js
node deep-stall/src/pruefen.js
```

`build.js` fügt alles zu `deep-stall/index.html` zusammen und holt die Flugzeuge aus `crj900/` und `a321neo/`, Bühne und Welt aus `warnsysteme/`, den Rahmen und die Volumenwolken aus `gemeinsam/`. `pruefen.js` vergleicht die Rechnung mit den Messwerten der NASA, fliegt alle Abläufe ohne Browser ab und prüft die Zahlen der Lektionen. `window.DST` steht für Tests immer zur Verfügung.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Die Nickmomente stammen aus Windkanalversuchen der NASA mit einem allgemeinen Verkehrsflugzeug mit T-Leitwerk ([Cunningham u. a., 20190000434](https://ntrs.nasa.gov/citations/20190000434)), nicht vom CRJ900. Weitere Grundlagen: NASA TN D-3370 und TM X-56882, FAA AC 120-109A. Masse, Schub, Warnwinkel, Höhenverluste, Schubverlust im Nachlauf, das Verhalten des Hilfsruders und der A321neo jenseits des Abrisses sind Lehrwerte. Rollen und Gieren sind weggelassen. Die Unfälle werden nicht nachgeflogen, das Modell zeigt nur das Muster. Es gilt immer das Flughandbuch. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
