# Gefährliche Haltungen und Schrecksekunde (Hazardous Attitudes & Startle)

`hazardous-attitudes/` (Seitentitel «Hazardous Attitudes & Startle», auf Englisch) zeigt für das Fach 040 Human Performance die fünf gefährlichen Haltungen mit ihren Gegenmitteln und was ein Schreck mit Körper und Kopf macht (Dejan, Vorschlagsliste vom 23.12.2026, Nummer 20). Fehler, CRM und TEM zeigt `crm-tem/`, Stress und Entscheidungsverfahren `stress-entscheidung/`. Reiter Lessons · Attitudes · Startle · Recover · You · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/hazardous-attitudes](https://djsunji.github.io/3dshizzl/hazardous-attitudes/)

- Fünf Flüge mit dem A321neo, je einer pro Haltung: unstabiler Anflug, falsches Triebwerk, Gewitter im Endanflug, Seitenwind über der Grenze, Warteschleife mit wenig Treibstoff. Jeder Flug existiert zweimal und ist bis zur Entscheidung gleich. Danach folgt er dem Gedanken (rot) oder dem Gegenmittel (grün).
- Der Gedanke steht als Blase über dem Captain, die Körperhaltung passt dazu. Ansichten von vorn, vom Klappsitz, aus dem anderen Pilotensitz, auf den Captain, von hinten, von der Seite und bei drei Flügen von oben.
- Startle: ein Knall in Zeitlupe. Der kurze Weg durch den Hirnstamm (orange) erreicht nacheinander Lider, Nacken, Schultern, Arme und Beine, der lange Weg durch die Grosshirnrinde (blau) kommt erst nach rund 500 ms an. Dazu erwartet, entspannt oder angespannt.
- Zwei Flüge mit Schreck: Knall nach V1 und Knall im Reiseflug, einmal erschrocken, einmal trainiert.
- «Who is speaking?»: 20 Gedanken, zuerst die Haltung, dann das Gegenmittel.
- Recover: nach dem Knall selber handeln, erst fliegen, dann COOL. Daneben Kurven des klaren Denkens.
- You: zehn Lagen, welcher Gedanke liegt dir am nächsten? Fünf Glassäulen füllen sich. Kein psychologischer Test, nichts wird gespeichert.
- 21 Lektionen in fünf Gruppen und Übungsfragen nach Thema. Gewitter und Wolken als Volumenwolken.

## Bauen

Die Quellen liegen in `hazardous-attitudes/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Flüge, Reflex, Denkvermögen, Handlungen, Selbsttest und Fragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-flugzeug.js` A321neo, Cockpit, Körperhaltung; `40-ablauf.js` Bahnen, Gewitter, Seitenwind, Nervenwege, Säulen; `45-anzeige.js` PFD und Diagramme; `60-lektionen.js`; `65-uebung.js` Fragen, Trainer, Handlungen, Selbsttest; `70-start.js`). `build.js` holt Landschaft, Flugplatz und Wolken aus `stabilised-approach/src/js/`, dazu die A321neo mit Kabine, `gemeinsam/volumenwolken.js`, `gemeinsam/puffwolken.js`, `gemeinsam/glasmensch.js` und den Rahmen.

```sh
node hazardous-attitudes/src/build.js
node hazardous-attitudes/src/pruefen.js
```

baut `hazardous-attitudes/index.html` und prüft den Rechenkern (rund 58,000 Einzelprüfungen: beide Fassungen jedes Flugs, gleiche Bahn bis zur Entscheidung, Reihenfolge des Reflexes, Handlungen, Trainer, Selbsttest, Fragen, Knöpfe der Lektionen). Im Browser steht `window.HAZ` für Tests bereit, `window.HAZ_STOP = true` hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für den Betrieb. Quellen:

- Haltungen und Wortlaut der Gegenmittel: FAA AC 60-22 (Aeronautical Decision Making), Übersicht bei [Pilot Institute](https://pilotinstitute.com/aviation-hazardous-attitudes).
- Startle und Surprise: [EASA](https://www.easa.europa.eu/community/topics/startle-and-surprise-effect-management) und die Studie [Startle Effect Management](https://www.easa.europa.eu/en/downloads/67174/en) (EASA/NLR).
- Verzögerung und bis zu 30 s eingeschränktes Denken, Versuch mit 18 Piloten: [Flight Safety Foundation](https://flightsafety.org/asw-article/pathological-reactions/).
- Beginn der Muskelantwort: EMG-Werte nach [Startle response](https://en.wikipedia.org/wiki/Startle_response).
- COOL, 24 Piloten (Entscheidung 59.6 gegen 34.4 %, erste Flugreaktion im Median 60 gegen 80 %): [Landman et al. 2020](https://publications.tno.nl/publication/34638075/eo31bV/landman-2020-effectiveness.pdf).
- Air France 447: [Flight Safety Foundation](https://flightsafety.org/asw-article/startle-effect/) nach dem Bericht der BEA. Garuda 200 (Yogyakarta 2007) und TransAsia 235 (Taipei 2015): Zusammenfassungen auf Wikipedia.

Lehrwerte sind Flugleistung, Wetter, Treibstoff, die Seitenwindgrenze von 38 kt mit Böen, die Seitenwindfolge, Dauer und Stärke des Reflexes je nach Stimmung und die Kurven des klaren Denkens. Flugplatz, Gelände und Personen sind erfunden. Die zwei echten Unfälle sind nicht nachgebaut, die Lektion zeigt nur das Prinzip, und die Untersucher haben den Piloten keine Haltungen zugeschrieben. In der Seitenansicht ist das Flugzeug grösser gezeichnet. Der Wortlaut der EASA-Lernziele wurde nicht einzeln abgeglichen.
