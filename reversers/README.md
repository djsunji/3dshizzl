# Umkehrschub, Störklappen und Autobrake

`reversers/` (Seitentitel «Reversers, Spoilers & Autobrake», auf Englisch) zeigt aus 021 Aircraft Systems und 032 Performance, was ein Flugzeug nach dem Aufsetzen wirklich bremst: Luft, Umkehrschub und Radbremsen über die ganze Landestrecke der A321neo (Dejan, 23.12.2026). Reiter Lessons · Landing · Spoilers · Reverse · Try · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/reversers](https://djsunji.github.io/3dshizzl/reversers/)

- Ganze Landung mit Kraftpfeilen, Anteil von Luft, Umkehrschub und Bremsen über die Fahrt und an der Energie, Bremstemperatur und Haltepunkt
- Piste trocken, nass oder rutschig, Autobrake aus, LO oder MED, Pedale, Umkehrschub aus, Idle oder Max, Störklappen normal, ein Rad zuerst oder ausgefallen
- Sonderfälle: Umkehrschub 15 s zu spät, Pedale bei 60 kt, ein Umkehrer gesperrt, ein Schubhebel im Steigflug vergessen
- Logik der Ground Spoilers zum Ausprobieren: Speedbrake-Hebel, beide Schubhebel, beide Hauptfahrwerke
- Flügelschnitt mit laufend gerechneter Umströmung, Spoiler von 0° bis 50°
- LEAP-1A aufgeschnitten mit Schiebehülse, Kaskaden, Sperrklappen und drei Verriegelungen; daneben die Klappen der Boeing 737-200
- Bremskraft des Umkehrers über die Fahrt, Ansaugen der eigenen Abluft bei kleiner Fahrt
- Selber landen und anhalten, mit überraschendem Ausfall und Bewertung
- 28 Lektionen in fünf Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage; dazu echte Fälle (São Paulo 2007, Chicago Midway 2005, Little Rock 1999, Lauda Air 004)

Reibung auf verschmutzten Pisten steht ausführlich in `pistenzustand/`, die Bremse selbst in `fahrwerk/`.

## Bauen

Die Quellen liegen in `reversers/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Fälle; `30-flugzeug.js` A321neo mit Störklappen und Umkehrern; `32-bild.js` Pfeile, Linien und Strahlen; `33-luft.js` Umströmung; `34-labor.js` Triebwerk und 737-200; `42-lauf.js` abspielen und selber landen; `47-schilder.js`; `50-anzeige.js`; `60-lektionen.js`; `70-start.js`).

```sh
node reversers/src/build.js
node reversers/src/pruefen.js
```

`build.js` fügt alles zu `reversers/index.html` zusammen und nimmt den Rahmen und die Volumenwolken aus `gemeinsam/`, Szene, Wolken und Flughafen aus `seitenwind/`, die A321neo und das Triebwerk LEAP-1A aus `a321neo/`, die Boeing 737-200 aus `b737-200/` und die Höhendaten `15-landschaft.js` aus `vogelschlag/`. Nach Änderungen dort muss diese Seite neu gebaut werden. Die drei Luftbilder lädt die Seite aus `vogelschlag/`. Für automatische Prüfungen gibt es `window.REV3D`.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Technik nach Airbus Safety First, SKYbrary, EU Air Operations (CAT.POL.A.230 und 235) und den Berichten zu den genannten Fällen. Beiwerte, Schubkräfte, Strecken, Bremstemperaturen und die Fahrt, unter der das Triebwerk eigene Abluft ansaugt (74 kt bei Max Reverse), sind Lehrwerte. Der Fall São Paulo läuft auf dem erfundenen Flughafen mit gerundeten Werten und zeigt nur die Logik.
