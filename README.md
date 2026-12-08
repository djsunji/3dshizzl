# 3dshizzl

Interaktive 3D-Modelle, die direkt im Browser laufen.

## CFM LEAP-1A, Triebwerk im Schnitt

`leap-1a/` ist ein interaktives Schnittmodell des Mantelstromtriebwerks CFM LEAP-1A, das den Airbus A320neo antreibt.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/leap-1a](https://djsunji.github.io/3dshizzl/leap-1a/)

- 32 Baugruppen einzeln ein- und ausblenden oder durchsichtig schalten
- Längsschnitt (90°, 180°, 270°), Querschnitt und Explosionsansicht
- Triebwerkslauf vom Anlassen bis zum Startschub, mit Schubumkehr
- Beschriftungen, Messstationen mit Druck und Temperatur, Luftstrom
- Menüs ausblendbar, damit die Turbine das ganze Bild füllt (Knopf «Menü ausblenden» oder Taste M), Vollbild mit Taste F, wo der Browser es erlaubt
- Bedienung mit Maus oder Touch, eigenes Layout fürs Handy

Ziehen dreht, Mausrad oder zwei Finger zoomen, Rechtsklick verschiebt. Ein Klick auf ein Bauteil zeigt Aufgabe und Kenndaten, ein Doppelklick fährt heran.

### Öffnen

Am einfachsten über GitHub Pages (Link oben). Lokal genügt es, `leap-1a/index.html` im Browser zu öffnen. Die Seite lädt three.js (r128) und die Schriften aus dem Netz, braucht also eine Internetverbindung, aber keinen eigenen Server.

### Bauen

Die Quellen liegen in `leap-1a/src/`: `src/js/` enthält den Code in Teilen (Grundlagen, Fan, Kerntriebwerk, Wellen, Gondel, Systeme, Bedienung), `src/shell.html` die Seite mit Layout und Stil.

```sh
sh leap-1a/src/build.sh
```

fügt alles zu `leap-1a/index.html` und `leap-1a/leap1a.js` zusammen.

### Hinweis

Lehrmodell mit den Hauptabmessungen des Originals, kein offizielles Material von CFM International. Grundlage sind öffentlich zugängliche Angaben: EASA-Kennblatt E.110, Schulungsunterlagen zum A320neo und Angaben von CFM. Innere Konturen, Schaufelzahlen und Leitungsverläufe sind angenähert und keine Herstellerdaten.
