# Heliport Design: Flächen, Markierungen und Lichter (Heliport Design)

`heliport/` (Seitentitel «Heliport Design», auf Englisch) zeigt für das Fach 010 Air Law, wie ein Heliport nach ICAO Anhang 14 Band II gebaut ist, am Boden und auf dem Spitaldach (Dejan, 23.12.2026). Reiter Lessons · Design · Obstacles · Practice. Flugplätze für Flugzeuge stehen in `flugplatz/`, Helidecks auf See in `offshore-hoist/`, die Leistungsklassen in `helikopter-leistung/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/heliport](https://djsunji.github.io/3dshizzl/heliport/)

- D-Wert von vier echten Hubschraubern (R44, H125, H145, UH-60L): alle Flächen, Markierungen und Lichter wachsen mit
- FATO, Sicherheitsfläche, Seitenneigung 45°, TLOF, Leistungsklasse 1 mit Startabbruchstrecke, Standplätze und Rollwege, Abstand zur Piste
- Anflug- und Abflugflächen mit den Neigungskategorien A, B und C, Tag und Nacht, Winkel zwischen zwei Flächen, Kurvenanflug, Übergangsfläche
- Kran, Mast, Haus oder Baum gegen die Fläche prüfen, auch durch Antippen im Schnittbild
- H, Spitalkreuz, gelber Kreis, Masse und D-Wert, Zielpunkt, Windsack
- Nacht: Leuchtfeuer mit Morse H, Anflugbefeuerung, FATO weiss, TLOF grün, HAPI mit vier Signalen
- Spitaldach mit Fangnetz, FATO über die Dachkante hinaus, Hochhaus unter der Abflugfläche, Nachtflug aus Pilotensicht
- 28 Lektionen in fünf Gruppen; Übung «Find the fault» (acht eingebaute Fehler), Regeln und Rechnen mit Zufallswerten

## Bauen

Die Quellen liegen in `heliport/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `22-boden.glsl` Bodenbild; `28-anlage.js` Hangar, Dorf, Windsack, Hindernisse; `30-heli.js`; `32-flaechen.js`; `34-marken.js`; `36-lichter.js`; `38-schilder.js`; `50-diagramme.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras und Bedienung).

```sh
node heliport/src/build.js
node heliport/src/pruefen.js
```

`build.js` fügt alles zu `heliport/index.html` zusammen. Szene, Gelände, Spital, Bäume und Wolken kommen aus `helikopter-leistung/src/js/`, das Naturbild aus `circling/src/js/24-natur.js`, Rahmen und Volumenwolken aus `gemeinsam/`. Die Hubschrauber schneidet `gemeinsam/heli-auszug.js` aus den Quellen von `r44/`, `h125/`, `h145/` und `uh-60/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.HELIPORT`: `window.HELIPORT_STOP = true` vor dem Laden hält die Schleife an, `HELIPORT.advance(s)` und `HELIPORT.render(now, dt)` rechnen und zeichnen ein Bild.

## Hinweis

Lernmodell, nicht für Planung oder Flugbetrieb. Masse und Regeln nach ICAO Anhang 14 Band II (5. Ausgabe) und EASA CS-HPT-DSN, HAPI ergänzt mit Unterlagen der französischen STAC; massgebend ist die jeweils gültige Ausgabe. Nicht an der Quelle nachgeprüft sind die Masse des H (3 × 1.8 m, Strich 0.4 m), das Spitalkreuz von 9 m und die Zuordnung der Neigungskategorien A, B und C zu den Leistungsklassen 1, 3 und 2. D-Werte und Massen der Hubschrauber sind gerundete Herstellerwerte.

Lehrwerte sind: Startabbruchstrecke 120 m, Anflugwinkel, Flugwege und Geschwindigkeiten sowie der zeitliche Abstand der Blitze des Leuchtfeuers. Der Heliport Waldau und das Spital sind erfunden. Flächen und HAPI-Sektoren sind sichtbar gemacht, in Wirklichkeit sieht man sie nicht. Aus der Ferne sind Hubschrauber und Lampen grösser gezeichnet, damit man sie erkennt. In der Pilotensicht ist die Kabine ausgeblendet. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
