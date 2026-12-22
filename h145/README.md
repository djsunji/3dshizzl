# Airbus H145: Turbinenhubschrauber mit Fenestron

`h145/` (auf Englisch) zeigt den Airbus H145 mit Fünfblattrotor (BK117 D-3) von aussen bis zur Turbinenschaufel: Zelle, gelenk- und lagerloser Rotorkopf, Taumelscheibe, Hauptgetriebe mit zwei Freiläufen, Heckwelle, Fenestron, zwei Arriel 2E, Kraftstoff, Hydraulik, Elektrik, Feuerlöschanlage und Helionix-Cockpit (021 Flugzeugkunde und 082 Aerodynamik Hubschrauber; Dejan, 22.12.2026). Reiter Lessons · Parts · Run · View · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/h145](https://djsunji.github.io/3dshizzl/h145/)

- 75 Bauteile zum Antippen, Ausblenden und Durchsichtigmachen; Türen öffnen, Triebwerke aufschneiden
- Beide Triebwerke anlassen, schweben mit Bodeneffekt, ein Triebwerk ausfallen lassen, Autorotation bis zum Aufsetzen, Triebwerksbrand
- Pfeile für Blattgeschwindigkeit, Einstellwinkel, Drehmoment, Abwind und Luft im Fenestron; Leistungskurve und Rotorscheibe als Grafik
- Tankpumpen, Hydrauliksysteme, Generatoren und Autopilot einzeln schalten; die Bildschirme im Cockpit laufen mit
- 21 Lektionen in sechs Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `h145/src/`: `page.html` und `js/` (`00-rechnen.js` Rechenkern, auch mit `node` prüfbar; `05-grundlagen.js`; `07-flugplatz.js`; `10-zelle.js`; `20-antrieb.js`; `25-triebwerk.js`; `30-systeme.js`; `40-texte.js`; `45-lektionen.js`; `50-lauf.js`; `55-pfeile.js`; `60-bedienung.js`; `70-start.js`).

```sh
node h145/src/build.js
node h145/src/pruefen.js
```

`build.js` fügt alles zu `h145/index.html` zusammen und nimmt den Rahmen und die Volumenwolken aus `gemeinsam/`. Mit `DEBUG=1` entsteht `debug.html` für automatische Prüfungen; sie gehört nicht ins Repository.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Hauptmasse, Massen und Leistungen nach Unterlagen von Airbus Helicopters und dem OEB-Bericht der EASA zum BK117 D-2. Konturen, Leitungen, Räder im Getriebe und das Innere der Triebwerke sind nach Fotos und Prinzipbildern angenähert. Leistungsbedarf, Temperaturen, Zeiten beim Anlassen und die Autorotation sind vereinfacht gerechnet. Bemalung und Kennzeichen sind erfunden. Es gilt das Flughandbuch des einzelnen Hubschraubers.
