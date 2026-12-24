# Sprites und Blue Jets (Sprites & Blue Jets)

`sprites/` (Seitentitel «Sprites & Blue Jets», auf Englisch) zeigt die Blitze über dem Gewitter: rote Sprites, Halos, Elves und die blauen Jets aus der Wolkenspitze (050 Meteorology; Dejan, 24.12.2026). Es ist Zusatzwissen. Prüfungsstoff ist das Gewitter darunter, darum stellt jede Lektion mit «Exam tip» den Bezug her. Reiter Lessons · Lights · Trigger · Spot · Identify. Der Blitzschlag ins Flugzeug steht in `blitzschlag/`, grosse Gewitter stehen in `squall-line/` und `superzelle/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/sprites](https://djsunji.github.io/3dshizzl/sprites/)

- Lights: sechs Erscheinungen (Sprite, Halo, Elve, Blue Starter, Blue Jet, Gigantic Jet) in Zeitlupe, in Echtzeit und als lange Belichtung, von der Seite, aus der Nähe, aus dem Flugzeug und aus dem Weltraum
- Trigger: Schnitt durch das Gewitter mit den Ladungen. Der Schieber verstellt das Ladungsmoment des Blitzes; das Bild und eine Kurve zeigen, wo das Feld stärker ist als die Luft
- Spot: Abstand, Flugzeug oder Hügel, dunkle Nacht, Vollmond oder Stadtlicht. Das Modell rechnet die Winkel über der gekrümmten Erde und sagt, ob der Platz gut ist. Mit A321neo auf FL370
- Identify: das Licht benennen, mit Punktzahl und Begründung
- 22 Lektionen, je mit Watch, Try it, «Exam tip» und Frage

Alles ist massstäblich: 1 Einheit ist 1 km, die Erde ist rund, das Gewitter steht über der Poebene. Die Wolken sind Volumenwolken, Kugeln kommen nicht vor. Die Lichter der Städte stammen aus Einwohnerzahlen.

## Bauen

Die Quellen liegen in `sprites/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Feld, Auslösung, Sichtwinkel und Abläufe, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne, Linien und Schilder; `25-himmel.js` Himmel, Erde und Stadtlichter; `30-flugzeug.js` A321neo; `35-leuchten.js` Sprites, Jets und Elve; `40-wolke.js` Gewitter; `45-linien.js` Schichten, Ladungen und Feld; `60-lektionen.js`; `70-start.js` Kameras und Bedienung).

```sh
node sprites/src/build.js
node sprites/src/pruefen.js
python3 sprites/werkzeug/karte.py staedte.json   # nur nach Änderungen an der Karte
```

`build.js` fügt alles zu `sprites/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/` und das Flugzeug aus seinem eigenen Ordner. Beim Öffnen lädt die Seite `karte.webp` und `lichter.webp`. Für automatische Prüfungen gibt es `window.TLE`; `window.TLE_STOP = true` hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Quellen: [SKYbrary](https://skybrary.aero/index.php/articles/transient-luminous-events-tles) und [Wolkenatlas der WMO](https://cloudatlas.wmo.int/en/lightning-tles-jets.html) (Höhen und Arten), [Environment Canada](https://www.canada.ca/en/environment-climate-change/services/lightning/learn-more/phenomena-sprites-elves-blue-jets.html) (Geschwindigkeit der Jets), [Pasko u. a. 2013](https://link.springer.com/article/10.1007/s10712-013-9224-4) (Streamer), [Hu, Cummer und Lyons 2002](https://scholars.duke.edu/publication/1434933) (Ladungsmoment), [Chen u. a. 2008](https://ir.lib.nycu.edu.tw/handle/11536/8465) (Häufigkeit), [Eos](https://eos.org/articles/gigantic-jet-of-lightning-mapped-over-oklahoma) (Gigantic Jet über Oklahoma), [StratoCat](https://stratocat.com.ar/fichas/1989/PAL-19890605.htm) (Ballon von 1989), [FAA AC 00-24C](https://www.faa.gov/documentlibrary/media/advisory_circular/ac%2000-24c.pdf) (20 Meilen Abstand).

Lehrwerte sind die Dauer und Breite des Halos, die Schwellen für Halo und Sprite (Durchbruch in 81 und 75 km), das Abklingen des Feldes am Rand der Ionosphäre, die Masse der Wolken, das Zeitmass der Zeitlupe und die Grenzen für «guter Platz». Sprites sind im Modell heller als in der Natur. Karte: NASA Blue Marble, Terrain Tiles (AWS Open Data), Orte von GeoNames (CC BY 4.0).

Nicht geprüft: echtes Handy und Bildrate auf einer echten Grafikkarte.
