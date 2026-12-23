# Rauch, Räumung und Notwasserung (Smoke, Evacuation & Ditching)

`notfall/` (Seitentitel «Smoke, Evacuation & Ditching», auf Englisch) zeigt den Stoff Rauch und Feuer an Bord, Räumung und Notwasserung aus 070 Operational Procedures am A321neo mit 202 Fluggästen. Reiter Lessons · Smoke · Evacuate · Ditching.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/notfall](https://djsunji.github.io/3dshizzl/notfall/)

- Reiter Smoke: aufgeschnittene Kabine im Reiseflug, Brand in der hinteren Toilette, Lithium-Batterie im Gepäckfach oder Ofen in der vorderen Küche. Der Rauch ist ein echtes Volumen aus zwölf Zonen, sammelt sich unter der Decke und wächst nach unten; Umluft an verteilt ihn überall, aus zieht er nach hinten ab. Reaktion der Crew (sofort, spät, niemand), Zeit bis zur Landung, Kurve von Feuer und Rauch. Ansichten Kabine, am Feuer, im Gang, am Boden, Cockpit
- Reiter Evacuate: Feuer (Triebwerk links oder rechts, Treibstoff unter dem Flügel), Wind, Fahrwerk (normal, Bug eingeknickt, links eingeknickt, Bauchlage) und jede der acht Türen einzeln. Rauch und Flammen sperren Türen, jeder Fluggast geht zur schnellsten offenen Tür, rutscht und läuft zum Sammelplatz gegen den Wind. Halbe Ausgänge 82 s, alle 48 s, zwei Türen 146 s
- Reiter Ditching: Kompass mit Dünung, zweiter Dünung und Wind, Landekurs frei wählbar. Aufprall, Fahrt und Seitenwind; nach harter Landung liegt das Heck tief und die hinteren Türen bleiben zu. Rutschenflösse an den Türen 1 und 4, Rutschen der Türen 2 und 3 als Schwimmhilfe
- 20 Lektionen in drei Gruppen (Fire and smoke, Evacuation, Ditching), je mit Erklärung, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `notfall/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Ausrüstung, Rauchzonen, Räumung, Notwasserung, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` Bild, Himmel, Volumen für Rauch, Flammen und Wolken; `25-welt.js` Piste und Meer; `30-flugzeug.js` Türen, Rutschen, Menschen, Ausrüstung; `40-ablauf.js` Abläufe; `60-lektionen.js`; `70-start.js` Kameras, Anzeigen, Bedienung).

```sh
node notfall/src/build.js
node notfall/src/pruefen.js
```

Die Menschen im Cockpit sind durchsichtig, mit Gehirn, Herz, Lunge und Adern. Sie kommen aus `gemeinsam/glasmensch.js` (über `gemeinsam/glas-besatzung.js`); nach Änderungen dort neu bauen.

`build.js` holt den A321neo mit Kabine aus `a321neo/src/a321-auszug.js` und das Rauschen der Wolken aus `gemeinsam/volumenwolken.js`. `pruefen.js` prüft Rechnung, Regeln und die Zahlen in den Fragen ohne Browser. `window.NOT` dient automatischen Prüfungen.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Ausbreitung von Feuer und Rauch, Durchsatz der Rutschen, Aufprall und Schwimmlage sind vereinfachte Lehrwerte; Ausrüstung nach Air OPS (CAT.IDE.A), Rutschen und 90 Sekunden nach CS-25, Notwasserung nach FAA AIM 6-3-3. Bei der Notwasserung gilt immer das Handbuch des Flugzeugs. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
