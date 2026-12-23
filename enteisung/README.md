# Enteisung am Boden und Holdover-Zeit (De-icing Fluids & Holdover Time)

`enteisung/` (Seitentitel «De-icing Fluids & Holdover Time», auf Englisch) zeigt, wie ein Flugzeug am Boden enteist und geschützt wird und wie lange der Schutz hält, für das Fach 070 Operational Procedures (Dejan, 23.12.2026). Reiter Lessons · Treatment · Fluids · Holdover · Practice. Die Vereisung im Flug steht in [`vereisung/`](../vereisung/).

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/enteisung](https://djsunji.github.io/3dshizzl/enteisung/)

- Reiter Treatment: vier Enteisungsfahrzeuge behandeln eine A321neo, in zwei Schritten oder in einem, dazu zwei Fehler (zweiter Schritt zu spät, eine Seite vergessen). Kameras am Flügel, am Leitwerk, im Korb, an der Nase und von oben
- Reiter Fluids: vier Testplatten mit Type I bis IV oder mit Mischungen, ein Schnitt durch den Flüssigkeitsfilm mit steigendem Gefrierpunkt, der Startlauf mit A321neo und Cessna 172, der kalte Flügel mit Klareis und die gefrorenen Rückstände vor dem Höhenruder
- Reiter Holdover: Flüssigkeit, Mischung, Temperatur, Wetter, Metall oder Verbundwerkstoff und Klappenstellung wählen. Die Seite liest die Tabelle, rechnet die Uhrzeiten aus und zeigt, wie der Film auf dem wartenden Flugzeug versagt
- Reiter Practice: zwölf Lagen mit je drei Antworten
- 25 Lektionen in sechs Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `enteisung/src/`: `page.html` und `js/` (`05-rechnen.js` Tabellen, Zeiten, Film und Abläufe, auch mit `node` prüfbar; `10-basis.js` Zustand; `15-nebel.js` Sprühnebel und Dampf als Volumen; `30-flugzeug.js` Flugzeuge; `35-film.js` Schnee, Reif und Flüssigkeit auf den Flächen, Niederschlag; `40-platz.js` Enteisungsplatz und Fahrzeuge; `45-labor.js` Testplatten, Schnitt durch den Film, Ruderspalt, Kabinenfenster; `50-ablauf.js` Abläufe, Wetter und Licht; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras und Bedienung).

```
node enteisung/src/build.js
node enteisung/src/pruefen.js
```

`build.js` fügt alles zu `enteisung/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/`, die Flugzeuge aus `a321neo/` und `cessna-172/`, Welt und Menschen aus `unfall/src/` sowie Teile aus `lufttuechtigkeit/src/` und `feuerwehr/src/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.DEICE`, `window.ICE_STOP` hält die Bildschleife an.

## Quellen

- FAA, Holdover Tables Winter 2026-2027: alle Zeiten im Modell. Type II und IV nach den allgemeinen Tabellen, Type III nach der Tabelle eines einzelnen Produkts (AeroClear MAX, niedrige Geschwindigkeit)
- FAA, General Information zu diesen Tabellen: 60 °C an der Düse, Puffer 10 °C und 7 °C, LOUT, Beginn der Zeit mit dem letzten Schritt, 76 % mit ausgefahrenen Klappen, Kontrolle höchstens 5 Minuten vor dem Start
- EASA SIB 2008-29 (Code, Kontrollen, drei Minuten zwischen den Schritten, Rückstände), SIB 2017-11 und SIB 2025-09 (Zeichen des Versagens)
- NASA, A Pilot's Guide to Ground Icing: Geschwindigkeiten, ab denen die Flüssigkeiten abfliessen
- Zwischenfall einer BAe 146 bei Frankfurt am 12.3.2005 (SKYbrary)

## Eigene Annahmen

- Der Verlauf des Versagens, der Gefrierpunkt im Film, das Abfliessen beim Start, die Temperaturen im kalten Tank und der gefrorene Spalt sind Lehrwerte
- Film und Schnee sind dicker gezeichnet, als sie sind. Der Zeitplan auf dem Platz, der Platz selbst und die Fahrzeuge sind erfunden
- Die Farben der Flüssigkeiten, die Werte 30 % Auftrieb und 40 % Widerstand sowie die Angaben zum Unfall in New York vom 22.3.1992 stammen aus Allgemeinwissen und wurden nicht an der Originalquelle nachgelesen

Schematisches Lernmodell, nicht für operative Zwecke. Im Betrieb gelten die aktuellen Tabellen und die Handbücher des Betreibers.
