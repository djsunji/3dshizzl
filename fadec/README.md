# Triebwerksregelung und FADEC (Engine Control & FADEC)

`fadec/` (Seitentitel «Engine Control & FADEC», auf Englisch) zeigt den Weg vom Schubhebel über den Rechner bis zur Einspritzdüse, aufgeschnitten und in Funktion, für das Fach 021 Airframe & Systems (Dejan, 23.12.2026). Reiter Lessons · Engine · Fuel · FADEC · Thrust. Das Anlassen und die Störungen des Triebwerks stehen in `triebwerksstart/`, Flex und Derate in `startschub/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/fadec](https://djsunji.github.io/3dshizzl/fadec/)

- Den Schubhebel unten rechts im Bild bewegen: Das Triebwerk rechnet mit und folgt in jedem Teil
- Reiter Engine: LEAP-1A des A321neo mit Signalwegen und Treibstoff; Luft im Verdichter mit Pumpen, Flammabriss, Leitschaufeln und Abblaseventil; Kurve mit Pumpgrenze, Beschleunigungs- und Verzögerungsgrenze
- Reiter Fuel: hydromechanischer Regler mit Fliehgewichten, Drehzahlfeder und beweglichem Anschlag (Ps3); Zumesseinheit mit Zahnradpumpe, Zumessventil, Umlaufventil, Drehmomentmotor mit zwei Spulen und Absperrventil, dazu klemmende und davonlaufende Ventile
- Reiter FADEC: beide Kanäle mit Gebern, Querverbindung, eigenem Generator und Kenndaten; zwölf Störungen zum Ausprobieren
- Reiter Thrust: Schubhebel mit Rasten, Anzeige im Cockpit, Autothrust nach Airbus und Boeing, Alpha Floor, Durchstarten aus zwei Leerläufen, Aussentemperatur
- 26 Lektionen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `fadec/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Triebwerk, Regler, Kanäle und Schubstufen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js`, `25-formen.js`, `28-bauteile.js`, `29-optik.js`, `35-flammen.js` Licht, Formen und Flammen aus `brandschutz/`; `30-schnitt.js` Schnittgehäuse, Spulen und Signalleitungen; `40-regler.js`; `45-zumessung.js`; `50-rechner.js`; `55-triebwerk.js`; `57-hebel.js`; `60-lektionen.js`; `70-start.js` Ansichten, Beschriftungen, Bedienung).

```sh
node fadec/src/build.js
node fadec/src/pruefen.js
```

`build.js` fügt alles zu `fadec/index.html` zusammen, nimmt den Rahmen aus `gemeinsam/` und das Triebwerk aus `a321neo/leap1a-geo.js`. Für automatische Prüfungen gibt es `window.FADEC3D`: `FADEC3D.hold(true)` hält die Schleife an, `FADEC3D.step(dt, n)` rechnet weiter.

## Quellen

- EASA AMC 20-3B: Verlust der Schubregelung höchstens rund einmal in 100 000 Triebwerksstunden, eigene Stromquelle, Einzelfehler
- EASA-Kennblatt E.110 (LEAP-1A): N1 101 %, N2 116,5 %, EGT 1060 °C
- 14 CFR 33.73 (15 auf 95 % Schub in 5 s) und 25.119 (Schub nach 8 s)
- CFM56-Schulungsunterlage (CTC-045): Kanalwechsel beim Start, Querverbindung, Generator ab rund 10 % N2
- Untersuchungsbericht des Hong Kong CAD zu Cathay Pacific 780 (13.4.2010); Angaben zum Unfall der A400M in Sevilla (9.5.2015)

## Hinweis

Lernmodell, nicht für Flugbetrieb oder Unterhalt. Der Regler und das Innere der Geräte sind typische Bauarten, vereinfacht und nicht im gleichen Massstab. Lehrwerte sind: Treibstoffmengen, Pump- und Abrissgrenzen, Winkel der Leitschaufeln, N1 der Schubstufen, Leerlauf im Anflug, Auslösen des Überdrehschutzes bei 111 % N2 und der Schubverlust über 30 °C. Wohin das Zumessventil ohne Strom fährt (kleinste Menge oder zu), hängt vom Triebwerk ab; das Modell zeigt die kleinste Menge.
