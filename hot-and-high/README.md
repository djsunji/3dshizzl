# Heisse und hohe Flughäfen (Hot & High Airports)

`hot-and-high/` (Seitentitel «Hot & High Airports», auf Englisch) zeigt für das Fach 032 Performance, was dünne Luft mit Start, Steigflug, Landung und Nutzlast macht (Dejan, 24.12.2026: «Start in La Paz auf über 4'000 m»). Reiter Lessons · Take-off · Airports · Payload · Practice. Die Standardatmosphäre steht in `isa/`, V1, VR, V2 und die Pistenlängen in `startstrecken/`, reduzierter Schub in `startschub/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/hot-and-high](https://djsunji.github.io/3dshizzl/hot-and-high/)

- El Alto (La Paz, 13,325 ft) mit echtem Gelände in natürlicher Höhe, echtem Satellitenbild, 26,000 echten Häusern und der geneigten Piste 10/28; dahinter La Paz im Kessel und die Königskordillere mit Volumenwolken
- Zwei gleiche A321neo auf derselben Piste: eine in der Luft von La Paz, eine blaue in der Luft auf Meereshöhe. Rollstrecke, Schubpfeile, Fahrt über Grund, Startabbruch, Steigen mit einem Triebwerk, Kurvenradius und Landung direkt nebeneinander
- Eigene Szene mit elf Flughäfen als Säulen in richtiger Höhe und mit richtiger Pistenlänge, dazu die Strecke, die das Flugzeug braucht
- Eigene Szene zum Kabinendruck zwischen Santa Cruz und La Paz: Das Flugzeug sinkt, die Kabine steigt
- Grenzen der Startmasse (Piste, Steigen, Reifen, Bremsen, Struktur) und die verkaufbaren Sitze nach fünf Zielen
- 22 Lektionen, je mit Watch, Try it, «Exam tip» und Frage. Reiter Practice mit festen und immer neu gerechneten Aufgaben

## Bauen

Die Quellen liegen in `hot-and-high/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Luft, Flug, Grenzen, Nutzlast, Kabine und Fragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `22-welt.js` Gelände, Piste, Häuser; `30-flugzeug.js`; `32-bild.js` Rollstrecken, Marken, Flugwege; `35-wolken.js`; `36-szenen.js` Säulen und Kabine; `40-anzeige.js` Cockpit und Kurven; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras und Bedienung).

```sh
node hot-and-high/src/build.js
node hot-and-high/src/pruefen.js
```

`build.js` fügt alles zu `hot-and-high/index.html` zusammen und nimmt Rahmen und Wolken aus `gemeinsam/` und die A321neo aus `a321neo/`. Zur Seite gehören `lapaz-daten.js`, `lapaz.webp`, `altiplano.webp` und `platz.webp`; sie entstehen mit den Skripten in `hot-and-high/werkzeug/`. Für automatische Prüfungen gibt es `window.HOTHIGH`; `window.HOTHIGH_STOP = true` vor dem Laden hält die Schleife an.

## Quellen

- Gelände: Copernicus DEM GLO-30, © DLR e.V. 2010–2014 und © Airbus Defence and Space GmbH 2014–2018. Bild: veränderte Copernicus-Sentinel-2-Daten vom 21. und 24. Juni 2026. Häuser: © OpenStreetMap-Mitwirkende, über Overture Maps
- Pisten und Höhen: OurAirports. El Alto als höchster internationaler Flughafen: Wikipedia
- Versuche der A330neo in Toluca und La Paz (März 2024): airbus.com. Phoenix, 20. Juni 2017: NPR
- Kabinenhöhe und Warnungen an hohen Flughäfen: FAA, 88 FR 39152. Allgemeines: SKYbrary «Hot and High Operations»
- CAT.OP.MPA.285 (Sauerstoff) und die Reifengrenze von 195 kt sind aus Fachwissen angegeben und nicht am Originaltext nachgeprüft

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Alle Zahlen der A321neo (Schub, Strecken, Massen, Grenzen, Bremsenergie, Treibstoff), die Temperaturen der warmen Tage und der Verlauf der Kabinenhöhe sind Lehrwerte und keine Daten von Airbus oder einem Betreiber. Das blaue Flugzeug ist ein Gedankenversuch. Von weitem sind die Flugzeuge grösser gezeichnet. Die meisten Haushöhen sind geschätzt.
