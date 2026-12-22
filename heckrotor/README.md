# Heckrotor, Fenestron und NOTAR (Tail Rotor, Fenestron & NOTAR)

`heckrotor/` (Seitentitel «Tail Rotor, Fenestron & NOTAR», auf Englisch) zeigt drei Wege, einen Hubschrauber gegen das Drehmoment des Hauptrotors zu halten, für das Fach 082 Principles of Flight Helicopter (Dejan, 22.12.2026). Reiter Lessons · Compare · Practice. Wirbelring und ungewolltes Gieren (LTE) stehen in `rotorgrenzen/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/heckrotor](https://djsunji.github.io/3dshizzl/heckrotor/)

- Drei echte Typen nebeneinander: Robinson R44 mit offenem Heckrotor, Airbus H145 mit Fenestron, MD 520N mit NOTAR. Dazu die Airbus H125, deren Hauptrotor im Uhrzeigersinn dreht: alles gespiegelt
- Drehmoment, Schub am Heck, Kraft der Flosse und Pedal als Pfeile, mit laufender Gierbewegung: Leistung ändern, Füsse still oder Pilot hält die Nase
- Seitendrift im Schweben und hängende Kufe, Heckrotor mit Verstellung und Schlagen
- Fenestron waagrecht aufgeschnitten: schnelle Luft an der Lippe, Leitschaufeln mit und ohne, gleiche und ungleiche Blattabstände zum Anhören
- NOTAR durchsichtig und als Schnitt durch den Ausleger: Gebläse, Schlitze, Coandă-Effekt mit Druckverteilung, drehbare Düse, Leitwerk im Vorwärtsflug
- Ausfall des Heckantriebs im Schweben und in Fahrt, klemmende Pedale, Autorotation
- Compare: Typ, Fahrt, Steigen, Pedale, Masse, Höhe und Ausfälle frei einstellen, mit fünf Diagrammen
- 22 Lektionen in fünf Gruppen; Übung «Which pedal?» mit laufender Szene, Regeln und Rechnen mit Zufallswerten

## Bauen

Die Quellen liegen in `heckrotor/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `28-md520n.js` der MD 520N; `30-heli.js` Lage und Schnitte; `40-luft.js` Luftteilchen an Fenestron und NOTAR; `42-zeichen.js` Pfeile, Schnittbild, Schilder; `50-diagramme.js` Diagramme und Klang; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Ablauf, Kameras, Bedienung).

```sh
node heckrotor/src/build.js
node heckrotor/src/pruefen.js
```

`build.js` fügt alles zu `heckrotor/index.html` zusammen. Szene und Wolken kommen aus `helikopter-leistung/src/js/` und `circling/src/js/`, die Strömung am offenen Heckrotor und das Gerüst der Diagramme aus `rotorgrenzen/src/js/`, der Rahmen aus `gemeinsam/`. R44, H145 und H125 schneidet `gemeinsam/heli-auszug.js` aus den Quellen der drei Modelle. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.HR`: `window.HECK_STOP = true` vor dem Laden hält die Schleife an, `HR.advance(s)` und `HR.render(now, dt)` rechnen und zeichnen ein Bild.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Quellen: FAA Helicopter Flying Handbook (Kapitel 11), Flughandbuch der R44 II, Airbus Helicopters (Fenestron, H145), ERF-Beitrag Nr. 67 von 1983 zum NOTAR-System, AOPA Pilot 1992 zum MD 520N. Lehrwerte aus der eigenen Rechnung sind: Drehmomente, Schübe, Gierraten, Flossenflächen, Leistung am Heck sowie die Anteile von Schlitzen, Düse und Flosse in Fahrt. Die Luftströmung folgt einer einfachen Potentialströmung und ist keine CFD. Der MD 520N ist nach bekannten Hauptmassen und einem Foto (VH-INW, Wikimedia Commons) nachgebaut, ohne Werkzeichnung; Details wie die 13 Gebläseblätter und die genaue Lage der Schlitze sind angenähert. Das Schlagen des Heckrotors ist etwas übertrieben gezeichnet, die Drehzahlen sind für das Auge verlangsamt.
