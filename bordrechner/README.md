# Bordrechner und Datenbusse (Computers & Data Buses)

`bordrechner/` (Seitentitel «Computers & Data Buses», auf Englisch) zeigt für das Fach 022, wie Flugzeugrechner rechnen, miteinander reden und Ausfälle überstehen (Dejan, 22.12.2026). Das Modell ergänzt `cockpit-systeme/` und `fly-by-wire/` und wiederholt deren Inhalt nicht. Reiter Lessons · Digital · Computer · Buses · Backup.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/bordrechner](https://djsunji.github.io/3dshizzl/bordrechner/)

- Reiter Digital: Analog-Digital-Wandlung mit Abtastrate und Bitzahl, Binärzahl mit antippbaren Bits und Überlauf, sechs Logikgatter, die Logik der Bodenspoiler und ein Speicher für kurze Störungen
- Reiter Computer: offener Rechner, der sein Programm Schritt für Schritt ausführt (Eingang, ROM, RAM, Steuerwerk, ALU, Ausgang), dazu die Software-Stufen A bis E
- Reiter Buses: Wer hört wem zu im Elektronikraum der A321neo, ein ARINC-429-Wort mit Label, SDI, Daten, SSM und Parität samt Störung zum Einschalten, das doppelte AFDX-Netz der A350-900
- Reiter Backup: ein, zwei oder drei Rechner, Vergleicher und Mehrheitsentscheid, gleicher Softwarefehler in allen Rechnern und verschiedene Software dagegen, Ausfall von ELAC und SEC an der A321neo
- 23 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `bordrechner/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `25-bauteile.js` Leitungen, Rechnergehäuse, Lampen, Schalter; `30-digital.js`; `40-rechner.js`; `45-bus.js` ARINC-Wort; `50-flugzeuge.js` A321neo und A350; `55-abstimmung.js`; `60-lektionen.js`; `70-start.js` Kameras, Schilder und Bedienung).

```sh
node bordrechner/src/build.js
node bordrechner/src/pruefen.js
```

`build.js` fügt alles zu `bordrechner/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/`, die A321neo mit ihren Rechnern über `a321neo/src/a321-auszug.js` und die A350-900 über `gemeinsam/flugzeug-auszug.js`. Für automatische Prüfungen gibt es `window.BUS3D`.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Leitungswege, Netzaufbau und Programme sind vereinfacht, Abläufe stark verlangsamt. Schwellen der Spoilerlogik und des Warnrechners sowie die Fehlerbilder sind Lehrwerte. Aufteilung der Steuerflächen und Reihenfolge der Übernahme bei ELAC und SEC sind vereinfacht dargestellt.
