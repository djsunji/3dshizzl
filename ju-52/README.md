# Junkers Ju 52/3m: dreimotoriger Klassiker

`ju-52/` (auf Englisch) zeigt die Junkers Ju 52/3m vom Wellblech bis zum Hauptpleuel und lässt sie anlassen, starten, fliegen und landen (021 Flugzeugkunde, 022 Instrumente, 031 Masse und Schwerpunkt, 032 Flugleistung, 081 Aerodynamik; Dejan, 22.12.2026). Reiter Lessons · Parts · Run · View · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/ju-52](https://djsunji.github.io/3dshizzl/ju-52/)

- 96 Bauteile zum Antippen, Ausblenden und Durchsichtigmachen. «Zoom to it» macht durchsichtig, was den Blick versperrt
- Zelle: Wellblechhaut, drei Rohrholme mit Kugelverschraubungen, Doppelflügel mit offenem Spalt, Handrad für Klappen, Querruder und Höhenflosse, 14 Tankzellen, Kabine mit 17 Sitzen, Führerraum mit Instrumenten in km/h, m und ata
- Mittlerer Motor BMW 132 quer durch alle neun Zylinder aufgeschnitten: Haupt- und Nebenpleuel, Nockentrommel mit 1/8 der Drehzahl, Lader, zwei Magnete, Trockensumpf. Auch auseinanderziehbar
- Anlassen mit Schwungkraftanlasser, Magnetprüfung, Bremsen über die Gashebel, Start mit und ohne Seitenruder, Dreipunkt- und Radlandung
- Motorausfall mit und ohne Schrägstellung der Aussenmotoren, Steigen mit zwei Motoren, Überziehen in der Kurve, Schwerpunkt mit Beladung
- 23 Lektionen in vier Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `ju-52/src/`: `page.html` und `js/` (`00-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-zelle.js`; `12-fahrwerk.js`; `15-kabine.js`; `20-motor.js`; `25-motor-innen.js`; `30-systeme.js`; `35-kraefte.js`; `40-texte.js`; `45-lektionen.js`; `50-lauf.js`; `60-bedienung.js` und weitere).

```sh
node ju-52/src/build.js
node ju-52/src/pruefen.js
```

`build.js` fügt alles zu `ju-52/index.html` zusammen und nimmt den Rahmen und die Volumenwolken aus `gemeinsam/`. Mit `DEBUG=1` entsteht `debug.html` für automatische Prüfungen.

## Hinweis

Lernmodell, nicht für den Flugbetrieb.

- **Belegt:** Massen, Schwerpunktgrenzen, Ausschläge, Motordaten, Steigleistung der Abnahmeflüge 1939 und Tankzellen nach dem [Schlussbericht der SUST zur HB-HOT](https://www.sust.admin.ch/inhalte/AV-berichte/HB-HOT/DE/SB_HB-HOT_D.pdf) mit Anlagen und dem Flugzeug-Handbuch Ju 52/3m (zum Beispiel [Teil 6, Triebwerksgerüst](https://stephentaylorhistorian.com/wp-content/uploads/2020/04/ju-52-teil-6-triebwerksgeruest.pdf)). Widerstand nach [Taschner, HAW Hamburg](https://www.fzt.haw-hamburg.de/pers/Scholz/arbeiten/TextTaschner.pdf).
- **Gemessen:** die Umrisse an einer Dreiseitenansicht, gezeichnet aus dem Ju-52-Modell von FlightGear (GPL). Von dort stammen nur Masse, keine Geometrie und keine Bilder. Ein Vergleich mit Fotos war nicht möglich.
- **Angenommen:** Propellerdurchmesser 2,90 m, das Innere des Motors, Pleuellängen und Steuerzeiten, Rohre und Leitungen, Hebelarme der Sitze, Form des Anlassers, Anordnung der Instrumente. Kennzeichen HB-JXU und Bemalung sind erfunden.
- **Vereinfacht:** Seitenbewegung, Temperaturen, Ladedruck, Landerollstrecke. Kraftstoff wird zwanzigmal schneller verbraucht, die Höhe ändert sich sechsmal schneller.
- **Nicht geprüft:** auf einem echten Handy und mit einer echten Grafikkarte.
