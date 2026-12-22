# Warnsysteme (Warning Systems)

`warnsysteme/` (Seitentitel «Warning Systems», auf Englisch) zeigt für das Fach 022 Instrumentation, wie ein Verkehrsflugzeug warnt: Lichter, Töne, Stimmen und Meldungen im Cockpit der A321neo, und welche Warnung zuerst kommt (Dejan, 22.12.2026). Reiter Lessons · Situations · Take‑off · Priority · Phases. TCAS, die Bildschirme selbst und die Steuergesetze stehen in `tcas/`, `cockpit-systeme/` und `fly-by-wire/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/warnsysteme](https://djsunji.github.io/3dshizzl/warnsysteme/)

- Reiter Situations: Overspeed, Stall im Alternate law und im Normal law, Fahrwerk nicht ausgefahren, Höhenwarnung, Triebwerkbrand, Kabinenhöhe, Hydraulik und Generator als laufende Flüge. Tasten MASTER WARN, MASTER CAUT, CLR, RCL, STS und EMER CANC im Bild oder direkt im Cockpit. Dazu ein Prüfstand mit Flapper switch, Stick shaker und Stick pusher
- Reiter Take‑off: Klappen, Speed brake, Trimmung und Parkbremse falsch stellen, mit T.O CONFIG prüfen oder Startschub setzen, auch mit totem Warnsystem wie in Madrid 2008
- Reiter Priority: mehrere Warnungen zugleich einschalten, zu hören ist immer nur die wichtigste
- Reiter Phases: ein ganzer Flug mit den zehn Flugphasen des Warnrechners. Störung und Phase wählen und sehen, ob die Meldung gleich kommt oder zurückgehalten wird
- 24 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage. Die Töne sind zu Beginn aus und lassen sich mit dem Lautsprecher einschalten

## Bauen

Die Quellen liegen in `warnsysteme/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Flugmechanik, Warnlogik, Reihenfolge, Flugphasen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` und `25-welt.js` Licht, Himmel, Boden, Wolken; `30-flugzeug.js` A321neo mit Cockpit, Lampen, Tasten und Signalwegen; `35-pruefstand.js`; `40-anzeigen.js` Bildschirme und Töne; `50-ablauf.js` Abläufe; `55-phasen.js` Flugphasen; `60-lektionen.js`; `70-start.js` Ansichten, Bedienung).

```sh
node warnsysteme/src/build.js
node warnsysteme/src/pruefen.js
```

`build.js` fügt alles zu `warnsysteme/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/` und die A321neo aus `a321neo/`. Für automatische Prüfungen gibt es `window.WARN`: `window.__stop = true` hält die Schleife an, `WARN.frame(now, dt)` zeichnet ein Bild, `WARN.step(s)` rechnet weiter.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Alarmstufen nach FAA AC 25.1322-1, Stall- und Startwarnung nach 14 CFR 25.207 und 25.703, Overspeed, Vorrang und Flugphasen nach Airbus «Safety First» und A320-Unterlagen. Lehrwerte sind: Warnwinkel, Fluggeschwindigkeiten beim Überziehen, erlaubter Trimmbereich, Höhenwarnung 750 ft vor der gewählten Höhe, die Reihenfolge unterhalb von TCAS, die Sperren einzelner Meldungen und der gekürzte Wortlaut der Checklisten. Die Töne sind nachgebildet, keine Originalaufnahmen.
