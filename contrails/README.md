# Kondensstreifen (Contrails)

`contrails/` (Seitentitel «Contrails», auf Englisch) zeigt, wann ein Kondensstreifen entsteht, warum er manchmal Stunden bleibt und was er mit dem Klima macht (050 Meteorology; Dejan, 22.12.2026). Reiter Lessons · Form · Life · Climate · Avoid. Wirbelschleppen im Detail stehen in `wirbelschleppen/`, die Normatmosphäre in `isa/`, Fronten in `wettersystem/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/contrails](https://djsunji.github.io/3dshizzl/contrails/)

- Form: A321neo, 737-200 oder 747-8 über den Alpen. Lücke hinter dem Triebwerk, ein Paket Abgas mit Temperatur und Feuchte, Diagramm mit Mischungsgerade, Grenztemperatur je nach Höhe, Feuchte, Triebwerk und Treibstoff (Jet A-1, 100 % SAF, Wasserstoff); dazu Wolke am Flügel, Distrail und der Himmel vom Boden aus
- Life: ein Stück Streifen von 2 Sekunden bis 5 Stunden, vom Abgasstrahl über die sinkenden Wirbel bis zum breiten Cirrus homogenitus
- Climate: Sonnenlicht und Wärmestrahlung als Pfeile über einen ganzen Tag, über dunklem Land, Schnee und tiefen Wolken
- Avoid: Schnitt Zürich – Dublin mit eisübersättigten Schichten; sechs Abschnitte mit eigener Flugfläche, Mehrverbrauch gegen Wirkung des Streifens
- 24 Lektionen, je mit Watch, Try it, «Exam tip» und Frage

Streifen, Schichten und Nebelmeer sind echte Volumenwolken: Ein Strahl läuft im Shader durch die Dichte, mit der Tiefe von Flugzeug und Gelände.

## Bauen

Die Quellen liegen in `contrails/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `25-gelaende.js` Alpen; `30-flugzeuge.js`; `40-volumen.js` Volumenstreifen und Schichten; `45-bilder.js` Bild je Reiter; `50-strecke.js` Reiter Avoid; `55-tafeln.js` Diagramme; `60-lektionen.js`; `70-start.js` Kameras und Bedienung).

```sh
node contrails/src/build.js
node contrails/src/pruefen.js
```

`build.js` fügt alles zu `contrails/index.html` zusammen und nimmt Rahmen und Rauschen aus `gemeinsam/` und die Flugzeuge aus ihren eigenen Ordnern. Beim Öffnen lädt die Seite Gelände und Satellitenbild aus `mindesthoehen/` und die Europakarte aus `luftmassen/`. Für automatische Prüfungen gibt es `window.CTR`; `window.CTR_STOP = true` hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Grenztemperatur nach Schmidt und Appleman in der Form von Schumann (1996), Verdünnung des Abgases nach Schumann u. a. (1998), Sättigung nach Murphy und Koop (2005). Zahlen zum Klima: Lee u. a. (2021) für den Antrieb der Luftfahrt 2018, Teoh u. a. (2024) für Anteil der Strecke und der Flüge, Märkl u. a. (2024) für 100 % SAF am A350. Phasen des Streifens nach DLR, Cirrus homogenitus nach dem Wolkenatlas der WMO, Versuch mit 2'400 Transatlantikflügen von American Airlines und Google (2025).

Lehrwerte sind die Wirkungsgrade der Triebwerke, die Lebensdauer in trockener Luft, Breite und Dicke nach zwei Minuten, die optische Dicke, die Strahlungsrechnung (einfache Schicht, 21. März, 47° N), der Mehrverbrauch und die Wirkung je Kilometer Streifen. Die Schichten zwischen Zürich und Dublin sind erfunden. Das Gelände ist nicht überhöht; im Reiter Avoid sind die Höhen gestreckt, im Reiseflug am stärksten, und das Flugzeug ist vergrössert. Satellitenbild: Copernicus Sentinel-2.
