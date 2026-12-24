# Start ab Einmündung (Intersection Take-off)

`intersection-takeoff/` (auf Englisch) zeigt, wie viel Piste ein Start ab einer Einmündung kostet, auch schon beim Aufrollen, für das Fach 032 Performance (Dejan, 24.12.2026). Reiter Lessons · Take-off · Line-up · Wake · Decide · Info. Die Berechnung von V1 und den Pistenlängen steht in `startstrecken/`, Flex und Grenzen in `startschub/`, der Startabbruch in `rejected-takeoff/`, das Tablet mit falschen Eingaben in `efb/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/intersection-takeoff](https://djsunji.github.io/3dshizzl/intersection-takeoff/)

- Ein A321neo startet ab A (2800 m), B (2100 m) oder C (1650 m), ein blaues Vergleichsflugzeug startet ab A oder mit den richtigen Zahlen. Bänder neben der Piste zeigen den Teil hinter dem Flugzeug, das Aufrollen, Beschleunigen, Halten und den Rest
- Reiter Take-off: Startpunkt und Zahlen getrennt wählbar, Triebwerksausfall mit Halt oder Weiterstart, Masse, Wind, Temperatur, nasse Piste, Abzug für das Aufrollen, spät gesetzter voller Schub, dazu die drei Startpunkte im Vergleich und der Bereich der möglichen V1
- Reiter Line-up: A321neo und A350-900 rollen mit gelenktem Bugrad auf, eng mit 90°, auf der gelben Linie oder mit einer 180°-Drehung. Reifenspuren und Masslinien zeigen den Verlust für TORA und TODA (Hauptfahrwerk) und ASDA (Bugrad)
- Reiter Wake: eine A350-900 startet voraus, ihre Wirbel sinken. Der A321neo folgt nach 1, 2 oder 3 Minuten, ab der vollen Länge oder ab der Einmündung
- Reiter Decide: neun Angebote vom Tower, mit Accept, Stand by oder Decline zu beantworten. Danach ist zu sehen, was die Antwort bedeutet hätte
- Schilder mit der verfügbaren Startrollstrecke, MCDU mit dem Feld TO SHIFT, Cockpit, Pistenende und acht weitere Ansichten
- 23 Lektionen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `intersection-takeoff/src/`: `page.html`, `base.css` und `js/` (`06-isec.js` Aufrollen, Startdaten je Einmündung, Wirbel und Übungsfälle, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-objekte.js` Flugzeuge; `33-piste.js` Bänder, Schilder, Spuren, Masslinien, Wirbel; `40-ablauf.js`; `47-cockpit.js`; `50-anzeige.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Bedienung). `start.js` ergänzt die Startrechnung aus `startschub/` um den Abzug für das Aufrollen.

```sh
node intersection-takeoff/src/build.js
node intersection-takeoff/src/pruefen.js
```

`build.js` fügt alles zu `intersection-takeoff/index.html` zusammen. Es nimmt Rahmen und Volumenwolken aus `gemeinsam/`, Startrechnung, Landschaft und Flughafen aus `startschub/`, die Gischt aus `triebwerksstart/`, die A321neo aus `a321neo/` und die A350-900 aus `a350-900/`. Farben, Belag, Rollwege und Flugplatzgras stimmt `build.js` für dieses Modell ab (Liste `FEIN`). Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.ISEC3D`; `window.ISEC3D_HOLD = true` vor dem Laden hält die Schleife an.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Die Längen beim Aufrollen treffen die Airbus-Tabelle (Runway length corrections, X3232RP1300843, Ausgabe 2.0). Schub, Geschwindigkeiten, Strecken und Massen sind gerundete Lehrwerte aus einer einfachen Rechnung, keine Herstellerdaten. Der Flughafen ist erfunden. Lage, Sinken und Zerfall der Wirbel sind vereinfacht und gelten für ruhige Luft. Wo die Strecken einer Einmündung beginnen (Kante oder Mittellinie des Rollwegs), ist je Land verschieden und steht in der AIP. Regeln nach CAT.POL.A.205 mit AMC und EASA SIB 2015-25, Vorfälle nach den Berichten der AAIB (Luton 2025, Heathrow 2019, Toulouse 2023, Lissabon 2019).
