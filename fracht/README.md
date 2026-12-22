# Cargo Loading & Floor Limits: Fracht, Bodenbelastung und Verzurren (031)

Wie Fracht in den vorderen Frachtraum einer Boeing 777-9 kommt, was der Boden trägt und wie viele Gurte eine Kiste hält. Schwerpunkt und Trimmung stehen in `beladung/`, gefährliche Güter in `gefahrgut/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/fracht](https://djsunji.github.io/3dshizzl/fracht/)

- Reiter ULDs: loses Gepäck, LD3, LD6, PAG und PMC auf dem Vorfeld, gefüllt mit Blumen, Paketen, Früchten oder Maschinenteilen. Man sieht, ob zuerst das Volumen oder die Masse voll ist
- Reiter Hold: aufgeschnittener Frachtraum mit Rollen und Sperren. Hubwagen und Tor beladen ihn Reihe für Reihe, Säulen unter dem Rumpf zeigen die Streckenlast. Eigene Ladung zusammenstellen, und ein Startlauf mit offener Sperre, bei dem drei Reihen nach hinten rollen
- Reiter Floor: Kiste auf einem Stück Frachtraumboden mit Bodenlast und Streckenlast, drehen und Bohlen längs oder quer unterlegen
- Reiter Straps: Kiste mit Gurten, Winkel und Zahl einstellen, Versuch nach vorn, hinten, seitlich und oben. Reichen die Gurte nicht, reissen sie
- Reiter Practice: zehn Arten von Prüfungsrechnungen mit immer neuen Zahlen
- 22 Lektionen in vier Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `fracht/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Ladeeinheiten, Bodenlast, Frachtraum, Gurte und Aufgaben, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-flugzeug.js` 777-9 mit Schnitt; `35-ladung.js` Container und Paletten; `40-frachtraum.js`; `45-boden.js`; `50-ablauf.js` Leute und Licht; `60-lektionen.js`; `70-start.js` Ansichten, Schilder, Bedienung).

```sh
node fracht/src/build.js
node fracht/src/pruefen.js
```

`build.js` fügt alles zu `fracht/index.html` zusammen und nimmt den Rahmen und den Flugzeug-Auszug aus `gemeinsam/`, die Boeing 777-9 aus `b777-9/`, Licht, Vorfeld und Leute aus `unfall/` und Bauteile vom Vorfeld aus `geschaeftsmodelle/`. Für automatische Prüfungen gibt es `window.CARGO`: `CARGO.frame(t)` zeichnet genau ein Bild und hält die Schleife an.

## Hinweis

Lernmodell, nicht für Flugbetrieb. Nach Boeing: Masse und Türen der Container und Paletten LD3, LD6 und PAG, 26 LD3 und das Tor von 2,69 × 1,70 m im vorderen Frachtraum der 777-9. 9 g nach vorn nach CS 25.561, Bagram 2013 nach NTSB und FAA. Lehrwerte sind: Streckenlast 2100 kg/m, Grenze des Frachtraums 40 820 kg, 1,5 g und 3 g für den unteren Frachtraum, Dichten der Güter, Gewicht der Bohlen und die Bewegung nach dem Reissen. Die Bodenlast von 732 kg/m² (68 kg/ft²) ist ein üblicher Wert, nicht der einer bestimmten Maschine.
