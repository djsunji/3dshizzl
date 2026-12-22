# Airline-Geschäftsmodelle: Netze, Abfertigung und Freiheiten der Luft

`geschaeftsmodelle/` (Seitentitel «Airline Business Models: Networks, Turnarounds & Freedoms», auf Englisch) erklärt, wie Fluggesellschaften ihr Geschäft aufbauen: Drehkreuz oder Punkt-zu-Punkt, Low Cost oder Full Service, und welche Verkehrsrechte sie dafür brauchen (Dejan, 15.12.2026). Prüfungsnah für 010 Air Law (Freiheiten der Luft, Chicago-Abkommen, Leasing, Codeshare), 070 Operational Procedures (Betanken mit Fluggästen an Bord) und 033 (Cost Index, Tankering). Reiter Lessons · Network · Models · Turn · Rights · Info. Wenig Text in der Szene: nur die Codes der Drehkreuze und die Buchstaben der Staaten.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/geschaeftsmodelle](https://djsunji.github.io/3dshizzl/geschaeftsmodelle/)

- Reiter Network: Karte Europas als Tischplatte (Küsten aus `navigationsglobus/land.js`), ein ganzer Tag Flugbetrieb mit kleinen Flugzeugen auf Bögen und am Boden geparkt. Sechs Gesellschaften: Netzwerk-Carrier mit Drehkreuz Zürich (sechs Wellen, MCT 40 min, 24 A321neo und acht 777 auf der Langstrecke), Low-Cost ab Stansted, Bergamo und Charleroi, Ferienflieger in den Süden, Regionalgesellschaft mit Dash 8-400 als Zubringer, Paket-Integrator mit Nacht-Drehkreuz Leipzig, Allianz aus drei Drehkreuzen. Oben rechts Starts und Landungen je Stunde am Drehkreuz (Wellen) oder Flugzeuge in der Luft. Kennzahlen aus dem Flugplan (Blockstunden je Flugzeug und Tag), Märkte hervorheben (direkt oder mit Umsteigen, bei der Allianz in den Farben der Gesellschaften), Netzrechnung n(n − 1) ÷ 2 gegen n − 1
- Reiter Models: Sitzplan des A321neo je Modell (200, 239 oder 220 Sitze, Dash 8 mit 76) und Vergleichstabelle
- Reiter Turn: Vorfeld mit Terminal, Fluggastbrücke und Dejans A321neo. Low-Cost in 30 min (Treppen an 1L und 4L, Fluggäste zu Fuss, Betanken beim Einsteigen) gegen Full Service in 50 min (Brücke, Catering an 1R und 4R, Reinigung). Treppen, Bandlader mit laufenden Koffern, Gepäckzüge, Tankwagen mit Schlauch, Catering-Hubwagen, Schlepper und Zurückstossen; Türen und Frachttüren öffnen sich. Gantt-Plan mit kritischem Pfad
- Reiter Rights: die neun Freiheiten der Luft auf der Karte (Heimatstaat A = Schweiz, B gibt das Recht, C ein dritter Staat), Flugzeug fliegt die Abschnitte, grün mit Fluggästen dieser Freiheit, dazu das Schema aus dem Lehrbuch
- 20 Lektionen in vier Gruppen (Networks, Business models, Turnaround and cost, Freedoms of the air), je mit Erklärung, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `geschaeftsmodelle/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Flughäfen, Flugpläne aller Modelle, Kennzahlen, Wege durch das Netz, Abfertigung und Freiheiten, auch mit `node` prüfbar; `10-basis.js` Kartenprojektion und Zustand; `20-szene.js` Bild, Licht, Beschriftungen, Thema; `30-karte.js` Karte, Flughäfen, Strecken, Flugzeuge, Staaten; `40-vorfeld.js` Vorfeld, A321neo, Geräte und Fluggäste; `50-anzeige.js` Grafiken im Menü; `60-lektionen.js`; `70-start.js` Zeit, Kameras, Bedienung).

```sh
node geschaeftsmodelle/src/build.js
node geschaeftsmodelle/src/pruefen.js
```

`build.js` fügt alles zu `geschaeftsmodelle/index.html` zusammen, nimmt die Küstenlinien aus `navigationsglobus/land.js` und schneidet die Aussenhaut des A321neo aus `a321neo/src/js/` aus (mit `a321neo/src/a321-auszug.js`). `pruefen.js` prüft die Flugpläne (lückenlos, Bodenzeiten, Ankünfte und Abflüge in den Wellen), die Netzrechnung, den kritischen Pfad der Abfertigung und die Freiheiten. Mit `?debug` in der Adresse gibt es `window.GM` für automatische Prüfungen.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Die Gesellschaften sind erfunden und fliegen in ATPLReady-Farben, die Flugpläne sind für den Unterricht gemacht (Flugzeiten aus der Grosskreis-Entfernung mit gerundeten Geschwindigkeiten). Abfertigungszeiten sind typische Werte für einen A321neo, kein Verfahren einer Gesellschaft. Die Staaten sind auf der Karte als weiche Flecken gezeichnet, nicht als Grenzen. Regeln nach dem Chicago-Abkommen (1944) mit Transit- und Transportabkommen, EU Air OPS (VO (EU) Nr. 965/2012: ORO.AOC.110, ORO.AOC.115, CAT.OP.MPA.195 und 200) und ReFuelEU Aviation (VO (EU) 2023/2405). Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
