# Letzter Schritt von assemble.py (Dejan, 11.12.2026): gemeinsamer Rahmen A (gemeinsam/rahmen.css und rahmen.js),
# Oberfläche auf Englisch (Paare in english.json: [Art, Deutsch, Englisch]) und das Flugzeug nur noch in der Luft
# (kein Standplatz Zürich, keine Bodengeräte). Arbeitet auf s, wie die rep()-Schritte in assemble.py.
import json
ROOT = os.path.dirname(os.path.dirname(V3.rstrip('/'))) + '/'
rahmen_css = open(ROOT + 'gemeinsam/rahmen.css', encoding='utf-8').read().rstrip('\n')
rahmen_js = open(ROOT + 'gemeinsam/rahmen.js', encoding='utf-8').read().rstrip('\n')

# ---------------- Seite: Kopf, Bühne, Panel mit Lessons · Parts · View · Info ----------------
rep('<html lang="de">', '<html lang="en">')
s = re.sub(r'<title>[^<]*</title>', '<title>Principles of Flight &amp; Aircraft Systems · ATPLReady</title>', s, count=1)
rep('family=Barlow:wght@400;500;600&', 'family=Inter:wght@400;500;600;700;800&family=Barlow:wght@400;500;600&')
i = s.index('<body>'); j = s.index('<script src="https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js">')
TABS = s_tabs = '''<nav class="ar-tabs" role="tablist" aria-label="Menu"><button type="button" class="ar-tab" role="tab" data-tab="lessons" aria-selected="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v14H4zM8 9h8M8 13h5"/></svg>Lessons</button><button type="button" class="ar-tab" role="tab" data-tab="parts" aria-selected="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5"/></svg>Parts</button><button type="button" class="ar-tab" role="tab" data-tab="view" aria-selected="false"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/></svg>View</button><button type="button" class="ar-tab" role="tab" data-tab="info" aria-selected="false"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>Info</button></nav>'''
BODY = '''<body class="ar-body">
<div id="app" class="ar">
<header class="ar-head">
  <a class="ar-brand" href="../">ATPL<b>Ready</b></a><span class="ar-sep"></span>
  <div class="ar-title"><h1>Principles of Flight &amp; Aircraft Systems</h1><p>Lift, drag, stall, stability and high-speed flight on the Embraer E195-E2</p></div><span class="ar-chip" title="021 Airframe, Systems &amp; Power Plant · 022 Instrumentation · 081 Principles of Flight">021 Airframe, Systems &amp; Power Plant · 022 Instrumentation · 081 Principles of Flight</span>
  <div class="ar-act">
    <button type="button" class="ar-btn" data-ar="menu" aria-expanded="true" title="Hide menu (M)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v14H4zM15 5v14"/></svg><span class="ar-lbl">Hide menu</span></button>
    <button type="button" class="ar-btn" data-ar="fs" aria-pressed="false" title="Full screen (F)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg><span class="ar-lbl">Full screen</span></button>
  </div>
</header>
<section id="stage" class="ar-stage" aria-label="Aircraft scene">
  <div id="status" class="status">Loading the aircraft …</div>
  <div id="labels"></div>
  <div class="views ar-views" id="views" role="toolbar" aria-label="Camera views"></div>
  <div id="tip" class="tip" hidden></div>
  <div id="hud" class="hud" hidden></div>
  <article id="info" class="info" hidden aria-live="polite">
   <button class="x" id="infoClose" aria-label="Close details">×</button>
   <p class="ata" id="infoAta"><i></i><span></span></p>
   <h2 id="infoName"></h2>
   <p id="infoDesc"></p>
   <dl id="infoData"></dl>
   <div class="row"><button class="btn" id="infoFocus">Zoom in</button><button class="btn" id="infoSolo">This system only</button><button class="btn" id="infoSys">Explain system</button></div>
  </article>
  <article id="sysCard" class="info sys" hidden>
   <button class="x" id="sysClose" aria-label="Close explanation">×</button>
   <p class="ata" id="sysAta"><i></i><span></span></p>
   <h2 id="sysName"></h2>
   <div class="tabs" id="sysCardTabs" role="tablist" aria-label="Part of the explanation"><button type="button" role="tab" data-t="o" aria-selected="true">Overview</button><button type="button" role="tab" data-t="f" aria-selected="false">Function</button><button type="button" role="tab" data-t="p" aria-selected="false">ATPL exam</button></div>
   <section class="tp" data-p="o"><p id="sysDesc"></p><dl id="sysData"></dl></section>
   <section class="tp" data-p="f" hidden><ul id="sysHow"></ul></section>
   <section class="tp" data-p="p" hidden><ul id="sysAtpl"></ul></section>
   <div class="row nav"><button class="btn" id="sysPrev" aria-label="Previous system">‹</button><span class="pos" id="sysPos"></span><button class="btn" id="sysNext" aria-label="Next system">›</button></div>
  </article>
  <figure id="foilCard" class="foil" hidden><figcaption><b>Aerofoil section</b><span class="lp"><i style="--c:var(--suc)"></i>Suction</span><span class="lp"><i style="--c:var(--prs)"></i>Overpressure</span><span><i style="--c:var(--fl)"></i>Streamlines</span></figcaption><svg id="foilSvg" viewBox="0 0 340 176" role="img" aria-label="Aerofoil section with airflow, pressure distribution, centre of pressure and lift"></svg></figure>
  <p class="hint">Drag to rotate, right mouse button or two fingers to pan, wheel or pinch to zoom. Click a part for details.</p>
</section>
<aside id="side" class="ar-side">
  ''' + TABS + '''
  <div class="ar-panel" data-panel="lessons">
   <p class="ar-intro">EASA ATPL 081: the aircraft is flying; arrows and angles show the aerodynamics. Choose a lesson and change the values.</p>
   <div class="les" id="lessons"></div>
   <div id="lesPark" hidden>
   <h3 class="ar-h3" id="lesDemoH">Demonstration</h3>
   <p class="stepNote" id="stepNote"></p>
   <h3 class="ar-h3" id="lesOwnH">Set it yourself</h3>
   <div id="pofCtl"></div>
   <div id="pofShow"></div>
   <figure id="chartBox" hidden><figcaption id="chartT"></figcaption><div class="lg" id="chartLg"></div><div class="cv"><canvas id="chartC" role="img" aria-label="Chart for the lesson"></canvas><div class="ctip" id="chartTip" hidden></div></div></figure>
   </div>
  </div>
  <div class="ar-panel" data-panel="parts" hidden>
   <p class="ar-intro">Systems by ATA chapter. Tap a system to show or hide it, «Info» explains it, «only» shows it alone.</p>
   <div class="row" style="margin-bottom:8px"><button class="btn" id="sysTour">Explain systems</button><button class="btn" id="allSys">All systems</button><button class="btn" id="noSys">Shell only</button></div>
   <ul id="layers"></ul>
  </div>
  <div class="ar-panel" data-panel="view" hidden>
   <h3 class="ar-h3">Display</h3>
   <div class="ctl"><label for="skinOp">Outer skin</label><input type="range" id="skinOp" min="0" max="100" value="100"><output id="skinOpV">100 %</output></div>
   <div class="ctl two"><label for="cutMode">Cut</label><select id="cutMode"><option value="off">no cut</option><option value="z">Longitudinal section</option><option value="x">Cross-section</option></select></div>
   <div class="ctl" id="cutRow" hidden><label for="cutPos">Cut position</label><input type="range" id="cutPos" min="0" max="1000" value="500"><output id="cutPosV"></output></div>
   <label class="sw"><input type="checkbox" id="optLabels"> Labels</label>
   <label class="sw"><input type="checkbox" id="optDims"> Dimensions</label>
   <label class="sw"><input type="checkbox" id="optNight"> Night, lights on</label>
   <h3 class="ar-h3">Move</h3>
   <div class="row" style="margin-bottom:8px">
    <button class="btn" id="bGear" aria-pressed="false">Gear retracted</button>
    <button class="btn" id="bDoors" aria-pressed="false">Open doors</button>
    <button class="btn" id="bRat" aria-pressed="false">Extend RAT</button>
    <button class="btn" id="bApu" aria-pressed="false">Start APU</button>
   </div>
   <div class="ctl one"><label>Flaps and slats</label><div class="seg" id="flapSeg" role="group" aria-label="Flap setting"></div></div>
   <div class="ctl"><label for="cSpd">Spoilers</label><input type="range" id="cSpd" min="0" max="100" value="0"><output id="cSpdV">0 %</output></div>
   <div class="ctl"><label for="cAil">Roll</label><input type="range" id="cAil" min="-100" max="100" value="0"><output id="cAilV">0</output></div>
   <div class="ctl"><label for="cEle">Pitch</label><input type="range" id="cEle" min="-100" max="100" value="0"><output id="cEleV">0</output></div>
   <div class="ctl"><label for="cRud">Yaw</label><input type="range" id="cRud" min="-100" max="100" value="0"><output id="cRudV">0</output></div>
   <div class="row"><button class="btn" id="bNeutral">Controls neutral</button></div>
  </div>
  <div class="ar-panel" data-panel="info" hidden>
   <h3 class="ar-h3">Embraer E195-E2</h3>
   <p class="ar-intro">Embraer ERJ 190-400, ICAO type code E295, in ATPLReady livery.</p>
   <div class="figs">
    <div><b>41.6 m</b><span>Length</span></div>
    <div><b>35.12 m</b><span>Wingspan</span></div>
    <div><b>10.8 m</b><span>Max. height</span></div>
    <div><b>103 m²</b><span>Wing area</span></div>
    <div><b>61.5–62.5 t</b><span>MTOW</span></div>
    <div><b>120–146</b><span>Seats, 2-2</span></div>
    <div><b>2 × PW1900G</b><span>Geared turbofan</span></div>
    <div><b>M 0.82</b><span>MMO, FL410 max.</span></div>
   </div>
   <h3 class="ar-h3">About the model</h3>
   <div class="note">
    <p>Dimensions, cabin, cargo, fuel and masses from the <a href="https://www.embraer.com/media/vmsjxvk5/e-jets-e2_apm_e-jetse2.pdf">Embraer Airport Planning Manual E-Jets E2</a>; performance data from <a href="https://en.wikipedia.org/wiki/Embraer_E-Jet_E2_family">Wikipedia</a>.</p>
    <p>Fuselage contour, tail, landing gear and door positions follow the drawings and tables of the APM, the cockpit windows the side view. Routing of lines, positions of sensors, antennas and equipment, and flap angles are schematic. The engine is a placeholder. Livery based on the ATPLReady A350 picture.</p>
    <p>System explanations follow the EASA ATPL learning objectives 021 and 022, simplified.</p>
    <p>Principles of flight: ISA atmosphere and simplified aerodynamics with plausible values, no data from the flight manual. Reference wing 103 m², MAC 3.67 m, wingspan 35.12 m. The arrows for thrust, drag and tailplane load are enlarged five times and the airflow is slowed down. The aerofoil section is a Joukowski approximation.</p>
   </div>
   <h3 class="ar-h3">Keys</h3>
   <p class="ar-intro">M hides or shows the menu, F switches full screen.</p>
  </div>
  <div hidden><div class="mode" id="modeTabs"><button data-m="sys"></button><button data-m="pof"></button></div><div id="paneSys"></div><div id="panePof"></div><select id="envSel"><option value="studio">studio</option></select></div>
</aside>
</div>
<script>
''' + rahmen_js + '''
</script>
'''
s = s[:i] + BODY + s[j:]

# ---------------- Stil: Rahmen zuerst, alte Farben auf die Farben von ATPLReady ----------------
k = s.index('<style>') + len('<style>')
s = s[:k] + '\n' + rahmen_css + '\n' + s[k:]
CSS = '''
/* Rahmen A: alte Farbnamen zeigen auf die Farben von ATPLReady */
:root{--bg:var(--ar-bg);--panel:var(--ar-surface);--ink:var(--ar-text);--mute:var(--ar-muted);--line:var(--ar-border);--chip:var(--ar-accent-bg);--acc:var(--ar-primary);--stage:#c3d7ec}
body.ar-body{font:15px/1.5 var(--ar-font);overflow:hidden}
h2,h3,h1,.figs b,.info h4,.hud b,.foil figcaption b{font-family:var(--ar-font)!important;letter-spacing:-.01em}
h2{font-size:20px;font-weight:700}
#app.ar{height:100vh;height:100dvh;min-height:0}
#side.ar-side{padding:0;overflow:hidden}
.views.ar-views{top:auto;right:auto;pointer-events:auto}
.views.ar-views button{min-height:34px;padding:0 12px;border:0;border-radius:11px;background:transparent;color:var(--ar-text);font:600 13px/1 var(--ar-font);backdrop-filter:none}
.views.ar-views button[aria-pressed=true]{background:var(--ar-primary);color:var(--ar-ptext)}
.hud{top:12px}
/* unter den Knöpfen «Labels» und «Values», sonst liegt «Schliessen» darunter (Bug-Check 25.12.2026) */
.info{top:56px;max-height:calc(100% - 132px)}
.foil{bottom:72px}
.hint{display:none}
.btn{border-radius:10px}
.figs{margin-top:8px}
.note p{font-size:13px;color:var(--ar-muted)}
/* Lektion «Try it»: Schritte der Vorführung, was der gewählte Schritt zeigt, dann selbst einstellen */
.lesTry>.ar-h3:first-child{margin-top:14px}
.lesTry .rl-acts{margin-top:0}
.rl-body p.stepNote{margin:10px 0 0;padding:9px 12px;border:1px solid var(--ar-border);border-left:3px solid var(--ar-primary);border-radius:10px;font-size:14.5px;line-height:1.5}
.rl-body p.stepNote.none{border:0;padding:0 2px;color:var(--ar-muted);font-size:13.5px}
/* Hinweis über den Ansichtsknöpfen, nicht auf ihnen (Bug-Check 13.12.2026) */
.toast{bottom:68px}
@media (max-width:820px){
 body.ar-body{overflow:auto}
 #app.ar{display:block;height:auto}
 #stage.ar-stage{position:sticky;height:46svh;min-height:280px}
 .hud{left:8px;top:8px;padding:5px 8px;font-size:11px;line-height:1.2}
 .hud b{font-size:12px}
 .hud .hg{gap:1px 7px}
 #side.ar-side{overflow:visible;border-top:0}
 .info{top:auto;bottom:56px;max-height:calc(100% - 70px)}
 /* Bug-Check 13.12.2026: Karte und Hinweis lagen am Handy über den Ansichtsknöpfen (zwei Reihen) */
 .info{top:46px;bottom:auto;max-height:calc(100% - 54px)}
 #stage:has(.info:not([hidden])) .ar-views{display:none!important}
 /* eine Reihe zum Wischen statt drei, sonst verdecken die Knöpfe das halbe Bild; Bug-Check 25.12.2026 */
 .views.ar-views{left:8px;right:8px;bottom:8px;max-width:none;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}
 .views.ar-views button{flex:none;white-space:nowrap;min-height:32px;padding:0 10px}
 .toast{bottom:62px}
 .ctl{grid-template-columns:96px minmax(0,1fr) 62px}
}
</style>'''
k = s.index('</style>')
s = s[:k] + CSS + s[k + len('</style>'):]

# ---------------- nur in der Luft: kein Standplatz, kein Boden, Fahrwerk zu Beginn eingefahren ----------------
rep("const st={env:'zrh',dk:0,gear:1,gA:1,", "const st={env:'studio',dk:0,gear:0,gA:0,")
rep("function applyEnv(){const n=st.night&&mode!=='pof',zrh=st.env!=='studio'&&mode!=='pof';\n paintSky(mode==='pof'?SKY.flight:n?SKY.night:zrh?SKY.day:SKY.studio);",
    "function applyEnv(){const n=st.night&&mode!=='pof',zrh=false;\n // dark page (ATPLReady night mode): flight at dusk, aircraft still lit so the lessons stay readable\n const th=document.documentElement.getAttribute('data-theme'),dk=!n&&(th?th==='dark':matchMedia('(prefers-color-scheme: dark)').matches);\n paintSky(n?SKY.night:dk?SKY.flightDark:SKY.flight);for(const c of clouds)c.material.color.set(dk?'#6f7f9c':'#ffffff');")
rep("G_env.visible=zrh;G_gse.visible=zrh;G_cloud.visible=mode==='pof';if(studioGround)studioGround.visible=!zrh&&mode!=='pof';",
    "G_env.visible=false;G_gse.visible=false;G_cloud.visible=true;if(studioGround)studioGround.visible=false;")
# Fahrwerk eingefahren: Räder in der Bauchverkleidung, nicht durch die Rumpfseite (Bug-Check 13.12.2026)
rep(" gearM.push({grp,sd});", " gearM.push({grp,sd,pv:pv.clone()});")
rep(" for(const m of gearM)m.grp.rotation.x=m.sd*(1-g)*88*D2R;",
    " // retracted: wheels tucked into the belly fairing, not through the fuselage side\n for(const m of gearM){m.grp.rotation.x=m.sd*(1-g)*88*D2R;m.grp.position.set(m.pv.x,m.pv.y-(1-g)*0.3,m.pv.z-m.sd*(1-g)*0.6);}")
# Seite nicht zoomen (Dejan 14.12.2026): nur das 3D-Modell bewegt sich
rep('<meta name="viewport" content="width=device-width,initial-scale=1">',
    '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">\n<style>html{touch-action:pan-x pan-y}</style><script>/* Seite nicht zoomen (Dejan 14.12.2026): nur das 3D-Modell bewegt sich */document.addEventListener("gesturestart",function(e){e.preventDefault()});</script>')
# Reiter steuern den Modus: Lessons = Principles of Flight, Parts und View = Systeme
rep("statusEl.remove();requestAnimationFrame(tick);}",
    "statusEl.remove();requestAnimationFrame(tick);\n Rahmen.init({onTab:t=>{if(t==='lessons')setMode('pof');else if(t!=='info')setMode('sys');}});buildLessons();}")

# ---------------- Englisch ----------------
rep("Math.abs(v).toFixed(d).replace('.',',');", "Math.abs(v).toFixed(d);")
pairs = json.load(open(V3 + 'english.json', encoding='utf-8'))
pairs.sort(key=lambda p: -len(p[1]))
miss = []
for kind, de, en in pairs:
    n = 0
    if kind == 'js':
        s, n = re.subn('([\'"`])(\\s*)' + re.escape(de) + '(\\s*)\\1', lambda m: m.group(1) + m.group(2) + (en.replace("'", "\\'") if m.group(1) == "'" else en.replace('"', '\\"') if m.group(1) == '"' else en) + m.group(3) + m.group(1), s)
    elif kind == 'attr':
        a = '="' + de + '"'
        n = s.count(a); s = s.replace(a, '="' + en + '"')
    else:
        s, n = re.subn(r'(>\s*)' + re.escape(de) + r'(\s*<)', lambda m: m.group(1) + en + m.group(2), s)
    if not n and kind == 'js': miss.append(de[:70])
if miss: print('english.json: nicht gefunden:', *miss, sep='\n  ')
