# Diamond DA42: zweimotoriges Schulflugzeug

`da42/` (Seitentitel «Diamond DA42», auf Englisch) ist ein interaktives 3D-Modell der Diamond DA42 NG mit zwei Dieselmotoren Austro E4 für die Fächer 021 (Systeme), 081 (Principles of Flight) und 034 (Performance). Alle Systeme lassen sich ein- und ausblenden und bedienen, und das Flugzeug rollt, startet, reist und fliegt mit einem Motor weiter.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/da42](https://djsunji.github.io/3dshizzl/da42/)

- 21 Lektionen (Lessons) zu Zelle, Dieselmotor mit Turbolader und ECU, Verstellpropeller und Segelstellung, Fahrwerk, Steuerung, Kraftstoff mit Crossfeed, Elektrik und Enteisung, dazu Flug mit einem Motor: asymmetrischer Schub, kritischer Motor, VMCA, blaue Linie, Steigleistung und Motorausfall beim Start
- 74 Bauteile (Parts) mit Erklärung: antippen, ausblenden, durchsichtig schalten, heranfahren, nur das eigene System zeigen. Beim Heranfahren sucht die Kamera eine freie Sicht auf das Teil. Zwölf Schnellansichten
- Run: Motoren einzeln anlassen, ECU-Test, Start mit und ohne Motorausfall, Reiseflug, Flug mit einem Motor. Leistungshebel, Fahrwerk mit Notausfahren, Klappen, Tankwahl, Generatoren und Enteisung sind bedienbar
- Pfeile für Schub, Widerstand, Giermoment und Seitenruder, Punkte für den Fluss in Leitungen, Diagramme mit der eigenen Geschwindigkeit
- Flugplatz und Landschaft mit Volumenwolken, hell oder dunkel nach Einstellung des Geräts, eigenes Layout fürs Handy

## Bauen

Die Quellen liegen in `da42/src/`: `page.html` (Seite, Layout und Stil) und `js/` mit dem Code in Teilen (Rechenkern, Grundlagen, Volumenwolken, Platz, Zelle, Antrieb, Systeme, Bauteiltexte, Lektionen, Motorlauf, Pfeile, Bedienung, Start).

```sh
node da42/src/build.js
node da42/src/pruefen.js
```

`build.js` fügt alles zu `da42/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/`. Mit `DEBUG=1` entsteht `debug.html` mit Zugängen für Tests; diese Datei gehört nicht ins Repository. `pruefen.js` prüft den Rechenkern ohne Browser.

## Hinweis

Lehrmodell, kein offizielles Material von Diamond Aircraft, Austro Engine oder MT-Propeller und nicht für operative Zwecke. Hauptabmessungen, Grenzen, Geschwindigkeiten, Blattwinkel und Tankinhalte folgen dem veröffentlichten Flughandbuch der DA42 NG und dem EASA-Kennblatt A.005. Die Umrisse zwischen den veröffentlichten Massen sind an einem frei verfügbaren 3D-Modell (FlightGear) ausgemessen; Netz, Texturen und Code sind eigene Arbeit. Lage und Form der inneren Bauteile, Leitungen und Geräte sind angenähert; Steigleistung, VMCA und Vereisung sind vereinfacht gerechnet. Es gilt immer das Flughandbuch des einzelnen Flugzeugs.
