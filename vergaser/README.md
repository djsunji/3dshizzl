# Vergaservereisung und Gemisch (Carburettor Icing & Mixture)

`vergaser/` (Seitentitel «Carburettor Icing & Mixture», auf Englisch) zeigt den Schwimmervergaser, die Vereisung und das Gemisch für das Fach 021 (Dejan, 23.12.2026). Vorbild ist ein Vergaser der Bauart Marvel-Schebler am Lycoming O-320 mit 160 hp. Das Modell geht tiefer als `cessna-172/`, wo der Vergaser nur ein Teil des Motors ist. Reiter Lessons · Carb · Ice · Mixture · Fly.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/vergaser](https://djsunji.github.io/3dshizzl/vergaser/)

- Die drei Hebel Throttle, Mixture und Carb heat liegen im Bild und wirken in jeder Ansicht
- Reiter Carb: Vergaser im Schnitt mit Venturi, Hauptdüse, Schwimmer, Nadelventil, Gemischventil, Leerlaufbohrungen und Beschleunigerpumpe. Die Luftpfeile zeigen mit ihrer Farbe die Temperatur
- Reiter Ice: Vereisungsdiagramm zum Antippen, Eis wächst an Drosselklappe, Wand und Filter und schmilzt mit der Vorwärmung. Zeitraffer, fester Propeller oder Verstellpropeller
- Reiter Mixture: vier Zylinder mit glühenden Auspuffrohren oder ein Zylinder mit Flamme und Klopfen, dazu Leistung, EGT, CHT und Verbrauch über dem Gemisch
- Reiter Fly: Cessna 172 im Reiseflug, im Sinkflug mit Durchstarten, hoch und zu fett, im nassen Schnee. Kleines Bild vom Inneren des Vergasers und Fehlersuche mit fünf Fällen
- 24 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `vergaser/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` bis `30-schnitt.js` Bühne, Gussteile, Rohre und Strömung aus `fadec/`; `35-vergaser.js` Vergaser, Eis und Teilchen; `40-luftweg.js` Filter, Klappe und Heizmantel; `45-motor.js`; `50-zylinder.js` aus `turbolader/`; `55-flug.js`; `60-lektionen.js`; `70-start.js` Kameras, Beschriftungen, Kurven, Bedienung). Der Bau holt die Cessna 172 über `instrumente/src/c172-auszug.js`, die Wolken aus `gemeinsam/volumenwolken.js` und die Felder aus `flugplan/src/js/43-acker.js`. Nach Änderungen dort neu bauen.

```sh
node vergaser/src/build.js
node vergaser/src/pruefen.js
```

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Das Flughandbuch des Flugzeugs entscheidet.

Aus Unterlagen von EASA/EGAST (GA5 Piston Engine Icing), FAA (AC 20-113), Lycoming (SI 1148C, SI 1094D) und BEA: Wetter für die drei Arten von Eis, Abkühlung im Vergaser, Bodenprüfung mit 75 bis 100 rpm und mindestens 15 Sekunden, Kontrolle alle 10 Minuten, volle oder keine Vorwärmung, Erwärmung um 50 °C bei 75 % Leistung, Regeln zum Ausmagern, Lage der EGT-Spitze.

Lehrwerte, für dieses Modell gerechnet: das Vereisungsdiagramm (nicht das veröffentlichte), Wachsen und Schmelzen des Eises, Temperaturen im Vergaser, EGT und CHT, Unterschiede zwischen den vier Zylindern, Erwärmung des Heizmantels. Luftkasten und Heizmantel sind nah an den Vergaser gerückt. Benzin ist gelb gezeichnet, echtes 100LL ist blau gefärbt. Die Anreicherung bei Vollgas hat nicht jeder Vergaser. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
