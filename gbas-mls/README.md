# GBAS und MLS: Präzisionsanflug ohne ILS (GBAS & MLS)

`gbas-mls/` (Seitentitel «GBAS & MLS», auf Englisch) zeigt für das Fach 062 Radio Navigation die zwei Alternativen zum ILS: GBAS mit dem GLS-Anflug und das Mikrowellenlandesystem MLS (Dejan, Vorschlagsliste vom 23.12.2026, Nummer 8). `gnss/` erklärt die Satellitennavigation selbst, `ils/` ist das Gegenstück mit dem Feld des ILS. Reiter Lessons · GBAS · MLS · Compare · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/gbas-mls](https://djsunji.github.io/3dshizzl/gbas-mls/)

- GBAS: vier Referenzempfänger messen den Fehler jedes Satelliten, die Station schickt die Korrektur über UKW (VDB). Position mit und ohne Korrektur im Raum, Fehler zehnfach gezeichnet.
- Der Anflugweg kommt als Datensatz (FAS): 3.0°, 3.2°, ein versetzter Aufsetzpunkt und die Gegenrichtung, alle von einer Station. Fünfstellige Kanalnummer nach Annex 10.
- Vertrauen: Schutzpegel gegen Alarmgrenze, Ausfall von Satelliten, ein fehlerhafter Satellit, ein Sonnensturm in der Ionosphäre, ein Störsender im Lieferwagen.
- MLS: Azimut- und Höhenwinkelstrahl in Zeitlupe, die zwei Impulse TO und FRO, aus der Zeit wird der Winkel. Frei wählbarer Gleitweg, Reflexionen, DME/P, gekurvte und geknickte Anflüge, Rück-Azimut beim Durchstarten.
- Abdeckung beider Systeme als Körper im Raum.
- Compare: 747-8 vor dem Localizer und Schnee vor dem Gleitwegmast, umschaltbar zwischen ILS, MLS und GBAS, dazu eine Vergleichstabelle.
- 22 Lektionen in sieben Gruppen und Übungsfragen nach Thema. Wolken als Volumenwolken.
- Ansichten je nach System: All, Behind, Pilot, Side, Map, Sats, Station, Az, El, Back, Jet, Van.

## Bauen

Die Quellen liegen in `gbas-mls/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Satelliten, Korrektur, Schutzpegel, Kanäle, MLS-Zeiten, Abdeckungen, Flüge und Übungsfragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` bis `27-baeume.js` Gelände und Flugplatz; `28-antennen.js` Anlagen; `30-objekte.js` Flugzeuge; `32-signale.js` Strahlen, Wellen und Abdeckungen; `35-wolken.js`; `40-anzeige.js` Nadeln und Kurven; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Menüs, Bildschleife). `build.js` hängt A321neo, 747-8, die Volumenwolken, den Rahmen und für den Vergleich den Rechenkern von `ils/` an.

```sh
node gbas-mls/src/build.js
node gbas-mls/src/pruefen.js
```

baut `gbas-mls/index.html` und prüft den Rechenkern (rund 95,000 Einzelprüfungen). Im Browser steht `window.GM` für Tests bereit.

## Hinweis

Lernmodell, nicht für den Betrieb. Abdeckungen, Kanäle, Zeiten und Alarmgrenzen nach ICAO Annex 10 Band I und 14 CFR Part 171 Subpart J. Die Lektionen erwähnen echte Beispiele (Newark 2012, Frankfurt 2014 und 2022, London Heathrow 2009 bis 2017). Vereinfacht: Grösse der Satellitenfehler, Berechnung der Schutzpegel, Sonnensturm und Reaktion des Bodenmonitors. Die Satelliten stehen in 10 statt rund 20,000 km Entfernung, die Ionosphäre in 5 statt rund 350 km Höhe. Die MLS-Strahlen laufen in Zeitlupe. Flugplatz, Verfahren und Gelände sind erfunden.
