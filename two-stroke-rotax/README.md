# Zweitakter und Rotax-Motoren (Two-Stroke & Rotax Engines)

`two-stroke-rotax/` (Seitentitel «Two-Stroke & Rotax Engines», auf Englisch) zeigt für das Fach 021, wie kleine Motoren mit Getriebe und Wasserkühlung arbeiten (Dejan, 24.12.2026). Vorbilder sind der Zweitakter Rotax 582 UL und der Viertakter Rotax 912 ULS. Reiter Lessons · Two-stroke · Seizure · Rotax 912 · Gearbox.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/two-stroke-rotax](https://djsunji.github.io/3dshizzl/two-stroke-rotax/)

- Reiter Two-stroke: ein Zylinder des 582 im Schnitt mit Kurbelkammer, Überströmer, Auslass, Drehschieber, Vergaser und Resonanzauspuff. Frisches und verbranntes Gas, Druckwellen und Drücke werden für jeden Kurbelwinkel gerechnet. Dazu der Vergleich mit einem Viertakter und der ganze Motor mit Kühler und Öltank
- Reiter Seizure: Kolben und Zylinder mit stark vergrössertem Spalt. Sechs Fälle: kalt Vollgas, warmlaufen, zu mager, kein Öl, langer Sinkflug im Leerlauf und der Unfall von Rivière-du-Loup 1994
- Reiter Rotax 912: der ganze Motor mit Wasser, Öl, Ansaugluft und sechs Instrumenten. Zündkreise A und B, Ölkontrolle mit Drehen am Propeller, fünf Fehler und eine Fehlersuche mit Auswertung
- Reiter Gearbox: Untersetzungsgetriebe im Schnitt mit Klauen, Tellerfedern und Überlastkupplung, Drehmoment mit und ohne Federn, Propellerschlag mit und ohne Kupplung
- 25 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `two-stroke-rotax/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` bis `30-hilfen.js` Bühne, Gussteile, Rohre, Pfeile, Zahnräder und Lager aus `zuendung/` und `getriebe-helikopter/`; `38-viertakt.js` Zylinder aus `zuendung/` mit Ölsumpf; `40-zweitakt.js`; `44-fresser.js` Kolbenspiel; `46-r582.js`; `50-r912.js`; `55-getriebe.js`; `60-lektionen.js`; `70-start.js` Kameras, Beschriftungen, Kurven, Bedienung, Fehlersuche).

```sh
node two-stroke-rotax/src/build.js
node two-stroke-rotax/src/pruefen.js
```

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Die Handbücher von Motor und Flugzeug entscheiden.

Aus Unterlagen von Rotax (Betriebs- und Reparaturhandbuch 582 UL, Betriebshandbuch und Datenblatt 912 ULS): Bohrung, Hub, Leistung, Drehzahlen, Temperatur- und Druckgrenzen, Gemisch 1:50, Kolbenspiel 0,06 bis 0,08 mm, Drehschieber 130° vor bis 50° nach OT, Zündung 18° vor OT, Ölrücklauf durch den Gasdruck, Ölkontrolle, Zündprüfung bei 4'000 rpm. Die Zähnezahlen 51:21 stehen im Rotax-Owner-Forum. Unfall Rivière-du-Loup: Bericht A94Q0003 des Transportation Safety Board of Canada.

Lehrwerte, für dieses Modell gerechnet oder gewählt: Steuerzeiten von Auslass und Überströmer, Gasströmung und Drücke, Spülverlust, Leistungskurve neben 6'500 rpm, Temperaturen und Dehnung von Kolben und Zylinder, die Zeit bis zum Fresser, die Anzeigen bei einem Fehler, der Verlauf des Drehmoments und die Werte beim Propellerschlag. Beim Unfall sind Ablauf und Temperaturen im Zylinder nachgestellt, nicht gemessen.

Aussehen: Die Motoren stehen in einer unscharf gezeichneten Werkstatt (29-optik.js, ROOM). Schnittflächen sind rot lackiert wie bei Schulungsmodellen, nur im Teil Seizure bleiben sie grau, weil dort die Farbe die Temperatur zeigt. 57-buendeln.js verbindet feste Teile gleichen Werkstoffs zu einem Netz.

Vereinfacht gezeichnet: Überströmer und Einlass liegen in Wirklichkeit seitlich, hier in der Schnittebene. Der Resonanzauspuff und die Propeller sind verkürzt. Die Motoren sind nach Daten und Beschreibung frei gezeichnet und nicht mit Fotos abgeglichen. Leitungen, Kühler und Tank liegen je nach Flugzeug anders. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
