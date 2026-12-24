# Low-G & Mast Bumping

`low-g/` (Seitentitel «Low-G & Mast Bumping», auf Englisch) zeigt an der R44, was nach einem Schubs nach vorne passiert: der Rotor trägt nicht mehr, der Helikopter rollt nach rechts, und der Griff nach links schlägt den Rotor an den Mast. Für das Fach 082 Principles of Flight Helicopter (Dejan, 24.12.2026). Reiter Lessons · Fly · Practice. Eine kurze Einführung steht auch in `rotorgrenzen/`, die Rotorköpfe selbst in `rotorkoepfe/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/low-g](https://djsunji.github.io/3dshizzl/low-g/)

- Wege in die Entlastung: Drücken aus dem Reiseflug, Hochziehen und Überdrücken, Turbulenz hinter einem Hügel; zum Vergleich der sanfte Sinkflug mit dem Blatthebel
- Warum es nach rechts rollt: Heckrotor über dem Schwerpunkt und das alte, einseitige Leitwerk. Altes und neues Leitwerk im Vergleich, Einfluss der Geschwindigkeit
- Ansicht «Rotor head»: die Kamera sitzt auf dem Kabinendach, ein Winkelmesser zeigt Gummianschlag (7,4°) und Metall am Mast (15,1°)
- Falsche Reaktionen: Cyclic nach links (Mastberührung, der Rotor trennt sich), ruckartig nach hinten (Blatt am Heckausleger)
- Richtige Reaktion: sanft nach hinten, bis der Rotor trägt, erst dann ausrollen. Was jede halbe Sekunde Verspätung kostet
- H145 mit gelenklosem Rotor: sie behält auch ohne Schub einen guten Teil der Steuerung
- Unfall der R66 VH-KFT bei Hawks Nest (2023)
- Selber reagieren mit Pfeiltasten oder rundem Feld auf dem Handy, in Zeitlupe oder schneller
- 25 Lektionen in fünf Gruppen; Übung «Decide», Regeln und Rechnen mit Zufallswerten

## Bauen

Die Quellen liegen in `low-g/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-heli.js` Helikopter, Leitwerke, freier Rotor; `42-zeichen.js` Winkel, Kräfte, Winkelmesser am Rotorkopf, Böenpfeile, Weg; `50-diagramme.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Bedienung, selber reagieren).

```sh
node low-g/src/build.js
node low-g/src/pruefen.js
```

`build.js` fügt alles zu `low-g/index.html` zusammen. `22-landschaft.js` macht aus dem Tal ein Seetal mit gezackten Bergen (Höhe, Bodenfarben, Wasser, Licht), `28-wirkung.js` enthält Lack, Rotorscheibe mit Schweif sowie Funken und Splitter beim Bruch. Bühne, Boden, Bäume und Wolken kommen aus `helikopter-leistung/src/js/` und `circling/src/js/`, das Gerüst der Diagramme aus `rotorgrenzen/src/js/`, Rahmen und Pilot (`glasmensch.js`) aus `gemeinsam/`, R44 und H145 schneidet `gemeinsam/heli-auszug.js` aus den Vollmodellen. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.LOWG`: `window.LOWG_STOP = true` vor dem Laden hält die Schleife an, `LOWG.advance(s)` und `LOWG.render(now, dt)` rechnen und zeichnen ein Bild.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. **Low-g nie im Flug üben.** Rumpf und Rotorebene werden gerechnet; das Rollen, der wirkungslose Knüppel und die Berührung am Mast folgen aus den Gleichungen.

**Quellen:** Robinson Safety Notices SN-11 und SN-32 (Juli 2025), FAA Helicopter Flying Handbook Kapitel 11, Messungen der University of Maryland am R66 (2018), ATSB AO-2023-051, NTSB SIR-96/03, TAIC Watchlist (2024).

**Lehrwerte** sind: Massen, Trägheiten, Hebelarme und Kräfte von Heckrotor und Leitwerk (so gewählt, dass das Rollen etwa so rasch wird wie in den Unfalldaten), Böen, der Pilot mit seiner Reaktion, damit auch alle angezeigten Zeiten und Winkel. Die zwei Anschlagwinkel sind am **R66** gemessen, für die R44 wurde kein veröffentlichter Wert gefunden. Der Weg des freien Rotors nach dem Bruch ist gezeichnet, nicht gerechnet. Im Fall Hawks Nest rollt das Modell weniger als die echte R66. Heckrotorschub und Abtrieb am Leitwerk sind grösser gezeichnet als der Schub des Hauptrotors.
