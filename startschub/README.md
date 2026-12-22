# Reduzierter Startschub und Startoptimierung (Reduced Thrust & Take-off Optimisation)

`startschub/` (Seitentitel «Reduced Thrust», auf Englisch) zeigt den Start mit Flex-Temperatur und die Suche nach der besten Startkonfiguration für das Fach 032 Performance (Dejan, 22.12.2026). Reiter Lessons · Flex · Optimise · Practice · Info. Die Grundlagen zu V1, VR, V2 und den Pistenlängen stehen in `startstrecken/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/startschub](https://djsunji.github.io/3dshizzl/startschub/)

- Zwei A321neo starten gleichzeitig: einer mit Flex-Temperatur, ein blauer mit vollem Schub zum Vergleich. Dazu Triebwerksausfall, Startabbruch, TOGA und die falsch eingegebene Temperatur nach dem Vorfall von Belfast 2017
- Sechs Säulen für Piste, Steigen, Hindernis, Bremsen, Reifen und Struktur. Eine höhere angenommene Temperatur senkt sie, bis die erste die Startmasse berührt
- Reiter Flex: Temperatur von Hand einstellen, mit Kurve, Flat Rating, 40-%-Grenze und Derate. Reiter Optimise: Klappen, V2, Packs, Enteisung, Wind, Pistenzustand, Kreuzung und Mast, mit dem Ziel der höchsten Flex-Temperatur oder der höchsten Masse
- Neun Ansichten, darunter Pistenende, Mast mit Netto- und Bruttobahn, Cockpit mit MCDU und FLX-Raste und ein aufgeschnittenes LEAP-1A, das je nach Abgastemperatur glüht
- 20 Lektionen, je mit Watch, Try it, «Exam tip» und Frage. Reiter Practice mit festen und immer neu gerechneten Aufgaben

## Bauen

Die Quellen liegen in `startschub/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Schub, Grenzen und Flug, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js`, `25-wolken.js` und `35-flughafen.js` Landschaft, Volumenwolken, Flughafen; `30-objekte.js` Flugzeug, Streckenbänder; `32-mast.js`; `34-saeulen.js`; `36-vergleich.js` zweites Flugzeug; `40-ablauf.js`; `45-triebwerk.js`; `47-cockpit.js`; `50-anzeige.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Bedienung).

```sh
node startschub/src/build.js
node startschub/src/pruefen.js
```

`build.js` fügt alles zu `startschub/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/` und die A321neo aus `a321neo/`. Für automatische Prüfungen gibt es `window.FLEX3D`; `window.FLEX3D_HOLD = true` vor dem Laden hält die Schleife an.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Schub, Strecken, Steigwinkel, Geschwindigkeiten, Bremsenergie, Reifengeschwindigkeit, VMCG, Zapfluft, N1, EGT und Derate-Stufen sind gerundete Lehrwerte aus einer einfachen Rechnung, keine Herstellerdaten. Flughafen, Hügel und Mast sind erfunden. Regeln zum reduzierten Schub nach FAA AC 25-13 und EASA AMC 25-13, Belfast nach dem Bericht der AAIB (2/2018).
