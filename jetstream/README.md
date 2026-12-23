# Jet Stream & Clear-Air Turbulence

`jetstream/` (Seitentitel «Jet Stream & Clear-Air Turbulence», auf Englisch) macht den Strahlstrom und die unsichtbare Turbulenz in klarer Luft sichtbar (050 Meteorology; Dejan, 23.12.2026). Reiter Lessons · Jet · Billows · Ride · Quiz. Höhenkarten und Windregeln stehen in `hoehenwind/`, die SIGWX-Karte in `sigwx/`, Wellen an Bergen in `lokalwinde/` und `gebirgsflug/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/jetstream](https://djsunji.github.io/3dshizzl/jetstream/)

- Jet: Strahlstrom als Volumen über der Erdkarte, durchgeschnitten von einer Wand mit Isotachen, Isothermen oder Turbulenz. Vier Arten (Polarfront, Subtropen, Arktis, tropischer Oststrahl), Tropopause mit Falte, Cirrus auf der Warmluftseite, scharfer Trog. Antippen der Wand liest Wind, Temperatur, Scherung und Richardson-Zahl
- Billows: eine 1'000 ft dicke Schicht auf FL 350. Scherung und Temperatur einstellen, dann rollt sie sich zu Kelvin-Helmholtz-Wellen auf oder bleibt glatt. Mit Rauch, als Auf- und Abwind, mit Wolken (Fluctus) oder so, wie es die Augen sehen: gar nicht
- Ride: Flug mit der A321neo quer durch den Strahl oder ihm entlang. Beginnt die Turbulenz, hält der Flug an und man entscheidet: halten, steigen, sinken oder abdrehen. Danach Minuten in Turbulenz im Vergleich, Last und EDR
- 22 Lektionen, je mit Watch, Try it, «Exam tip» und Frage, dazu ein Quiz mit gerechneten Fragen

Strahl, Turbulenzzone, Cirrus, Rauch und Fluctus sind echte Volumen: Ein Strahl läuft im Shader durch die Dichte, mit der Tiefe von Flugzeug und Gelände. Die Querschnitt-Wand ist aus Glas, leuchtende Stromfäden ziehen je nach Wind schneller oder langsamer durch den Strahl, und um das Flugzeug zeigen Luftfäden die Turbulenz (rot steigt, blau sinkt, in ruhiger Luft gerade).

## Bauen

Die Quellen liegen in `jetstream/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern und `06-fragen.js` Quizfragen, beide auch mit `node` prüfbar; `10-basis.js` Zustand; `30-flugzeug.js`; `35-volumen.js` Volumen und Wellen; `38-schnitt.js` Querschnitt; `40-strahl.js` Karte, Strahl und Wand; `45-bild.js` Flugzeug in der Luft; `50-tafeln.js` Diagramme; `60-lektionen.js`; `65-uebung.js` Quiz; `70-start.js` Kameras und Bedienung).

```sh
node jetstream/src/build.js
node jetstream/src/pruefen.js
```

`build.js` fügt alles zu `jetstream/index.html` zusammen. Bühne und Alpen (`20-szene.js`, `25-gelaende.js`) kommen unverändert aus `contrails/src/js/`, Rahmen und Rauschen aus `gemeinsam/`, das Flugzeug aus `a321neo/`; nach Änderungen dort neu bauen. Beim Öffnen lädt die Seite Gelände und Satellitenbild aus `mindesthoehen/` und die Erdkarte aus `navigationsglobus/`. Für automatische Prüfungen gibt es `window.JET`; `window.JET_STOP = true` hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für die Flugplanung. Faustregeln für CAT (5 kt je 1'000 ft, 40 kt je 150 Meilen, Lage und Grösse der Gebiete) nach FAA AC 00-30C, Stärke nach EDR nach ICAO Annex 3 (Amendment 79), Zunahme seit 1979 nach Prosser u. a. (2023), Verhalten in Turbulenz nach Airbus Safety First, Unfall vom 28.12.1997 nach dem Bericht zu United 826. Die Regel «Temperatur steigt: steigen, fällt: sinken» ist die übliche Prüfungsregel.

Die Form des Windes im Querschnitt ist vorgegeben, die Temperatur folgt aus dem thermischen Wind. Die Wellen sind eine zweidimensionale Strömungsrechnung mit Auftrieb; der Zerfall in kleine Wirbel ist nur dargestellt. Lehrwerte sind die EDR aus der Scherung, die Last am Flugzeug, die Länge der Turbulenzzone und die Verstärkung im Trog. Im Reiter Jet und im Querschnitt sind die Höhen 24-fach gestreckt und das Flugzeug ist vergrössert, sonst ist alles massstäblich. Satellitenbilder: NASA Blue Marble, Copernicus Sentinel-2.
