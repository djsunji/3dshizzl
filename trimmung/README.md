# Stabiliser Trim & Runaway: wenn die Trimmung davonläuft

`trimmung/` (Seitentitel «Stabiliser Trim & Runaway», auf Englisch) zeigt für 081 Principles of Flight und 022 Instrumentation, wie die trimmbare Höhenflosse eines Verkehrsflugzeugs arbeitet und was zu tun ist, wenn sie von selbst weiterläuft (Dejan, 23.12.2026). Reiter Lessons · Fly · Balance · Compare · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/trimmung](https://djsunji.github.io/3dshizzl/trimmung/)

- Boeing 737-200 mit Trimmrädern, Trimmskala und den beiden CUTOUT-Schaltern im Cockpit, dazu die A321neo mit Autotrim
- Durchsichtiges Heck: Spindel, Kugelmutter, elektrischer Trimmmotor, Drehpunkt und Seile zu den Trimmrädern, alles bewegt sich mit
- Schnitt neben dem Heck: Flosse orange, Höhenruder grün, Rumpfachse weiss, Winkel dreifach gezeichnet
- Reiter Fly: sechs Störungen (Nase tief, Nase hoch, Autopilot trimmt falsch, Schalter helfen nicht, hohe Fahrt, Rad zu schwer) selbst fliegen oder nach Lehrbuch und mit typischen Fehlern ansehen. Säule, Trimmschalter, CUTOUT, Rad festhalten, Rad drehen und Schub sind bedienbar. Die Ansage nennt den nächsten Schritt, am Ende folgt eine Auswertung
- Reiter Balance: Fahrt, Schwerpunkt und Klappen verstellen, Kräfte an Flügel und Leitwerk und die nötige Trimmung ablesen
- Reiter Compare: mehrere 737 mit derselben Störung und verschiedener Reaktion oder verschiedener Fahrt
- Reiter Practice: am Ruder erkennen, was der Pilot tut und welche Trimmung hilft, dazu 16 Prüfungsfragen
- 24 Lektionen in vier Gruppen (Why an airliner needs trim, Inside the system, The runaway, Living with it, and real accidents), je mit Erklärung, «Exam tip» und Frage. Unfälle: China Airlines 140, XL Airways 888T, Alaska Airlines 261

## Bauen

Die Quellen liegen in `trimmung/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Flugrechnung, Störungen, Piloten und Auswertung, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-flugzeug.js` 737-200, A321neo und Cockpit; `31-spindel.js` Spindel im Heck; `32-bild.js` Kraftpfeile, Leitwerksschnitt, Flugweg; `35-horn.js` Säule und Trimmtasten; `40-anzeigen.js` Instrumente und Verlauf; `50-ablauf.js` Ablauf; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Menü, Bedienung).

```sh
node trimmung/src/build.js
node trimmung/src/pruefen.js
```

`leitwerk.js` malt das Leitwerk beider Flugzeuge neu (gefalteter Pfeil und Bänder statt Ring mit Monogramm), nur in diesem Modell.

`build.js` fügt alles zu `trimmung/index.html` zusammen und holt die 737-200 samt Cockpit aus `b737-200/`, die A321neo aus `a321neo/`, Bühne und Welt aus `warnsysteme/`, den Rahmen und die Volumenwolken aus `gemeinsam/`. Nach Änderungen dort neu bauen. `pruefen.js` fliegt alle Störungen ohne Browser ab und prüft die Zahlen und Knöpfe der Lektionen. `window.TRIM` steht für Tests immer zur Verfügung.

## Quellen

- FAA Emergency AD 2018-23-51 (Verfahren «Runaway Stabilizer»), CS 25.143(d) (Handkräfte 334 N, 222 N, 44.5 N) und CS 25.161
- Boeing 737-200 Pilot Training Manual, Februar 1982, S. 04.80.31 (Nachlassen und Drehen, zitiert in Fachforen); satcom.guru zu Trimmschaltern und Säulenschaltern der 737
- FAA Lessons Learned zu China Airlines 140 (Nagoya 1994), BEA-Bericht zu XL Airways 888T (Perpignan 2008), NTSB-Bericht zu Alaska Airlines 261 (2000)

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Beiwerte, Trimmgeschwindigkeiten, Handkräfte, Radumdrehungen, Machwirkung und Höhenverluste sind Lehrwerte, keine Herstellerdaten. Säulenschalter und Machtrimmung unterscheiden sich je nach Baureihe der 737. Der Fall «Fighting the autopilot» wird mit der 737 nachgestellt, der Unfall betraf eine A300-600. Es gelten Handbuch und Verfahren des Betreibers. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
