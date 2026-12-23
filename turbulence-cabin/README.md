# Turbulenz in der Kabine (Turbulence in the Cabin)

`turbulence-cabin/` (Seitentitel «Turbulence in the Cabin», auf Englisch) zeigt den Stoff Turbulenz aus 070 Operational Procedures dort, wo sie verletzt: in der aufgeschnittenen Kabine des A321neo. Wer keinen Gurt trägt, fliegt an die Decke und fällt zurück. Die Besatzung beugt je nach Vorwarnzeit anders vor. Wie Turbulenz entsteht, zeigt `jetstream/`. Reiter Lessons · Gust · Crew · Numbers · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/turbulence-cabin](https://djsunji.github.io/3dshizzl/turbulence-cabin/)

- 21 Lektionen in fünf Gruppen (What the gust does, Who gets hurt, and when, What the crew does, Two real flights, Your turn), je mit Erklärung, «Exam tip» und Frage
- Reiter Gust: leichte, mässige und schwere Böe, die gemessenen Lasten von SQ321 und QF520 oder eine eigene Böe. Gurte offen, lose oder fest, Anteil der angeschnallten Fluggäste, Service oder alles verstaut. Kurve der Last über dem Flügel und hinten, härtester Aufprall als Sturz aus gleicher Höhe. Umschalten auf den Blick von der Luft aus: Die Linien stehen still, die Kabine fällt
- Reiter Crew: Du stehst am Trolley. Zehn Minuten, zwei Minuten oder fünf Sekunden Vorwarnung, neun Aufgaben mit Dauer, danach kommt die Böe und das Urteil
- Reiter Numbers: 84 verletzte Besatzungsmitglieder als Scheiben am Ort des Unfalls, dazu Phase, Ursache und schwere Verletzungen je Jahr
- Reiter Practice: 24 Prüfungsfragen
- Ansichten Heck, drei Sitze, Trolley, Küche, Gang, Cockpit mit durchsichtigen Piloten, von aussen

## Rechnung

Ein loser Körper beschleunigt in der Kabine mit −n · g. Bei n unter null hebt er ab, bis Decke, Gepäckfach oder Gurt ihn stoppen, danach trifft er den Boden. Jeder Fluggast und jedes Ding hat so eine eigene Bahn. «Fall of … cm» ist die Höhe v² / 2g, aus der ein Sturz gleich schnell wäre.

## Bauen

Die Quellen liegen in `turbulence-cabin/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Böen, Flugbahnen, Ablauf der Besatzung, Zahlen und Fragen, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` Bild, Himmel, Volumenwolken; `30-flugzeug.js` Schnitt, Menschen, Gurte, Trolley, Küche; `45-ablauf.js` Abläufe; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Anzeigen, Bedienung).

```sh
node turbulence-cabin/src/build.js
node turbulence-cabin/src/pruefen.js
```

`build.js` holt den A321neo mit Kabine aus `a321neo/src/a321-auszug.js`, die durchsichtigen Piloten aus `gemeinsam/glasmensch.js` und die Wolken aus `gemeinsam/volumenwolken.js`. `pruefen.js` prüft Rechnung, Abläufe, Fragen und Lektionen ohne Browser. `window.TURB` dient automatischen Prüfungen.

## Quellen

- NTSB, Safety Research Report SS-21/01 (Unfälle nach Part 121, 2009 bis 2018): Zahlen zu Verletzten, Ort, Phase, Ursache und Gurt
- FAA, Turbulence: schwere Verletzungen je Jahr, 2009 bis 2024
- FAA AC 120-88A, IFALPA 25AAPBL03: Vorgehen bei erwarteter, kurzfristiger und plötzlicher Turbulenz
- CASA und CAAS AC 121-2-5: Stufen der Stärke und Wörter für die Dauer
- TSIB Singapur, erste Befunde zu SQ321; ATSB AO-2024-032 zu QF520: gemessene Lasten und Ablauf
- Airbus Safety First, Managing severe turbulence: Autopilot, Geschwindigkeit, Steuerung

Der Wortlaut der EASA-Regel CAT.OP.MPA.225 (Gurte, Kleinkind mit Schlaufengurt) konnte beim Bau nicht im Original nachgelesen werden.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Lehrwerte sind: die Form der Böen zwischen den gemessenen Punkten, die um bis zu 35 % stärkere Last hinten, die Dauer der Aufgaben, der Anteil angeschnallter Fluggäste, der Trolley mit rund 100 kg und die Stufen des Aufpralls. SQ321 war eine Boeing 777-300ER und QF520 eine Boeing 737-800, gezeigt werden ihre Lasten im A321neo. Es gelten immer die Handbücher des Betreibers. Nicht geprüft: echtes Handy, Bildrate auf einer echten Grafikkarte.
