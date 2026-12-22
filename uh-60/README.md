# Sikorsky UH-60L Black Hawk: Turbinenhubschrauber mit geneigtem Heckrotor

`uh-60/` (auf Englisch) zeigt den Sikorsky UH-60L Black Hawk (S-70) von aussen bis zur Turbinenschaufel: Zelle und Fahrwerk, voll gelenkiger Vierblattrotor mit Elastomerlagern, Taumelscheibe, Hauptgetriebe mit zwei Freiläufen, um 20° geneigter Heckrotor, Stabilator, zwei T700-GE-701C mit Staubabscheider, APU, Kraftstoff, Hydraulik, Elektrik, Feuerlöschanlage und Cockpit (021 Flugzeugkunde und 082 Aerodynamik Hubschrauber; Dejan, 22.12.2026). Reiter Lessons · Parts · Run · View · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/uh-60](https://djsunji.github.io/3dshizzl/uh-60/)

- 79 Bauteile zum Antippen, Ausblenden und Durchsichtigmachen; Türen öffnen, Triebwerke aufschneiden
- APU und beide Triebwerke anlassen, schweben mit Bodeneffekt, ein Triebwerk ausfallen lassen, Autorotation bis zum Aufsetzen, Triebwerksbrand
- Pfeile für Blattgeschwindigkeit, Einstellwinkel, Drehmoment, Abwind und Luft im Heckrotor; der Stabilator folgt der Geschwindigkeit
- Kraftstoffhebel, Hydrauliksysteme, Generatoren und Flugregelung einzeln schalten; die Anzeigen im Cockpit laufen mit
- 23 Lektionen, je mit Erklärung, Knöpfen, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `uh-60/src/`: `page.html` und `js/` (`00-rechnen.js` Rechenkern, auch mit `node` prüfbar; `05-grundlagen.js`; `07-flugplatz.js`; `10-zelle.js`; `20-antrieb.js`; `25-triebwerk.js`; `30-systeme.js`; `40-texte.js`; `45-lektionen.js`; `50-lauf.js`; `55-pfeile.js`; `60-bedienung.js`; `70-start.js`).

```sh
node uh-60/src/build.js
node uh-60/src/pruefen.js
```

`build.js` fügt alles zu `uh-60/index.html` zusammen und nimmt den Rahmen und die Volumenwolken aus `gemeinsam/`. Mit `DEBUG=1` entsteht `debug.html` für automatische Prüfungen; sie gehört nicht ins Repository.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Hauptmasse, Massen, Drehzahlen und Leistungen nach veröffentlichten Daten. Der Umriss ist an einem offenen Flugsimulator-Modell und den Hauptmassen abgeglichen, nicht an Werkszeichnungen oder Fotos. Leitungen, Räder im Getriebe und das Innere der Triebwerke sind angenähert. Leistungsbedarf, Temperaturen, Zeiten beim Anlassen und die Autorotation sind vereinfacht gerechnet. Die Seriennummer ist erfunden. Es gilt das Flughandbuch des einzelnen Hubschraubers.
