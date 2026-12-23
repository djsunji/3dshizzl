# Schub und Vortriebswirkungsgrad (Thrust & Propulsive Efficiency)

`thrust/` (Seitentitel «Thrust & Propulsive Efficiency», auf Englisch) zeigt, woher der Schub kommt und warum viel Luft langsam besser ist als wenig Luft schnell, für das Fach 021 Airframe & Systems (Dejan, 23.12.2026). Reiter Lessons · Thrust · Engines · Wake · Size. Der Aufbau der Triebwerke steht in `leap-1a/`, `jt8d/` und `propeller/`, die Regelung in `fadec/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/thrust](https://djsunji.github.io/3dshizzl/thrust/)

- Reiter Thrust: zwei Wagen werfen Stahlkugeln, gleiche Kraft mit verschieden viel Energie; konvergente Düse mit Druckmessern, Schallgeschwindigkeit am Austritt, Druckschub und Stosszellen
- Reiter Engines: Luft durch LEAP-1A, JT8D, Olympus 593 und den Propeller der Dash 8-400, jeder Punkt gleich viel Luft; Schieber für die Geschwindigkeit, vier Höhen, Pfeile für Bruttoschub, Ram Drag und Nettoschub, fünf Kurven
- Reiter Wake: A321neo, 737-200, Dash 8-400 und Concorde fliegen an der Kamera vorbei; Farbe zeigt, wie schnell die Luft danach noch ist
- Reiter Size: Triebwerk am A321neo mit frei wählbarem Nebenstromverhältnis, mit und ohne Getriebe, Bodenabstand; sieben echte Fans und Propeller im gleichen Massstab
- 23 Lektionen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `thrust/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Triebwerke, Düse und Fan-Grösse, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js`, `25-formen.js`, `28-bauteile.js`, `29-optik.js`, `30-schnitt.js` Licht und Formen aus `fadec/`; `32-strom.js` Luftpunkte, Kraftpfeile und Schaufelkränze; `34-wagen.js`; `36-duese.js`; `40-triebwerke.js`; `50-nachstrahl.js`; `55-groesse.js`; `60-lektionen.js`; `70-start.js` Ansichten, Beschriftungen, Kurven, Bedienung).

```sh
node thrust/src/build.js
node thrust/src/pruefen.js
```

`build.js` fügt alles zu `thrust/index.html` zusammen. Es nimmt den Rahmen aus `gemeinsam/` und die Modelle aus `a321neo/`, `b737-200/`, `dash8-400/`, `concorde/` und `jt8d/` über deren Auszüge. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.THRUST3D`: `THRUST3D.hold(true)` hält die Schleife an, `THRUST3D.step(dt, n)` rechnet weiter.

## Quellen

- [Triebwerksdaten der HAW Hamburg (Scholz)](https://www.fzt.haw-hamburg.de/pers/Scholz/links/Data_for_some_Civil_Gas_Turbine_Engines.html): JT8D-15A und Olympus 593, Schub, Luftmenge, Verbrauch
- Wikipedia: CFM LEAP (11 : 1, 1,98 m, 143 kN, 14,4 g/kNs) und Rolls-Royce/Snecma Olympus 593 (186 kg/s, 139 kN ohne Nachbrenner, 33,8 g/kNs bei Mach 2, rund 43 % Gesamtwirkungsgrad)
- EASA-Kennblatt IM.E.093 (PW1100G): Übersetzung 3,0625 : 1, 147 kN
- National Academies, Commercial Aircraft Propulsion and Energy Systems Research (2016), Kapitel 6: Grössenordnung der Wirkungsgrade
- Lighthill: Strahllärm wächst etwa mit der achten Potenz der Geschwindigkeit

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Lehrwerte sind: Strahlgeschwindigkeiten (eine für Kern und Nebenstrom zusammen), Wirkungsgrade, alle Kurven über Geschwindigkeit und Höhe, Gewicht und Widerstand der Gondeln, bestes Nebenstromverhältnis und Lärm. Der gerechnete Verbrauch des JT8D liegt rund 11 % über dem veröffentlichten. Nicht an einer Quelle bestätigt: Fan-Durchmesser und Nebenstromverhältnis von CFM56-5B, PW1100G und GE9X sowie Schaufelzahlen einiger Fans in der Reihe.
