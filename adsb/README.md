# ADS-B und Surveillance (ADS-B & Surveillance)

`adsb/` (Seitentitel «ADS-B & Surveillance», auf Englisch) vergleicht für das Fach 062 Radio Navigation, wie die Flugsicherung ein Luftfahrzeug sieht: Primärradar, SSR Mode S, ADS-B, Multilateration und ADS-C (Dejan, 22.12.2026). Reiter Lessons · Sensors · Ocean · Practice. Wie ein Radar im Innern arbeitet, steht in `radar/`, Kollisionswarnung in `tcas/`, Staffelung in `staffelung/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/adsb](https://djsunji.github.io/3dshizzl/adsb/)

- Alpen: echtes Gelände mit sechs Luftfahrzeugen (A321neo, 777-9, Dash 8-400, H145, Cessna 172, ASK 21). Für jedes wird laufend gerechnet, welcher Sensor es hat und warum nicht (hinter einem Berg, kein Transponder, zu wenig Stationen, keine GNSS-Position)
- Abdeckung als Fläche in wählbarer Höhe für jeden Sensor und jede Gruppe von Stationen
- Multilateration: Puls in Zeitlupe mit Ankunftszeiten, Hyperbeln aus zwei bis vier Stationen, Unsicherheit und DOP
- ADS-B-Nachricht mit den echten 112 Bit für das gewählte Luftfahrzeug (CPR und Prüfsumme gerechnet)
- GNSS gestört und gefälscht, Transponder aus
- Ansicht «Controller»: Bildschirm mit Quellen je Ziel, auf Wunsch mit der Wirklichkeit dahinter. Ansicht «Cockpit»: ADS-B In, TCAS und TIS-B
- Reiter Ocean: 777-9 von Zürich nach New York mit ADS-C-Verträgen (periodic, event, demand, emergency), Küstenstationen und 66 Satelliten
- 23 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage, dazu Übungsfragen, auch gerechnete

## Bauen

Die Quellen liegen in `adsb/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern und `06-fragen.js` Fragen, beide auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `25-gelaende.js` Alpen; `28-flieger.js` Luftfahrzeuge; `30-sensoren.js` Radartürme, Stationen, Abdeckung, Funkwege, Pulse, Hyperbeln; `35-wolken.js`; `40-ozean.js` Erde, Meldungen, Satelliten; `45-schirm.js` Lotsenbildschirm und Cockpit; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras und Bedienung).

```sh
node adsb/src/build.js
node adsb/src/pruefen.js
```

`build.js` fügt alles zu `adsb/index.html` zusammen und nimmt Rahmen, Volumenwolken und Flugzeug-Auszüge aus `gemeinsam/`, dazu `a321neo/`, `b777-9/`, `dash8-400/`, `h145/`, `cessna-172/` und die ASK 21 aus `vorflug/`. Nach Änderungen dort neu bauen. Beim Öffnen lädt die Seite `mindesthoehen/alpen-data.js`, `mindesthoehen/alpen-bild.webp`, `navigationsglobus/earth.webp` und `gnss/earth-water.webp`. Für automatische Prüfungen gibt es `window.ADSB`; `window.ADSB_STOP = true` vor dem Laden hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Berge und Orte sind echt, das Netz aus Radars und Stationen, die Flüge und die 24-Bit-Adressen sind erfunden. Höhen sind 1.8-fach überhöht und im Bild leicht geglättet, Luftfahrzeuge und Masten stark vergrössert. Reichweiten (60 und 200 NM), Antennendrehung (5 s), Messfehler, die Grenze von 0.5 NM für ein verworfenes Ziel und die Ereignisgrenzen 300 ft und 5 NM sind Lehrwerte. Nach ICAO (ADS-B- und ADS-C-Unterlagen, Doc 4444), Verordnung (EU) 2023/1770, Eurocontrol «Wide Area Multilateration», EASA SIB 2022-02 und Aireon. Aus Allgemeinwissen und nicht nachgeschlagen: Satellitenhöhe 780 km, die Zahlen zu NIC 8, NACp 9 und SIL 3 und 8 bis 12 s Drehzeit bei Streckenradars. Satellitenbild: enthält veränderte Copernicus-Sentinel-Daten 2025/2026, Erde NASA Blue Marble, Höhen AWS Terrain Tiles.
