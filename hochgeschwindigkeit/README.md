# Hochgeschwindigkeitsflug: Mach, Stosswellen, Pfeilung, Buffet

`hochgeschwindigkeit/` (Seitentitel «High-Speed Flight: Mach, Shock Waves & Swept Wings», auf Englisch) zeigt den Hochgeschwindigkeitsflug für das Fach 081 Principles of Flight am A321neo (Dejan, 13.12.2026). Reiter Lessons · Mach · Shock · Sweep · Buffet.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/hochgeschwindigkeit](https://djsunji.github.io/3dshizzl/hochgeschwindigkeit/)

- Reiter Mach: A321neo über einer Wolkendecke mit den Druckwellen, die sie aussendet (waagrecht und senkrecht), von M 0.2 bis M 1.6 (über M 1 der Machkegel, nur als Begriff). Höhe und Temperaturabweichung einstellbar; oben rechts TAS, IAS, Aussentemperatur, Schallgeschwindigkeit. Steigflug mit 290 kt und M 0.78 und Sinkflug zurück, mit der Übergangshöhe (crossover); Diagramme Schallgeschwindigkeit über der Höhe und IAS/Mach im Steigflug
- Reiter Shock: Flügelstück im Schnitt mit der örtlichen Machzahl als Farbe, Schalllinie, Überschallgebiet, Verdichtungsstoss oben und unten, abgelöster Strömung, Druckpfeilen und Druckpunkt. Normales oder überkritisches Profil, Machzahl, Anstellwinkel, Wirbelgeneratoren. Ansicht «Aircraft: Mach tuck» mit wanderndem Druckpunkt und Mach-Trimmung. Diagramme örtliche Machzahl entlang der Sehne und Widerstandsanstieg (Mcrit, MDD)
- Reiter Sweep: links Dejans Dash 8-400 mit geradem Flügel (aus dash8-400/src über `dash8-400/src/dash8-auszug.js`, Fahrwerk eingefahren, Propeller drehen), rechts der A321neo mit Pfeilflügel nach Regler (geschert), gleicher Massstab und dasselbe Profil; M · cos Λ, Querströmung, Wollfäden im Langsamflug (gepfeilt reisst aussen zuerst ab); Pfeilung des A321neo per Knopf
- Reiter Buffet: Buffet-Grenzen als grosse Tafel mit dem A321neo (Low- und High-speed buffet, Coffin corner, FL 391, MMO 0.82); Masse, Querneigung, Schwerpunkt und eine Böe verschieben die Grenzen. Diagramm CL nötig und CL bei Buffet-Beginn
- 21 Lektionen in fünf Gruppen, je mit Erklärung, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `hochgeschwindigkeit/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Normatmosphäre, Mach/IAS, Stossgleichungen, Profilmodell, Pfeilung, Buffet-Grenzen, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` Bild, Himmel, Wolken, Farbskala; `30-flugzeug.js` A321neo, Druckwellen, Farben auf dem Flügel, Mach tuck; `40-profil.js` Flügelschnitt; `50-pfeilung.js`; `55-grenzen.js` Buffet-Tafel; `60-lektionen.js`; `70-start.js` Kameras, Anzeigen, Bedienung).

```sh
node hochgeschwindigkeit/src/build.js
```

schneidet die Aussenhaut des A321neo aus `a321neo/src/js/` aus (mit `a321neo/src/a321-auszug.js`).

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Normatmosphäre (ISA), Schallgeschwindigkeit 38,95 √T kt, Stossgleichungen exakt (normaler Stoss). Die örtliche Machzahl am Profil kommt aus einem einfachen Modell (Prandtl-Glauert/Kármán-Tsien mit vorgegebener Druckverteilung), Mcrit und MDD sind typische Werte, keine Messungen. Pfeilung: einfache Theorie M · cos Λ und eine grobe Kurve für echte Flügel. Buffet-Grenzen des A321neo geschätzt aus Flügelfläche 122,6 m², Masse bis 97 t und einer typischen CL-Buffet-Kurve; MMO 0.82, höchste Flughöhe FL 410. Für echte Werte gilt das Flughandbuch. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
