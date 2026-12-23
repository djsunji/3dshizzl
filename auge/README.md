# Auge, Nachtsehen und Suchtechnik (The Eye & Night Vision)

`auge/` (Seitentitel «The Eye & Night Vision», auf Englisch) zeigt, wie das Auge ein Bild macht, was es nachts noch meldet und wie man anderen Verkehr findet, für das Fach 040 Human Performance (040.02.02, Dejan, 23.12.2026). Das Modell vertieft, was `orientierung/` nur streift; Gleichgewicht und Täuschungen beim Anflug bleiben dort. Reiter Lessons · Eye · Night · Lookout · Tests.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/auge](https://djsunji.github.io/3dshizzl/auge/)

- Rechtes Auge im Schnitt mit gerechneten Lichtstrahlen: Hornhaut, Iris, Linse, Netzhaut mit Gelbem Fleck, Gefässen und Sehnerv. Pupille, Akkommodation und Alter regeln; kurzsichtig, weitsichtig, altersweitsichtig, Astigmatismus, grauer und grüner Star, dazu die passende Brille. Ein kleines Bild zeigt, was dieses Auge sieht
- 50 × 50 µm Netzhaut mit der echten Zahl Zapfen und Stäbchen an jeder Stelle, bei Tag, Dämmerung und Nacht
- Blick aus der Cessna 172 über die Orbe-Ebene, durch eine nachgerechnete Netzhaut: scharf nur im Blickpunkt, Zapfen und Stäbchen mit eigener Schwelle. Dunkelanpassung in 45 Sekunden, neben das Licht schauen, weisse und rote Lampe, ein Auge zu, Blitz und Laser, Höhe, Rauchen und Sauerstoff
- Ausguck: eine zweite Cessna 172 auf Kollisionskurs. Gleiten, Schritte von 10°, Starren oder selber suchen; Fensterpfosten mit linkem und rechtem Auge, leerer Himmel, Sonnenbrillen
- Vier Selbstversuche: Blinder Fleck, Lesen neben dem Blickpunkt, Autokinese, Nachbild
- 24 Lektionen in vier Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `auge/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `25-formen.js`; `30-auge.js` Auge; `35-netzhaut.js`; `40-welt.js` Gelände, Lichter und Verkehr in cd/m²; `50-blick.js` Cockpit und Bildfilter; `55-tests.js`; `60-lektionen.js`; `70-start.js` Kameras, Werte, Bedienung).

```sh
node auge/src/build.js
node auge/src/pruefen.js
```

`build.js` fügt alles zu `auge/index.html` zusammen. Die Cessna 172 kommt aus `instrumente/src/c172-auszug.js`, ihre Instrumente aus `notlandung/src/js/30-objekte.js`, Volumenwolken und Rahmen aus `gemeinsam/`. Gelände und Luftbild (swisstopo) lädt die Seite aus `notlandung/`.

## Quellen und Hinweis

FAA AC 90-48E (Schritte bis 10°, 1 s, 12,5 s), FAA AIM 8-1 und Airplane Flying Handbook Kap. 11 (Nachtsehen), FAA-Broschüre Sunglasses, Curcio u. a. 1990 (Zapfen und Stäbchen), McFarland und Halperin 1940 (Verlust mit der Höhe), UK CAA zu MED.B.070 (Anforderungen an das Sehen).

Lernmodell, kein Sehtest und nicht für den Flugbetrieb. Lehrwerte sind: Verlauf der Dichte zwischen den Stützpunkten, Schwellen und Zeiten der Dunkelanpassung, Rauchen wie rund 5000 ft mehr, Abklingen der Blendung, Zeitpunkt des Entdeckens. Unschärfe am Rand und Verlust durch Höhe und Rauchen sind im Bild verstärkt, das andere Flugzeug ist aus der Ferne bis 2,8-mal grösser gezeichnet; die Zahlen in der Karte sind die wahren. Die Abstände der Gegenstände vor dem Auge sind gekürzt. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
