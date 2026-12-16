/* ---------- special scene: supercell with tornado, from the cumulus to the orphan anvil ---------- */
/* Storm-relative frame: north up, 1 unit = 2.5 km, heights up to 16 km. The storm moves east at about 50 km/h over the
   farmland of the Great Plains, which moves under it. Structure after the conceptual model of Lemon and Doswell (1979):
   rotating updraft (mesocyclone), forward- and rear-flank downdraft (FFD, RFD) with their gust fronts, tornado near the
   tip of the hook echo; cyclic renewal of the mesocyclone along the RFD gust front. */
{
Object.assign(LBL_EN,{'Cumulus congestus':'Cumulus congestus','Cumulonimbus':'Cumulonimbus','Rotierender Aufwind (Mesozyklone)':'Rotating updraught (mesocyclone)',
 'Overshooting Top':'Overshooting top','Amboss':'Anvil','Mammatus':'Mammatus','Flankenlinie':'Flanking line','Wandwolke':'Wall cloud','Schwanzwolke':'Tail cloud',
 'Regenfreie Basis':'Rain-free base','Biberschwanz':'Beaver tail','Starkregen':'Heavy rain','Hagel':'Hail','Hagel auch unter dem Amboss':'Hail also under the anvil',
 'Klarer Streifen (RFD)':'Clear slot (RFD)','Linksziehende Zelle':'Left-moving storm','Einströmung: warm und feucht':'Inflow: warm and moist',
 'Rückseitiger Abwind (RFD)':'Rear-flank downdraught (RFD)','Vorderseitiger Abwind (FFD)':'Forward-flank downdraught (FFD)','Ausfluss in den Amboss':'Outflow into the anvil',
 'Böenfront (RFD)':'Gust front (RFD)','Böenfront (FFD)':'Gust front (FFD)','Mesozyklone':'Mesocyclone','Hakenecho':'Hook echo','Einströmkerbe':'Inflow notch',
 'Kern über 60 dBZ':'Core above 60 dBZ','Tornadospur':'Tornado track','Hagelstrich':'Hail swath','Neue Mesozyklone':'New mesocyclone','Trümmerwolke':'Debris cloud',
 'Zugrichtung':'Direction of motion','Hagelkeim':'Hail embryo','Unterkühltes Wasser: Der Hagel wächst':'Supercooled water: the hail grows',
 'Hagel fällt aus':'Hail falls out','0 °C':'0 °C','−40 °C: alles Wasser gefroren':'−40 °C: all water frozen'});
const KM=2.5,TAU=6.2832,V=0.33;/* storm motion: units per minute towards the east (about 50 km/h) */
const dirv=b=>[Math.sin(b*Math.PI/180),-Math.cos(b*Math.PI/180)];
const U=[-4.5,1.2],M0=[-5.1,1.8],M2=[-3.7,3.1],AD=dirv(75),FD=dirv(55),FL=dirv(215);
/* the life over minutes: cloud top, updraft, overshooting top, anvil (length, cover, drift), mesocyclone, wall cloud, rain, hail, RFD,
   tornadoes (strength, rope stage), flanking line, left mover, cumulus field */
const TOPK=[[0,4.5],[8,7],[15,9.5],[22,11.5],[30,12],[110,12],[125,10.5],[140,9],[150,8]],
  UPD=[[0,0.25],[15,0.5],[30,0.8],[42,1],[95,1],[110,0.75],[122,0.4],[135,0.15],[150,0.05]],
  OTK=[[25,0],[35,0.6],[45,1],[90,1],[105,0.6],[118,0.2],[125,0]],
  ANL=[[14,0],[22,3],[35,10],[50,18],[80,26],[110,32],[150,36]],ANO=[[14,0],[22,0.55],[35,1],[150,1]],ANS=[[118,0],[150,7]],
  MESO=[[15,0],[25,0.35],[38,0.8],[48,1],[95,1],[112,0.6],[128,0.2],[140,0]],
  WALL=[[40,0],[50,0.55],[58,1],[84,1],[90,0.45],[97,0.8],[110,0.85],[117,0.3],[124,0]],
  PRC=[[12,0],[20,0.4],[32,0.8],[45,1],[112,1],[132,0.75],[150,0.45]],HAIL=[[24,0],[38,0.8],[50,1],[100,1],[115,0.45],[128,0]],
  RFD=[[48,0],[58,0.45],[65,1],[86,1],[91,0.45],[99,0.8],[113,0.8],[122,0.3],[132,0]],
  TOR=[[67,0],[70,0.25],[73,0.6],[76,1],[82,1],[86,0.7],[89,0.3],[91,0]],ROPE=[[80,0],[84,0.55],[89,1]],
  TOR2=[[102,0],[105,0.45],[108,0.75],[112,0.6],[115,0.3],[117,0]],ROPE2=[[110,0],[113,0.5],[116,1]],
  FLK=[[22,0],[32,0.5],[45,1],[108,1],[122,0.4],[136,0]],LMV=[[18,0],[24,0.55],[32,0.8],[44,0.45],[56,0]],CUF=[[0,1],[40,0.7],[120,0.5],[150,0.3]];
const S0={t:-1};
const sstate=t=>{const s=S0;s.t=t;s.top=kf(TOPK,t);s.upd=kf(UPD,t);s.ot=kf(OTK,t);s.anl=kf(ANL,t);s.ano=kf(ANO,t);s.ans=kf(ANS,t);s.meso=kf(MESO,t);
  s.wall=kf(WALL,t);s.prc=kf(PRC,t);s.hail=kf(HAIL,t);s.rfd=kf(RFD,t);s.tor=kf(TOR,t);s.rope=kf(ROPE,t);s.tor2=kf(TOR2,t);s.rope2=kf(ROPE2,t);
  s.flk=kf(FLK,t);s.lm=kf(LMV,t);s.cuf=kf(CUF,t);
  const k=smooth(88,100,t);s.mx=lerp(M0[0],M2[0],k);s.mz=lerp(M0[1],M2[1],k);
  /* tornado 1 touches down near the tip of the hook and falls back behind the storm in the rope stage; tornado 2 at the new mesocyclone */
  const l1=Math.max(0,t-80),l2=Math.max(0,t-110);
  s.t1x=M0[0]-0.15-0.11*l1;s.t1z=M0[1]+0.55+0.02*l1;s.t2x=M2[0]-0.1-0.1*l2;s.t2z=M2[1]+0.5+0.02*l2;
  s.lx=U[0]-0.4-0.12*Math.max(0,t-18);s.lz=U[1]-1.4-0.3*Math.max(0,t-18);
  /* the tornado on the ground now: strength, rope stage, place, its mesocyclone */
  if(s.tor2>s.tor){s.ts=s.tor2;s.tr=s.rope2;s.tx=s.t2x;s.tz=s.t2z;s.tmx=M2[0];s.tmz=M2[1];s.tn=2;}else{s.ts=s.tor;s.tr=s.rope;s.tx=s.t1x;s.tz=s.t1z;s.tmx=M0[0];s.tmz=M0[1];s.tn=1;}
  s.kmh=Math.round(105+(s.tn===1?160:95)*s.ts*(1-0.55*s.tr));
  return s;};
const efOf=v=>v<138?0:v<179?1:v<219?2:v<267?3:v<323?4:5;
const h3=(a,b)=>hsh(a*12.9898+0.31,b*78.233+0.17);
const lean=(y,s)=>[1.1*y/12*s.upd,-0.45*y/12*s.upd];

/* path of one hailstone in the west–east section (x from the updraft in units, height in km): it forms at the western edge,
   is carried over the strong core, sinks on the forward side, enters the updraft again and grows there in the supercooled water
   until it is too heavy and falls out close to the updraft. HD: diameter in cm at the control points. */
const HP=[[-1.6,3.6],[-1.45,5.2],[-0.95,7],[-0.1,8.5],[0.9,9],[1.9,8.3],[2.3,6.8],[2.1,5.3],[1.6,4.5],[1.05,5.4],[0.95,6.8],[1.2,7.8],[1.6,7],[1.75,5],[1.6,2.6],[1.45,0.06]],
  HD=[[0,0.5],[4,0.7],[8,1],[11,5.5],[12,7],[15,6.5]],H0=4.2,H40=9.8;
let HGG=null,HGD=null,HGc=null,HGt=null,HGs=null,HGa=[],HGst=null,hgEX=0,hgW=[];
const hgDia=t=>{const f=t*(HP.length-1);for(let i=0;i<HD.length-1;i++)if(f<=HD[i+1][0])return lerp(HD[i][1],HD[i+1][1],smooth(HD[i][0],HD[i+1][0],f));return HD[HD.length-1][1];};
/* everything lies flat in the gap between the cut of the cloud volume (sec.c − 0.02) and the section plane (sec.c), in display space:
   a ribbon for the path, flat stones and flat arrows, so that neither the cut nor the cloud hides them */
const hgSet=ex=>{const z=U[1]-0.009,w=0.03,N=320,pos=new Float32Array((N+1)*6),idx=[];HGD.scale.y=1/ex;
  HGc=new THREE.CatmullRomCurve3(HP.map(([x,y])=>V3(U[0]+x,y*ex,z)),false,'centripetal');
  for(let i=0;i<=N;i++){const u=i/N,p=HGc.getPointAt(u),t=HGc.getTangentAt(u);pos.set([p.x-t.y*w,p.y+t.x*w,z,p.x+t.y*w,p.y-t.x*w,z],i*6);if(i<N)idx.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);}
  HGt.geometry.dispose();HGt.geometry=geoFrom(pos,idx);
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),S=V3(1,1,1),P=V3(0,0,0);
  for(let i=0;i<HGs.count;i++){const u=(i+0.5)/HGs.count,r=0.036+0.019*hgDia(HGc.getUtoTmapping(u));P.copy(HGc.getPointAt(u));P.z=U[1]-0.006;M.compose(P,Q,S.set(r,r,0.003));HGs.setMatrixAt(i,M);}
  HGs.instanceMatrix.needsUpdate=true;
  HGa.forEach((a,i)=>{const u=[0.1,0.26,0.42,0.56,0.7,0.9][i],t=HGc.getTangentAt(u);a.position.copy(HGc.getPointAt(u));a.position.z=U[1]-0.007;a.rotation.set(0,0,Math.atan2(-t.x,t.y));});};
let G=null,GB=null,PU,PO,PA,PM,PB,PF,PC,CUG=[],LB={},tGeo,tMesh,tTex,tSkirt,RC=[],rTex,trkG,RB=[],radC,radI,radT,gfL,gfT,mesoR,lastR=-99,lastRT=0;
/* ---------- clouds ---------- */
const updraft=s=>{
  const top=s.top,b0=1.1,R=lerp(0.9,2.0,smooth(0,40,s.t))*(0.55+0.45*s.upd),rot=s.t*0.04;
  for(let y=b0+0.4,i=0;y<top-0.3;y+=0.85,i++){
    const k=(y-b0)/(top-b0),[lx,lz]=lean(y,s),cx=U[0]+lx,cz=U[1]+lz,r=R*(0.8+0.25*Math.sin(Math.PI*Math.min(1,k*1.1)))*(1+0.35*smooth(0.8,1,k));
    PU.add(cx,y,cz,r*0.75,0.85,r*0.75,0.62+0.38*k,0);
    for(let j=0;j<6;j++){const a=rot+j/6*TAU+i*0.7;PU.add(cx+Math.cos(a)*r*0.55,y+0.2*h3(i,j),cz-Math.sin(a)*r*0.55,r*0.52*(0.85+0.3*h3(j,i)),0.8,r*0.52,0.6+0.4*k,a);}}
  PU.add(U[0]+lean(top,s)[0],top-0.2,U[1]+lean(top,s)[1],R*0.7,0.8,R*0.7,1,0);
  /* smooth bands around the rotating updraft above the base */
  if(s.meso>0.6)for(let q=0;q<3;q++){const y=b0+1.0+q*0.8,r=R*(0.96+0.05*q);for(let j=0;j<8;j++){const a=j/8*TAU+q*0.4+rot*1.5;PB.add(U[0]+Math.cos(a)*r,y,U[1]-Math.sin(a)*r,0.5,0.16,0.5,0.95,a);}}
};
const overshoot=s=>{if(s.ot<0.03)return;const [lx,lz]=lean(12,s),x=U[0]+lx+0.2,z=U[1]+lz;
  PO.add(x,12.2+0.6*s.ot,z,1.5*s.ot+0.2,0.95*s.ot+0.15,1.4*s.ot+0.2,1,0);PO.add(x-0.6,12+0.3*s.ot,z+0.4,1.0*s.ot,0.6*s.ot+0.15,1.0*s.ot,1,0);};
const anvil=s=>{
  if(s.ano<0.02)return;const [lx,lz]=lean(11,s),ox=U[0]+lx,oz=U[1]+lz,pr=[-AD[1],AD[0]],d0=-2.6*s.ano+s.ans;
  for(let d=d0;d<=s.anl+s.ans;d+=1.45){const w=(2.2+0.32*Math.max(0,d-s.ans))*s.ano,f=d<0?Math.max(0.3,1+d/3.5):1;
    for(let e=-w/2;e<=w/2+0.01;e+=1.45){const j1=h3(d*3.1,e*1.7),j2=h3(e*2.3,d*1.9),x=ox+AD[0]*d+pr[0]*e+(j1-0.5)*0.6,z=oz+AD[1]*d+pr[1]*e+(j2-0.5)*0.6;
      if(Math.abs(x)>XW+1.2||Math.abs(z)>ZW+1.2)continue;
      const edge=1-smooth(0.35,0.5,Math.abs(e)/Math.max(w,0.1)),a=(0.95+0.3*j1)*(0.55+0.45*edge)*f;
      PA.add(x,11.1-0.25*j2,z,a,0.55,a*0.9,1,j1*3);if(edge>0.5&&d>-1)PA.add(x+0.4,10.25,z-0.3,a*0.9,0.5,a*0.85,0.92,j2*3);}}
  /* mammatus hang under the anvil of a mature storm */
  if(s.ano>0.6&&s.t>38){const n=Math.round(64*smooth(38,60,s.t));for(let i=0;i<n;i++){const d=4+14*h3(i,1.7),e=(h3(i,3.3)-0.5)*(2+0.3*d)*0.75*s.ano,
      x=ox+AD[0]*(d+s.ans)+pr[0]*e,z=oz+AD[1]*(d+s.ans)+pr[1]*e;if(Math.abs(x)>XW||Math.abs(z)>ZW)continue;const a=0.3+0.2*h3(i,5.1);PM.add(x,9.5-0.25*h3(i,7.7),z,a,0.38,a,0.9,0);}}
};
const base=s=>{
  if(s.upd<0.3||s.t<20)return;const k=smooth(20,40,s.t);
  /* rain-free base under the updraft */
  PB.add(U[0]-0.3,1.3,U[1]+0.4,1.2*k,0.28,1.2*k,0.72,0);
  for(let j=0;j<8;j++){const a=j/8*TAU+0.3;PB.add(U[0]-0.3+Math.cos(a)*1.45,1.32,U[1]+0.4-Math.sin(a)*1.45,1.0*k,0.28,1.0*k,0.74,a);}
  /* wall cloud around the mesocyclone, open on the west-south-west side where the RFD cuts in (clear slot) */
  const w=s.wall,mx=s.mx,mz=s.mz;
  if(w>0.03){const R=0.7+0.45*w,rot=s.t*0.12;PB.add(mx,0.88,mz,R*0.55,0.3*w+0.1,R*0.55,0.66,0);
    for(let j=0;j<9;j++){const a=rot+j/9*TAU,px=Math.cos(a),pz=-Math.sin(a),brg=(Math.atan2(px,-pz)*180/Math.PI+360)%360;
      if(s.rfd>0.5&&brg>195&&brg<295&&h3(j,2)<s.rfd)continue;
      PB.add(mx+px*R*0.62,0.78-0.15*w+0.1*h3(j,1),mz+pz*R*0.62,R*0.42,0.27,R*0.42,0.64,a);}
    /* tail cloud: from the wall cloud into the rain-cooled air to the north */
    for(let i=1;i<=5;i++){const a=(0.46-0.05*i)*w;if(a>0.05)PB.add(mx+0.15*i,0.82+0.06*i,mz-0.5*i,a,0.22,a*0.8,0.72,0.3);}}
  /* beaver tail: smooth band along the forward-flank gust front */
  if(s.meso>0.6&&s.prc>0.5)for(let i=1;i<=6;i++)PB.add(U[0]+0.8+1.1*i,1.5,U[1]+0.25-0.22*i,0.55,0.17,0.34,0.9,0.2);
};
const flank=s=>{if(s.flk<0.03)return;
  for(let k=1;k<=9;k++){const d=2.4+1.3*k,j=h3(k,4.4),x0=U[0]+FL[0]*d+(j-0.5)*0.9,z0=U[1]+FL[1]*d+(h3(k,8.1)-0.5)*0.9;if(Math.abs(x0)>XW-0.3||Math.abs(z0)>ZW-0.3)continue;
    const T=(2+lerp(6.5,1.2,(k-1)/8)*(0.85+0.3*j))*s.flk;
    for(let c=0;c<3;c++){const top=T*(c?0.55+0.3*h3(k,c*3.7):1),r=(0.95-0.04*k)*(c?0.65:1),x=x0+(c?(h3(k,c+0.5)-0.5)*1.4:0),z=z0+(c?(h3(c+0.5,k)-0.5)*1.4:0);if(top<2.4)continue;
      for(let y=1.6;y<top;y+=0.75){const q=(y-1.2)/(top-1.2),rq=r*(1.05-0.35*q)*(0.85+0.3*h3(y*3,k+c));PF.add(x+0.25*q+(h3(k,y)-0.5)*0.3,y,z+(h3(y,k)-0.5)*0.3,rq,0.65,rq,0.62+0.38*q,0);}
      PF.add(x+0.25,top,z,r*0.75,0.55,r*0.75,1,0);}}
};
/* rain and hail as curtains of falling streaks under the storm */
const RCN=16;
const precip=s=>{let n=0;const put=(x,z,r,h,o,col)=>{if(n>=RCN)return;const m=RC[n++];m.visible=o>0.02&&Math.abs(x)<XW-r&&Math.abs(z)<ZW-r;m.position.set(x,h/2,z);m.scale.set(r,h,r);m.material.opacity=o;m.material.emissive.set(col);};
  if(s.prc>0.03){const p=s.prc,g=s.t<30?smooth(12,30,s.t):1;
    for(let d=0.4;d<10;d+=1.25){const f=1-d/11;put(U[0]+1.2+FD[0]*d,U[1]-1.1+FD[1]*d,0.75+0.35*f+0.05*d,d<4?3.4:2.8,(0.25+0.4*f)*p*g,'#b4bcc8');}
    if(s.hail>0.1)put(U[0]+1.3,U[1]-1.2,0.8,3.6,0.55*s.hail,'#e6ecf3');}
  if(s.rfd>0.05)for(let j=0;j<4;j++){const ph=(110+j*45)*Math.PI/180,r=1.45-0.12*j;put(s.mx+Math.cos(ph)*r,s.mz-Math.sin(ph)*r,0.42,1.6,0.35*s.rfd,'#aab2be');}
  if(s.lm>0.05)put(s.lx+0.5,s.lz-0.4,0.6,2.4,0.4*s.lm,'#b4bcc8');
  while(n<RCN)RC[n++].visible=false;
};
const others=s=>{
  /* the left-moving storm after the split drifts north and dies */
  if(s.lm>0.03){const top=9*s.lm+2,R=1.0*s.lm+0.2;for(let y=1.5;y<top;y+=0.9){const q=y/top;PU.add(s.lx+0.3*q,y,s.lz,R*(1-0.2*q),0.8,R*(1-0.2*q),0.65+0.35*q,0);}
    if(s.lm>0.4)for(let d=0;d<4*s.lm;d+=1.2)PA.add(s.lx+AD[0]*d,top-0.4,s.lz+AD[1]*d,1.0,0.45,0.9,1,0);
}
  /* fair-weather cumulus in the warm, moist air */
  for(const q of CUG){if(q[2]>s.cuf)continue;const d=Math.hypot(q[0]-U[0],q[1]-U[1]);if(d<4.5||(q[0]>U[0]&&q[1]<U[1]+1&&s.ano>0.5))continue;
    const a=0.32+0.25*q[4];PC.add(q[0],1.55+0.4*q[3],q[1],a,0.35+0.45*q[3]*s.cuf,a*(0.8+0.4*q[5]),0.92,q[5]*3);}
};
const clouds=s=>{
  PU.begin();PO.begin();PA.begin();PM.begin();PB.begin();PF.begin();PC.begin();
  updraft(s);overshoot(s);anvil(s);base(s);flank(s);precip(s);others(s);
  PU.end();PO.end();PA.end();PM.end();PB.end();PF.end();PC.end();
};

/* ---------- tornado: a funnel of rings around a bent centre line ---------- */
const NR=30,NS=16,tc=[0,0,0];
const tornado=s=>{
  const str=s.ts,rope=s.tr;tMesh.visible=str>0.2;if(!tMesh.visible)return;
  const dev=smooth(0.2,0.75,str),yTop=0.85,yTip=yTop*(1-dev)*0.98,tx=s.tmx+0.05,tz=s.tmz+0.42,bx=lerp(tx,s.tx,dev),bz=lerp(tz,s.tz,dev);
  const rTop=0.17*(1-0.45*rope),rBot=lerp(0.02,0.075,str)*(1-0.75*rope),px=-(tz-bz),pz=tx-bx,pl=Math.hypot(px,pz)||1,P=tGeo.attributes.position.array,w=s.t*1.7;
  for(let i=0;i<=NR;i++){const u=i/NR,e=Math.pow(u,1+0.8*rope),bend=rope*0.2*Math.sin(TAU*u)+0.03*Math.sin(w+u*9)*(1-u);
    const cx=lerp(bx,tx,e)+px/pl*bend,cz=lerp(bz,tz,e)+pz/pl*bend,cy=lerp(yTip,yTop,u),r=rBot+(rTop-rBot)*Math.pow(u,2.5);
    for(let j=0;j<=NS;j++){const a=j/NS*TAU,o=(i*(NS+1)+j)*3;P[o]=cx+Math.cos(a)*r;P[o+1]=cy;P[o+2]=cz-Math.sin(a)*r;}}
  tGeo.attributes.position.needsUpdate=true;tGeo.computeVertexNormals();tMesh.material.opacity=0.55+0.4*str;
  const k=smooth(0.45,0.8,str)*(1-smooth(0.3,0.6,rope));tSkirt.visible=k>0.05;tSkirt.position.set(s.tx,0.09,s.tz);tSkirt.scale.set(0.05+0.2*k,0.18,0.05+0.2*k);tSkirt.material.opacity=0.55*k;
  tc[0]=s.tx;tc[1]=s.tz;tc[2]=str;
};

/* ---------- radar reflectivity (dBZ) at the ground ---------- */
const DBZ=[[15,'#019ff4'],[20,'#02fd02'],[25,'#01c501'],[30,'#008e00'],[35,'#fdf802'],[40,'#e5bc00'],[45,'#fd9500'],[50,'#fd0000'],[55,'#d40000'],[60,'#bc0000'],[65,'#f800fd'],[70,'#9854c6']].map(([z,c])=>[z,hexA(c)]);
const dbz=(x,z,s)=>{let Z=0;
  if(s.prc>0.02){const ox=x-(U[0]+1),oz=z-(U[1]-1),al=ox*FD[0]+oz*FD[1],ac=-ox*FD[1]+oz*FD[0],
      core=Math.exp(-(((al-1)/2.6)**2)-((ac/1.25)**2)),ff=Math.exp(-((Math.max(0,al-2)/9)**2)-((ac/(2.2+0.25*Math.max(0,al)))**2))*smooth(-2.5,0,al);
    Z=s.prc*50*Math.sqrt(ff)+(s.prc*14+s.hail*10)*core;}
  if(s.rfd>0.05){const dx=x-s.mx,dz=z-s.mz,r=Math.hypot(dx,dz),ph=(Math.atan2(-dz,dx)*180/Math.PI+360)%360;
    if(ph>60&&ph<300){const u=(ph-60)/240,rr=2.3-1.0*u,wd=0.62-0.3*u;Z=Math.max(Z,s.rfd*(50-12*u)*Math.exp(-(((r-rr)/wd)**2)));}}
  Z*=1-0.8*s.upd*Math.exp(-((x-U[0]-0.2)**2+(z-U[1]-0.3)**2)/1.1);
  if(s.flk>0.05)for(let k=2;k<=6;k++){const d=2.4+1.3*k,cx=U[0]+FL[0]*d,cz=U[1]+FL[1]*d;Z=Math.max(Z,(30-3*k)*s.flk*Math.exp(-((x-cx)**2+(z-cz)**2)/0.45));}
  if(s.lm>0.05)Z=Math.max(Z,s.lm*50*Math.exp(-((x-s.lx-0.4)**2+(z-s.lz+0.3)**2)/1.1));
  if(s.t<20)Z=Math.max(Z,smooth(8,20,s.t)*45*Math.exp(-((x-U[0]-0.6)**2+(z-U[1]+0.4)**2)/1.4));
  return Math.min(Z,72);};
const radar=s=>{const W=radC.width,H=radC.height,d=radI.data;
  for(let k=0;k<H;k++)for(let i=0;i<W;i++){const x=-XW+(i+0.5)/W*2*XW,z=-ZW+(k+0.5)/H*2*ZW,Z=dbz(x,z,s),o=(k*W+i)*4;
    if(Z<15){d[o+3]=0;continue;}let c=DBZ[0][1];for(const q of DBZ)if(Z>=q[0])c=q[1];d[o]=c[0]*255;d[o+1]=c[1]*255;d[o+2]=c[2]*255;d[o+3]=215;}
  radC.getContext('2d').putImageData(radI,0,0);radT.needsUpdate=true;};

/* ---------- gust fronts and the mesocyclone at the ground ---------- */
const RGF=[[0.12,0.5],[-0.15,1.5],[-1.1,2.8],[-2.8,4.1],[-5,5.3],[-7.5,6.2]],FGF=[[0.3,0.45],[1.8,0.65],[4,0.35],[6.5,-0.5],[9.5,-1.8]];
const M4=new THREE.Matrix4(),Q4=new THREE.Quaternion(),E4=new THREE.Euler(),Vs=new THREE.Vector3(1,1,1),Vp=new THREE.Vector3();
const fronts=s=>{const a=gfL.geometry.attributes.position.array;let n=0,c=0;const y=0.06,on=s.t>40;
  const line=(P,sx,sz,tri,flip)=>{const Q=P.map(([x,z],i)=>{const f=i/(P.length-1);return [s.mx+x+sx*(1-f*0.6),s.mz+z+sz*(1-f*0.6)];}).filter(p=>Math.abs(p[0])<XW&&Math.abs(p[1])<ZW);
    for(let i=0;i+1<Q.length;i++){a[n++]=Q[i][0];a[n++]=y;a[n++]=Q[i][1];a[n++]=Q[i+1][0];a[n++]=y;a[n++]=Q[i+1][1];
      const L=Math.hypot(Q[i+1][0]-Q[i][0],Q[i+1][1]-Q[i][1]),m=Math.floor(L/0.9);
      for(let k=0;k<m&&c<60;k++){const f=(k+0.5)/m,x=lerp(Q[i][0],Q[i+1][0],f),z=lerp(Q[i][1],Q[i+1][1],f),ang=Math.atan2(-(Q[i+1][1]-Q[i][1]),Q[i+1][0]-Q[i][0])+(flip?Math.PI:0);
        Vp.set(x,y,z);Q4.setFromEuler(E4.set(0,ang,0));M4.compose(Vp,Q4,Vs);gfT.setMatrixAt(c++,M4);}}};
  if(on){line(RGF,0.7*s.rfd,0.35*s.rfd,true,true);line(FGF,0,0,true,false);}
  gfL.geometry.attributes.position.needsUpdate=true;gfL.geometry.setDrawRange(0,n/3);gfT.count=c;gfT.instanceMatrix.needsUpdate=true;
  mesoR.visible=s.meso>0.35&&s.t>35;mesoR.position.set(s.mx,0.08,s.mz);mesoR.rotation.y=s.t*0.3;
};
/* ---------- tracks on the ground: tornadoes and hail swath, in the frame of the ground ---------- */
const ribbon=(pts,y,col,op)=>{const n=pts.length,pos=new Float32Array(n*6),idx=[];
  for(let i=0;i<n;i++){const p=pts[i],q=pts[Math.min(n-1,i+1)],o=pts[Math.max(0,i-1)],dx=q[0]-o[0],dz=q[1]-o[1],l=Math.hypot(dx,dz)||1,w=p[2]/2;
    pos.set([p[0]+dz/l*w,y,p[1]-dx/l*w,p[0]-dz/l*w,y,p[1]+dx/l*w],i*6);if(i<n-1)idx.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);}
  const m=new THREE.Mesh(geoFrom(pos,idx),mBasic(col,op,{depthWrite:false}));m.frustumCulled=false;trkG.add(m);tag(m,'superzelle',true);return {m,T:pts.map(p=>p[3])};};
const tracks=s=>{trkG.position.x=-V*s.t;for(const r of RB){let k=0;while(k<r.T.length&&r.T[k]<=s.t)k++;r.m.geometry.setDrawRange(0,Math.max(0,k-1)*6);}};

const st=(t,de,en,dde,den)=>({t,h:EN?en:de,d:EN?den:dde});
const SUP={id:'sup',sky:['#1f4f8c','#6f9cc6','#efdcb6'],t:tt('Superzelle','Supercell'),km:KM,top:16,fib:[9,12.5],exr:[0.25,1.2],ex:0.5,v0:'sup',keep:['sgr'],flash:[0,0,0,0],
 layers:[[tt('Superzelle','Supercell'),[['scl',tt('Wolken und Niederschlag','Clouds and precipitation'),tt('Aufwind, Amboss, Wandwolke, Flankenlinie, Regen und Hagel','Updraught, anvil, wall cloud, flanking line, rain and hail'),'superzelle','#e4e9ee',true,true],
   ['stor',tt('Tornado','Tornado'),tt('Trichter und Trümmerwolke','Funnel and debris cloud'),'superzelle','#9aa1aa'],
   ['sflow',tt('Luftströmungen','Air flows'),tt('Einströmung, rotierender Aufwind, RFD und FFD','Inflow, rotating updraught, RFD and FFD'),'superzelle','#ff6b35'],
   ['sradar',tt('Radarbild','Radar image'),tt('Reflektivität in dBZ mit Hakenecho','Reflectivity in dBZ with hook echo'),'superzelle','#4cd964',false],
   ['sfront',tt('Böenfronten','Gust fronts'),tt('Abwinde am Boden und Mesozyklone','Downdraughts at the ground and mesocyclone'),'superzelle','#3a86ff',false],
   ['strk',tt('Spuren am Boden','Tracks on the ground'),tt('Tornadospur und Hagelstrich','Tornado track and hail swath'),'superzelle','#a0522d'],
   ['shag',tt('Hagelwachstum','Hail growth'),tt('Weg eines Hagelkorns im West–Ost-Schnitt','Path of a hailstone in the west–east section'),'hagel','#78909c',false]]],
  [tt('Grundlage','Basics'),[['sgr',tt('Gelände','Terrain'),tt('Farmland der Great Plains','Farmland of the Great Plains'),'superzelle','#9bbb59'],
   ['ssc',tt('Höhenskala FL und hPa','Altitude scale FL and hPa'),tt('ISA-Flugflächen bis FL450','ISA flight levels up to FL450'),'isa','#e9eef5'],
   ['labels',tt('Beschriftungen','Labels'),tt('Namen und Werte im Modell','Names and values in the model'),null,'#ffffff']]]],
 views:{
  sup:{t:tt('Übersicht','Overview'),c:[U[0]+2.5,4.6,U[1]-0.5],o:[9.5,2,17],topic:'superzelle',show:['scl','stor','sflow','sgr','ssc','labels']},
  'sup-tornado':{t:tt('Wandwolke und Tornado','Wall cloud and tornado'),ex:0.8,c:[M0[0]-0.1,0.5,M0[1]+0.6],o:[1.6,0.2,2.8],topic:'superzelle',show:['scl','stor','strk','sgr','labels']},
  'sup-radar':{t:tt('Radarbild','Radar image'),c:[0,0,0],o:[0,29*K,0.01],fit:0.3,topic:'superzelle',show:['sradar','sfront','stor','strk','sgr','labels']},
  'sup-schnitt':{t:tt('Schnitt durch den Aufwind','Section through the updraught'),ex:0.5,c:[U[0]+4,7,U[1]],o:[0,1.4,13],sec:['ns',U[1]],topic:'superzelle',show:['scl','sflow','shag','sgr','ssc','labels']},
  'sup-sat':{t:tt('Satellitenbild','Satellite view'),c:[0,0,0],o:[0,29*K,0.01],fit:0.3,topic:'superzelle',show:['scl','sgr','labels']}},
 secs:[['ns',tt('West–Ost-Schnitt durch den Aufwind, Blick nach Norden','West–east section through the updraught, looking north')],['we',tt('Nord–Süd-Schnitt durch den Aufwind, Blick nach Westen','North–south section through the updraught, looking west')]],
 secC:m=>m==='ns'?U[1]:U[0],
 shadow:()=>G?[[G,GB]]:[],
 tl:{t0:0,t1:150,def:76,rate:6,
  stages:[
   st(0,'Cumulus','Cumulus','Feuchtwarme Luft am Boden, darüber trockene Luft und starke Windscherung. Ein Cumulus durchbricht die Inversion.','Warm, moist air near the ground, dry air and strong wind shear above. A cumulus breaks through the inversion.'),
   st(15,'Cumulonimbus','Cumulonimbus','Erster Niederschlag. Der Aufwind kippt die waagrechten Wirbel der Windscherung in die Senkrechte und beginnt zu rotieren.','First precipitation. The updraught tilts the horizontal vortices of the wind shear upright and begins to rotate.'),
   st(25,'Zellteilung','Storm split','Die Zelle teilt sich. Bei nach rechts drehendem Wind wird die rechtsziehende Zelle mit zyklonaler Rotation stärker, die linksziehende stirbt.','The storm splits. With a veering wind the right-moving storm with cyclonic rotation grows stronger and the left mover dies.'),
   st(40,'Superzelle','Supercell','Rotierender Aufwind (Mesozyklone) bis 50 m/s, Overshooting Top, Amboss und Flankenlinie. Grosser Hagel und Starkregen im vorderseitigen Abwind (FFD).','Rotating updraught (mesocyclone) up to 50 m/s, overshooting top, anvil and flanking line. Large hail and heavy rain in the forward-flank downdraught (FFD).'),
   st(55,'Wandwolke','Wall cloud','Unter dem Aufwind senkt sich die Basis zur rotierenden Wandwolke: Der Aufwind saugt feuchte, regengekühlte Luft an, die tiefer kondensiert.','Under the updraught the base lowers into a rotating wall cloud: the updraught draws in moist, rain-cooled air that condenses lower down.'),
   st(63,'Rückseitiger Abwind','Rear-flank downdraught','Der RFD sinkt hinter der Mesozyklone ab und schlingt sich um sie: klarer Streifen und Hakenecho. Die Rotation am Boden verstärkt sich.','The RFD descends behind the mesocyclone and wraps around it: clear slot and hook echo. The rotation near the ground strengthens.'),
   st(69,'Tornadogenese','Tornadogenesis','Ein Staubwirbel am Boden, ein Trichter senkt sich aus der Wandwolke.','A dust whirl on the ground, a funnel lowers from the wall cloud.'),
   st(75,'Tornado','Tornado','Reifer Tornado am Ende des Hakenechos, etwa 200 m breit, EF3 mit bis 265 km/h. Trümmerwolke am Boden.','Mature tornado at the tip of the hook echo, about 200 m wide, EF3 with up to 265 km/h. Debris cloud at the ground.'),
   st(84,'Seilstadium','Rope stage','Der RFD umschliesst die Mesozyklone (Okklusion). Der Tornado wird dünn und schräg und löst sich auf.','The RFD wraps around the mesocyclone (occlusion). The tornado becomes thin and tilted and dissipates.'),
   st(96,'Zyklische Neubildung','Cyclic renewal','Weiter südöstlich entsteht an der RFD-Böenfront eine neue Mesozyklone, ein zweiter, schwächerer Tornado folgt.','A new mesocyclone forms further south-east on the RFD gust front, followed by a second, weaker tornado.'),
   st(120,'Abschwächung','Weakening','Kalte Abwinde unterlaufen den Aufwind, die Zufuhr warmer, feuchter Luft bricht ab.','Cold outflow undercuts the updraught and the supply of warm, moist air stops.'),
   st(150,'Auflösung','Dissipation','Der Aufwind ist zusammengebrochen. Übrig bleiben ein verwaister Amboss und leichter Regen.','The updraught has collapsed. An orphan anvil and light rain remain.')],
  apply(t){if(!PU)return;const s=sstate(t);clouds(s);tornado(s);fronts(s);tracks(s);labs(s);
    G.material.map.offset.x=(-XW+V*t-GX0)/GW;if(L.sradar.on)radar(s);else lastR=-99;},
  cap(t,i){const s=S0;let tor='';if(s.ts>0.2)tor=` · ${s.ts<0.35?(EN?'dust whirl':'Staubwirbel'):'Tornado EF'+efOf(s.kmh)}`;
    return `<b>${Math.round(t)} min · ${SUP.tl.stages[i].h}</b> ${EN?'Updraught':'Aufwind'} ${Math.round(50*s.upd)} m/s${s.hail>0.2?` · ${EN?'hail':'Hagel'} ${fmt(7*s.hail,0)} cm`:''}${tor}`;},
  when:t=>Math.round(t)+' min'},
 build(){
  seed=5151;
  CUG=[];for(let i=0;i<70;i++){const x=rr(-XW+0.8,XW-0.8),z=rr(-ZW+0.8,ZW-0.8);if(z<U[1]-2&&rnd()<0.6)continue;CUG.push([x,z,rnd(),rnd(),rnd(),rnd()]);}
  const g=L.scl.g;
  PU=pool(1400,g,'superzelle',[1,0],1);PO=pool(10,g,'superzelle',[1,0],1);PA=pool(600,g,'superzelle',[0.3,0,0,0.9],1);PM=pool(70,g,'superzelle',[1,0],1);
  PB=pool(160,g,'superzelle',[0.55,0],1);PF=pool(420,g,'superzelle',[1,0],1);PC=pool(80,g,'superzelle',[1,0,0,0.85],1);
  /* ground: farmland with section roads, centre pivots, a river and a small town, drawn once for the whole path of the storm */
  const PX=24,CW=2048,CH=544,cv=document.createElement('canvas');cv.width=CW;cv.height=CH;const c=cv.getContext('2d'),sq=0.64*PX;
  c.fillStyle='#9fa477';c.fillRect(0,0,CW,CH);
  const FC=['#c4b787','#b7a979','#97a46c','#859661','#8e7d62','#a59f80','#b1ab8a','#768d58'];
  for(let i=0;i*sq<CW;i++)for(let k=0;k*sq<CH;k++){const r=hsh(i*1.3,k*2.1);for(let q=0;q<4;q++){const r2=hsh(i*5.3+q,k*4.1);c.fillStyle=FC[Math.floor((r2<0.6?r:r2)*FC.length)];c.fillRect(i*sq+(q&1)*sq/2,k*sq+(q>>1)*sq/2,sq/2,sq/2);}
    if(hsh(i*3.1,k*1.7)<0.25){c.fillStyle=hsh(i,k*5)<0.5?'rgba(104,140,74,0.9)':'rgba(128,150,90,0.9)';c.beginPath();c.arc(i*sq+sq/2,k*sq+sq/2,sq*0.47,0,TAU);c.fill();}
    if(hsh(i*7.7,k*3.3)<0.06){c.fillStyle='#3f5f2c';c.fillRect(i*sq+1,k*sq+1,4,4);c.fillStyle='#eeeeee';c.fillRect(i*sq+2,k*sq+2,2,2);}}
  c.strokeStyle='rgba(200,194,178,0.6)';c.lineWidth=1;c.beginPath();for(let i=0;i*sq<CW;i++){c.moveTo(i*sq+0.5,0);c.lineTo(i*sq+0.5,CH);}for(let k=0;k*sq<CH;k++){c.moveTo(0,k*sq+0.5);c.lineTo(CW,k*sq+0.5);}c.stroke();
  c.strokeStyle='#8a877f';c.lineWidth=2;c.beginPath();for(let i=3;i*sq<CW;i+=6){c.moveTo(i*sq,0);c.lineTo(i*sq,CH);}c.moveTo(0,17*sq);c.lineTo(CW,17*sq);c.stroke();
  c.strokeStyle='#3f6a35';c.lineWidth=7;c.beginPath();for(let x=0;x<=CW;x+=8){const y=CH*0.3+40*Math.sin(x/170)+18*Math.sin(x/53);x?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();
  c.strokeStyle='#4f7fa8';c.lineWidth=2;c.stroke();
  {const tx=1520,ty=17*sq;c.fillStyle='#b8b4ab';c.fillRect(tx-30,ty-26,60,52);c.fillStyle='#8f8a80';for(let i=0;i<40;i++){const x=tx-28+hsh(i,1)*54,y=ty-24+hsh(i,2)*48;c.fillRect(x,y,4,3);}c.fillStyle='#4f6f3b';for(let i=0;i<20;i++)c.fillRect(tx-30+hsh(i,3)*60,ty-26+hsh(i,4)*52,3,3);}
  const tex=new THREE.CanvasTexture(cv);tex.minFilter=THREE.LinearFilter;tex.generateMipmaps=false;tex.wrapS=tex.wrapT=THREE.ClampToEdgeWrapping;
  GW=CW/PX;GX0=-XW-1;tex.repeat.set(2*XW/GW,2*ZW/(CH/PX));tex.offset.set((-XW-GX0)/GW,(CH/PX-2*ZW)/2/(CH/PX));
  {const geo=new THREE.PlaneGeometry(2*XW,2*ZW,140,94).rotateX(-Math.PI/2),n=geo.attributes.position.count;GB=new Float32Array(n*3).fill(1);geo.setAttribute('color',new THREE.BufferAttribute(GB.slice(),3));
   G=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:tex,vertexColors:true,clippingPlanes:DOMAIN}));L.sgr.g.add(G);tag(G,'superzelle');}
  sceneBase(L.sgr.g,'#3d3528');
  /* tornado funnel */
  {const pos=new Float32Array((NR+1)*(NS+1)*3),uv=new Float32Array((NR+1)*(NS+1)*2),idx=[];
   for(let i=0;i<=NR;i++)for(let j=0;j<=NS;j++){const o=(i*(NS+1)+j)*2;uv[o]=j/NS;uv[o+1]=i/NR;if(i<NR&&j<NS){const a=i*(NS+1)+j,b=a+NS+1;idx.push(a,b,a+1,b,b+1,a+1);}}
   tGeo=geoFrom(pos,idx);tGeo.setAttribute('uv',new THREE.BufferAttribute(uv,2));
   const tc2=document.createElement('canvas');tc2.width=64;tc2.height=8;const x=tc2.getContext('2d');for(let i=0;i<64;i++){const v=150+Math.round(60*hsh(i,0.5));x.fillStyle=`rgb(${v},${v+4},${v+10})`;x.fillRect(i,0,1,8);}
   tTex=new THREE.CanvasTexture(tc2);tTex.wrapS=THREE.RepeatWrapping;tTex.repeat.set(3,1);
   tMesh=new THREE.Mesh(tGeo,new THREE.MeshLambertMaterial({map:tTex,color:'#aab0b8',transparent:true,opacity:0.9,side:THREE.DoubleSide,clippingPlanes:DOMAIN}));tMesh.frustumCulled=false;tMesh.visible=false;L.stor.g.add(tMesh);tag(tMesh,'superzelle');}
  /* rain curtains: streaks that fade towards the cloud base */
  {const cv2=document.createElement('canvas');cv2.width=128;cv2.height=128;const x=cv2.getContext('2d');
   for(let i=0;i<160;i++){const px=hsh(i,0.7)*128,a=0.25+0.5*hsh(i,1.9);x.strokeStyle=`rgba(255,255,255,${a})`;x.lineWidth=1+hsh(i,2.3)*1.5;x.beginPath();x.moveTo(px,0);x.lineTo(px-3,128);x.stroke();}
   /* the column mask goes on its own canvas: destination-in with a small rectangle would clear the rest of the canvas */
   const mk=document.createElement('canvas');mk.width=128;mk.height=1;const mx=mk.getContext('2d');for(let i=0;i<128;i++){mx.fillStyle=`rgba(0,0,0,${0.35+0.65*(0.5+0.5*Math.sin(i/128*TAU*3+1.3*Math.sin(i/128*TAU*7)))})`;mx.fillRect(i,0,1,1);}
   x.globalCompositeOperation='destination-in';x.drawImage(mk,0,0,128,128);
   x.globalCompositeOperation='source-over';
   rTex=new THREE.CanvasTexture(cv2);rTex.wrapS=rTex.wrapT=THREE.RepeatWrapping;rTex.repeat.set(4,2);
   /* the curtain fades out towards its top (vertex alpha), so the rain comes out of the cloud and not out of a lid */
   const geo=new THREE.CylinderGeometry(1,1,1,28,10,true),P=geo.attributes.position,C=new Float32Array(P.count*4);
   for(let i=0;i<P.count;i++){const y=P.getY(i)+0.5;C.set([1,1,1,(1-smooth(0.45,1,y))*(0.55+0.45*smooth(0,0.08,y))],i*4);}
   geo.setAttribute('color',new THREE.BufferAttribute(C,4));
   for(let i=0;i<RCN;i++){const m=new THREE.Mesh(geo,mRain(rTex,'#b4bcc8',0.5));m.visible=false;m.renderOrder=2;L.scl.g.add(m);tag(m,'superzelle');RC.push(m);}}
  tSkirt=new THREE.Mesh(new THREE.CylinderGeometry(0.75,1,1,24,1,true),new THREE.MeshBasicMaterial({color:'#8a7563',transparent:true,opacity:0.5,depthWrite:false,side:THREE.DoubleSide,clippingPlanes:DOMAIN}));tSkirt.visible=false;L.stor.g.add(tSkirt);
  /* debris cloud and dust whirl */
  psys('stor',360,L.stor.g,p=>{p.a0=rnd()*TAU;p.rd=rr(0.04,0.5);p.h=rr(0,0.5);p.sp=rr(2,5);},(p,dt)=>{const s=S0;if(s.t<0)return;
    p.a0+=p.sp*dt/Math.max(0.08,p.rd);p.h+=dt*0.25*(1-p.h/0.6);if(p.h>0.55){p.h=rr(0,0.05);p.rd=rr(0.04,0.5);}
    const r=p.rd*(0.6+0.8*s.ts),cx=s.tx,cz=s.tz;p.x=cx+Math.cos(p.a0)*r;p.z=cz-Math.sin(p.a0)*r;p.y=p.h*(0.5+0.8*s.ts);
    p.tx=cx+Math.cos(p.a0-0.25)*r;p.tz=cz-Math.sin(p.a0-0.25)*r;p.ty=p.y;p.r=0.45;p.g=0.36;p.b=0.27;p.a=s.ts>0.12?0.9*smooth(0.12,0.4,s.ts)*(1-p.h*1.3):0;});
  /* hail falling in the core */
  psys('scl',260,L.scl.g,p=>{p.x0=rr(-0.8,0.8);p.z0=rr(-0.8,0.8);p.y=rr(0,6);},(p,dt)=>{const s=S0;if(s.t<0)return;p.y-=dt*4.5;if(p.y<0)p.y+=6;
    p.x=U[0]+1.2+p.x0;p.z=U[1]-1.1+p.z0;p.tx=p.x;p.tz=p.z;p.ty=p.y+0.35;p.r=p.g=p.b=1;p.a=s.hail>0.15?0.9*s.hail:0;});
  /* the air flows: inflow, rotating updraft, outflow into the anvil, RFD and FFD */
  const COL=[[1,0.82,0.25],[1,0.45,0.2],[0.95,0.97,1],[0.23,0.53,1],[0.4,0.85,1]];
  const spawn=(p,ph)=>{p.ph=ph;p.l=0;
    if(ph===0){p.x=U[0]+rr(2,13);p.z=U[1]+rr(0.5,9);p.y=rr(0.2,1);}
    else if(ph===3){p.x=U[0]-2.2+rr(-0.8,0.8);p.z=U[1]-0.2+rr(-1,1);p.y=rr(4,7);}
    else if(ph===4){const d=rr(0,6);p.x=U[0]+1.2+FD[0]*d+rr(-0.7,0.7);p.z=U[1]-1.1+FD[1]*d+rr(-0.7,0.7);p.y=rr(3,5);}};
  psys('sflow',1100,L.sflow.g,(p,init)=>{const q=rnd();spawn(p,q<0.5?0:q<0.75?3:4);if(init&&q>=0.5&&q<0.62){p.ph=1;p.y=rr(1.5,10);p.ar=rr(0.4,1.2);p.an=rnd()*TAU;}},
    (p,dt)=>{const s=S0;if(s.t<0)return;let vx=0,vz=0,vy=0;p.l+=dt;
      if(p.ph===0){const bx=s.mx+0.4,bz=s.mz,dx=bx-p.x,dz=bz-p.z,d=Math.hypot(dx,dz)||1,sw=Math.min(1.4,1.1/d);
        vx=dx/d*1.3;vz=dz/d*1.3;vx-=dz/d*sw;vz+=dx/d*sw;if(d<0.9){p.ph=1;p.ar=d;p.an=Math.atan2(-(p.z-s.mz),p.x-s.mx);}
        if(p.l>14)spawn(p,0);}
      else if(p.ph===1){vy=2.2+2.2*s.upd;p.an+=1.3*dt;p.ar=Math.min(1.5,p.ar+0.05*dt);const [lx,lz]=lean(p.y,s),cx=U[0]+lx,cz=U[1]+lz;
        const nx=cx+Math.cos(p.an)*p.ar,nz=cz-Math.sin(p.an)*p.ar;vx=(nx-p.x)/Math.max(dt,0.016);vz=(nz-p.z)/Math.max(dt,0.016);p.x=nx;p.z=nz;p.y+=vy*dt;
        if(p.y>s.top-0.6){p.ph=2;p.l=0;p.e=rr(-1,1);}}
      else if(p.ph===2){vx=AD[0]*2.4-AD[1]*p.e*0.5;vz=AD[1]*2.4+AD[0]*p.e*0.5;p.y=lerp(p.y,11-0.2*Math.abs(p.e),dt*2);if(p.l>8||Math.abs(p.x)>XW||Math.abs(p.z)>ZW)spawn(p,0);}
      else if(p.ph===3){if(p.y>0.25){vy=-2.4;vx=0.25;}else{const dx=p.x-s.mx,dz=p.z-s.mz,d=Math.hypot(dx,dz)||1;vx=dx/d*0.9+dz/d*1.1;vz=dz/d*0.9-dx/d*1.1;}if(p.l>5.5)spawn(p,3);}
      else{if(p.y>0.25){vy=-2.1;}else{const dx=p.x-(U[0]+2),dz=p.z-(U[1]-1.5),d=Math.hypot(dx,dz)||1;vx=dx/d*1.1;vz=dz/d*1.1;}if(p.l>5)spawn(p,4);}
      if(p.ph!==1){p.x+=vx*dt;p.z+=vz*dt;p.y=Math.max(0.15,p.y+vy*dt);}
      p.tx=p.x-vx*0.18;p.tz=p.z-vz*0.18;p.ty=p.y-vy*0.18;const C=COL[p.ph];p.r=C[0];p.g=C[1];p.b=C[2];
      p.a=0.9*(p.ph===0?smooth(0.2,0.5,s.upd):p.ph===1?s.upd:p.ph===2?s.ano:p.ph===3?s.rfd:s.prc)*(Math.abs(p.x)<XW&&Math.abs(p.z)<ZW?1:0);});
  /* radar */
  radC=document.createElement('canvas');radC.width=280;radC.height=188;radI=radC.getContext('2d').createImageData(280,188);
  radT=new THREE.CanvasTexture(radC);radT.minFilter=THREE.LinearFilter;radT.generateMipmaps=false;
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(2*XW,2*ZW).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:radT,transparent:true,depthWrite:false,clippingPlanes:DOMAIN}));m.position.y=0.15;L.sradar.g.add(m);tag(m,'superzelle',true);}
  /* gust fronts and mesocyclone */
  gfL=new THREE.LineSegments(geoFrom(new Float32Array(600)),mLine('#3a86ff',1));gfL.frustumCulled=false;L.sfront.g.add(gfL);
  gfT=new THREE.InstancedMesh(geoFrom([-0.2,0,0,0.2,0,0,0,0,0.36],[0,1,2]),mBasic('#3a86ff'),60);gfT.frustumCulled=false;L.sfront.g.add(gfT);tag(gfT,'superzelle');
  mesoR=new THREE.Group();{const ring=new THREE.Mesh(new THREE.TorusGeometry(1.0,0.06,6,48).rotateX(Math.PI/2),mBasic('#e4342f'));const head=new THREE.Mesh(new THREE.ConeGeometry(0.18,0.42,12).rotateZ(Math.PI/2),mBasic('#e4342f'));
    head.position.set(0,0,-1);mesoR.add(ring,head);}L.sfront.g.add(mesoR);
  /* tracks */
  trkG=new THREE.Group();L.strk.g.add(trkG);RB=[];
  {const hp=[];for(let t=35;t<=116;t+=1){const s=sstate(t);hp.push([U[0]+1.2+V*t,U[1]-1.1,2.4*s.hail+0.05,t]);}RB.push(ribbon(hp,0.03,'#f4f6f8',0.45));
   for(const [a,b,k] of [[69,91,1],[103,117,2]]){const p=[];for(let t=a;t<=b;t+=0.25){const s=sstate(t);if((k===1?s.tor:s.tor2)<0.2)continue;const x=k===1?s.t1x:s.t2x,z=k===1?s.t1z:s.t2z;p.push([x+V*t,z,0.06+0.12*(k===1?s.tor:s.tor2),t]);}if(p.length>1)RB.push(ribbon(p,0.05,'#6b4226',0.9));}}
  /* hail growth in the west–east section: zone of supercooled water between 0 °C and −40 °C, the path of one hailstone
     with growing stones, arrows and one stone that travels along it */
  {HGG=new THREE.Group();L.shag.g.add(HGG);const z=U[1]-0.012;
   for(const y of [H0,H40]){const lx=1.1*y/12,l=new THREE.Line(new THREE.BufferGeometry().setFromPoints([V3(U[0]+lx-2.4,y,z),V3(U[0]+lx+2.6,y,z)]),new THREE.LineDashedMaterial({color:'#bfe9ff',dashSize:0.18,gapSize:0.12,clippingPlanes:DOMAIN}));l.computeLineDistances();HGG.add(l);}
   HGD=new THREE.Group();HGG.add(HGD);
   HGt=new THREE.Mesh(new THREE.BufferGeometry(),mBasic('#9fdcff'));HGt.frustumCulled=false;HGD.add(HGt);tag(HGt,'hagel');
   HGs=new THREE.InstancedMesh(new THREE.SphereGeometry(1,16,10),mLam('#f4fbff',1,{emissive:'#6d879b'}),22);HGs.frustumCulled=false;HGD.add(HGs);tag(HGs,'hagel');
   const ag=geoFrom(new Float32Array([-0.1,-0.11,0,0.1,-0.11,0,0,0.15,0]),[0,1,2]);HGa=[0,1,2,3,4,5].map(()=>{const a=new THREE.Mesh(ag,mBasic('#9fdcff'));HGD.add(a);tag(a,'hagel');return a;});
   HGst=new THREE.Mesh(new THREE.SphereGeometry(1,20,12),mLam('#ffffff',1,{emissive:'#9cc0d8'}));HGst.frustumCulled=false;HGD.add(HGst);tag(HGst,'hagel');
   hgEX=EX;hgSet(EX);
   const hl=(t,x,y,pri,an)=>{const o=addLabel(t,[U[0]+x,y,U[1]-0.012],'shag','hagel',pri,'');o.vf=()=>sec.mode==='ns'&&S0.hail>0.3;if(an)o.an=an;return o;};
   hl('Hagelkeim',-1.6,3.45,1,'l');hl('Unterkühltes Wasser: Der Hagel wächst',1.68,6.6,1,'l');hl('Hagel fällt aus',1.62,2.2,1,'l');
   hl('0 °C',2.6+1.1*H0/12,H0,2,'l');hl('−40 °C: alles Wasser gefroren',2.6+1.1*H40/12,H40,2,'l');}
  S0.t=-1;
  /* labels */
  const lab=(k,t,l,pri,vf,cls)=>{const o=addLabel(t,[0,0,0],l,'superzelle',pri,cls||'');o.vf=vf;LB[k]=o;};
  lab('cu','Cumulus congestus','scl',1,()=>S0.t<14);lab('cb','Cumulonimbus','scl',1,()=>S0.t>=14&&S0.t<34);lab('ud','Rotierender Aufwind (Mesozyklone)','scl',1,()=>S0.t>=34&&S0.meso>0.5);
  lab('ot','Overshooting Top','scl',1,()=>S0.ot>0.4);lab('anv','Amboss','scl',1,()=>S0.ano>0.5);lab('mam','Mammatus','scl',2,()=>S0.ano>0.6&&S0.t>45);
  lab('flk','Flankenlinie','scl',1,()=>S0.flk>0.45);lab('wall','Wandwolke','scl',1,()=>S0.wall>0.45&&S0.ts<0.5);lab('tail','Schwanzwolke','scl',2,()=>S0.wall>0.6);
  lab('base','Regenfreie Basis','scl',2,()=>S0.upd>0.5&&S0.t>30&&S0.wall<0.45);lab('beav','Biberschwanz','scl',2,()=>S0.meso>0.6&&S0.prc>0.5);
  lab('rain','Starkregen','scl',1,()=>S0.prc>0.4);lab('hail','Hagel','scl',1,()=>S0.hail>0.4&&!(sec.mode==='ns'&&L.shag.on));lab('hfar','Hagel auch unter dem Amboss','scl',2,()=>S0.hail>0.5&&S0.ano>0.8);
  lab('slot','Klarer Streifen (RFD)','scl',2,()=>S0.rfd>0.6&&S0.wall>0.5);lab('lm','Linksziehende Zelle','scl',1,()=>S0.lm>0.4);
  lab('tor','Tornado','stor',1,()=>S0.ts>0.2);lab('deb','Trümmerwolke','stor',2,()=>S0.ts>0.55&&S0.tr<0.5);
  lab('in','Einströmung: warm und feucht','sflow',1,()=>S0.upd>0.3);lab('rfd','Rückseitiger Abwind (RFD)','sflow',1,()=>S0.rfd>0.4);
  lab('ffd','Vorderseitiger Abwind (FFD)','sflow',1,()=>S0.prc>0.5);lab('out','Ausfluss in den Amboss','sflow',2,()=>S0.ano>0.5);
  lab('gfr','Böenfront (RFD)','sfront',1,()=>S0.t>45&&S0.rfd>0.3);lab('gff','Böenfront (FFD)','sfront',1,()=>S0.t>45);lab('meso','Mesozyklone','sfront',1,()=>S0.meso>0.35&&S0.t>35);
  lab('hook','Hakenecho','sradar',1,()=>S0.rfd>0.5);lab('notch','Einströmkerbe','sradar',2,()=>S0.upd>0.6&&S0.t>35);lab('core','Kern über 60 dBZ','sradar',2,()=>S0.hail>0.6);
  lab('ttr','Tornadospur','strk',1,()=>S0.t>74);lab('hsw','Hagelstrich','strk',2,()=>S0.t>55);lab('dir','Zugrichtung','sgr',2,()=>true);
  this.scaleObj=sceneScale('ssc',[50,100,180,240,300,390,450],16,-XW+0.6,-ZW+0.6);
 },
 frame(dt,now){
  if(!G||S0.t<0)return;
  if(HGG){HGG.visible=sec.mode==='ns'&&S0.hail>0.3;if(HGG.visible&&L.shag.on){if(EX!==hgEX){hgEX=EX;hgSet(EX);}
    const u=anim?(now/1000%14)/14:0.8,r=0.05+0.019*hgDia(HGc.getUtoTmapping(u));HGst.position.copy(HGc.getPointAt(u));HGst.position.z=U[1]-0.004;HGst.scale.set(r,r,0.003);}}
  if(L.sradar.on&&S0.t!==lastR&&(!TL.play||now-lastRT>150)){radar(S0);lastR=S0.t;lastRT=now;}
  if(tMesh.visible&&anim)tTex.offset.x-=dt*1.6;
  if(anim&&rTex)rTex.offset.y+=dt*1.4;
  /* lightning in the core and the updraft */
  const f=this.flash;
  if(anim&&L.scl.on&&S0.prc>0.3){if(now>(this.nF||0)){const a=rnd();f[0]=U[0]+(a<0.5?1.2:0.2)+rr(-1,1);f[1]=rr(3,9);f[2]=U[1]+(a<0.5?-1.1:0)+rr(-1,1);this.fE=now+190;this.nF=now+500+rnd()*1500;}
    const left=(this.fE||0)-now;f[3]=left>0&&(left>120||left<70)?0.9:0;}else f[3]=0;
 }};
let GW=85,GX0=-17.8;
/* labels follow the storm */
const labs=s=>{const P=(k,x,y,z)=>LB[k].p.set(x,y,z),[lx,lz]=lean(8,s);
  P('cu',U[0],s.top+0.4,U[1]);P('cb',U[0]+lx,s.top+0.4,U[1]+lz);P('ud',U[0]+lx*0.6-1.6,6.5,U[1]+lz*0.6+1.2);P('ot',U[0]+lean(12,s)[0],13.6+0.8*s.ot,U[1]+lean(12,s)[1]);
  P('anv',U[0]+AD[0]*Math.min(12,s.anl*0.6+s.ans),11.9,U[1]+AD[1]*Math.min(12,s.anl*0.6+s.ans));P('mam',U[0]+AD[0]*9,8.8,U[1]+AD[1]*9);
  P('flk',U[0]+FL[0]*6,6.2,U[1]+FL[1]*6);P('wall',s.mx-0.4,0.5,s.mz+0.9);P('tail',s.mx+0.7,0.95,s.mz-2.3);P('base',U[0]-1,1.0,U[1]+1.9);P('beav',U[0]+6,1.7,U[1]-1.1);
  P('rain',U[0]+1.2+FD[0]*5,2.2,U[1]-1.1+FD[1]*5);P('hail',U[0]+1.4,3.2,U[1]-1.3);{const hd=Math.min(11,0.85*(s.anl*0.6+s.ans));P('hfar',U[0]+AD[0]*hd,6.2,U[1]+AD[1]*hd);}P('slot',s.mx-1.7,1.4,s.mz+0.6);P('lm',s.lx,s.lm*9+3,s.lz);
  P('tor',s.tx+0.25,0.42,s.tz+0.2);P('deb',s.tx-0.3,0.12,s.tz+0.5);
  P('in',U[0]+7,0.7,U[1]+4.5);P('rfd',U[0]-2.6,4.2,U[1]-0.3);P('ffd',U[0]+3.5,3.6,U[1]-3);P('out',U[0]+AD[0]*7,11.4,U[1]+AD[1]*7);
  P('gfr',s.mx-2.6,0.2,s.mz+4.3);P('gff',s.mx+5.5,0.2,s.mz+0.2);P('meso',s.mx,0.3,s.mz-1.25);
  P('hook',s.mx-2.2,0.25,s.mz+2.0);P('notch',U[0]+0.9,0.25,U[1]+1.2);P('core',U[0]+2.4,0.25,U[1]-2.2);
  P('ttr',21.2-V*s.t,0.12,M0[1]+0.75);P('hsw',U[0]+1.2-V*(s.t-35)/2,0.12,U[1]-1.1);P('dir',XW-3.5,0.2,ZW-1.2);
  {const o=LB.tor,t=s.ts<0.35?(EN?'Tornado: dust whirl':'Tornado: Staubwirbel'):s.tr>0.45?(EN?'Tornado: rope stage':'Tornado: Seilstadium'):`Tornado · EF${efOf(s.kmh)} · ${s.kmh} km/h`;if(o.el.textContent!==t){o.el.textContent=t;o.w=0;}}
  {const o=LB.dir,t=EN?'Direction of motion: east, 50 km/h →':'Zugrichtung: Ost, 50 km/h →';if(o.el.textContent!==t){o.el.textContent=t;o.w=0;}}
};
regScene(SUP);
}
