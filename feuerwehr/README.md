# Flughafenfeuerwehr (Rescue & Fire Fighting)

`feuerwehr/` (Seitentitel «Rescue & Fire Fighting», auf Englisch) zeigt den Rettungs- und Feuerwehrdienst am Flughafen für die Fächer 010 Air Law und 070 Operational Procedures: Eingreifzeit, Kategorien, Löschmittel, heisse Bremsen und Handzeichen (Dejan, 22.12.2026). Reiter Lessons · Response · Category · Agents · Signals. Rauch in der Kabine und die Räumung selbst stehen in `notfall/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/feuerwehr](https://djsunji.github.io/3dshizzl/feuerwehr/)

- Reiter Response: Eine A321neo brennt auf der Piste, zwei Löschfahrzeuge rücken aus. Lage der Wache, Unfallort, Zeit bis zum Ausrücken, Nebel, Schnee und Wind sind wählbar. Die Uhr läuft vom ersten Alarm bis zum ersten Schaum, dazu die Kurve der Eingreifzeit über der ganzen Piste mit 2 und 3 Minuten
- Reiter Category: sechs echte Flugzeuge von der Cessna 172 bis zum A380 mit Länge, Rumpfbreite, kritischer Fläche, Wassermenge als Würfel in wahrer Grösse und Fahrzeugen. Dazu weniger als 700 Bewegungen, reine Frachtflüge und die Frage, welche Kategorie ein Flug am Ziel oder Ausweichplatz braucht
- Reiter Agents: Wanne mit Kerosin auf Wasser, im Schnitt sichtbar. Schaum, Pulver, beides, CO₂ oder Wasserstrahl. Dazu die heisse oder brennende Bremse mit sicheren und gefährlichen Sektoren
- Reiter Signals: vier Handzeichen der Feuerwehr an die Piloten, auch als Übung
- 22 Lektionen in sechs Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `feuerwehr/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Kategorie, Wassermengen, Fahrt, Löschen, Bremstemperatur, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bild, Himmel, Volumen für Feuer, Rauch, Pulver, Nebel und Wolken; `25-welt.js` Flugplatz, Bäume, Strahlen, Schaumteppich; `26-fahrzeug.js` Löschfahrzeug; `27-wache.js` Feuerwache; `30-flugzeug.js` A321neo mit Rutschen, Flotte, Menschen; `40-ablauf.js` Abläufe und Schilder; `60-lektionen.js`; `70-start.js` Kameras, Grafiken, Bedienung).

```sh
node feuerwehr/src/build.js
node feuerwehr/src/pruefen.js
```

`build.js` holt die Flugzeuge aus ihren Ordnern und Rahmen und Volumenwolken aus `gemeinsam/`. `pruefen.js` prüft Rechnung, Regeln und die Zahlen in den Fragen ohne Browser. `window.RFF` dient automatischen Prüfungen.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Flugplatz, Wache und Löschfahrzeuge sind erfunden. Kategorien, Eingreifzeit und Regeln zu Bewegungen und Fracht nach EASA ADR.OPS.B.010 (AMC und GM), Mengen nach der Tabelle von ICAO Annex 14, Planungswerte nach ICAO Annex 6 (gelesen in CAAS AC 121-2-8), Handzeichen nach IFALPA, Bremsbrände nach SKYbrary. Lehrwerte sind: Wachstum des Feuers, Ausbreitung des Schaums, Zeit bis zum Ausrücken, Fahrleistung, Bremstemperaturen und die Breite der Sektoren. Nebel ist dünner gezeichnet als in Wirklichkeit. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
