# Triebwerkseinläufe (Engine Intakes)

`engine-intakes/` (Seitentitel «Engine Intakes», auf Englisch) zeigt, wie der Einlauf die Luft vor dem Fan bremst und warum Seitenwind am Boden das Triebwerk stört, für das Fach 021 Airframe & Systems (Dejan, 24.12.2026). Reiter Lessons · Airflow · Ground · Fan · Types. Was danach im Verdichter geschieht, steht in `verdichter/`, der Abgasstrahl hinter dem Triebwerk in `pushback/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/engine-intakes](https://djsunji.github.io/3dshizzl/engine-intakes/)

- Der Regler unten rechts im Bild ändert je nach Teil Leistung, Seitenwind oder Machzahl
- Reiter Airflow: Einlauf der LEAP-1A aufgeschnitten, mit gerechneter Strömung; Farbe für Geschwindigkeit, Druck oder Temperatur, Überlauf an der Lippe, Anstellwinkel, Nebel und Eis
- Reiter Ground: linkes Triebwerk des A321neo auf dem Vorfeld mit Seitenwind, Ablösung an der Lippe, Bodenwirbel mit Steinen, Gefahrenzonen und zwei Arten, den Startschub zu setzen
- Reiter Fan: Druckkarte vor dem Fan und Anströmwinkel einer Schaufel über eine Umdrehung
- Reiter Types: Überschalleinläufe im Schnitt (Pitot, Keil, bewegliche Rampen) und vier echte Flugzeuge (A321neo, Dash 8-400 mit Trägheitsabscheider, F/A-18C, Concorde)
- 27 Lektionen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `engine-intakes/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Strömung mit Ringquellen, Stromlinien, Ablösung, Bodenwirbel, Störung am Fan und Verdichtungsstösse, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js`, `25-formen.js`, `28-bauteile.js`, `29-optik.js`, `35-flammen.js` Licht, Formen und Flammen aus `verdichter/`; `32-strom.js` Luftteilchen und Stromröhre; `40-einlauf.js` LEAP-1A; `45-boden.js` Vorfeld; `50-ueberschall.js`; `55-flugzeuge.js`; `60-lektionen.js`; `70-start.js` Ansichten, Beschriftungen, Anzeigen, Bedienung).

```sh
node engine-intakes/src/build.js
node engine-intakes/src/pruefen.js
```

`build.js` fügt alles zu `engine-intakes/index.html` zusammen, nimmt den Rahmen aus `gemeinsam/`, das Triebwerk aus `a321neo/leap1a-geo.js` und die Flugzeuge aus ihren Ordnern. Ändert sich dort etwas, hier neu bauen. Für automatische Prüfungen gibt es `window.INTAKE3D`: `INTAKE3D.hold(true)` hält die Schleife an, `INTAKE3D.step(dt, n)` rechnet weiter, `INTAKE3D.openLesson(k)` öffnet eine Lektion.

## Quellen

- [Airbus Safety First, Startschub setzen](https://safetyfirst.airbus.com/app/themes/mh_newsdesk/iframe.php?p=68728): Schub in Stufen und im Rollen bei Seitenwind
- [Georgia Tech, AIAA 2022-1698](https://bvukasinovic.gatech.edu/tekst/AIAA-2022-1698.pdf): Ablösung an der Lippe bei Seitenwind
- Cranfield University, Murphy und MacManus: Bodenwirbel vor Einläufen
- [NASA, Inlet Performance](https://nasa.gov/aeronautics/aeronautics-stem/bga/inlet-performance): Druckrückgewinn und Überlauf
- NACA Report 1135: gerade und schräge Verdichtungsstösse
- Airbus A321 Aircraft Characteristics, Kapitel 6-3: Gefahrenzonen vor dem Einlauf

## Hinweis

Lernmodell, nicht für Flugbetrieb oder Unterhalt. Lehrwerte sind: die Grenzen der Ablösung, Stärke des Bodenwirbels und Grösse der Steine, die Anströmwinkel der Schaufeln mit Grenze bei 7°, die Schubstufen (50 %, 70 %, 40 kt), Dicke des Eises, Lage des Stosses, 3 % Verlust im Kanal, der Weg der Luft in der Gondel der Dash 8 und die Windwerte. «+10 °C und sichtbare Feuchtigkeit» ist die übliche Regel, hier ohne eigene Quelle; massgebend ist immer das Handbuch des Flugzeugs.
