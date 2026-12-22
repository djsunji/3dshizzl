# Driftdown und Reiseflugleistung (Driftdown & Cruise Performance)

`driftdown/` (Seitentitel «Driftdown & Cruise Performance», auf Englisch) zeigt die Flugleistung im Reiseflug für das Fach 032 Performance (Dejan, 15.12.2026). Reiter Lessons · Driftdown · Routes · Cruise.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/driftdown](https://djsunji.github.io/3dshizzl/driftdown/)

- Reiter Driftdown: Dejans A321neo fliegt von Zürich über die Alpen nach Turin (frei modellierter Streifen der Alpen, 314 × 104 km, Gipfel bis etwa 14'500 ft, Höhen dreifach). Triebwerk 1 fällt aus: MCT auf Triebwerk 2, green dot oder 300 kt, Driftdown bis zur Decke mit einem Triebwerk. Bruttobahn, Nettobahn (Gradient − 1,1 %), gelbes Band 2'000 ft über dem höchsten Gelände innerhalb 5 NM, rot, wo die Nettobahn zu tief kommt. Regler für Masse, Reiseflughöhe, Temperatur, Wind aus Norden, Enteisung und Ort des Ausfalls; vier Tage zur Auswahl; Profil im Menü
- Reiter Routes: weiter nach Turin, Umkehren nach Zürich oder Ausweichroute ab ESKAP durch ein Tal; für jeden Ort des Ausfalls, welcher Weg reicht, mit Entscheidungspunkt
- Reiter Cruise: beide Triebwerke, Widerstand (parasitär, induziert, Wellenwiderstand), Leistung und spezifische Reichweite über der IAS, VMD, VMP, Vx, Vy, MRC und LRC, Tangente aus dem Ursprung mit Wind, Vergleich mit einem Propellerflugzeug; Kräftepfeile am Flugzeug und die Kurve als Tafel im Bild
- 14 Lektionen in drei Gruppen, je mit Erklärung, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `driftdown/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` ISA, Polare und Schub, Gelände, Korridor, Driftdown, Entscheidungen und Reiseflugkurven, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` aus `atmosphaere/`; `25-gelaende.js`; `30-objekte.js` A321neo und Kräftepfeile; `40-bahn.js` Bahnen und Band; `45-anzeige.js` Grafiken; `60-lektionen.js`; `70-start.js`). Das Skript schneidet den A321neo aus `a321neo/src/js/` aus (`a321neo/src/a321-auszug.js`).

```sh
node driftdown/src/build.js
node driftdown/src/pruefen.js
```

Im Browser steht `window.DRIFT` für Tests bereit (Zustand, Knöpfe, Zeit, Lektionen).

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Gelände, Täler und der Punkt ESKAP sind erfunden. Der A321neo rechnet mit gerundeten Lehrwerten, keine Herstellerdaten: Polare CD = 0,021 + 0,040 · CL² ((L/D)max ≈ 17, mit stehendem Triebwerk + 0,0035), Wellenwiderstand über M 0,74, Schub ∝ σ^0,85, flach geregelt bis ISA +10 °C. Nettobahn und Abstände nach EASA CAT.POL.A.215 und CS 25.123 (2'000 ft im Sinkflug, 5 NM beidseits). Verbrauch während des Driftdowns nicht gerechnet. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
