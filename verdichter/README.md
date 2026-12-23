# Im Verdichter (Inside the Compressor)

`verdichter/` (Seitentitel «Inside the Compressor», auf Englisch) zeigt, wie ein Verdichter Druck aufbaut und wie die Strömung darin abreisst, für das Fach 021 Airframe & Systems (Dejan, 23.12.2026). Reiter Lessons · Stage · Stall · Engine · Types. Die Regelung des Triebwerks steht in `fadec/`, andere Störungen in `triebwerksstart/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/verdichter](https://djsunji.github.io/3dshizzl/verdichter/)

- Der Regler unten rechts im Bild ändert je nach Teil die Luftmenge oder die Drehzahl
- Reiter Stage: eine Stufe flach ausgelegt, mit gerechneter Strömung, Druck am Boden und Geschwindigkeitsdreiecken, von aussen oder auf dem Läufer mitfahrend; dazu eine grosse Schaufel, verdreht oder gerade, mit Stoss an der Spitze
- Reiter Stall: erster Läufer von vorn mit umlaufendem Abriss (eine oder drei Zellen)
- Reiter Engine: LEAP-1A aufgeschnitten, mit Balken je Stufe und Kennfeld; Pumpen in Zeitlupe, Treibstoff, Leitschaufeln, Abblaseventil, gestörter Einlauf und verschmutzte Schaufeln zum Ausprobieren
- Reiter Types: ein Radialrad neben so vielen axialen Stufen, wie es für den gleichen Druck braucht
- 26 Lektionen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `verdichter/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Dreiecke, zehn Stufen hintereinander, Kennfeld, Pumpen, umlaufender Abriss, Strömung im Gitter und Radialrad, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js`, `25-formen.js`, `28-bauteile.js`, `29-optik.js`, `35-flammen.js` Licht, Formen und Flammen aus `fadec/`; `40-gitter.js` Stufe flach; `45-schaufel.js`; `50-ring.js`; `55-verdichter.js` LEAP-1A; `58-radial.js`; `60-lektionen.js`; `70-start.js` Ansichten, Beschriftungen, Anzeigen, Bedienung).

```sh
node verdichter/src/build.js
node verdichter/src/pruefen.js
```

`build.js` fügt alles zu `verdichter/index.html` zusammen, nimmt den Rahmen aus `gemeinsam/` und das Triebwerk aus `a321neo/leap1a-geo.js`. Für automatische Prüfungen gibt es `window.COMP3D`: `COMP3D.hold(true)` hält die Schleife an, `COMP3D.step(dt, n)` rechnet weiter, `COMP3D.act('case:surge')` drückt einen Knopf.

## Quellen

- EASA-Kennblatt E.110 (LEAP-1A): Drehzahlen; zehn Stufen und rund 22:1 im Hochdruckverdichter
- MIT 16.50, Vorlesung 25: Grenze der Verzögerung, Abrisszellen, Pumpen
- NASA NTRS 20070030301: eine Abrisszelle läuft mit 50,6 % der Läuferdrehzahl um

## Hinweis

Lernmodell, nicht für Flugbetrieb oder Unterhalt. Alles läuft in Zeitlupe. CFM veröffentlicht das echte Kennfeld nicht. Lehrwerte sind: Schaufelwinkel, Abriss ab rund 8°, Luftmenge, Temperaturen, Abstand zur Pumpgrenze, Verstellung der Leitschaufeln und des Abblaseventils sowie die Masse des Radialrads. Wie oft ein Triebwerk pro Sekunde pumpt, hängt von Bauart und Drehzahl ab; «several times a second» ist nicht mit einer Quelle belegt.
