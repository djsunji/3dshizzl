# Betrieb, AOC und Sicherheitsmanagement (Operator, AOC & Safety Management)

`operator/` (Seitentitel «Operator, AOC & Safety Management», auf Englisch) zeigt, wer hinter einem Flug steht und wofür, für die Fächer 070 Operational Procedures und 010 Air Law (Dejan, 22.12.2026). Reiter Lessons · Airline · Manual · Commander · Safety.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/operator](https://djsunji.github.io/3dshizzl/operator/)

- Reiter Airline: aufgeschnittenes Gebäude der erfundenen «Ready Air» neben der A321neo, mit Accountable Manager, vier benannten Personen, Safety und Compliance samt Berichtslinien. Sechs Fälle zeigen Befunde der Behörde (Level 1 und 2), das AOC auf der Terrasse fällt um. Dazu vier Schranken (AOC, Aircraft, Area, Approvals): neun Flüge, auch Dry und Wet Lease, fünf Genehmigungen zum Einschalten
- Reiter Manual: vier Bücher A bis D zum Öffnen, Kapitel nach AMC3 ORO.MLR.100, zehn Fragen «Where is it?»
- Reiter Commander: sechs Entscheide am Flugzeug, dazu ein Flug mit zwei Bändern der Verantwortung und einem Notfall
- Reiter Safety: ein Beinahe-Unfall am Triebwerk, einmal gemeldet (Weg des Berichts bis zur neuen Haltelinie, mit Tageszähler für 72 Stunden, 30 Tage und 3 Monate) und einmal verschwiegen. Risikomatrix mit drei Gefahren und Massnahmen, vier Pfeiler des SMS
- 25 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `operator/src/`: `page.html` und `js/` (`05-rechnen.js` Posten, Schranken, Handbuch, Meldung und Matrix, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-flugzeug.js` A321neo und Treppe; `40-haus.js` Gebäude; `42-stand.js` Entscheide, Schlepper, Haltelinie; `45-studio.js` Schranken, Flug, Bücher, Matrix, Pfeiler; `50-ablauf.js` Leute, Meldung, Licht; `60-lektionen.js`; `70-start.js` Kameras und Bedienung).

```
node operator/src/build.js
node operator/src/pruefen.js
```

`build.js` fügt alles zu `operator/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/`, die A321neo mit Kabine aus `a321neo/`, Bild, Umland und Menschen aus `unfall/src/`, Papiere, Schilder und `base.css` aus `lufttuechtigkeit/src/` sowie Fahrzeugteile aus `geschaeftsmodelle/src/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.OPAPP`.

Schematisches Lernmodell, nicht für operative Zwecke. Regeln nach Verordnung (EU) Nr. 965/2012 (ORO.GEN, ORO.AOC, ORO.MLR, CAT.GEN.MPA, ARO.GEN), (EU) Nr. 376/2014, ICAO Annex 6 und 19. Die Risikomatrix folgt dem Muster aus ICAO Doc 9859; Betrieb, Leute, Ereignis, Tage und die Bewertung der drei Gefahren sind erfunden.
