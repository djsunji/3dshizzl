# Lufttüchtigkeit und MEL (Airworthiness & MEL)

`lufttuechtigkeit/` (Seitentitel «Airworthiness & MEL», auf Englisch) beantwortet die Frage «Darf das Flugzeug mit diesem Defekt fliegen?» für die Fächer 010 Air Law und 070 Operational Procedures (Dejan, 22.12.2026). Reiter Lessons · Dispatch · Papers · Calendar · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/lufttuechtigkeit](https://djsunji.github.io/3dshizzl/lufttuechtigkeit/)

- Reiter Dispatch: 15 Defekte an der A321neo aus `a321neo/`, vom Schubumkehrer über Klimaanlage, APU, Bremse und Recorder bis zur fehlenden Verkleidung und zum Treibstoffleck. Rumpf oder Verkleidung sind dort offen, wo der Defekt sitzt. «Secure it» zeigt Sicherungsstifte, Fähnchen und Schilder. Nacht, Vereisung, Gewitter, Regen, EDTO und kurze Piste ändern Bild und Entscheid, auch mit zwei Defekten zugleich
- Reiter Papers: Musterzulassung, Eintragung, Lufttüchtigkeitszeugnis, ARC und Freigabe stehen als Dominosteine vor dem Flugzeug. Sieben Fälle zeigen, was umfällt, dazu das Permit to fly, die Papiere an Bord und wer wofür zuständig ist
- Reiter Calendar: Fristen A, B, C und D als Bahn aus Tagesfeldern. Der Tag der Entdeckung zählt nicht, die Verlängerung ist gelb, am Ende steht die Schranke
- Reiter Practice: zwölf Situationen mit Entscheid (Dispatch, Dispatch with limits, No dispatch) und Begründung
- Lektion zum Beginn des Fluges: Zurückstossen am Schlepper, dann Rollen mit eigener Kraft. Ab dort gilt die MEL nicht mehr
- 22 Lektionen in vier Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `lufttuechtigkeit/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Defekte, Entscheid, Fristen, Papiere und Übungsfälle, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-flugzeug.js` A321neo; `40-defekte.js` Teile, Kameras und Schilder je Defekt; `45-papiere.js`; `48-kalender.js`; `50-ablauf.js`; `60-lektionen.js`; `70-start.js` Kameras und Bedienung).

```
node lufttuechtigkeit/src/build.js
node lufttuechtigkeit/src/pruefen.js
```

`build.js` fügt alles zu `lufttuechtigkeit/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/`, die A321neo mit Kabine aus `a321neo/`, Bild, Umland und Menschen aus `unfall/src/` sowie Treppe und Schlepper aus `geschaeftsmodelle/src/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.MELAPP`.

Schematisches Lernmodell, nicht für operative Zwecke. Die MEL-Einträge sind für die Lektionen geschrieben, nach dem Muster von CS-MMEL und veröffentlichten MMEL. Nummern und Grenzen, zum Beispiel FL 315 mit einer Klimaanlage, stammen nicht aus einer echten MEL der A321neo.
