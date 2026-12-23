# Luftfeuchte und Taupunkt (Humidity & Dew Point)

`luftfeuchte/` (Seitentitel «Humidity & Dew Point», auf Englisch) zeigt für das Fach 050 Meteorology, wie viel Wasserdampf die Luft trägt und wann er kondensiert (Dejan, 23.12.2026). Reiter Lessons · Air · Measure · Day · Cloud base. Schichtung und Gradienten stehen in `atmosphaere/`, Nebelarten in `nebel/`, die übrigen Messgeräte in `wettermessung/`, Niederschlag in `niederschlag/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/luftfeuchte](https://djsunji.github.io/3dshizzl/luftfeuchte/)

- Reiter Air: 1 kg Luft im Glaskasten mit beweglichem Deckel. Jedes blaue Molekül steht für 0,05 g Wasser. Messglas mit Dampf, ausgeschiedenem Wasser und rotem Ring für die Höchstmenge, Thermometer mit Taupunktmarke, Sättigungskurve. Temperatur, Wasser und Druck sind einstellbar, dazu eine Wasserschale und eine kalte Flasche, die beschlägt. Zweiter Versuch: Eis, Wasser und Dampf mit den sechs Zustandsänderungen und ihrer Wärme
- Reiter Measure: belüftetes Psychrometer (trockenes und feuchtes Thermometer) und Taupunktspiegel, der sich auf den Taupunkt oder Reifpunkt einregelt
- Reiter Day: 24 Stunden am Flugplatz mit einer Cessna 172. Tau und Reif auf dem Flügel, Dunst und Nebel, Cumulus am Tag, Kurven von Temperatur, Taupunkt und relativer Feuchte
- Reiter Cloud base: aufsteigende Luft mit Temperatur und Taupunkt in wahrer Höhe, Wolkenuntergrenze 400 ft je °C Spread
- 26 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `luftfeuchte/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Dampfdruck, Taupunkt, Feuchttemperatur, Kasten, Tagesgang, aufsteigende Luft, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bild, Himmel, Volumen für Nebel und Wolken; `25-welt.js` Gelände und Flugplatz; `30-labor.js` Kasten und Zustandsänderungen; `35-messen.js` Messgeräte, Cessna mit Tau und Reif; `40-ablauf.js` Abläufe, Licht, Schaubild; `60-lektionen.js`; `70-start.js` Kameras, Diagramme, Bedienung).

```sh
node luftfeuchte/src/build.js
node luftfeuchte/src/pruefen.js
```

`build.js` holt die Cessna aus `cessna-172/` und Rahmen und Volumenwolken aus `gemeinsam/`. Das Gelände (`alpen-data.js`, `alpen-bild.webp`) lädt die Seite aus `mindesthoehen/`. `pruefen.js` prüft Rechnung und Lektionen ohne Browser. `window.HUMID` dient automatischen Prüfungen.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Dampfdruck nach der Magnus-Formel, Feuchttemperatur nach der Psychrometerformel der WMO (WMO-No. 8, belüftete Geräte), Kabinenfeuchte nach der britischen CAA. Lehrwerte sind: Tagesgänge, Auskühlung des Flügels, Sicht in Dunst und Nebel, Zeitverlauf der Messgeräte, Dicke der Wolken. Die Faustregel 400 ft je °C gilt für Cumulus aus erwärmter Luft vom Boden. Moleküle sind stark vergrössert und verlangsamt. Das Gelände bei Payerne ist echt und nicht überhöht, der Flugplatz ist erfunden. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
