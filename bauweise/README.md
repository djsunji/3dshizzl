# Wie ein Verkehrsflugzeug gebaut wird (How an Airliner Is Built)

`bauweise/` (Seitentitel «How an Airliner Is Built», auf Englisch) zeigt Spanten, Holme, Nieten und Verbundwerkstoffe Schicht für Schicht, für das Fach 021 Airframe & Systems (Dejan, 23.12.2026). Reiter Lessons · Aircraft · Wing · Joints · Materials. Lasten, Ermüdung und Risse stehen in `struktur/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/bauweise](https://djsunji.github.io/3dshizzl/bauweise/)

- Reiter Aircraft: A321neo in Sektionen und fünf Schritte der Endmontage, eingefärbt nach Herkunft, Primär- und Sekundärstruktur oder Werkstoff; Fachwerk, Schale und Halbschale mit Last und Delle; Rumpfsektion in acht Schritten vom Blech bis zur Verkleidung; Kohlefaserrumpf gewickelt (787) und aus vier Schalen (A350)
- Reiter Wing: Biegung mit und ohne Strebe (Cessna 172, A321neo), Flügelkasten in sechs Schritten mit Holmen, Rippen, Stringern, Haut, Dichtmasse und Treibstoff, fünf gefaltete Bleche unter gleicher Last
- Reiter Joints: Niet vom Bohren bis zum Schliesskopf, Senk- und Rundkopf, Blindniet, Titanbolzen und Schraube, Überlappstoss, Laschenstoss, Klebung und gefrästes Bauteil unter Zug
- Reiter Materials: Stahl, Titan, Aluminium und Kohlefaser bei gleicher Dicke, Festigkeit und Steifigkeit; Faser und Harz; Lagen in jeder Richtung mit Steifigkeitskurve; Autoklav; Sandwich; verborgener Schaden nach einem Schlag mit Ultraschall; Kontaktkorrosion
- 30 Lektionen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `bauweise/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Niet, Profile, Laminat, Sandwich, Biegung, Autoklav und Stösse, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js`, `28-bauteile.js` und `29-optik.js` Licht, Grundformen und Oberflächen aus `brandschutz/`; `30-halle.js` Montagehalle und Hilfen für Netze; `35-flugzeug.js` A321neo in Teilen und Cessna mit Biegeband; `40-rumpf.js`; `45-fluegel.js`; `50-niet.js`; `55-stoffe.js`; `60-lektionen.js`; `70-start.js` Ansichten, Beschriftungen, Bedienung).

```sh
node bauweise/src/build.js
node bauweise/src/pruefen.js
```

`build.js` fügt alles zu `bauweise/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/`, den A321neo aus `a321neo/` und die Cessna 172 aus `cessna-172/`. Nach Änderungen an diesen Flugzeugen neu bauen. Für automatische Prüfungen gibt es `window.BUILD3D`: `BUILD3D.hold(true)` hält die Schleife an, `BUILD3D.step(dt, n)` rechnet weiter.

## Quellen

- Airbus: Endmontage des ersten A321XLR in Hamburg (Reihenfolge der Stationen, über 3000 Nieten an der Rumpfnaht, rund 2400 am Flügel, Herkunft der Sektionen), «How an aircraft is built», Beiträge zu Metall und Verbundwerkstoff
- Airbus Safety First: Schäden an Verbundwerkstoffen (BVID, Delamination, Ultraschall)
- CompositesWorld: Rumpf der Boeing 787 (Wickeldorn, 50 % Verbundwerkstoff) und der A350 (vier Schalen, Kupfergitter)
- FAA: Aviation Maintenance Technician Handbook – Airframe (Nietregeln: Durchmesser 3 × Blechdicke, Schliesskopf 1,5 D × 0,5 D, Randabstand 2 D, Teilung 3 D)
- EASA-Lernziele 021 (Bauweisen, Verbindungen, Werkstoffe)

## Hinweis

Lernmodell, nicht für Unterhalt oder Flugbetrieb. Anzahl und Lage von Rippen, Stringern und Nieten sind vereinfacht, Farben dienen der Unterscheidung, Verformungen sind teils überhöht. Lehrwerte sind: Festigkeit und Steifigkeit der Werkstoffe, Laminatwerte, Härtezyklus (180 °C, 7 bar, 7 h), Biegemomente der Flügel (C172 rund 10,5 kNm ohne und 3 kNm mit Strebe), Schaden je Aufschlagenergie sowie die Verbundanteile von 777 und A380.
