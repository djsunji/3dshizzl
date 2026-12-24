# Reisekrankheit (Motion Sickness)

`motion-sickness/` (Seitentitel «Motion Sickness», auf Englisch) zeigt den Stoff Reisekrankheit aus 040 Human Performance: warum einem übel wird, wenn Auge und Ohr sich widersprechen, welche Bewegung und welcher Platz schlimm sind und was hilft. Sinnestäuschungen zeigt `orientierung/`. Reiter Lessons · Conflict · Cabin · Flight · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/motion-sickness](https://djsunji.github.io/3dshizzl/motion-sickness/)

- 21 Lektionen in fünf Gruppen (Three signals in your head, Which motion, which seat, Symptoms, What helps, Your turn), je mit Erklärung, «Exam tip» und Frage
- Reiter Conflict: ein durchsichtiger Mensch liest, schliesst die Augen, schaut hinaus, fliegt selbst, sitzt im Simulator oder nickt in der Kurve. Dahinter laufen vier Bänder: was die Augen melden, was das Innenohr meldet, was das Hirn erwartet und der Unterschied. Umschalten auf angepasst, dazu drei Studien als Menschen in Reihen
- Reiter Cabin: 184 Fluggäste im aufgeschnittenen A321neo, jeder mit eigener Empfindlichkeit und einer Scheibe über dem Kopf. Frequenz, Stärke, Zeit und Blick einstellen, Säulen je Reihe, Sitzplan von oben, Kurve über die Frequenz
- Reiter Flight: Du bist Fluglehrer in der Cessna 172. Sechs Abschnitte, sechs mögliche Entscheide, danach das Urteil
- Reiter Practice: 24 Prüfungsfragen

## Rechnung

Der Anteil der Menschen, die erbrechen, folgt dem Modell von McCauley und anderen (1976) aus Frequenz, Beschleunigung und Zeit. Das Beispiel aus dem Bericht (0.25 Hz, 0.21 g, 60 min) ergibt 46 %. Die Situation (lesen, hinausschauen, selbst fliegen) verkleinert die Beschleunigung mit einem Faktor. Vorn und hinten im Flugzeug kommt der Hebel zum Schwerpunkt dazu.

## Bauen

Die Quellen liegen in `motion-sickness/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Modell, Signale, Flugstunde, Zahlen und Fragen, auch mit `node` prüfbar; `10-basis.js`; `30-kopf.js` Mensch mit Innenohr, Magen und Bändern; `35-kabine.js` Fluggäste, Säulen, Simulator; `40-flug.js` Cessna mit Schüler und Lehrer; `45-studien.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Anzeigen, Bedienung).

```sh
node motion-sickness/src/build.js
node motion-sickness/src/pruefen.js
```

`build.js` holt die Bühne und die Kabinenmenschen aus `turbulence-cabin/`, den A321neo aus `a321neo/src/a321-auszug.js`, die Cessna aus `instrumente/src/c172-auszug.js`, ihre Instrumente aus `notlandung/`, die durchsichtigen Menschen und die Volumenwolken aus `gemeinsam/`. Nach Änderungen dort neu bauen. `window.MSICK` dient automatischen Prüfungen.

## Quellen

- McCauley, Royal, Wylie, O'Hanlon und Mackie 1976 (DTIC ADA024709): Modell, schlimmste Frequenz, Gewöhnung über fünf Tage
- Kennedy, Graybiel und andere (NASA NTRS 19650024320): Sturm auf dem Nordatlantik mit und ohne Gleichgewichtsorgan
- DTIC ADA106377: Luftkrankheit bei 92 Flugschülern der US Navy
- Programm der kanadischen Luftwaffe 1992 (PubMed 1360796), Lucertini und andere 2013 (PubMed 24279235): Training gegen Luftkrankheit
- CDC Yellow Book, Motion Sickness: Alter, Geschlecht, Platz, Medikamente
- DTIC ADA434495: Simulatorkrankheit bei Fluglehrern und Schülern
- FAA, Pilot's Handbook of Aeronautical Knowledge, Kapitel 17; EASA MED.A.020: Vorgehen im Flug, Medikamente

## Hinweis

Lernmodell, kein medizinischer Rat und nicht für den Flugbetrieb. Lehrwerte sind: die Faktoren der Situationen, der Hebel zum Schwerpunkt, die Grenzen der Stufen, die Empfindlichkeit der einzelnen Fluggäste und der Verlauf der Flugstunde. Das Modell stammt aus Versuchen mit jungen Männern in einer Kabine ohne Fenster, die sich auf und ab bewegte. Das Innenohr ist rund fünfmal zu gross gezeichnet. Nicht geprüft: echtes Handy, Bildrate auf einer echten Grafikkarte.
