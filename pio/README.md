# Pilot-Induced Oscillation (PIO)

`pio/` (Seitentitel «Pilot-Induced Oscillation», auf Englisch) zeigt aus 081 Principles of Flight und 040 Human Performance, wie ein Pilot das Flugzeug mit seinen eigenen Korrekturen aufschaukelt und wie er wieder herauskommt, mit der A321neo und der F-22A (Dejan, 23.12.2026). Reiter Lessons · Lab · Fly · Practice · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/pio](https://djsunji.github.io/3dshizzl/pio/)

- Stick und Flugzeug laufend gegeneinander: Schrieb der letzten sechs Sekunden, Verspätung als Uhr (180° = jede Korrektur schadet), Frequenz, Ruder befohlen und wirklich
- Im Bild die Ziellinie (grün), die Flugzeugachse (blau), der Winkel dazwischen und der Stick als Pfeil; am Heck das befohlene Ruder als orange Hülle neben dem wirklichen
- Verstärkung des Piloten, Verzögerung, Empfindlichkeit, Ruderrate und Böe einstellbar; Stabilitätskarte zum Antippen
- Die drei Kategorien (linear, Ruderrate, plötzliches Umschalten) und die «Klippe»: gleiche Maschine, gleicher Pilot, nur die Böe ist doppelt so stark
- PIO beim Abfangen, Rollschwingung in Toronto 2002, Unfall der YF-22 1992; Text zu Space Shuttle, JAS 39 und Boeing 777
- Reaktion wählen: weiterkämpfen, loslassen, kleine Eingaben, durchstarten
- Selber fliegen (Pitch halten, Flügel gerade, landen) mit fünf Flugzeugen und Bewertung
- Übung: unbekannten Fall einer Kategorie zuordnen, dazu 16 Prüfungsfragen
- 24 Lektionen in sechs Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `pio/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern mit Pilot, Steuerung und Flugzeug, auch mit `node` prüfbar; `10-basis.js`; `32-bild.js` F-22, Ruderhülle, Linien, Bildfolge; `42-flug.js` abspielen und selber fliegen; `47-schilder.js`; `50-anzeige.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js`).

```sh
node pio/src/build.js
node pio/src/pruefen.js
```

`build.js` fügt alles zu `pio/index.html` zusammen und nimmt den Rahmen und die Volumenwolken aus `gemeinsam/`, Szene, Flugzeugaufbau, Flughafen und Sidestick aus `seitenwind/`, die Flugzeuge aus `a321neo/` und `f-22/` (Auszug `gemeinsam/jet-auszug.js`) und die Höhendaten `15-landschaft.js` aus `vogelschlag/`. Nach Änderungen dort muss diese Seite neu gebaut werden. Die drei Luftbilder lädt die Seite aus `vogelschlag/`. Für automatische Prüfungen gibt es `window.PIO`.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Einteilung und Fälle nach National Research Council «Aviation Safety and Pilot Control» (1997), NASA TM-81366, TSB A02O0406, SKYbrary und FAA Airplane Flying Handbook. Reaktionszeit, Verstärkungen, Verzögerungen und Ruderraten sind Lehrwerte, keine Herstellerdaten. Toronto und YF-22 sind in den Hauptzügen nachgestellt, nicht aus Flugschreiberdaten. Die YF-22 wird durch die F-22A dargestellt, deren Prototyp etwas anders aussah.
