# Tailplane Stall: Eis am Höhenleitwerk und die umgekehrte Rettung

`tailplane-stall/` (Seitentitel «Tailplane Stall», auf Englisch) zeigt für 081 Principles of Flight, warum ein vereistes Höhenleitwerk abreissen kann und warum die Rettung umgekehrt geht als beim Flügel (Dejan, 23.12.2026). Geflogen wird mit einer DHC-6 Twin Otter, dem Flugzeug der NASA-Versuche. Reiter Lessons · Fly · Tail · Compare · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/tailplane-stall](https://djsunji.github.io/3dshizzl/tailplane-stall/)

- Schnitt durch das Leitwerk mit gerechneter Strömung: Eis, Ablöseblase, abgerissene Luft, Anströmwinkel und Grenzwinkel, dazu Abwind vom Flügel und Wollfäden auf der Unterseite
- Fünf Abläufe: Klappen 40, mehr Leistung (NASA-Versuchsflug), höhere Fahrt, Autopilot verdeckt das Problem und zum Vergleich ein Abriss am Flügel. Jeder läuft richtig, falsch, vier Sekunden zu spät oder ohne Reaktion
- Reiter Fly: Steuerhorn, Leistung und Klappen selbst bedienen. Das Horn reisst beim Abriss nach vorn, am Ende folgt eine Auswertung
- Reiter Tail: Fahrt, Klappen, Leistung, Schwerpunkt und Eis frei einstellen und den Abstand zur Grenze ablesen
- Reiter Compare: bis zu drei Flugzeuge fliegen denselben Anflug
- Reiter Practice: Leitwerk oder Flügel an den Zeichen im Cockpit erkennen und den ersten Griff wählen, dazu 16 Prüfungsfragen
- 24 Lektionen in sechs Gruppen (Why the tail pushes down, Ice on the tail, Four ways to the limit, Recognise it, The recovery, Prevention and real accidents), je mit Erklärung, «Exam tip» und Frage

`vereisung/` zeigt, wie Eis entsteht und wie man es bekämpft, `grenzschicht/` den Abriss am Flügel und den Deep Stall.

## Bauen

Die Quellen liegen in `tailplane-stall/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Flugrechnung, Eis, Piloten und Auswertung, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-flugzeug.js` Twin Otter und Eis; `32-bild.js` Kräfte, Leitwerksschnitt, Abwind, Wollfäden, Flugweg; `35-horn.js` Steuerhorn; `40-anzeigen.js`; `50-ablauf.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Menü, Bedienung).

```sh
node tailplane-stall/src/build.js
node tailplane-stall/src/pruefen.js
```

`build.js` fügt alles zu `tailplane-stall/index.html` zusammen und holt Bühne und Welt aus `warnsysteme/`, den Rahmen und die Volumenwolken aus `gemeinsam/`. `pruefen.js` vergleicht die Rechnung mit den Messwerten der NASA, fliegt alle Abläufe und 120 veränderte Anflüge ohne Browser ab und prüft die Zahlen der Lektionen. `window.TPS` steht für Tests immer zur Verfügung.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Grundlage sind die Versuche der NASA mit der Twin Otter (TP-2000-209908, TM-1999-208901, TM-2000-210356) und FAA AC 91-74B. Werte zwischen den Messpunkten, Kräfte, Höhenverluste und das Verhalten nach dem Abriss sind Lehrwerte. Wie die Leistung wirkt, hängt vom Flugzeugtyp ab: Es gilt immer das Flughandbuch. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
