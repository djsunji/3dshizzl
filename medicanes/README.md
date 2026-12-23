# Medicanes

`medicanes/` (Seitentitel «Medicanes», auf Englisch) zeigt die kleinen Wirbelstürme mit Auge über dem Mittelmeer aus 050 Meteorology (Dejan, 23.12.2026). Reiter Lessons · Storms · Engine · Airport · Flight · Quiz. `hurrikan/` erklärt die tropischen Wirbelstürme, `blocking/` die Kaltlufttropfen; hier geht es darum, was entsteht, wenn beides zusammenkommt.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/medicanes](https://djsunji.github.io/3dshizzl/medicanes/)

- Vier echte Stürme aus ERA5, Stunde für Stunde: Ianos (September 2020), Qendresa (November 2014), der Wintersturm vom Januar 1995 und Daniel (September 2023)
- Ansichten: Bodenkarte, Himmel mit Volumenwolken, Blick ins Auge, Schnitt durch den warmen Kern, 500-hPa-Fläche als Landschaft; dazu Wind, Bahn, Regen, Meerestemperatur und Wärmefluss
- Marke auf jeden Ort setzen: Druck, Wind, Böen und Regen während des ganzen Sturms
- Engine: ein Medicane in fünf Schritten vom kalten Höhentief bis zum Landfall; Regler für Meer und Höhenluft zeigen, warum er auch unter 26,5 °C entsteht
- Airport: der Sturm zieht über oder neben einem von sechs Flughäfen vorbei, mit METAR, Querwind und der Falle im windstillen Auge
- Flight: A321neo auf FL350 an den echten Stürmen vorbei, mit Umweg, Wolkenobergrenzen und Strecke im CB
- 25 Lektionen, je mit Erklärung, Knöpfen, «Exam tip» und Frage; Quiz mit fünf Themen

## Bauen

Die Quellen liegen in `medicanes/src/`: `page.html`, `base.css`, `laden.js` und `js/` (`05-rechnen.js` Felder, Bahn, Kern, Höchstwind, Flughafen, Flug; `06-fragen.js` Quiz; `10-basis.js`; `20-szene.js` Bild; `25-karte.js` Karte und 500-hPa-Fläche; `30-raum.js` Volumenwolken, Schnitt, Wind; `45-flug.js`; `50-tafeln.js` Zeichnungen; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Anzeigen, Bedienung).

```sh
node medicanes/src/build.js
node medicanes/src/pruefen.js
```

`build.js` fügt alles zu `medicanes/index.html` zusammen, mit dem Rahmen aus `gemeinsam/` und dem A321neo aus `a321neo/`. `werkzeug/wetter.py` lädt die ERA5-Felder und schreibt `wetter/<sturm>.js` (die Seite lädt nur den Sturm, den sie braucht); `werkzeug/karte.py` erzeugt `karte.webp` und `karte-hoehe.webp`. Für automatische Prüfungen gibt es `window.MED`; `window.MED_STOP = true` vor dem Laden hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für die Flugplanung.

**Echt** sind Druck, Wind, Regen, Bewölkung, Meerestemperatur, Wärmefluss und die Temperaturen in der Höhe. Sie stammen aus ERA5, Copernicus Climate Change Service, über [ARCO-ERA5](https://github.com/google-research/arco-era5); enthält veränderte Copernicus-Informationen, weder die Europäische Kommission noch das ECMWF haften für die Verwendung. ERA5 glättet so kleine Stürme: der Kerndruck von Qendresa ist rund 15 hPa zu hoch, und die Bahn liegt neben der echten. Lektion 15 zeigt das.

**Gezeichnet** sind Auge, Eyewall und Regenbänder, nach Ort und Stärke in den Daten. **Lehrwerte** sind der Sturm in Engine und Airport (Druck- und Windprofil nach Holland 1980), der vereinfachte Höchstwind nach der Idee von Emanuel, die Grenzen am Flughafen (35 kt Querwind mit Böen, geschlossen über 60 kt), die gerundeten Pistenrichtungen und die Wolkenobergrenzen je Jahreszeit. Höhen sind in der Luft 6-fach und im Gelände 4-fach überhöht; das Flugzeug ist viel zu gross gezeichnet.

Weitere Quellen: Miglietta u. a., «Defining Medicanes» (BAMS 2025); Artikel von J. Franklin in der EASA Community (22.9.2022) zu Häufigkeit, Grösse und Jahreszeit; Cavicchia u. a. (2014); Hart (2003) für das Kern-Diagramm; Zimbo u. a. (2022) zu Ianos; ECMWF zu Daniel; Messwerte zu Qendresa auf Malta und dem Forschungsschiff Meteor (Januar 1995, aus einem zeitgenössischen Bericht). Karte: NASA Blue Marble, Höhen aus den Terrain Tiles.
