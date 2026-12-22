# Winddreieck und Koppelnavigation (Wind Triangle & Dead Reckoning)

`winddreieck/` (Seitentitel «Wind Triangle & Dead Reckoning», auf Englisch) zeigt das Winddreieck für das Fach 061 General Navigation (Dejan, 15.12.2026). Eine Cessna 172 fliegt auf 3'500 ft mit 110 kt TAS von Brunnau nach Seedorf, 60 NM auf Kurs 060 rechtweisend, im Seitenwind. Reiter Lessons · Fly · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/winddreieck](https://djsunji.github.io/3dshizzl/winddreieck/)

- Winddreieck als drei Pfeile im Bild: HDG/TAS (blau, eine Spitze), W/V (orange, drei Spitzen), TR/GS (grün, zwei Spitzen), wahlweise je 6 Minuten am Flugzeug oder seit dem letzten Fix (wächst mit der Zeit)
- Schönwetter-Cumulus auf 5'500 ft als Volumenwolken (`gemeinsam/volumenwolken.js`, fünf Formen, Bäusche nur als Ersatz ohne WebGL2), die mit dem Wind ziehen, mit Schatten am Boden; Dreieck zart gefüllt, Pfeile mit hellem Rand, Schatten der C172
- Luftmasse als Gitter, das mit dem Wind zieht, Luftposition als blasse Kopie der C172, Windfahnen, Spur am Boden, Strecke mit Marken alle 10 NM und Fächerlinien (5° und 10°)
- Koppelort (DR) mit dem vorhergesagten Wind gegen den wirklichen Standort; 1-in-60: Anhalten bei 10, 20 oder 30 NM, Ablage, Kursfehler und Schliesswinkel im Bild, dann «TE + CA» nach Seedorf oder «2 × TE» zurück auf die Linie
- CRP-5 (Windseite, Methode «wind down») als Zeichnung im Bild: Steuerkurs und GS finden in fünf Schritten, Wind finden in vier Schritten; Ring und Schieber bewegen sich
- Reiter Fly: Steuerkurs halten oder Luvwinkel fliegen, gewünschter Kurs, TAS, wirklicher und vorhergesagter Wind, Dreieck, Fix, CRP-5-Schritte, Zeitraffer ×10 bis ×60
- Reiter Practice: Steuerkurs und GS, Abtrift, Gegen- und Seitenwind auf der Piste, Uhrregel, 1-in-60, Wind finden, GS und ETA; Dreieck und Werte erst nach der Antwort. Punkte bleiben im Browser
- 14 Lektionen in vier Gruppen (The wind triangle, Quick mental methods, Dead reckoning and 1-in-60, CRP-5 and directions), je mit «Exam tip» und Frage; Beschriftung sparsam nach Vorschlag B
- Ansichten Overview, Behind the C172, Map und From the side; Pfeiltasten drehen das Flugzeug, Leertaste hält an

## Bauen

Die Quellen liegen in `winddreieck/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Winddreieck vorwärts und rückwärts, Anteile, Uhrregel, Wind finden, 1-in-60, Strecke, Flugschritt und Übungsfragen, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` aus `funknavigation/`; `25-gelaende.js` Landschaft und Flugplätze; `30-objekte.js` C172, Dreieck, Luftmasse, Windfahnen, 1-in-60, Fix und DR; `35-wolken.js` Volumen-Cumulus und Schatten; `40-crp.js` CRP-5; `60-lektionen.js`; `65-uebung.js`; `70-start.js`). Die Cessna 172 kommt aus `cessna-172/src/js` über `instrumente/src/c172-auszug.js`.

```sh
node winddreieck/src/build.js
node winddreieck/src/pruefen.js
```

baut `winddreieck/index.html` und prüft den Rechenkern (Dreieck hin und zurück, Anteile, Uhrregel, Wind finden, 1-in-60, Kurs halten mit richtigem und falschem Wind, 840 Übungsfragen). Im Browser steht `window.WIND` für Tests bereit.

## Hinweis

Lernmodell, nicht für die Navigation. Brunnau, Seedorf und die Landschaft sind erfunden. Alle Richtungen rechtweisend, Missweisung 2° Ost (nur für den missweisenden Steuerkurs). Der Wind ist überall und in jeder Höhe gleich. Abstände und Höhen im echten Massstab, das Flugzeug stark vergrössert, die Zeit läuft schneller (×30). Inhalt nach den EASA-Lernzielen 061 (Winddreieck, Koppelnavigation, 1-in-60, Navigationsrechner). Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
