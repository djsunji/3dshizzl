# Slope Landing & Dynamic Rollover

`slope-rollover/` (Seitentitel «Slope Landing & Dynamic Rollover», auf Englisch) zeigt die Hanglandung und das dynamische Überrollen mit der R44 und dem H125, für das Fach 082 Principles of Flight Helicopter (Dejan, 23.12.2026). Reiter Lessons · Fly · Practice. Wirbelring und die weiteren Grenzen des Rotors stehen in `rotorgrenzen/`, der Triebwerksausfall in `autorotation/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/slope-rollover](https://djsunji.github.io/3dshizzl/slope-rollover/)

- Bergwiese mit einem Hang von 1 bis 16°: bergseitige Kufe zuerst, Blatthebel langsam nach unten, die Rotorscheibe bleibt waagrecht, auch der Start vom Hang
- Der Cyclic läuft an den Anschlag: zurück in den Schwebeflug. Welche Seite bergauf besser ist, was Wind und Schwerpunkt ausmachen, Nase oder Heck bergauf
- Kräfte an Rotor, Heckrotor und Kufen, der Drehpunkt und ein Winkelmesser am Boden: grün bis zum kritischen Winkel, danach rot
- Kippen im Stand auf einem Kipptisch, dagegen das Überrollen mit Schub: Momente um die Kufe, kritischer Winkel, Rollrate, Reaktionszeit
- Diagramm zum Antippen: Rollwinkel gegen Rollrate, der Hubschrauber startet genau dort
- Was eine Kufe festhält: Eis, Schlamm, vergessenes Seil, Baumwurzel. Warum bei der R44 die rechte und beim H125 die linke Kufe schlechter ist
- Selber fliegen mit Tasten oder zwei Schiebern auf dem Handy: landen, starten, und ein Start, bei dem vielleicht eine Kufe festhängt
- 24 Lektionen in vier Gruppen; Übung «Decide», Regeln und Rechnen mit Zufallswerten

## Bauen

Die Quellen liegen in `slope-rollover/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `28-hang.js` Hang, Kipptisch, Fallen, Menschen; `30-heli.js`; `42-zeichen.js` Kräfte, Winkelmesser, Rotorebene, Schilder; `50-diagramme.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Bedienung, selber fliegen).

```sh
node slope-rollover/src/build.js
node slope-rollover/src/pruefen.js
```

`build.js` fügt alles zu `slope-rollover/index.html` zusammen. Bühne, Boden, Bäume und Wolken kommen aus `helikopter-leistung/src/js/` und `circling/src/js/`, das Gerüst der Diagramme aus `rotorgrenzen/src/js/`, die Menschen aus `offshore-hoist/src/js/`, der Rahmen aus `gemeinsam/`, R44 und H125 schneidet `gemeinsam/heli-auszug.js` aus den Vollmodellen. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.SLOPE`: `window.SLOPE_STOP = true` vor dem Laden hält die Schleife an, `SLOPE.advance(s)` und `SLOPE.render(now, dt)` rechnen und zeichnen ein Bild.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Aus dem FAA Helicopter Flying Handbook (Kapitel 11) und dem Advisory Circular 90-87 stammen: die drei Voraussetzungen des Überrollens, die praktische Grenze von 5 bis 8° Rollwinkel, dass der kritische Winkel in weniger als zwei Sekunden überschritten sein kann, die ungünstige Seite je nach Drehrichtung und der Blatthebel als Rettung. Aus der Robinson Safety Notice SN-9 stammen der Start in zwei Schritten und mindestens 5 ft Höhe beim Seitwärtsschweben, der Fall mit der Baumwurzel aus einem Bericht der ATSB (R44, Limmen, 2023). Kufenabstand, Rotorhöhe und Massen kommen aus den Vollmodellen. Lehrwerte aus der eigenen Rechnung sind: Schwerpunkthöhe, Trägheiten, Weg des Cyclic, Reibung am Boden, Haltekräfte von Eis, Schlamm und Seil, die Wirkung des Winds und damit alle Winkel und Zeiten, die das Modell anzeigt, auch der steilste Hang. Die Rechnung läuft in einer Ebene quer oder längs zum Hang, Gieren ist nicht enthalten. Es gelten das Flughandbuch und die Flugschule.
