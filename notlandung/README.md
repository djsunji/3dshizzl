# Forced Landing (Notlandung)

Der Motor einer Cessna 172S bleibt über der Orbe-Ebene bei Yverdon stehen, auf echtem Gelände mit echten Luftbildern. Gezeigt wird der Weg bis zum Stillstand: bestes Gleiten, Feldwahl, Einteilung mit High Key und Low Key, Aufsetzen (081, 070; Dejan, 22.12.2026). Was nach der Landung passiert, steht im Modell `suche-rettung/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/notlandung](https://djsunji.github.io/3dshizzl/notlandung/)

- Vier Flüge: Notlandung im Feld, Ausfall nach dem Start in Yverdon (geradeaus oder Umkehrkurve), Gleitflug mit drei Geschwindigkeiten, Wasserung im Neuenburgersee
- Selber fliegen: Querlage, Fahrt, Klappen und Seitengleitflug mit Knöpfen oder Tastatur; danach die Auswertung mit Aufsetzpunkt, Sinkrate und Rollstrecke
- Feld, Höhe, Wind, Masse, Querlage, Zielpunkt und Fehler im Anflug einstellen; die Volte wird jedes Mal neu gerechnet
- Gleitreichweite mit Wind und Gelände als Farbe auf dem Boden; Höhenprofil; Ansicht aus dem Cockpit mit laufenden Instrumenten
- Sechs Felder: Wiese, Acker, Mais, kurzer Streifen mit Stromleitung, Stoppelfeld, Weide am Hang
- 25 Lektionen, je mit Erklärung, Knöpfen, «Exam tip» und Frage; dazu ein Übungsquiz

## Bauen

```sh
node notlandung/src/build.js
node notlandung/src/pruefen.js
```

`build.js` fügt `notlandung/src/` zu `notlandung/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/` und die Cessna 172 aus `instrumente/src/`. `notlandung/werkzeug/gelaende.py` holt Höhenmodell und Luftbilder neu und schreibt `orbe-data.js`, `orbe-maske.png` und `orbe-*.webp`. Für automatische Prüfungen gibt es `window.NOTL`; `window.NOTL_STOP = true` hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Luftbilder: SWISSIMAGE © swisstopo. Höhen: Terrain Tiles (AWS Open Data). Geschwindigkeiten, Notverfahren und Landestrecken nach dem Flughandbuch der Cessna 172S, Einteilung nach der neuseeländischen CAA, Umkehrkurve nach der AOPA. Lehrwerte ohne Quelle sind der Widerstand von Klappen und Seitengleitflug, die Bremswirkung auf Gras, Acker und Mais, der Wind in Bodennähe und das Rollen auf Gras (+45 %). Die Felder gibt es wirklich, ihre Oberflächen, das Vieh und die Stromleitung hat das Modell gesetzt. Es gilt das Flughandbuch, und geübt wird mit Fluglehrer.
