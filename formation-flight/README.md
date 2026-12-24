# Formationsflug und Wake Surfing (Formation Flight & Wake Surfing)

`formation-flight/` (Seitentitel «Formation Flight & Wake Surfing», auf Englisch) zeigt, wie ein Flugzeug im Aufwind neben den Randwirbeln des Vordermanns Treibstoff spart und warum der beste Platz gleich neben dem gefährlichsten liegt (081 Principles of Flight, dazu 010 und 070; Dejan, 23.12.2026). Reiter Lessons · Surf · Pair · Fly. Wirbelschleppen als Gefahr und die Staffelung stehen in `wirbelschleppen/`, der eigene induzierte Widerstand in `winglets/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/formation-flight](https://djsunji.github.io/3dshizzl/formation-flight/)

- Surf: Airbus A350-900 hinter einem A350-900, wahlweise A321neo oder Gänse im V. Querschnitt der Luft (steigend grün, sinkend rot) oder Karte der Ersparnis; Abstand zur Seite, Höhe, Abstand nach hinten, Masse des Vordermanns und Seitenwind verstellbar. Eigene Ansicht der Kräfte: der Auftrieb kippt nach vorn
- Pair: Treffpunkt über dem Nordatlantik mit vier Partnern, Umweg, Verspätung und Treibstoff für den ganzen Flug
- Fly: den Platz 100 Sekunden lang selbst halten, bei ruhiger Luft, wechselndem Wind oder mit Abbruch, zum Vergleich mit Autopilot
- 22 Lektionen, je mit Watch, Try it, «Exam tip» und Frage

Wolkendecke und Kondensstreifen sind echte Volumenwolken.

## Bauen

Die Quellen liegen in `formation-flight/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-flugzeuge.js`; `35-himmel.js` Meer und Wolken; `40-wirbel.js` Wirbel, Querschnitt und Kondensstreifen; `42-kraefte.js`; `45-gaense.js`; `50-karte.js` Reiter Pair; `55-tafeln.js` Diagramme; `60-lektionen.js`; `65-flug.js` Übungsflug; `70-start.js` Kameras und Bedienung).

```sh
node formation-flight/src/build.js
node formation-flight/src/pruefen.js
```

`build.js` fügt alles zu `formation-flight/index.html` zusammen und nimmt Rahmen, Volumenwolken und Flugzeuge aus `gemeinsam/`, `a350-900/` und `a321neo/`, Bühne und Diagrammhelfer aus `contrails/`, das Meer aus `step-climb/` und die Gänse aus `vogelschlag/`. Beim Öffnen lädt die Seite das Erdbild aus `navigationsglobus/`. Für automatische Prüfungen gibt es `window.FORM`; `window.FORM_STOP = true` hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Quellen: Airbus (Medienmitteilung vom 11.12.2025 zu GEESE und Bericht vom Februar 2026), ICAO Environmental Report 2022 (Testflug vom 9.11.2021), NASA/USAF-Flugversuche mit C-17 (NTRS 20120007201) und Gulfstream (NTRS 20180004526), DLR (Klimawirkung, 23.6.2021; Simulation A340/A320), SERA.3135.

Lehrwerte sind Massen, Widerstand, Querruderwirkung und Rauheit. Die Wirbel sind mit einem üblichen Wirbelmodell gerechnet, die Ersparnis ist auf die Flugversuche geeicht (rund 5 % am sicheren Platz). Der Abstand der Flugzeuge ist verkürzt gezeichnet, die Neigung des Auftriebs stark übertrieben, und auf der Karte sind die Flugzeuge viel zu gross. Partnerflüge und Zeiten sind erfundene Beispiele.
