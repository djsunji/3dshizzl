# Luftmassen und Sicht (Air Masses & Visibility)

`luftmassen/` (Seitentitel «Air Masses & Visibility», auf Englisch) zeigt für 050 Meteorology, woher die Luft kommt, wie sie sich unterwegs ändert und was das für Wolken und Sicht heisst (Dejan, 22.12.2026). Fronten stehen in `wettersystem/`, Nebel und RVR in `nebel/`, die allgemeine Zirkulation in `zirkulation/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/luftmassen](https://djsunji.github.io/3dshizzl/luftmassen/)

- Reiter Journey: Karte von Kanada bis Russland und zur Sahara. Sechs Luftmassen (mA, mP, zurückkehrende mP, cP, mT, cT) ziehen nach Zürich, im Januar und im Juli. Eine Luftsäule zeigt Temperatur, Wärmefluss und Durchmischung, dazu Volumenwolken, Schnitt entlang des Wegs, Temperatur und Taupunkt über der Höhe
- Reiter Visibility: Seeland mit sechs schwarzen Tafeln von 1 bis 40 km. Polarluft, Tropikluft, trockener Dunst, feuchter Dunst, Staub, Rauch, Regen, Niesel und Schnee, mit Feuchte, Höhe der Dunstschicht und Niederschlagsrate. Blick vom Boden, von oben, aus der Cessna 172, senkrecht auf die Piste, im Anflug und vom Turm. Zwei Luftmassen nebeneinander mit Schieber
- Reiter METAR: Sicht in acht Richtungen einstellen, vorherrschende Sicht und Meldung ablesen
- 24 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage, dazu ein Quiz mit fünf Themen

## Bauen

Die Quellen liegen in `luftmassen/src/`: `page.html`, `base.css` und `js/` (`02-klima.js` ERA5-Klimawerte; `05-rechnen.js` Luftsäule, Sicht, Meldung und `06-fragen.js` Quiz, beide auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js`; `25-karte.js` Karte, Wege, Wolken, Säule, Schnitt; `40-sicht.js` Dunst, Himmel, Gelände, Tafeln, Niederschlag; `50-tafeln.js` Grafiken; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Ansichten, Schilder, Bedienung).

```sh
node luftmassen/src/build.js
node luftmassen/src/pruefen.js
```

`build.js` fügt alles zu `luftmassen/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/`, die Cessna 172 aus `cessna-172/` und die Höhen des Seelands aus `vogelschlag/`. Beim Öffnen lädt die Seite `karte.webp` und `karte-hoehe.webp` daneben und die Luftbilder aus `../vogelschlag/`. Karte und Klimawerte entstehen mit `werkzeug/karte.py` und `werkzeug/klima.py`. Für automatische Prüfungen gibt es `window.AIRM`: `window.AIRM_STOP = true` hält die Schleife an, `AIRM.frame(now, dt)` zeichnet ein Bild.

## Hinweis

Lernmodell, nicht für die Flugplanung. Jede Säule beginnt mit dem mittleren Profil ihres Quellgebiets (ERA5 1990 bis 2019, Januar und Juli) und trifft auf die mittleren Oberflächentemperaturen ihres Wegs. Das Modell rechnet Stunde für Stunde Wärme und Wasser von unten, Durchmischung und Wolken. Ein echter Tag weicht vom Mittel ab. Definition der Sicht nach ICAO Annex 3, Meldestufen nach den METAR-Regeln der WMO, VMC-Werte nach SERA.5001, Eigenschaften der Luftmassen nach Met Office und SKYbrary. Lehrwerte sind: Zugwege und Tempo, Teilchenmengen, Grenzen der Dunstschichten und die Sicht bei Regen, Niesel und Schnee. Höhen auf der Karte sind 84-mal überhöht, die Landschaft im Seeland ist massstäblich, der Flugplatz ist erfunden. Enthält veränderte Informationen des Copernicus Climate Change Service (ERA5). Karte: NASA Blue Marble, Terrain Tiles (AWS Open Data). Luftbild SWISSIMAGE © swisstopo.
