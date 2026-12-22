# Pistenzustand: kontaminierte Pisten und Bremsen (Contaminated Runways)

`pistenzustand/` (Seitentitel «Contaminated Runways & Braking», auf Englisch) zeigt, wie eine Piste im Winter nass, verschneit und vereist wird und was das für Bremsen, Seitenwind und Landestrecke heisst, für die Fächer 032 Performance und 070 Operational Procedures (Dejan, dritte Vorschlagsrunde, 18.12.2026). Es ergänzt die Lektion «Wet runway» in `startstrecken/`; Flughafen, Piste 27 und Landschaft stammen von dort, das Flugzeug ist der A321neo.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/pistenzustand](https://djsunji.github.io/3dshizzl/pistenzustand/)

- Ein Wintertag in zehn Stufen (trocken, leichter Regen, Schauer, Regen wird Schnee, starker Schneefall, geräumt, kalte Nacht −17 °C, Eisregen, Tauwetter, enteist): die Piste wird dunkel und glänzt, Pfützen mit Regenringen, Slush, Schnee, Pressschnee, Eis mit Rissen, Schneewälle nach dem Räumen; Regen und Schnee fallen, Stratus als Volumenwolken.
- Reiter Runway: Belag, Tiefe und Bedeckung je Drittel, RWYCC je Drittel (Matrix nach GRF), «wet» oder «contaminated» (mehr als 25 % der Fläche), Pistenzustandsbericht ab dem Ende 09, Bremswirkung der Piloten.
- Reiter Landing: A321neo landet mit Autobrake LO, MED oder MAX und Umkehrschub (Leerlauf bei 70 kt); Gischt, Bugwelle, Aquaplaning (rotes Band, 9 × √p und 7.7 × √p), Verzögerung nach Bremsen, Umkehrschub, Luftwiderstand und Verdrängung; Seitenwind mit Abdriften (voller Umkehrschub drückt das Flugzeug weg, Abhilfe: Umkehrschub Leerlauf, Bremsen lösen); Landestrecke bei der Ankunft (× 1.15) und beim Dispatch (÷ 0.6, nass × 1.15).
- Reiter Take-off: Start oder Startabbruch in Slush und Wasser, Verdrängungs- und Aufprallwiderstand, kleinere V1, über 12.7 mm kein Start.
- 17 Lektionen in vier Gruppen (The runway surface, Braking, Aquaplaning, Limits and distances), je mit «Exam tip» und Frage; Beschriftung sparsam (nur der Code je Drittel).
- Ansichten: All, Surface, Thirds, TDZ (Piste) sowie All, Behind, Side, Wheels, Cockpit (Landung und Start).

## Bauen

Die Quellen liegen in `pistenzustand/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Matrix, Bericht, Reibung, Aquaplaning, Landung, Regeln und Start; `10-basis.js` Wintertag und Voreinstellungen; `20-szene.js` und `35-flughafen.js` aus `startstrecken/`; `25-wetter.js` Belag-Shader, Niederschlag, Wolken; `30-objekte.js` A321neo und Gischt; `40-ablauf.js` Abläufe; `50-anzeige.js` Werte und Tabellen; `60-lektionen.js`; `70-start.js`). `build.js` hängt `gemeinsam/volumenwolken.js`, den A321neo aus `a321neo/src/a321-auszug.js` und den Rahmen an.

```sh
node pistenzustand/src/build.js
node pistenzustand/src/pruefen.js
```

baut `pistenzustand/index.html` und prüft den Rechenkern (62 Prüfungen: RWYCC-Matrix, Bedeckung und Bericht, Aquaplaning, Landestrecken mit Autobrake und Umkehrschub, Seitenwind, Landestreckenregeln, Start in Slush). Im Browser steht `window.PZ` für Tests bereit.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Matrix und Regeln nach dem Global Reporting Format (ICAO Doc 9981, EASA AMC zu CAT.OP.MPA.311 und CAT.POL.A.230): nass bis 3 mm, Pressschnee Code 4 bei −15 °C oder kälter, sonst 3, Bedeckung 25/50/75/100 %, unter 10 % nicht gemeldet. Seitenwind-Grenzen sind Lehrwerte (38/38/29/25/20/15 kt für die Codes 6 bis 1), Distanzen Lehrwerte eines A321neo bei 73.5 t, keine Werte aus dem Flughandbuch.
