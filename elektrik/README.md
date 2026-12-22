# Grundlagen der Elektrik (Electrical Basics)

`elektrik/` (Seitentitel «Electrical Basics», auf Englisch) zeigt für das Fach 021, wie Generator, Motor, Transformator und Gleichrichter von innen funktionieren (Dejan, 22.12.2026). Das Bordnetz als System steht in `systeme-e195/`. Reiter Lessons · Circuit · DC · AC · Convert.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/elektrik](https://djsunji.github.io/3dshizzl/elektrik/)

- Der Strom läuft überall als Pfeile durch die Drähte, in der Stärke und Richtung aus der Rechnung. Ein Oszilloskop in der Szene zeichnet die Spannung mit
- Reiter Circuit: Batterie, Sicherungsautomat, Schalter und Lampen auf einer Tafel, in Reihe oder parallel. Kurzschluss, aufgeschnittener Automat mit Bimetall, aufgeschnittene Bleibatterie mit Ladung, Last und Kälte
- Reiter DC: dieselbe Maschine als Generator und als Motor. Schleifringe oder Kommutator, eine, zwei oder sechs Spulen, Feld, Last, Spannungsregler, Kräfte auf die Drähte, Nebenschluss- und Reihenschlussmotor mit Kennlinien
- Reiter AC: bürstenloser Generator mit Permanentmagnet, Erreger, umlaufenden Dioden und Hauptgenerator (115/200 V, 400 Hz), Regelung durch die GCU, kVA und kW; Asynchronmotor mit Drehfeld, Schlupf und vertauschten Phasen
- Reiter Convert: Transformator mit Windungszahl und 400 Hz, 50 Hz oder Gleichstrom, Diode von innen, Einweg- und Brückengleichrichter mit Kondensator, TRU mit sechs Dioden, Wechselrichter
- 28 Lektionen in sechs Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `elektrik/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `28-teile.js` Spulen, Blechpakete, Strompfeile, Oszilloskop; `30-stromkreis.js`; `35-gleichstrom.js`; `40-drehstrom.js`; `45-wandler.js`; `60-lektionen.js`; `70-start.js` Kameras, Grafiken, Bedienung).

```sh
node elektrik/src/build.js
node elektrik/src/pruefen.js
```

`build.js` fügt alles zu `elektrik/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/`. Für automatische Prüfungen gibt es `window.ELEK3D`.

## Hinweis

Lernmodell, nicht für Betrieb oder Wartung. Die Maschinen sind vereinfacht und keinem Hersteller nachgebaut. Innenwiderstände, Schlupf, Auslösezeit, Kennlinien, Verluste und Feldströme sind Lehrwerte. Die Drehung ist stark verlangsamt, 400 Hz wären sonst nicht zu sehen.
