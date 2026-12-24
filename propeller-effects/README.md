# Propeller-Effekte (Propeller Effects)

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/propeller-effects](https://djsunji.github.io/3dshizzl/propeller-effects/)

`propeller-effects/index.html`, Fach 081: warum die Nase beim Start nach links zieht. 22 Lektionen in sechs Gruppen (Why the nose goes left, Torque reaction, Slipstream, P-factor, Gyroscopic precession, Flying with it), dazu drei freie Reiter: **Flight** (Fahrt, Leistung und Pedal frei wählen, jede Wirkung einzeln ansehen), **Take-off** (Startlauf mit und ohne Füsse, mit allen oder nur einer Wirkung) und **Fly** (Mittellinie selbst halten).

- **Flugzeuge:** Cessna 172 aus dem Repo, Spitfire V (Merlin, im Uhrzeigersinn), Spitfire XIV (Griffon, gegen den Uhrzeigersinn) und eine Spitfire mit zwei gegenläufigen Propellern. Die Spitfire stammt aus `fluegelformen/`, Fahrwerk, bewegliches Seitenruder, Fünfblattpropeller und längere Nase sind hier dazugebaut.
- **Vergleich:** Vier Cessnas starten nebeneinander und spüren je nur eine Wirkung. In den anderen Startläufen zeigt ein blasses Flugzeug denselben Start mit oder ohne Seitenruder.
- **Rechnung** (`src/js/05-rechnen.js`, ohne Browser prüfbar): Schub nach der Strahltheorie, Drall aus dem Drehmoment, P-Faktor aus dem Anstellwinkel jedes Blattstücks rund um die Scheibe, Präzession aus Trägheit, Drehzahl und Nickrate. Der Startlauf rechnet mit seitlich rutschenden Reifen, Radlasten, Seitenflosse und Seitenruder.
- **Vergrössert gezeichnet:** Drall 4-fach, Schiebewinkel 3-fach, Versatz des Schubs 5-fach, die schiefe Flosse und die Antwort des Kreisels stark. Der Propeller dreht langsamer als echt.
- **Lehrwerte, keine Herstellerdaten:** Leistung, Propeller und Massen liegen nahe am Original. Trägheiten, Seitenkräfte, Schiefstellung der Flosse, Rudermoment, Geschwindigkeiten und Wege sind gerundet.
- **Quellen:** FAA Airplane Flying Handbook, Kapitel über Spornradflugzeuge (Gieren nach links beim Anheben des Sporns), Zitat aus den Pilot's Notes der Spitfire XIV und XIX in einem Forum (starker Hang nach rechts). Nicht einzeln mit einer Quelle geprüft: die gegenläufigen Propeller später Spitfires und Seafires und die gegensinnig drehenden Motoren der Piper Seneca.

Bauen: `node propeller-effects/src/build.js`, prüfen: `node propeller-effects/src/pruefen.js` (420 Prüfungen). Nach Änderungen an `cessna-172/`, `propeller/src/c172-auszug.js`, `fluegelformen/src/js/30-typen.js`, `steuerung/src/js/20-szene.js`, `25-welt.js`, an `winglets/src/js/26-boden.js`, `30-stroemung.js`, `65-tafeln.js` oder an `gemeinsam/` neu bauen. Für Tests steht `window.PEF` bereit: `PEF.stop = true` hält die Bildschleife an, `PEF.frame(jetzt, dt)` zeichnet ein Bild, `PEF.openLesson(k, schritt)` öffnet eine Lektion, `PEF.act('kt:60')` drückt einen Knopf.
