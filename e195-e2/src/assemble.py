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
#pofShow .lbl{width:100%;color:var(--mute);font-size:13px;margin-top:8px}
.hud .hw:first-child{margin-top:0}
.lb sub{font-size:.75em;line-height:0;vertical-align:-.2em}
.lb.fl{border-left:0;border-right:3px solid var(--c);padding:4px 6px 4px 7px}
.lb.fl::before{left:auto;right:-7px;transform:translateX(50%)}
'''
rep('@media(max-width:760px){\n', css_add + '@media(max-width:760px){\n .hud{top:54px;left:8px;padding:6px 8px;font-size:12px}\n .hud b{font-size:13.5px}\n .hud .hg{gap:2px 8px}\n')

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
   <p id="sysDesc"></p>
   <h4>So funktioniert es</h4><ul id="sysHow"></ul>
   <dl id="sysData"></dl>
   <h4>ATPL-Prüfungswissen</h4><ul id="sysAtpl"></ul>
   <div class="row"><button class="btn" id="sysShow">Im Modell zeigen</button><button class="btn" id="sysPrev" aria-label="Vorheriges System">‹</button><button class="btn" id="sysNext" aria-label="Nächstes System">›</button><span class="pos" id="sysPos"></span></div>
  </article>
  <figure id="foilCard" class="foil" hidden><figcaption><b>Profilschnitt</b><span><i style="--c:var(--suc)"></i>Sog</span><span><i style="--c:var(--prs)"></i>Überdruck</span><span><i style="--c:var(--fl)"></i>Stromlinien</span></figcaption><svg id="foilSvg" viewBox="0 0 340 176" role="img" aria-label="Profilschnitt mit Anströmung, Druckverteilung, Druckpunkt und Auftrieb"></svg></figure>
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
rep("const st={gear:1,", "const st={env:'zrh',dk:0,gear:1,")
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
# labels: during a demonstration only those of the system shown; near the right edge they flip, overlapping ones move apart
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
/* Lektionen «Schritt für Schritt» aus dem gemeinsamen Rahmen, nach Kapiteln (L.k): Watch (Erklärung, Formeln) · Try it (die Schritte
   der Vorführung als Knöpfe, darunter was der gewählte Schritt zeigt, dann die eigenen Regler, «Im Bild» und das Diagramm) · Exam tip.
   Regler, Anzeigen und Diagramm bleiben dieselben Elemente: sie wandern in den Schritt «Try it» und sonst in den versteckten #lesPark.
   Ein Schritt setzt die Vorgabe der Lektion und seine eigenen Werte (applyStep); jede eigene Einstellung beendet ihn (clearStep). */
let LESP=null;
const LESN=['lesDemoH','stepNote','lesOwnH','pofCtl','pofShow','chartBox','foilCard','lesPark'].reduce((o,id)=>(o[id]=$('#'+id),o),{});/* feste Verweise: beim Neuzeichnen eines Schritts sind die Elemente kurz ausgehängt */
function lesPlace(k,step){const slot=step==='Try it'?document.querySelector('#lessons .lesTry'):null,to=slot||LESN.lesPark,f=LESN.foilCard;
 const acts=slot&&document.querySelector('#lessons .rl-acts');
 to.appendChild(LESN.lesDemoH);if(acts)to.appendChild(acts);
 for(const id of ['stepNote','lesOwnH','pofCtl','pofShow','chartBox'])to.appendChild(LESN[id]);
 if(f&&(!wideMQ.matches||!f.isConnected)){to.insertBefore(f,LESN.chartBox);f.classList.add('inpanel');if(wideMQ.matches)placeFoil();}
 if(slot){renderStepNote();drawChart();}}
function buildLessons(){const items=[];let k=null;
 LES.forEach(L=>{if(L.k!==k){k=L.k;items.push({g:k});}
  items.push({t:L.t,w:`<p>${nb(L.d)}</p><div class="fx">${L.f.map(x=>`<div>${nb(x)}</div>`).join('')}</div>`,b:'<div class="lesTry"></div>',
   acts:(L.u||[]).map((u,j)=>['st:'+j,nb(u.b)]),x:`<ul class="merke">${L.m.map(x=>`<li>${nb(x)}</li>`).join('')}</ul>`});});
 LESP=Rahmen.lessons({el:'#lessons',key:'e195-e2',items,open:k=>setLesson(k),act:c=>{if(c.slice(0,3)==='st:')applyStep(+c.slice(3));},
  isActive:c=>c==='st:'+pf.step,after:lesPlace});}
/* Systemkarte in Teilen: Überblick, Funktion, ATPL-Prüfung */
$('#sysCardTabs').addEventListener('click',e=>{const b=e.target.closest('button[data-t]');if(b)setSysTab(b.dataset.t);});
/* Eine Änderung von Hand während einer Vorführung behält das Modell so, wie es beim Schliessen der Karte ist */
{const take=()=>{demoSave=null;};
 for(const P of document.querySelectorAll('[data-panel=parts],[data-panel=view]')){
  P.addEventListener('click',e=>{if(demoSave&&e.target.closest('.tg,[data-solo],#allSys,#noSys,#bGear,#bDoors,#bRat,#bApu,#flapSeg button,#bNeutral'))take();},true);
  P.addEventListener('input',()=>{if(demoSave)take();},true);P.addEventListener('change',()=>{if(demoSave)take();},true);}}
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
exec(open(V3 + 'rahmen_en.py', encoding='utf-8').read())
# Lackierung «Horizont» (14.12.2026): horizont.js hat zwei Teile, getrennt durch die Marke «nach dem Bau».
# Teil 1 (Shader und Farben) kommt hinter die Zeile 'const LIV={title:decalMat(titleTex),logo'…, Teil 2 (Gondeln, hzBake) hinter die Zeile '{const g=new T.CylinderGeometry(0.27,0.2'…
_hz = rd('horizont.js').split('/* ==== nach dem Bau ==== */\n')
for _anc, _blk in (('const LIV={title:decalMat(titleTex),logo:decalMat(logoTex)};', _hz[0]), ('{const g=new T.CylinderGeometry(0.27,0.27,0.03,40);const m=n', _hz[1])):
    _i = s.index(_anc); _j = s.index('\n', _i) + 1
    if s.count(_anc) != 1: raise SystemExit('horizont: Marke nicht eindeutig: ' + _anc)
    s = s[:_j] + _blk + s[_j:]

# Triebwerk PW1900G (14.12.2026): ersetzt den Platzhalter; Gondel, Fan und Spinner aus src/pw1900g-e2.js (ZE, YE, XL kommen mit den Kabinenmassen oben)
rep('    <p>Fuselage contour, tail, landing gear and door positions follow the drawings and tables of the APM, the cockpit windows the side view. Routing of lines, positions of sensors, antennas and equipment, and flap angles are schematic. The engine is a placeholder. Livery based on the ATPLReady A350 picture.</p>\n',
    '    <p>Fuselage contour, tail, landing gear and door positions follow the drawings and tables of the APM, the cockpit windows the side view. Routing of lines, positions of sensors, antennas and equipment, and flap angles are schematic. The engines follow the outer lines of the APM; fan, spinner and outlet guide vanes come from the PW1900G model of this collection. Livery based on the ATPLReady A350 picture.</p>\n')
rep(" eng:{n:'Engine PW1900G (placeholder)',a:'71–80',l:'eng',d:'Pratt & Whitney geared turbofan. The detailed model will follow; here only nacelle, fan and core as a placeholder.',k:[['Fan','73 in (1.85 m)'],['Thrust','85–102 kN'],['Bypass flow','≈12:1']]},\n",
    " eng:{n:'Engine PW1900G',a:'71–80',l:'eng',d:'Pratt & Whitney geared turbofan in its nacelle. Through the inlet you see the spinner with its spiral marking, the 18 wide-chord fan blades with titanium leading edges and the outlet guide vanes behind them. Aft of the fan nozzle come the core cowl, the core nozzle and the plug. Inlet cowl, fan cowl and the translating sleeve of the thrust reverser are separated by seams; latches and the drain mast sit at the bottom. The whole engine in cutaway is on its own page, PW1900G.',k:[['Fan','73 in (1.85 m), 18 blades'],['Take-off thrust','up to 107 kN'],['Bypass flow','≈12:1'],['Fan gear','3.0625 : 1']]},\n")
rep(" eng:{t:'Engines PW1900G (ATA 71–80)',d:'Pratt & Whitney geared turbofan (PW1921G or PW1923G according to the EASA type certificate data sheet). For now a placeholder in the model; the detailed model will follow.',\n",
    " eng:{t:'Engines PW1900G (ATA 71–80)',d:'Pratt & Whitney geared turbofan (PW1921G or PW1923G according to the EASA type certificate data sheet). The fan turns about three times slower than the low-pressure turbine that drives it through the gearbox. The cutaway model of the whole engine is on its own page, PW1900G.',\n")
rep("  k:[['Fan','1.85 m (73 in)'],['Thrust','85–102 kN'],['Bypass flow','≈ 12:1']],\n",
    "  k:[['Fan','1.85 m (73 in)'],['Take-off thrust','up to 107 kN'],['Fan gear','3.0625 : 1'],['Bypass flow','≈ 12:1']],\n")
rep(" {id:'eng',ata:'71–80',n:'Engines (placeholder)',c:'#c3c9cf',on:true}\n",
    " {id:'eng',ata:'71–80',n:'Engines',c:'#c3c9cf',on:true}\n")
rep('let rat,apuDoor,gearN,gearM=[],ngDoors=[],ratProp;const braces=[];\n',
    'let rat,apuDoor,gearN,gearM=[],ngDoors=[],ratProp;const braces=[];const engFans=[];\n')
rep("L('PW1900G (placeholder)',P(15.0,YE,-ZE),'eng');L('Pylon',P(16.8,2.95,ZE),'eng');\n",
    "L('PW1900G',P(15.0,YE,-ZE),'eng');L('Pylon',P(16.8,2.95,ZE),'eng');\n")
_i = s.index('/* ---- engines (placeholder) ---- */\n'); _j = s.index(' // engine systems inside nacelle\n', _i)
s = s[:_i] + rd('pw1900g-e2.js').rstrip('\n') + '\n' + s[_j:]
rep(" const pc=boxAt(15.9,16.7,2.66,2.86,z-0.12,z+0.12,S_.pn);G.pneu.add(pc);tag(pc,'precool');\n}\n\n/* ---- landing gear ---- */",
    " const pc=boxAt(15.9,16.7,2.66,2.86,z-0.12,z+0.12,S_.pn);G.pneu.add(pc);tag(pc,'precool');\n}\n}\n\n/* ---- landing gear ---- */")
rep('function update(dt,time){\n',
    'function update(dt,time){\n if(!reduce)for(const f of engFans)f.rotation.x-=dt*(mode==="pof"?9:6);   // fan turns clockwise seen from behind\n')
open(OUT, 'w', encoding='utf-8').write(s)
print('written', OUT, len(s))
