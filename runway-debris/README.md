# Fremdkörper auf der Piste (Runway Debris, FOD)

`runway-debris/` (auf Englisch) zeigt, was ein Metallstreifen auf der Piste anrichten kann und wie man ihn findet, für die Fächer 010 Air Law und 070 Operational Procedures (Dejan, 24.12.2026). Reiter Lessons · Accident · Damage · Sweep · Decide · Info. Vögel und Wildtiere stehen in `vogelschlag/`, der Startabbruch in `rejected-takeoff/`, das Fahrwerk in `fahrwerk/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/runway-debris](https://djsunji.github.io/3dshizzl/runway-debris/)

- Reiter Accident: der Start der Concorde am 25. Juli 2000 in Paris, mit Zeiten, Orten und Geschwindigkeiten aus dem Unfallbericht. In Zeitlupe rollt Rad 2 über den Titanstreifen, ein Reifenstück von 4,5 kg trifft den Flügel, die Druckwelle läuft durch den Tank 5. Dazu die Piste nach dem Unfall mit den Fundorten
- Reiter Damage: ein einzelnes Rad rollt über acht Gegenstände, mit vier Geschwindigkeiten und zwei Arten von Reifen. Vor dem Triebwerk der A321neo zeigt ein roter Halbkreis, wie weit der Sog reicht
- Reiter Sweep: 13 Gegenstände auf 4200 m, gesucht mit Kontrollauto (Tempo, eine oder zwei Fahrten), Auto mit Radar, festem Radar oder Kameras. Ein Streifen fällt erst während der Suche. Danach räumen Magnetbalken, Kehrmaschine, Matte oder Hand
- Reiter Decide: acht Fälle für Pilot, Tower und Flugplatz, je drei Antworten mit Begründung
- 22 Lektionen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Löschfahrzeuge der Übung kommen aus `feuerwehr/`: nach Änderungen dort hier neu bauen.

Die Quellen liegen in `runway-debris/src/`: `page.html`, `base.css` und `js/` (`05-fod.js` Startlauf, Reifen, Sog, Suche, Räumen und Übungsfälle, auch mit `node` prüfbar; `10-basis.js` Zustand; `22-belag.js` Asphalt, Farbe und Gummiabrieb aus der Nähe, Grashalme; `30-objekte.js` Flugzeuge; `33-teile.js` Gegenstände und Rad mit platzendem Reifen; `34-fahrzeuge.js` Kontrollauto und Kehrmaschine; `35-bild.js` Tank, Treibstoff, Feuer und Feuerschein, Flügelstück, Sog, Radar, Kameras, Blick aus dem Sitz; `40-ablauf.js`; `50-anzeige.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Bedienung).

```sh
node runway-debris/src/build.js
node runway-debris/src/pruefen.js
```

`build.js` fügt alles zu `runway-debris/index.html` zusammen. Es nimmt Rahmen, Volumenwolken und die Concorde aus `gemeinsam/` und `concorde/`, Landschaft und Flughafen aus `startschub/`, Flammen und Rauch aus `triebwerksstart/` und die A321neo aus `a321neo/`. Farben und die längere Piste stimmt `build.js` für dieses Modell ab (Liste `FEIN`). Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.FOD3D`; `window.FOD3D_HOLD = true` vor dem Laden hält die Schleife an.

## Hinweis

Lernmodell, nicht für den Flugbetrieb oder den Betrieb eines Flugplatzes. Der Startlauf folgt dem Bericht der BEA (f-sc000725a) und den «Lessons Learned» der FAA. Lehrwerte sind: wie leicht ein Gegenstand einen Reifen aufschneidet, die Grösse der Stücke eines neueren Reifens, die Reichweite des Sogs, wer was findet und welches Gerät was aufnimmt. Der Flughafen ist erfunden, die Lackierung ist nicht die des Betreibers, und das Flugzeug, das den Streifen verlor, ist nicht zu sehen. Kleine Teile, Fahrzeuge und Flugzeuge sind in einigen Ansichten grösser gezeichnet. Regeln nach ADR.OPS.B.015 und B.016, Angaben zu Suche und Räumen nach FAA AC 150/5210-24 und AC 150/5220-24.
