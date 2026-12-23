# Ausfall eines Piloten (Pilot Incapacitation)

`incapacitation/` (Seitentitel «Pilot Incapacitation», auf Englisch) zeigt für die Fächer 040 Human Performance und 070 Operational Procedures, was passiert, wenn einer der beiden Piloten ausfällt: erkennen, übernehmen, sichern, landen (Dejan, Vorschlagsliste vom 23.12.2026, Nummer 5). Krankheiten und Lebensmittelvergiftung im Einzelnen zeigt `gesundheit/`, die Teamarbeit `crm-tem/`. Reiter Lessons · Detect · Handle · Alone · Risk · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/incapacitation](https://djsunji.github.io/3dshizzl/incapacitation/)

- Cockpit des A321neo mit zwei Piloten mit Gelenken: stiller Ausfall mit offenen Augen, Zusammenbruch auf den Sidestick, Krampfanfall. Von vorn, vom Klappsitz, aus dem anderen Pilotensitz, zur Tür und von aussen.
- Der Flug rechnet mit: Start, Steigflug, Reiseflug und Anflug, mit Höhe oder Fahrt des Ausfalls und vier Arten, wie der andere Pilot reagiert. Die Bahn ist rot, solange niemand steuert.
- Regel der zwei Rufe: Standardrufe als Gesundheitsprüfung, zwei Rufe ohne Antwort, ein Ruf bei grosser Abweichung.
- «Catch it yourself»: zufälliger Anflug, im richtigen Moment «I have control» drücken.
- Handle: acht Handlungen in einer Reihenfolge, die funktioniert. Die Kabinenbesatzung zieht den Captain zurück, verriegelt den Gurt und schiebt den Sitz nach hinten.
- Alone: der Flug vom 17. Februar 2024 (A321, Frankfurt–Sevilla) nach den Zeiten des Berichts, daneben der gleiche Fall mit einer zweiten Person im Cockpit.
- Risk: 1,000 Würfel für die 1-%-Regel, mit Reglern für Risiko, Flugdauer und zweiten Piloten.
- 21 Lektionen in sechs Gruppen und Übungsfragen nach Thema. Wolken als Volumenwolken.

## Bauen

Die Quellen liegen in `incapacitation/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Flug, Rufe, Übernahme, Handlungen, 1-%-Regel und Fragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-flugzeug.js` A321neo, Cockpit, bewegliche Sitze und Tür, Menschen; `40-ablauf.js` Haltung der Menschen, Bahnen, Würfel; `45-anzeige.js` PFD und Kurven; `60-lektionen.js`; `65-uebung.js` Fragen, Trainer, Handlungen; `70-start.js`). `build.js` holt Landschaft, Flugplatz und Wolken aus `stabilised-approach/src/js/`, dazu die A321neo mit Kabine, `gemeinsam/volumenwolken.js`, `gemeinsam/glasmensch.js` und den Rahmen.

Die Menschen sind durchsichtig wie in den Modellen zu Human Performance (`gemeinsam/glasmensch.js`): Gehirn, Augen, Herz, Lunge und Adern sind sichtbar. Beim ausgefallenen Piloten verblasst das Gehirn, und der Puls ändert sich mit dem Zustand.

```sh
node incapacitation/src/build.js
node incapacitation/src/pruefen.js
```

baut `incapacitation/index.html` und prüft den Rechenkern (rund 850,000 Einzelprüfungen: Ausfälle in jeder Phase mit jeder Reaktion, Rufe, Trainer, Reihenfolge der Handlungen, Uhrzeiten vom 17.2.2024, 1-%-Regel, Fragen, Knöpfe der Lektionen). Im Browser steht `window.INCAP` für Tests bereit.

## Hinweis

Lernmodell, nicht für den Betrieb. Es gilt immer das Operations Manual des Betreibers. Quellen:

- Flug vom 17.2.2024: Bericht CIAIAC IN-001/2024.
- Zwei Personen im Cockpit: [EASA SIB 2016-09R1](https://ad.easa.europa.eu/blob/EASA_SIB_2016_09R1.pdf/SIB_2016-09R1_1) vom 18.5.2026, eine Empfehlung.
- Häufigkeit in Australien und Ursachen: [ATSB](https://www.atsb.gov.au/node/2285). Umfrage unter rund 6,300 Piloten: [EASA, Bericht D-5 (2024)](https://www.easa.europa.eu/en/downloads/140599/en).
- Regel der zwei Rufe und Ablauf im Cockpit: Flight Safety Foundation und [Transport Canada TP 11629](https://tc.canada.ca/node/25228).
- 1-%-Regel: [ICAO-Unterlagen](https://www.icao.int/SAM/Documents/2009/MEDSEM/AVMED-%20Rule.pdf). Altersgrenzen: Part-FCL, FCL.065.
- Staines 1972: Bericht zum Unfall der BEA 548.

Lehrwerte sind Reaktionszeiten, Körperhaltung, Kräfte am Sidestick, Flugleistung und der Vergleich mit der zweiten Person. Flugplatz, Gelände und Personen sind erfunden. Der Ablauf an der Cockpittür zeigt nur, was im öffentlichen Bericht steht. In der Seitenansicht ist das Flugzeug grösser gezeichnet.
