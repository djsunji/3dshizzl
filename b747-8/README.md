# Boeing 747-8, Lehrmodell mit Oberdeck

`b747-8/` ist ein interaktives 3D-Modell der Boeing 747-8 Intercontinental mit vier GEnx-2B in der Lackierung «Horizont» von ATPLReady. Die Seite ist noch auf Deutsch und hat noch ihr eigenes Menü, nicht den gemeinsamen Rahmen.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/b747-8](https://djsunji.github.io/3dshizzl/b747-8/)

- Zwei Modi: Modell (Bauteile ein- und ausblenden, Röntgen, Schnitte Hauptdeck und Oberdeck, Cockpit, Kabinen, Flugphasen, Fahrwerk, Krüger- und Landeklappen, vier Hydrauliksysteme, Schubumkehr) und Rundgang (9 Stationen: Masse, Oberdeck und Buckel, Raked Wingtip, GEnx-2B, Hochauftrieb, 18 Räder, Cockpit, zwei Decks, Systeme)
- Rumpf, Buckel, Cockpitfenster, Türen, Fenster, Flügelgrundriss, Triebwerkslage und Leitwerke sind über die Seiten- und Draufsicht im Boeing-Dokument «747-8 Airplane Characteristics for Airport Planning» (D6-58326-3 Rev E) gelegt und mit Fotos einer Lufthansa 747-8 von Wikimedia Commons verglichen
- Standplatz frei nach dem Flughafen Zürich

## Bauen

```sh
b747-8/src/build.sh
```

fügt `b747-8/src/js/*.js` zu `b747-8/b747.js` zusammen und kopiert `shell.html` nach `index.html`. Die Seite lädt three.js r128.

## Hinweis

Lehrmodell, kein offizielles Material von Boeing oder GE und nicht für operative Zwecke. Leitungsführung und Geräteorte sind schematisch, das Cockpit innen ist vereinfacht. Ob die 747-8 an allen vier Triebwerken Schubumkehr hat, ist nicht belegt; das Modell zeigt sie an allen vier.
