# Electronic Flight Bag

`efb/` (auf Englisch) zeigt die Startrechnung auf dem Tablet und was auf der Piste passiert, wenn eine Zahl falsch ist, für das Fach 070 Operational Procedures (Dejan, 23.12.2026). Reiter Lessons · Calc · Checks · Catch it · Tablet · Info. Flexible Temperature und Startbegrenzungen stehen in `startschub/`, der Heckaufsetzer selbst in `tail-strike/`, das Programmieren des FMS in `fms/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/efb](https://djsunji.github.io/3dshizzl/efb/)

- Tablet im Cockpit des A321neo zum Antippen: Startleistung, Loadsheet, Flugplatzkarte und Startseite mit Anwendungen vom Typ A und B. Das Ergebnis geht von Hand ins FMS
- Acht Fehlerfälle: Zahlendreher, Masse ohne Treibstoff (ZFM) statt Startmasse, falsche Einmündung, Rückenwind als Gegenwind, nasse Piste, falsche Temperatur, andere Klappenstellung, alte Geschwindigkeiten im FMS
- Der Start läuft mit den eingegebenen Zahlen und dem wirklichen Gewicht, daneben ein blaues Flugzeug mit den richtigen Zahlen. Dazu Triebwerksausfall bei V1 und TOGA
- Reiter Checks: welche der sieben Kontrollen den Fehler findet, auch wenn der zweite Pilot nur abschreibt
- Reiter Catch it: Unterlagen, Tablet und FMS vergleichen, höchstens eine Zahl ist falsch
- Reiter Tablet: das Gerät zerlegt, Halterung, leerer Akku
- 24 Lektionen, je mit Watch, Try it, «Exam tip» und Frage, darunter Melbourne 2009, Halifax 2004, Belfast 2017 und Lissabon 2019

## Bauen

Die Quellen liegen in `efb/src/`: `page.html`, `base.css` und `js/` (`06-efb.js` Startrechnung, Ablauf mit falschen Zahlen, Fehlerfälle und Kontrollen, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-objekte.js` Flugzeuge; `33-piste.js` Bänder und Heckspur; `38-tablet.js` Tablet und seine Seiten; `40-ablauf.js` Ablauf und Regen; `47-cockpit.js`; `50-anzeige.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Bedienung).

```sh
node efb/src/build.js
node efb/src/pruefen.js
```

`build.js` fügt alles zu `efb/index.html` zusammen. Es nimmt Rahmen und Volumenwolken aus `gemeinsam/`, Startrechnung, Landschaft und Flughafen aus `startschub/`, den Staub aus `triebwerksstart/` und die A321neo aus `a321neo/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.EFB3D`; `window.EFB3D_HOLD = true` vor dem Laden hält die Schleife an.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Geschwindigkeiten, Flex, Schub, Strecken und Höhen sind gerundete Lehrwerte aus einer einfachen Rechnung, keine Herstellerdaten. Flughafen, Flug und Tabletprogramm sind erfunden. Regeln nach EASA SPA.EFB.100 mit AMC, AMC 20-25A und SIB 2016-02R1, Unfälle nach ATSB AO-2009-012, TSB A04H0004, AAIB 2/2018 und den AAIB-Berichten zu G-EZTD und G-EZWE.
