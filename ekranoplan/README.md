# Ekranoplan (Flying in Ground Effect Only)

`ekranoplan/` (auf Englisch) zeigt die sowjetische Lun, ein Schiff, das knapp über dem Wasser fliegt, für das Fach 081 Principles of Flight. Der Bodeneffekt bei gewöhnlichen Flugzeugen steht in `ground-effect/`, hier trägt er das Fahrzeug die ganze Zeit. Reiter Lessons · Explore · Fly · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/ekranoplan](https://djsunji.github.io/3dshizzl/ekranoplan/)

- Lun aus der Nähe: Bootsrumpf mit Stufe, acht Triebwerke vorn, Endplatten, hohes Leitwerk, Wasserski
- Warum es Widerstand spart: weniger Abwind, Luftkissen, Endplatten, Gleitzahl und Auftrieb nach Höhe
- Höhenstabilität: eine Böe mit und ohne Leitwerk, die zwei Druckpunkte (Höhe und Anstellwinkel), Hochziehen aus dem Bodeneffekt
- Start und Landung: Widerstandsberg im Wasser, Anblasen unter dem Flügel, Abheben, Landung auf dem Ski
- Alltag in drei Metern Höhe: Wellen, Kurven ohne nasse Flügelspitze, Sprung über ein Schiff, Druck- und Radiohöhenmesser
- Regeln: Typen A, B und C der IMO, Ausweichpflicht und Lichter nach den Kollisionsverhütungsregeln
- Selber fliegen: mit Tasten oder auf dem Handy mit Knüppel und Schubhebel, mit oder ohne automatische Höhenregelung, alle 4,2 km kreuzt ein Schiff
- 24 Lektionen in sechs Gruppen; Übung «Predict» (die Fahrt hält im entscheidenden Augenblick an), Regeln und Rechnen mit Zufallswerten

## Bauen

Die Quellen liegen in `ekranoplan/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `22-meer.js` See mit Kielwasser; `30-lun.js` die Lun; `32-umgebung.js` Frachtschiff, Bojen, Gischt; `36-stroemung.js` Stromlinien und Last auf dem Flügel; `40-zeichen.js` Kräfte, Masse, Schilder; `50-diagramme.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Bedienung, Selberfliegen).

```sh
node ekranoplan/src/build.js
node ekranoplan/src/pruefen.js
```

`build.js` fügt alles zu `ekranoplan/index.html` zusammen und rechnet dabei die Tabelle der Beiwerte. Bühne und Wolken kommen aus `helikopter-leistung/src/js/`, Baukasten und Achsen der Diagramme aus `offshore-hoist/src/js/`, der Rahmen und die Volumenwolken aus `gemeinsam/`. Nach Änderungen dort neu bauen. `pruefen.js` macht 2.623 Prüfungen in etwa einer Sekunde. Für automatische Prüfungen gibt es `window.EKR`: `window.EKR_STOP = true` vor dem Laden hält die Schleife an, `EKR.advance(s)` und `EKR.render(now, dt)` rechnen und zeichnen ein Bild.

## Hinweis

- **Gerechnet:** Ein Wirbelgitter für Flügel, Endplatten und Leitwerk mit gespiegelten Wirbeln unter dem Wasser liefert Auftrieb, induzierten Widerstand, Druckpunkte und Stromlinien. Damit fliegt die Lun in der Längsbewegung; stabil in der Höhe ist sie, wenn der Druckpunkt der Höhe vor dem des Anstellwinkels liegt (Kriterium von Irodow).
- **Lehrwerte:** Spannweite des Leitwerks, Winkel der Klappen, Einzelheiten des Rumpfs, Reibungs- und Wasserwiderstand, Druck des Luftkissens beim Anblasen, Abreisswinkel, Zeiten und Strecken sind gerundet und geschätzt, keine Herstellerdaten. Schub und Widerstand sind fünfmal länger gezeichnet und in der Länge begrenzt.
- **Bild:** Blechfugen, Rostläufer und Russ sind im Schattierer gezeichnet und frei gewählt. Schatten und Spiegelbild der Lun rechnet das Meer aus vereinfachten Umrissen. Die Küste am Horizont ist erfunden, kein echtes Gelände.
- **Sprung über das Schiff:** ein Beispiel für ein Fahrzeug vom Typ B. Die Lun flog nach den Quellen in 1 bis 5 m Höhe.
- **Quellen:** [Old Machine Press, Lun und Spasatel](https://oldmachinepress.com/2019/12/05/lun-class-spasatel-ekranoplans), [Wikipedia, Lun-class ekranoplan](https://en.wikipedia.org/wiki/Lun-class_ekranoplan) (Masse, Triebwerke, Geschwindigkeit, Höhe, Wellen; bei der Leermasse nennen beide verschiedene Werte), [IMO MSC.1/Circ.1592](https://wwwcdn.imo.org/localresources/en/OurWork/Safety/Documents/MSC.1-CIRC.1592.pdf) (Typen A, B, C und 150 m), Kollisionsverhütungsregeln 18 f und 23 c, DTIC ADA002918 (Stabilität von Bodeneffektfahrzeugen).
- **Prüfungsstoff:** Bodeneffekt, induzierter Widerstand, Stabilität und Höhenmesser gehören zum ATPL-Stoff. Ekranoplane selbst und die Regeln für sie sind kein eigenes Lernziel.
