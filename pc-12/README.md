# Pilatus PC-12 NGX: Turboprop aus der Schweiz

`pc-12/` (auf Englisch) zeigt den Pilatus PC-12 NGX von aussen bis zur Turbine: Rumpf mit Passagier- und Frachttür, T-Leitwerk, Fowlerklappen, PT6E-67XP mit umgekehrter Durchströmung, Fünfblattpropeller, elektrisches Fahrwerk, Kabine, Cockpit, Kraftstoff, Strom, Enteisung und Druckkabine (021 Flugzeugkunde, 081 Aerodynamik, 032 Flugleistung, 031 Beladung; Dejan, 22.12.2026). Reiter Lessons · Parts · Fly · View · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/pc-12](https://djsunji.github.io/3dshizzl/pc-12/)

- 82 Bauteile zum Antippen, Ausblenden und Durchsichtigmachen; das Triebwerk lässt sich aufschneiden
- Luft, Abgas, Kraftstoff, Strom und Kabinenluft fliessen als Punkte durch die Leitungen, je nach Zustand des Flugzeugs
- Triebwerk anlassen und abstellen, freie Turbine, Leistung und ITT mit der Höhe, Trägheitsabscheider
- Propeller mit konstanter Drehzahl: Blattwinkel von Segelstellung bis Umkehrschub
- Start, Reiseflug, Landung, Gleitflug nach Triebwerksausfall, Überziehen mit Stick Shaker und Pusher, Druckverlust mit Notabstieg
- Drehmoment, Nachstrom und Gierdämpfer; Notausfahren des Fahrwerks; Tanks ausgleichen; Eis und Gummimatten
- Beladung mit Schwerpunkt und Grenzen, auch mit Fracht vor der grossen Tür
- Wolken als Volumenwolken; 8 Diagramme, die den Zustand mitzeichnen
- 27 Lektionen, je mit Erklärung, Knöpfen, «Exam tip» und Frage

## Vorbildtreue

Veröffentlicht und übernommen sind Länge 14,40 m, Spannweite 16,28 m, Höhe 4,26 m, Flügelfläche 25,81 m², Leitwerksspannweite 5,20 m, die Abmessungen von Kabine und Türen, Propeller 2,67 m, höchste Startmasse 4740 kg, Landemasse 4500 kg, höchste Masse ohne Kraftstoff 4100 kg, 1522 l nutzbarer Kraftstoff, 1200 shp, VMO 240 kt und MMO 0,49, FL300 und 5,75 psi Kabinendruck. Der Umriss dazwischen ist aus einem Seitenfoto vermessen, Rumpfbreiten und Details sind nach Fotos gebaut. Das Kennzeichen HB-FQQ und die Lackierung sind erfunden.

Angenähert oder als Lehrwerte gewählt sind Widerstand, Auftrieb und Leistung zwischen den veröffentlichten Punkten, Hebelarme und Schwerpunktgrenzen der Beladung, Kraftstofffluss, Zeiten für Fahrwerk und Gummimatten (im Bild gerafft), Wachstum und Wirkung des Eises, das Innere des Triebwerks, Leitungen, Geräteplätze und Anzeigen im Cockpit. Die Landschaft ist erfunden.

## Bauen

Die Quellen liegen in `pc-12/src/`: `page.html` und `js/` (`00-rechnen.js` Rechenkern, auch mit `node` prüfbar; `05-grundlagen.js`; `07-flugplatz.js` Vorfeld, Piste, Landschaft; `10-zelle.js`; `12-fluegel.js`; `15-innen.js` Kabine und Cockpit; `17-fahrwerk.js`; `20-propeller.js`; `25-triebwerk.js`; `30-systeme.js`; `40-texte.js`; `45-lektionen.js`; `50-lauf.js`; `55-pfeile.js`; `60-bedienung.js`; `70-start.js`). Der Aufbau folgt der U-2A (`u-2a/`).

```sh
node pc-12/src/build.js
node pc-12/src/pruefen.js
```

`build.js` fügt alles zu `pc-12/index.html` zusammen und nimmt den Rahmen, die Volumenwolken und die durchsichtigen Menschen im Cockpit (`glasmensch.js`) aus `gemeinsam/`. Mit `DEBUG=1` entsteht `debug.html` für automatische Prüfungen; diese Datei gehört nicht ins Repository.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Quellen: Musterzulassung EASA.A.089, Pilatus «PC-12 NGX Just The Facts» (2024), Informationshandbuch PC-12/47E, POPA Magazine (Herbst 2014), AOPA (Februar 2020), Flugtest von Flight Global, Wikipedia und Fotos von Wikimedia Commons (HB-FVW, N49GX, HB-FOT, D-FUDA) als Vorlage für die Form.
