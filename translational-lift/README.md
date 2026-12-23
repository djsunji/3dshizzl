# Dissymmetry & Translational Lift

`translational-lift/` (Seitentitel «Dissymmetry & Translational Lift», auf Englisch) zeigt den Rotor im Vorwärtsflug Blatt für Blatt, für das Fach 082 Principles of Flight Helicopter (Dejan, 23.12.2026). Reiter Lessons · Rotor · Take-off · Practice. Wirbelring, Blattabriss und weitere Grenzen stehen in `rotorgrenzen/`, die Gelenke in `rotorkoepfe/`, das ganze Muster in `h125/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/translational-lift](https://djsunji.github.io/3dshizzl/translational-lift/)

- Luft am Blatt als Pfeile, in Zeitlupe oder an jeder Stelle angehalten, auch mit der Kamera auf dem Blatt
- Farben auf der Rotorscheibe: Geschwindigkeit, Anstellwinkel, Auftrieb und Abwind; der Auftrieb auch als Gebirge oder an acht Stellungen des Blatts; Rückströmgebiet
- Starre Blätter, schlagende Blätter und ausgesteuerter Rotor im Vergleich: Rollmoment, Schlagen, Rückneigung der Scheibe, höchster Punkt, Cyclic
- R44 (gegen den Uhrzeigersinn) und H125 (im Uhrzeigersinn) mit vertauschten Seiten
- Vom Schwebeflug in die frische Luft: Abwind, Randwirbel, Schub bei gleichem Blatthebel, Leistungskurve
- Gerechneter Start und Anflug durch 16 bis 24 kt: richtig geflogen, mit festem Blatthebel, mit stillen Händen oder zu spät gezogen, dazu Wind und Masse. Die Flugbahn ist nach Fahrt gefärbt
- Neun Diagramme; antippen hält das Blatt an dieser Stelle an oder setzt die Fahrt
- 25 Lektionen in vier Gruppen; Übung «This blade» (was gilt für das markierte Blatt?), Regeln und Rechnen mit Zufallswerten

## Bauen

Die Quellen liegen in `translational-lift/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `31-flug.js` Hubschrauber stellen; `41-luft.js` Luftteilchen; `42-zeichen.js` Scheibe, Pfeile, Flugbahn, Schilder; `50-diagramme.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Ablauf, Kameras, Bedienung).

```sh
node translational-lift/src/build.js
node translational-lift/src/pruefen.js
```

`build.js` fügt alles zu `translational-lift/index.html` zusammen. Szene, Flugplatz und Wolken kommen aus `helikopter-leistung/src/js/` und `circling/src/js/`, die Luftteilchen und das Gerüst der Diagramme aus `rotorgrenzen/src/js/`, die beweglichen Rotorköpfe der R44 und der H125 aus `rotorkoepfe/src/`, der Rahmen aus `gemeinsam/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.TL`: `window.TL_STOP = true` vor dem Laden hält die Schleife an, `TL.advance(s)` und `TL.render(now, dt)` rechnen und zeichnen ein Bild.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Rotormasse, Drehzahl und Abfluggewicht sind echte Werte. Die Fahrten für Querströmung (etwa 10 bis 20 kt) und Effective Translational Lift (16 bis 24 kt) sowie die Reaktionen des Hubschraubers folgen dem FAA Helicopter Flying Handbook, Kapitel 2. Der ungleiche Abwind folgt dem Modell von Drees. Lehrwerte sind: Trägheit der Blätter, Auftriebskurve und Abrisswinkel (13°), Widerstand des Rumpfs, das Verhalten des Piloten, Leistung und Rollmomente. Die Neigung der Scheibe und die Winkel am Blattschnitt sind grösser gezeichnet als in Wirklichkeit, der Faktor steht im Bild. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
