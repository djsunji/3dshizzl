# Tail Strike und Hüpfer bei der Landung

`tail-strike/` (Seitentitel «Tail Strike & Bounced Landing», auf Englisch) zeigt aus 070 Operational Procedures, wie ein Tail Strike und ein Hüpfer entstehen und wie die Besatzung reagiert, mit der A321neo (Dejan, 23.12.2026). Reiter Lessons · Take-off · Landing · Fly · Tail · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/tail-strike](https://djsunji.github.io/3dshizzl/tail-strike/)

- Pitchgrenze mit eingefederten (9,7°) und ausgefederten (11,2°) Federbeinen, laufend neben dem Pitch angezeigt
- Sieben Starts: normal, zu schnell, zu langsam oder zu früh gedreht, falsches Gewicht, falsche Trimmung, nachlassender Gegenwind
- Sieben Landungen: normal, zu langsam, zu lange gehalten, Knüppel nach dem Aufsetzen hinten, leichter und hoher Hüpfer, Durchstarten von der Piste
- Nach dem Hüpfer Pitch halten, durchstarten, ziehen oder drücken; Folgen für Heck und Bugrad
- Ansichten von der Seite, am Heck, an den Rädern, von hinten, aus dem Cockpit und als Bildfolge
- Heck von innen mit Spanten, Druckschott und Schleifstelle; Vergleich mit A320neo und Dash 8-400
- Selber rotieren und selber einen Hüpfer abfangen, mit Sidestick, «Idle» und «TOGA», mit Bewertung
- 26 Lektionen in sechs Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage; dazu echte Fälle (Melbourne 2009 und 2016, Glasgow 2015, Washington 2023, Narita 2009, JAL 123, China Airlines 611)

## Bauen

Die Quellen liegen in `tail-strike/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern in sechs Freiheitsgraden, auch mit `node` prüfbar; `10-basis.js` Fälle; `32-heck.js` Heck von innen, Vergleich, Bildfolge; `42-flug.js` abspielen und selber fliegen; `47-schilder.js`; `50-anzeige.js`; `60-lektionen.js`; `70-start.js`).

```sh
node tail-strike/src/build.js
node tail-strike/src/pruefen.js
```

`build.js` fügt alles zu `tail-strike/index.html` zusammen und nimmt den Rahmen und die Volumenwolken aus `gemeinsam/`, Szene, Flugzeugaufbau, Flughafen und Sidestick aus `seitenwind/`, die Flugzeuge aus `a321neo/` und `dash8-400/` und die Höhendaten `15-landschaft.js` aus `vogelschlag/`. Nach Änderungen dort muss diese Seite neu gebaut werden. Die drei Luftbilder lädt die Seite aus `vogelschlag/`. Für automatische Prüfungen gibt es `window.TS`.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Technik nach Airbus Safety First, EASA SIB 2013-20 und den Untersuchungsberichten zu den genannten Fällen. Die Heckgrenze der A321 ist am 3D-Modell gemessen und stimmt mit den veröffentlichten Werten überein, die der A320 ist der veröffentlichte Wert, die der Dash 8-400 gilt nur für dieses Modell. Die A320neo im Vergleich ist die A321neo ohne die beiden Rumpfstücke. Beiwerte, Sinkraten, Strecken und Geschwindigkeiten sind Lehrwerte.
