# Suche und Rettung (Search & Rescue)

`suche-rettung/` (Seitentitel «Search & Rescue», auf Englisch) zeigt den Stoff Search and Rescue aus 010 Air Law: vom letzten Funkspruch über den Notsender und die Satelliten bis zum Suchmuster und zur Winde (Dejan, 21.12.2026). Reiter Lessons · Alert · Search · Signals · Quiz.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/suche-rettung](https://djsunji.github.io/3dshizzl/suche-rettung/)

- Drei Orte: Satelliten über der Erde, Seegebiet zwischen Norvik und Skarholm (erfunden), Unfallstelle im Wald
- Reiter Alert: sechs Fälle (überfällig, Landung bleibt aus, MAYDAY, rauer Motor, Squawk 7500, Treibstoff aufgebraucht) mit Zeitachse und den Alarmstufen INCERFA (30 Minuten), ALERFA (5 Minuten) und DETRESFA; dazu Cospas-Sarsat mit LEOSAR (Doppler, Spiegelposition), MEOSAR und GEOSAR, GNSS-Position und Rückmeldung über Galileo
- Reiter Search: Dash 8-400 fliegt Expanding square, Sector, Parallel track, Creeping line, Track line, Contour und Homing; abgesuchter Streifen, Abdeckung C = W/S, Entdeckungswahrscheinlichkeit und Suchzeit; Schlauchboot treibt mit Strom und Wind, sein Ort bleibt verborgen, bis es in Sicht kommt; Koppelort mit Abdrift nach Stunden
- Reiter Signals: Bodenzeichen der Überlebenden (V, X, N, Y, →) und der Rettungstrupps (LLL, LL, ++, XX, NN, Pfeile), Grösse und Höhe wählbar; Antwort des Flugzeugs bei Tag und Nacht, Zeichen an ein Schiff, Rettungshelikopter mit Winde
- 21 Lektionen in vier Gruppen (Alerting, The beacon, The search, Signals and rescue) und ein Quiz mit zufälligen Fragen
- Wolken und Rauch sind Volumen (`gemeinsam/volumenwolken.js`)

## Bauen

Die Quellen liegen in `suche-rettung/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Fälle, Abdrift, Suchmuster, Abdeckung, Satelliten, Zeichen und Fragen, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js`; `25-welt.js` Erde und Satelliten; `30-gebiet.js` Meer und Küste; `35-objekte.js` Flugzeuge, Helikopter, Boot, Schiff; `40-platz.js` Unfallstelle; `45-wolken.js`; `50-suche.js` Alarmfall und Suche; `60-lektionen.js`; `65-uebung.js` Quiz; `70-start.js` Ansichten und Bedienung).

```sh
node suche-rettung/src/build.js
```

holt die Cessna 172 aus `instrumente/` und die Dash 8-400 aus `dash8-400/`. Die Erdtexturen kommen beim Öffnen aus `navigationsglobus/` und `gnss/`.

```sh
node suche-rettung/src/pruefen.js
```

prüft Alarmstufen, Suchmuster, Abdrift, Abdeckung, Satelliten und die Fragen ohne Browser.

## Hinweis

Lernmodell, nicht für den Einsatz. Grundlage ICAO Annex 11 und 12, IAMSAR-Handbuch (Doc 9731), ATS.TR.405 und Angaben von Cospas-Sarsat (2026). Orte, Unfall, Strom und Wind sind erfunden, Flugzeuge, Boot und Schiff in den weiten Ansichten vergrössert; die Satelliten laufen schneller als in Wirklichkeit und die Erddrehung fehlt. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
