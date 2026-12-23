# Load Sheet & Last-Minute Changes: vom Fluggast bis zur Trimmung (031)

Das Load Sheet eines Airbus A321neo als grosse Tafel über dem aufgeschnittenen Flugzeug: Jede Zeile lässt sich antippen und zeigt, wo sie im Flugzeug sitzt. Dazu der Ablauf am Gate, Änderungen nach dem Druck (LMC) und vier Flüge, deren Blatt nicht stimmte. Hebelarme, Hüllkurve, Index und Trimmung von Grund auf stehen in `beladung/`, Wägen und Standardmassen in `waegung/`, Fracht und Bodenlast in `fracht/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/loadsheet](https://djsunji.github.io/3dshizzl/loadsheet/)

- Reiter Sheet: das Blatt zum Antippen, vier Beladungen (normal, voll, zu weit vorn, zu weit hinten)
- Reiter Gate: 45 Minuten am Stand in anderthalb Minuten. Fracht, Koffer, Treibstoff und 164 Leute kommen einzeln an Bord, das Blatt füllt sich, zwei fehlen, ihre Koffer müssen raus, die Änderung wird eingetragen
- Reiter Changes: eigene Änderungen an Leuten, Koffern, Fracht und Treibstoff. Das Modell sagt, ob das als LMC geht, ein neues Blatt braucht oder gar nicht geht
- Reiter Cases: vier Fälle mit falschem Blatt, je «wie auf dem Blatt» und «wie es war», am Stand und als Startlauf
- Reiter Practice: zehn Arten von Aufgaben mit immer neuen Zahlen
- 26 Lektionen in vier Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `loadsheet/src/`: `page.html` und `js/` (`05-rechnen.js` Blatt, Änderungen, Boarding, Fälle, Startlauf und Aufgaben, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-flugzeug.js` Platzhalter für die übernommenen Teile; `35-innen.js` Fluggäste, Leuchtkörper, Schwerpunkte und Lage; `40-stand.js` Brücke, Bandlader, Leute; `45-tafel.js` Tafel und Hüllkurve; `50-ablauf.js` Ablauf und Licht; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Ansichten, Schilder, Bedienung).

```sh
node loadsheet/src/build.js
node loadsheet/src/pruefen.js
```

`build.js` fügt alles zu `loadsheet/index.html` zusammen. Rechenkern und Schnittmodell kommen aus `beladung/`, Bühne, Welt und Menschen aus `unfall/`, das Vorfeld aus `pushback/` und `geschaeftsmodelle/`, Schilder und Grundstil aus `lufttuechtigkeit/`, der Rahmen aus `gemeinsam/`, die Flugzeuge aus `a321neo/` und `dash8-400/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.SHEET`: `SHEET.frame(t)` zeichnet genau ein Bild und hält die Schleife an.

## Hinweis

Lernmodell, nicht zum Beladen oder Abfertigen eines Flugzeugs.

Aus Vorschriften und Berichten:

- Inhalt der Unterlagen, Annahme durch den Kommandanten, Angaben zu einem LMC und die Grenze aus dem Betriebshandbuch: Air OPS CAT.POL.MAB.105 mit AMC und GM (EASA)
- Falscher Sitzplan: AAIB-Bericht zum Airbus A321 G-WUKG, Luton, 16. Januar 2020
- Falsche Zonen: Airbus A320 EI-DTB, Mailand Malpensa, 17. August 2017 (Bericht der ANSV, nach FlightGlobal)
- «Miss» als Kind: AAIB-Bericht zur Boeing 737-800 G-TAWG, 21. Juli 2020

Lehrwerte sind: Flug, Kennzeichen, Betreiber und Zeiten, die LMC-Grenzen von 5 Fluggästen und 500 kg, die Nummern der Frachträume (1 vorn, 4 hinten), alle Hebelarme, Grenzen und die Trimmung (aus `beladung/`). Die Fälle bilden das Muster der Berichte mit unserem A321neo und eigenen Zahlen nach. Der Startlauf ist vereinfacht: Geschwindigkeiten und Zeitpunkte weichen von den echten Flügen ab, zum Beispiel berührt das Heck bei uns bei etwa 58 kt den Boden, in Mailand waren es 42 kt. «Cargo in the wrong hold» ist erfunden. Die Bewegung der Höhenflosse ist doppelt so gross gezeichnet.
