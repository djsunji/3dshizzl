# Boeing 777-9, Lehrmodell des längsten Verkehrsflugzeugs

`b777-9/` ist ein interaktives 3D-Modell der Boeing 777-9 (777X) mit zwei GE9X in der Lackierung «Horizont» von ATPLReady. Die Seite ist noch auf Deutsch und hat noch ihr eigenes Menü, nicht den gemeinsamen Rahmen.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/b777-9](https://djsunji.github.io/3dshizzl/b777-9/)

- Zwei Modi: Modell (Bauteile ein- und ausblenden, Röntgen, Struktur, Schnitte längs, oben offen und quer, Cockpit, Pilotensicht, Kabine, Flugphasen, Fahrwerk und Türen, Klappenhebel, Hydraulik L, C und R, RAT, APU, Grössenvergleich mit dem A321neo) und Rundgang (9 Stationen: Masse, Winglets, CFK-Flügel, GE9X, Hochauftrieb mit Drooped Spoilers, Sechsrad-Hauptfahrwerk, Cockpit, Kabine und Fracht, Systeme im Überblick)
- Rumpf, Flügelgrundriss, Triebwerkslage, Fahrwerk und Leitwerke sind über die Zeichnungen im Boeing-Dokument «777-9 Airplane Characteristics for Airport Planning» (D6-86073 Rev G) gelegt und decken sich in allen drei Ansichten auf Strichbreite; wo Zeichnung und Masszahl sich widersprechen, gilt die Masszahl
- Cockpitscheiben an einem Boeing-Foto der N779XW eingemessen (Kamerapose aus Türen und Bugrad, Restfehler 1,6 Pixel); jede Scheibe ist eine ebene Platte mit geraden Kanten, die Haut läuft darum herum in die runde Nase über
- Auf Wunsch von Dejan (15.12.2026, am 22.12.2026 bestätigt) feste Winglets statt der klappbaren Flügelspitzen der Serie: Spannweite rund 68,2 m statt 71,75 m (geklappt 64,85 m); die Texte weisen darauf hin
- Seit dem 22.12.2026: Der Flügel biegt sich im Flug nach oben (Vertex-Shader, `ANIM.flex.value` 0 bis 1, im Auszug für andere Seiten 0), fünf statt vier Klappenschienen-Verkleidungen je Seite und das Wirbelblech der Gondel nur auf der Rumpfseite (an Fotos der N779XW geprüft), Weiter-Leiste im Rundgang immer sichtbar
- Standplatz frei nach dem Flughafen Zürich

## Bauen

```sh
b777-9/src/build.sh
```

fügt `b777-9/src/js/*.js` zu `b777-9/b777.js` zusammen und kopiert `shell.html` nach `index.html`. Die Seite lädt three.js r128.

## Hinweis

Lehrmodell, kein offizielles Material von Boeing oder GE Aerospace und nicht für operative Zwecke. Leitungsführung und Geräteorte sind schematisch, das Cockpit innen ist vereinfacht. Die Gondelmitte liegt nach Mass bei 10,64 m seitlich, die Zeichnung zeigt rund 10,8 m.
