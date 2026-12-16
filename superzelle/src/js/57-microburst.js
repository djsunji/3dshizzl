/* ---------- special scene: a wet microburst on the final approach ---------- */
/* Frame: x east along the extended centre line of runway 09, z south, 1 unit = 500 m, heights in km. The microburst
   stands 2.4 km before the threshold. Outflow after Oseguera and Bowles (NASA TM-100632, 1988), downdraught limited to
   15 m/s aloft. Three aircraft of the same type (twin jet, 64 t, flaps full, gear down, 140 kt) are integrated once with a
   point-mass model: A keeps thrust and pitch, B flies the escape manoeuvre 3 s after the reactive warning (take-off thrust,
   pitch 15° up to the stick shaker), C goes around at the predictive warning, 1.5 NM before the shear. B and C level off
   at 3000 ft. The cloud does not change with time (tl.still), so the cloud volume is computed once. */
{
Object.assign(LBL_EN,{'Gewitterwolke (Cb)':'Thunderstorm cloud (Cb)','Regenfuss':'Rain foot','Abwindsäule':'Downdraught column',
 'Ausfluss nach allen Seiten':'Outflow in all directions','Böenfront':'Gust front','Zunehmender Gegenwind':'Increasing headwind','Abwind':'Downdraught',
 'Rückenwind':'Tailwind','Piste 09':'Runway 09','ILS-Gleitweg 3°':'ILS glide path 3°','LLWAS-Windmesser':'LLWAS anemometer',
 'Ohne Reaktion':'No reaction','Durchstart bei Windscherwarnung':'Escape at the windshear warning','Früher Durchstart bei Vorwarnung':'Early go-around at the predictive warning',
 'WINDSHEAR WINDSHEAR WINDSHEAR':'WINDSHEAR WINDSHEAR WINDSHEAR','GO AROUND, WINDSHEAR AHEAD':'GO AROUND, WINDSHEAR AHEAD',
 'Wolkenbasis 4600 ft':'Cloud base 4,600 ft','1000 ft':'1,000 ft','2000 ft':'2,000 ft','3000 ft':'3,000 ft','4000 ft':'4,000 ft'});
const MK=0.5,FTM=0.3048,KTM=0.51444,DEG=Math.PI/180,TW=6.2832;
const MP={lam:0.12,R:750,zs:300,eps:25,W0:15,Rw:650,zw:150,xc:200},RWY={thr:2600,aim:2900,end:5600};
const ux=m=>m/(1000*MK);
/* wind of the microburst at x, z (m) and height h (m): o = [east, south, up] in m/s */
const mbW=(x,z,h,o)=>{const dx=x-MP.xc,r=Math.hypot(dx,z)+1e-3,hh=Math.max(h,0);
  const u=MP.lam*MP.R*MP.R/(2*r)*(1-Math.exp(-(r*r)/(MP.R*MP.R)))*(Math.exp(-hh/MP.zs)-Math.exp(-hh/MP.eps));
  o[0]=u*dx/r;o[1]=u*z/r;o[2]=-MP.W0*Math.exp(-(r*r)/(MP.Rw*MP.Rw))*(1-Math.exp(-hh/MP.zw));return o;};
/* one approach, mode 0: no reaction, 1: escape at the reactive warning, 2: go-around at the predictive warning.
   Samples every 0.25 s: x (m), height (m), airspeed (kt), vertical speed (ft/min), pitch (°), wind along x (kt, + tailwind),
   vertical wind (ft/min), flags (1 warning, 2 on the ground) */
const DT=0.25,NS=601,NV=8;
const mbFly=mode=>{
  const m=64000,S=125,rho=1.2,a=5.5,cd0=0.075,k=0.045,amax=15.5*DEG,ass=13*DEG,Tmax=190000,V0=72,x0=-5600,hCap=3000*FTM,tR=3,g=9.81,dt=0.025;
  const q0=0.5*rho*V0*V0,CL0=m*g/(q0*S)-a*5*DEG,gam0=-3*DEG;
  let al=5*DEG,T=0;
  for(let i=0;i<40;i++){const CL=CL0+a*al,D=q0*S*(cd0+k*CL*CL);T=(D+m*g*Math.sin(gam0))/Math.cos(al);al=((m*g*Math.cos(gam0)-T*Math.sin(al))/(q0*S)-CL0)/a;}
  let x=x0,h=(RWY.aim-x0)*Math.tan(3*DEG),V=V0,gam=gam0,th=al+gam0,Tc=T,Ff=0,tw=-1,te=-1,cap=false,n=0,minH=1e9,tMin=0;
  const W=[0,0,0],W2=[0,0,0],W3=[0,0,0],O=new Float32Array(NS*NV);
  for(let st=0;n<NS;st++){const t=st*dt;
    mbW(x,0,h,W);const wx=W[0],wh=W[2],xd=V*Math.cos(gam)+wx,hd=V*Math.sin(gam)+wh;
    if(st%10===0){const o=n*NV;O[o]=x;O[o+1]=Math.max(h,0);O[o+2]=V/KTM;O[o+3]=te<0?hd/FTM*60:0;O[o+4]=th/DEG;O[o+5]=te<0?wx/KTM:0;O[o+6]=te<0?wh/FTM*60:0;O[o+7]=(tw>=0&&t>=tw?1:0)+(te>=0?2:0);n++;}
    if(te>=0)continue;
    mbW(x+1,0,h,W2);mbW(x,0,h+1,W3);
    const wxd=(W2[0]-wx)*xd+(W3[0]-wx)*hd,whd=(W2[2]-wh)*xd+(W3[2]-wh)*hd,F=wxd/g-wh/V;Ff+=(F-Ff)*dt;
    if(tw<0){if(mode===1&&Ff>0.13&&h<1000*FTM)tw=t;if(mode===2&&MP.xc-1000-x<1.5*1852&&h<1500*FTM)tw=t;}
    const q=0.5*rho*V*V;
    if(tw>=0&&t>=tw+tR){
      if(!cap&&h>hCap-60)cap=true;
      let tg;
      if(!cap){Tc=Tmax;tg=Math.min(15*DEG,gam+ass);}
      else{const vs=Math.max(-3,Math.min(8,(hCap-h)/12)),gc=Math.asin(vs/V),CLr=m*g*Math.cos(gc)/(q*S);tg=(CLr-CL0)/a+gc;
        Tc=Math.max(0.12*Tmax,Math.min(Tmax,q*S*(cd0+k*CLr*CLr)+m*g*Math.sin(gc)+m*(80-V)/6));}
      th+=Math.max(-2.5*DEG*dt,Math.min(2.5*DEG*dt,tg-th));}
    const alf=th-gam;let CL=CL0+a*Math.min(alf,amax);if(alf>amax)CL-=2*(alf-amax);
    const L=q*S*CL,D=q*S*(cd0+k*CL*CL);T+=(Tc-T)*dt/2;
    const Vd=(T*Math.cos(alf)-D)/m-g*Math.sin(gam)-(wxd*Math.cos(gam)+whd*Math.sin(gam));
    const gd=(T*Math.sin(alf)+L-m*g*Math.cos(gam))/(m*V)+(wxd*Math.sin(gam)-whd*Math.cos(gam))/V;
    x+=xd*dt;h+=hd*dt;V+=Vd*dt;gam+=gd*dt;
    if(h<minH){minH=h;tMin=t;}
    if(h<=0){h=0;te=t+dt;}}
  return {tw,te,O,xe:x,minH,tMin};};
/* a sample of a path at time t (linear between the samples) */
const smp=(P,t,o)=>{const f=clamp(t/DT,0,NS-1.001),i=Math.floor(f),u=f-i,a=i*NV,b=a+NV;for(let k=0;k<7;k++)o[k]=P.O[a+k]+(P.O[b+k]-P.O[a+k])*u;o[7]=P.O[(u<0.5?a:b)+7];return o;};
let PA=null;const PS=[[],[],[]];
const S1={t:-1,twB:999,twC:999,teA:999};

let G=null,GB=null,PC,RL=[],rTex,PL=[],TB=[],AR=null,AW=[],LBm={},exB=0,MS=null;
const COLS=['#ff5a52','#3fd17f','#4fa3ff'],RS=6,PS0=6.5,Vq=new THREE.Vector3();
/* ---------- aircraft: a twin jet in metres, true pitch, shown 6.5 times larger ---------- */
const mkPlane=col=>{
  const root=new THREE.Group(),g=new THREE.Group();root.add(g);
  const Wm=mLam('#eef1f5',1,{side:THREE.DoubleSide}),Cm=mLam(col,1,{side:THREE.DoubleSide}),Dm=mLam('#59626d');
  const add=(geo,mat,x,y,z)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x||0,y||0,z||0);g.add(o);return o;};
  add(new THREE.CylinderGeometry(2,2,32,14).rotateZ(Math.PI/2),Wm,1,0,0);
  add(new THREE.SphereGeometry(2,14,10).scale(2.4,1,1),Wm,17,0,0);
  add(new THREE.ConeGeometry(2,10,14).rotateZ(Math.PI/2),Wm,-20,0.3,0);
  for(const s of [1,-1]){
    add(geoFrom([3,-0.9,1.6*s,-4.5,-0.9,1.6*s,-10,-0.2,17.5*s,-7.2,-0.2,17.5*s],[0,1,2,0,2,3]),Wm);
    add(geoFrom([-17.5,0.8,1*s,-22,0.8,1*s,-25,1.1,6.8*s,-23,1.1,6.8*s],[0,1,2,0,2,3]),Wm);
    add(new THREE.CylinderGeometry(1.2,1.05,4.8,12).rotateZ(Math.PI/2),Cm,1.2,-2.2,5.8*s);}
  add(geoFrom([-15.5,1.8,0,-23.5,1.8,0,-26,11,0,-22.3,11,0],[0,1,2,0,2,3]),Cm);
  g.traverse(o=>{if(o.isMesh)o.geometry.computeVertexNormals();});
  return {root,g};};
/* ---------- trails: tubes in display space (y times EX), rebuilt when the height factor changes ---------- */
const tubeGeo=()=>{const pos=new Float32Array(NS*RS*3),idx=[];
  for(let i=0;i<NS-1;i++)for(let j=0;j<RS;j++){const a=i*RS+j,b=i*RS+(j+1)%RS;idx.push(a,a+RS,b,b,a+RS,b+RS);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setIndex(idx);return g;};
const tubeSet=(geo,P,ex,r)=>{const pos=geo.attributes.position.array;
  for(let i=0;i<NS;i++){const a=Math.max(0,i-1)*NV,b=Math.min(NS-1,i+1)*NV,o=i*NV;
    let tx=ux(P.O[b])-ux(P.O[a]),ty=(P.O[b+1]-P.O[a+1])/1000*ex;const l=Math.hypot(tx,ty);if(l<1e-6){tx=1;ty=0;}else{tx/=l;ty/=l;}
    const px=ux(P.O[o]),py=P.O[o+1]/1000*ex+r*0.6;
    for(let j=0;j<RS;j++){const an=j/RS*TW,c=Math.cos(an)*r,s=Math.sin(an)*r,q=(i*RS+j)*3;pos[q]=px-ty*s;pos[q+1]=py+tx*s;pos[q+2]=c;}}
  geo.attributes.position.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere();};
/* ---------- wind arrows along the glide path ---------- */
const ARX=[];for(let x=-5000;x<=2400;x+=400)ARX.push(x);
const arrowsSet=ex=>{const W=[0,0,0];
  ARX.forEach((x,i)=>{const h=(RWY.aim-x)*Math.tan(3*DEG),A=AW[i];mbW(x,0,h,W);
    const dx=W[0]*0.09,dy=W[2]*0.09,l=Math.hypot(dx,dy),px=ux(x),py=h/1000*ex;
    A.g.position.set(px,py,0);A.g.visible=l>0.12;if(!A.g.visible)return;
    A.g.quaternion.setFromUnitVectors(V3(0,1,0),V3(dx/l,dy/l,0));A.s.scale.set(1,Math.max(0.01,l-0.24),1);A.s.position.y=(l-0.24)/2;A.h.position.y=l-0.12;
    const c=W[0]<-1?'#64b5f6':W[0]>1?'#ff8a50':'#e8edf3';A.s.material.color.set(c);A.h.material.color.set(c);});};
/* ---------- the height scale in feet ---------- */
const ftScale=(x,z)=>{const g=new THREE.Group(),lab=[],mat=mLam('#f3f6fa');L.msc.g.add(g);
  const top=1.45,pole=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,top,8),mat);pole.position.set(x,top/2,z);g.add(pole);
  const tk=[];for(let f=500;f<=4500;f+=500){const km=f*FTM/1000;tk.push(x,km,z,x+(f%1000?0.2:0.42),km,z);}
  tk.push(x,1.4,z,x+0.42,1.4,z,x,1.4,z,x,1.4,z+0.4);
  g.add(new THREE.LineSegments(geoFrom(tk),mLine('#ffffff',0.9)));
  for(const f of [1000,2000,3000,4000]){const o=addLabel(`${f} ft`,[x+0.48,f*FTM/1000,z],'msc','windscherung',f===4000?2:1,'',null,99);o.an='l';o.p0=o.p.clone();lab.push(o);}
  {const o=addLabel('Wolkenbasis 4600 ft',[x+0.48,1.4,z],'msc','microburst',2,'',null,99);o.an='l';o.p0=o.p.clone();lab.push(o);}
  return {place(px,pz,Gs){const dx=px==null?0:px-x,dz=pz==null?0:pz-z;g.position.set(dx,0,dz);
    for(const o of lab){if(Gs)o.p.set(px+Gs.r[0]*0.5,o.p0.y,pz+Gs.r[1]*0.5);else o.p.set(o.p0.x+dx,o.p0.y,o.p0.z+dz);}}};};
/* ---------- ground: farmland with the airport, drawn once ---------- */
const paintGround=()=>{
  const PX=61,CW=2048,CH=1366,cv=document.createElement('canvas');cv.width=CW;cv.height=CH;const c=cv.getContext('2d');
  const X=m=>(ux(m)+XW)*PX,Z=m=>(ux(m)+ZW)*PX,S=m=>ux(m)*PX;
  c.fillStyle='#98a273';c.fillRect(0,0,CW,CH);
  const FC=['#a9a26f','#9aa86a','#8a9c5f','#b5ab7f','#7f9458','#a89a73','#c1b78c','#90a568'],q=S(800);
  const ox=X(0)%q,oz=Z(0)%q;
  for(let i=-1;i*q<CW;i++)for(let k=-1;k*q<CH;k++){const r=hsh(i*1.7+3.1,k*2.3+0.7);c.fillStyle=FC[Math.floor(r*FC.length)];const x0=ox+i*q,z0=oz+k*q;c.fillRect(x0,z0,q,q);
    if(hsh(i*5.1,k*3.7)<0.3){c.fillStyle=hsh(i,k*7)<0.5?'rgba(96,132,70,0.95)':'rgba(124,146,84,0.95)';c.beginPath();c.arc(x0+q/2,z0+q/2,q*0.47,0,TW);c.fill();}
    else if(hsh(i*2.9,k*6.1)<0.4){c.strokeStyle='rgba(0,0,0,0.07)';c.lineWidth=1;for(let s=3;s<q;s+=5){c.beginPath();c.moveTo(x0+s,z0);c.lineTo(x0+s,z0+q);c.stroke();}}
    if(hsh(i*7.3,k*1.9)<0.08){c.fillStyle='#46613a';c.fillRect(x0+4,z0+4,9,9);c.fillStyle='#e9e6df';c.fillRect(x0+6,z0+6,4,3);}}
  c.strokeStyle='rgba(196,190,170,0.75)';c.lineWidth=1.5;c.beginPath();
  for(let x=ox-q;x<CW;x+=2*q){c.moveTo(x,0);c.lineTo(x,CH);}for(let z=oz-q;z<CH;z+=2*q){c.moveTo(0,z);c.lineTo(CW,z);}c.stroke();
  /* a creek with trees, a highway and a small town */
  c.strokeStyle='#4d6b3a';c.lineWidth=12;c.beginPath();for(let z=0;z<=CH;z+=8){const x=X(-5300)+40*Math.sin(z/90)+18*Math.sin(z/31);z?c.lineTo(x,z):c.moveTo(x,z);}c.stroke();
  c.strokeStyle='#5b7f9e';c.lineWidth=3;c.stroke();
  c.strokeStyle='#6d6f72';c.lineWidth=6;c.beginPath();c.moveTo(X(-3500),0);c.lineTo(X(-3500),CH);c.stroke();c.strokeStyle='#e8d89a';c.lineWidth=1;c.stroke();
  {const tx=X(-6600),tz=Z(-3200);for(let i=0;i<70;i++){const x=tx+(hsh(i,1.3)-0.5)*150,z=tz+(hsh(i,2.9)-0.5)*110;c.fillStyle=hsh(i,4.4)<0.5?'#b9b3a7':'#a7a197';c.fillRect(x,z,6+hsh(i,5)*5,5+hsh(i,6)*4);}
   c.fillStyle='rgba(70,100,60,0.8)';for(let i=0;i<40;i++)c.fillRect(tx+(hsh(i,7)-0.5)*170,tz+(hsh(i,8)-0.5)*130,4,4);}
  /* wet ground under the rain shaft */
  {const gr=c.createRadialGradient(X(MP.xc),Z(0),0,X(MP.xc),Z(0),S(1900));gr.addColorStop(0,'rgba(34,44,34,0.42)');gr.addColorStop(0.6,'rgba(34,44,34,0.25)');gr.addColorStop(1,'rgba(34,44,34,0)');c.fillStyle=gr;c.fillRect(0,0,CW,CH);}
  /* the airport: grass, runway 09/27 (3000 × 45 m), taxiway, apron, terminal, approach lights */
  c.fillStyle='#a5b884';c.fillRect(X(1900),Z(-1000),X(6400)-X(1900),Z(450)-Z(-1000));
  c.fillStyle='#3b3f44';c.fillRect(X(RWY.thr),Z(-30),X(RWY.end)-X(RWY.thr),Z(30)-Z(-30));
  c.fillStyle='#585d62';c.fillRect(X(RWY.thr),Z(-215),X(RWY.end)-X(RWY.thr),S(26));
  for(const xm of [RWY.thr+150,3600,4600,RWY.end-150])c.fillRect(X(xm)-2,Z(-215),5,Z(0)-Z(-215));
  c.fillStyle='#8d9196';c.fillRect(X(3500),Z(-620),X(4700)-X(3500),Z(-260)-Z(-620));
  c.fillStyle='#6a6f76';c.fillRect(X(3600),Z(-760),X(4600)-X(3600),Z(-640)-Z(-760));
  c.fillStyle='#f4f4f0';for(let xm=RWY.thr+80;xm<RWY.end-40;xm+=110)c.fillRect(X(xm),Z(0)-0.5,4,1.2);
  c.fillRect(X(RWY.thr)+1,Z(-26),3,Z(26)-Z(-26));c.fillRect(X(RWY.end)-4,Z(-26),3,Z(26)-Z(-26));
  c.fillStyle='#ffffff';for(let xm=RWY.thr-900;xm<RWY.thr;xm+=30)c.fillRect(X(xm)-1,Z(0)-1,2.4,2.4);
  for(const xm of [RWY.thr-300,RWY.thr-600])c.fillRect(X(xm)-1,Z(-15),2.4,Z(15)-Z(-15));
  const tex=new THREE.CanvasTexture(cv);tex.anisotropy=4;return tex;};

const sg=(t,de,en,dde,den)=>({t,h:EN?en:de,d:EN?den:dde});
const TMP=[[],[],[]],TQ=[],nf=v=>{const s=String(Math.abs(v)),t=EN&&s.length>3?s.slice(0,-3)+','+s.slice(-3):s;return (v<0?'−':'')+t;};
const MBS={id:'mb',sky:['#24507f','#7c9fbe','#e9d6b0'],t:tt('Microburst im Anflug','Microburst on approach'),km:MK,top:3.2,fib:[30,31],exr:[2,10],ex:7,v0:'mb',keep:['mgr'],flash:[0,0,0,0],
 layers:[[tt('Microburst','Microburst'),[['mcl',tt('Gewitterwolke und Regen','Thunderstorm cloud and rain'),tt('Wolkenbasis, Regensäule und Regenfuss','Cloud base, rain shaft and rain foot'),'microburst','#cfd6de',true,true],
   ['mfl',tt('Luftströmung','Air flow'),tt('Abwind und Ausfluss nach allen Seiten','Downdraught and outflow in all directions'),'microburst','#ff9e40'],
   ['mwv',tt('Wind am Gleitweg','Wind along the glide path'),tt('Pfeile: blau Gegenwind, orange Rückenwind, nach unten Abwind','Arrows: blue headwind, orange tailwind, pointing down for the downdraught'),'windscherung','#64b5f6',false]]],
  [tt('Drei Anflüge','Three approaches'),[['mfa',tt('A: ohne Reaktion','A: no reaction'),tt('Schub und Längsneigung bleiben wie im Anflug','Thrust and pitch stay as on the approach'),'windscherung',COLS[0]],
   ['mfb',tt('B: Durchstart bei Windscherwarnung','B: escape at the windshear warning'),tt('Startschub und 15° Längsneigung 3 s nach der Warnung','Take-off thrust and 15° pitch 3 s after the warning'),'windscherung',COLS[1]],
   ['mfc',tt('C: früher Durchstart bei Vorwarnung','C: early go-around at the predictive warning'),tt('Durchstart 1,5 NM vor der Scherung','Go-around 1.5 NM before the shear'),'windscherung',COLS[2]]]],
  [tt('Grundlage','Basics'),[['mgr',tt('Gelände und Flughafen','Terrain and airport'),tt('Piste 09, ILS-Gleitweg, LLWAS-Windmesser','Runway 09, ILS glide path, LLWAS anemometers'),'windscherung','#9bbb59'],
   ['msc',tt('Höhenskala in Fuss','Height scale in feet'),tt('Höhe über Grund','Height above the ground'),'windscherung','#e9eef5'],
   ['labels',tt('Beschriftungen','Labels'),tt('Namen und Werte im Modell','Names and values in the model'),null,'#ffffff']]]],
 views:{
  mb:{t:tt('Übersicht','Overview'),c:[-1.2,0.42,0.6],o:[-4.5,5.6,19],topic:'microburst',show:['mcl','mfl','mfa','mfb','mfc','mgr','msc','labels']},
  'mb-seite':{t:tt('Anflug von der Seite','Approach from the side'),c:[-2.2,0.36,0],o:[0,1.1,20],topic:'windscherung',show:['mcl','mfa','mfb','mfc','mwv','mgr','msc','labels']},
  'mb-anflug':{t:tt('Blick aus dem Anflug','View along the approach'),c:[0.4,0.49,0],o:[-14.5,0.94,3],ex:5,topic:'windscherung',show:['mcl','mfl','mfa','mfb','mfc','mgr','labels']},
  'mb-schnitt':{t:tt('Schnitt durch den Microburst','Section through the microburst'),c:[-1,0.4,0],o:[0,1,14],sec:['ns',0.3],secTop:1.55,topic:'microburst',show:['mcl','mfl','mfa','mfb','mfc','mwv','mgr','msc','labels']},
  'mb-flughafen':{t:tt('Flughafen und LLWAS','Airport and LLWAS'),c:[5.8,0,-0.4],o:[-5.5,7.5,9.5],topic:'windscherung',show:['mcl','mfl','mfa','mfb','mfc','mgr','labels']}},
 secs:[['ns',tt('West–Ost-Schnitt entlang des Anflugs, Blick nach Norden','West–east section along the approach, looking north')]],
 secC:()=>0.3,secD:6,
 shadow:()=>G?[[G,GB]]:[],
 tl:{t0:0,t1:150,def:72,rate:5,still:true,lbl:tt('Zeit im Anflug','Time on the approach'),
  stages:[
   sg(0,'Anflug','Approach','Stabilisierter Anflug auf dem ILS-Gleitweg von 3°: 140 kt, 1460 ft über Grund, Landeklappen und Fahrwerk ausgefahren. Vor der Piste steht ein Gewitter mit einer Regensäule über dem Anflug.','Stabilised approach on the 3° ILS glide path: 140 kt, 1,460 ft above the ground, flaps and gear down. Ahead of the runway a thunderstorm stands with a rain shaft over the approach.'),
   sg(29,'Vorwarnung','Predictive warning','Flugzeug C: Das Wetterradar erkennt die Scherung 1,5 NM voraus und warnt «GO AROUND, WINDSHEAR AHEAD». Die Besatzung startet bei 1120 ft durch. A und B fliegen ohne Vorwarnung weiter.','Aircraft C: the weather radar detects the shear 1.5 NM ahead and warns “GO AROUND, WINDSHEAR AHEAD”. The crew goes around at 1,120 ft. A and B continue without a predictive warning.'),
   sg(50,'Gegenwind','Headwind','Der Ausfluss weht dem Flugzeug entgegen: Der Gegenwind steigt auf 27 kt, die Fahrt auf 149 kt, und das Flugzeug kommt über den Gleitweg. Jetzt nicht den Schub reduzieren.','The outflow blows against the aircraft: the headwind rises to 27 kt, the airspeed to 149 kt, and the aircraft goes above the glide path. Do not reduce thrust now.'),
   sg(72,'Abwind','Downdraught','Im Zentrum sinkt die Luft. Der Gegenwind lässt nach, die Sinkrate steigt auf über 1400 ft/min.','In the centre the air sinks. The headwind fades and the rate of descent rises above 1,400 ft/min.'),
   sg(78,'Windscherwarnung','Windshear warning','Flugzeug B: reaktive Warnung «WINDSHEAR» bei 640 ft. 3 s später Startschub und Längsneigung 15°. Flugzeug A fliegt ohne Reaktion weiter.','Aircraft B: reactive warning “WINDSHEAR” at 640 ft. 3 s later take-off thrust and 15° pitch. Aircraft A continues without a reaction.'),
   sg(86,'Rückenwind','Tailwind','Hinter dem Zentrum kommt der Rückenwind, die Fahrt fällt auf 108 kt. B hebt die Nase nur so weit, wie der Stick Shaker erlaubt. A sinkt mit über 3000 ft/min.','Behind the centre the tailwind arrives and the airspeed falls to 108 kt. B raises the nose only as far as the stick shaker allows. A sinks at more than 3,000 ft/min.'),
   sg(93,'Aufschlag','Impact','Flugzeug A, mit unverändertem Schub und unveränderter Längsneigung, schlägt 2 km vor der Piste auf.','Aircraft A, with unchanged thrust and pitch, hits the ground 2 km short of the runway.'),
   sg(100,'Tiefster Punkt','Lowest point','Flugzeug B geht 218 ft über Grund durch seinen tiefsten Punkt und beginnt zu steigen. Der Rückenwind beträgt hier rund 40 kt.','Aircraft B passes its lowest point at 218 ft above the ground and starts to climb. The tailwind here is about 40 kt.'),
   sg(112,'Steigflug','Climb-out','B ist aus der Scherung heraus und steigt mit über 3000 ft/min. C hat den Microburst in 2800 ft überflogen und dort trotzdem kurz Höhe verloren.','B is out of the shear and climbs at more than 3,000 ft/min. C crossed the microburst at 2,800 ft and still lost some height there.'),
   sg(150,'Fehlanflug','Missed approach','Beide Flugzeuge fliegen den Fehlanflug auf 3000 ft. Ein neuer Anflug folgt erst, wenn das Gewitter abgezogen ist.','Both aircraft fly the missed approach to 3,000 ft. A new approach follows only once the storm has moved away.')],
  apply(t){if(!PA)return;S1.t=t;
    for(let k=0;k<3;k++){const P=PA[k],s=smp(P,t,TMP[k]),A=PL[k],crash=s[7]>=2;
      A.root.position.set(ux(s[0]),s[1]/1000+(crash?0.003:0),0);A.g.rotation.set(crash?0.16:0,0,crash?-3*DEG:s[4]*DEG);
      A.root.visible=k===1||(k===0?t>=S1.twB:t>=S1.twC);
      const i1=Math.min(NS-1,Math.floor(t/DT)),i0=k===1?0:Math.floor((k===0?S1.twB:S1.twC)/DT),n=Math.max(0,i1-i0);
      TB[k].geometry.setDrawRange(i0*RS*6,n*RS*6);TB[k].visible=n>0;}
    labsMb(t);},
  cap(t,i){const b=smp(PA[1],t,TQ),ft=Math.round(b[1]/FTM/10)*10,vs=Math.round(b[3]/50)*50,w=b[5],wd=b[6];
    let s=`<b>${Math.round(t)} s · ${MBS.tl.stages[i].h}</b> B: ${Math.round(b[2])} kt · ${nf(ft)} ft · ${vs>0?'+':''}${nf(vs)} ft/min`;
    const wk=Math.round(Math.abs(w));if(wk>=3)s+=` · ${w<0?tt('Gegenwind','headwind'):tt('Rückenwind','tailwind')} ${wk} kt`;
    if(wd<-200)s+=` · ${tt('Abwind','downdraught')} ${nf(Math.round(-wd/50)*50)} ft/min`;
    return s;},
  when:t=>Math.round(t)+' s'},
 build(){
  PA=[mbFly(0),mbFly(1),mbFly(2)];S1.twB=PA[1].tw;S1.twC=PA[2].tw;S1.teA=PA[0].te;
  seed=7373;
  /* the thunderstorm cloud: a flat base at 1.4 km, towers up to the top of the model, a few cumulus around */
  PC=pool(3200,L.mcl.g,'microburst',[1,0],1);PC.begin();
  for(let i=0;i<560;i++){const a=rnd()*TW,r=Math.sqrt(rnd()),px=-1+Math.cos(a)*r*9.5,pz=Math.sin(a)*r*7.2,e=r;
    const top=1.72+1.3*(1-e*e)*(0.72+0.28*vn(px*0.35+3,pz*0.35+1))+0.22*vn(px*0.9,pz*0.9),rad=0.85+0.6*rnd();
    for(let y=1.56;y<top;y+=0.27)PC.add(px,y,pz,rad,0.2,rad*(0.85+0.3*rnd()),0.42+0.58*clamp((y-1.4)/1.7,0,1),rnd()*3);
    PC.add(px,Math.max(1.6,top),pz,rad*0.8,0.22,rad*0.8,1,0);}
  for(let i=0;i<40;i++){const a=rnd()*TW,r=rr(2.2,4.2),px=ux(MP.xc)+Math.cos(a)*r,pz=Math.sin(a)*r*0.8;PC.add(px,rr(1.18,1.32),pz,rr(0.35,0.6),0.09,rr(0.3,0.5),0.4,rnd()*3);}
  for(let i=0;i<16;i++){const px=rr(-XW+1,XW-1),pz=rnd()<0.5?rr(-ZW+1,-7.5):rr(7.5,ZW-1);for(let y=1.6;y<rr(1.9,2.3);y+=0.18)PC.add(px+rr(-0.2,0.2),y,pz,rr(0.4,0.65),0.16,rr(0.4,0.6),0.7,rnd()*3);}
  PC.end();
  /* rain shaft with the rain foot: lathes whose streaks bend outwards near the ground */
  {const cv=document.createElement('canvas');cv.width=128;cv.height=512;const x=cv.getContext('2d');
   for(let i=0;i<190;i++){const px=hsh(i,0.7)*128,a=0.25+0.5*hsh(i,1.9);x.strokeStyle=`rgba(255,255,255,${a})`;x.lineWidth=1+hsh(i,2.3)*1.5;x.beginPath();x.moveTo(px,0);x.lineTo(px-2,512);x.stroke();}
   /* the mask goes on its own canvas: destination-in with a small rectangle would clear the rest of the canvas */
   const mk=document.createElement('canvas');mk.width=128;mk.height=1;const mx=mk.getContext('2d');for(let i=0;i<128;i++){mx.fillStyle=`rgba(0,0,0,${0.4+0.6*(0.5+0.5*Math.sin(i/128*TW*3+1.3*Math.sin(i/128*TW*7)))})`;mx.fillRect(i,0,1,1);}
   x.globalCompositeOperation='destination-in';x.drawImage(mk,0,0,128,512);x.globalCompositeOperation='source-over';
   rTex=new THREE.CanvasTexture(cv);rTex.wrapS=rTex.wrapT=THREE.RepeatWrapping;rTex.repeat.set(9,3);
   for(const [rc,op] of [[0.6,0.75],[0.9,0.55],[1.2,0.4]]){const pts=[];for(let i=0;i<=44;i++){const h=1.42*Math.pow(i/44,1.6);pts.push(new THREE.Vector2(rc*(1+2.3*Math.exp(-h/0.085)),h));}
     const geo=new THREE.LatheGeometry(pts,40),P=geo.attributes.position,C=new Float32Array(P.count*4);
     for(let i=0;i<P.count;i++){const h=P.getY(i),r=Math.hypot(P.getX(i),P.getZ(i));C.set([1,1,1,(1-smooth(1.22,1.42,h))*(0.25+0.75*(1-smooth(0.2,1,(r/rc-1)/2.3)))],i*4);}
     geo.setAttribute('color',new THREE.BufferAttribute(C,4));
     const m=new THREE.Mesh(geo,mRain(rTex,'#8e99a6',op,0.6));
     m.position.set(ux(MP.xc),0,0);m.renderOrder=2;L.mcl.g.add(m);tag(m,'microburst',true);RL.push(m);}}
  /* ground with the airport */
  {const geo=new THREE.PlaneGeometry(2*XW,2*ZW,140,94).rotateX(-Math.PI/2),n=geo.attributes.position.count;GB=new Float32Array(n*3).fill(1);geo.setAttribute('color',new THREE.BufferAttribute(GB.slice(),3));
   G=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:paintGround(),vertexColors:true,clippingPlanes:DOMAIN}));L.mgr.g.add(G);tag(G,'windscherung');}
  sceneBase(L.mgr.g,'#3d3528');
  {const add=(geo,col,x,y,z)=>{const o=new THREE.Mesh(geo,mLam(col));o.position.set(x,y,z);L.mgr.g.add(o);tag(o,'windscherung');return o;};
   add(new THREE.BoxGeometry(ux(1000),0.016,ux(110)),'#c9ccd1',ux(4100),0.008,ux(-700));
   add(new THREE.BoxGeometry(ux(220),0.012,ux(140)),'#b5bac0',ux(4800),0.006,ux(-700));
   add(new THREE.CylinderGeometry(ux(9),ux(9),0.045,10),'#d9dcdf',ux(3350),0.0225,ux(-620));add(new THREE.CylinderGeometry(ux(16),ux(12),0.012,10),'#41505e',ux(3350),0.051,ux(-620));
   /* LLWAS anemometers around the runway and on the approach */
   for(const [x,z] of [[1300,-420],[1300,420],[2500,-520],[2500,520],[4100,-1050],[5700,-520],[5700,520],[6700,0]]){add(new THREE.CylinderGeometry(ux(4),ux(5),0.035,6),'#f1f3f5',ux(x),0.0175,ux(z));add(new THREE.BoxGeometry(ux(30),0.002,ux(3)),'#ff7043',ux(x),0.035,ux(z));}
   /* the ILS glide path, 3° to the aiming point */
   const gp=new THREE.Line(new THREE.BufferGeometry().setFromPoints([V3(ux(RWY.aim),0.002,0),V3(-XW,(RWY.aim+XW*1000*MK)*Math.tan(3*DEG)/1000,0)]),new THREE.LineDashedMaterial({color:'#ffffff',dashSize:0.3,gapSize:0.2,transparent:true,opacity:0.8,clippingPlanes:DOMAIN}));
   gp.computeLineDistances();L.mgr.g.add(gp);}
  /* aircraft and their trails, in display space */
  PL=COLS.map((c,k)=>{const P=mkPlane(c);[L.mfa,L.mfb,L.mfc][k].g.add(P.root);P.root.traverse(o=>{if(o.isMesh)tag(o,'windscherung');});return P;});
  TB=COLS.map((c,k)=>{const m=new THREE.Mesh(tubeGeo(),mLam(c));m.frustumCulled=false;const D=new THREE.Group();D.add(m);[L.mfa,L.mfb,L.mfc][k].g.add(D);m.userData.D=D;tag(m,'windscherung');return m;});
  /* wind arrows along the glide path */
  {const D=new THREE.Group();L.mwv.g.add(D);AR=D;const sG=new THREE.CylinderGeometry(0.035,0.035,1,8),hG=new THREE.ConeGeometry(0.1,0.24,10);
   AW=ARX.map(()=>{const g=new THREE.Group(),s=new THREE.Mesh(sG,mLam('#64b5f6')),h=new THREE.Mesh(hG,mLam('#64b5f6'));g.add(s,h);D.add(g);tag(s,'windscherung');tag(h,'windscherung');return {g,s,h};});}
  /* the outflow boundary on the ground */
  {const p=[];for(let i=0;i<=96;i++){const a=i/96*TW;p.push(V3(ux(MP.xc)+Math.cos(a)*4,0.004,Math.sin(a)*4));}
   const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(p),new THREE.LineDashedMaterial({color:'#ff9e40',dashSize:0.35,gapSize:0.25,clippingPlanes:DOMAIN}));l.computeLineDistances();L.mfl.g.add(l);}
  /* the air flow: down in the column, out along the ground, slightly up at the gust front */
  const Wp=[0,0,0],SF=26;
  const spawn=(p,init)=>{const r=MP.Rw*1.15*Math.sqrt(rnd()),a=rnd()*TW;p.mx=MP.xc+Math.cos(a)*r;p.mz=Math.sin(a)*r;p.mh=init?rr(30,1400):rr(1250,1420);p.l=init?rr(0,6):0;};
  psys('mfl',1100,L.mfl.g,(p,init)=>spawn(p,init),(p,dt)=>{p.l+=dt;mbW(p.mx,p.mz,p.mh,Wp);const r=Math.hypot(p.mx-MP.xc,p.mz);
    const up=r>1450&&p.mh<500?3.2*smooth(1450,2000,r)*(1-p.mh/500):0;
    p.mx+=Wp[0]*dt*SF;p.mz+=Wp[1]*dt*SF;p.mh=Math.max(14,p.mh+(Wp[2]+up)*dt*SF);
    if(r>2250||p.l>14)spawn(p,false);
    p.x=ux(p.mx);p.z=ux(p.mz);p.y=p.mh/1000;const k=0.32*SF;p.tx=ux(p.mx-Wp[0]*k);p.tz=ux(p.mz-Wp[1]*k);p.ty=(p.mh-(Wp[2]+up)*k)/1000;
    const hz=Math.hypot(Wp[0],Wp[1]),f=hz/(hz+Math.abs(Wp[2])+0.2);p.r=lerp(0.4,1,f);p.g=lerp(0.68,0.62,f);p.b=lerp(1,0.28,f);
    p.a=0.85*smooth(0,0.6,p.l)*(1-smooth(1850,2250,r));});
  MS=ftScale(-12.6,1.3);this.scaleObj=MS;
  /* labels */
  const lab=(k,t,l,top,pri,vf,p,col)=>{const o=addLabel(t,p||[0,0,0],l,top,pri,'',col);o.vf=vf;LBm[k]=o;return o;};
  lab('cb','Gewitterwolke (Cb)','mcl','microburst',1,null,[-9,1.35,-2]);
  lab('rain','Starkregen','mcl','microburst',1,null,[ux(MP.xc)-1.2,0.95,1.1]);
  lab('foot','Regenfuss','mcl','microburst',2,null,[ux(MP.xc)+2.6,0.05,2.4]);
  lab('col','Abwindsäule','mfl','microburst',1,null,[ux(MP.xc)+0.3,1.12,0.4]);
  lab('out','Ausfluss nach allen Seiten','mfl','microburst',1,null,[ux(MP.xc)-0.5,0.06,3.1]);
  lab('gust','Böenfront','mfl','microburst',2,null,[ux(MP.xc)+4*Math.cos(0.6),0.03,4*Math.sin(0.6)]);
  lab('hw','Zunehmender Gegenwind','mwv','windscherung',1,null,[ux(-1500),0.2,0]).an='b';
  lab('dd','Abwind','mwv','windscherung',1,null,[ux(MP.xc),0.29,0]);
  lab('tw','Rückenwind','mwv','windscherung',1,null,[ux(1500),0.13,0]);
  lab('rwy','Piste 09','mgr','windscherung',1,null,[ux(RWY.thr+600),0.01,ux(300)]);
  lab('ils','ILS-Gleitweg 3°','mgr','windscherung',2,null,[ux(-6800),(RWY.aim+6800)*Math.tan(3*DEG)/1000+0.04,0]);
  lab('llw','LLWAS-Windmesser','mgr','windscherung',2,null,[ux(4100),0.05,ux(-1050)]);
  lab('pA','Ohne Reaktion','mfa','windscherung',0.8,()=>S1.t>=S1.twB,null,COLS[0]).an='b';
  lab('pB','Durchstart bei Windscherwarnung','mfb','windscherung',0.8,null,null,COLS[1]);
  lab('pC','Früher Durchstart bei Vorwarnung','mfc','windscherung',0.8,()=>S1.t>=S1.twC,null,COLS[2]);
  lab('wB','WINDSHEAR WINDSHEAR WINDSHEAR','mfb','windscherung',0.5,()=>S1.t>=S1.twB&&S1.t<S1.twB+7,null,'#ff4040').an='l';
  lab('wC','GO AROUND, WINDSHEAR AHEAD','mfc','windscherung',0.5,()=>S1.t>=S1.twC&&S1.t<S1.twC+7,null,'#ff4040').an='l';
  S1.t=-1;exB=0;
 },
 frame(dt,now){
  if(!PA)return;
  for(const P of PL){const d=camera.position.distanceTo(Vq.set(P.root.position.x,P.root.position.y*EX,P.root.position.z)),e=clamp(0.5*d,PS0,18)/500;P.root.scale.set(e,e/EX,e);}
  if(EX!==exB){exB=EX;PA.forEach((P,k)=>{tubeSet(TB[k].geometry,P,EX,0.055);TB[k].userData.D.scale.y=1/EX;});AR.scale.y=1/EX;arrowsSet(EX);}
  if(anim&&rTex)rTex.offset.y-=dt*0.5;
  const f=this.flash;
  if(anim&&L.mcl.on){if(now>(this.nF||0)){f[0]=rr(-6,4);f[1]=rr(1.8,2.8);f[2]=rr(-4,3);this.fE=now+180;this.nF=now+1800+rnd()*3500;}
    const left=(this.fE||0)-now;f[3]=left>0&&(left>110||left<60)?0.8:0;}else f[3]=0;
 }};
/* labels of the aircraft: name, airspeed and height, or where A hit the ground */
const labsMb=t=>{const set=(o,s)=>{if(o.el.textContent!==s){o.el.textContent=s;o.w=0;}};
  for(let k=0;k<3;k++){const s=TMP[k],o=LBm['p'+'ABC'[k]],crash=s[7]>=2,ft=Math.round(s[1]/FTM/10)*10;
    o.p.set(ux(s[0]),s[1]/1000+(k===0?-0.03:0.075),0);
    let name;
    if(k===0)name=crash?tt(`A: Aufschlag ${fmt((RWY.thr-PA[0].xe)/1000,1)} km vor der Piste`,`A: impact ${fmt((RWY.thr-PA[0].xe)/1000,1)} km short of the runway`):tt('A: ohne Reaktion','A: no reaction');
    else if(k===1)name=t<S1.twC?tt('Anflug','Approach'):t<S1.twB?tt('A und B: weiter im Anflug','A and B: continuing the approach'):t<S1.twB+3?tt('B: Windscherwarnung','B: windshear warning'):tt('B: Durchstart','B: escape');
    else name=tt('C: Vorwarnung, Durchstart','C: predictive warning, go-around');
    set(o,crash?name:`${name} · ${Math.round(s[2])} kt · ${nf(ft)} ft`);}
  LBm.wB.p.set(ux(TMP[1][0])+0.7,TMP[1][1]/1000,0);LBm.wC.p.set(ux(TMP[2][0])+0.7,TMP[2][1]/1000,0);};
MBS.dbg={mbFly,mbW,S1,MP,RWY,smp,PAref:()=>PA};
regScene(MBS);
}
