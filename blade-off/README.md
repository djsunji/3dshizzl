# Schaufelbruch und Containment (Fan Blade-Off & Containment)

`blade-off/` (Seitentitel «Fan Blade-Off & Containment», auf Englisch) zeigt, was geschieht, wenn eine Fanschaufel bricht, und warum das Gehäuse sie halten muss, für das Fach 021 Airframe & Systems (Dejan, 23.12.2026). Reiter Lessons · Blade · Case · Shake · Aircraft. Vogelschlag steht in `vogelschlag/`, Triebwerksstörungen und Wiederstart in `triebwerksstart/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/blade-off](https://djsunji.github.io/3dshizzl/blade-off/)

- Der Regler unten rechts im Bild ändert je nach Teil Zeit, Flüge oder Richtung; daneben Abspielen und Pause
- Reiter Blade: Fan der LEAP-1A, eine Schaufel löst sich in Zeitlupe (60 Millisekunden), berührt das Gehäuse, wird von der nächsten Schaufel getroffen und zerbricht; die Welle im Gehäuse in wahrer Grösse oder dreifach; Riss oder Sprengladung wie im Zulassungsversuch; mit und ohne Gondel
- Reiter Blade, «The crack before»: Schwalbenschwanz einer Titanschaufel, Riss über 33 000 Flüge, Kontrolle mit Auge, Farbe oder Ultraschall in drei Abständen
- Reiter Case: ein Stück Gehäuse aufgeschnitten, Metall, Aramid oder gewobenes Carbon; Drehzahl und Wandstärke wählbar, bis die Schaufel durchschlägt
- Reiter Shake: Unwucht mit und ohne Sicherung am vorderen Lager (Load Reduction Device), Öl und Rauch in der Zapfluft, Drehen im Fahrtwind, verwischte Anzeigen
- Reiter Aircraft: A321neo mit den Zonen von ±15, ±5 und ±3 Grad, Weg eines Scheibenstücks in jeder Richtung, drei Hydraulikleitungen nahe beisammen oder getrennt
- 25 Lektionen, je mit Watch, Try it, «Exam tip» und Frage; die letzten drei zu Southwest 1380, United 328, United 232 und Qantas 32

## Bauen

Die Quellen liegen in `blade-off/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Bruch, Welle im Gehäuse, Wand, Unwucht, Riss und Flugbahnen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js`, `25-formen.js`, `28-bauteile.js`, `29-optik.js`, `35-flammen.js` Licht, Formen und Dunst aus `turbinenschaufeln/`; `40-bruch.js` Triebwerk mit Bruch, Splittern, Lager und Sicherung; `45-wand.js` Wandstück; `48-riss.js` Schaufelfuss; `50-flugzeug.js` A321neo mit Zonen; `60-lektionen.js`; `70-start.js` Ansichten, Diagramme und Bedienung).

```sh
node blade-off/src/build.js
node blade-off/src/pruefen.js
```

`build.js` fügt alles zu `blade-off/index.html` zusammen, nimmt den Rahmen aus `gemeinsam/`, das Triebwerk aus `a321neo/leap1a-geo.js` und das Flugzeug aus `a321neo/src/a321-auszug.js`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.FBO3D`: `FBO3D.hold(true)` hält die Schleife an, `FBO3D.step(dt, n)` rechnet weiter, `FBO3D.act('ms:7.5')` drückt einen Knopf.

## Quellen

- EASA-Kennblatt E.110 (LEAP-1A): 100 % N1 = 3856 pro Minute, Grenze 3894
- CompositesWorld, «The leap into LEAP»: 18 Schaufeln aus gewobenem Carbon, zusammen 76 kg, Gehäuse aus Carbon rund 30 % leichter als aus Aluminium
- EASA CS-E 810 und 14 CFR 33.94: Versuch mit der höchsten erlaubten Drehzahl, Trümmer gehalten, kein Brand, Aufhängung hält, mindestens 15 Sekunden ohne Eingriff
- FAA AC 20-128A: ±3 Grad für ein Drittel der Scheibe, ±5 Grad für mittlere Stücke, ±15 Grad für Stücke der Fanschaufel, Ziel höchstens 1 zu 20
- FAA AC 25-24: Unwucht beim Drehen im Fahrtwind
- NTSB AAR-19/03 (Southwest 1380) und FAA-Anweisung von 2018: Riss im Schwalbenschwanz nach 32 636 Flügen, Welle im Gehäuse, Kontrolle mit Ultraschall alle 1600 Flüge
- NTSB DCA21FA085 (United 328), FAA Lessons Learned (United 232, Qantas 32), ATSB AO-2017-066 (A330)
- EASA SIB 2025-06: Sicherung am Lager der LEAP-1B und einiger LEAP-1A, Öl und Rauch in der Zapfluft

## Hinweis

Lernmodell, nicht für Flugbetrieb oder Unterhalt. Lehrwerte sind: Verteilung der Masse in der Schaufel, Grösse der Welle, Festigkeit, Weg und Masse der drei Wände, Vibration, Drehzahl im Fahrtwind, Wachstum des Risses und die Wege der Stücke. CFM veröffentlicht den Aufbau der Sicherung nicht, sie ist vereinfacht gezeichnet, ebenso die Hydraulikleitungen. Die Bewegung der Welle ist fünffach, die Wandstärke doppelt gezeichnet. Der Riss zeigt eine Titanschaufel, wie sie bei Southwest 1380 brach, nicht die Carbonschaufel der LEAP.
