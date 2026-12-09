/* ================= PRINCIPLES OF FLIGHT: flight mode, forces and angles in 3D, airflow, profile section, charts ================= */
let mode='sys',pofSave=null;
const pofG=new T.Group();pofG.name='pof';pofG.visible=false;scene.add(pofG);
const Y1=V(0,1,0);
const ovM=(c,op=1)=>new T.MeshBasicMaterial({color:new T.Color(c),depthTest:false,depthWrite:false,transparent:true,opacity:op,toneMapped:false,fog:false});
const OUTM=ovM('#0b0f14',0.82),cylG=new T.CylinderGeometry(1,1,1,12),coneG=new T.ConeGeometry(1,1,18);
// arrow drawn on top of the aircraft with a dark outline so it reads against sky, clouds and white paint
function mkArrow(c){const g=new T.Group(),m=ovM(c),p=[new T.Mesh(cylG,OUTM),new T.Mesh(coneG,OUTM),new T.Mesh(cylG,m),new T.Mesh(coneG,m)];
 p.forEach((me,i)=>{me.renderOrder=i<2?30:31;me.frustumCulled=false;g.add(me);});g.userData.p=p;g.visible=false;pofG.add(g);return g;}
function setArrow(a,from,dir,len,r=0.14){const [so,ho,s,h]=a.userData.p;if(!(len>0.06)){a.visible=false;return;}a.visible=true;const hl=Math.min(len*0.42,r*7.5),sl=len-hl;
 a.position.copy(from);a.quaternion.setFromUnitVectors(Y1,dir.clone().normalize());
 s.scale.set(r,sl,r);s.position.y=sl/2;so.scale.set(r+0.07,sl+0.04,r+0.07);so.position.y=sl/2;
 h.scale.set(r*2.7,hl,r*2.7);h.position.y=sl+hl/2;ho.scale.set(r*2.7+0.12,hl+0.2,r*2.7+0.12);ho.position.y=sl+hl/2-0.02;}
// thick straight or dashed line and arcs as geometry (WebGL lines are one pixel wide)
function lineGeo(a,b,r,dash){const gs=[],d=b.clone().sub(a),L=d.length();if(L<1e-4)return new T.BufferGeometry();
 const seg=(s0,s1)=>{const g=new T.CylinderGeometry(r,r,s1-s0,6,1,true);g.translate(0,(s0+s1)/2,0);g.deleteAttribute('uv');gs.push(g);};
 if(dash){for(let s=0;s<L;s+=dash*1.8)seg(s,Math.min(L,s+dash));}else seg(0,L);
 const m=mergeG(gs);m.applyQuaternion(new T.Quaternion().setFromUnitVectors(Y1,d.normalize()));m.translate(a.x,a.y,a.z);return m;}
function arcGeo(c,R,a0,a1,r){if(Math.abs(a1-a0)<0.002)return new T.BufferGeometry();const n=Math.max(4,Math.ceil(Math.abs(a1-a0)/0.02)),pts=[];
 for(let i=0;i<=n;i++){const a=lerp(a0,a1,i/n);pts.push(V(c.x+R*Math.cos(a),c.y+R*Math.sin(a),c.z));}return new T.TubeGeometry(new T.CatmullRomCurve3(pts),n,r,6,false);}
function ovLine(c,op){const m=new T.Mesh(new T.BufferGeometry(),ovM(c,op));m.renderOrder=29;m.frustumCulled=false;pofG.add(m);return m;}
const setGeo=(m,g)=>{m.geometry.dispose();m.geometry=g;};
const FC={L:'#40c057',W:'#ff6b35',T:'#4dabf7',D:'#fab005',Lt:'#f06595',a:'#ffd43b',th:'#ff8cc6',g:'#74c0fc',wind:'#e7f5ff'};
const AR={L:mkArrow(FC.L),W:mkArrow(FC.W),T:mkArrow(FC.T),D:mkArrow(FC.D),Lt:mkArrow(FC.Lt),Lv:mkArrow('#b2f2bb'),Lh:mkArrow('#b2f2bb'),w0:mkArrow(FC.wind),w1:mkArrow(FC.wind),w2:mkArrow(FC.wind),
 xR:mkArrow('#ff8787'),xP:mkArrow('#69db7c'),xY:mkArrow('#74c0fc')};
const OV={hor:ovLine('#ffffff',0.75),body:ovLine('#f1f3f5',0.95),path:ovLine(FC.g,0.95),arcA:ovLine(FC.a,1),arcT:ovLine(FC.th,1),arcG:ovLine(FC.g,1),mac:ovLine('#ffffff',0.95)};
function markTex(k){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),R=54;g.translate(64,64);g.fillStyle='#0b0f14';g.beginPath();g.arc(0,0,R+7,0,TAU);g.fill();
 if(k==='cg'){g.fillStyle='#ffffff';g.beginPath();g.arc(0,0,R,0,TAU);g.fill();g.fillStyle='#111518';for(const a of [0,Math.PI]){g.beginPath();g.moveTo(0,0);g.arc(0,0,R,a,a+Math.PI/2);g.closePath();g.fill();}}
 else{g.fillStyle=k==='cp'?'#e8443a':k==='np'?'#1c7ed6':'#0ca678';g.beginPath();g.arc(0,0,R,0,TAU);g.fill();g.fillStyle='#ffffff';g.font='700 44px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(k.toUpperCase(),0,3);}
 const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t;}
const MK={};for(const k of ['cg','cp','ac','np']){const s=new T.Sprite(new T.SpriteMaterial({map:markTex(k),depthTest:false,depthWrite:false,transparent:true,toneMapped:false,fog:false,sizeAttenuation:false}));s.scale.setScalar(0.034);s.renderOrder=33;s.visible=false;pofG.add(s);MK[k]=s;}

/* labels of the overlay, in the same layer as the part labels */
const PL={};
function plab(k,c){const d=document.createElement('div');d.className='lb';d.style.setProperty('--c',c);d.style.display='none';labEl.appendChild(d);PL[k]={d,p:V(0,0,0),on:false,t:''};}
function setLab(k,txt,p){const l=PL[k];l.on=true;l.p.copy(p);if(l.t!==txt){l.t=txt;l.d.innerHTML=txt;l.w=txt.replace(/<[^>]+>/g,'').length*6.7+17;}}
// overlay labels (flight and ground): near the right edge a label flips to the left of its point; overlapping labels are pushed
// apart downwards, by at most three label heights so that none drifts far from its point
const LBH=23;
const labIt=(d,w,ax,ay,lw)=>{const fl=ax+9+lw>w-6;return{d,x:fl?ax-9-lw:ax+9,y:ay-11,y0:ay-11,w:lw,fl};};
function placeLabs(vis){vis.sort((a,b)=>a.y-b.y);
 for(let i=1;i<vis.length;i++){const a=vis[i];for(let n=0,mv=true;mv&&n<6;n++){mv=false;for(let j=0;j<i;j++){const b=vis[j];
  if(a.x<b.x+b.w+4&&b.x<a.x+a.w+4&&a.y<b.y+LBH&&a.y>b.y-LBH&&b.y+LBH-a.y0<=LBH*3){a.y=b.y+LBH;mv=true;}}}}
 for(const v of vis){const d=v.d;if(d.style.display==='none')d.style.display='';if(d._fl!==v.fl){d._fl=v.fl;d.classList.toggle('fl',v.fl);}
  d.style.transform=`translate(${v.x.toFixed(1)}px,${v.y.toFixed(1)}px)`;}}
function updPofLabels(){const w=stage.clientWidth,h=stage.clientHeight,vis=[];
 for(const k in PL){const l=PL[k],d=l.d;if(!l.on||mode!=='pof'){if(d.style.display!=='none')d.style.display='none';continue;}
  pv.copy(l.p).project(camera);if(pv.z>1||Math.abs(pv.x)>1.05||Math.abs(pv.y)>1.05){if(d.style.display!=='none')d.style.display='none';continue;}
  vis.push(labIt(d,w,(pv.x+1)/2*w,(1-pv.y)/2*h,l.w||60));}
 placeLabs(vis);}

/* airflow around the wing section 8.5 m outboard on the left wing: Joukowski profile whose camber matches the zero-lift angle of the
   flap setting, circulation from the Kutta condition. Particles live in that section plane (ROOT-local) and are drawn as short streaks. */
const JK={eps:0.085,b:1,R:1,mx:0,my:0,U:1,G:0,al:0,be:0};
function jkSet(c,alpha,o){const be=Math.max(0.005,-a0Of(c)*D2R),dl=(1+JK.eps)*Math.tan(be);JK.be=be;JK.mx=-JK.eps*JK.b;JK.my=dl*JK.b;JK.R=JK.b*Math.hypot(1+JK.eps,dl);JK.al=alpha*D2R;
 let k=1;if(o&&o.stall)k=0.55;JK.G=4*Math.PI*JK.U*JK.R*Math.sin(JK.al+be)*k;}
// velocity (u,v) at physical point (x,y) of the Joukowski plane, flow from -x to +x; null inside the profile
function jkVel(x,y){const b=JK.b,zr=x*x-y*y-4*b*b,zi=2*x*y,m=Math.hypot(zr,zi),sr=Math.sqrt((m+zr)/2),si=Math.sign(zi||1)*Math.sqrt(Math.max(0,(m-zr)/2));
 let qr=(x+sr)/2,qi=(y+si)/2;if(qr*qr+qi*qi<b*b){qr=(x-sr)/2;qi=(y-si)/2;}
 const dr=qr-JK.mx,di=qi-JK.my,d2=dr*dr+di*di;if(d2<JK.R*JK.R*1.0004)return null;
 const ca=Math.cos(JK.al),sa=Math.sin(JK.al),R2=JK.R*JK.R,ir=(dr*dr-di*di)/(d2*d2),ii=-2*dr*di/(d2*d2);// 1/(ζ-μ)²
 let wr=JK.U*(ca-R2*(ca*ir-sa*ii)),wi=JK.U*(-sa-R2*(ca*ii+sa*ir));                                  // U(e^{-iα} − R² e^{iα}/(ζ−μ)²)
 const g=JK.G/(2*Math.PI);wr+=g*di/d2;wi+=g*dr/d2;                                                     // + iΓ/(2π(ζ−μ))
 const q2=qr*qr+qi*qi,jr=1-b*b*(qr*qr-qi*qi)/(q2*q2),ji=2*b*b*qr*qi/(q2*q2),j2=jr*jr+ji*ji;            // dz/dζ = 1 − b²/ζ²
 if(j2<1e-6)return[JK.U,0];const ur=(wr*jr+wi*ji)/j2,ui=(wi*jr-wr*ji)/j2;let u=ur,v=-ui;const s=Math.hypot(u,v);if(s>2.6*JK.U){u*=2.6*JK.U/s;v*=2.6*JK.U/s;}return[u,v];}
const jkPt=t=>{const zr=JK.mx+JK.R*Math.cos(t),zi=JK.my+JK.R*Math.sin(t),q=zr*zr+zi*zi;return[zr+JK.b*JK.b*zr/q,zi-JK.b*JK.b*zi/q];};
const FS=8.5,NPF=300,fpx=new Float32Array(NPF),fpy=new Float32Array(NPF),fbuf=new Float32Array(NPF*6);
let fSec=null;
const flowGeo=new T.BufferGeometry();flowGeo.setAttribute('position',new T.BufferAttribute(fbuf,3));
const flow=new T.LineSegments(flowGeo,new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:0.85,fog:false,toneMapped:false}));flow.frustumCulled=false;flow.visible=false;flow.renderOrder=5;
function flowInit(){const q=W[-1].pl(FS);fSec={c:q.c,xm:OX-(q.xle+q.c/2),ym:WY0+FS*WDH,z:-FS,k:q.c/4.2};ROOT.add(flow);for(let i=0;i<NPF;i++)fSpawn(i,true);}
function fSpawn(i,first){fpx[i]=first?-9+rnd()*20:-9.5-rnd()*1.5;fpy[i]=(rnd()-0.5)*7;}
function flowStep(dt,o){const S=fSec,sp=18/S.k;let n=0;const stall=o&&o.stall;
 for(let i=0;i<NPF;i++){let x=fpx[i],y=fpy[i],v=null;for(let k=0;k<3;k++){v=jkVel(x,y);if(!v)break;
   if(stall&&x>-0.3&&y>-0.1&&y<1.6){v[0]*=0.35;v[1]+=(rnd()-0.5)*3;}x+=v[0]*sp*dt/3;y+=v[1]*sp*dt/3;}
  if(!v||x>11||Math.abs(y)>4.2){fSpawn(i,false);x=fpx[i];y=fpy[i];v=[1,0];}fpx[i]=x;fpy[i]=y;
  const L=0.22,sx=v[0]*L,sy=v[1]*L,k=n*6;
  fbuf[k]=S.xm-x*S.k;fbuf[k+1]=S.ym+y*S.k;fbuf[k+2]=S.z;fbuf[k+3]=S.xm-(x-sx)*S.k;fbuf[k+4]=S.ym+(y-sy)*S.k;fbuf[k+5]=S.z;n++;}
 flowGeo.attributes.position.needsUpdate=true;}

/* ---------------- flight state on screen ---------------- */
const pa={th:0,ph:0,g:0,init:false};
const curL=()=>LES[pf.les];
function pofFrame(dt,time){const o=pf.o;if(!o||!o.at)return;const Ls=curL();
 const k=reduce?1:Math.min(1,dt*3.2);pa.th+=(o.th-pa.th)*(pa.init?k:1);pa.ph+=(pf.bank-pa.ph)*(pa.init?k:1);pa.g+=(o.gam-pa.g)*(pa.init?k:1);pa.init=true;
 let jt=0,jp=0;if((o.buffet||o.stall)&&!reduce){jt=(Math.sin(time*37)+Math.sin(time*23))*0.12;jp=Math.sin(time*29)*0.25;}
 const th=(pa.th+jt)*D2R,ph=(pa.ph+jp)*D2R,ga=pa.g*D2R;
 ROOT.rotation.set(ph,0,th,'ZYX');const cg=P(o.Xcg,3.2,0);ROOT.position.set(0,0,0);ROOT.updateMatrix();const q=cg.clone().applyMatrix4(ROOT.matrix);ROOT.position.set(-q.x,-q.y,-q.z);ROOT.updateMatrixWorld(true);
 st.gear=pf.gear?1:0;st.flap=pf.flap;st.doors=0;
 if(Ls.axes){st.ail=pf.ail/100;st.ele=pf.ele/100;st.rud=pf.rud/100;st.spd=pf.spd/100;}else{st.ail=0;st.rud=0;st.spd=0;st.ele=(pf.trim&&o.dM>0)?Math.min(0.6,o.dM*7):0;}
 // clouds drift past (scaled speed), turning rotates the scenery
 const vx=0.16*o.V*Math.cos(ga);for(const s of clouds){s.position.x-=vx*dt;if(s.position.x<-720)s.position.x+=1440;}
 G_cloud.rotation.y+=(o.rate||0)*D2R*dt;
 // overlays
 for(const k in PL)PL[k].on=false;
 const sh=pf.show,vh=V(Math.cos(ga),Math.sin(ga),0),bx_=V(Math.cos(th),Math.sin(th),0),up=V(-Math.sin(th)*Math.cos(ph),Math.cos(th)*Math.cos(ph),Math.sin(ph));
 const ld=up.clone().sub(vh.clone().multiplyScalar(up.dot(vh))).normalize(),C0=V(0,0,0),SC=11,EX=5;
 const yM=3.0,cgW=wpt(o.Xcg,yM,0),cpW=wpt(o.Xcp,yM,0);
 const ar=Ls.ar||[],ang=Ls.ang||[],has=k=>ar.includes(k),hasA=k=>ang.includes(k),showF=!!sh.F&&ar.length>0,showA=!!sh.A&&ang.length>0,showP=!!sh.P&&(Ls.mk||[]).length>0;
 for(const k in AR)if(k[0]!=='x')AR[k].visible=false;
 if(showF){const Wn=o.Wt;
  if(has('W')){setArrow(AR.W,cgW,V(0,-1,0),SC);setLab('W','W '+fmt(Wn/1000,0)+' kN',cgW.clone().add(V(0,-SC-0.6,0)));}
  if(has('L')){setArrow(AR.L,cpW,ld,SC*o.L/Wn);setLab('L','L '+fmt(o.L/1000,0)+' kN',cpW.clone().addScaledVector(ld,SC*o.L/Wn+0.6));}
  if(has('T')){const Tn=Math.max(0,o.T),te=wpt(13.2,YE,-ZE);setArrow(AR.T,te,bx_,SC*EX*Tn/Wn,0.11);setLab('T',(o.T<0?'T Leerlauf':'T '+fmt(Tn/1000,0)+' kN'),te.clone().addScaledVector(bx_,SC*EX*Tn/Wn+0.8));}
  if(has('D')){setArrow(AR.D,cgW,vh.clone().negate(),SC*EX*o.D/Wn,0.11);setLab('D','D '+fmt(o.D/1000,0)+' kN',cgW.clone().addScaledVector(vh,-SC*EX*o.D/Wn-1.2).add(V(0,-0.8,0)));}
  if(has('Lt')){const tp=wpt(XHT,HY0+0.6,0),tl=SC*EX*Math.abs(o.Lt)/Wn;setArrow(AR.Lt,tp,o.Lt<0?ld.clone().negate():ld,tl,0.11);setLab('Lt','L<sub>H</sub> '+fmt(o.Lt/1000,0)+' kN',tp.clone().addScaledVector(o.Lt<0?ld.clone().negate():ld,tl+0.8));}
  if(has('Lc')&&pf.bank>1){const lv=SC*o.L/Wn;setArrow(AR.Lv,cpW,V(0,1,0),lv*Math.cos(ph),0.08);setArrow(AR.Lh,cpW,V(0,0,Math.sign(ph)||1),lv*Math.abs(Math.sin(ph)),0.08);
   setLab('Lv','L · cos φ',cpW.clone().add(V(0,lv*Math.cos(ph)+0.5,0)));setLab('Lh','L · sin φ (Zentripetalkraft)',cpW.clone().add(V(0,0,lv*Math.sin(ph)+0.5)));}
  {const xs=['T','D','Lt'].filter(has).map(k=>k==='Lt'?'L<sub>H</sub>':k);if(PL.ex&&xs.length)setLab('ex',(xs.length>1?xs.slice(0,-1).join(', ')+' und '+xs[xs.length-1]:xs[0])+' fünffach vergrössert',cgW.clone().add(V(0,-SC-2.2,0)));}}
 // reference lines and angles in the vertical plane through the CG
 OV.hor.visible=showA&&(hasA('th')||hasA('g'));OV.body.visible=showA&&(hasA('a')||hasA('th'));OV.path.visible=showA&&(hasA('a')||hasA('g'));
 OV.arcA.visible=showA&&hasA('a');OV.arcT.visible=showA&&hasA('th');OV.arcG.visible=showA&&hasA('g');
 if(showA){const key=[th,ga].map(v=>v.toFixed(4)).join();if(OV.hor.userData.k!==key){OV.hor.userData.k=key;
   setGeo(OV.hor,lineGeo(V(-30,0,0),V(34,0,0),0.045,0.9));setGeo(OV.body,lineGeo(bx_.clone().multiplyScalar(-26),bx_.clone().multiplyScalar(31),0.06));
   setGeo(OV.path,lineGeo(vh.clone().multiplyScalar(-30),vh.clone().multiplyScalar(33),0.06,1.4));
   setGeo(OV.arcA,arcGeo(C0,22,ga,th,0.09));setGeo(OV.arcT,arcGeo(C0,25.5,0,th,0.09));setGeo(OV.arcG,arcGeo(C0,29,0,ga,0.09));}
  const am=(r,a0,a1)=>V(r*Math.cos((a0+a1)/2),r*Math.sin((a0+a1)/2),0);
  if(hasA('a'))setLab('a','α '+fmt(o.a)+'°',am(22,ga,th).add(V(0.6,0.5,0)));if(hasA('th'))setLab('th','θ '+fmt(pa.th)+'°',am(25.5,0,th).add(V(0.6,0.5,0)));if(hasA('g'))setLab('g','γ '+fmt(pa.g)+'°',am(29,0,ga).add(V(0.6,-0.9,0)));
  if(OV.hor.visible)setLab('hz','Horizont',V(-28,0.5,0));if(OV.body.visible)setLab('ax','Längsachse',bx_.clone().multiplyScalar(-24).add(V(0,0.6,0)));if(OV.path.visible)setLab('fp','Flugbahn',vh.clone().multiplyScalar(-28).add(V(0,-1.0,0)));
  if(hasA('a')){for(let i=0;i<3;i++){const a=AR['w'+i],nrm=V(-Math.sin(ga),Math.cos(ga),0),b=vh.clone().multiplyScalar(38).addScaledVector(nrm,(i-1)*3.2);setArrow(a,b,vh.clone().negate(),5,0.1);}
  setLab('wind','Anströmung',vh.clone().multiplyScalar(38.5).add(V(0,4.4,0)));}}
 // MAC with CG, CP, AC, NP
 OV.mac.visible=showP;for(const k in MK)MK[k].visible=false;
 if(showP){const a=wpt(XLEMAC,yM,0),b=wpt(XLEMAC+AC_.MAC,yM,0);setGeo(OV.mac,lineGeo(a,b,0.07));
  const pts={cg:[o.Xcg,'CG '+fmt(pf.cg)+' %'],cp:[o.Xcp,'CP '+fmt(o.xcp*100,0)+' %'],ac:[XLEMAC+o.xac*AC_.MAC,'AC '+fmt(o.xac*100,0)+' %'],np:[XLEMAC+XNP*AC_.MAC,'NP '+fmt(XNP*100,0)+' %']};
  let n=0;for(const k of Ls.mk){if(!pts[k])continue;const p=wpt(pts[k][0],yM,0);MK[k].position.copy(p);MK[k].visible=true;setLab('m_'+k,pts[k][1],p.clone().add(V(0,-1.1-1.1*(n++%2),0)));}
  setLab('mac','MAC',a.clone().lerp(b,0.5).add(V(0,0.9,0)));}
 // control axes for the lesson on the three axes
 for(const k of ['xR','xP','xY'])AR[k].visible=false;
 if(Ls.axes){const c=wpt(o.Xcg,3.2,0),ex=V(1,0,0).applyQuaternion(ROOT.quaternion),ey=V(0,1,0).applyQuaternion(ROOT.quaternion),ez=V(0,0,1).applyQuaternion(ROOT.quaternion);
  setArrow(AR.xR,c.clone().addScaledVector(ex,-26),ex,52,0.07);setArrow(AR.xP,c.clone().addScaledVector(ez,-22),ez,44,0.07);setArrow(AR.xY,c.clone().addScaledVector(ey,-9),ey,18,0.07);
  setLab('xR','Längsachse: Rollen',c.clone().addScaledVector(ex,27));setLab('xP','Querachse: Nicken',c.clone().addScaledVector(ez,23));setLab('xY','Hochachse: Gieren',c.clone().addScaledVector(ey,9.6));}
 // airflow
 flow.visible=!!sh.S;if(flow.visible)flowStep(Math.min(dt,0.05),o);
}

/* ---------------- HUD ---------------- */
const HUDK={
 m:['M',o=>fmt(o.M,2)],ias:['IAS',o=>Math.round(o.cas/AC_.KT)+' kt'],tas:['TAS',o=>Math.round(o.tas/AC_.KT)+' kt'],th:['θ',o=>fmt(o.th)+'°'],
 cl:['C<sub>L</sub>',o=>fmt(o.CL,2)],ld:['L/D',o=>fmt(o.LD)],acr:['α krit.',o=>fmt(o.acr)+'°'],vs:['V<sub>S</sub>',o=>Math.round(o.vs)+' kt'],
 roc:['Steigrate',o=>{const v=o.tas*Math.sin(o.gam*D2R)*196.85;return(Math.abs(v)<50?'0':fmt(Math.round(v/10)*10,0))+' ft/min';}],
 n:['n',o=>fmt(o.nz,2)],r:['Radius',o=>isFinite(o.r)?fmt(o.r/1000,2)+' km':'–'],w:['Drehrate',o=>fmt(o.rate)+' °/s'],
 sm:['Stabilitätsmass',o=>fmt(o.sm,0)+' % MAC'],mc:['M<sub>crit</sub>',o=>fmt(o.mc,3)],sos:['Schallgeschw.',o=>Math.round(o.at.a/AC_.KT)+' kt']};
// warnings appear when they happen; notes that belong to one topic only in that lesson
function hudWarn(o,L){const w=[],hs=o.M>=0.74,x=L.w||[];
 if(o.stall)w.push(['bad',hs?'Strömungsabriss durch Stoss: Last verringern':'Strömungsabriss (Stall): Anstellwinkel verringern']);
 else if(o.buffet)w.push(['bad',hs?'Hochgeschwindigkeits-Buffet':'Buffet: kurz vor dem Stall']);
 else if(o.warn)w.push(['warn',hs?'Nahe an der Buffet-Grenze':'Stick Shaker: nahe am kritischen Anstellwinkel']);
 if(o.M>0.82)w.push(['bad','Über M<sub>MO</sub> 0,82']);
 if(x.includes('tuck')){if(o.tuck<-0.2)w.push(['bad','Mach Tuck: die Nase senkt sich']);else if(pf.trim&&o.dM>0.005)w.push(['ok','Mach-Trimmung gleicht aus (Höhenruder hoch)']);}
 if(x.includes('idle')&&o.T<0&&!o.stall)w.push(['warn','Leerlauf reicht nicht: Luftbremse nötig']);
 if(x.includes('sm')&&o.sm<0)w.push(['bad','Schwerpunkt hinter dem Neutralpunkt: instabil']);
 return w;}
function hudHtml(o){const L=curL(),ks=(L.hud||[]).filter(k=>HUDK[k]),w=hudWarn(o,L);if(!ks.length&&!w.length)return '';
 return(ks.length?'<div class="hg">'+ks.map(k=>`<span>${HUDK[k][0]}</span><b>${HUDK[k][1](o)}</b>`).join('')+'</div>':'')+w.map(x=>`<p class="hw ${x[0]}">${x[1]}</p>`).join('');}

/* ---------------- profile section (SVG) ---------------- */
const SVGNS='http://www.w3.org/2000/svg';
function drawFoil(o){const svg=$('#foilSvg');if(!svg||!svg.setAttribute)return;const Wd=340,Hd=176,cx=188,cy=92,ch=176,b=ch/4.2;
 jkSet(pf.flap,o.a,o);const fo=curL().fo||[];const al=-o.a*D2R,ca=Math.cos(al),sa=Math.sin(al);
 const tr=(x,y)=>[cx+(x*ca-y*sa)*b,cy-(x*sa+y*ca)*b];const P2=a=>a.map(v=>v.toFixed(1)).join(',');
 let h='<defs>'+[['mS','--suc'],['mP','--prs'],['mL','--lift'],['mD','--drag'],['mF','--fl']].map(m=>`<marker id="${m[0]}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 1L9 5L0 9z" fill="var(${m[1]})"/></marker>`).join('')+'</defs>';
 // streamlines: integrate from upstream (in the profile frame the free stream comes at angle α from the left)
 const lines=[];for(let k=-4;k<=4;k++){let x=-4.2,y=k*0.55-Math.tan(JK.al)*4.2,pts=[tr(x,y)];for(let s=0;s<170;s++){const v=jkVel(x,y);if(!v)break;const m=Math.hypot(v[0],v[1])||1;x+=v[0]/m*0.06;y+=v[1]/m*0.06;
   if(o.stall&&x>0.2&&y>0&&y<1.4)y+=Math.sin(s*1.3+k)*0.05;if(s%2)pts.push(tr(x,y));if(x>4.4)break;}lines.push(pts);}
 h+=lines.map(p=>`<polyline points="${p.map(P2).join(' ')}" fill="none" stroke="var(--fl)" stroke-width="1.2" opacity=".75"/>`).join('');
 // profile outline and pressure arrows (Cp from the surface velocity, Prandtl-Glauert for Mach)
 const N=90,outl=[];for(let i=0;i<=N;i++)outl.push(tr(...jkPt(i/N*TAU)));
 h+=`<polygon points="${outl.map(P2).join(' ')}" fill="var(--foil)" stroke="var(--ink)" stroke-width="1.2"/>`;
 const pg=1/Math.sqrt(1-Math.min(o.M,0.85)**2),xs=o.xs;let arr='';
 for(let i=1;i<N;i+=3){const t=i/N*TAU,p=jkPt(t),q=jkPt(t+0.01),tx=q[0]-p[0],ty=q[1]-p[1],tl=Math.hypot(tx,ty)||1;let nx=ty/tl,ny=-tx/tl;
  const u=(p[0]+2*JK.b)/(4*JK.b),upper=Math.sin(t)>0;if(u<0.02||u>0.97)continue;
  const v=jkVel(p[0]+nx*0.05,p[1]+ny*0.05);if(!v)continue;let cp=(1-(v[0]*v[0]+v[1]*v[1])/(JK.U*JK.U))*pg;
  if(upper&&xs>0){if(u<xs)cp=Math.min(cp,-0.9*pg);else cp=cp*0.35;}if(o.stall&&upper&&u>0.25)cp=Math.max(cp,-0.35);
  const L=clamp(Math.abs(cp)*14,0,34),ps=cp<0;const a=tr(p[0],p[1]),e=tr(p[0]+nx*L/b,p[1]+ny*L/b);
  arr+=ps?`<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${e[0].toFixed(1)}" y2="${e[1].toFixed(1)}" stroke="var(--suc)" stroke-width="1.6" marker-end="url(#mS)"/>`
   :`<line x1="${e[0].toFixed(1)}" y1="${e[1].toFixed(1)}" x2="${a[0].toFixed(1)}" y2="${a[1].toFixed(1)}" stroke="var(--prs)" stroke-width="1.6" marker-end="url(#mP)"/>`;}
 if(fo.includes('p'))h+=arr;
 // shock wave and supersonic region on the upper surface
 const cX=u=>-2*JK.b+4*JK.b*u;
 if(xs>0){const top=u=>{let best=null;for(let i=0;i<=N/2;i++){const p=jkPt(i/N*TAU);if(best===null||Math.abs((p[0]+2*JK.b)/(4*JK.b)-u)<Math.abs((best[0]+2*JK.b)/(4*JK.b)-u))best=p;}return best;};
  const s=top(xs),a=tr(s[0],s[1]),e=tr(s[0]+0.02,s[1]+1.2);h+=`<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${e[0].toFixed(1)}" y2="${e[1].toFixed(1)}" stroke="var(--ink)" stroke-width="3"/>`;
  const l0=top(0.12),pl=[tr(l0[0],l0[1]+0.08),tr((l0[0]+s[0])/2,Math.max(l0[1],s[1])+0.95),tr(s[0],s[1]+1.15),tr(s[0],s[1]+0.05)];h+=`<polygon points="${pl.map(P2).join(' ')}" fill="var(--suc)" opacity=".16"/>`;
  h+=`<text x="${(e[0]+4).toFixed(1)}" y="${(e[1]+4).toFixed(1)}" class="ft">Stoss</text><text x="${((pl[1][0])-8).toFixed(1)}" y="${(pl[1][1]-4).toFixed(1)}" class="ft" text-anchor="middle">M &gt; 1</text>`;}
 // chord, CP and AC on the chord, lift and drag at the CP
 const le=tr(cX(0),0),te=tr(cX(1),0);h+=`<line x1="${le[0].toFixed(1)}" y1="${le[1].toFixed(1)}" x2="${te[0].toFixed(1)}" y2="${te[1].toFixed(1)}" stroke="var(--ink)" stroke-width="1" stroke-dasharray="4 3" opacity=".7"/>`;
 const ext=tr(cX(0)-1.45,0);h+=`<line x1="${le[0].toFixed(1)}" y1="${le[1].toFixed(1)}" x2="${ext[0].toFixed(1)}" y2="${ext[1].toFixed(1)}" stroke="var(--acol)" stroke-width="1.4"/><line x1="${le[0].toFixed(1)}" y1="${le[1].toFixed(1)}" x2="${(le[0]-1.45*b).toFixed(1)}" y2="${le[1].toFixed(1)}" stroke="var(--acol)" stroke-width="1.4"/>`;
 const ra=1.3*b,a2=Math.PI+al;h+=`<path d="M${(le[0]-ra).toFixed(1)} ${le[1].toFixed(1)} A${ra.toFixed(1)} ${ra.toFixed(1)} 0 0 ${o.a>=0?1:0} ${(le[0]+ra*Math.cos(a2)).toFixed(1)} ${(le[1]-ra*Math.sin(a2)).toFixed(1)}" fill="none" stroke="var(--acol)" stroke-width="2"/>`;
 h+=`<text x="${(le[0]-ra-5).toFixed(1)}" y="${(le[1]+4).toFixed(1)}" class="ft" text-anchor="end">α ${fmt(o.a)}°</text>`;
 const xcp=clamp(o.xcp,0,1.15),cpP=tr(cX(xcp),0),acP=tr(cX(o.xac),0),Ll=clamp(o.CL,0,2.8)*24+8,Dl=clamp(o.CD*120,3,40);
 if(fo.includes('ld')){h+=`<line x1="${cpP[0].toFixed(1)}" y1="${cpP[1].toFixed(1)}" x2="${cpP[0].toFixed(1)}" y2="${(cpP[1]-Ll).toFixed(1)}" stroke="var(--lift)" stroke-width="3" marker-end="url(#mL)"/>`;
  h+=`<line x1="${cpP[0].toFixed(1)}" y1="${cpP[1].toFixed(1)}" x2="${(cpP[0]+Dl).toFixed(1)}" y2="${cpP[1].toFixed(1)}" stroke="var(--drag)" stroke-width="3" marker-end="url(#mD)"/>`;
  h+=`<text x="${(cpP[0]+6).toFixed(1)}" y="${(cpP[1]-Ll+10).toFixed(1)}" class="ft">L</text><text x="${(cpP[0]+Dl+3).toFixed(1)}" y="${(cpP[1]+12).toFixed(1)}" class="ft">D</text>`;}
 if(fo.includes('cp'))h+=`<circle cx="${cpP[0].toFixed(1)}" cy="${cpP[1].toFixed(1)}" r="5" fill="#e8443a" stroke="var(--panel)" stroke-width="2"/><text x="${(cpP[0]).toFixed(1)}" y="${(cpP[1]+24).toFixed(1)}" class="ft" text-anchor="middle">CP ${fmt(o.xcp*100,0)} %${o.xcp>1.15?' (hinter der Hinterkante)':''}</text>`;
 if(fo.includes('ac'))h+=`<rect x="${(acP[0]-4).toFixed(1)}" y="${(acP[1]-4).toFixed(1)}" width="8" height="8" transform="rotate(45 ${acP[0].toFixed(1)} ${acP[1].toFixed(1)})" fill="#0ca678" stroke="var(--panel)" stroke-width="1.5"/><text x="${(acP[0]).toFixed(1)}" y="${(acP[1]+38).toFixed(1)}" class="ft" text-anchor="middle">AC ${fmt(o.xac*100,0)} %</text>`;
 for(const y of [cy-46,cy+44])h+=`<line x1="6" y1="${y}" x2="34" y2="${y}" stroke="var(--fl)" stroke-width="2" marker-end="url(#mF)"/>`;
 h+=`<text x="6" y="${cy+62}" class="ft">Anströmung</text>`;
 if(o.stall)h+=`<text x="${Wd-8}" y="18" class="ft bad" text-anchor="end">Strömung abgelöst</text>`;
 svg.innerHTML=h;const fc=svg.closest?svg.closest('.foil'):null;if(fc)for(const e of fc.querySelectorAll('.lp'))e.hidden=!fo.includes('p');}

/* ---------------- charts (canvas, one axis, legend + direct labels, hover crosshair) ---------------- */
const isDark=()=>{const t=document.documentElement.getAttribute('data-theme');return t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches;};
const chartPal=()=>isDark()?{s:['#338ced','#e76624','#00a888','#d28e05'],ink:'#e8ecef',mute:'#9ba6af',grid:'#262c31',bg:'#14181b'}:{s:['#257de0','#f47230','#00b894','#f2a600'],ink:'#111518',mute:'#56616a',grid:'#e2e6e9',bg:'#ffffff'};
const CH={cfg:null,hx:null};
const tks=a=>{const r=[];for(let v=Math.ceil(a.min/a.step-1e-9)*a.step;v<=a.max+1e-9;v+=a.step)r.push(+v.toFixed(6));return r;};
const yAt=(pts,x)=>{for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];if((x-a[0])*(x-b[0])<=0&&a[0]!==b[0])return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);}return null;};
function niceMax(v){const e=Math.pow(10,Math.floor(Math.log10(v||1))),m=v/e;return (m<=1?1:m<=2?2:m<=2.5?2.5:m<=5?5:10)*e;}
function chartCfg(id,o){const c=pf.flap,M=o.M,Wt=o.Wt,at=o.at,lv=FLAPS[c][0];const F2=(v,d)=>fmt(v,d);
 if(id==='cl'||id==='flaps'){const set=id==='flaps'?[...new Set([0,3,6,c])]:(c?[0,c]:[0]),s=set.map(k=>{const p=[];for(let a=-4;a<=24.001;a+=0.25)p.push([a,clOf(a,k,M)]);return{n:'Klappen '+FLAPS[k][0],p};});
  return{t:'Auftriebsbeiwert C<sub>L</sub> über Anstellwinkel α',x:{min:-4,max:24,step:4,f:v=>F2(v,0)+'°',u:'°',d:1},y:{min:-0.4,max:2.8,step:0.4,f:v=>F2(v,1),d:2},s,
   m:{x:o.a,y:o.CL,si:set.indexOf(c)},v:[{x:acritOf(c,M),l:'α krit.'}],tipx:'α'};}
 if(id==='cp'){const p=[],p2=[];for(let a=-1;a<=21.001;a+=0.2){const CL=clOf(a,c,M);let x=0.25+Math.min(0.12,0.9*Math.max(0,M-mcritOf(Math.max(CL,0.05))));let xc=x-(CFGS[c][3]-1.6*Math.max(0,M-mcritOf(Math.max(CL,0.05))))/Math.max(CL,0.08);if(a>acritOf(c,M))xc+=0.015*(a-acritOf(c,M));p.push([a,clamp(xc*100,0,130)]);p2.push([a,x*100]);}
  return{t:'Lage von CP und AC in % MAC über α',x:{min:-1,max:21,step:4,f:v=>F2(v,0)+'°',u:'°',d:1},y:{min:0,max:100,step:20,f:v=>F2(v,0)+' %',u:' %',d:0},s:[{n:'Druckpunkt CP',p},{n:'Neutralpunkt AC',p:p2,dash:1}],m:{x:o.a,y:o.xcp*100,si:0},v:[{x:acritOf(c,M),l:'α krit.'}],tipx:'α'};}
 if(id==='drag'){const s=[{n:'parasitär',p:[]},{n:'induziert',p:[]},{n:'gesamt',p:[]}];let vmd=null,dmin=1e12;
  for(let v=110;v<=340;v+=2){const Mx=machOfCas(v*AC_.KT,at.p),q=0.7*at.p*Mx*Mx,CL=Wt/(q*AC_.S);if(CL>clmaxOf(c,Mx))continue;const cd0=cdOf(CL,-90,c,Mx,pf.gear)-K_IND*CL*CL,Dp=cd0*q*AC_.S/1000,Di=K_IND*CL*CL*q*AC_.S/1000;
   s[0].p.push([v,Dp]);s[1].p.push([v,Di]);s[2].p.push([v,Dp+Di]);if(Dp+Di<dmin){dmin=Dp+Di;vmd=v;}}
  const ym=niceMax(Math.max(...s[2].p.map(p=>p[1]),10)*1.05);return{t:'Widerstand in kN über IAS in kt (Horizontalflug)',x:{min:110,max:340,step:40,f:v=>F2(v,0),u:' kt',d:0},y:{min:0,max:ym,step:ym/5,f:v=>F2(v,0),u:' kN',d:1},s,m:{x:o.cas/AC_.KT,y:o.D/1000,si:2},v:vmd?[{x:vmd,l:'V_MD'}]:[],tipx:'IAS'};}
 if(id==='turn'){const s=[{n:'Lastvielfaches n',p:[]},{n:'Faktor für V_S (√n)',p:[]}];for(let b=0;b<=70.001;b+=1){const n=1/Math.cos(b*D2R);s[0].p.push([b,n]);s[1].p.push([b,Math.sqrt(n)]);}
  return{t:'Lastvielfaches und Überziehfaktor über Querneigung',x:{min:0,max:70,step:10,f:v=>F2(v,0)+'°',u:'°',d:0},y:{min:1,max:3,step:0.5,f:v=>F2(v,1),d:2},s,m:{x:pf.bank,y:1/Math.cos(pf.bank*D2R),si:0},v:[],tipx:'φ'};}
 if(id==='stab'){const p=[],CL=o.CL,xcp=o.xcp;for(let g=10;g<=55.001;g+=0.5){const Xg=XLEMAC+g/100*AC_.MAC,Xp=XLEMAC+xcp*AC_.MAC;p.push([g,-o.L*(Xp-Xg)/(XHT-Xp)/1000]);}
  const lo=Math.min(...p.map(q=>q[1])),hi=Math.max(...p.map(q=>q[1])),ym=niceMax(Math.max(Math.abs(lo),Math.abs(hi))*1.1);
  return{t:'Höhenleitwerkslast L<sub>H</sub> in kN über Schwerpunkt (% MAC)',x:{min:10,max:55,step:10,f:v=>F2(v,0)+' %',u:' % MAC',d:1},y:{min:-ym,max:ym,step:ym/2,f:v=>F2(v,0),u:' kN',d:1},s:[{n:'L_H (− = Abtrieb)',p}],m:{x:pf.cg,y:o.Lt/1000,si:0},v:[{x:XNP*100,l:'NP'},{x:o.xcp*100,l:'CP'}],tipx:'CG',zero:1};}
 if(id==='mach'||id==='tuck'){const p=[];let mcrit=null;const CL=Math.max(o.CL,0.05);for(let Mx=0.5;Mx<=0.92;Mx+=0.002){
   if(id==='mach')p.push([Mx,cdOf(CL,-90,c,Mx,pf.gear)*10000]);else{const dM=Math.max(0,Mx-mcritOf(Math.max(CL,0.05)));p.push([Mx,(0.25+Math.min(0.12,0.9*dM)-(CFGS[c][3]-1.6*dM)/Math.max(CL,0.08))*100]);}
   if(mcrit===null&&Mx>=mcritOf(Math.max(CL,0.05)))mcrit=Mx;}
  const v=[{x:0.82,l:'M_MO'}];if(mcrit)v.unshift({x:mcrit,l:'M_crit'});
  if(id==='mach'){const ym=niceMax(Math.max(...p.map(q=>q[1]),300)*1.05);return{t:'Widerstandsbeiwert C<sub>D</sub> in Counts (×10⁻⁴) über Machzahl, C<sub>L</sub> = '+fmt(o.CL,2)+' konstant',x:{min:0.5,max:0.92,step:0.1,f:v=>F2(v,1),d:3},y:{min:0,max:ym,step:ym/4,f:v=>F2(v,0),u:' Counts',d:0},s:[{n:'C_D',p}],m:{x:M,y:o.CD*10000,si:0},v,tipx:'M'};}
  return{t:'Lage des Druckpunkts (% MAC) über Machzahl, C<sub>L</sub> = '+fmt(o.CL,2)+' konstant',x:{min:0.5,max:0.92,step:0.1,f:v=>F2(v,1),d:3},y:{min:0,max:120,step:20,f:v=>F2(v,0)+' %',u:' %',d:0},s:[{n:'CP',p}],m:{x:M,y:o.xcp*100,si:0},v,tipx:'M'};}
 if(id==='buffet'){const n1=1,n2=1.3,s=[{n:'1 g',p:[]},{n:'1,3 g',p:[]}];for(let Mx=0.3;Mx<=0.92;Mx+=0.004){s[0].p.push([Mx,buffetAlt(Mx,pf.mass,n1)/100]);s[1].p.push([Mx,buffetAlt(Mx,pf.mass,n2)/100]);}
  if(pf.bank>1){s.push({n:'n = '+fmt(o.nz,2)+' (Querneigung)',p:[]});for(let Mx=0.3;Mx<=0.92;Mx+=0.004)s[2].p.push([Mx,buffetAlt(Mx,pf.mass,o.nz)/100]);}
  return{t:'Buffet-Grenzen: Flugfläche über Machzahl ('+fmt(pf.mass)+' t)',x:{min:0.3,max:0.92,step:0.1,f:v=>F2(v,1),d:3},y:{min:200,max:480,step:40,f:v=>'FL '+Math.round(v),tf:v=>'FL '+Math.round(v),d:0},s,m:{x:M,y:pf.alt/100,si:-1},v:[{x:0.82,l:'M_MO'}],tipx:'M',clipY:1};}
 return null;}
function drawChart(){const cfg=CH.cfg,box=$('#chartBox');if(!box)return;if(!cfg){box.hidden=true;return;}box.hidden=false;
 const cv=$('#chartC');if(!cv||!cv.getContext)return;const w=Math.max(220,(cv.parentElement&&cv.parentElement.clientWidth)||300),h=216,dpr=Math.min(2,window.devicePixelRatio||1);
 if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);cv.style.height=h+'px';}
 const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);const pal=chartPal(),ml=46,mr=10,mt=10,mb=26,pw=w-ml-mr,ph=h-mt-mb;
 const X=x=>ml+(x-cfg.x.min)/(cfg.x.max-cfg.x.min)*pw,Y=y=>mt+(1-(y-cfg.y.min)/(cfg.y.max-cfg.y.min))*ph;
 g.font='12px Barlow,system-ui,sans-serif';g.lineWidth=1;g.textAlign='right';g.textBaseline='middle';
 for(const v of tks(cfg.y)){const y=Math.round(Y(v))+0.5;g.strokeStyle=(cfg.zero&&Math.abs(v)<1e-9)?pal.mute:pal.grid;g.beginPath();g.moveTo(ml,y);g.lineTo(ml+pw,y);g.stroke();g.fillStyle=pal.mute;g.fillText(cfg.y.f(v),ml-6,y);}
 g.textAlign='center';g.textBaseline='top';for(const v of tks(cfg.x)){g.fillStyle=pal.mute;const t=cfg.x.f(v),tw2=(g.measureText(t).width||20)/2;g.fillText(t,clamp(X(v),tw2+1,w-tw2-1),mt+ph+6);}
 g.save();g.beginPath();g.rect(ml,mt,pw,ph);g.clip();
 for(const r of cfg.v){if(r.x<cfg.x.min||r.x>cfg.x.max)continue;const x=Math.round(X(r.x))+0.5;g.strokeStyle=pal.mute;g.setLineDash([3,3]);g.beginPath();g.moveTo(x,mt);g.lineTo(x,mt+ph);g.stroke();g.setLineDash([]);
  g.fillStyle=pal.mute;g.textAlign=x>ml+pw-50?'right':'left';g.textBaseline='top';g.fillText(r.l.replace('_',''),x+(x>ml+pw-50?-4:4),mt+2);}
 cfg.s.forEach((s,i)=>{const c=pal.s[i];g.strokeStyle=c;g.lineWidth=2;g.lineJoin='round';g.lineCap='round';g.setLineDash(s.dash?[6,4]:[]);g.beginPath();let pen=false;
  for(const p of s.p){if(!isFinite(p[1])){pen=false;continue;}const x=X(p[0]),y=Y(p[1]);if(!pen){g.moveTo(x,y);pen=true;}else g.lineTo(x,y);}g.stroke();g.setLineDash([]);});
 // current state
 const mk=cfg.m;if(mk&&isFinite(mk.y)){const x=X(mk.x),y=Y(mk.y);g.fillStyle=pal.bg;g.beginPath();g.arc(x,y,7,0,TAU);g.fill();g.fillStyle=pal.ink;g.beginPath();g.arc(x,y,5,0,TAU);g.fill();}
 g.restore();
 // direct labels at the right end of each line, text in ink, a short coloured mark carries identity
 const used=[];cfg.s.forEach((s,i)=>{const pts=s.p.filter(p=>isFinite(p[1])&&p[1]>=cfg.y.min&&p[1]<=cfg.y.max&&p[0]<=cfg.x.max);if(!pts.length)return;const e=pts[pts.length-1];let y=clamp(Y(e[1])-10,mt+6,mt+ph-6);
  for(const u of used)if(Math.abs(u-y)<14)y=u+(y>=u?14:-14);used.push(y);g.font='12px Barlow,system-ui,sans-serif';const tw=g.measureText(s.n.replace('_','')).width||60,x=Math.min(X(e[0]),ml+pw)-tw-6;
  g.fillStyle=pal.bg;g.globalAlpha=0.8;g.fillRect(x-14,y-8,tw+18,16);g.globalAlpha=1;g.fillStyle=pal.s[i];g.fillRect(x-12,y-1,9,3);g.fillStyle=pal.ink;g.textAlign='left';g.textBaseline='middle';g.fillText(s.n.replace('_',''),x,y);});
 // hover crosshair
 const tip=$('#chartTip');if(CH.hx!=null&&CH.hx>=ml&&CH.hx<=ml+pw){const xv=cfg.x.min+(CH.hx-ml)/pw*(cfg.x.max-cfg.x.min);g.strokeStyle=pal.mute;g.beginPath();g.moveTo(Math.round(CH.hx)+0.5,mt);g.lineTo(Math.round(CH.hx)+0.5,mt+ph);g.stroke();
  const yf=cfg.y.tf||(v=>fmt(v,cfg.y.d)+(cfg.y.u||''));let rows=`<b>${cfg.tipx} ${fmt(xv,cfg.x.d)}${cfg.x.u||''}</b>`;cfg.s.forEach((s,i)=>{const y=yAt(s.p,xv);if(y==null||!isFinite(y))return;
   if(y>=cfg.y.min&&y<=cfg.y.max){g.fillStyle=pal.bg;g.beginPath();g.arc(CH.hx,Y(y),5,0,TAU);g.fill();g.fillStyle=pal.s[i];g.beginPath();g.arc(CH.hx,Y(y),3.5,0,TAU);g.fill();}
   rows+=`<span><i style="--c:${pal.s[i]}"></i>${s.n.replace('_','')}: ${yf(y)}</span>`;});
  tip.innerHTML=rows;tip.hidden=false;const tw=tip.offsetWidth||150;tip.style.left=Math.min(w-tw-4,Math.max(4,CH.hx+12))+'px';tip.style.top='8px';}
 else if(tip)tip.hidden=true;
 $('#chartT').innerHTML=cfg.t;$('#chartLg').innerHTML=(cfg.s.length>1?cfg.s.map((s,i)=>`<span><i class="${s.dash?'d':''}" style="--c:${pal.s[i]}"></i>${s.n.replace('_','')}</span>`).join(''):'')+(cfg.m?'<span><b class="dot"></b>aktueller Zustand</span>':'');}

/* ---------------- lesson panel ---------------- */
// numbers stay with their unit (and FL or M with their number) when a line wraps
const nb=s=>String(s).replace(/(\d) (?=(%|°|kt|kN|km|ft|t\b|g\b|m\b))/g,'$1&nbsp;').replace(/\b(FL|M) (?=\d)/g,'$1&nbsp;');
const andJoin=a=>a.length>1?a.slice(0,-1).join(', ')+' und '+a[a.length-1]:(a[0]||'');
function renderSteps(){const L=curL(),u=L.u||[];$('#lesU').innerHTML=u.map((s,j)=>`<li><button class="stp" data-st="${j}" aria-pressed="${pf.step===j}"><b>${j+1}</b><span>${nb(s.t)}</span></button></li>`).join('');$('#lesUh').hidden=!u.length;}
function renderCtl(){const L=curL();let h='';for(const k of L.c){
  if(k==='flap')h+=`<div class="ctl one"><label>Klappen und Vorflügel</label><div class="seg" id="pfFlap" role="group" aria-label="Klappenstellung">${FLAPS.map((f,j)=>`<button data-fl="${j}" aria-pressed="${pf.flap===j}">${f[0]}</button>`).join('')}</div></div>`;
  else if(k==='gear')h+=`<label class="sw"><input type="checkbox" data-sw="gear" ${pf.gear?'checked':''}> Fahrwerk ausgefahren</label>`;
  else if(k==='trim')h+=`<label class="sw"><input type="checkbox" data-sw="trim" ${pf.trim?'checked':''}> Mach-Trimmung aktiv</label>`;
  else{const c=PCTL[k];h+=`<div class="ctl pc"><label for="pc_${k}">${c.l}</label><input type="range" id="pc_${k}" data-k="${k}" min="${c.min}" max="${c.max}" step="${c.step}" value="${pf[k]}"><output id="pv_${k}">${c.f(pf[k])}</output></div>`;}}
 $('#pofCtl').innerHTML=h;}
function renderLesson(){const L=curL(),i=pf.les;$('#lesSel').value=String(i);$('#lesK').textContent=L.k+' · Lektion '+(i+1)+' von '+LES.length;$('#lesT').innerHTML=L.t;$('#lesD').innerHTML=nb(L.d);
 $('#lesF').innerHTML=L.f.map(x=>`<div>${nb(x)}</div>`).join('');$('#lesM').innerHTML=L.m.map(x=>`<li>${nb(x)}</li>`).join('');
 $('#lesPrev').disabled=i===0;$('#lesNext').disabled=i===LES.length-1;$('#lesNext2').hidden=i===LES.length-1;
 renderSteps();renderCtl();
 const mkN={cg:'CG',cp:'CP',ac:'AC',np:'NP'},pts=(L.mk||[]).map(k=>mkN[k]);
 const grp=[['F','Kräfte',(L.ar||[]).length],['A','Winkel',(L.ang||[]).length],['P',andJoin(pts),pts.length],['S','Strömung',L.fl]].filter(g=>g[2]);
 $('#pofShow').innerHTML=grp.length?'<span class="lbl">Im Bild</span>'+grp.map(s=>`<label class="sw"><input type="checkbox" data-show="${s[0]}" ${pf.show[s[0]]?'checked':''}> ${s[1]}</label>`).join(''):'';}
function setLesTab(t){pf.tab=t;for(const b of document.querySelectorAll('#lesTabs button'))b.setAttribute('aria-selected',b.dataset.t===t);for(const p of document.querySelectorAll('#panePof .tp'))p.hidden=p.dataset.p!==t;if(t==='u'){placeFoil();drawChart();}}
function setLesson(i,keepCam){pf.les=clamp(i,0,LES.length-1);const L=curL();Object.assign(pf,PDEF,L.p);pf.drive=L.drive;pf.step=-1;pf.show={F:(L.ar||[]).length>0,A:(L.ang||[]).length>0,P:(L.mk||[]).length>0,S:!!L.fl};
 for(const k in PL)PL[k].on=false;renderLesson();setLesTab('e');pofChanged();if(!keepCam)goP(L.cam);}
// a step of the demonstration: lesson preset plus the values of the step
function applyStep(j){const L=curL(),s=(L.u||[])[j];if(!s)return;Object.assign(pf,PDEF,L.p,s.p);pf.drive=L.drive;pf.step=j;renderSteps();renderCtl();pofChanged();}
function clearStep(){if(pf.step<0)return;pf.step=-1;for(const b of document.querySelectorAll('#lesU button'))b.setAttribute('aria-pressed','false');}
function pofChanged(){const o=pfSolve(),L=curL(),h=hudHtml(o),hd=$('#hud');hd.innerHTML=h;hd.hidden=mode!=='pof'||!h;
 const fc=$('#foilCard');if(fc)fc.hidden=mode!=='pof'||!L.fo;if(L.fo)drawFoil(o);CH.cfg=chartCfg(L.ch,o);drawChart();}
function onPofInput(e){const t=e.target;if(t.dataset.k){const k=t.dataset.k;pf[k]=+t.value;const out=$('#pv_'+k);if(out)out.textContent=PCTL[k].f(pf[k]);clearStep();pofChanged();}
 else if(t.dataset.sw){pf[t.dataset.sw]=t.checked?(t.dataset.sw==='gear'?1:true):(t.dataset.sw==='gear'?0:false);clearStep();pofChanged();}
 else if(t.dataset.show){pf.show[t.dataset.show]=t.checked;}}

/* ---------------- camera views in flight ---------------- */
const PVIEWS=[['pside','Seite',()=>[V(5,1.5,-74),V(5,0,0)]],['pq','Schräg',()=>[V(36,14,-54),V(2,0,0)]],['pfront','Vorne',()=>[V(70,3,0.01),V(0,1,0)]],
 ['pwing','Profil',()=>{const q=V(fSec.xm,fSec.ym,fSec.z).applyMatrix4(ROOT.matrixWorld);return[V(q.x+1,q.y+0.8,q.z-21),q];}],['ptail','Hinten',()=>[V(-62,10,-10),V(0,1,0)]]];
function goP(id){const v=PVIEWS.find(x=>x[0]===id);if(!v)return;let [p,t]=v[2]();const k=Math.max(1,1.5/camera.aspect);if(id!=='pwing')p=t.clone().add(p.clone().sub(t).multiplyScalar(k));
 controls.minDistance=1.2;curView=id;camera.fov=35;camera.updateProjectionMatrix();for(const b of document.querySelectorAll('#views button'))b.setAttribute('aria-pressed',b.dataset.v===id);
 if(reduce){camera.position.copy(p);controls.target.copy(t);controls.update();return;}tw={p0:camera.position.clone(),t0:controls.target.clone(),p1:p,t1:t,s:performance.now(),d:1100};}
function renderViews(){const list=mode==='pof'?PVIEWS.map(v=>[v[0],v[1]]):VIEWS.map(v=>[v[0],v[1]]);$('#views').innerHTML=list.map(v=>`<button data-v="${v[0]}" aria-pressed="${v[0]===curView}">${v[1]}</button>`).join('');}

/* ---------------- surroundings and light for each mode ---------------- */
function applyEnv(){const n=st.night&&mode!=='pof',zrh=st.env!=='studio'&&mode!=='pof';
 paintSky(mode==='pof'?SKY.flight:n?SKY.night:zrh?SKY.day:SKY.studio);scene.background=null;
 G_env.visible=zrh;G_gse.visible=zrh;G_cloud.visible=mode==='pof';if(studioGround)studioGround.visible=!zrh&&mode!=='pof';
 if(groundMat)groundMat.color.copy(col(n?'#15181d':'#7a8188'));
 hemi.color.copy(col(n?'#334466':'#dfeaff'));hemi.groundColor.copy(col(n?'#0b0c0e':zrh?'#8f8d86':'#6e757b'));hemi.intensity=n?0.08:0.42;
 sun.intensity=n?0:2.3;sun.color.copy(col('#fff4e3'));moon.intensity=n?0.32:0;
 for(const m of allMats)m.envMapIntensity=n?0.15:1.0;
 winGlowMat.color=col(n?'#ffd9a0':'#bcd8f0');M.win.emissive=col(n?'#ffc978':'#000000');M.win.emissiveIntensity=n?0.9:0;
 for(const s of spots)s.visible=n;for(const g of glows)g.visible=n;for(const m of mastLights)m.visible=n&&zrh;if(mastLights.length)for(const m of mastLights)if(m.isSpotLight)m.intensity=n&&zrh?2.2:0;}

/* ---------------- switching between ground (systems) and flight (principles of flight) ---------------- */
function parkRoot(){ROOT.rotation.set(0,0,PITCH,'XYZ');const p0=P(PIVX,0,0),q=p0.clone().applyAxisAngle(V(0,0,1),PITCH);ROOT.position.set(p0.x-q.x,p0.y-q.y-SINK,0);ROOT.updateMatrixWorld(true);}
function setMode(m){if(m===mode)return;
 if(m==='pof'){closeSys(true);pofSave={lay:LAY.map(L=>L.on),skinOp:st.skinOp,cut:st.cut,flap:st.flap,gear:st.gear,doors:st.doors,spd:st.spd,ail:st.ail,ele:st.ele,rud:st.rud,labels:st.labels,dims:st.dims,view:curView};
  clearSel();st.cut='off';$('#cutMode').value='off';applyCut();st.dims=false;G.dims.visible=false;st.labels=false;
  for(const L of LAY)L.on=['skin','gear','eng','lights','nav'].includes(L.id);setSkinOp(1);applyVis();st.doors=0;st.dA=0;st.dk=0;
  mode='pof';pa.init=false;pofG.visible=true;flow.visible=false;applyEnv();renderViews();setLesson(pf.les);}
 else{mode='sys';pofG.visible=false;flow.visible=false;for(const k in PL)PL[k].on=false;G_cloud.rotation.y=0;
  const s=pofSave;if(s){LAY.forEach((L,i)=>L.on=s.lay[i]);st.cut=s.cut;$('#cutMode').value=s.cut;st.flap=s.flap;st.gear=s.gear;st.doors=s.doors;st.spd=s.spd;st.ail=s.ail;st.ele=s.ele;st.rud=s.rud;st.labels=s.labels;st.dims=s.dims;}
  st.gA=st.gear;const fl=FLAPS[st.flap];st.flA=fl[1];st.slA=fl[2];parkRoot();setSkinOp(s?s.skinOp:1);applyVis();applyCut();G.dims.visible=st.dims;applyEnv();renderViews();syncUI();go(s?s.view:'ov');}
 for(const b of document.querySelectorAll('#modeTabs button'))b.setAttribute('aria-selected',b.dataset.m===mode);
 $('#paneSys').hidden=mode!=='sys';$('#panePof').hidden=mode!=='pof';stage.classList.toggle('pofm',mode==='pof');
 if(mode==='pof')pofChanged();else{$('#hud').hidden=true;$('#foilCard').hidden=true;}
 placeFoil();if(mode==='pof')drawChart();}
// on wide screens the profile card floats over the stage, on narrow screens it sits in the lesson panel
const wideMQ=matchMedia('(min-width: 1100px)');
function placeFoil(){const f=$('#foilCard');if(!f||!f.classList)return;if(wideMQ.matches){if(f.parentElement!==stage){stage.appendChild(f);f.classList.remove('inpanel');}}else{const box=$('#chartBox');if(box&&box.parentElement&&f.parentElement!==box.parentElement){box.parentElement.insertBefore(f,box);f.classList.add('inpanel');}}}

/* ---------------- system explanations ---------------- */
let sysCur=null,sysTab='o',demoSave=null;
// what the model does to show a system, on top of showing it alone
const SYSDEMO={fc:{ail:0.6,ele:0.5,rud:0.5,flap:3},doors:{doors:1},cargo:{doors:1},elec:{rat:1},apu:{apu:1},lights:{night:true}};
const DEMOK=['doors','rat','apu','ail','ele','rud','spd','flap'];
function syncUI(){const prs=(id,on,a,b)=>{const e=$(id);if(!e)return;e.setAttribute('aria-pressed',!!on);if(a)e.textContent=on?a:b;};
 prs('#bGear',st.gear,'Fahrwerk ausgefahren','Fahrwerk eingefahren');prs('#bDoors',st.doors,'Türen schliessen','Türen öffnen');prs('#bRat',st.rat,'RAT einfahren','RAT ausfahren');prs('#bApu',st.apu,'APU abstellen','APU starten');
 const fs=$('#flapSeg');if(fs&&fs.children)for(const x of fs.children)x.setAttribute('aria-pressed',+x.dataset.i===st.flap);
 for(const [id,k] of [['#cSpd','spd'],['#cAil','ail'],['#cEle','ele'],['#cRud','rud']]){const e=$(id),v=Math.round(st[k]*100);if(e)e.value=v;const o=$(id+'V');if(o)o.textContent=PCTL[k].f(v);}
 for(const [id,k] of [['#optNight','night'],['#optLabels','labels'],['#optDims','dims']]){const e=$(id);if(e)e.checked=!!st[k];}const cm=$('#cutMode');if(cm)cm.value=st.cut;}
function setSysTab(t){sysTab=t;for(const b of document.querySelectorAll('#sysCardTabs button'))b.setAttribute('aria-selected',b.dataset.t===t);for(const p of document.querySelectorAll('#sysCard .tp'))p.hidden=p.dataset.p!==t;}
function showSys(id){const S=SYS[id],L=LS[id];if(!S||!L)return;const fresh=$('#sysCard').hidden;sysCur=id;clearSel();const a=$('#sysAta');a.style.setProperty('--c',L.c);a.querySelector('span').textContent='ATA '+L.ata;
 $('#sysName').textContent=S.t.replace(/\s*\(ATA[^)]*\)\s*$/,'');$('#sysDesc').textContent=S.d;
 const fill=(sel,arr)=>{const u=$(sel);u.innerHTML='';for(const x of (arr||[])){const e=document.createElement('li');e.textContent=x;u.appendChild(e);}};
 fill('#sysHow',S.how);fill('#sysAtpl',S.atpl);
 const dl=$('#sysData');dl.innerHTML='';for(const k of (S.k||[])){const dt=document.createElement('dt');dt.textContent=k[0];const dd=document.createElement('dd');dd.textContent=k[1];dl.appendChild(dt);dl.appendChild(dd);}dl.hidden=!(S.k&&S.k.length);
 const i=LAY.findIndex(x=>x.id===id);$('#sysPos').textContent=(i+1)+' von '+LAY.length;setSysTab(fresh?'o':sysTab);$('#sysCard').hidden=false;$('#sysCard').scrollTop=0;showSysInModel(id);}
function showSysInModel(id){const S=SYS[id];if(!S)return;
 if(!demoSave)demoSave={lay:LAY.map(L=>L.on),skinOp:st.skinOp,night:st.night,cut:st.cut,view:curView,...Object.fromEntries(DEMOK.map(k=>[k,st[k]]))};
 else{for(const k of DEMOK)st[k]=demoSave[k];if(st.night!==demoSave.night){st.night=demoSave.night;applyNight();}}
 st.demo=id;if(st.cut!=='off'){st.cut='off';applyCut();}
 if(id==='skin'){for(const L of LAY)L.on=['skin','gear','eng','lights','nav'].includes(L.id);setSkinOp(1);applyVis();}else solo(id);
 const d=SYSDEMO[id]||{};for(const k in d){if(k==='night'){if(!st.night){st.night=true;applyNight();}}else st[k]=d[k];}
 syncUI();go(S.v||'ov');}
// closing the card ends the demonstration and brings back what was shown before (unless the user changed the model meanwhile)
function closeSys(stay){$('#sysCard').hidden=true;const s=demoSave;demoSave=null;st.demo=null;if(!s)return;
 LAY.forEach((L,i)=>L.on=s.lay[i]);for(const k of DEMOK)st[k]=s[k];if(st.night!==s.night){st.night=s.night;applyNight();}st.cut=s.cut;applyCut();setSkinOp(s.skinOp);applyVis();syncUI();if(!stay)go(s.view);}
