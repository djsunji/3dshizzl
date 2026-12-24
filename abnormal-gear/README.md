# Abnormal Gear Landing

`abnormal-gear/` (Seitentitel «Abnormal Gear Landing», auf Englisch) zeigt aus 070 Operational Procedures, wie eine Besatzung landet, wenn ein Rad nicht ausfährt, mit der A321neo (Dejan, 23.12.2026). Reiter Lessons · Gear · Landing · After · Practice · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/abnormal-gear](https://djsunji.github.io/3dshizzl/abnormal-gear/)

- Fahrwerk ausfahren im Flug, mit Hebel oder von Hand (Kurbel, Schwerkraft), mit fünf Störungen: ein Sensor falsch, Hydraulik weg, linkes Bein hängt, Bugfahrwerk klemmt, Bugräder quer
- Anzeige wie im Flugzeug: zwei Dreiecke pro Bein, ein grünes genügt
- Tiefer Vorbeiflug am Tower: man sieht, ob ein Bein unten ist, aber nicht, ob es verriegelt ist
- Landung mit sieben Zuständen des Fahrwerks und wählbarer Technik: Flügel oder Nase halten und rechtzeitig senken, Triebwerke zur richtigen Zeit aus, Spoiler, Umkehrschub, Bremsen, Seitenwind, Treibstoff, Schwerpunkt
- Schleifspur, Funken, Rauch und Feuer folgen aus der gerechneten Landung
- Nach dem Halt: Türhöhen und Winkel der Rutschen in jeder Lage, Evakuieren oder auf die Treppe warten
- Übung: Schieber für Flügel oder Nase und Knopf für die Triebwerke, das fehlende Bein ist jedes Mal ein anderes, mit Bewertung
- Echte Fälle: JetBlue 292, LOT 16, Wizz Air und Alitalia in Rom
- 28 Lektionen, je mit Erklärung, Knöpfen, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `abnormal-gear/src/`: `page.html`, `base.css` und `js/` (`06-ag.js` Rechenkern der Landung mit fehlenden Rädern, auch mit `node` nutzbar; `07-bein.js` Ausfahren und Anzeige; `10-basis.js`; `33-bild.js` einzelne Beine, Schleifspur, Funken, Feuer, Rutschen; `42-ablauf.js` abspielen und Übung; `47-schilder.js`; `50-anzeige.js`; `60-lektionen.js`; `70-start.js`).

```sh
node abnormal-gear/src/build.js
node abnormal-gear/src/pruefen.js
```

`build.js` fügt alles zu `abnormal-gear/index.html` zusammen und nimmt den Rahmen und die Volumenwolken aus `gemeinsam/`, Landerechnung, Szene, Flugzeugaufbau und Flughafen aus `seitenwind/`, die Flammen aus `triebwerksstart/`, die Löschfahrzeuge aus `feuerwehr/`, die A321neo aus `a321neo/` und die Höhendaten `15-landschaft.js` aus `vogelschlag/`. Nach Änderungen dort muss diese Seite neu gebaut werden. Die drei Luftbilder lädt die Seite aus `vogelschlag/`. Für automatische Prüfungen gibt es `window.AGL`.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Die genaue Reihenfolge und der Zeitpunkt für das Abstellen der Triebwerke stehen im QRH des Betreibers, die Originale von Airbus lagen nicht vor. Vorgehen nach Zusammenfassungen der Airbus-Unterlagen (theairlinepilots.com, Lernkarten zum A350 FCTM), SKYbrary «Landing Gear Problems: Guidance», Airbus Safety First «Landing with nosewheels at 90°» und Berichten zu den genannten Fällen. Zum Schaumteppich: Boeing und die FAA, deren AC 150/5200-4 seit 1987 zurückgezogen ist. Lehrwerte sind Reibung von Metall auf Asphalt, Wirkung der Ruder, Schwerpunktlage, Nachgeben der Triebwerksgondel, alle Strecken und Geschwindigkeiten beim Bodenkontakt, Treibstoffverbrauch, Zeiten beim Ausfahren und die Länge der Rutschen.
