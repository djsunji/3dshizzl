# Propfan und offener Rotor (Propfan & Open Rotor)

`propfan/` (Seitentitel «Propfan & Open Rotor», auf Englisch) zeigt, warum ein Triebwerk ohne Hülle weniger verbraucht und warum es trotzdem noch nicht im Linienverkehr fliegt, für das Fach 021 Airframe & Systems (Dejan, 23.12.2026). Reiter Lessons · Engines · Air · Blades · Noise · Planes. Woher der Schub kommt, steht in `thrust/`, Blattwinkel und Regler in `propeller/`, der Fan mit Hülle in `leap-1a/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/propfan](https://djsunji.github.io/3dshizzl/propfan/)

- Reiter Engines: CFM Open Fan, GE36 und D-27 aufgeschnitten, dazu das LEAP-1A zum Vergleich; alle vier von vorn im gleichen Massstab; Blätter auf Start, Reiseflug, Segelstellung und Umkehrschub
- Reiter Air: Drall hinter einem Rotor, mit zweitem Rotor oder stehenden Leitschaufeln; Fan mit Hülle neben offenem Rotor, Durchmesser 1,75 bis 5 m mit Verbrauchskurve
- Reiter Blades: gerades, leicht gepfeiltes und Propfan-Blatt im gleichen Flugwind, Machzahl 0,40 bis 0,88, mit Stosswellen und Wirkungsgradkurven
- Reiter Noise: zwei gegenläufige Rotoren mit 8 + 8, 10 + 8 oder 12 + 10 Blättern, Schallringe oder Spirale, Abstand und gekürzte hintere Blätter
- Reiter Planes: MD-81 mit GE36 (1987) samt Blattbruch, A380 mit Open Fan (Plan)
- 20 Lektionen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `propfan/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rotor, Drall, Hülle, Blattspitzen, Lärm und Blattbruch, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js`, `25-formen.js`, `28-bauteile.js`, `29-optik.js`, `30-schnitt.js`, `32-strom.js` Licht, Formen und Pfeile aus `thrust/`; `40-rotor.js` gepfeilte Verstellblätter; `42-triebwerke.js`; `44-drall.js`; `46-huelle.js`; `48-blatt.js`; `50-laerm.js`; `52-flugzeuge.js`; `60-lektionen.js`; `70-start.js` Ansichten, Beschriftungen, Kurven, Bedienung).

```sh
node propfan/src/build.js
node propfan/src/pruefen.js
```

`build.js` fügt alles zu `propfan/index.html` zusammen. Es nimmt den Rahmen aus `gemeinsam/`, das LEAP-1A aus `a321neo/` und den A380 aus `a380/` über den Auszug. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.PROPFAN`: `PROPFAN.hold(true)` hält die Schleife an, `PROPFAN.step(dt, n)` rechnet weiter.

## Quellen

- Wikipedia: [General Electric GE36](https://en.wikipedia.org/wiki/General_Electric_GE36) (Durchmesser, Blattzahlen, Drehzahl, 111 kN, 12 Schaufelreihen, Testflüge), [Progress D-27](https://en.wikipedia.org/wiki/Progress_D-27), [CFM International RISE](https://en.wikipedia.org/wiki/CFM_International_RISE)
- NASA [TM 87030](https://ntrs.nasa.gov/citations/19890009894): Wirkungsgrad eingebaut bei Mach 0,8, Blattspitze 244 m/s, 45° Pfeilung, Machzahl der Spitze 1,15; NASA 19880013518: Modell SR-7A 79,3 %, Gewinn durch den zweiten Rotor; NASA 19900000731: Aufbau der Blätter
- FAA, Open Rotor Engine Aeroacoustic Technology Final Report: 12 + 10 Blätter, Abstand, gekürzter hinterer Rotor, Lärm
- EASA NPA 2015-22: Vorschlag zum Blattbruch bei offenen Rotoren
- Aviation Week, AirInsight, Leeham News (22.10.2025) und Air Data News zum Open Fan: ein Rotor mit Getriebe, verstellbare Leitschaufeln, rund 4 m, rund 1000 U/min, Nebenstromverhältnis rund 70, Ziel 20 % weniger Verbrauch, A380 am Platz 2, Umbau ab 2027, Flüge 2029

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Stand Dezember 2026. Blattzahl (12) und Zahl der Leitschaufeln (10) sowie das ganze Innere des Open Fan sind angenommen, CFM hat sie nicht veröffentlicht. Lehrwerte sind ausserdem: Drall und Leistung, Verbrauch über dem Durchmesser, Gewicht und Widerstand der Hülle, Grenzen der drei Blätter, die Kurven zwischen den veröffentlichten Punkten, Schub des Open Fan, Pegel des Lärms und die Lage der verstärkten Haut. Die MD-81 ist für dieses Modell nachgebaut, ihre Bemalung ist frei gewählt.
