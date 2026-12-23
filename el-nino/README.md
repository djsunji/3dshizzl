# El Niño und NAO

`el-nino/` (Seitentitel «El Niño & NAO», auf Englisch) zeigt, wie ein warmer Ozean das Wetter weltweit verschiebt und wie der Luftdruck über dem Nordatlantik den Winter in Europa steuert, aus 050 Meteorology (Klimatologie; Dejan, 23.12.2026). Reiter Lessons · Pacific · 1997–98 · World · NAO · Quiz.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/el-nino](https://djsunji.github.io/3dshizzl/el-nino/)

- Der Pazifik als Block, am Äquator aufgeschnitten: Temperatur an der Oberfläche und bis 320 m Tiefe, Thermokline, Aufquellen, Passat, Walker-Zirkulation und Volumenwolken aus dem mittleren Regen
- Schieber von La Niña über das Mittel bis El Niño; Region Niño 3.4 mit den Wintern seit 1980
- Der El Niño von 1997/98 Monat für Monat: Westwindstoss, Kelvinwelle, Höhepunkt und plötzliches Ende
- Globus mit den Abweichungen von Regen, Temperatur, Meer und Druck; jeder Ort lässt sich antippen und zeigt, wie viele Winter sich einig sind
- NAO: Azorenhoch und Islandtief mit Isobaren, Zugbahn der Tiefs, Temperatur und Regen in Europa
- Zwei A350-900 fliegen gleichzeitig zwischen Zürich und New York, je auf der schnellsten Strecke bei positiver und negativer NAO
- 23 Lektionen in sechs Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage, dazu ein Quiz mit Bildern

Die allgemeine Zirkulation steht in `zirkulation/`, der Monsun in `monsun/`, die Höhenwindkarten in `hoehenwind/`.

## Bauen

Die Quellen liegen in `el-nino/src/`: `page.html`, `base.css` und `js/` (`02-klimadaten.js` Klimadaten, erzeugt; `05-rechnen.js` Rechenkern und `06-fragen.js` Quiz, beide auch mit `node` prüfbar; `10-basis.js` Zustand; `25-globus.js` Erde, Farbflächen, Wolken; `30-winde.js` Wind, Isobaren, Strahlstrom, Zugbahn; `35-pazifik.js` Block; `40-tafel.js` Orte und Diagramme; `50-flug.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Anzeigen, Bedienung).

```sh
node el-nino/src/build.js
node el-nino/src/pruefen.js
```

`build.js` fügt alles zu `el-nino/index.html` zusammen, mit dem Rahmen aus `gemeinsam/`, der Bühne `20-szene.js` aus `zirkulation/src/js/` und der A350-900 aus `a350-900/`. Die Satellitenbilder kommen beim Öffnen aus `navigationsglobus/` und `gnss/`. `werkzeug/laden.py` lädt die Monatsmittel, `werkzeug/wind-mittel.js` und `werkzeug/klima.py` verdichten sie neu. Für automatische Prüfungen gibt es `window.ENSO`; `window.ENSO_STOP = true` vor dem Laden hält die Bildschleife an.

## Daten

- Luft und Meeresoberfläche: ERA5-Monatsmittel 1979–2022 (enthält veränderte Informationen des Copernicus Climate Change Service), linearer Trend entfernt. El Niño ist das Mittel von sieben starken Ereignissen, La Niña von neun.
- Wasser unter der Oberfläche: Ozeanmodell GFDL-OM4p5B, angetrieben mit beobachteten Winden (CMIP6 OMIP, CC BY-SA 4.0), bis 2007. Es sind keine direkten Messungen.
- NAO: erstes Muster (EOF) des Drucks über dem Nordatlantik, Dezember bis März, gerechnet aus ERA5.
- RONI: NOAA Climate Prediction Center, Abruf Dezember 2026.

## Hinweis

Lernmodell, nicht für die Flugplanung. Vereinfacht sind: die Zugbahn der Tiefs (Skizze), die Wolken (gezeichnet aus mittlerem Regen und mittlerer Bewölkung), die Stufen zwischen den Phasen (geradlinig zwischen den Mitteln) und die Walker-Zirkulation (Stromfunktion aus der mittleren Vertikalbewegung am Äquator). Höhen, Tiefen und die Neigung des Meeres sind stark überhöht. Flugzeiten gelten für den Reiseflug auf FL390 mit 487 kt TAS im mittleren Wind. Das Ereignis Ende 2026 ist nur erwähnt, nicht dargestellt. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
