# Blade Slap & Rotor Noise

`blade-slap/` (Seitentitel «Blade Slap & Rotor Noise», auf Englisch) zeigt, warum ein Hubschrauber knattert und wie man leiser fliegt, für das Fach 082 Principles of Flight Helicopter (Dejan, 23.12.2026). Reiter Lessons · Rotor · Fly-by · Practice. Lärmschutzverfahren der Flugzeuge stehen in `laerm/`, Wirbelring und Blattabriss in `rotorgrenzen/`, Heckrotor und Fenestron in `heckrotor/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/blade-slap](https://djsunji.github.io/3dshizzl/blade-slap/)

- Randwirbel jedes Blatts als gerechnete Spirale: blau, wenn sie frei liegt, rot, wenn ein Blatt sie fast berührt
- Treffer von Blatt und Wirbel (BVI) in Zeitlupe, auch mit der Kamera auf dem Blatt, dazu der Sprung des Anstellwinkels und die Druckwellen
- Schale um den Hubschrauber mit dem Lärm in jeder Richtung, getrennt nach vier Quellen
- Karte des Lärms über Fahrt und Sinken («Spiegelei»), Wirkung von Verzögerung, Kurve und Kälte, Mach-Zahl der Blattspitze
- R44 (gegen den Uhrzeigersinn), H125 (im Uhrzeigersinn, alles gespiegelt) und H145 mit fünf Blättern
- Anflug mit 3°, 6° und 9°, Kurven links und rechts, Überflug: Lärmteppich am Boden, Pegel beim Haus, Blick und Ton vom Haus aus mit der Laufzeit des Schalls
- Gerechneter Ton zum Einschalten: Grundschlag, Knattern, Heckrotor
- 25 Lektionen in fünf Gruppen; Übung «Which is quieter?», Regeln und Rechnen mit Zufallswerten

## Bauen

Die Quellen liegen in `blade-slap/src/`: `page.html`, `base.css` und `js/` (`04-tabelle.js` erzeugte Lärmkarte; `05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `28-dorf.js` Dorf und Messstelle; `31-flug.js` Hubschrauber stellen; `42-zeichen.js` Wirbel, Treffer, Wellen, Schale, Lärmteppich, Schilder; `43-ton.js`; `50-diagramme.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Ablauf, Kameras, Bedienung).

```sh
node blade-slap/src/tabelle.js   # nur wenn sich Wirbel oder Rotor in 05-rechnen.js ändern, etwa 20 s
node blade-slap/src/build.js
node blade-slap/src/pruefen.js
```

`build.js` fügt alles zu `blade-slap/index.html` zusammen. Szene, Flugplatz und Wolken kommen aus `helikopter-leistung/src/js/` und `circling/src/js/`, das Gerüst der Diagramme aus `rotorgrenzen/src/js/`, die beweglichen Rotorköpfe aus `rotorkoepfe/src/`, der Rahmen aus `gemeinsam/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.SLAP`: `window.SLAP_STOP = true` vor dem Laden hält die Schleife an, `SLAP.advance(s)` und `SLAP.render(now, dt)` rechnen und zeichnen ein Bild.

## Hinweis

Lernmodell, nicht für den Flugbetrieb und nicht für Lärmgutachten. Rotormasse, Drehzahl und Blattzahl sind echte Werte. Die Lage der Wirbel folgt dem vorgeschriebenen Nachlauf nach Beddoes, der Sprung am Blatt dem Gesetz von Biot und Savart. Lehrwerte sind alle Pegel in dB(A), ihre Verteilung auf die Quellen und Richtungen und der genaue Ort des lautesten Sinkflugs; sie sind so gewählt, dass Reihenfolge und Grössenordnung zu den [Fly Neighborly](https://verticalavi.org/wp-content/uploads/2024/12/VAI-Fly-Neighborly-Guide.pdf)-Empfehlungen und den [Flugversuchen von NASA und FAA](https://ntrs.nasa.gov/api/citations/20205003220/downloads/VFS76_Paper_v7.pdf) passen. Lärm ist kein eigenes Lernziel in 082; geprüft werden Randwirbel und Kompressibilität an der vorlaufenden Blattspitze. Massgebend für den Flug sind das Flughandbuch und die örtlichen Verfahren.
