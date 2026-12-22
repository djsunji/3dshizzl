# Räumliche Desorientierung: Gleichgewicht und Sehen

`orientierung/` (Seitentitel «Spatial Disorientation: Balance & Vision», auf Englisch) zeigt das Gleichgewichtsorgan und das Auge für das Fach 040 Human Performance & Limitations. Gebaut mit der Cessna 172 aus `cessna-172/`, des A321neo aus `a321neo/` und der Piste 27 (Dejan, 14.12.2026).

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/orientierung](https://djsunji.github.io/3dshizzl/orientierung/)

- Reiter Balance: Person auf dem Drehstuhl, daneben das vergrösserte Innenohr mit den drei Bogengängen (Endolymphe, Cupula) und dem Otolithenorgan (Kristalle auf der Gallertschicht). Drehen und Anhalten, Kopf senken in der Drehung (Coriolis), Zurückkippen, Beschleunigen und Bremsen auf dem Schlitten; rosa ist, was die Person spürt
- Reiter Flight: Cessna 172 in der Wolke mit rosa «gefühltem» Flugzeug und Künstlichem Horizont: the leans, graveyard spiral, Coriolis in der Kurve; A321neo beim Durchstarten in der Nacht (somatogravische Täuschung), nach Gefühl oder nach Instrumenten geflogen, mit GPWS-Warnung
- Reiter Vision: aufgeschnittenes rechtes Auge mit Hornhaut, Linse, Netzhaut (Zapfen und Stäbchen), Fovea und blindem Fleck; Tag, Nachtsehen mit Dunkelanpassung, Flugzeug auf Kollisionskurs im blinden Fleck, Leerfeld-Kurzsichtigkeit
- Reiter Approach: Anflug des A321neo auf die Piste 27, ansteigend, abfallend, schmal, breit und Black hole bei Nacht; 3°-Gleitweg gegen den geflogenen Weg, PAPI, Bild der Piste aus dem Cockpit im Vergleich
- 20 Lektionen in vier Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `orientierung/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechnungen: Bogengänge, Otolithen, gefühlte Lage, Flugfälle, Dichte der Zapfen und Stäbchen, Dunkelanpassung, Anflugwege, PAPI; auch mit node prüfbar; `10-basis.js`; `20-szene.js`; `30-kopf.js` Person, Stuhl, Innenohr; `40-flug.js` Cessna, A321neo, Gelände, Wolken; `45-auge.js`; `50-piste.js`; `60-lektionen.js`; `70-start.js`). Die Cessna wird aus `instrumente/src/c172-auszug.js`, der A321neo aus `a321neo/src/a321-auszug.js` (Option `srgb`) übernommen.

```sh
node orientierung/src/build.js
node orientierung/src/pruefen.js
```

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Aufbau angelehnt an die E-Jets (drei Hydrauliksysteme mit 3000 psi, zwei IDG, APU-Generator, RAT, zwei Flügeltanks), aber vereinfacht; Zeiten, Mengen und Drücke sind typische Werte. Landung mit 52 t und 130 kt, Reifendruck 180 psi, Aquaplaning nach 9 √p (Beginn) und 7,7 √p (drehender Reifen), Reibung auf nasser und überfluteter Piste geschätzt. Grundlagen: EASA CS 25.729 (Fahrwerk), 25.735 (Bremsen), 25.857 (Frachträume), 25.1351 (Elektrik) und 25.1195 bis 25.1203 (Feuerschutz), dazu die EASA-Lernziele 021. Für echte Werte gilt das Flughandbuch. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
