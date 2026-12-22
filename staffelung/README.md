# Staffelung im Reiseflug und Nordatlantik (En-route Separation)

`staffelung/` (Seitentitel «En-route Separation and the North Atlantic», auf Englisch) zeigt die Staffelung nach ICAO Doc 4444 (PANS-ATM) und die Verfahren im Nordatlantik für die Fächer 010 Air Law und 070 Operational Procedures (Dejan, 15.12.2026). Reiter Lessons · Longit. · Lateral · Radar · NAT. Die senkrechte Staffelung steht im RVSM-Modell (`rvsm/`).

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/staffelung](https://djsunji.github.io/3dshizzl/staffelung/)

- Reiter Longit.: Dejans A321neo hinter einer Boeing 777-9 auf FL350 ohne Radar. Zeit (15 min, 10 min mit Navigationshilfen, 5 und 3 min wenn der vordere 20 oder 40 kt schneller ist), DME (20 NM, 10 NM), Machzahl-Technik (10 bis 5 min) und Gegenkurs (senkrechte Staffelung 10 min vor und nach dem Kreuzen, früher mit DME). Grünes Band = Abstand, Tor = verlangtes Minimum, Grafik Abstand über die Zeit
- Reiter Lateral: beide überfliegen ein VOR, NDB oder einen Fix und fliegen auf Kursen mit wählbarem Winkel weg (15°, 30°, 45°); Ring 15 NM, die 777 darf auf FL350, sobald die Seitenstaffelung besteht. Draufsicht als Grafik
- Reiter Radar: 5 NM oder 3 NM als «Puck» (Radius = Minimum, ±1000 ft); kreuzende Kurse mit Radarvektor, Aufholen mit Geschwindigkeitskontrolle, Radarausfall (10 min nötig, der Lotse lässt sinken)
- Reiter NAT: organisiertes Track-System westwärts (Tracks 1° = 60 NM, 10 min hintereinander) und mit PBCS-Tracks (½°, 23 NM, 5 min), Karte des Nordatlantiks mit den Küsten aus `navigationsglobus/land.js` und der Track-Meldung; SLOP (bis 2 NM rechts) gegen eine 777 mit Höhenfehler; Ausweichen vor einer Gewitterzelle ohne Freigabe (300 ft ab 5 NM neben dem Track, Ost links sinken / rechts steigen, West umgekehrt)
- 18 Lektionen in fünf Gruppen, je mit Erklärung, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `staffelung/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Minima und alle Fälle als Flüge über der Zeit, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` und `30-objekte.js` Himmel, Wolkendecke und Flugzeuge wie in `rvsm/`; `35-marken.js` Bänder, Tore, Puck, Funkstation mit Ring, Gewitterzelle; `40-ablauf.js`; `60-lektionen.js`; `70-start.js` Kameras, Anzeigen, Grafiken, Karte).

```sh
node staffelung/src/build.js
node staffelung/src/pruefen.js
```

Das Skript nimmt den A321neo aus `a321neo/src/js/` (`a321neo/src/a321-auszug.js`), die 777-9 über `edto/src/b777-auszug.js` aus `edto/src/js/30-flugzeug.js` und die Küstenlinien aus `navigationsglobus/land.js`. Zum Debuggen: `window.SEP`.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Minima nach ICAO Doc 4444 (Kapitel 5, 8 und 15.2.4) und NAT Doc 007; die AIP der Staaten können abweichen. Alles in wahrer Grösse, ohne Wind (Mach 0.80 auf FL350 ≈ 461 kt). Die Nordatlantik-Tracks sind Beispiele, keine echte Track-Meldung. Three.js r147 wie die neueren Modelle. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
