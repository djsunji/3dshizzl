# Warum Pisten neue Nummern bekommen (Why Runways Get New Numbers)

`runway-numbers/` (Seitentitel «Why Runways Get New Numbers», auf Englisch) zeigt, warum eine Piste umbenannt wird, obwohl sie niemand bewegt, für das Fach 061 General Navigation (Dejan, 24.12.2026). Reiter Lessons · Runway · World · Practice. Deviation und Kompass stehen in `compass-swing/`, das Navigieren ohne Kompass in `polar-grid/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/runway-numbers](https://djsunji.github.io/3dshizzl/runway-numbers/)

- Flughafen Zürich mit Luftbild: Ein Ring aus 36 Nummern dreht sich mit dem Magnetfeld von 1900 bis 2030 um die Piste. Rot ist die gemalte Nummer, grün die passende. Grüner Pfeil rechtweisend, oranger Pfeil missweisend Nord
- Pistenanfang mit A321neo, Schild neben der Piste und eine Malequipe, die aus 16 eine 15 macht
- Erde: Isogonen, die über Europa wandern, der Weg des magnetischen Pols, aufgeschnittener Erdkern
- Reiter Runway: drei Pisten, Abweichung der Nummer über die Jahre, Tabelle. Reiter World: Zürich, Berlin, Shannon, Cork, Long Beach. Reiter Practice: Prüfungsaufgaben mit immer neuen Zahlen
- 18 Lektionen in vier Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `runway-numbers/src/`: `page.html`, `base.css` und `js/` (`04-feld.js` Feldtabelle, erzeugt; `05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `30-flughafen.js` Gelände und Pisten; `35-ring.js` Nummernring und Nordpfeile; `38-schwelle.js` Flugzeug, Schild, Malequipe, gedachte Parallelpisten; `40-erde.js` Erde; `50-anzeige.js` Beschriftungen, Werte, Kurven; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras und Bedienung).

```sh
node runway-numbers/src/build.js
node runway-numbers/src/pruefen.js
```

`build.js` nimmt den Rahmen, die Volumenwolken und den A321neo-Auszug aus dem Repo und Sterne, Lufthülle und Linien aus `polar-grid/`; nach Änderungen dort neu bauen. Beim Öffnen lädt die Seite Bilder aus `luftraum/`, `navigationsglobus/` und `gnss/`. `werkzeug/feld.py` erzeugt die Feldtabelle, `werkzeug/luftbild.py` holt die Luftbilder. Für automatische Prüfungen gibt es `window.RWNUM` (`RWNUM_STOP = true` hält die Bildschleife an).

## Quellen

- Magnetfeld: IGRF-14 (IAGA), 1900 bis 2030, zwischen den Stützjahren linear
- Zürich: Genehmigung des BAZL vom 30.1.2024 (93°, 134° und 152° werden zu 09/27, 13/31 und 15/33; rund 170 Schilder, 68 Markierungen, rund 4000 m² Farbe; Grenze 5°). Geplant war 2026 (aeroTELEGRAPH, Mai 2024); laut einer Schlagzeile des Tages-Anzeigers erst ab 2027, der Artikel selbst war nicht lesbar
- Andere: Berlin 3.10.2024, Shannon 16.4.2026, Cork 26.4.2018, Long Beach 19.7.2018, Schiphol mit Aufschub bis 2030 (ICAO AN-Conf/14 WP/159)
- USA: FAA Order 8260.19K (3° beim Flughafen, 5° beim VOR)
- Luftbilder: swisstopo

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Die Jahre, in denen eine Nummer mehr als 5° daneben liegt, sind mit IGRF-14 gerechnet und keine amtlichen Daten. Lehrwerte und vereinfacht: Aussehen und Ablauf der Malequipe, Rollbahnbuchstabe E auf dem Schild, Lage der Schilder, die zwei gedachten Parallelpisten, Feldlinien und Strömung im Erdkern. Die Regeln zu ILS, VOR, Wind und Northern Domestic Airspace sind Lehrbuchwissen. Nicht geprüft: echtes Telefon und Bildrate auf echter Grafikkarte.
