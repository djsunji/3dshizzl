# Circling: Platzrunde, Circling und Sichtanflug (Circling & Visual Approach)

`circling/` (Seitentitel «Circling & Visual Approach», auf Englisch) zeigt Platzrunde, Circling und Sichtanflug im Gelände für das Fach 010 Air Law (Dejan, vierte Vorschlagsrunde, 21.12.2026). Ein A321neo fliegt am erfundenen Flugplatz Waldau (1,400 ft, Piste 09/27, 2,600 m, Berge im Süden und Westen) das ILS 27 und landet nach dem Circling auf der 09; eine Cessna 172 fliegt die Platzrunde. Das Modell ergänzt `verfahren/` (Holding, SID, STAR, ILS) und wiederholt dessen Inhalt nicht. Reiter Lessons · Fly · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/circling](https://djsunji.github.io/3dshizzl/circling/)

- Schutzbereich der Kategorien A bis D auf dem Gelände (Bogen um beide Schwellen, mit Tangenten verbunden), gesperrter Sektor im Süden, massgebendes Hindernis, MOC und MDA als Massstab in der Seitenansicht, Wand vom Boden bis zur MDA.
- Flug in Echtzeit, ×3 oder ×6: Abdrehen um 45°, Gegenanflug, Zeit ab querab, Kurve in den Endanflug; Wind mit und ohne Vorhalten, zu schnell mit zu wenig Querneigung, vorgeschriebener Sichtflugweg (VPT).
- Sichtkontakt als Linie zur Piste (grün oder rot), Sichtweite und tiefe Wolken einstellbar; geht die Piste verloren, startet die Besatzung durch, mit Steigkurve zur Landepiste und Anschluss an den Fehlanflug des ILS 27. «Go around now» geht im Circling jederzeit.
- Sichtanflug auf die 27 mit Vergleich zur ILS-Route, Verkehr voraus und instabilem Anflug (Durchstarten bei 500 ft).
- Landschaft bis in die Nähe scharf: Felder mit Hecken, Reihen und Feldwegen aus dem Boden-Shader, dichter Wald rund um die Kamera, Fluss und See mit Spiegelung, Strassen, Dörfer und Höfe, Flugplatz mit Rollwegen, Vorfeld und Befeuerung.
- 20 Lektionen in vier Gruppen (Traffic circuit, Circling, Going around, Visual approach) und Übungsfragen, die einen passenden Flug zeigen. Wolken als Volumenwolken.
- Ansichten: All, Behind, Pilot, Rwy, Side, Map.

## Bauen

Die Quellen liegen in `circling/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Flugwege, Schutzbereiche, Hindernisse, Minima, Durchstarten und Übungsfragen, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` aus `pbn/`; `24-natur.js` Felder, Hecken und Wolkenschatten im Shader, Bänder für Strassen und Fluss; `25-gelaende.js` Gelände mit Schutzbereich im Boden-Shader; `26-flugplatz.js` Wasser, Strassen und Flugplatz; `27-baeume.js` Wald in zwei Stufen; `30-objekte.js` Flugzeuge, Bahnen, Sichtlinie; `32-schutz.js` Wand, MDA, Hindernisse, MOC, VPT; `35-wolken.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js`). `build.js` hängt die Flugzeuge, `gemeinsam/volumenwolken.js` und den Rahmen an.

```sh
node circling/src/build.js
node circling/src/pruefen.js
```

baut `circling/index.html` und prüft den Rechenkern (2,467 Prüfungen: Radien, Hindernisse und MDA je Kategorie, Flugwege bei vielen Winden, Abstand zum Gelände, Durchstarten, Sichtanflug, Platzrunde, Übungsfragen). Im Browser steht `window.CIRC` für Tests bereit.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Radien, Höchstgeschwindigkeiten und MOC nach ICAO Doc 8168 (PANS-OPS, 1,000 ft über dem Platz), Mindestwerte für MDH und Sicht nach EASA AMC7 CAT.OP.MPA.110, Platzrunde nach SERA.3225. Flugplatz, Hindernisse, Fixpunkte und Flugwege sind erfunden; Zeiten und Geschwindigkeiten sind Lehrwerte. Kein echtes Verfahren.
