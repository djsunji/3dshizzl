# Aussenlasten am Hubschrauber (Helicopter External Loads)

`external-loads/` (Seitentitel «Helicopter External Loads», auf Englisch) zeigt, wie ein Airbus H125 Lasten am langen Seil zu einer Berghütte fliegt, wie die Last pendelt und wie man sie beruhigt, für das Fach 070 Operational Procedures (Dejan, 23.12.2026). Reiter Lessons · Fly · Practice. Die drei Haken des Chinook stehen in `ch-47/`, die Rettungswinde und die Führungsleine in `offshore-hoist/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/external-loads](https://djsunji.github.io/3dshizzl/external-loads/)

- Ein ganzer Flug: Last einhängen, Seil straffen, abheben, zur Hütte fliegen, absetzen, ausklinken
- Haken, Seil, unterer Haken, Gehänge; Hakengrenze, Höchstmasse und Schwebeleistung nach Höhe und Temperatur
- Vier Lasten: Betonkübel, Holzbündel, leerer Container, Dachplatten; Seil von 10 bis 40 m
- Pendel: Schwingungsdauer nach Seillänge, schräges Anheben, hartes und sanftes Bremsen, hinterherjagen oder der Last folgen, Kreispendel
- Fahrt: die Last hängt zurück; über ihrer kritischen Fahrt schaukelt sie sich selbst auf
- Kurve mit Lastvielfachem, vertikales Schwingen und fester Griff am Hebel
- Leeres Seil ohne Ballast und Heckrotor
- Statische Entladung, Rotorabwind am Boden, Gefahrenbereich, festgehakte Last, Triebwerksausfall mit und ohne Abwurf
- Sicht des Piloten nach vorn und senkrecht nach unten, Sicht der Bodenmannschaft; der Pilot ist gläsern
- Selbst fliegen: die pendelnde Last beruhigen oder auf das Ziel setzen, mit Tasten oder auf dem Handy mit Knüppel und zwei Tasten, mit demselben Rechenkern
- 25 Lektionen in sieben Gruppen; Übung «Decide» (der Flug hält im entscheidenden Augenblick an), Regeln und Rechnen mit Zufallswerten

## Bauen

Die Quellen liegen in `external-loads/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern mit Hubschrauber, Seil und Last, auch mit `node` prüfbar; `10-basis.js` Zustand; `25-gelaende.js` Tal und Berge mit Waldkarte, Fels, Schnee, Bach und feinem Relief im Shader; `27-natur.js` Wald, Gras, Steine, Lasten, Lagerplatz, Hütte, Dorf mit Kirche, Bodenmannschaft; `30-heli.js` H125, Seil, Haken, Pilot und Bildschirme; `40-zeichen.js` Lot, Kräfte, Abwind, Gefahrenbereich, Schilder; `50-diagramme.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Bedienung, Fliegen von Hand).

```sh
node external-loads/src/build.js
node external-loads/src/pruefen.js
```

`build.js` fügt alles zu `external-loads/index.html` zusammen. Szene und Wolken kommen aus `helikopter-leistung/src/js/`, der Baukasten aus `offshore-hoist/src/js/24-bau.js`, der Rahmen, die Volumenwolken und der gläserne Mensch aus `gemeinsam/`, die H125 schneidet `gemeinsam/heli-auszug.js` aus den Quellen von `h125/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.LOADSIM`: `window.LOADSIM_STOP = true` vor dem Laden hält die Schleife an, `LOADSIM.advance(s)` und `LOADSIM.render(now, dt)` rechnen und zeichnen ein Bild.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. HESLO- und HEC-Stufen nach EASA AMC1 SPO.SPEC.HESLO.100 und dem Schulungsblatt des BAZL; Auslösung und Lastvielfache nach CS 27.865; Hakenlast 1400 kg, Höchstmasse 2800 kg mit Aussenlast und VNE 80 kt mit Last nach dem Musterzulassungs-Datenblatt und den Unterlagen der AS350 B3/H125; leeres Seil und vertikales Schwingen nach den Airbus Safety Information Notices 3170-S-00 und 3890-S-00 und dem Bericht des JTSB zum Unfall einer AS350 B3 am 3.10.2011; Pendel und Verhalten des Piloten nach Transport Canada TP 4818; leerer Container im Flug nach NASA (Dokument 19980218900).

Lehrwerte aus der eigenen Rechnung sind: Leermasse 1350 kg mit Pilot, Schwebeleistung, Luftwiderstand und kritische Fahrt der Lasten, Verhalten des Piloten, Abnahme des Rotorabwinds, Zeiten und Höhen. Sie sind keine Angaben aus dem Flughandbuch der H125; massgebend sind Flughandbuch und Betriebshandbuch. Tal, Hütte und Lasten sind erfunden. Abwind, Kräfte und Lot sind sichtbar gemacht, in Wirklichkeit sieht man sie nicht. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
