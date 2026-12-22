# Gefahrgut im Frachtraum (Dangerous Goods in the Cargo Hold)

`gefahrgut/` (Seitentitel «Dangerous Goods in the Cargo Hold», auf Englisch) zeigt das Lernziel 071.02.12 Transport of dangerous goods by air (Fach 070 Operational Procedures) am A321neo am Stand: Rumpf aufgeschnitten, Fluggäste in der Kabine, vorderer Frachtraum mit den Containern 11–15, hinterer mit 31–35 und Bulk 51 (Frachtraum-Klasse C), eigene durchsichtige LD3-45-Container. Reiter Lessons · Labels · Loading · NOTOC · Incidents.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/gefahrgut](https://djsunji.github.io/3dshizzl/gefahrgut/)

- Reiter Labels: alle 19 Gefahrzettel der Klassen 1 bis 9 (mit 1.4S, 7 I/II/III und 9A Lithium) und 4 Handhabungszeichen (Cargo Aircraft Only, Lithium-Batterie-Zeichen, Pfeile, «Keep away from heat») als Kisten in einem Regal neben dem Flugzeug; antippen fährt heran und erklärt Klasse, Gefahr und Beispiele
- Reiter Loading: neun Sendungen (Farbe UN 1263, Calciumnitrat UN 1454, Salzsäure UN 1789, Pflanzenschutzmittel UN 2810, Spraydosen UN 1950, Patronen UN 0012, Trockeneis UN 1845, radioaktiver Stoff UN 2915 mit TI 2.6, Lithium-Ionen-Batterien UN 3480 nur Frachtflugzeug), dazu frischer Fisch und ein Hund. Jede Sendung einem Container zuweisen oder ausladen; der Plan wird sofort geprüft. Der Entwurf hat fünf Fehler (CAO im Passagierflug, Klasse 3 neben 5.1, Gift neben Lebensmitteln, Trockeneis beim Tier, radioaktiv zu nahe an der Kabine), der korrigierte Plan keinen. Abnahme-Checkliste und Auszug aus der Gefahrgutliste (Mengen Passagier- und Frachtflugzeug)
- Radioaktive Stoffe: TI-Summe, Mindestabstand zur Kabine nach Tabelle (z. B. 2.6 → 0.70 m) und der echte Abstand im Container (am Boden 0.97 m, oben 0.57 m) als rote Zone im Bild
- Reiter NOTOC: Formular mit UN-Nummer, Klasse, Verpackungsgruppe, Menge, Drill code und Position, unterschreiben; Frachtraum-Klassen A bis F
- Reiter Incidents: auslaufende Säure beim Verladen, Rauch im vorderen Frachtraum im Flug (Zeitleiste 90 s: Warnung, Masken, Löschmittel, Umleitung, Meldung an ATC, Landung, Feuerwehr) und eine Gaskartusche im aufgegebenen Koffer
- 19 Lektionen in vier Gruppen (The rules, Classes and labels, Acceptance and loading, Information and emergencies), je mit Erklärung, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `gefahrgut/src/`: `page.html`, `base.css` und `js/` (`05-daten.js` Klassen, Sendungen, Container, Pläne, Prüfregeln, Abstände, NOTOC; `10-basis.js`; `15-etiketten.js` zeichnet die Gefahrzettel; `20-szene.js` Vorfeld; `30-flugzeug.js` Container, Pakete, Regal, Rauch, Leck, Koffer; `60-lektionen.js`; `70-start.js` Ansichten, Zeitleiste, Reiter, Bedienung).

```sh
node gefahrgut/src/build.js
```

holt den A321neo mit Kabine und Frachträumen aus `a321neo/src/a321-auszug.js` (`{ kabine: true }`).

```sh
node gefahrgut/src/pruefen.js
```

prüft Pläne, Trennregeln, Abstände und die Zahlen in den Fragen ohne Browser.

## Hinweis

Lernmodell, nicht für das Verladen von Gefahrgut. Grundlage ICAO Annex 18, Technical Instructions (Doc 9284) und Air OPS Part-SPA.DG; die Trenntabelle ist auf die Kernpaare verkürzt, Verpackungsanweisungen und Mengen sind Beispiele. Abstände für radioaktive Stoffe nach der Tabelle für Passagierflugzeuge (TI-Summe → Meter), Höhen im Container vereinfacht. Flug, Sendungen und Frachtbriefnummern sind erfunden, das Flugzeug fliegt in ATPLReady-Farben. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
