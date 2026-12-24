# Treibstoff mitnehmen (Fuel Tankering & Emissions)

`fuel-tankering/` (auf Englisch) zeigt für das Fach 033 Flight Planning, mit Bezügen zu 070, wann sich billiger Treibstoff vom Startort lohnt, was der Transport verbraucht und wie viel CO₂ er kostet. Reiter Lessons · Flight · Limits · Price · CO₂ · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/fuel-tankering](https://djsunji.github.io/3dshizzl/fuel-tankering/)

- Reiter Flight: A321neo von Zürich nach Nizza, Palma oder Lissabon und zurück. Ein gläserner Tank neben der Karte zeigt Reserven, Treibstoff für den Rückweg, den Mehrverbrauch fürs Tragen und den Trip Fuel als farbige Schichten, Münzstapel zeigen den Preis. Dazu das Vorfeld mit Tankwagen und Blick in die Flügeltanks
- Reiter Limits: vier verbundene Glasrohre für Rückweg, Landemasse, Startmasse und Tankraum. Das erste volle Rohr bestimmt, wie viel passt
- Reiter Price: Waage mit Münzen. Links das Gesparte, rechts verbrannter Treibstoff, CO₂-Zertifikate und Enteisen nach einer kalten Nacht, mit Break-even-Preis
- Reiter CO₂: CO₂ eines Fluges und nur des Tragens als Gaswürfel im Massstab neben dem Flugzeug, der Würfel eines ganzen Tages in Europa, und ein Jahr mit der 90-%-Regel von ReFuelEU
- Reiter Practice: sechs Fälle zum Entscheiden und neun Arten von Rechenaufgaben mit immer neuen Zahlen
- 21 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `fuel-tankering/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `25-tank.js` Tank; `30-karte.js` Karte, Preise, Flug und Wolken; `35-tisch.js` Glasrohre, Waage, Jahr; `40-vorfeldszenen.js` Betanken, Reif, Gaswürfel; `50-anzeige.js` Anzeigen und Grafiken; `60-lektionen.js`; `70-start.js` Kameras und Bedienung).

```sh
node fuel-tankering/src/build.js
node fuel-tankering/src/pruefen.js
```

`build.js` fügt alles zu `fuel-tankering/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/`, das Flugzeug aus `a321neo/`, Bühne, Vorfeld und Flügeltanks aus `treibstoff/src/js/` und Kartenbild und Höhen aus `flugplan/src/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.TANKER`; `window.TANKER_STOP = true` hält die Schleife an, `TANKER.settle()` zeichnet den fertigen Zustand.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Zahlen für Europa aus dem Think Paper 1 von EUROCONTROL (2019), Regeln nach Verordnung (EU) 2023/2405 (ReFuelEU Aviation), Artikel 5. Preise, Massen, Verbrauch und Strecken sind gerundete Lehrwerte, 3 % Mehrverbrauch je Stunde ist eine Faustregel. Höhen, Flugzeug und Wolken auf der Karte sind stark vergrössert, die Gaswürfel auf dem Vorfeld sind massstäblich.
