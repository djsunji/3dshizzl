# Parallelpisten: zwei Anflüge nebeneinander (Parallel Runways)

`parallelpisten/` (Seitentitel «Parallel Runways», auf Englisch) zeigt für das Fach 010 Air Law, wie zwei parallele Pisten gleichzeitig benützt werden (Dejan, Vorschlagsliste vom 22.12.2026, Nummer 2). Schauplatz ist der erfundene Flugplatz Waldau aus `circling/` mit einer zweiten Piste: 27L im Süden, 27R im Norden. Das Modell ergänzt `verfahren/`, `staffelung/` und `wirbelschleppen/` und wiederholt deren Inhalt nicht. Reiter Lessons · Operate · Monitor · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/parallelpisten](https://djsunji.github.io/3dshizzl/parallelpisten/)

- Betriebsarten: unabhängige Anflüge, abhängige Anflüge, unabhängige Abflüge, getrennter Betrieb, dazu halb gemischt und gemischt.
- Der A321neo und der A350-900 aus dem Repo fliegen auf zwei ILS nebeneinander. Vektoren zum Endanflug, 1,000 ft oder 3 NM bis beide auf dem Localizer sind, Überschiessen beim Eindrehen.
- NOZ und NTZ am Boden und als Körper im Raum. Der A350 kommt vom Kurs ab, der A321neo bricht den Anflug ab (Break-out). Winkel, Reaktionszeit und Abstand einstellbar, der kleinste Abstand wird gerechnet.
- Pistenabstand 600 bis 2,000 m und versetzte Schwellen bis 600 m: Das Modell zeigt, welche Betriebsart noch erlaubt ist, mit Diagonalabstand 1.0, 1.5 oder 2.0 NM.
- Monitor: selbst am Bildschirm des Überwachungslotsen sitzen und den Break-out im richtigen Moment geben.
- 20 Lektionen in sechs Gruppen und 31 Übungsfragen. Wolken als Volumenwolken, auch von innen.
- Ansichten: Overview, Pair, Behind, Pilot, Traffic, Side, Map.

## Bauen

Die Quellen liegen in `parallelpisten/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Regeln, Flüge als Zeitreihen und Übungsfragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` bis `27-baeume.js` aus `circling/`, in `26-flugplatz.js` die zweite Piste; `30-objekte.js` Flugzeuge, Spuren und Abstandslinien; `32-zonen.js` NOZ und NTZ; `35-wolken.js`; `36-radar.js` Lotsenbildschirm; `60-lektionen.js`; `65-uebung.js` Fragen und Lotsen-Übung; `70-start.js`). `build.js` hängt die Flugzeuge, `gemeinsam/volumenwolken.js` und den Rahmen an.

```sh
node parallelpisten/src/build.js
node parallelpisten/src/pruefen.js
```

baut `parallelpisten/index.html` und prüft den Rechenkern (rund 4 Millionen Einzelprüfungen: Grenzwerte, Flüge in allen Betriebsarten, Abstände, Break-out nie unter 400 ft, Übungsfragen). Im Browser steht `window.PRW` für Tests bereit.

## Hinweis

Lernmodell, nicht für den Betrieb. Regeln nach ICAO Doc 9643 (2. Ausgabe), Doc 4444 Kapitel 6.7 und EASA ATS.TR.255. Doc 9643 nennt für abhängige Anflüge je nach Pistenabstand 1.0, 1.5 oder 2.0 NM; ältere Prüfungsfragen rechnen oft überall mit 2.0 NM (allgemeines Wissen, keine Quelle nachgeschlagen). Flugplatz, Gelände, Verfahren, Geschwindigkeiten und Kurvenflug sind Lehrwerte.
