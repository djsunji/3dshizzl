# Weltraumwetter (Space Weather)

`weltraumwetter/` (Seitentitel «Space Weather», auf Englisch) zeigt einen Sonnensturm von der Sonne bis ins Cockpit und was er mit Funk und GPS macht, für die Fächer 050 Meteorology und 062 Radio Navigation (Dejan, 23.12.2026). Reiter Lessons · Storm · HF · GPS · Advisory.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/weltraumwetter](https://djsunji.github.io/3dshizzl/weltraumwetter/)

- Reiter Storm: vier Tage in rund einer Minute. Röntgenlicht nach 8 Minuten, Protonen nach Minuten bis Stunden, die Plasmawolke (als Volumen gerechnet) nach 40 Stunden. Dazu Magnetschild, Polarlicht und Karten auf dem Globus für HF, TEC und Szintillation
- Reiter HF: eine A350-900 ruft ihre Bodenstation über die Ionosphäre. Flare, Protonen, Polarlicht, Tageszeit und F-Schicht verändern, sechs Frequenzen vergleichen, auf geostationäre oder tief fliegende Satelliten wechseln
- Reiter GPS: jedes Signal durchquert die Ionosphäre. Verzögerung, verlorene Satelliten, Empfänger mit L1, SBAS oder zwei Frequenzen und die Frage, ob LPV noch geht (Schutzwert gegen 50 m)
- Reiter Advisory: vier Übungsmeldungen der ICAO zum Antippen, Zeile für Zeile erklärt und auf der Erde eingezeichnet, dazu acht Fälle zum Entscheiden
- 24 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage

Abgrenzung: Dosis im Flug steht in `strahlung/`, Wellenausbreitung in `funk/`, Funktionsweise von GPS in `gnss/`.

## Bauen

Die Quellen liegen in `weltraumwetter/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne und Erde; `30-schichten.js` Karten, Meldungsgebiete, Polarlicht, Magnetschild; `40-verbindung.js` Flugzeug, HF, SATCOM, GPS; `45-sonne.js` Sonne, Teilchen, Plasmawolke; `55-meldung.js` Meldungen und Fälle; `60-lektionen.js`; `70-start.js` Kameras, Grafiken, Bedienung).

```sh
node weltraumwetter/src/build.js
node weltraumwetter/src/pruefen.js
```

`build.js` fügt alles zu `weltraumwetter/index.html` zusammen und nimmt Rahmen und Flugzeug-Auszug aus `gemeinsam/` und die A350-900 aus ihrem Ordner. Nach Änderungen dort neu bauen. Beim Öffnen lädt die Seite Bilder aus `navigationsglobus/` und `gnss/`. Für automatische Prüfungen gibt es `window.SWX3D`.

## Hinweis

Lernmodell, nicht für den Flugbetrieb und keine Vorhersage. Die Meldungen sind erfunden und als Übung (EXER) markiert.

- Nach Quellen: Verlust in der D-Schicht nach den Formeln von D-RAP (NOAA SWPC), Skalen R, S und G der NOAA, Stufen MOD und SEV sowie Form der Meldung nach den ICAO-Unterlagen zum Weltraumwetter, Stand November 2025 (Stufe in der Zeile OBS/FCST SWX, DAYSIDE statt DAYLIGHT SIDE)
- Lehrwerte: Verlauf des Sturms (X12, Kp 9), Grenzen für «weak» und «lost» (12 und 30 dB), MUF und TEC im Tagesgang, Ausfall einzelner GPS-Satelliten, Ortungsfehler, Schutzwert, Umlaufbahnen
- Nicht massstäblich: Abstand und Grösse der Sonne, L1-Satellit, Flugzeug, Sendemast, Höhe der Schichten in der Ansicht «The path»
