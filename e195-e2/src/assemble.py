import sys, re
import os
V3 = os.path.dirname(os.path.abspath(__file__)) + '/'
SRC = V3 + 'base_v2.html'  # published v2 (1796812760-ea12), the base every edit below patches
OUT = sys.argv[1] if len(sys.argv) > 1 else V3 + 'index.html'
s = open(SRC, encoding='utf-8').read()
rd = lambda f: open(V3 + f, encoding='utf-8').read()

def rep(old, new, cnt=1):
    global s
    n = s.count(old)
    if n != cnt:
        raise SystemExit('expected %d, found %d: %r' % (cnt, n, old[:90]))
    s = s.replace(old, new)

def cut(start, end_incl):
    """remove from start marker up to and including end marker"""
    global s
    i = s.index(start); j = s.index(end_incl, i) + len(end_incl)
    s = s[:i] + s[j:]

# ---------------- head ----------------
rep('family=Barlow+Semi+Condensed:wght@500;600;700&display=swap',
    'family=Barlow+Semi+Condensed:wght@500;600;700&family=Montserrat:wght@500;600&display=swap')
rep('content="Interaktives 3D-Modell des Regionaljets Embraer E195-E2 (ICAO-Typcode E295).',
    'content="Interaktives 3D-Modell des Regionaljets Embraer E195-E2 (ICAO-Typcode E295) in ATPLReady-Bemalung, abgestellt auf einem Standplatz am Flughafen Zürich mit Bodengeräten. Jedes System wird mit Funktion und ATPL-Prüfungswissen erklärt; ein Modus Principles of Flight zeigt das Flugzeug im Flug mit Kräften, Anstellwinkel, Druckpunkt, Mach Tuck und Buffet-Grenzen in 13 Lektionen.')
rep('''   PICTURE the aircraft itself, large in a hangar light, systems glowing through a translucent skin
   COLOUR  concrete hangar stage, white aircraft with petrol tail, one colour per system as in a schematic''',
'''   PICTURE the aircraft itself on a Zurich apron stand in daylight, systems glowing through a translucent skin; in flight for the aerodynamics
   COLOUR  blue sky and grey concrete, white aircraft with the navy ATPLReady tail, one colour per system as in a schematic''')

css_add = r'''
#layers li{grid-template-columns:minmax(0,1fr) auto auto}
.mode{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border-radius:12px;background:var(--chip);margin:14px 0 2px}
.mode button{min-height:42px;border:0;border-radius:9px;background:transparent;font-weight:600;font-size:15px;color:var(--mute);line-height:1.15;padding:4px 6px}
.mode button[aria-selected=true]{background:var(--panel);color:var(--ink);box-shadow:0 1px 3px rgba(0,0,0,.18)}
.info.sys{width:min(390px,calc(100% - 24px))}
.info h4{font:600 15px/1.2 "Barlow Semi Condensed",Barlow,sans-serif;margin:12px 0 4px}
.info ul{margin:0 0 6px;padding-left:18px}
.info li{margin:0 0 5px;font-size:14px;line-height:1.4}
.info .pos{margin-left:auto;align-self:center;color:var(--mute);font-size:13px}
.hud{position:absolute;left:12px;top:60px;z-index:3;max-width:calc(100% - 24px);background:rgba(10,14,18,.76);color:#fff;border-radius:12px;padding:9px 12px;font-size:13px;line-height:1.3;pointer-events:none;backdrop-filter:blur(6px)}
.hud .hg{display:grid;grid-template-columns:repeat(4,auto);gap:3px 10px;align-items:baseline}
.hud span{color:#a9b4bd}
.hud b{font:600 15px/1.2 "Barlow Semi Condensed",Barlow,sans-serif;text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.hud .hw{margin:7px 0 0;padding:4px 8px;border-radius:7px;font-weight:600;font-size:13px;max-width:290px}
.hud .hw.bad{background:#c92a2a}.hud .hw.warn{background:#a85400}.hud .hw.ok{background:#2b7a3b}
.foil{position:absolute;left:12px;bottom:12px;z-index:3;width:min(370px,calc(100% - 24px));margin:0;background:color-mix(in srgb,var(--panel) 94%,transparent);border:1px solid var(--line);border-radius:14px;padding:8px 10px 6px;box-shadow:0 8px 24px rgba(0,0,0,.18);
 --fl:light-dark(#5b7590,#9fb7cc);--foil:light-dark(#e3e8ec,#2b333a);--suc:light-dark(#257de0,#338ced);--prs:light-dark(#f47230,#e76624);--acol:light-dark(#9a6700,#f2c94c);--lift:light-dark(#2b8a3e,#51cf66);--drag:light-dark(#c2410c,#ff922b)}
.foil.inpanel{position:static;width:100%;margin:16px 0 0;box-shadow:none}
.foil figcaption{display:flex;flex-wrap:wrap;gap:2px 10px;align-items:baseline;font-size:12px;color:var(--mute)}
.foil figcaption b{font:600 14px/1.2 "Barlow Semi Condensed",Barlow,sans-serif;color:var(--ink);margin-right:2px}
.foil figcaption i{display:inline-block;width:12px;height:3px;border-radius:2px;background:var(--c);vertical-align:middle;margin-right:4px}
.foil svg{display:block;width:100%;height:auto}
.foil .ft{font:12px Barlow,system-ui,sans-serif;fill:var(--ink)}
.foil .ft.bad{fill:#e03131;font-weight:600}
#stage.pofm .hint{display:none}
.lesnav{display:grid;grid-template-columns:44px minmax(0,1fr) 44px;gap:6px;margin:14px 0 10px}
.lesnav select{width:100%}
.lesnav .btn{padding:0;font-size:20px}
.lesnav .btn:disabled{opacity:.4;cursor:default}
#lesD{margin:0 0 8px}
.fx{background:var(--chip);border-radius:10px;padding:8px 12px;font-size:14.5px;margin:8px 0 4px}
.fx div{margin:3px 0}
.ctl.pc{grid-template-columns:104px minmax(0,1fr) 78px}
#pofShow{display:flex;flex-wrap:wrap;gap:0 16px;margin-top:4px}
#chartBox{margin:16px 0 0;border:1px solid var(--line);border-radius:12px;padding:10px 10px 4px}
#chartBox figcaption{font-weight:600;font-size:14px;line-height:1.3;margin:0 0 4px}
.lg{display:flex;flex-wrap:wrap;gap:2px 12px;font-size:13px;color:var(--mute);margin:0 0 4px}
.lg i{display:inline-block;width:16px;height:3px;border-radius:2px;background:var(--c);vertical-align:middle;margin-right:5px}
.lg i.d{background:repeating-linear-gradient(90deg,var(--c) 0 5px,transparent 5px 8px)}
.lg .dot{display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--ink);vertical-align:middle;margin-right:5px}
.cv{position:relative}
.cv canvas{display:block;width:100%;height:216px;touch-action:pan-y}
.ctip{position:absolute;z-index:2;pointer-events:none;background:rgba(17,21,24,.92);color:#fff;font-size:12.5px;padding:6px 8px;border-radius:7px;display:grid;gap:2px;white-space:nowrap}
.ctip i{display:inline-block;width:10px;height:3px;border-radius:2px;background:var(--c);vertical-align:middle;margin-right:5px}
ul.merke{margin:0;padding-left:18px}
ul.merke li{margin:0 0 6px;font-size:14.5px}
.tabs{display:flex;gap:2px;border-bottom:1px solid var(--line);margin:14px 0 12px}
.tabs button{flex:1 1 0;min-height:40px;padding:8px 4px 7px;border:0;border-bottom:2px solid transparent;margin-bottom:-1px;background:none;color:var(--mute);font-weight:600;font-size:14.5px;line-height:1.15;border-radius:6px 6px 0 0}
.tabs button:hover{color:var(--ink);background:var(--chip)}
.tabs button[aria-selected=true]{color:var(--ink);border-bottom-color:var(--acc)}
.info .tabs{margin:10px 0}
.info .tabs button{min-height:36px;font-size:14px}
.info .row.nav{align-items:center;justify-content:space-between;margin-top:12px}
.info .row.nav .pos{margin:0}
.info .row.nav .btn{min-width:44px;font-size:18px;padding:0 12px}
.lead{color:var(--mute);font-size:14px;margin:0 0 10px}
#layers{margin-top:8px}
.kap{margin:2px 0 0;font-size:13px;color:var(--mute)}
#panePof h3{margin:16px 0 8px}
#panePof .tp>h3:first-child{margin-top:4px}
ol.steps{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.stp{display:grid;grid-template-columns:24px minmax(0,1fr);gap:10px;align-items:start;width:100%;text-align:left;padding:9px 10px;border:1px solid var(--line);border-radius:10px;background:var(--panel);font-size:14.5px;line-height:1.35}
.stp:hover{border-color:var(--acc)}
.stp b{display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:var(--chip);font-size:13px;font-weight:600}
.stp[aria-pressed=true]{border-color:var(--acc);box-shadow:inset 0 0 0 1px var(--acc)}
.stp[aria-pressed=true] b{background:var(--acc);color:var(--panel)}
#pofShow .lbl{width:100%;color:var(--mute);font-size:13px;margin-top:8px}
.go{margin-top:14px}
details.note summary{cursor:pointer;min-height:32px;display:flex;align-items:center}
details.note[open] summary{margin-bottom:6px}
.hint{transition:opacity .6s}
.hint.gone{opacity:0}
.hud .hw:first-child{margin-top:0}
.lb sub{font-size:.75em;line-height:0;vertical-align:-.2em}
.lb.fl{border-left:0;border-right:3px solid var(--c);padding:4px 6px 4px 7px}
.lb.fl::before{left:auto;right:-7px;transform:translateX(50%)}
.seg button{flex:1 0 auto;min-width:34px;padding:0 7px}
.info,.hud{top:var(--vtop,60px)}
'''
rep('@media(max-width:760px){\n', css_add + '@media(max-width:760px){\n .hud{top:var(--vtop,54px);left:8px;padding:6px 8px;font-size:12px}\n .hud b{font-size:13.5px}\n .hud .hg{gap:2px 8px}\n')

# ---------------- stage overlays ----------------
rep('  <div id="tip" class="tip" hidden></div>\n',
    '  <div id="tip" class="tip" hidden></div>\n  <div id="hud" class="hud" hidden></div>\n')
rep('<div class="row"><button class="btn" id="infoFocus">Heranzoomen</button><button class="btn" id="infoSolo">Nur dieses System</button></div>\n  </article>\n',
    '''<div class="row"><button class="btn" id="infoFocus">Heranzoomen</button><button class="btn" id="infoSolo">Nur dieses System</button><button class="btn" id="infoSys">System erklären</button></div>
  </article>
  <article id="sysCard" class="info sys" hidden>
   <button class="x" id="sysClose" aria-label="Erklärung schliessen">×</button>
   <p class="ata" id="sysAta"><i></i><span></span></p>
   <h2 id="sysName"></h2>
   <div class="tabs" id="sysCardTabs" role="tablist" aria-label="Teil der Erklärung"><button role="tab" data-t="o" aria-selected="true">Überblick</button><button role="tab" data-t="f" aria-selected="false">Funktion</button><button role="tab" data-t="p" aria-selected="false">ATPL-Prüfung</button></div>
   <section class="tp" data-p="o"><p id="sysDesc"></p><dl id="sysData"></dl></section>
   <section class="tp" data-p="f" hidden><ul id="sysHow"></ul></section>
   <section class="tp" data-p="p" hidden><ul id="sysAtpl"></ul></section>
   <div class="row nav"><button class="btn" id="sysPrev" aria-label="Vorheriges System">‹</button><span class="pos" id="sysPos"></span><button class="btn" id="sysNext" aria-label="Nächstes System">›</button></div>
  </article>
  <figure id="foilCard" class="foil" hidden><figcaption><b>Profilschnitt</b><span class="lp"><i style="--c:var(--suc)"></i>Sog</span><span class="lp"><i style="--c:var(--prs)"></i>Überdruck</span><span><i style="--c:var(--fl)"></i>Stromlinien</span></figcaption><svg id="foilSvg" viewBox="0 0 340 176" role="img" aria-label="Profilschnitt mit Anströmung, Druckverteilung, Druckpunkt und Auftrieb"></svg></figure>
''')

# ---------------- side panel: mode tabs, systems pane, flight pane ----------------
rep('''  <h1>E195-E2 Systemmodell</h1>
  <p class="sub">Embraer ERJ 190-400, ICAO-Typcode E295. Systeme nach ATA-Kapiteln ein- und ausblenden, Ruder, Klappen und Fahrwerk bewegen, jedes Teil anklicken.</p>
''', '''  <h1>E195-E2 Systemmodell</h1>
  <p class="sub">Embraer ERJ 190-400, ICAO-Typcode E295, in ATPLReady-Bemalung auf einem Standplatz in Zürich. Systeme mit Erklärung, dazu Principles of Flight im Flug.</p>
  <div class="mode" id="modeTabs" role="tablist" aria-label="Modus"><button role="tab" data-m="sys" aria-selected="true">Systeme am Boden</button><button role="tab" data-m="pof" aria-selected="false">Principles of Flight</button></div>
  <div id="paneSys">
''')
rep('''  <h3>Ansicht</h3>
''', '''  <h3>Ansicht</h3>
  <div class="ctl two"><label for="envSel">Umgebung</label><select id="envSel"><option value="zrh">Flughafen Zürich</option><option value="studio">Neutral</option></select></div>
''')
rep('<button class="btn" id="allSys">Alle Systeme</button><button class="btn" id="noSys">Nur Hülle</button></div>',
    '<button class="btn" id="sysTour">Systeme erklären</button><button class="btn" id="allSys">Alle Systeme</button><button class="btn" id="noSys">Nur Hülle</button></div>')
rep('''Das Triebwerk ist ein Platzhalter.</p>
  </div>
 </aside>''', '''Das Triebwerk ist ein Platzhalter.</p>
   <p>Bemalung nach dem ATPLReady-Bild der A350. Standplatz, Terminal, Tower, Alpen und Bodengeräte sind frei gestaltet und zeigen keine echte Standplatzgeometrie. Systemerklärungen nach den EASA-ATPL-Lernzielen 021 und 022, vereinfacht.</p>
  </div>
  </div>
  <div id="panePof" hidden>
   <p class="sub" style="margin-top:12px">EASA ATPL 081: Das Flugzeug fliegt, Pfeile und Winkel zeigen die Aerodynamik. Wähle eine Lektion und verändere die Werte.</p>
   <div class="lesnav"><button class="btn" id="lesPrev" aria-label="Vorherige Lektion">‹</button><select id="lesSel" aria-label="Lektion"></select><button class="btn" id="lesNext" aria-label="Nächste Lektion">›</button></div>
   <h2 id="lesT"></h2>
   <p id="lesD"></p>
   <div class="fx" id="lesF"></div>
   <h3>Ausprobieren</h3>
   <div id="pofCtl"></div>
   <div id="pofShow"></div>
   <figure id="chartBox" hidden><figcaption id="chartT"></figcaption><div class="lg" id="chartLg"></div><div class="cv"><canvas id="chartC" role="img" aria-label="Diagramm zur Lektion"></canvas><div class="ctip" id="chartTip" hidden></div></div></figure>
   <h3>Merke für die Prüfung</h3>
   <ul class="merke" id="lesM"></ul>
   <div class="note"><p>Lehrmodell: ISA-Atmosphäre und vereinfachte Aerodynamik mit plausiblen Werten, keine Daten aus dem Flughandbuch. Bezugsflügel 103 m², MAC 3,67 m, Spannweite 35,12 m. Die Pfeile für Schub, Widerstand und Höhenleitwerkslast sind fünffach vergrössert, die Strömung ist verlangsamt. Der Profilschnitt ist eine Joukowski-Näherung.</p></div>
  </div>
 </aside>''')

# ---------------- script ----------------
rep('<script src="https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/environments/RoomEnvironment.js"></script>\n', '')
rep("\n/* ---------------- layers ---------------- */", "\n" + rd('sys.js') + "\n/* ---------------- layers ---------------- */")
rep("if(T.RoomEnvironment) scene.environment=pmrem.fromScene(new T.RoomEnvironment(),0.04).texture;\n", "")
rep("Object.assign(sun.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:1,far:140})", "Object.assign(sun.shadow.camera,{left:-40,right:40,top:40,bottom:-40,near:1,far:160})")
rep(" tail:mat('#0f5872',{roughness:0.32,metalness:0.1}),", " tail:mat('#0d1830',{roughness:0.3,metalness:0.12}),")
rep("const DS=mkS(DT,(s,X,v)=>P(X,VY0+s,v),{cam:0});\n",
    "const DS=mkS(DT,(s,X,v)=>P(X,VY0+s,v),{cam:0});\n"
    "// cabin floor and door sills at 3.07 m in the drawing frame (L1 sill 2.77 m above ground when parked); cockpit and aft cabin bulkheads; engine position\n"
    "const FLY=3.07,CFY=3.12,XCB=4.17,XAB=34.95,ZE=5.25,YE=1.65,XL=13.5;let gpuPt=null;\n" + rd('livery.js') + "\n" + rd('pof_model.js') + "\n")
rep("const st={gear:1,", "const st={env:'zrh',dk:0,demo:null,gear:1,")
# build(): stripes -> titles
cut("// livery stripe along window line and belly line\n", "add(G.skin,sweep(sd<0?33.73:33.64,39.8,45),M.stripe,'rumpf',{shadow:false,ud:{skin:1}});\n}\n")
rep("/* windows */\n", "// livery titles behind the forward doors on both sides\nfor(const sd of [1,-1]){const m=add(G.skin,fusDecal(TITLE.X0,TITLE.X1,TITLE.y0,TITLE.y1,sd,0.007,72,14),LIV.title,'rumpf',{shadow:false,recv:true,ud:{skin:1}});m.renderOrder=2;decals.push(m);}\n/* windows */\n")
rep("addSurf(surfGeo(VS,0.37,4.98,0.68,1,{n:10}),wm(VS,0.37,0.68),wm(VS,4.98,0.68),'rud',1,M.tail,'rud');\n",
    "addSurf(surfGeo(VS,0.37,4.98,0.68,1,{n:10}),wm(VS,0.37,0.68),wm(VS,4.98,0.68),'rud',1,M.tail,'rud');\n"
    "// AR roundel on both fin sides; the part behind the hinge line rides on the rudder\n"
    "{const rs=surfs[surfs.length-1];for(const sd of [1,-1]){const f=add(G.skin,finDecal(sd,false),LIV.logo,'vtp',{shadow:false,recv:true,ud:{skin:1}});f.renderOrder=2;decals.push(f);\n"
    " const g=finDecal(sd,true);g.translate(-rs.piv.position.x,-rs.piv.position.y,-rs.piv.position.z);const r=new T.Mesh(g,LIV.logo);r.receiveShadow=true;r.renderOrder=2;rs.piv.add(r);tag(r,'rud',{skin:1});rudDecals.push(r);}}\n")
rep("const ZE=5.25,YE=1.65,XL=13.5;\n", "")
rep("// cabin floor and door sills at 3.07 m in the drawing frame (L1 sill 2.77 m above ground when parked); cockpit and aft cabin bulkheads\nconst FLY=3.07,CFY=3.12,XCB=4.17,XAB=34.95;\n", "")
rep("const g=surfFrame(3.6,tAtY(3.6,2.55,1),0.005);", "const g=surfFrame(3.6,tAtY(3.6,2.55,1),0.005);gpuPt=g.p.clone();")
cut("/* ---- ground ---- */\n", "scene.add(sb);}\n")
rep("mkTex();\n", "mkTex();\n" + rd('env.js') + "\n")
# state application
rep("lineMat.opacity=0.9*v;$('#skinOp').value", "lineMat.opacity=0.9*v;for(const m of decalMats)m.opacity=v;$('#skinOp').value")
rep(" for(const d of doorsArr)d.mesh.material=on('doors')?doorHi:d.paint;\n", " for(const d of doorsArr)d.mesh.material=on('doors')?doorHi:d.paint;\n for(const d of rudDecals)d.visible=!on('fc');\n")
rep('''<button class="solo" data-solo="${L.id}" aria-label="Nur ${L.n} zeigen">nur</button></li>`''',
    '''<button class="solo" data-info="${L.id}" aria-label="${L.n} erklären">Info</button><button class="solo" data-solo="${L.id}" aria-label="Nur ${L.n} zeigen">nur</button></li>`''')
rep("const clipMats=()=>skinMats.concat([M.cabinWall,M.ckWall,M.bulk]);", "const clipMats=()=>skinMats.concat([M.cabinWall,M.ckWall,M.bulk],decalMats);")
rep("function go(id,instant){const v=VIEWS.find(x=>x[0]===id);", "function go(id,instant){if(mode==='pof'){goP(id);return;}const v=VIEWS.find(x=>x[0]===id);")
rep("function pick(ev){const r=", "function pick(ev){if(mode==='pof')return null;const r=")
rep("function clearSel(){if(sel){sel.material=selOrig;sel=null;}$('#info').hidden=true;}", "function clearSel(){if(sel){sel.material=selOrig;sel=null;}$('#info').hidden=true;if(st.demo)$('#sysCard').hidden=false;}")
# labels: during a demonstration only those of the system shown
rep("function updLabels(){const w=stage.clientWidth,h=stage.clientHeight;for(let i=0;", "function updLabels(){const w=stage.clientWidth,h=stage.clientHeight,vl=[];for(let i=0;")
rep("pv.z<-1||Math.abs(pv.x)>1.05||Math.abs(pv.y)>1.05){d.style.display='none';continue;}\n d.style.display='';d.style.transform=`translate(${((pv.x+1)/2*w+9).toFixed(1)}px,${((1-pv.y)/2*h-11).toFixed(1)}px)`;}}",
    "pv.z<-1||Math.abs(pv.x)>1.05||Math.abs(pv.y)>1.05){d.style.display='none';continue;}\n vl.push(labIt(d,w,(pv.x+1)/2*w,(1-pv.y)/2*h,l.w||(l.w=l.t.length*6.7+17)));}placeLabs(vl);}")
rep("const vis=l.l==='dims'?st.dims:(st.labels&&LS[l.l].on);", "const vis=l.l==='dims'?st.dims:((st.demo?l.l===st.demo:st.labels)&&LS[l.l].on);")
# Escape closes the part info first, then the explanation card
rep("document.addEventListener('keydown',e=>{if(e.key==='Escape')clearSel();});", "document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!$('#info').hidden)clearSel();else if(!$('#sysCard').hidden)closeSys();});")
rep("$('#infoSolo').dataset.l=p.l;$('#infoSolo').hidden=p.l==='skin';$('#info').hidden=false;}",
    "$('#infoSolo').dataset.l=p.l;$('#infoSolo').hidden=p.l==='skin';$('#infoSys').dataset.l=p.l;$('#sysCard').hidden=true;$('#info').hidden=false;}")
rep("$('#layers').addEventListener('click',e=>{const t=e.target.closest('.tg');if(t){setLayer(t.dataset.id,!LS[t.dataset.id].on);return;}",
    "$('#layers').addEventListener('click',e=>{const t=e.target.closest('.tg');if(t){setLayer(t.dataset.id,!LS[t.dataset.id].on);return;}const inf=e.target.closest('[data-info]');if(inf){showSys(inf.dataset.info);return;}")
# night -> environment
i = s.index("function applyNight(){"); j = s.index("function mkSpots(){")
s = s[:i] + "function applyNight(){applyEnv();}\n" + s[j:]
# animation: doors open first, then the stairs and the belt loader dock; they leave before the doors close
rep("st.gA=approach(st.gA,st.gear,1/5,dt);st.dA=approach(st.dA,st.doors,1/3.2,dt);",
    "st.gA=approach(st.gA,st.gear,1/5,dt);st.dA=approach(st.dA,st.doors?1:(st.dk>0.001?1:0),1/3.2,dt);st.dk=approach(st.dk,(st.doors&&st.dA>0.999)?1:0,1/2.5,dt);for(const d of docks)d.g.position.z=d.z0+d.dz*(1-ease(st.dk));")
rep(" update(dt,now/1000);controls.update();updLabels();renderer.render(scene,camera);requestAnimationFrame(tick);}",
    " if(mode==='pof')pofFrame(dt,now/1000);update(dt,now/1000);controls.update();sky.position.copy(camera.position);{const al=G_env.userData.alps;if(al){al.position.x=camera.position.x;al.position.z=camera.position.z;}}\n updLabels();updPofLabels();renderer.render(scene,camera);requestAnimationFrame(tick);}")
rep("function resize(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}",
    "function resize(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();if(mode==='pof'){placeFoil();drawChart();}}")
rep("const themeObs=new MutationObserver(()=>{if(!st.night)setTimeout(applyNight,30);});",
    "const themeObs=new MutationObserver(()=>{setTimeout(()=>{applyNight();if(mode==='pof')drawChart();},30);});")
rep("matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(!st.night)applyNight();});",
    "matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{applyNight();if(mode==='pof')drawChart();});")
wiring = r'''
/* ---------------- wiring of the explanation cards and the flight mode ---------------- */
function pofLabels(){for(const [k,c] of [['L',FC.L],['W',FC.W],['T',FC.T],['D',FC.D],['Lt',FC.Lt],['Lv','#b2f2bb'],['Lh','#b2f2bb'],['ex','#adb5bd'],['a',FC.a],['th',FC.th],['g',FC.g],['hz','#ffffff'],['ax','#f1f3f5'],['fp',FC.g],['wind',FC.wind],
 ['m_cg','#ffffff'],['m_cp','#e8443a'],['m_ac','#0ca678'],['m_np','#1c7ed6'],['mac','#ffffff'],['xR','#ff8787'],['xP','#69db7c'],['xY','#74c0fc']])plab(k,c);}
$('#modeTabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setMode(b.dataset.m);});
$('#envSel').addEventListener('change',e=>{st.env=e.target.value;applyEnv();});
$('#sysTour').addEventListener('click',()=>showSys(LAY[0].id));
$('#sysClose').addEventListener('click',()=>closeSys());
$('#sysPrev').addEventListener('click',()=>{const i=LAY.findIndex(x=>x.id===sysCur);showSys(LAY[(i+LAY.length-1)%LAY.length].id);});
$('#sysNext').addEventListener('click',()=>{const i=LAY.findIndex(x=>x.id===sysCur);showSys(LAY[(i+1)%LAY.length].id);});
$('#infoSys').addEventListener('click',e=>{const l=e.currentTarget.dataset.l;if(l)showSys(l);});
{let h='',k=null;LES.forEach((L,i)=>{if(L.k!==k){if(k!==null)h+='</optgroup>';k=L.k;h+=`<optgroup label="${k}">`;}h+=`<option value="${i}">${i+1}. ${L.t}</option>`;});$('#lesSel').innerHTML=h+'</optgroup>';}
const tabClick=(sel,fn)=>$(sel).addEventListener('click',e=>{const b=e.target.closest('button[data-t]');if(b)fn(b.dataset.t);});
function setSysPane(t){for(const b of document.querySelectorAll('#sysTabs button'))b.setAttribute('aria-selected',b.dataset.t===t);for(const p of document.querySelectorAll('#paneSys .tp'))p.hidden=p.dataset.p!==t;}
tabClick('#sysTabs',setSysPane);tabClick('#sysCardTabs',setSysTab);tabClick('#lesTabs',setLesTab);
$('#lesU').addEventListener('click',e=>{const b=e.target.closest('[data-st]');if(b)applyStep(+b.dataset.st);});
$('#lesGo').addEventListener('click',()=>setLesTab('u'));$('#lesNext2').addEventListener('click',()=>setLesson(pf.les+1));
// a change by hand during a demonstration keeps the model as it is when the card closes
{const take=()=>{demoSave=null;};const P=$('#paneSys');P.addEventListener('click',e=>{if(demoSave&&e.target.closest('.tg,[data-solo],#allSys,#noSys,#bGear,#bDoors,#bRat,#bApu,#flapSeg button,#bNeutral'))take();},true);P.addEventListener('input',()=>{if(demoSave)take();},true);P.addEventListener('change',()=>{if(demoSave)take();},true);}
// cards and HUD start below the view buttons, also when these wrap to a second row
{const vb=$('#views'),upd=()=>stage.style.setProperty('--vtop',(vb.offsetTop+vb.offsetHeight+10)+'px');if(window.ResizeObserver)new ResizeObserver(upd).observe(vb);upd();}
// the operating hint goes once the model has been touched
{const hn=$('.hint');if(hn){const off=()=>hn.classList.add('gone');renderer.domElement.addEventListener('pointerdown',off,{once:true});setTimeout(off,15000);}}
$('#lesSel').addEventListener('change',e=>setLesson(+e.target.value));
$('#lesPrev').addEventListener('click',()=>setLesson(pf.les-1));$('#lesNext').addEventListener('click',()=>setLesson(pf.les+1));
$('#pofCtl').addEventListener('input',onPofInput);$('#pofCtl').addEventListener('change',onPofInput);
$('#pofCtl').addEventListener('click',e=>{const b=e.target.closest('[data-fl]');if(!b)return;pf.flap=+b.dataset.fl;clearStep();for(const x of document.querySelectorAll('#pfFlap button'))x.setAttribute('aria-pressed',x===b);pofChanged();});
$('#pofShow').addEventListener('change',onPofInput);
{const cv=$('#chartC');cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();CH.hx=e.clientX-r.left;drawChart();});cv.addEventListener('pointerleave',()=>{CH.hx=null;drawChart();});}
if(wideMQ.addEventListener)wideMQ.addEventListener('change',placeFoil);
'''
rep("\nfunction start(){", "\n" + rd('lessons.js') + "\n" + rd('pof.js') + wiring + "\nfunction start(){")
rep("function start(){try{build();}catch(err){", "function start(){try{build();parkRoot();buildEnv();buildGSE();buildClouds();flowInit();}catch(err){")
rep(" // parked attitude: rotate about the main-wheel contact, then let the struts settle\n ROOT.rotation.z=PITCH;{const p0=P(PIVX,0,0),q=p0.clone().applyAxisAngle(V(0,0,1),PITCH);ROOT.position.set(p0.x-q.x,p0.y-q.y-SINK,0);}ROOT.updateMatrixWorld(true);\n mkSpots();buildLabels();",
    " mkSpots();buildLabels();pofLabels();")
# side panel: systems in four parts, lessons in explanation, exercise and summary
i = s.index(' <aside id="side">'); j = s.index(' </aside>', i) + len(' </aside>')
s = s[:i] + rd('panel.html').rstrip('\n') + s[j:]
open(OUT, 'w', encoding='utf-8').write(s)
print('written', OUT, len(s))
