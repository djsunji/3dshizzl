# Upset Recovery: Nase hoch, Nase tief und Strömungsabriss (Nose High, Nose Low & Stall)

`upset-recovery/` (Seitentitel «Upset Recovery: Nose High, Nose Low & Stall», auf Englisch) zeigt für 081 Principles of Flight und 070 Operational Procedures, wie man eine A321neo aus extremen Fluglagen abfängt (Dejan, 22.12.2026). Reiter Lessons · Fly · Compare · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/upset-recovery](https://djsunji.github.io/3dshizzl/upset-recovery/)

- Zehn Ausgangslagen: Nase 40° hoch, Nase hoch mit falsch getrimmter Flosse, Spiralsturz, fast auf dem Rücken, Nase tief und überzogen, Sturz Richtung VMO, Strömungsabriss auf mittlerer Höhe und auf FL370, Wirbelschleppe, schwindende Fahrt. Der Flug ist in sechs Freiheitsgraden gerechnet, mit Machzahl, Strömungsabriss, Schütteln, Störklappen und trägen Triebwerken
- Vorführung nach Lehrbuch oder mit typischen Fehlern (nur Schub, Knüppel hinten, zu früh ziehen, vor dem Rollen ziehen, der lange Weg)
- Reiter Fly: zuerst die Lage ansagen, dann Autothrust trennen und mit Sidestick, Schubhebel, Störklappen und Trimmung selbst abfangen. Die Ansage oben links nennt den nächsten Schritt, am Ende folgt eine Auswertung
- Reiter Compare: bis zu drei A321neo starten in derselben Lage und fliegen mit verschiedener Technik
- Reiter Practice: zufällige Lagen am PFD erkennen und den ersten Griff wählen, dazu 16 Prüfungsfragen
- Ansichten: von hinten, von der Seite, von vorn, Kapitänssitz und der ganze Flugweg mit Geisterbildern
- 22 Lektionen in fünf Gruppen (What an upset is, Angle of attack and stall, Nose high, Nose low, Traps and protections), je mit Erklärung, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `upset-recovery/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Flugrechnung, Lagen, Piloten und Auswertung, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-flugzeug.js` A321neo, Abzüge für den Vergleich, Geisterbild, Cockpit; `32-bild.js` Pfeile, Grenzbogen, Flugweg; `40-anzeigen.js` PFD, Balken, Verlauf; `50-ablauf.js` Ablauf; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Menü, Bedienung).

```sh
node upset-recovery/src/build.js
node upset-recovery/src/pruefen.js
```

`build.js` fügt alles zu `upset-recovery/index.html` zusammen und holt die A321neo aus `a321neo/`, Bühne und Welt aus `warnsysteme/`, den Sidestick aus `fly-by-wire/`, den Rahmen und die Volumenwolken aus `gemeinsam/`. `pruefen.js` fliegt alle Lagen und 160 zufällige Lagen ohne Browser ab und prüft die Zahlen der Lektionen. `window.UPSET` steht für Tests immer zur Verfügung.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Die Schritte folgen den Vorlagen von EASA, FAA (AC 120-111) und AUPRTA Rev. 3. Beiwerte, Höhenverluste, Warnwinkel und Leitwerkslasten sind Lehrwerte, keine Herstellerdaten; der Flug jenseits des Strömungsabrisses ist in Wirklichkeit weniger vorhersehbar. Es gelten die Verfahren des Betreibers. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
