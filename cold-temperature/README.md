# Cold Temperature Corrections (Kältekorrektur)

Bei −30 °C ist man tiefer, als der Höhenmesser sagt. Eine Embraer E195-E2 fliegt im Winter auf Bardufoss in Nordnorwegen an, ein blauer Geist zeigt die angezeigte Höhe, das echte Flugzeug fliegt darunter, und über einem Hügel wird es knapp (033, 050, 022). Wie Druck und QNH wirken, steht in `hoehenmesser/`, die Mindesthöhen auf der Strecke in `mindesthoehen/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/cold-temperature](https://djsunji.github.io/3dshizzl/cold-temperature/)

- 22 Lektionen: zwei Luftsäulen mit gleich vielen Teilchen, 4 % je 10 °C, die Tabelle, Step-down fix, MDA und DA, Durchstart, MSA, ILS gegen Baro-VNAV, Temperaturgrenze auf der Karte, Radarführung, Meldung an ATC, Inversion
- Tabelle zum Antippen (die Luftsäulen zeigen den Wert) und Rechner für jeden Platz
- Fliegen: −50 bis +35 °C, LNAV, LNAV/VNAV oder ILS, mit und ohne Korrektur, mit FMS-Kompensation oder mit eigenen Zahlen
- Fenster «Side view» mit Gelände, Karte, Höhenmesser und wahrer Bahn
- Übung mit gerechneten Aufgaben und Regelfragen

## Bauen

```sh
node cold-temperature/src/build.js
node cold-temperature/src/pruefen.js
```

`build.js` fügt `cold-temperature/src/` zu `cold-temperature/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/` und die E195-E2 aus `e195-e2/`. `pruefen.js` rechnet Tabelle, Abstände zum Gelände, 84 Flüge und die Fragen nach. `cold-temperature/werkzeug/gelaende.py` holt Höhenmodell und Satellitenbild neu und schreibt `bardufoss-data.js` und `bardufoss-*.webp`.

## Hinweis

Lernmodell, nicht für die Navigation. Die Anflüge, die Namen der Punkte, die Höhen und die Temperaturgrenze von −25 °C sind erfunden; die echten Karten stehen im AIP Norwegen. Die Höhen sind aus dem Gelände gerechnet, mit den Abständen nach ICAO Doc 8168 (PANS-OPS), aber mit vereinfachten Schutzräumen und ohne Gebäude und Masten. Gelände und Höhen sind 1,8-fach überhöht, das Flugzeug ist aus der Ferne vergrössert, der Platz liegt überall auf 250 ft.

Formel und Tabelle: ICAO Doc 8168, gleich in EASA GM8 CAT.OP.MPA.110 und FAA AIM 7-3. Alle Korrekturen sind auf 10 ft aufgerundet. Die Regeln zu LNAV/VNAV folgen den EASA-Erläuterungen zu CAT.OP.MPA.126, der Hinweis zu Grossbritannien der CAA-Mitteilung IN-2014/174.

Bild: enthält veränderte Copernicus-Sentinel-Daten 2024. Höhen: Copernicus DEM GLO-30, © DLR e.V. 2010–2014 und © Airbus Defence and Space GmbH 2014–2018, bereitgestellt unter COPERNICUS durch die Europäische Union und die ESA.
