# TCAS und Bodenannäherungswarnung

`tcas/` (Seitentitel «Collision Avoidance: TCAS & Terrain Warning», auf Englisch) zeigt die beiden Schutznetze im Cockpit für die Fächer 022 Instrumentation und 070 Operational Procedures: TCAS gegen Zusammenstösse in der Luft und die Bodenannäherungswarnung (GPWS und EGPWS) gegen den Flug ins Gelände.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/tcas](https://djsunji.github.io/3dshizzl/tcas/)

- Gelände und Luftbild rund um Zürich aus dem Luftraum-Modell (swisstopo), Höhen zweifach überhöht (wie beim Radar). Das eigene Flugzeug ist der A321neo (Aussenhaut aus `a321neo/`), Fahrwerk und Klappen je nach Lage
- Reiter TCAS: Begegnung über dem Zürcher Oberland auf 7000 ft, der andere kommt auf derselben Höhe entgegen. Wählbar sind ein Airbus A320 mit TCAS (Mode S), eine Cessna 172 mit Mode C, eine mit Mode A und ein Segelflugzeug ohne Transponder; die eigene Besatzung folgt der RA, beachtet sie nicht oder folgt einer Anweisung der Flugsicherung (wie in Überlingen 2002). Die Schutzräume für TA und RA um das Flugzeug sind nach Tau und DMOD gerechnet (TCAS II 7.1), Abstimmung zwischen zwei TCAS, verstärkte RA, Umkehr («CLIMB, CLIMB NOW») und «Clear of conflict»
- Anzeigen: TCAS im Variometer (rote und grüne Bögen, Symbole für RA, TA, nahen und anderen Verkehr, Höhenunterschied in Hunderten Fuss), Höhen beider Flugzeuge über der Zeit, Liste der Ansagen zum Hinspringen. Oben links im Bild steht die Ansage wie im Cockpit, auf Wunsch spricht sie die Computerstimme
- Reiter Terrain: Sinkflug in den Wolken gegen den Säntis mit EGPWS: Vorausschau mit Vorsicht etwa 60 s («CAUTION TERRAIN») und Warnung etwa 30 s («TERRAIN, TERRAIN, PULL UP»), Geländeanzeige mit den Farbpunkten nach der Höhe über oder unter dem Flugzeug (auf Wunsch auch auf dem Gelände im Bild), Seitenansicht entlang des Wegs; die Besatzung zieht sofort, 12 s zu spät oder gar nicht hoch. Dazu das alte GPWS mit dem Radiohöhenmesser in Zürich: Mode 1 (zu steil), Mode 3 (Sinken nach dem Start), Mode 4 (Fahrwerk nicht draussen) und Mode 5 (unter dem Gleitweg)
- Zeitleiste mit Abspielen, Anhalten und Springen; Ansichten Overview, Behind the A321 (die Kamera fliegt mit), From the side und From above
- 14 Lektionen in zwei Gruppen, je mit Erklärung, «Exam tip» und Frage: TCAS (was es tut, Sekunden statt Meilen, die Anzeige, TA, RA, RA vor ATC, was TCAS nicht sieht, Clear of conflict) und Geländewarnung (GPWS und EGPWS, Vorausschau, Geländeanzeige, Ausweichmanöver, Mode 1 und 3, Mode 2, 4 und 5)

Ziehen dreht, Mausrad oder zwei Finger zoomen, Rechtsklick verschiebt. Die Leertaste hält die Zeit an.

## Öffnen

Am einfachsten über GitHub Pages (Link oben). Lokal braucht die Seite einen kleinen Webserver (zum Beispiel `python3 -m http.server` im Hauptordner), weil sie Gelände und Luftbild aus `luftraum/` lädt (`zh-data.js`, `zh-aerial.webp`, `zh-airport.webp`). three.js (r147) und die Schriften kommen aus dem Netz.

## Bauen

Die Quellen liegen in `tcas/src/`: `page.html` (Seite und Stil), `base.css` (Bild und Beschriftungen) und `js/` mit dem Code in Teilen (`10-basis.js` Gelände, Lagen und TCAS-Schwellen, `20-szene.js` Bild, Himmel und Gelände mit den Farben der Geländeanzeige, `30-objekte.js` Flugzeuge, Schutzräume, Wege und Vorausschau, `40-tcas.js` die Begegnung, `45-gpws.js` Berg und GPWS-Modes, `50-anzeige.js` Beschriftungen, Ansage und Anzeigen, `60-lektionen.js`, `70-start.js` Zeit, Kamera und Bedienung).

```sh
node tcas/src/build.js
```

fügt alles zu `tcas/index.html` zusammen und schneidet dabei die Aussenhaut des A321neo aus `a321neo/src/js/` aus (mit `a321neo/src/a321-auszug.js`).

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Begegnungen, Wege und Besatzungen sind Beispiele, keine echten Flüge. TCAS-Schwellen nach FAA «Introduction to TCAS II Version 7.1» (Tau, DMOD, ZTHR, ALIM je Höhe; unter 1000 ft über Grund nur TA), Reaktion auf die erste RA in 5 s mit 0,25 g auf 1500 ft/min, auf eine verstärkte oder umgekehrte in 2,5 s mit 0,35 g; die Logik der Abstimmung, Verstärkung und Umkehr ist vereinfacht. EGPWS nach dem Pilotenhandbuch von Honeywell: Vorsicht etwa 60 s, Warnung etwa 30 s, Farben der Geländeanzeige; Mode 4 (500 ft und 190 kt, 245 ft und 159 kt) und Mode 5 (1,3 Punkte unter 1000 ft, 2 Punkte unter 300 ft) nach den Werten dort. Die Grenzen von Mode 1 bis 3 hängen vom Gerät ab: das Modell rechnet mit einfachen Grenzen und nennt in den Lektionen keine Zahlen dazu. Die Vorausschau folgt im Modell dem geraden Weg mit der jetzigen Steig- oder Sinkrate. Pflicht: ACAS II für Turbinenflugzeuge über 5700 kg oder mit mehr als 19 Sitzen, TAWS Klasse A über 5700 kg oder mit mehr als 9 Sitzen (EASA Air OPS). Gelände und Luftbild © swisstopo. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
