# Unfalluntersuchung und Flugschreiber (010, 022)

`unfall/` (Seitentitel «Accident Investigation & Flight Recorders», auf Englisch) zeigt Flugschreiber, Stimmenrekorder und den Ablauf einer Untersuchung nach Annex 13 (Dejan, 22.12.2026). Reiter Lessons · Recorders · Search · Replay · Annex 13.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/unfall](https://djsunji.github.io/3dshizzl/unfall/)

- FDR und CVR im Heck der aufgeschnittenen A321neo, mit den Datenwegen von den Sensoren und den vier Tonkanälen aus dem Cockpit; wann sie aufzeichnen und wann nicht
- Recorder zum Aufklappen, fünf Crashtests nach ED-112A und der Endlosspeicher mit 30 Minuten, 2 oder 25 Stunden
- Suche in 3900 m Tiefe: Sender mit 37,5 und 8,8 kHz, Tiefe des Horchgeräts, Batterie und Ankunftstag
- Karte Westeuropas mit den fünf Staaten nach Annex 13, Meldewegen, Fristen und zwölf Fällen zum Einstufen
- Erfundener Unfallflug Ready 731: Landung mit Datenschrieb und Abschrift, Uhrenabgleich von FDR und CVR, vier Faktoren zum Wegnehmen, Unfallort am Tag danach
- 24 Lektionen in fünf Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `unfall/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Unfallflug, Schall, Staaten und Fälle, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bild, Licht und Volumen; `25-welt.js` Piste und Umland; `30-flugzeug.js` A321neo, Menschen, Spritzwasser; `35-rekorder.js`; `40-meer.js`; `45-karte.js`; `50-ablauf.js`; `55-tafeln.js` Datenschrieb und Übungen; `60-lektionen.js`; `70-start.js`).

```sh
node unfall/src/build.js
node unfall/src/pruefen.js
```

Die Menschen im Cockpit sind durchsichtig, mit Gehirn, Herz, Lunge und Adern. Sie kommen aus `gemeinsam/glasmensch.js` (über `gemeinsam/glas-besatzung.js`); nach Änderungen dort neu bauen.

`build.js` fügt alles zu `unfall/index.html` zusammen und nimmt den Rahmen und das Rauschen der Volumenwolken aus `gemeinsam/`, die A321neo mit Kabine aus `a321neo/` sowie Kartenbild und Höhen aus `flugplan/src/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.ACCI`.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Regeln nach ICAO Annex 13, Verordnung (EU) Nr. 996/2010 und Air OPS (EU) 965/2012, Prüfungen nach EUROCAE ED-112A. Der Flug Ready 731 und sein Unfall sind erfunden. Bremswege, Schallreichweiten und Suchbahn sind einfach gerechnete Lehrwerte; Schiff, Horchgerät, Heckteil und Recorder im Meer sind vergrössert. Der Recorder zeigt das Prinzip, kein bestimmtes Produkt.
