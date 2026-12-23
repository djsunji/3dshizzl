# Funkausfall (Lost Communications)

`funkausfall/` (Seitentitel «Lost Communications», auf Englisch) zeigt das Verfahren bei Funkausfall aus 010 Air Law: Route, Höhe, Zeiten, Transponder und Lichtsignale. Eine A321neo fliegt in Wolken von Süden über die Alpen nach Zürich und verliert um 10:02 den Funk (Dejan, 23.12.2026, Nummer 4 der 20 Vorschläge). Reiter Lessons · Flight · Signals · Practice. Funkphrasen kommen nicht vor, dafür gibt es den Funktrainer. Das Abfangen durch Militärflugzeuge steht in `vorflug/`, der Datenlink in `datalink/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/funkausfall](https://djsunji.github.io/3dshizzl/funkausfall/)

- Karte mit echtem Gelände: Flugweg in der Farbe der Regel, die gerade gilt, Mindesthöhen als Stufen über den Bergen, Funkstrecken in beide Richtungen (grün, rot gestrichelt), Warteschleife, Anflug
- Diagramm der Höhe über der Zeit mit letzter zugewiesener Höhe, Mindesthöhe, Flugplan, den 20 oder 7 Minuten, ETA oder EAT und dem Landefenster; Antippen springt zur Zeit
- Bildschirm der Flugsicherung mit Code 7600 oder 7601 und IDENT
- Dazu: IFR in Sichtbedingungen mit Landung in Malpensa, Abflug mit und ohne Funkausfallverfahren auf der SID-Karte, Cessna 172 nach VFR, Radarvektor, direkte Freigabe, Schutzraum der Flugsicherung
- Flugplatz mit elf Lichtsignalen in der Luft und am Boden, Tag und Nacht, aus Cockpit, Turm und von hinten, mit Bestätigung (Flügelwackeln, Querruder, Landescheinwerfer)
- 25 Lektionen in acht Gruppen, je mit Watch, Try it, «Exam tip» und Frage; Übung mit 24 Fragen, Rechenaufgaben mit neuen Zahlen und Lichtsignalen als Szene

## Bauen

Die Quellen liegen in `funkausfall/src/`: `page.html`, `base.css`, `js/` (`05-rechnen.js` Flüge, Mindesthöhen, Lichtsignale und Fragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `25-gelaende.js`; `30-objekte.js` Flugzeuge, Zentralen, Flugweg, Funkstrecken; `35-wolken.js` Volumenwolken; `38-verkehr.js` Schutzraum und Verkehr; `40-anzeige.js` Diagramm und Radarbild; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras und Bedienung) und `platz/40-platz.js` (Flugplatz).

```sh
node funkausfall/src/build.js
node funkausfall/src/pruefen.js
```

`build.js` fügt alles zu `funkausfall/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/`, den Flugplatz aus `rollen/src/js/`, dazu A321neo und Cessna 172. Beim Öffnen lädt die Seite `alpen-data.js` und `alpen-bild.webp` aus `mindesthoehen/`. Für automatische Prüfungen gibt es `window.LOST`; `window.LOST_STOP = true` vor dem Laden hält die Schleife an.

## Quellen und Hinweis

- SERA.14083 in der Fassung der [Durchführungsverordnung (EU) 2024/404](https://eur-lex.europa.eu/eli/reg_impl/2024/404/oj/eng), anwendbar seit 1. Mai 2025: 20 Minuten, Code 7601, EAT oder ETA, 30 Minuten. Lichtsignale nach SERA Anhang 1
- 7 Minuten mit und 20 Minuten ohne Überwachung nach ICAO Annex 2, 3.6.5.2.2 (nachgelesen auf [code7700.com](https://code7700.com/lost_communications.htm), nicht im Annex selbst)
- Schweiz: Ein NOTAM von 2025 meldete Code 7601 als noch nicht eingeführt. Der heutige Stand ist nicht geprüft, die Seite verweist auf das AIP

Lernmodell, nicht für die Navigation. Strecke, Punkte, Höhen, Zeiten und das Verfahren auf der Abflugkarte sind Beispiele, die Mindesthöhen sind aus dem Gelände gerechnet (5 NM auf jeder Seite, 1,000 oder 2,000 ft Abstand). Höhen sind 1,8-fach überhöht, Flugzeuge und Gebäude auf der Karte vergrössert. Der Flugplatz ist ein Modellplatz mit Piste 27. Enthält veränderte Copernicus-Sentinel-Daten 2025/2026.
