# Polar- und Gitternavigation (Polar & Grid Navigation)

`polar-grid/` (Seitentitel «Polar & Grid Navigation», auf Englisch) zeigt, warum der Kompass am Pol versagt und wie man mit einem Gitter statt mit rechtweisend Nord navigiert, für das Fach 061 General Navigation (Dejan, 22.12.2026). Reiter Lessons · Compass · Grid · Gyro · Practice. Kartenprojektionen und Grosskreise stehen in `karten/` und `navigationsglobus/`, Trägheitsnavigation in `traegheitsnavigation/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/polar-grid](https://djsunji.github.io/3dshizzl/polar-grid/)

- Reiter Compass: Eine A350-900 fliegt von Helsinki über den Nordpol nach Tokio, eine Boeing 787-9 von Santiago an der Antarktis vorbei nach Sydney. Drei Kursrosen (TRUE, GRID, MAG), Pfeile für alle drei Nordrichtungen, Kompasszonen unter 2000 und 6000 nT, Isogonen, Isogriven, Polargebiete der FAA, Kurven von Kurs und Horizontalkraft
- Reiter Grid: Der Globus rollt sich zur polarstereographischen Karte ab. Breite, Länge, Kurs und Bezugsmeridian einstellen oder auf die Karte tippen; die Formel rechnet Gitterkurs, Grivation und missweisenden Kurs Schritt für Schritt
- Reiter Gyro: Eine Boeing 737-200 fliegt nur nach dem Kurskreisel von Yellowknife nach Resolute Bay. Erddrehung, Breitenkorrektur, Transport, eigene Drift und Kontrollen ändern den geflogenen Weg. Dazu die Sonne am Nordpol als Kompass (Gitterrichtung = 15° × UTC) und die Polarnacht
- Reiter Practice: Prüfungsaufgaben in sieben Arten mit immer neuen Zahlen und Lösungsweg
- 18 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `polar-grid/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand und Abrollen zur Karte; `20-szene.js` Erde, Gitter, Zonen, Linien; `30-flieger.js` Flugzeuge und Nordrose; `40-strecke.js` Strecken und Beschriftungen; `45-tafel.js` Kursrosen und Kurven; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras und Bedienung).

```sh
node polar-grid/src/build.js
node polar-grid/src/pruefen.js
```

`build.js` fügt alles zu `polar-grid/index.html` zusammen und nimmt den Rahmen und den Flugzeug-Auszug aus `gemeinsam/`, dazu A350-900, 787-9 und 737-200. Beim Öffnen lädt die Seite Bilder aus `navigationsglobus/` und `gnss/`. Für automatische Prüfungen gibt es `window.POLAR`.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Magnetfeld nach dem World Magnetic Model WMM2025 (NOAA NCEI und BGS), gerechnet für den 1.1.2027. Strecken mit gerundeten Punkten nach echten Flügen (Finnair 73, Qantas 28), ohne Wind und mit fester Geschwindigkeit. Der Kreisel ist ein vereinfachter freier Kreisel. Meereis und Polarlicht sind schematisch. Zum Unfall in Resolute Bay: Bericht A11H0002 der TSB.
