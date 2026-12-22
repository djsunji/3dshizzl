# Blitzschlag und statische Elektrizität (Lightning & Static)

`blitzschlag/` (Seitentitel «Lightning & Static», auf Englisch) zeigt den Blitzschlag am Flugzeug, den Schutz und die Kontrolle danach für die Fächer 050 Meteorology und 021 Airframe & Systems, mit Bezügen zu 062 und 070 (Dejan, 22.12.2026). Reiter Lessons · Strike · Protect · Static · Ground. Das Gewitter selbst steht in `superzelle/` und `wettersystem/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/blitzschlag](https://djsunji.github.io/3dshizzl/blitzschlag/)

- Reiter Strike: Einschlag in die A321neo in Zeitlupe mit echter Uhr. Ladungen, zwei Leitblitze, Hauptentladung, wandernder Fusspunkt vom Bug zum Heck, drei Stromwege. Dazu die Gewitterwolke mit Einschlägen nach Höhe, Temperaturen und Ladungen
- Reiter Protect: Prüfhalle mit fünf Ständen (Hautproben aus Aluminium und Kohlefaser mit und ohne Kupfernetz, Tankhaut, Masseband, Kabel mit Oszilloskop, Rumpf als Faradaykäfig), Blitzzonen 1A bis 3 und Werkstoffe auf der A321neo
- Reiter Static: Aufladung in Schnee, Eis und Regen, statische Entlader an und aus, Korona, Rauschen in ADF, HF und VHF, Elmsfeuer
- Reiter Ground: Kontrolle nach dem Einschlag mit acht Fundstellen zum Antippen, Tanken mit Masseverbindung Schritt für Schritt, Gewitter über dem Vorfeld mit Abstand und Donner
- 24 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage. «Soft flashes» dämpft das Blitzen, bei reduzierter Bewegung ist es von Anfang an ein

## Bauen

Die Quellen liegen in `blitzschlag/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Zeitverlauf, Strom, Aufladung, Schmelztiefe, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` und `25-welt.js` Licht, Himmel, Wolken, Vorfeld, Halle; `26-blitz.js` Blitzkanäle und Stromlinien; `30-flugzeug.js` A321neo mit Zonen, Brandspuren und Entladern; `35-einschlag.js`; `40-wolke.js`; `45-labor.js`; `50-vorfeld.js`; `60-lektionen.js`; `65-tafeln.js` Grafiken; `70-start.js` Ansichten, Schilder, Bedienung).

```sh
node blitzschlag/src/build.js
node blitzschlag/src/pruefen.js
```

`build.js` fügt alles zu `blitzschlag/index.html` zusammen und nimmt Rahmen, Volumenwolken und den Flugzeug-Auszug aus `gemeinsam/` und die A321neo aus `a321neo/`. Beim Öffnen lädt die Seite das Luftbild `vogelschlag/fern.webp`. Für automatische Prüfungen gibt es `window.ZAP`: `ZAP.stop = true` hält die Schleife an, `ZAP.frame(now, dt)` zeichnet ein Bild.

## Hinweis

Lernmodell, nicht für Flugbetrieb oder Unterhalt. Prüfströme A bis D und Zonen nach FAA AC 20-53A, Häufigkeit, Höhe und Ablauf nach Airbus «Safety First», Boeing AERO, SKYbrary und MIT (2018), Elkton 1963 nach FAA «Lessons Learned», Masseverbindung beim Tanken nach Airbus und SKYbrary. Lehrwerte sind: Verteilung über die Höhen, Verweil- und Wiederholzeiten, Zonengrenzen am Flugzeug, Schmelztiefen, Spannungen und Ströme der Aufladung, Spannungen in den Kabeln und die Abstände 8 und 5 km auf dem Vorfeld. Blitzkanal, Ladungszeichen und Korona sind grösser gezeichnet als in Wirklichkeit. Luftbild SWISSIMAGE © swisstopo.
