# Atmosphäre: Stabilität, Temperaturgradienten und Wolken

`atmosphaere/` (Seitentitel «Stability, Lapse Rates & Clouds», auf Englisch) zeigt die Thermodynamik der Atmosphäre für das Fach 050 Meteorology (14.12.2026): Ein Luftpaket zieht vom Tessin über einen Alpenpass nach Zürich, steigt als Thermik über dem Mittelland auf oder wird in freier Luft angehoben und losgelassen. Neben dem Gelände steht ein Temperatur-Höhen-Diagramm, dessen Höhenachse genau auf den Höhen im Bild liegt. Reiter Lessons · Parcel · Stability · Clouds. Ergänzt das Wettersystem, das Fronten und Gefahren zeigt, aber nicht die Gradienten.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/atmosphaere](https://djsunji.github.io/3dshizzl/atmosphaere/)

- Reiter Parcel: «Over the Alps» (Stau, Wolkenbasis, orografische Wolke mit Regen oder Schnee, Föhnmauer, Linsenwolken, Föhn in Zürich; in labiler Luft ein Cumulonimbus über dem Kamm) oder «Thermal» (Thermik über dem Mittelland: Cumulus mit flacher Basis, unter einer Inversion breit, Cumulonimbus mit Amboss an der Tropopause, Blauthermik). Temperatur, Taupunkt und Sonneneinstrahlung einstellbar, sieben Wetterlagen per Knopf. Diagramm mit Umgebung, Paket (trocken orange, gesättigt grün), Taupunkt und roten oder blauen Flächen, wo das Paket wärmer oder kälter ist; Ergebnisse wie Wolkenbasis, Nullgradgrenze und Föhnwirkung
- Reiter Stability: Gradient der Umgebung (ELR), isotherme Schicht oder Inversion mit Dunst darunter. Ein trockenes oder gesättigtes Paket 1,000 ft anheben oder hinunterdrücken und loslassen: es schwingt zurück, bleibt oder läuft davon (etwa 40-fach beschleunigt). Fächer DALR, SALR, ELR mit den Bereichen absolut stabil, bedingt labil, absolut labil
- Reiter Clouds: die zehn Wolkengattungen in ihren Höhen über den Alpen, je mit Aussehen, Entstehung, Niederschlag, Vereisung und Turbulenz, dazu die drei Stockwerke
- Oben rechts Höhe, Temperatur des Pakets und der Umgebung, Taupunkt und relative Feuchte, Abkühlung gerade jetzt; oben links eine Ansage (Kondensation, freie Konvektion, Föhn)
- 18 Lektionen in vier Gruppen (Temperatur und Höhe, Wasserdampf und Wolke, Stabilität, Konvektion und Wolken), je mit «Exam tip» und Frage

## Bauen

Die Quellen liegen in `atmosphaere/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Umgebung, Paket trocken- und feuchtadiabatisch, Wolkenbasis, Föhn, Thermik, Stabilität, Auslenkung, auch mit `node` prüfbar; `10-basis.js` Massstab und Zustand; `20-szene.js` Bild, Himmel, Linien und Beschriftungen wie im Hochgeschwindigkeits-Modell; `25-gelaende.js` Alpen, Seen, Orte; `30-wolken.js` Wolkenballen, Niederschlag, die zehn Gattungen; `35-diagramm.js` Diagramme; `40-paket.js` Luftpaket, Wolken nach Rechnung, Tafel; `60-lektionen.js`; `70-start.js` Kameras, Anzeigen, Bedienung).

```sh
node atmosphaere/src/build.js
node atmosphaere/src/pruefen.js
```

baut `atmosphaere/index.html` und prüft den Rechenkern (Föhn, Wolkenbasis, Wetterlagen, Stabilität, Auslenkung). Mit `DEBUG=1` entsteht `debug.html` mit Zugängen für Tests; diese Datei gehört nicht ins Repository.

## Hinweis

Lernmodell, nicht für die Flugvorbereitung. Gerechnet wird mit den Werten der EASA-Prüfung: trockenadiabatisch 3 °C/1000 ft, Taupunkt im aufsteigenden Paket −0,5 °C/1000 ft (Wolkenbasis Spread × 400 ft), ISA 1,98 °C/1000 ft, Tropopause 36,000 ft. Der feuchtadiabatische Gradient wird aus Temperatur und ISA-Druck gerechnet (etwa 1,2 bis 2,8 °C/1000 ft). Im Lee sinkt die Luft trocken wie im Lehrbuch-Föhn; das Paket mischt sich nie mit der Umgebung. Gelände frei gestaltet (Tessin 1,000 ft, Pass 10,000 ft, Zürich 1,500 ft, Gipfel und Täler erfunden), Höhen doppelt gezeichnet, Wolkenformen schematisch. Höhen der Wolkengattungen nach den üblichen Stockwerken der mittleren Breiten. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
