# Zapfluft und Klimaanlage (Air Conditioning & Bleed Air)

`klimaanlage/` (Seitentitel «Air Conditioning & Bleed Air», auf Englisch) zeigt den Weg der Luft vom Triebwerk durch die Klimageräte in die Kabine für das Fach 021 (Dejan, 22.12.2026). Der Kabinendruck steht in `druckkabine/`, die Enteisung in `vereisung/`; beides wird hier nicht wiederholt. Reiter Lessons · Bleed · Pack · Cabin · 787.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/klimaanlage](https://djsunji.github.io/3dshizzl/klimaanlage/)

- Reiter Bleed: das Zapfluftnetz in der durchsichtigen A321neo mit zwölf Situationen (Flug, Flügelenteisung, APU, Bodengerät, Anlassen, Triebwerk aus, zu viele Verbraucher, Leck, Start mit Packs off). Dazu das aufgeschnittene LEAP-1A mit beiden Zapfstellen, HP-Ventil, Regel- und Überdruckventil und Vorkühler; Ausfall der Kühlluft mit automatischer Abschaltung
- Reiter Pack: ein Klimagerät im Schnitt mit Wärmetauschern im Stauluftkanal, Verdichter, Turbine und Gebläse auf einer Welle, Nacherhitzer, Kondensator, Wasserabscheider, Bypassventil. Vier Tage vom heissen Vorfeld bis zur Reisehöhe, Kurve der Temperatur auf dem Weg. Zum Vergleich eine Dampfkälteanlage
- Reiter Cabin: Mischkammer mit Umluft und Filtern, Heissluftbeimischung für drei Zonen, Notstauluft. Kabinenquerschnitt der A321neo mit Luftströmung, CO2, Feuchte, Ozon und Öldämpfen
- Reiter 787: die Boeing 787-9 ohne Zapfluft, mit elektrischen Verdichtern und Heizmatten
- 28 Lektionen in vier Gruppen, je mit Watch, Try it, «Exam tip» und Frage. Farben zeigen überall die Temperatur der Luft

## Bauen

Die Quellen liegen in `klimaanlage/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand und Schaltungen des Netzes; `20-szene.js`, `25-formen.js`, `28-bauteile.js` Bühne und Bauteile aus `turbolader/`; `29-bauteile2.js` Ventile, Wärmetauscher, Temperaturfarben; `31-menschen.js`; `33-turbine.js`; `35-triebwerk.js`; `40-pack.js`; `45-dampf.js`; `48-mischer.js`; `50-flugzeug.js` A321neo mit Netz und Kabine; `55-b787.js`; `60-lektionen.js`; `70-start.js` Kameras, Beschriftungen, Kurven, Bedienung).

```sh
node klimaanlage/src/build.js
node klimaanlage/src/pruefen.js
```

`build.js` fügt alles zu `klimaanlage/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/`, die A321neo aus `a321neo/` und die Boeing 787-9 aus `b787-9/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.ACS3D`: `hold(true)` hält die Schleife an, `step(dt)` zeichnet ein Bild, `openLesson(k)` öffnet eine Lektion, `act(code)` drückt einen Knopf.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Druck, Temperaturgrenzen, Ventillogik, Durchflussstufen und Umluftanteil nach veröffentlichten Unterlagen zur A320-Familie und der HAW Hamburg (Scholz), Frischluft, CO2 und Ozon nach CS 25.831 und CS 25.832. Lehrwerte, gerechnet oder angenommen, sind: Drücke über der Leistung, Temperaturen und Wasser im Klimagerät, Anstieg der Abgastemperatur, Druckabfall bei zu vielen Verbrauchern, Verlauf von CO2 und Öldämpfen, Werte der Dampfkälteanlage. Leitungen und Ventile sind dicker gezeichnet als in Wirklichkeit, die Teile an Triebwerk, Klimagerät und Mischer auseinandergezogen.
