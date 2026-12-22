# Instrumentenverfahren: Warteschleife, SID, STAR und Anflug

`verfahren/` (Seitentitel «Instrument Procedures: Holding, SID, STAR & Approach», auf Englisch) zeigt Instrumentenverfahren für die Fächer 010 Air Law, 033 Flight Planning und 062 Radio Navigation im echten Gelände um Zürich (Dejan, 14.12.2026). Der A321neo fliegt die Verfahren. Reiter Lessons · Hold · SID/STAR · Approach · View · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/verfahren](https://djsunji.github.io/3dshizzl/verfahren/)

- Reiter Hold: Warteschleife über dem VOR/DME RDY (Anflugkurs 222°, 7000 ft). Kurs beim Ankommen wählbar, die drei Sektoren leuchten auf und der A321neo fliegt das passende Einflugverfahren (direkt, parallel, versetzt). Rechts- oder Linkskurven, 7000 ft (1 min) oder FL150 (1,5 min), Wind mit dreifachem Vorhaltewinkel und angepasster Abflugzeit. Schutzraum mit 984 ft und 5-NM-Puffer, tiefste Wartehöhe aus dem Gelände
- Reiter SID/STAR: Abflug von Piste 28 mit Hindernisfläche 2,5 % ab 16 ft über dem Pistenende, 3,3 % und dem höheren Gradienten bis zu einer Höhe (SID mit Linkskurve oder gerade über die Lägern), Kurve nicht unter 394 ft über dem Pistenende. STAR von FL150 nach RDY mit Höhen- und Geschwindigkeitsbeschränkungen. Höhenprofil und Karte
- Reiter Approach: ILS oder LOC auf Piste 14 mit Anfangs-, Zwischen- und Endanflug als Wannen (Haupt- und Nebenzone, MOC 984/492/246 ft), Stufenfix, DA und MDA, CDFA, Landung oder Fehlanflug mit 2,5 %. Mindestsektorhöhen 25 NM
- 17 Lektionen in drei Gruppen, je mit Erklärung, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `verfahren/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Kurven, Wartesektoren und der Flug in der Warteschleife mit Wind, auch mit `node` prüfbar; `10-basis.js` Gelände, Piste, Wegpunkte, Zustand; `20-szene.js` Bild, Himmel, Gelände; `30-objekte.js` A321neo, Schutzräume, Sektoren, MSA; `40-flug.js` alle Flüge und Mindesthöhen aus dem Gelände; `45-lage.js` Bild der Lage; `50-anzeige.js` Beschriftungen, Karte, Profile; `60-lektionen.js`; `70-start.js` Zeit, Kameras, Bedienung).

```sh
node verfahren/src/build.js
node verfahren/src/pruefen.js
```

`build.js` fügt alles zu `verfahren/index.html` zusammen und schneidet die Aussenhaut des A321neo aus `a321neo/src/js/` aus (mit `a321neo/src/a321-auszug.js`). Gelände und Luftbild kommen zur Laufzeit aus `luftraum/` (`zh-data.js`, `zh-aerial.webp`, `zh-airport.webp`). `pruefen.js` prüft die Sektorgrenzen und fliegt die Warteschleife für alle Kurse und mehrere Winde.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Die Verfahren (Warteschleife RDY, STAR LUNOR 1R, SID TOLVA 1W, Anflüge auf Piste 14) sind für den Unterricht erfunden; die echten Karten stehen im Schweizer AIP. Mindesthöhen und Gradienten sind aus dem Geländemodell mit den Werten aus PANS-OPS (ICAO Doc 8168) gerechnet, die Flächen aber vereinfacht (Warteraum als runde Form, ILS-Flächen als eine schiefe Ebene, ohne Gebäude und Masten). Gelände und Luftbild © swisstopo. Höhen im Bild 3-fach gestreckt.

Lernmodell, nicht für den Flugbetrieb. Bogengänge als Hochpass erster Ordnung (Zeitkonstante 8 s, Schwelle etwa 2°/s), die gefühlte Lage gleitet mit 10 s zur Lotrichtung der Otolithen. Die senkrechten Bogengänge sind vereinfacht in den Ebenen der Achsen gezeichnet. Anflugwege so geflogen, dass der Winkel der Piste im Bild gleich bleibt; Black hole nach Kraft (1978). Dichte der Zapfen und Stäbchen nach Østerberg (1935), vereinfacht. Inhalte nach den EASA-Lernzielen 040. Three.js r147 wie die neueren Modelle. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
