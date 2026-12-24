# Polarflüge (Polar Operations)

`polar-operations/` (Seitentitel «Polar Operations», auf Englisch) zeigt, was auf einem Flug über den Nordpol anders ist: wenige Ausweichplätze, schwacher Funk, kalter Treibstoff und was nach einer Notlandung in der Arktis kommt (070 Operational Procedures; Dejan, 23.12.2026). Reiter Lessons · Route · Fuel · Airport · Decide. Navigation am Pol steht in `polar-grid/`, EDTO in `edto/`, Treibstoffsorten in `treibstoff/`, Sonnenstürme in `weltraumwetter/`, Überleben im Eis in `survival/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/polar-operations](https://djsunji.github.io/3dshizzl/polar-operations/)

- Route: Helsinki – Tokio mit dem Airbus A350-900 über den Pol, Blick von oben auf die Weltkugel. Karten zum Einblenden: Minuten bis zum nächsten Platz, Luft auf FL 350, Reichweite von VHF, Grenze der geostationären Satelliten, HF, Satelliten in niedriger Bahn, Sonnensturm. Ansicht «Low» mit den Minuten als Wand über der Strecke, Ansicht «Side» mit dem Satelliten im wahren Massstab
- Fuel: durchsichtiger Flügel über dem Meereis, die Farbe des Treibstoffs ist seine Temperatur, unter dem Gefrierpunkt erscheinen Wachskristalle. Drei Tage, Jet A und Jet A-1, vier Antworten der Besatzung
- Airport: Longyearbyen in der Polarnacht mit echtem Gelände. Anflug mit dem Fehler des Höhenmessers in kalter Luft; danach 24 Stunden am Boden mit Heizung, blockierter Piste, Rettungsflugzeug und Umsteigen
- Decide: acht Fälle zum Entscheiden
- 23 Lektionen, je mit Watch, Try it, «Exam tip» und Frage

Die Wolken über dem Eis sind echte Volumenwolken.

## Bauen

Die Quellen liegen in `polar-operations/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `24-gelaende-daten.js` Gelände; `30-flugzeug.js` A350-900 und Tanks; `35-eismeer.js` Meereis und Wolken; `40-globus.js`; `45-platz.js` Longyearbyen; `50-reiseflug.js`; `55-tafeln.js` Diagramme; `57-faelle.js`; `60-lektionen.js`; `70-start.js` Kameras und Bedienung).

```sh
node polar-operations/src/build.js
node polar-operations/src/pruefen.js
```

`build.js` fügt alles zu `polar-operations/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/`, das Flugzeug aus `a350-900/`, Bühne und Diagrammhelfer aus `contrails/`, die Menschen aus `survival/`. Beim Öffnen lädt die Seite das Erdbild aus `navigationsglobus/`. `werkzeug/gelaende.py` holt das Gelände neu (braucht rasterio, pyproj und scipy). Für automatische Prüfungen gibt es `window.POLAR3D`; `window.POLAR_STOP = true` hält die Bildschleife an.

## Quellen

- Polargebiet nördlich von 78° N, Anforderungen an Ausweichplätze, Rettungsplan, Treibstoff, Funk, MEL und Kälteschutzanzüge: FAA «Polar Route Operations» und [14 CFR 135.98](https://www.law.cornell.edu/cfr/text/14/135.98). Eine eigene Linie der EASA wurde nicht gefunden
- Grenze der geostationären Satelliten bei etwa 82°: [code7700, High Latitude](https://code7700.com/high_latitude.htm); 81,3° folgt aus der Geometrie
- Treibstofftemperatur, 3 °C Abstand, Wirkung von Sinken und Machzahl: Boeing AERO «Polar route operations» und Aviation Week «Fuel freezing»
- Jet A in Europa und Mischungen: EASA SIB 2026-04
- Longyearbyen nur im Notfall: OPSGROUP (2017, nach der norwegischen Luftfahrtbehörde), Pistendaten Avinor AIP und Wikipedia
- Swiss LX40 in Iqaluit, 1. Februar 2017: Nunatsiaq News und Aviation Week
- Höhenmesserfehler: ICAO Doc 8168; 4 % je 10 °C ist die übliche Faustregel
- Gelände: Copernicus DEM GLO-30, © DLR e.V. 2010–2014 und © Airbus Defence and Space GmbH 2014–2018, bereitgestellt unter COPERNICUS durch die Europäische Union und ESA. Höhen 1:1; Piste und Vorfeld sind eingeebnet
- Erdbild: NASA Blue Marble

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Lehrwerte sind: Streckenpunkte, 430 kt mit einem Triebwerk ohne Wind, Lufttemperatur und Kaltluft, Abkühlung der Tanks, Abkühlung der Kabine (−25 °C), Zeiten für Rettung und Räumung der Piste, Meereis, VHF-Reichweite 215 NM. Ob ein Platz heute benutzbar ist, steht nur in AIP und NOTAM. Pistenlänge von Rovaniemi aus dem Gedächtnis, nicht an einer Quelle bestätigt. Gebäude und Vorfeld in Longyearbyen sind vereinfacht, das wirkliche Vorfeld sieht anders aus.

Durchgeklickt in einem Browser ohne Bildschirm, in Computer- und Handygrösse. Nicht geprüft auf einem echten Handy und nicht auf die Bildrate einer echten Grafikkarte.
