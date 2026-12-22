# Kosmische Strahlung (Cosmic Radiation)

`strahlung/` (Seitentitel «Cosmic Radiation», auf Englisch) zeigt die Strahlendosis im Flug je nach Höhe, magnetischer Breite und Sonnenaktivität für die Fächer 040 Human Performance und 070 Operational Procedures (Dejan, 22.12.2026). Reiter Lessons · Shield · Air · Flight · Storm.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/strahlung](https://djsunji.github.io/3dshizzl/strahlung/)

- Reiter Shield: Erde mit Magnetfeld und gerechneten Bahnen geladener Teilchen. Schwache werden abgelenkt, starke kommen überall an. Die Farben auf dem Globus zeigen die Dosisleistung für Flugfläche und Sonnenaktivität, dazu acht Orte zum Antippen
- Reiter Air: Atmosphäre massstäblich vom Boden bis 85 000 ft über dem Seeland. Teilchenschauer, Messrahmen zum Verschieben, Maximum bei rund 60 000 ft, A321neo und Cessna 172 auf ihren Höhen
- Reiter Flight: Boeing 777-9 von Zürich nach New York, Los Angeles, Singapur, Johannesburg und São Paulo. Eine Wand über der Strecke zeigt die Dosisleistung, ihre Fläche ist die Dosis des Fluges; Jahresdosis gegen 1, 6 und 20 mSv, Schwangerschaft
- Reiter Storm: Flare, Protonen und Plasmawolke. Bleiben, sinken oder nach Süden drehen und die Dosis vergleichen; Stufen MOD und SEV der Weltraumwetter-Meldung; Forbush-Abfall in den Tagen danach
- 20 Lektionen in vier Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `strahlung/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne und Erde; `30-schild.js` Magnetfeld und Teilchen; `40-luft.js` Atmosphäre und Schauer; `50-flug.js` Strecke, Dosiswand, Sonnensturm; `60-lektionen.js`; `70-start.js` Kameras, Grafiken, Bedienung).

```sh
node strahlung/src/build.js
node strahlung/src/pruefen.js
```

`build.js` fügt alles zu `strahlung/index.html` zusammen und nimmt Rahmen, Volumenwolken und den Flugzeug-Auszug aus `gemeinsam/`, dazu die Boeing 777-9, die A321neo, die Cessna 172 und die Höhen aus `vogelschlag/`. Beim Öffnen lädt die Seite Bilder aus `navigationsglobus/`, `gnss/` und `vogelschlag/`. Für automatische Prüfungen gibt es `window.RAD3D`.

## Hinweis

Lernmodell, nicht für den Flugbetrieb, keine Strahlenschutzberechnung und keine medizinische Beratung. Dosisleistungen zwischen FL 310 und FL 390 folgen den ICRU-Referenzwerten (nach Mertens et al. 2013), darunter und darüber sind sie Lehrwerte. Grenzen nach Richtlinie 2013/59/Euratom, Stufen MOD und SEV nach den Weltraumwetter-Meldungen der ICAO. Das Magnetfeld ist ein verschobener Dipol mit regionaler Korrektur. Der Sonnensturm ist an das Ereignis vom 11. November 2025 angelehnt, Verlauf und Zeiten der Reaktion sind Lehrwerte. Luftbild SWISSIMAGE © swisstopo, Höhen AWS Terrain Tiles.
