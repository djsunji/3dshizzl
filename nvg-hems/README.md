# Nachtsichtbrille und Rettungsflug (Night Vision Goggles & HEMS)

`nvg-hems/` (Seitentitel «Night Vision Goggles & HEMS», auf Englisch) zeigt einen Rettungsflug bei Nacht mit und ohne Nachtsichtbrille, für das Fach 070 Operational Procedures (Dejan, 23.12.2026). Eine H145 startet vom Spitaldach, fliegt durch ein dunkles Tal und landet neben einem Unfall. Reiter Lessons · Goggles · Mission · Practice. Wie das Auge selbst im Dunkeln sieht, steht in `auge/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/nvg-hems](https://djsunji.github.io/3dshizzl/nvg-hems/)

- Dasselbe Tal mit blossem Auge, durch die Brille, beides nebeneinander mit verschiebbarer Trennlinie oder am Tag
- Aufgeschnittene Bildverstärkerröhre mit Licht, Elektronen und Leuchtschirm; Helm mit klappbarer Brille auf einem Glaskopf
- Bild der Brille aus dem Licht gerechnet: naher Infrarotbereich, automatische Regelung, Rauschen, Höfe um Lampen, Kreis von 40°, Kopf drehen
- Mond nach Anteil, Höhe und Richtung, Wolken, Cockpitlicht, Ausfall einer oder beider Röhren
- Zwei gleiche Masten: rote LED verschwinden in der Brille, rote Glühlampen nicht
- Hochspannungsleitung, Drähte hinter dem Landeplatz, Erkundung im Kreis, Platzgrösse 2 D am Tag und 4 D × 2 D bei Nacht
- Wetterminima für HEMS bei Nacht mit einem und zwei Piloten zum Ausprobieren
- Flug in Wolken (umkehren oder auf Instrumenten steigen) und Ausfall der Brille
- Selbst zur Unfallstelle fliegen: mit Tasten oder auf dem Handy mit Knüppel und zwei Tasten
- 24 Lektionen in fünf Gruppen; Übung «Decide» (der Flug hält im entscheidenden Augenblick an), Regeln und Rechnen mit Zufallswerten

## Bauen

Die Quellen liegen in `nvg-hems/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `22-tal.glsl` Strasse, Wiese und Infrarot im Boden; `28-tal.js` Leitung, Masten, Dörfer, Unfallstelle; `30-heli.js` H145 und Scheinwerfer; `36-lampen.js` alle Lampen; `40-nacht.js` Nachtbild für Auge und Brille; `42-zeichen.js`; `45-roehre.js` Röhre und Helm; `50-diagramme.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Bedienung, Handsteuerung).

```sh
node nvg-hems/src/build.js
node nvg-hems/src/pruefen.js
```

`build.js` fügt alles zu `nvg-hems/index.html` zusammen. Bühne, Gelände, Spital mit Stadt, Bäume und Wolken kommen aus `helikopter-leistung/src/js/`, die Naturfarben aus `circling/`, die Menschen aus `offshore-hoist/`, der Rahmen und die Volumenwolken aus `gemeinsam/`, die H145 schneidet `gemeinsam/heli-auszug.js` aus den Quellen von `h145/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.NVG`: `window.NVG_STOP = true` vor dem Laden hält die Schleife an, `NVG.advance(s)` und `NVG.render(now, dt)` rechnen und zeichnen ein Bild.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Regeln nach EASA Air Operations SPA.HEMS und SPA.NVIS mit AMC und GM; unsichtbare LED-Lichter nach FAA SAFO 09007; Sehschärfe, Verstärkung und Drähte nach DOT/FAA/RD-94/21. Lehrwerte aus der eigenen Rechnung sind: Helligkeit des Mondes nach Anteil und Höhe, Regelung, Rauschen und Hofgrösse, Sehschärfe zwischen den bekannten Punkten, Stärke der Lampen, Flugweg, Höhen und Geschwindigkeiten. Dass auch blaue LED in der Brille fast nichts zeigen, ist aus dem Filterbereich abgeleitet. Tal, Spital und Unfall sind erfunden; massgebend ist das Betriebshandbuch. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
