# Elektrischer Antrieb und Wasserstoff (Electric & Hydrogen Propulsion)

`elektroantrieb/` (Seitentitel «Electric & Hydrogen Propulsion», auf Englisch) zeigt Batterie, Brennstoffzelle und Wasserstoffbrenner als Flugzeugantrieb für das Fach 021 Airframe & Systems (Dejan, 23.12.2026). Reiter Lessons · Electric · Energy · Fuel cell · Hydrogen. Strom, Motoren und Generatoren allgemein stehen in `elektrik/`, Kerosin und Avgas in `treibstoff/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/elektroantrieb](https://djsunji.github.io/3dshizzl/elektroantrieb/)

- Reiter Electric: Pipistrel Velis Electro mit durchsichtiger Hülle und Cockpitanzeige; Motor E-811 auseinandergezogen mit Regler; Batteriepaket mit 1152 Zellen, Kälte, Hitze, Ausfall eines Pakets und durchgehende Zellen mit und ohne Trennwände
- Reiter Energy: gleiche Energie als Gewicht und als Raum, Reichweite bei gleichem Gewicht; Antriebsketten (Batterie, serieller und paralleler Hybrid, turboelektrisch, Brennstoffzelle) in drei Flugphasen
- Reiter Fuel cell: eine Zelle stark vergrössert, der Stapel mit Verdichter, Kühler und Pufferbatterie bis FL 400, Dash 8-400 mit Brennstoffzellen in der rechten Gondel
- Reiter Hydrogen: Tank für flüssigen Wasserstoff mit Verdampfung, Überdruckventil, verlorenem Vakuum, Leck und kaum sichtbarer Flamme; Brennkammer mit Kerosin, Wasserstoff und vielen kleinen Flammen, Rückschlag und NOx
- Regler unten rechts im Bild: Leistung, Energie, Anteil an der Masse, Strom, Flugfläche oder Gemisch, je nach Teil
- 28 Lektionen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `elektroantrieb/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` alle Rechnungen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` bis `35-flammen.js` Licht, Formen, Schnitte und Flammen aus `fadec/`; `38-velis.js`; `40-motor.js`; `42-batterie.js`; `44-energie.js`; `48-zelle.js`; `50-tank.js`; `52-dash8.js`; `54-brenner.js`; `60-lektionen.js`; `70-start.js` Ansichten, Beschriftungen, Kurven, Bedienung).

```sh
node elektroantrieb/src/build.js
node elektroantrieb/src/pruefen.js
```

`build.js` fügt alles zu `elektroantrieb/index.html` zusammen, nimmt den Rahmen aus `gemeinsam/` und die Dash 8-400 über `dash8-400/src/dash8-auszug.js`: nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.EHP3D`: `EHP3D.hold(true)` hält die Schleife an, `EHP3D.step(dt, n)` rechnet weiter.

## Quellen

- EASA-Kennblatt E.234 (Motor E-811): 57,6 kW bei 2500 rpm für höchstens 90 s, 49,2 kW dauernd bei 2350 rpm, 110 °C Motor, 70 °C Regler, 268 × 91 mm, 22,7 kg
- Flughandbuch Velis Electro POH-128-00-40-001: zwei Pakete 96S12P, 345 V, 33 Ah, höchstens 120 A und 40 kW je Paket, Ladestand 50/30/15 %, Alterung (SOH), 0/45/58 °C, Einbau von Batterien, Regler und Kühlern
- Angaben von Pipistrel: Abmessungen, Massen, Lärm; Musterzulassung am 10.6.2020
- Universal Hydrogen, Dash 8-300 am 2.3.2023: 15 Minuten, bis 800 kW rechts, 30 kg gasförmiger Wasserstoff, rund 16 kg verbraucht, Turboprop im Reiseflug gedrosselt
- Tupolew Tu-155: erster Flug am 15.4.1988 mit einem Triebwerk für Wasserstoff
- Unterlagen von FAA und Boeing zu Wasserstoff: brennbar von 4 bis 75 % (Jet A 0,7 bis 5 %), Zündenergie rund ein Zehntel, Flamme kaum sichtbar; Cranfield/CAA zu Flammengeschwindigkeit und Micromix

## Hinweis

Lernmodell, nicht für Flugbetrieb oder Unterhalt. Lehrwerte sind: Spannungskurve und Innenwiderstand der Zellen, Erwärmung über die Zeit, Ausbreitung der durchgehenden Zellen, Raumbedarf der Batterie, Tankgewichte (Kraftstoff 6 % beim Drucktank, 30 % beim Flüssigtank), Wirkungsgrade und Leistungen der Antriebsketten, Reichweiten (Gleitzahl 15), Kurve der Brennstoffzelle, Verdichter auf 1,5 bar, Druckanstieg im Tank, Grenzen des Brenners und NOx. Die Dash 8-400 zeigt die Idee des Versuchsflugzeugs von 2023 (einer Dash 8-300); der Einbau ist eine Skizze. Die zwei Flammenfarben im Brenner sind kräftiger gezeichnet, als sie bei Wasserstoff wären.
