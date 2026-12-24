# Ground Resonance

`ground-resonance/` (Seitentitel «Ground Resonance», auf Englisch) zeigt, wie sich ein Hubschrauber am Boden in Sekunden selbst zerstört, für das Fach 082 Principles of Flight Helicopter (Dejan, 23.12.2026). Reiter Lessons · Try · Practice. Die Rotorköpfe selbst stehen in `rotorkoepfe/`, das Überrollen am Boden in `slope-rollover/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/ground-resonance](https://djsunji.github.io/3dshizzl/ground-resonance/)

- Schweizer 300C, UH-60L, H125 und R44 setzen auf: mit guten Dämpfern klingt das Schaukeln ab, mit schlechten wächst es bis zum Bruch
- Ansicht, die mit dem Rotor mitdreht: die Blätter stehen fast still, man sieht die Abstände von 120° oder 90° auseinanderlaufen
- Schwerpunkt des Rotors mit seiner Spur, rüttelnde Kraft an der Nabe, Last auf jedem Bein
- Warum es eine Resonanz ist: Eigenfrequenz des Rumpfs auf dem Fahrwerk, langsame Kreisbewegung des Rotorschwerpunkts, Diagramme zum Antippen
- Dämpfer an den Blättern und am Fahrwerk: Karte, welche Kombination hält; ein einzelner kranker Blattdämpfer; Kontrolle vor dem Flug
- Auslöser: hartes Aufsetzen auf einer Ecke, Hochlaufen des Rotors. Warum die R44 nicht betroffen ist und die H125 trotz Gummi-Lagern schon
- Rettung: bei normaler Drehzahl abheben, bei tiefer Drehzahl abstellen; was es schlimmer macht; vier echte Fälle
- «React yourself»: zufälliger Fall, abheben, abstellen oder nichts tun, der Knopf wirkt genau in diesem Augenblick
- 26 Lektionen in sechs Gruppen; Übung «Decide», Regeln und Rechnen mit Zufallswerten

## Bauen

Die Quellen liegen in `ground-resonance/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `31-heli.js` Hubschrauber stellen, federndes Fahrwerk, Bruch, Pilot; `42-zeichen.js` Winkel, Schwerpunkt, Pfeile, Schilder; `50-diagramme.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Bedienung, selbst reagieren).

```sh
node ground-resonance/src/build.js
node ground-resonance/src/pruefen.js
```

`build.js` fügt alles zu `ground-resonance/index.html` zusammen. Bühne, Flugplatz, Bäume und Wolken kommen aus `helikopter-leistung/src/js/` und `circling/src/js/`, die Hubschrauber mit beweglichen Rotorköpfen aus `rotorkoepfe/`, das Gerüst der Diagramme aus `rotorgrenzen/src/js/`, der Rahmen und der durchsichtige Pilot (`glasmensch.js`) aus `gemeinsam/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.GRES`: `window.GRES_STOP = true` vor dem Laden hält die Schleife an, `GRES.advance(s)` und `GRES.render(now, dt)` rechnen und zeichnen ein Bild.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Gerechnet werden der Rumpf als starrer Körper auf Federn und Dämpfern, die abheben können, und jedes Blatt an seinem Schwenkgelenk mit Dämpfer; beide wirken nur über die Kräfte an der Nabe aufeinander. Die Theorie dazu steht bei [Coleman und Feingold, NACA Report 1351](https://ntrs.nasa.gov/citations/19930092339). Voraussetzungen, Auslöser und Reaktion (abheben bei normaler Drehzahl, sonst Gas zu und Blatthebel nach unten) folgen dem [FAA Helicopter Flying Handbook, Kapitel 11](https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/helicopter_flying_handbook/hfh_ch11.pdf).

Die Fälle stammen aus den Berichten der NTSB zu [Denver 2012](https://data.ntsb.gov/carol-repgen/api/Aviation/ReportMain/GenerateNewestReport/83876/pdf), [Burbank 2004](https://data.ntsb.gov/carol-repgen/api/Aviation/ReportMain/GenerateNewestReport/60211/pdf) und [Lake Charles 2010](https://data.ntsb.gov/carol-repgen/api/Aviation/ReportMain/GenerateNewestReport/76459/pdf) und der AAIB zu [Liverpool 2010](https://assets.publishing.service.gov.uk/media/5422f94040f0b613420006a7/Schweizer_269C-1__G-CEAW_03-11.pdf).

Masse, Drehzahlen und Formen kommen aus den Vollmodellen. Lehrwerte sind: Federn, Dämpfer und ihre Grenzen, die meisten Trägheiten, die Schwelle zum Bruch und damit alle Zeiten und Prozente. Der Bruch selbst ist nach Unfallberichten nachgestellt, nicht gerechnet. Das schnelle Schaukeln beträgt nur wenige Grad und wird am Boden 2,5-fach vergrössert gezeichnet (steht im Bild), der Abstand des Rotorschwerpunkts zehnfach; Zahlen und Diagramme zeigen die echten Werte.
