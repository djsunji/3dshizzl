# Hubschrauber auf dem Wasser (Helicopter Ditching & Floats)

`helicopter-ditching/` (Seitentitel «Helicopter Ditching & Floats», auf Englisch) zeigt, wie eine H145 auf dem Meer notwassert, warum sie auf ihren Notschwimmern aufrecht bleibt oder kentert und wie acht Menschen unter Wasser aus der Kabine kommen, für die Fächer 070 Operational Procedures und 082 Principles of Flight (Helicopters) (Dejan, 23.12.2026). Reiter Lessons · Try · Practice. Bohrinsel, Schiff und Winde stehen in `offshore-hoist/`, die Notwasserung eines Flugzeugs in `notfall/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/helicopter-ditching](https://djsunji.github.io/3dshizzl/helicopter-ditching/)

- Notwasserung mit Triebwerken oder aus der Autorotation, entlang der Dünung oder gegen sie, Schwimmer in der Luft, zu spät oder gar nicht
- Schnittbild durch Meer und Hubschrauber mit Gewicht, Auftrieb und Hebelarm, dazu die Kurve des Hebelarms über den Rollwinkel
- Brechende Welle von der Seite und von vorn, Treibanker, eine geplatzte Kammer, zusätzliche Schwimmer oben am Rumpf (Seitenlage mit Luftblase)
- Kenterwahrscheinlichkeit in 5 Minuten nach Wellenhöhe mit den Grenzen aus CS-29 (3 % und 30 %)
- Ausstieg unter Wasser: Fenster, Gurt, hinaus; dazu die Fehler «Gurt zuerst» und «Weste in der Kabine», Luft anhalten nach Wassertemperatur, Atemgerät (EBS), mittlerer Sitz
- «Escape yourself»: selbst aussteigen mit sechs Tasten, vom eigenen Sitz aus gesehen, mit Luftanzeige
- Trocken in die Rettungsinseln, Leinen kappen, Treibanker, Notsender
- Menschen als durchsichtige Hüllen (`gemeinsam/glasmensch.js`)
- 27 Lektionen in fünf Gruppen; Übung «Decide» (der Ablauf hält im entscheidenden Augenblick an), Regeln und Rechnen mit Zufallswerten

## Bauen

Die Quellen liegen in `helicopter-ditching/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `06-tafel.js` Kenterwahrscheinlichkeit, geschrieben von `tafel.js`; `10-basis.js` Zustand; `22-meer.js` See, Brecher, Schnitt und Bild unter Wasser; `28-ausruestung.js` Schwimmer, Inseln, Westen, Atemgerät; `30-heli.js` H145 mit durchsichtiger Zelle und Notausstiegen; `32-leute.js`; `40-zeichen.js` Kräfte und Schilder; `50-diagramme.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Bedienung, selbst aussteigen).

```sh
node helicopter-ditching/src/build.js
node helicopter-ditching/src/pruefen.js
node helicopter-ditching/src/tafel.js     # nur nach Änderungen an Wellen oder Schwimmlage, etwa 45 s
```

`build.js` fügt alles zu `helicopter-ditching/index.html` zusammen. Szene und Wolken kommen aus `helikopter-leistung/src/js/`, der Baukasten aus `offshore-hoist/src/js/24-bau.js`, Rahmen, Menschen und Volumenwolken aus `gemeinsam/`, die H145 schneidet `gemeinsam/heli-auszug.js` aus den Quellen von `h145/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.DITCH`: `window.DITCH_STOP = true` vor dem Laden hält die Schleife an, `DITCH.advance(s)` und `DITCH.render(now, dt)` rechnen und zeichnen ein Bild.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Regeln nach CS-29 (29.801, 29.802, 29.803, 29.807, 29.809 mit AMC) und EASA Air Operations SPA.HOFO; Schwimmersatz der H145 (Seegang 6, 80 KIAS, zwei Rettungsinseln) nach DART Aerospace; Unfälle nach den Berichten der britischen AAIB (EC225 im Mai und Oktober 2012, AS332 L2 bei Sumburgh 2013); Luft anhalten und Ausstiegszeiten nach SKYbrary und den dort genannten Studien.

Lehrwerte aus der eigenen Rechnung sind: Grösse und Lage der Schwimmer, Höhe des Schwerpunkts, Trägheit, Kraft der Brecher, Hebelarme, der Kipppunkt bei 45°, die Kenterwahrscheinlichkeiten, die Zeiten jedes Handgriffs, die Formel für das Luftanhalten (10 s plus 1 s je °C) und die Minute Luft im Atemgerät. Sie sind keine Angaben von Airbus Helicopters oder DART. Zusätzliche Schwimmer oben am Rumpf gibt es bei der H145 nicht, sie zeigen einen Vorschlag aus Studien für EASA und CAA. Unter Wasser ist es in Wirklichkeit viel dunkler und trüber als im Bild. Massgebend sind Flughandbuch, Betriebshandbuch und das Training im Becken (HUET). Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
