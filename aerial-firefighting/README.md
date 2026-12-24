# Löschen aus der Luft (Aerial Firefighting)

`aerial-firefighting/` (Seitentitel «Aerial Firefighting», auf Englisch) zeigt, wie ein Airbus H125 mit einem Löschkübel von 1000 L einen Waldbrand über einem Bergsee bekämpft: Wasser aufnehmen, am Rauch vorbeifliegen, abwerfen, zurück. Fach 070 Operational Procedures (Dejan, 23.12.2026). Reiter Lessons · Fly · Attack · Practice. Lasten am Haken und ihr Pendeln stehen in `external-loads/`, der Wirbelring in `rotorgrenzen/`, die Flughafenfeuerwehr in `feuerwehr/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/aerial-firefighting](https://djsunji.github.io/3dshizzl/aerial-firefighting/)

- Ein ganzer Umlauf vom See zum Feuer und zurück, mit Weg im Gelände
- Kübel mit Haken, langer Leine, Steuerkopf und Ventil; er kippt, sinkt und füllt sich im See
- Schwebeleistung nach Höhe und Temperatur: wie viel Wasser geht noch?
- Festgehakter Kübel, zu schwerer Kübel, steiler Anflug mit Rückenwind und Wirbelring
- Leerer, zusammengefallener Kübel an zu kurzer Leine und der Heckrotor
- Teile des Feuers (Kopf, Flanken, Heck, Ankerpunkt), Flammenhöhe, direkter und indirekter Angriff
- Rauch als echte Volumenwolke mit schlechter Sicht, warmer und unruhiger Luft
- Abwurf: Höhe, Fahrt und Wind; das Wasser fällt in einzelnen Paketen, und die nasse Fläche am Boden wird berechnet
- Leute unter dem Abwurf, Flug hangabwärts, der plötzlich leichte Hubschrauber
- Verkehr am Feuer, Liter je Stunde, Wasser, Schaum und Retardant, Tanks und Löschflugzeuge, welche Regeln gelten
- «Fly»: den Abwurf selbst fliegen, mit Tasten oder auf dem Handy mit Knüppel und drei Tasten
- «Attack»: im Zeitraffer bestimmen, wohin der nächste Kübel fällt. Das Feuer läuft weiter, die Bodenmannschaft folgt; gewonnen ist, wenn der ganze Rand gehalten ist
- 23 Lektionen in fünf Gruppen; Übung «Decide» (der Flug hält im entscheidenden Augenblick an), Regeln und Rechnen mit Zufallswerten

## Bauen

Die Quellen liegen in `aerial-firefighting/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern mit Hubschrauber, Kübel, fallendem Wasser, Feuer und Löschaktion, auch mit `node` prüfbar; `10-basis.js` Zustand; `25-gelaende.js` Tal mit See und Brandkarte im Bodenshader; `27-natur.js` Wald, Haus, Strasse, Bodenmannschaft, Löschkübel; `28-feuer.js` Flammen, Rauch und Dampf als Volumen, Seeoberfläche, fallendes Wasser; `30-heli.js` H125, Leine, Pilot und Bildschirme; `40-zeichen.js` Feuerrand, Reihenfolge, Flugweg, Schilder; `50-diagramme.js`; `60-lektionen.js`; `65-uebung.js`; `66-einsatz.js` Löschaktion; `70-start.js` Kameras, Bedienung, Fliegen von Hand).

```sh
node aerial-firefighting/src/build.js
node aerial-firefighting/src/pruefen.js
```

`build.js` fügt alles zu `aerial-firefighting/index.html` zusammen. Szene und Wolken kommen aus `helikopter-leistung/src/js/`, der Baukasten aus `offshore-hoist/src/js/24-bau.js`, der Rahmen, die Volumenwolken und der gläserne Mensch aus `gemeinsam/`, die H125 schneidet `gemeinsam/heli-auszug.js` aus den Quellen von `h125/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.FIRE`: `window.FIRE_STOP = true` hält die Schleife an, `FIRE.advance(s)` und `FIRE.render(now, dt)` rechnen und zeichnen ein Bild.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Leine ab 15 m und höchstens 80 kt mit Kübel nach den Airbus Safety Information Notices 3349-S-25 und 3170-S-00; Kübel und Bedienung nach dem Handbuch von SEI Industries; Wassermenge am Boden (coverage level) und Versuchsabwürfe nach dem Leitfaden des US Forest Service; Flammenhöhen, Verhalten unter dem Abwurf und die Ringe von 12, 7 und 5 NM nach den Unterlagen der NWCG (USA); Unfälle nach TAIC AO-2019-001, ATSB AO-2019-008 und TSB A09P0249; Geltungsbereich nach der Verordnung (EU) 2018/1139, Artikel 2(3)(a).

Löschen aus der Luft ist kein eigenes Lernziel der ATPL-Prüfung. Das Modell wendet Wissen aus 070 (Aussenlasten, Wirbelring, Turbulenz, Luftraum) auf eine wirkliche Arbeit an, und Lektion 23 sagt das auch.

Lehrwerte aus der eigenen Rechnung sind: Leermasse, Schwebeleistung, Luftwiderstand des Kübels, Streuung und Verluste des Wassers, Ausbreitung des Feuers, nötige Wassermenge (1,6 L/m²), Umlaufzeiten und das Tempo der Bodenmannschaft. In «Attack» läuft die Zeit schneller, und der Hubschrauber ist doppelt so gross gezeichnet. See, Wald und Haus sind erfunden. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
