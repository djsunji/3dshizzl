# Inversions & Low-Level Jet

`inversionen/` (Seitentitel «Inversions & Low-Level Jet», auf Englisch) zeigt eine klare Nacht über einem Flugplatz für das Fach 050 Meteorology: wie die Bodeninversion wächst, wie darüber der Low-Level-Jet entsteht und was das für Start und Landung heisst (Dejan, 23.12.2026). Reiter Lessons · Night · Types · Fly · Practice. Örtliche Winde und Turbulenz stehen in `lokalwinde/`, Schichtung und Wolken in `atmosphaere/`, Microburst in `superzelle/`, Dunst und Sicht in `luftmassen/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/inversionen](https://djsunji.github.io/3dshizzl/inversionen/)

- Uhrzeit von Mittag bis Mittag frei wählbar oder laufend, dazu geostrophischer Wind, Richtung und Bewölkung. Der Schnitt zeigt Temperatur oder Wind, die Tafel das Profil, den Hodographen oder den Wind über die ganze Nacht
- Inversion und Jet sind nicht vorgezeichnet: Ein Säulenmodell rechnet Abstrahlung, Durchmischung, Reibung und Corioliskraft, beide entstehen daraus von selbst
- Fünf Arten von Inversionen: Strahlung, Talkaltluft, Turbulenz, Absinken und Front, mit Nebel, Stratus und gefrierendem Regen
- Rauch aus einem Heizwerk zeigt die Schichtung (Fanning, Looping, Coning, Lofting, Fumigation), eine dünne Dunstschicht rollt sich zu Kelvin-Helmholtz-Wellen auf, Dunst unter dem Deckel mit einstellbarer Sicht
- Reiter Fly: die A321neo startet und landet durch die Scherung, mit Gegen- oder Rückenwind in der Höhe, dazu der Steigflug mit einem Triebwerk durch eine warme Schicht
- 24 Lektionen in vier Gruppen, je mit Watch, Try it, «Exam tip» und Frage, dazu Übungsfragen nach Thema

## Bauen

Die Quellen liegen in `inversionen/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Säulenmodell, Inversionen, Jet, Scherung, Rauch, Flüge und Fragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Licht und Dunst; `24-natur.js` bis `27-baeume.js` Gelände, Flugplatz, Bäume; `30-objekte.js` A321neo, Heizwerk, Windsäcke; `35-volumen.js` Rauch, Wellen und Wolkendecke als Volumen; `40-wind.js` Schnitt, Luftteilchen, Pfeile, Regen; `45-tafel.js` Tafel; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Ansichten, Schilder, Bedienung).

```sh
node inversionen/src/build.js
node inversionen/src/pruefen.js
```

`build.js` fügt alles zu `inversionen/index.html` zusammen und nimmt den Rahmen und das Rauschen der Volumenwolken aus `gemeinsam/` und die A321neo über den Auszug aus `a321neo/`. Für automatische Prüfungen gibt es `window.INVLLJ`; `window.INVLLJ_STOP = true` hält die Schleife an, `INVLLJ.frame(dt)` zeichnet ein Bild.

## Hinweis

Lernmodell, nicht für die Navigation. Quellen: Low-Level-Jet 20 bis 50 kt, in Extremfällen über 80 kt, und das Beispiel mit 5 kt am Boden und über 40 kt in 1,600 ft (Flight Safety Foundation, «Unseen Jets»); Trägheitsschwingung und ihre Dauer (Blackadar, University of Oklahoma); Inversionen, ATIS-Meldung und Blendung im Dunst (MeteoSchweiz, BAZL, Bureau of Meteorology); Schubverlust 8 bis 12 % je 10 °C (IFALPA 23POS18); Stufen der Scherung 0 bis 4, 5 bis 8, 9 bis 12 und über 12 kt je 100 ft (vorläufige Werte von 1967, SMHI Nr. 74).

Lehrwerte ohne Quelle sind: die Profile von Tal, Absinken, Front und Turbulenz, die Schwellen für die Rauchform, die Helligkeit des Rauchs in der Nacht, das Verhalten der A321neo in der Scherung und die Zahlen zum Steigflug mit einem Triebwerk. Der Grenzwert von 2.4 % für zweimotorige Flugzeuge stammt aus CS-25 und wurde hier nicht nachgeschlagen. Die Front ist etwa 20-mal zu steil gezeichnet, sonst stimmt der Massstab in der Höhe. Das Flugzeug ist in der Seitenansicht vergrössert, damit man es sieht.
