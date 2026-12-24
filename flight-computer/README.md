# Der Flugrechner (The Flight Computer)

`flight-computer/` (Seitentitel «The Flight Computer», auf Englisch) zeigt den runden Navigationsrechner mit beiden Seiten in 3D, für das Fach 061 General Navigation (Dejan, 23.12.2026). Orange ist, was du einstellst, Grün, was du abliest. Reiter Lessons · Calculate · By hand · Practice. Das Winddreieck selbst steht in `winddreieck/`, die Faustformeln im Kopf in `mental-maths/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/flight-computer](https://djsunji.github.io/3dshizzl/flight-computer/)

- 24 Lektionen, je mit Watch, Try it, «Exam tip» und Frage: Aufbau, warum Längen addieren multipliziert, Teilstriche lesen, Kommastelle, Zeit und Strecke, Groundspeed, Treibstoff und Verbrauch, Stundenring, Einheiten, Dichte, TAS mit Kompressibilität, Mach, Dichtehöhe, wahre Höhe, Windseite, Steuerkurs, Schieber für hohe Geschwindigkeit, Seitenwind, Wind finden, Wind aus zwei Abdriften, typische Fehler
- Die Scheibe hebt ab und rollt sich zu zwei geraden Linealen aus
- Reiter Calculate: 16 Aufgaben mit eigenen Werten, der Rechner stellt sich Schritt für Schritt ein
- Reiter By hand: Scheibe, Ring und Schieber selbst ziehen, Kreuz antippen, Zahl eintippen; die Antwort sagt, ob die Einstellung, die Ablesung oder die Kommastelle falsch ist
- Reiter Practice: Fragen mit immer neuen Zahlen
- Eine Cessna 172 fliegt die Aufgabe auf der Karte von Mailand Linate nach Zürich, ein Messglas zeigt den Treibstoff

## Bauen

Die Quellen liegen in `flight-computer/src/`: `page.html`, `base.css`, `karte.webp` und `js/` (`05-rechnen.js` Skalen, Aufgaben, Schritte und Fragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Tisch und Licht; `30-rechner.js` der Rechner; `35-karte.js` Karte, Cessna, Messglas; `40-abrollen.js` gerade Lineale; `45-ablauf.js` Schritte und Windpfeile; `50-rechnen.js`; `55-hand.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Beschriftungen, Bedienung).

```sh
node flight-computer/src/build.js
node flight-computer/src/pruefen.js
```

`build.js` fügt alles zu `flight-computer/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/` und die Cessna 172 aus dem Repo. `werkzeug/karte.py` zeichnet das Kartenbild aus den Daten von `mindesthoehen/`. Für automatische Prüfungen gibt es `window.FLCO`; `window.FLCO_STOP = true` hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Der Aufbau folgt den gängigen Rechnern wie dem CRP-5, ist aber kein Nachbau: Lage und Form der Fenster sind vereinfacht, die Skala für die Stauerwärmung fehlt. Die Teilung der Kompressibilitätskorrektur ist so gewählt, dass sie im geprüften Bereich höchstens etwa 2 % von der genauen Formel abweicht. Geprüft gegen die Rechenbeispiele der CRP-5-Anleitung von Pooleys. Die Karte ist kein amtliches Produkt. Luftbild: enthält veränderte Copernicus-Sentinel-Daten, Höhen: AWS Terrain Tiles.
