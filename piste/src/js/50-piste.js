let root=null,papiPts=null,papiLens=null,rglA=null,rglB=null,FLASH=[];
function build(){
 if(root){S.remove(root);root.traverse(o=>{if(o.isInstancedMesh){if(o.dispose)o.dispose()}else if(o.geometry)o.geometry.dispose()});OWN.forEach(o=>o.dispose());OWN=[]}
 root=new T.Group();S.add(root);LABELS=[];FLASH=[];CNT={};FX={};
 ALL.forEach(([id])=>{if(id==='n_veg')return;G[id]=new T.Group();G[id].visible=st.vis[id];root.add(G[id])});
 const W=st.W,H=W/2,SH=7.5,K=RC();HOLD=K.hold;let q,a,b;

 /* Boden in 1-km-Kacheln und mit kleinen Höhenstufen, damit sich nichts überlagert */
 q=[];for(let i=-40;i<40;i++)for(let j=-40;j<40;j++)rc(q,i*1000,i*1000+1000,j*1000,j*1000+1000);root.add(mesh(q,MAT.grass,.025,-.08));
 q=[];rc(q,-60,RL+60,-140,140);G.n_strip.add(mesh(q,MAT.strip,.025,-.05));
 q=[];rc(q,RL+60,RL+300,-W,W);rc(q,-300,-60,-W,W);G.n_strip.add(mesh(q,MAT.resa,.025,-.045));
 q=[];rc(q,0,RL,H,H+SH);rc(q,0,RL,-H-SH,-H);G.n_sh.add(mesh(q,MAT.sh,.025,-.02));
 q=[];rc(q,0,RL,-H,H);root.add(mesh(q,MAT.rwy,1/20));
 for(const [x,r] of [[625,0],[RL-625,Math.PI]]){const g=new T.PlaneGeometry(750,W*.62);g.rotateX(-Math.PI/2);g.rotateY(r);g.translate(x,.002,0);root.add(new T.Mesh(g,MAT.rub))}

 /* Markierungen */
 q=[];const n=W>=60?8:6,half=Math.min(H-3,27),gap=half/n-1.8;
 for(let k=0;k<n;k++){const z0=gap+k*(1.8+gap);for(const s of[1,-1]){const z1=Math.min(s*z0,s*(z0+1.8)),z2=Math.max(s*z0,s*(z0+1.8));rc(q,6,36,z1,z2);rc(q,RL-36,RL-6,z1,z2)}}
 G.m_thr.add(mesh(q,MAT.white,.025,.004));
 for(const [s,x,r] of [['09',52.5,-Math.PI/2],['27',RL-52.5,Math.PI/2]]){
  const m=new T.Mesh(new T.PlaneGeometry(7.6,9),lam(0xf2f2f2,5,{map:numTex(s),transparent:true,depthWrite:false}));OWN.push(m.material);
  m.rotateX(-Math.PI/2);m.rotateZ(r);m.position.set(x,.004,0);G.m_num.add(m)}
 q=[];const c0=69,c1=RL-69,ns=Math.floor((c1-c0+20)/50),off=c0+((c1-c0+20)-ns*50)/2;
 for(let i=0;i<ns;i++){const x=off+i*50;rc(q,x,x+30,-K.clw/2,K.clw/2)}
 G.m_cl.add(mesh(q,MAT.white,.025,.004));
 q=[];rc(q,0,RL,H-.9,H);rc(q,0,RL,-H,-H+.9);G.m_side.add(mesh(q,MAT.white,.025,.004));
 q=[];for(const s of[1,-1]){const z1=Math.min(s*9,s*19),z2=Math.max(s*9,s*19);rc(q,400,460,z1,z2);rc(q,RL-460,RL-400,z1,z2)}
 G.m_aim.add(mesh(q,MAT.white,.025,.004));
 q=[];for(const p of[150,300,600,750,900])for(const s of[1,-1]){const z1=Math.min(s*9,s*12),z2=Math.max(s*9,s*12);rc(q,p,p+22.5,z1,z2);rc(q,RL-p-22.5,RL-p,z1,z2)}
 G.m_tdz.add(mesh(q,MAT.white,.025,.004));

 /* Pistenbefeuerung. Satz 09 strahlt nach Westen zu Flugzeugen, die auf 09 landen; Satz 27 nach Osten.
    Wo eine Leuchte in beide Richtungen verschiedene Farben zeigt, hat sie zwei Lichtaustritte. */
 const U9={m:1,b:[-1,0],dt:'für Landungen auf 09'},U7={m:1,b:[1,0],d27:1,dt:'für Landungen auf 27'},NB={c0:-.12,c1:.75};
 a=[];b=[];for(let x=60;x<RL;x+=60)for(const s of[1,-1]){const z=s*(H+1),c9=x>=RL-600?C.y:C.w,c7=x<=600?C.y:C.w;elev('l_edge',x,z,c9);a.push([x,.35,z,c9]);b.push([x,.35,z,c7])}
 lights('l_edge',a,{...U9,fl:.15,fx:'Überflurfeuer, beidseitig mit Rundumanteil'});lights('l_edge',b,{...U7,fl:.15,fx:'Überflurfeuer, beidseitig mit Rundumanteil'});
 if(K.cl){a=[];b=[];let k=0;for(let x=K.cl/2;x<RL;x+=K.cl,k++){const d9=RL-x,c9=d9<=300?C.r:d9<=900?(k%2?C.r:C.w):C.w,c7=x<=300?C.r:x<=900?(k%2?C.w:C.r):C.w;
  inset('l_cl',x,.6,[[-1,0,c9],[1,0,c7]]);a.push([x-.12,.035,.6,c9]);b.push([x+.12,.035,.6,c7])}
  const fx=`Unterflurfeuer alle ${K.cl} m, 0,6 m neben der Achse`;lights('l_cl',a,{...U9,...NB,ps:.9,fx});lights('l_cl',b,{...U7,...NB,ps:.9,fx})}
 if(K.tdz){a=[];for(let x=60;x<=900;x+=K.tdz)for(const s of[1,-1])for(const o of[9,10.5,12]){inset('l_tdz',x,s*o,[[-1,0,C.w]]);a.push([x-.12,.035,s*o,C.w])}
  lights('l_tdz',a,{...U9,...NB,ps:.85,fx:`Unterflurfeuer, Barretten alle ${K.tdz} m`,dt:'leuchtet nur zum Anflug 09'})}
 a=[];b=[];const nt=Math.round(W/3);for(let i=0;i<=nt;i++){const z=-H+i*W/nt;
  inset('l_thr',.4,z,[[-1,0,C.g],[1,0,C.r]]);inset('l_thr',RL-.4,z,[[-1,0,C.r],[1,0,C.g]]);
  a.push([.28,.035,z,C.g,'Schwellenfeuer 09'],[RL-.52,.035,z,C.r,'Pistenendfeuer (Landung 09)']);b.push([.52,.035,z,C.r,'Pistenendfeuer (Landung 27)'],[RL-.28,.035,z,C.g,'Schwellenfeuer 27'])}
 lights('l_thr',a,{...U9,...NB,fx:'Unterflurfeuer, grün/rot kombiniert'});lights('l_thr',b,{...U7,...NB,fx:'Unterflurfeuer, grün/rot kombiniert'});
 if(K.wing){a=[];b=[];for(const s of[1,-1])for(let i=0;i<5;i++){const z=s*(H+1+i*2.5);elev('l_wing',0,z,C.g);elev('l_wing',RL,z,C.g);a.push([0,.35,z,C.g,'Flügelbalken 09']);b.push([RL,.35,z,C.g,'Flügelbalken 27'])}
  lights('l_wing',a,{...U9,...NB,fx:'Überflurfeuer, einseitig'});lights('l_wing',b,{...U7,...NB,fx:'Überflurfeuer, einseitig'})}

 /* Anflugbefeuerung der gewählten Bauart */
 const A=ALS[ALSK()].f(H),AO={m:1,b:[-1,0],ps:1.1,fx:'PAR-Scheinwerfer auf Mast, 6° nach oben',dt:'leuchtet zum Anflug 09'},pts={a_cl:[],a_bar:[],a_side:[]};
 for(const B of A.B)for(const p of barrette(B.id,B.x,B.zs,B.c))pts[B.id].push([...p,B.nm]);
 for(const id in pts)if(pts[id].length)lights(id,pts[id],AO);
 const clx=new Set(A.B.filter(B=>B.id==='a_cl').map(B=>B.x.toFixed(1))),fp=[];
 for(const [x,z] of A.S){cnt('a_sfl');
  if(A.omni){mast('a_sfl',x,z,1);put('a_sfl','od_body',x,1,z);put('a_sfl','od_dome',x,1,z);fp.push([x,1.28,z,C.f])}
  else if(Math.abs(z)<.01&&clx.has(x.toFixed(1)))fp.push(flashHead('a_sfl',x-.22,HA-.3,z));
  else{mast('a_sfl',x,z,HA-.05);fp.push(flashHead('a_sfl',x,HA+.08,z))}}
 if(fp.length){const o=lights('a_sfl',fp,A.omni?{fx:'Rundum-Blitzfeuer auf Mast',dt:'blitzt rundum'}:{m:1,b:[-1,0],fx:'Blitzfeuer (Kondensatorentladung)',dt:'blitzt zum Anflug 09'},FM);
  FLASH.push({o,G:A.G||fp.map((_,i)=>[i]),per:A.per,span:A.omni?.5:.84,cur:-1})}
 /* REIL: zwei Blitzfeuer 12 m neben den Pistenrändern, 15° nach aussen gedreht */
 a=[];for(const s of[1,-1]){const z=s*(H+12.2),ry=s*15*D2R;put('a_reil','rl_stand',-2,0,z);const p=flashHead('a_reil',-2,.7,z,ry);p.push(undefined,[-Math.cos(ry),Math.sin(ry)]);a.push(p);cnt('a_reil')}
 FLASH.push({o:lights('a_reil',a,{m:1,c0:-.1,c1:.7,fx:'REIL-Blitzfeuer',dt:'blitzt zum Anflug 09'},FM),G:[[0,1]],per:.67,span:.1,cur:-1});
 /* Lead-in-Feuer: 5 Gruppen à 3 Blitzfeuer auf 2,3-m-Masten, je zum ankommenden Flugzeug gerichtet; das Licht läuft von aussen zur Piste */
 if(st.rlls){a=[];LI.gs.forEach((s0,gi)=>{for(const ds of[30,0,-30]){const [x,z,dx,dz]=liAt(s0+ds);mast('a_rlls',x,z,2.3);
   const p=flashHead('a_rlls',x,2.45,z,Math.atan2(dz,-dx));p.push(`Lead-in-Feuer, Gruppe ${gi+1} von ${LI.gs.length}`,[dx,dz]);a.push(p);cnt('a_rlls')}});
  FLASH.push({o:lights('a_rlls',a,{m:1,c0:-.3,c1:.6,fx:'Blitzfeuer auf Mast, Gruppen à 3',dt:'blitzt dem Anflugweg entlang zur Piste'},FM),G:a.map((_,i)=>[i]),per:2,span:.7,cur:-1});
  const pp=[];for(let s=-400;s<=5700;s+=50){const [x,z]=liAt(s);pp.push(new T.Vector3(x,.8,z))}
  const ln=new T.Line(new T.BufferGeometry().setFromPoints(pp),own(new T.LineDashedMaterial({color:0xe6eeff,dashSize:40,gapSize:30,transparent:true,opacity:.55})));ln.computeLineDistances();G.a_rlls.add(ln)}

 /* PAPI: 4 Einheiten, die innerste 15 m neben dem Pistenrand */
 a=[];for(let i=0;i<4;i++){const z=-(H+15+i*9);papiUnit(PAPIX,z);for(const dz of[-.6,0,.6])a.push([PAPIX-.58,.67,z+dz,C.r])}
 cnt('a_papi',4);papiPts=lights('a_papi',a,{m:1,b:[-1,0],c0:0,c1:.7,ps:.8,fx:'Gehäuse mit 3 Lampen, scharfer Wechsel rot/weiss'},PM);

 /* ILS: Localizer, Gleitwegsender, Gleitpfad */
 const OB={fx:'Hindernisfeuer',dt:'leuchtet rundum'};
 for(let i=0;i<=16;i++){const z=-24+i*3;box('n_ils',.14,2.6,.14,RL+300,1.3,z,MAT.grey);box('n_ils',.14,.14,1.7,RL+300,2.3,z,MAT.grey);box('n_ils',.14,.14,1.2,RL+300,1.6,z,MAT.grey)}
 box('n_ils',.3,.3,48,RL+300,.15,0,MAT.grey);box('n_ils',3,2.6,2.4,RL+300,1.3,40,MAT.papi);
 const gz=H+120;
 for(let i=0;i<5;i++){const m=new T.Mesh(new T.CylinderGeometry(.28,.32,3,12),i%2?MAT.papi:MAT.red);m.position.set(GSX,1.5+i*3,gz);G.n_ils.add(m)}
 for(const y of[4.5,9,13.5])box('n_ils',.5,1.1,.9,GSX-.45,y,gz,MAT.grey);
 box('n_ils',2.6,2.5,2.2,GSX+4,1.25,gz+3,MAT.papi);
 a=[[GSX,15.1,gz,C.r],[RL+300,2.75,-24,C.r],[RL+300,2.75,24,C.r]];a.forEach(l=>put('n_ils','ob',l[0],l[1],l[2]));lights('n_ils',a,OB);
 const far=-9000,gl=new T.BufferGeometry().setFromPoints([new T.Vector3(GSX,0,0),new T.Vector3(far,(GSX-far)*TAN3,0)]);
 const gline=new T.Line(gl,own(new T.LineDashedMaterial({color:0xff4fae,dashSize:30,gapSize:20,transparent:true,opacity:.9})));gline.computeLineDistances();G.n_ils.add(gline);

 /* RVR-Messstellen (Vorwärtsstreulicht-Sensoren) */
 const rz=-(H+105);a=[];
 for(const x of[330,RL/2,RL-330]){box('n_rvr',.16,3.2,.16,x,1.6,rz,MAT.grey);box('n_rvr',.3,.3,1.8,x,3.25,rz,MAT.papi);box('n_rvr',.5,.6,.4,x,.9,rz+.3,MAT.grey);put('n_rvr','ob',x,3.5,rz);a.push([x,3.5,rz,C.r])}
 lights('n_rvr',a,OB);

 /* Windsack */
 const wx=150,wz=-(H+75);
 const pole=new T.Mesh(new T.CylinderGeometry(.08,.12,6.4,8),MAT.grey);pole.position.set(wx,3.2,wz);G.n_wind.add(pole);
 const ws=new T.Mesh(new T.CylinderGeometry(.2,.45,4.6,16,1,true),MAT.wsk);ws.rotation.z=98*D2R;ws.position.set(wx-2.6,5.75,wz);G.n_wind.add(ws);
 put('n_wind','ob',wx,6.5,wz+.2);lights('n_wind',[[wx,6.6,wz,C.w,'Windsack-Beleuchtung'],[wx,6.5,wz+.2,C.r,'Hindernisfeuer']],{dt:'leuchtet rundum'});

 /* Rollwege: Belag */
 const tw=11.5,tz=PT-tw;
 q=[];rc(q,TX-tw,TX+tw,H,tz);tri(q,[TX-tw-30,H],[TX-tw,H],[TX-tw,H+30]);tri(q,[TX+tw+30,H],[TX+tw,H],[TX+tw,H+30]);
 rc(q,-250,RL+250,tz,PT+tw);tri(q,[TX-tw-25,tz],[TX-tw,tz],[TX-tw,tz-25]);tri(q,[TX+tw+25,tz],[TX+tw,tz],[TX+tw,tz-25]);
 G.t_surf.add(mesh(q,MAT.taxi,1/20,-.01));
 /* Rollwege: Markierungen (Mittellinie 0,15 m, Rollhalt Muster A) */
 const lead=arc(TX-60,60,60,-90,0,28),j1=arc(TX-40,PT-40,40,0,90,18),j2=arc(TX+40,PT-40,40,180,90,18);
 q=[];poly(q,lead,.15);sg(q,TX,60,TX,PT,.15);sg(q,-250,PT,RL+250,PT,.15);poly(q,j1,.15);poly(q,j2,.15);
 for(const z of[HOLD,HOLD+.3])for(let x=TX-tw;x<TX+tw;x+=2)rc(q,x,Math.min(x+1,TX+tw),z,z+.15);
 for(const z of[HOLD+.6,HOLD+.9])rc(q,TX-tw,TX+tw,z,z+.15);
 G.t_surf.add(mesh(q,MAT.yellow,.025,.006));

 /* Rollweg-Mittellinienfeuer, in beide Richtungen entlang der Linie; Abrollweg grün/gelb bis zum Rollhalt */
 const along=(P,step)=>{const out=[];let acc=0;for(let i=1;i<P.length;i++){const [x0,z0]=P[i-1],[x1,z1]=P[i],l=Math.hypot(x1-x0,z1-z0);while(acc+step<=l){acc+=step;const f=acc/l;out.push([x0+(x1-x0)*f,z0+(z1-z0)*f,(x1-x0)/l,(z1-z0)/l])}acc-=l}return out};
 const leadP=along([...lead,[TX,PT-40]],7.5).filter(p=>p[1]<PT-40);
 const inner=leadP.filter(p=>p[1]<HOLD),outer=leadP.filter(p=>p[1]>=HOLD);
 a=inner.map((p,i)=>[p[0],.035,p[1],(inner.length-1-i)%2?C.g:C.y,'Abrollweg-Mittellinienfeuer',[p[2],p[3]]]).concat(outer.map(p=>[p[0],.035,p[1],C.g,undefined,[p[2],p[3]]]));
 for(const P of[j1,j2])along(P,7.5).forEach(p=>a.push([p[0],.035,p[1],C.g,undefined,[p[2],p[3]]]));
 for(let x=-240;x<=RL+240;x+=15)a.push([x,.035,PT,C.g,undefined,[1,0]]);
 if(K.tcl){a.forEach(l=>inset('t_cl',l[0],l[2],[[l[5][0],l[5][1],l[3]],[-l[5][0],-l[5][1],l[3]]]));
  lights('t_cl',a,{m:2,fl:.12,ps:.75,fx:'Unterflurfeuer, beidseitig',dt:'leuchtet in beide Rollrichtungen'})}
 /* Rollweg-Randfeuer */
 a=[];const eo=tw+1;
 for(let z=H+30;z<=tz-25;z+=30)a.push([TX-eo,.3,z,C.b],[TX+eo,.3,z,C.b]);
 for(const s of[1,-1])for(let i=0;i<=3;i++){a.push([TX+s*(eo+30-i*10),.3,H+1+i*10*.97,C.b]);a.push([TX+s*(eo+25-i*8.3),.3,tz-1-i*8.3,C.b])}
 for(let x=-240;x<=RL+240;x+=60){a.push([x,.3,PT+eo,C.b]);if(Math.abs(x-TX)>eo+28)a.push([x,.3,tz-1,C.b])}
 a.forEach(l=>elev('t_edge',l[0],l[2],C.b,1));lights('t_edge',a,{ps:.85,fx:'Überflurfeuer mit Glaskuppel',dt:'leuchtet rundum'});
 /* Haltebalken und Runway Guard Lights, beide nur zum wartenden Flugzeug gerichtet */
 if(K.stop){const SB={m:1,b:[0,1],dt:'leuchtet zum wartenden Flugzeug'};a=[];
  for(let x=TX-10.5;x<=TX+10.5;x+=3){inset('t_stop',x,HOLD+1.4,[[0,1,C.r]]);a.push([x,.035,HOLD+1.52,C.r])}
  lights('t_stop',a,{...SB,ps:.85,fx:'Unterflurfeuer, einseitig'});a=[];
  for(const x of[TX-eo-1.5,TX+eo+1.5]){elev('t_stop',x,HOLD+1.4,C.r);a.push([x,.35,HOLD+1.4,C.r])}
  lights('t_stop',a,{...SB,fx:'Überflurfeuer am Rollwegrand'})}
 for(const x of[TX-16,TX+16])rglUnit(x,HOLD+1.75);
 const RG={m:1,b:[0,1],fx:'Doppelleuchte, Lampen blinken abwechselnd',dt:'leuchtet zum Rollweg'};
 rglA=lights('t_rgl',[[TX-16.25,.95,HOLD+1.9,C.y],[TX+15.75,.95,HOLD+1.9,C.y]],RG);
 rglB=lights('t_rgl',[[TX-15.75,.95,HOLD+1.9,C.y],[TX+16.25,.95,HOLD+1.9,C.y]],RG);

 /* Schilder am Rollhalt: Standortschild A (gelb auf schwarz) und Pflichtschild (weiss auf rot) */
 const face=(t,w,bg,fg,frame)=>own(cnv(Math.round(128*w),128,(x,cw,ch)=>{x.fillStyle=bg;x.fillRect(0,0,cw,ch);if(frame){x.strokeStyle=fg;x.lineWidth=8;x.strokeRect(10,10,cw-20,ch-20)}
  x.fillStyle=fg;x.font='700 82px "Barlow Condensed",Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(t,cw/2,ch/2+4)}));
 const SG=[['A',1.5,'#111111','#f6c400',1],[K.sign,Math.max(2.6,+(K.sign.length*.42+.6).toFixed(1)),'#c8102e','#ffffff',0]];
 for(const side of[-1,1]){const parts=side<0?SG:[...SG].reverse();let x=side<0?TX-tw-12-parts.reduce((s,p)=>s+p[1],0):TX+tw+12;
  for(const [t,w,bg,fg,fr] of parts){const fm=own(new T.MeshBasicMaterial({map:face(t,w,bg,fg,fr)}));
   const m=new T.Mesh(new T.BoxGeometry(w,1.1,.3),[MAT.dark,MAT.dark,MAT.dark,MAT.dark,fm,MAT.dark]);m.position.set(x+w/2,1.15,HOLD+2.2);G.t_sign.add(m);
   for(const lx of[x+.25,x+w-.25])box('t_sign',.08,.6,.08,lx,.3,HOLD+2.2,MAT.dark);x+=w}}

 /* Beschriftungen */
 [['Schwelle 09',0,28,-(H+40)],[`Piste ${W} m · mit Schultern ${W+2*SH} m`,120,16,H+SH+4],['Zielpunkt 400 m',430,20,16],['Ende Aufsetzzone 900 m',911,20,-16],
  ['Gelbe Randfeuer: letzte 600 m (Landung 09)',RL-600,22,-(H+8)],...(K.cl?[['Mittellinie rot/weiss ab 900 m vor Ende (09)',RL-900,30,0],['Mittellinie rot: letzte 300 m (09)',RL-300,22,0]]:[]),
  ['Schwelle 27 / Pistenende',RL,28,-(H+40)],['RESA 240 m',RL+180,10,W*.6],['Localizer (LOC)',RL+300,14,0],['Gleitwegsender (GP)',GSX,26,gz],
  ['PAPI 3°',PAPIX,12,-(H+28.5)],['Windsack',wx,14,wz],['3°-Gleitpfad',-2200,(GSX+2200)*TAN3+14,0],['Rollhalt '+(K.P?CATS[st.cat].s:st.cat==='cat1'?'CAT I':'Nicht-Präzision')+', '+HOLD+' m',TX,12,HOLD],
  ['Rollweg A',TX,10,135],['Pistenstreifen ± 140 m',1200,10,-140],['RVR TDZ',330,12,rz],['RVR MID',RL/2,12,rz],['RVR END',RL-330,12,rz],...A.L,...(st.rlls?[['Lead-in-Feuer: Gruppen alle 1300 m',liAt(2600)[0],70,liAt(2600)[1]],['Beginn Lead-in-Weg',liAt(5600)[0],50,liAt(5600)[1]]]:[])].forEach(l=>label(...l));
 flushFx();
 papiLens=G.a_papi.children.find(o=>o.userData.part==='pp_lens')||null;papiKey='';
 refreshCounts();
}

