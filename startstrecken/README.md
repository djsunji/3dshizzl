# Start- und Landestrecken (Take-off & Landing Performance)

`startstrecken/index.html`: Dejans A321neo auf einer erfundenen Piste 27 (TORA 2'200 m, Stopway 200 m, Clearway 300 m, versetzte Schwelle 250 m) mit Lichtern, Markierungen, Flughafen und Gelände. Fach 032 Performance (Klasse A, CS-25).

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/startstrecken](https://djsunji.github.io/3dshizzl/startstrecken/)

- Take-off: alle Triebwerke, Ausfall bei V1 (weiter), Ausfall vor V1 (Abbruch), Abbruch nach V1 (falsch), Ausfall unter VMCG; Strecken TOR/TOD/ASD gegen TORA/TODA/ASDA, Balanced-Field-Grafik, Regler für Masse, Temperatur, Höhe, Wind, Neigung, Klappen, nass
- Climb: vier Segmente bis 1'500 ft mit einem und zwei Triebwerken, Netto-Flugbahn (−0,8 %), Hindernisbereich und Mast
- Landing: 50 ft über der Schwelle bis zum Stillstand, ÷ 0,6 und × 1,15, Alltagslandung mit Autobrake und Umkehrschub
- 21 Lektionen in fünf Gruppen, je mit Erklärung, «Exam tip» und Frage
- Flughafen mit Terminal, Fluggastbrücken, vier geparkten A321neo (beim Laden zu wenigen Netzen zusammengebacken), Hangars; Wolken mit Schatten; nachts Flugzeuglichter und Flutlicht; nasse Piste glänzt mit Gischt

## Bauen

Quellen in `startstrecken/src/`: `page.html`, `base.css`, `js/` (`05-rechnen.js` Rechnung, auch mit node prüfbar; `10-basis.js`; `20-szene.js` Gelände, Piste, Lichter; `30-objekte.js` Flugzeug und Zeichen; `40-ablauf.js`; `50-anzeige.js` Anzeigen und Grafiken; `60-lektionen.js`; `70-start.js`). Die A321neo wird beim Bauen aus `a321neo/src/js/` ausgeschnitten (`flugprofil/src/e195-auszug.js`, hier mit Option `srgb`).

```sh
node startstrecken/src/build.js
```

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Werte typisch für einen A321neo mit 89 t MTOM, nicht aus dem Flughandbuch. Regeln nach CS-25.107–.125 und CAT.POL.A.205–.235. Höhen im Climb-Teil 5-fach gestreckt.
