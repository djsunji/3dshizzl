# Kreisel: Drift und Kippen (Gyro Drift & Topple)

`gyro-drift/` (Seitentitel «Gyro Drift & Topple», auf Englisch) zeigt für das Fach 022 Instrumentation, warum ein Kreisel wegwandert, obwohl er perfekt läuft (Dejan, 24.12.2026). Reiter Lessons · Wander · Topple · Inside · Practice. Die fertigen Anzeigen im Cockpit stehen in `instrumente/`, die Navigation nach Kurskreisel in hohen Breiten in `polar-grid/`, die elektronischen Kreisel in `ahrs/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/gyro-drift](https://djsunji.github.io/3dshizzl/gyro-drift/)

- Kreisel auf dem Ständer: Raumfestigkeit, Präzession, Drift und Kippen, echtes Wandern, Kardanverlust (gimbal lock)
- Erdkugel: ein Kreisel in Zürich vom Weltraum und vom Boden gesehen, sieben Kreisel auf einem Meridian (Sinus und Kosinus), Concorde trägt einen Kreisel nach Osten, Westen und Norden
- Reiter Wander: eigene Rechnung aus Erdrate, Transportfehler, Breitenmutter und echtem Wandern, der Kreisel auf der Erdkugel macht mit
- Geöffnete Geräte: Kurskreisel mit Breitenmutter, Horizont mit vier Pendelklappen in der Abluft, elektrischer Horizont mit Quecksilberschaltern und Drehmotoren
- Flüge mit echter Lage neben der Anzeige: Looping und Rolle in der Spitfire V, Beschleunigung, Vollkreis und Steilkurve in der Cessna 172, dazu der Blick auf den Kreisel im durchsichtigen Flugzeug
- 25 Lektionen in sechs Gruppen, je mit Watch, Try it, «Exam tip» und Frage. Practice stellt Aufgaben mit immer neuen Zahlen

## Bauen

Die Quellen liegen in `gyro-drift/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Wandern, freie Achse, Ständer, Flüge und Aufgaben, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-kreisel.js` Kreisel und Ständer; `40-erde.js`; `45-geraete.js`; `50-flug.js`; `55-ablauf.js`; `60-lektionen.js`; `70-start.js` Kameras und Bedienung).

```sh
node gyro-drift/src/build.js
node gyro-drift/src/pruefen.js
```

`build.js` fügt alles zu `gyro-drift/index.html` zusammen und nimmt Rahmen, Volumenwolken, Glasmensch und Concorde aus `gemeinsam/`, die Cessna 172 aus `cessna-172/` (mit `instrumente/src/c172-auszug.js`), die Spitfire V aus `fluegelformen/src/` und Bühne und Umland aus `unfall/src/`. Nach Änderungen dort neu bauen. Das Erdbild lädt die Seite aus `navigationsglobus/earth.webp`. Für automatische Prüfungen gibt es `window.GYRO`.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Grenzen und Fehler des Horizonts nach dem Handbuch AP 129 der Royal Air Force (60° Nicken, 110° Rollen, 10 bis 15 Minuten bis zur Aufrichtung), Aufrichtung mit 8° je Minute und Grenze des Kurskreisels von 55° nach gängigen Lehrtexten. Lehrwerte sind: Kräfte am Ständer, Grösse des echten Wanderns, Flugprofile und das Taumeln an den Anschlägen. Die Erde ist eine Kugel, gerechnet wird mit 15° je Stunde.
