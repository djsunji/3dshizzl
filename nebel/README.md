# Nebel und Allwetterflugbetrieb (Fog & Low Visibility Operations)

`nebel/` (Seitentitel «Fog & Low Visibility Operations», auf Englisch) zeigt Nebel über dem Mittelland bei Zürich (Fach 050 Meteorology und 070 Operational Procedures, 16.12.2026). Eine Zeitleiste läuft über 24 Stunden von 16:00 bis 16:00 an einem Dezembertag: Der Nebel bildet sich am Abend, wird in der Nacht dicker und gefriert, hebt sich nach Sonnenaufgang zu Hochnebel und löst sich auf. Ein A321neo fliegt im Nebel den ILS 14 mit CAT I, II, IIIA oder IIIB. Reiter Lessons · Fog · Approach.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/nebel](https://djsunji.github.io/3dshizzl/nebel/)

- Reiter Fog: drei Lagen. Strahlungsnebel mit «Try it» (Himmel klar oder bewölkt, Wind windstill, 5 oder 12 kt, Spread um 16:00 2, 5 oder 9 °C: Bodennebel, Nebel, kein Nebel oder Stratus), Hochnebel unter der Inversion mit Bise, Advektionsnebel aus milder Luft über Schnee. Diagramm über 24 Stunden (Temperatur, Taupunkt, Sicht, Nebel), Temperaturprofil mit Bodeninversion oder Absinkinversion, METAR zur gewählten Zeit
- Reiter Approach: Mindestwerte DH/DA und RVR für TDZ, MID und END gegen die gemessenen Werte, Anflugverbot unter 1,000 ft, Entscheid an der DH nach den Lichtern im Sichtfeld über der Nase, Sichtsegment in Metern, LVP-Stand, ILS-Schutzbereiche (kritisch und empfindlich) ein- und ausblenden
- Ansichten Overview, Runway (Auge auf der Pistenachse wie bei der RVR-Messung), Cockpit, Side (Entscheidungshöhe mit Sichtsegment; im Anflug folgt die Kamera dem Flugzeug), Plateau (Nebelmeer mit den Alpen in der Sonne)
- Nebel als Band mit Auslöschung nach Koschmieder (Boden bis Nebelobergrenze, beim gehobenen Nebel und Hochnebel Untergrenze bis Obergrenze, darunter Dunst); weiche Schicht als Nebelmeer von oben und als Wolkenunterseite, keine Kugeln. Pistenlichter verschwinden bei der RVR, RVR an drei Messstellen mit Schritten wie gemeldet
- 14 Lektionen in zwei Gruppen (Fog over the Swiss Plateau, Low visibility operations), je mit «Exam tip» und Frage; Beschriftung sparsam nach Vorschlag B

## Bauen

Die Quellen liegen in `nebel/src/`: `page.html`, `base.css` und `js/` (`05-nebel.js` Nebelmodell, RVR, Decke, METAR, LVP, Mindestwerte, Anflugverbot und Sichtsegment, auch mit `node` prüfbar; `10-basis.js` Pisten, Anflug, Zustand; `20-szene.js` Bild, Himmel, Gelände, Sichtmodell mit drei Schichten; `30-wolken.js` Schichten aus Scheiben; `35-flughafen.js` Lichter, Windsack, RVR-Messgeräte, A321neo, Höhenmassstab; `40-lage.js` Lage in die Szene, Anflugentscheid, Sichtsegment, ILS-Bereiche; `60-lektionen.js`; `70-start.js` Kameras, Anzeigen, Diagramme, Bedienung). Grundlage für Gelände, Pisten, Lichter und Anflug ist `metar/`.

```sh
node nebel/src/build.js
node nebel/src/pruefen.js
```

baut `nebel/index.html` und prüft das Nebelmodell (48 Prüfungen: Ablauf der Nacht, Wind, Himmel und Spread, Hochnebel, Advektion, RVR-Schritte, LVP, Anflugverbot mit MID und END, Sichtsegment, Profil). Mit `DEBUG=1` entsteht `debug.html` (`window.NEBEL`); diese Datei gehört nicht ins Repository. Gelände und Luftbild kommen zur Laufzeit aus `luftraum/`, der A321neo aus `a321neo/src/a321-auszug.js`.

## Hinweis

Lernmodell, nicht für die Flugvorbereitung. Der Nebel ist ein einfaches Lehrmodell mit typischen Werten, keine Vorhersage. Minima für Flugzeuge der Kategorie C nach EASA Air OPS als Lehrwerte: CAT I DA 200 ft/RVR 550 m, CAT II DH 100 ft/300 m, CAT IIIA DH unter 100 ft (hier 50 ft)/175 m (ältere Unterlagen und Fragenkataloge: 200 m), CAT IIIB DH unter 50 ft oder keine/75 m; MID 125 m, END 75 m ab CAT II. LVP ab RVR 550 m oder Decke 200 ft, LVTO unter 400 m. ILS-Schutzbereiche schematisch, keine Zürcher Verfahrensdaten. Gelände und Luftbild © swisstopo.
