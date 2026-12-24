# 3dshizzl

Interaktive 3D-Modelle für die ATPL-Theorie. Sie laufen direkt im Browser, auch am Handy, und sollen später in die App ATPLReady.

**[Startseite öffnen](https://djsunji.github.io/3dshizzl/)**: alle Modelle nach Fach und Thema, mit Suche und Lernfortschritt.

## Aufbau des Repos

| Ort | Inhalt |
|---|---|
| `<modell>/` | Ein Ordner je Modell, zugleich seine Adresse: `djsunji.github.io/3dshizzl/<modell>/` |
| `<modell>/README.md` | Beschreibung, Bauen, Prüfen und Quellen dieses Modells |
| `<modell>/src/` | Quellen. `<modell>/index.html` entsteht daraus und wird nicht von Hand geändert |
| [`gemeinsam/`](gemeinsam/) | Rahmen aller Seiten (Menü, Lektionen, Farben), Wolken und Auszüge der Flugzeuge |
| `index.html` | Startseite mit der Liste aller Modelle |
| `start/` | Vorschaubilder der Startseite |

Befehle in den Anleitungen gelten vom Hauptordner aus.

Die Ordner bitte nicht umbenennen oder verschieben: Ihre Namen sind die Adressen im Netz, und viele Modelle bauen Teile aus anderen Ordnern ein.

## Neues Modell eintragen

1. Ordner mit `src/`, gebauter `index.html` und eigener `README.md` anlegen.
2. Vorschaubild `start/<modell>.webp` ablegen (720 × 450, ohne Menü und Beschriftung).
3. In `index.html` einen Eintrag in `M` ergänzen und den Ordner in `G` einem Thema oder in `A` einer Flugzeugart zuordnen.
4. `node gemeinsam/uebersicht.js` ausführen. Das prüft die Schritte 1 bis 3 und schreibt die Liste unten neu.

## Alle Modelle

<!-- liste:anfang (geschrieben von gemeinsam/uebersicht.js, nicht von Hand ändern) -->

337 Modelle, geordnet nach dem Hauptfach. Ein Fach anklicken, um es aufzuklappen.

<details>
<summary><b>010 Air Law</b> (26)</summary>

**Rules & airspace**

- [Rules of the Air: Right of Way, Lights & Interception](vorflug/)
- [VMC Minima & Special VFR](vmc-minima/)
- [Airspace Structure & Classes](luftraum/)
- [Drones & U-space](drohnen/)
- [Air Traffic Services](flugsicherung/)
- [Lost Communications](funkausfall/)
- [En-route Separation & the North Atlantic](staffelung/)
- [Altimeter Setting: QNH, QFE & Standard](hoehenmesser/)

**Aerodromes**

- [Aerodrome Design: Obstacle Surfaces & Safety Areas](flugplatz/)
- [Runway Strength: ACR & PCR](runway-strength/)
- [Runway Lighting, Markings & Radio Aids](piste/)
- [Heliport Design](heliport/)
- [Taxiing, Signs & Runway Incursion](rollen/)
- [Runway Debris (FOD)](runway-debris/)
- [Rescue & Fire Fighting](feuerwehr/)

**Approach procedures**

- [Instrument Procedures: Holding, SID, STAR & Approach](verfahren/)
- [Circling & Visual Approach](circling/)
- [Arrival Sequencing](arrival-sequencing/)
- [Parallel Runways](parallelpisten/)

**Law, licences & airworthiness**

- [ICAO & International Air Law](luftrecht/)
- [Licences & Flight Time Limits](lizenzen/)
- [Airworthiness & MEL](lufttuechtigkeit/)
- [Airline Business Models: Networks, Turnarounds & Freedoms](geschaeftsmodelle/)

**Rescue, accidents & security**

- [Search & Rescue](suche-rettung/)
- [Accident Investigation & Flight Recorders](unfall/)
- [Unlawful Interference & Security](sicherheit/)

</details>

<details>
<summary><b>021 Airframe &amp; Systems</b> (47)</summary>

**Engines & propellers**

- [How a Turbofan Engine Works](leap-1a/)
- [Thrust & Propulsive Efficiency](thrust/)
- [Propfan & Open Rotor](propfan/)
- [Engine Intakes](engine-intakes/)
- [Inside the Compressor](verdichter/)
- [Turbine Blades, Cooling & Creep](turbinenschaufeln/)
- [Fan Blade-Off & Containment](blade-off/)
- [Inside the Combustion Chamber](brennkammer/)
- [Engine Inspection & Borescope](borescope/)
- [Engine Start & Malfunctions](triebwerksstart/)
- [Engine Oil & Bearings](engine-oil/)
- [Auxiliary Power Unit](apu/)
- [Engine Control & FADEC](fadec/)
- [Electric & Hydrogen Propulsion](elektroantrieb/)
- [The Geared Turbofan](pw1900g/)
- [The Largest Turbofan](ge9x/)
- [The Low-Bypass Turbofan](jt8d/)
- [The Turboprop](pw150a/)
- [How a Propeller Works](propeller/)
- [Piston Engine & Light Aircraft Systems](cessna-172/)
- [Carburettor Icing & Mixture](vergaser/)
- [Magnetos & Ignition](zuendung/)
- [Turbocharger & Diesel Engine](turbolader/)
- [Two-Stroke & Rotax Engines](two-stroke-rotax/)

**Aircraft systems**

- [Airliner Systems: Hydraulics, Gear, Electrics & Fuel](systeme-e195/)
- [Hydraulic Components](hydraulik/)
- [Helicopter Transmission](getriebe-helikopter/)
- [Fire Detection & Extinguishing](brandschutz/)
- [Landing Gear, Wheels & Brakes](fahrwerk/)
- [Reversers, Spoilers & Autobrake](reversers/)
- [Electrical Basics](elektrik/)
- [Emergency Electrical Power](notstrom/)
- [Generators in Parallel](generatoren-parallel/)
- [Wiring Faults & Arcing](wiring-faults/)
- [Air Conditioning & Bleed Air](klimaanlage/)
- [Pressurisation, Oxygen & Hypoxia](druckkabine/)
- [Water & Waste Systems](wasser/)
- [Aviation Fuel](treibstoff/)
- [Fuel Tank Inerting](inerting/)
- [Fuel Leak & Imbalance](treibstoffleck/)
- [Doors, Windows & Rain Protection](tueren/)

**Airframe & flight controls**

- [Airframe Loads & Fatigue](struktur/)
- [How an Airliner Is Built](bauweise/)
- [Hidden Composite Damage](hidden-composite-damage/)
- [Fly-by-Wire: Control Laws & Protections](fly-by-wire/)
- [Whole-Aircraft Parachute](airframe-parachute/)
- [Principles of Flight & Aircraft Systems](e195-e2/)

</details>

<details>
<summary><b>022 Instrumentation</b> (17)</summary>

**Instruments & sensors**

- [Flight Instruments: Pitot-Static, Gyros & Compass](instrumente/)
- [Moving Horizon or Moving Aircraft](attitude-formats/)
- [Gyro Drift & Topple](gyro-drift/)
- [AHRS & MEMS Gyros](ahrs/)
- [Airspeeds: IAS to Mach](airspeeds/)
- [Sensors & Engine Instruments](sensoren/)
- [Radio Altimeter](radiohoehe/)
- [Unreliable Airspeed](unreliable-airspeed/)
- [Angle of Attack Sensors](aoa-sensors/)

**Cockpit computers & warnings**

- [EFIS, Autopilot & FMS](cockpit-systeme/)
- [Programming the FMS](fms/)
- [Autoland](autoland/)
- [Head-up Display & Synthetic Vision](hud/)
- [Computers & Data Buses](bordrechner/)
- [Warning Systems](warnsysteme/)
- [Yaw Damper & Mach Trim](yaw-damper/)
- [Collision Avoidance: TCAS & Terrain Warning](tcas/)

</details>

<details>
<summary><b>031 Mass &amp; Balance</b> (6)</summary>

**Loading & balance**

- [Mass & Balance: Loading, CG & Trim](beladung/)
- [Load Sheet & Last-Minute Changes](loadsheet/)
- [CG in Flight](cg-in-flight/)
- [Aircraft Weighing & Standard Masses](waegung/)
- [Cargo Loading & Floor Limits](fracht/)

**Helicopter mass & balance**

- [Helicopter Mass & Balance](helicopter-balance/)

</details>

<details>
<summary><b>032 Performance</b> (12)</summary>

**Take-off & landing**

- [Take-off & Landing Performance](startstrecken/)
- [Reduced Thrust & Take-off Optimisation](startschub/)
- [Intersection Take-off](intersection-takeoff/)
- [Rejected Take-off](rejected-takeoff/)
- [Hot & High Airports](hot-and-high/)
- [Ferry Flights](ferry-flights/)
- [Contaminated Runways & Braking](pistenzustand/)
- [Light Aircraft Performance: Class B](klasse-b/)

**Climb**

- [Best Angle & Best Rate of Climb](best-climb/)
- [Engine-Out Departure](engine-out-departure/)

**En route**

- [Driftdown & Cruise Performance](driftdown/)
- [Range, Endurance & Cost Index](reichweite/)

</details>

<details>
<summary><b>033 Flight Planning</b> (15)</summary>

**Plan & fuel**

- [Flight Plan, NOTAM & Slots](flugplan/)
- [Reading an Operational Flight Plan](ofp/)
- [Fuel Planning](treibstoffplanung/)
- [Fuel Tankering & Emissions](fuel-tankering/)
- [Minimum Fuel & Mayday Fuel](minimum-fuel/)
- [Alternates & Planning Minima](alternates/)
- [EDTO, Critical Point & Point of No Return](edto/)

**Route & profile**

- [Flight Profile: Climb, Cruise & Descent](flugprofil/)
- [Step Climb & Optimum Altitude](step-climb/)
- [Minimum Time Tracks](min-time-tracks/)
- [Descent & Glide Path Planning](sinkflug/)
- [Minimum Altitudes & Route Charts](mindesthoehen/)
- [Free Route Airspace](free-route-airspace/)

**Charts**

- [Reading an Approach Chart](anflugkarte/)
- [Cold Temperature Corrections](cold-temperature/)

</details>

<details>
<summary><b>034 Performance (Helicopters)</b> (1)</summary>

**Performance**

- [Helicopter Performance: Category A](helikopter-leistung/)

</details>

<details>
<summary><b>040 Human Performance</b> (19)</summary>

**Body & health**

- [The Body in Flight: Heart, Blood, Hearing & G-Forces](koerper/)
- [The Eye & Night Vision](auge/)
- [Spatial Disorientation: Balance & Vision](orientierung/)
- [Motion Sickness](motion-sickness/)
- [Body Clock: Fatigue, Sleep & Jet Lag](muedigkeit/)
- [Health & Toxic Hazards](gesundheit/)
- [Cosmic Radiation](strahlung/)
- [Pilot Incapacitation](incapacitation/)

**Mind & teamwork**

- [Human Information Processing](informationsverarbeitung/)
- [Learning & Skill](learning-skill/)
- [Inside a Full Flight Simulator](flight-simulator/)
- [Cockpit Design & Ergonomics](cockpit-design/)
- [Situational Awareness](situational-awareness/)
- [Sterile Cockpit & Checklists](sterile-cockpit/)
- [Stress & Decision Making](stress-entscheidung/)
- [Automation Surprise](automation-surprise/)
- [Pilot Monitoring](pilot-monitoring/)
- [Human Error, CRM & Threat and Error Management](crm-tem/)
- [Hazardous Attitudes & Startle](hazardous-attitudes/)

</details>

<details>
<summary><b>050 Meteorology</b> (54)</summary>

**Atmosphere**

- [Standard Atmosphere & Density Altitude](isa/)
- [Humidity & Dew Point](luftfeuchte/)
- [Stability, Lapse Rates & Clouds](atmosphaere/)
- [Cloud Atlas](wolkenatlas/)
- [Halos, Glories & Rainbows](halos/)
- [Contrails](contrails/)
- [Air Masses & Visibility](luftmassen/)
- [Precipitation](niederschlag/)
- [Tropopause](tropopause/)
- [Upper Winds & Contour Charts](hoehenwind/)
- [Global Circulation & Climate](zirkulation/)
- [Polar Vortex & Sudden Warming](polar-vortex/)
- [El Niño & NAO](el-nino/)

**Pressure systems & storms**

- [Pressure Systems, Fronts & Weather Hazards](wettersystem/)
- [Bomb Cyclones](bomb-cyclones/)
- [Blocking Highs & Cut-off Lows](blocking/)
- [Atmospheric Rivers](atmospheric-rivers/)
- [Supercells, Tornadoes & Severe Thunderstorms](superzelle/)
- [Squall Lines](squall-line/)
- [Waterspouts & Dust Devils](waterspouts/)
- [Wildfire Smoke & Fire Clouds](wildfire-smoke/)
- [Tropical Revolving Storms: Hurricanes, Typhoons & Cyclones](hurrikan/)
- [Medicanes](medicanes/)
- [Monsoon, ITCZ & Trade Winds](monsun/)
- [Polar Lows & Arctic Cold-Air Outbreaks](polartief/)
- [Lake-Effect Snow](lake-effect-snow/)

**Local winds**

- [Local Winds & Turbulence](lokalwinde/)
- [Urban Heat Islands](urban-heat-islands/)
- [Inversions & Low-Level Jet](inversionen/)
- [Gravity Waves & Morning Glory](gravity-waves/)
- [Foehn: South Foehn, North Foehn & Mountain Waves](foehn/)
- [Bise: Cold North-East Wind over the Swiss Plateau](bise/)
- [Mistral & Tramontane: Gap Winds of Southern France](mistral/)
- [Bora: The Cold Downslope Wind of the Adriatic](bora/)
- [Scirocco: Hot Wind from the Sahara](scirocco/)

**Weather hazards**

- [Aircraft Icing: Ice, Protection & De-Icing](vereisung/)
- [Jet Stream & Clear-Air Turbulence](jetstream/)
- [High-Altitude Ice Crystals](ice-crystals/)
- [Lightning & Static](blitzschlag/)
- [Sprites & Blue Jets](sprites/)
- [Fog & Low Visibility Operations](nebel/)
- [Sea Fog](sea-fog/)
- [Ice Fog & Diamond Dust](ice-fog/)
- [White-out & Brown-out](whiteout/)
- [Volcanic Ash: Avoidance & Encounter](vulkanasche/)
- [Mountain Flying: Over the Gotthard in a C172](gebirgsflug/)
- [Sandstorm & Haboob](haboob/)
- [Space Weather](weltraumwetter/)

**Reports & images**

- [METAR to Sky: Weather Reports in 3D](metar/)
- [How Weather Is Measured](wettermessung/)
- [Satellite & Radar Images](satellitenbild/)
- [Reading a Synoptic Chart](bodenkarte/)
- [Significant Weather Charts & SIGMET](sigwx/)
- [How Forecasts Are Made](forecasts/)

</details>

<details>
<summary><b>061 General Navigation</b> (12)</summary>

**Earth, time & charts**

- [Position, Distance & Direction on the Earth](navigationsglobus/)
- [Time, Sunrise & Twilight](zeit/)
- [Chart Projections: Mercator, Lambert & Polar Stereographic](karten/)
- [Polar & Grid Navigation](polar-grid/)
- [Star Navigation](star-navigation/)

**Compass & dead reckoning**

- [Compass Swing & Magnetism](compass-swing/)
- [Why Runways Get New Numbers](runway-numbers/)
- [Wind Triangle & Dead Reckoning](winddreieck/)
- [Relative Motion & Closing Speed](relative-motion/)
- [VFR Navigation: Chart, Clock & Compass in a C172](sichtnavigation/)
- [Mental Maths for Pilots](mental-maths/)
- [The Flight Computer](flight-computer/)

</details>

<details>
<summary><b>062 Radio Navigation</b> (18)</summary>

**Radio aids & radar**

- [Antennas & Modulation](antennen/)
- [Radio Propagation: HF, VHF & SATCOM](funk/)
- [Radio Navigation: VOR, ADF, RMI & HSI](funknavigation/)
- [DME from the Inside](dme/)
- [NDB & ADF from the Inside](ndb/)
- [VOR from the Inside](vor/)
- [VDF & Homing](vdf-homing/)
- [ILS from the Inside](ils/)
- [GBAS & MLS](gbas-mls/)
- [Primary, Secondary & Weather Radar](radar/)
- [Weather Radar in the Cockpit](wetterradar/)
- [Radar Vectors & PAR](radar-vectors/)
- [ADS-B & Surveillance](adsb/)
- [CPDLC & ACARS](datalink/)

**Satellite & inertial navigation**

- [Satellite Navigation: GNSS, DOP & RAIM](gnss/)
- [GNSS Jamming & Spoofing](gnss-stoerung/)
- [PBN: RNAV, RNP, RF Legs & LPV](pbn/)
- [Inertial Navigation: Laser Gyros & Drift](traegheitsnavigation/)

</details>

<details>
<summary><b>070 Operational Procedures</b> (30)</summary>

**Hazards & emergencies**

- [Wake Turbulence & Windshear](wirbelschleppen/)
- [Bird Strike & Wildlife](vogelschlag/)
- [Dangerous Goods in the Cargo Hold](gefahrgut/)
- [Smoke, Evacuation & Ditching](notfall/)
- [Emergency Descent](emergency-descent/)
- [Lithium Battery Fire](lithium-battery/)
- [Medical Emergency & Diversion](medical-diversion/)
- [Fuel Jettison & Overweight Landing](treibstoffablass/)
- [Tail Strike & Bounced Landing](tail-strike/)
- [Turbulence in the Cabin](turbulence-cabin/)
- [Runway Excursion](runway-excursion/)
- [Abnormal Gear Landing](abnormal-gear/)
- [All Engines Out](all-engines-out/)
- [Survival After Landing](survival/)

**Operations**

- [Operator, AOC & Safety Management](operator/)
- [Flight Data Monitoring](flight-data-monitoring/)
- [Electronic Flight Bag](efb/)
- [Pushback, Jet Blast & Ground Handling](pushback/)
- [De-icing Fluids & Holdover Time](enteisung/)
- [Stabilised Approach & Go-around](stabilised-approach/)
- [Steep Approach: London City](steilanflug/)
- [RVSM: Reduced Vertical Separation](rvsm/)
- [Polar Operations](polar-operations/)
- [Noise Abatement: NADP 1 & 2 and Continuous Descent](laerm/)
- [Helicopter Offshore & Hoist](offshore-hoist/)
- [Helicopter Ditching & Floats](helicopter-ditching/)
- [Helicopter External Loads](external-loads/)
- [Confined Areas & Pinnacles](confined-areas/)
- [Aerial Firefighting](aerial-firefighting/)
- [Night Vision Goggles & HEMS](nvg-hems/)

</details>

<details>
<summary><b>081 Principles of Flight</b> (37)</summary>

**Lift, drag & high speed**

- [Where Lift Comes From](auftrieb/)
- [Boundary Layer & Stall](grenzschicht/)
- [High-Lift Devices: Flaps, Slats & Krueger Flaps](hochauftrieb/)
- [Parasite Drag](widerstand/)
- [Back Side of the Power Curve: Slower Needs More Thrust](power-curve/)
- [Induced Drag & Winglets](winglets/)
- [Formation Flight & Wake Surfing](formation-flight/)
- [Ground Effect](ground-effect/)
- [Flying in Ground Effect Only: Ekranoplan](ekranoplan/)
- [Frost on the Wing](wing-frost/)
- [Wing Planforms & Configurations](fluegelformen/)
- [Delta Wings & Vortex Lift](delta-wings/)
- [Vortex Generators & Wing Fences](vortex-generators/)
- [High-Speed Flight: Mach, Shock Waves & Swept Wings](hochgeschwindigkeit/)
- [Supercritical Wing](supercritical/)
- [Coffin Corner: Stall Meets Mach Limit](coffin-corner/)
- [Sonic Boom & Area Rule](sonic-boom/)

**Control & manoeuvres**

- [Stability & Control: Static & Dynamic Modes](stabilitaet/)
- [Flight Controls & Flutter](steuerung/)
- [Aileron Reversal & Wing Twist](aileron-reversal/)
- [Stabiliser Trim & Runaway](trimmung/)
- [Thrust Line & Pitch](thrust-line/)
- [Propeller Effects](propeller-effects/)
- [Adverse Yaw & Roll Control](adverse-yaw/)
- [Turning Flight: Bank, Radius, Slip & Skid](kurvenflug/)
- [Flight Envelope: V-n Diagram, Gusts & Spin](flugbereich/)
- [Gust Load Alleviation](gust-load-alleviation/)
- [Upset Recovery: Nose High, Nose Low & Stall](upset-recovery/)
- [Pilot-Induced Oscillation: When the Pilot Swings the Aircraft](pio/)
- [Spin & Recovery](spin-recovery/)
- [Tailplane Stall](tailplane-stall/)
- [Deep Stall & T-Tail](deep-stall/)
- [VMCA & Asymmetric Thrust: Engine Failure at the Edge of Control](vmca/)
- [Crosswind & Landing Technique](seitenwind/)
- [Gliding & Speed to Fly](segelflug/)
- [Seaplanes & Water Take-off](seaplanes/)
- [Forced Landing: Engine Failure in a C172](notlandung/)

</details>

<details>
<summary><b>082 Principles of Flight (H)</b> (14)</summary>

**Rotor aerodynamics**

- [Dissymmetry & Translational Lift](translational-lift/)
- [Vortex Ring & Rotor Limits](rotorgrenzen/)
- [Rotor Heads](rotorkoepfe/)
- [Rotor Configurations](rotor-configurations/)
- [Tiltrotor & Compound Helicopter](tiltrotor/)
- [Rotor Vibration, Track & Balance](rotor-balance/)
- [Blade Slap & Rotor Noise](blade-slap/)

**Engine failure & autorotation**

- [Autorotation](autorotation/)
- [Autogyro](autogyro/)

**Slope landing & rollover**

- [Slope Landing & Dynamic Rollover](slope-rollover/)

**Low-g & mast bumping**

- [Low-G & Mast Bumping](low-g/)

**Ground resonance**

- [Ground Resonance](ground-resonance/)

**Stability & autopilot**

- [Helicopter Stability & Autopilot](helicopter-stability/)

**Anti-torque & tail rotor**

- [Tail Rotor, Fenestron & NOTAR](heckrotor/)

</details>

<details>
<summary><b>Aircraft</b> (31)</summary>

**Airliners & business jets**

- [Airbus A321neo](a321neo/)
- [Embraer E195-E2](e195-e2/)
- [Bombardier CRJ900](crj900/)
- [Pilatus PC-24](pc-24/)
- [De Havilland Canada Dash 8‑400](dash8-400/)
- [Boeing 737-200](b737-200/)
- [Airbus A350-900](a350-900/)
- [Boeing 787-9 Dreamliner](b787-9/)
- [Boeing 777-9](b777-9/)
- [Boeing 747-8 Intercontinental](b747-8/)
- [Airbus A380-800](a380/)
- [Concorde](concorde/)
- [Junkers Ju 52](ju-52/)

**Light aircraft**

- [Cessna 172 Skyhawk](cessna-172/)
- [Piper Arrow (PA-28R)](piper-arrow/)
- [Piper Seneca V](piper-seneca/)
- [Diamond DA42](da42/)
- [Pilatus PC-12 NGX](pc-12/)

**Helicopters**

- [Robinson R44 Raven II](r44/)
- [Schweizer 300C](schweizer-300c/)
- [Airbus H125](h125/)
- [Airbus H145](h145/)
- [Agusta A109S Grand](a109/)
- [Sikorsky UH-60L Black Hawk](uh-60/)
- [Boeing CH-47F Chinook](ch-47/)

**Military & spy planes**

- [F/A-18C Hornet, Swiss Air Force](fa-18c/)
- [F-22A Raptor](f-22/)
- [F-35B Lightning II](f-35b/)
- [Lockheed SR-71 Blackbird](sr-71/)
- [Lockheed U-2A](u-2a/)
- [Lockheed C-130H Hercules](c-130/)

</details>

<!-- liste:ende -->
