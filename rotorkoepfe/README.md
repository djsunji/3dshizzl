# Rotorköpfe im Vergleich (Rotor Heads)

`rotorkoepfe/` (Seitentitel «Rotor Heads», auf Englisch) zeigt an fünf echten Rotorköpfen, wie die Blätter schlagen, schwenken und sich verstellen, dazu Konuswinkel, Nacheilung, Bodenresonanz und Nabenmoment, für das Fach 082 Principles of Flight Helicopter (Dejan, 22.12.2026). Reiter Lessons · Heads · Compare · Practice. Wirbelring, Low-g und Strömungsabriss im Flug stehen in `rotorgrenzen/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/rotorkoepfe](https://djsunji.github.io/3dshizzl/rotorkoepfe/)

- Fünf Köpfe aus den Vollmodellen: Schweizer 300C (voll gelenkig), Robinson R44 (Wippe), Sikorsky UH-60L (Elastomerlager), Airbus H125 (Starflex), Airbus H145 (lagerlos)
- Jede Bewegung einzeln an den richtigen Gelenken: Taumelscheibe, Steuerstangen und Dämpfer laufen mit, Stern und Blatthals biegen und verdrehen sich wirklich
- Sieben Versuche mit jedem Kopf: Bewegungen, Anlassen mit Durchhang, Konus, Vorwärtsflug, Steuerausschlag mit Nacheilung, Rumpfantwort bis 0 g, Bodenresonanz mit guten und verschlissenen Dämpfern
- Vergleich: alle fünf abgeschnitten auf Prüfständen im gleichen Massstab
- 24 Lektionen in sechs Gruppen; Übung «Which head?» (Kopf ohne Namen erkennen), Regeln und Rechnen mit Zufallswerten

## Bauen

Die Quellen liegen in `rotorkoepfe/src/`: `page.html`, `base.css`, `kopf-auszug.js` (schneidet die Hubschrauber mit beweglichem Kopf aus ihren Ordnern) und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-koepfe.js` Blätter, Gelenke, Biegen, Schnitt; `42-zeichen.js` Achsen, Bahn der Blattspitzen, Kräfte, Schilder; `50-diagramme.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Ablauf, Kameras, Bedienung).

```sh
node rotorkoepfe/src/build.js
node rotorkoepfe/src/pruefen.js
```

`build.js` fügt alles zu `rotorkoepfe/index.html` zusammen. Szene, Gelände und Wolken kommen aus `helikopter-leistung/src/js/` und `circling/src/js/`, der Rahmen aus `gemeinsam/`, die Hubschrauber aus `schweizer-300c/`, `r44/`, `h125/`, `h145/` und `uh-60/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.RK`: `window.KOPF_STOP = true` vor dem Laden hält die Schleife an, `RK.advance(s)` und `RK.render(now, dt)` rechnen und zeichnen ein Bild.

## Hinweis

Lernmodell, nicht für Flugbetrieb oder Wartung. Quellen: FAA Helicopter Flying Handbook, AGARD AG-197 (gelenklose Rotoren), NASA-Daten zur UH-60, Airbus-Veröffentlichungen zum Fünfblattrotor der H145, Robinson Safety Notices. Masse, Rotormasse und Drehzahl sind echte Werte. Lehrwerte sind: Trägheit der Blätter, gleichwertiger Gelenkabstand der biegsamen Köpfe, Frequenz und Dämpfung des Schwenkens, Trägheit des Rumpfs, Höhe der Nabe über dem Schwerpunkt und Eigenfrequenz des Rumpfs auf dem Fahrwerk. In der Vorführung der Bewegungen sind die Ausschläge viel grösser als im Flug; wo Winkel vergrössert gezeichnet sind, steht der Faktor im Bild.
