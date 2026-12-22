# CFM LEAP-1A, Triebwerk im Schnitt

`leap-1a/` ist ein interaktives Schnittmodell des Mantelstromtriebwerks CFM LEAP-1A, das den Airbus A320neo antreibt.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/leap-1a](https://djsunji.github.io/3dshizzl/leap-1a/)

- 11 Lektionen für das Fach 021 Powerplant: Funktionsweise, Fan und Booster, Hochdruckverdichter, Brennkammer, Turbinen und EGT, zwei Wellen, Anlassen, Schubumkehr, Stationen, jede mit Erklärung und «Exam tip»
- «Journey of an air parcel»: Ein Luftteilchen fliegt durch den Kern oder durch den Nebenstrom. Seine Farbe zeigt die Temperatur, seine Grösse das Volumen (es schrumpft im Verdichter und dehnt sich nach der Brennkammer aus). Eine Anzeige im Bild und ein Verlauf im Panel zeigen Druck, Temperatur, Geschwindigkeit und Volumen, zu jedem Abschnitt gibt es eine ausführliche Erklärung; Abspielen, Pause, Abschnitt vor und zurück, Kamera folgt dem Teilchen
- 32 Baugruppen mit Erklärung, Kenndaten und Bestandteilen, einzeln ein- und ausblenden oder durchsichtig schalten
- Längsschnitt (90°, 180°, 270°), Querschnitt und Explosionsansicht
- Triebwerkslauf vom Anlassen bis zum Startschub, mit Schubumkehr (Reiter Run)
- Beschriftungen, Messstationen mit Druck und Temperatur, Luftstrom

Ziehen dreht, Mausrad oder zwei Finger zoomen, Rechtsklick verschiebt. Ein Klick auf ein Bauteil zeigt Aufgabe und Kenndaten im Reiter Parts, ein Doppelklick fährt heran.

## Öffnen

Am einfachsten über GitHub Pages (Link oben). Lokal genügt es, `leap-1a/index.html` im Browser zu öffnen (zusammen mit `leap-1a/leap1a.js`). Die Seite lädt three.js (r128) und die Schriften aus dem Netz, braucht also eine Internetverbindung, aber keinen eigenen Server.

## Bauen

Die Quellen liegen in `leap-1a/src/`: `src/js/` enthält den Code in Teilen (Grundlagen, Fan, Kerntriebwerk, Wellen, Gondel, Systeme, Bedienung, Lektionen mit der Reise des Luftteilchens, Start), `src/shell.html` die Seite mit Layout und Stil.

```sh
sh leap-1a/src/build.sh
```

fügt alles zu `leap-1a/index.html` und `leap-1a/leap1a.js` zusammen.

## Hinweis

Lehrmodell mit den Hauptabmessungen des Originals, kein offizielles Material von CFM International. Grundlage sind öffentlich zugängliche Angaben: EASA-Kennblatt E.110, Schulungsunterlagen zum A320neo und Angaben von CFM. Innere Konturen, Schaufelzahlen und Leitungsverläufe sind angenähert und keine Herstellerdaten. Die Werte der Lektionen sind gerundete Lehrwerte für Startschub am Boden (Standardtag, Meereshöhe), aus Druckverhältnissen plausibel gerechnet.
