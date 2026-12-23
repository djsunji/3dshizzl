# Blockierende Hochs und Kaltlufttropfen

`blocking/` (Seitentitel «Blocking Highs & Cut-off Lows», auf Englisch) zeigt, warum das Wetter tagelang stehen bleibt, aus 050 Meteorology (Dejan, 23.12.2026). Reiter Lessons · Weather · Waves · Flight · Quiz. `wettersystem/` erklärt, wie ein Tief entsteht, `hoehenwind/` liest Höhenkarten; hier geht es um Lagen, die sich nicht bewegen.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/blocking](https://djsunji.github.io/3dshizzl/blocking/)

- Sechs echte Wetterlagen aus ERA5, je 8 bis 18 Tage: Westlage Februar 2020 (Ciara, Dennis), Omegalage August 2010, Hoch über Tief Februar 2018, Winterhoch Dezember 2016, Kaltlufttropfen über Spanien September 2019 und über Mitteleuropa Juli 2021
- Ansichten: 500-hPa- und Bodenkarte, 500-hPa-Fläche als Landschaft, Himmel mit Volumenwolken, Tropopause, Schnitt mit warmer und kalter Luft; dazu Wind, Bahnen der Tiefs und Blockierungs-Index
- Marke auf jeden Ort setzen: Tagebuch mit Druck, Temperatur, Regen und Wetter für die ganze Lage
- Wellen: die Halbkugel von oben, mit Anzahl, Westwind und Ausschlag der Rossby-Wellen; man sieht, wann sie stehen bleiben und wann sich Kreise schliessen
- Flug: A321neo auf sieben Strecken bei FL180 und FL300 mit wahrer Höhe, Wind, Tropopause, Wolken und der Flugzeit jedes Tages
- 23 Lektionen in sechs Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage; Quiz mit fünf Themen

## Bauen

Die Quellen liegen in `blocking/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Karte, Felder, Zentren, Bahnen, Index, Wetter an Orten, Wellen, Flug; `06-fragen.js` Quiz; `10-basis.js`; `20-szene.js` Bild; `25-karte.js` Karte, 500-hPa-Fläche und Tropopause; `30-raum.js` Volumenwolken, Schnitt, Wind; `40-wellen.js`; `45-flug.js`; `50-tafeln.js` Zeichnungen; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Anzeigen, Bedienung).

```sh
node blocking/src/build.js
node blocking/src/pruefen.js
```

`build.js` fügt alles zu `blocking/index.html` zusammen, mit dem Rahmen aus `gemeinsam/` und dem A321neo aus `a321neo/`. `werkzeug/wetter.py` lädt die ERA5-Felder und schreibt `wetter/<lage>.js` (zusammen 4,5 MB, die Seite lädt nur die Lage, die sie braucht); `werkzeug/karte.py` erzeugt `karte.webp` und `karte-hoehe.webp`. Küsten und Erdbild kommen aus `navigationsglobus/`. Für automatische Prüfungen gibt es `window.BLK`; `window.BLOCK_STOP = true` vor dem Laden hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für die Flugplanung. Wetterdaten: ERA5, Copernicus Climate Change Service, über [WeatherBench 2](https://weatherbench2.readthedocs.io/); enthält veränderte Copernicus-Informationen, weder die Europäische Kommission noch das ECMWF haften für die Verwendung. Die Daten sind auf 150 km und 6 oder 12 Stunden vergröbert, einzelne Schauer und Talnebel fehlen. Das Wetter an Orten (Gewitter, Nebel) ist aus Feuchte, Regen und Labilität abgeleitet. Index nach Tibaldi und Molteni (1990), Wellen nach der einfachen Rossby-Formel auf 55° Nord. Lernziele nach EASA 050.07.02 und 050.08.03. Lehrwerte sind «etwa fünf Tage» für eine Blockierung und die Grenzen der Wetterzeichen. Höhen sind in der Luft 38-fach und im Gelände 18-fach überhöht, die 500-hPa-Landschaft noch viel mehr; das Flugzeug ist viel zu gross gezeichnet.
