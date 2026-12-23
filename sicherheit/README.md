# Widerrechtliche Eingriffe und Security (Unlawful Interference & Security)

`sicherheit/` (Seitentitel «Unlawful Interference & Security», auf Englisch) zeigt Security aus der Sicht der Crew nach den öffentlichen ICAO- und EASA-Regeln für die Fächer 010 Air Law und 070 Operational Procedures (Dejan, 22.12.2026). Reiter Lessons · Cabin · Flight · Airport.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/sicherheit](https://djsunji.github.io/3dshizzl/sicherheit/)

- Reiter Cabin: aufgeschnittene A321neo mit Menschen an Bord. Cockpittür (anrufen, schauen, öffnen), Security Check und Security Search, besondere Passagiere, vier Stufen störender Passagiere, verdächtiger Gegenstand mit «Least risk bomb location» und Umsetzen der Passagiere, Kabinendruck. Dazu Regler für Abflugmasse und Sitze: braucht das Flugzeug eine gesicherte Cockpittür?
- Reiter Flight: Code 7500 im Reiseflug mit und ohne Kontakt zur Flugsicherung, Höhenversatz 500 oder 1000 ft gegenüber dem übrigen Verkehr (787-9 und A350-900), Radarbild des Lotsen
- Reiter Airport: vier Abstellpositionen mit 100-m-Ring und unterirdischer Treibstoffleitung, Bombendrohung oder Entführung, Wind und Sammelplatz, Zonen Landside, Airside und Security restricted area
- 20 Lektionen in vier Gruppen (The rules, In the cabin, Hijacking, Bomb threat), je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `sicherheit/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Grenzwerte, Umsetzen, Druck, Flugwege, Positionen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne und Wolken; `25-welt.js` Flughafen; `30-flugzeug.js` A321neo und Menschen; `35-dinge.js` Cockpittür, Gegenstand, Ringe, Flugflächen; `40-ablauf.js` Abläufe; `60-lektionen.js`; `70-start.js` Kameras und Bedienung).

```sh
node sicherheit/src/build.js
node sicherheit/src/pruefen.js
```

Die Menschen im Cockpit sind durchsichtig, mit Gehirn, Herz, Lunge und Adern. Sie kommen aus `gemeinsam/glasmensch.js` (über `gemeinsam/glas-besatzung.js`); nach Änderungen dort neu bauen.

`build.js` fügt alles zu `sicherheit/index.html` zusammen und nimmt Rahmen, Volumenwolken und den Flugzeug-Auszug aus `gemeinsam/`, die A321neo mit Kabine aus `a321neo/` sowie `b787-9/` und `a350-900/`. Für automatische Prüfungen gibt es `window.SECU`; `window.SECU_STOP = true` vor dem Laden hält die Zeichenschleife an.

## Hinweis

Lernmodell auf Prüfungsniveau, nicht für den Flugbetrieb. Es gelten die Verfahren des Betreibers. Der Flughafen ist erfunden. Zeiten, Abstand der umgesetzten Passagiere und die hintere rechte Tür als «Least risk bomb location» sind Lehrwerte. Flugzeuge im Luftraum sind vierfach vergrössert und langsamer, die Höhen stimmen.
