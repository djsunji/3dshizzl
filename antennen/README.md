# Antennen und Modulation (Antennas & Modulation)

`antennen/` (Seitentitel «Antennas & Modulation», auf Englisch) zeigt für das Fach 062, wie Funkwellen entstehen, wie Antennen sie in eine Richtung lenken und wie eine Welle Sprache trägt (Dejan, 22.12.2026). Wie sich die Wellen danach um die Erde ausbreiten, steht in `funk/`. Reiter Lessons · Wave · Antenna · Signal · Aircraft.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/antennen](https://djsunji.github.io/3dshizzl/antennen/)

- Reiter Wave: elektrisches und magnetisches Feld zwischen zwei Antennen im richtigen Massstab. Frequenz, Amplitude, Phase, senkrechte, waagrechte und zirkulare Polarisation, drehbare Empfangsantenne mit Zeiger
- Reiter Antenna: die Feldlinien eines Dipols lösen sich ab und wandern davon (gerechnet, nicht gemalt). Strom und Spannung auf dem Stab, falsche Länge, Viertelwelle über Metall, dazu Schleife mit Hilfsantenne, Yagi, Parabolspiegel, Flachantenne, Gruppenantenne mit schwenkbarem Strahl und Patch. Jede mit Wellenbild, Strahlungskörper und Polardiagramm
- Reiter Signal: Mikrofon, Oszillator und Modulator als Gestell mit den Wellen daneben, im Empfänger Antenne, Detektor und Filter. Träger, Morse mit BFO, AM mit Modulationsgrad, SSB, FM, Pulse, Phase. Davor steht das Spektrum mit dem 8.33-kHz-Kanal. «Listen» spielt, was im Kopfhörer ankommt
- Reiter Aircraft: Antennen des A321neo und der Cessna 172 zum Antippen, mit Strahlungskörper. Unter «Size» steht die Viertelwelle von 250 m bis 8 mm neben einem Menschen, einem A321neo oder einem Bleistift
- 28 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `antennen/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `28-felder.js` Feldlinien, Wellenfläche, Strahlungskörper; `30-welle.js`; `35-dipol.js`; `40-typen.js` Bauarten; `45-modulation.js`; `50-flugzeug.js` Antennen am Flugzeug und Grössenvergleich; `55-ton.js` Hörprobe; `60-lektionen.js`; `70-start.js` Kameras, Schilder, Grafiken, Bedienung).

```sh
node antennen/src/build.js
node antennen/src/pruefen.js
```

`build.js` fügt alles zu `antennen/index.html` zusammen. Es holt die Bühne aus `elektrik/`, die Person aus `unfall/`, den A321neo aus `a321neo/`, die Cessna 172 aus `instrumente/` und den Rahmen aus `gemeinsam/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.ANT3D`.

## Hinweis

Lernmodell, nicht für Betrieb oder Wartung. Gerechnet sind Wellenlängen, Feldlinien, Gewinn, Strahlbreite, Yagi-Ströme und Spektren. Lehrwerte sind die Anpassung bei falscher Länge, die Nebenkeulen des Parabolspiegels und die Strahlungskörper am Flugzeug, die ohne den Einfluss des Rumpfs gezeichnet sind. Die Plätze der Antennen am Flugzeug sind ungefähr. Die Trägerwelle ist im Verhältnis zur Sprache stark verlangsamt, sonst wäre sie nicht zu sehen.
