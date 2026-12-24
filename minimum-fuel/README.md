# Minimum Fuel und Mayday Fuel

`minimum-fuel/` (Seitentitel «Minimum Fuel & Mayday Fuel», auf Englisch) zeigt für die Fächer 033 und 070, wie lange man in der Warteschleife warten kann, wann man «MINIMUM FUEL» und wann «MAYDAY MAYDAY MAYDAY FUEL» sagt, und was beim Unfall von Avianca 52 fehlte (Dejan, 23.12.2026). Reiter Lessons · Fuel · Decide · Avianca 52 · Practice. Wie die Treibstoffmenge vor dem Flug geplant wird, steht in `treibstoffplanung/`, ein Leck in `treibstoffleck/`, das Reihen der Anflüge in `arrival-sequencing/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/minimum-fuel](https://djsunji.github.io/3dshizzl/minimum-fuel/)

- Glassäule über jedem Flughafen: so viel Treibstoff bleibt nach der Landung dort. Die untere, gelbe Hälfte ist die Final Reserve
- Grüner Kreis: so weit reicht es mit Final Reserve. Ausserhalb wird die Karte dunkel, und der Kreis schrumpft mit jeder Minute
- Kurve mit dem Treibstoff an Bord und dem Bedarf für jeden Flughafen
- Zürich, Basel und Mailand mit A321neo im echten Gelände, mit Gewitter, gesperrten Plätzen, Durchstarten und Pistenwechsel
- Avianca 52 mit Boeing 707: drei Warteschleifen, Boston ausser Reichweite, der Anflug auf die 22L, das Durchstarten und Cove Neck, mit den Funksprüchen zur richtigen Zeit
- Reiter Fuel: Treibstoff, Wartezeit und Störungen selbst einstellen. Reiter Decide: nach jeder Meldung von Zürich selbst entscheiden
- 21 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage, dazu Übungsfragen, auch gerechnete

## Bauen

Die Quellen liegen in `minimum-fuel/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern und `06-fragen.js` Fragen, beide auch mit `node` prüfbar; `10-basis.js` Zustand; `22-reichweite.js` Kreis und dunkle Karte; `28-flieger.js` Flugzeuge; `30-marken.js` Säulen und Wege; `35-ostkueste.js` Ostküste der USA; `40-wetter.js`; `45-tafel.js` Kurve; `60-lektionen.js`; `65-uebung.js` Fragen, Spiel und Funksprüche; `70-start.js` Kameras und Bedienung).

```sh
node minimum-fuel/src/build.js
node minimum-fuel/src/pruefen.js
```

`build.js` fügt alles zu `minimum-fuel/index.html` zusammen und nimmt Bühne und Gelände aus `arrival-sequencing/`, den A321neo aus `a321neo/` und Rahmen und Volumenwolken aus `gemeinsam/`. Nach Änderungen dort neu bauen. Beim Öffnen lädt die Seite `mindesthoehen/alpen-data.js` und `mindesthoehen/alpen-bild.webp`, dazu `ny-weit.webp` und `ny-nah.webp`. Diese zwei Bilder macht `werkzeug/karte.py`. Für automatische Prüfungen gibt es `window.MINF`; `window.MINF_STOP = true` vor dem Laden hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Höhen sind 1.8-fach überhöht, Flugzeuge stark vergrössert. Der Punkt NORIX und die Wege in den Alpen sind erfunden. Lehrwerte sind 40 kg pro Minute beim A321neo, die Flugzeiten zu den Plätzen und die Grenze von 12 Minuten, ab der das Modell MINIMUM FUEL anzeigt. Die Regel selbst nennt keine Zahl.

Bei Avianca 52 stammen Zeiten, Warteschleifen und Funksprüche aus dem Bericht. Der Treibstoff ist dagegen gerechnet: gerade Linie von 17,000 lb um 19:42 bis zu leeren Tanks um 21:32:39. Die Flugzeiten nach JFK und Boston und der Weg über Grund sind angenähert. Die Einteilung in MINIMUM FUEL und MAYDAY FUEL ist die heutige Regel, 1990 gab es sie noch nicht.

Nach CAT.OP.MPA.185 mit AMC und GM, SERA.11012, dem Fuel Implementation Manual der EASA, der IFALPA-Meldung 13ATSBL01 (ICAO Annex 6 und Doc 4444, ab 15. November 2012), NTSB AAR-91/04 und der Unfallseite der FAA. Die 45 Minuten Final Reserve für Kolbenmotoren sind Prüfungswissen, der Text der Regel wurde dafür nicht geöffnet. Satellitenbilder: enthält veränderte Copernicus-Sentinel-Daten 2024 bis 2026, Höhen AWS Terrain Tiles.
