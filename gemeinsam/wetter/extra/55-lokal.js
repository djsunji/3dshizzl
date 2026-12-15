/* ---------- toolkit of the local-wind apps (Föhn, Bise, Mistral, Bora, Scirocco): real terrain, flow, clouds, stations with METAR ---------- */
/* An app takes it with "teile":["55-lokal"] in app.json; its 54-gelaende.js defines DEM (built by gemeinsam/wetter/daten/gelaende.js).
   Heights are in km, x to the east and z to the south in units of D.km km, as in the other scenes. */

/* projection of the scene */
function geoOf(D){const cs=Math.cos(D.lat0*Math.PI/180),kx=111.32*cs/D.km,kz=110.57/D.km;
  return {kx,kz,x:lo=>(lo-D.lon0)*kx,z:la=>(D.lat0-la)*kz,lon:x=>D.lon0+x/kx,lat:z=>D.lat0-z/kz};}

/* ---------- the terrain grid ---------- */
/* H: height of the ground in km (sea a little below 0, lakes a little below their level), G: surface the air meets (sea 0, lakes at their level),
   T: kind of cell (0 sea, 1 lake, 2 land), LK: lakes with their level, CD: distance from the coast in cells (positive on land, negative at sea) */
function demOf(D){
  const nx=D.nx,nz=D.nz,N=nx*nz,b=atob(D.d),st=D.step/1000,H=new Float32Array(N),G=new Float32Array(N),T=new Uint8Array(N);
  for(let i=0;i<N;i++){const v=b.charCodeAt(i);T[i]=v>1?2:v;H[i]=v>1?(v-2)*st:0;}
  const nb=[[1,0],[-1,0],[0,1],[0,-1]];
  /* lakes: each connected lake lies at the height of its lowest shore */
  const lid=new Int32Array(N).fill(-1),LK=[];
  for(let s=0;s<N;s++){if(T[s]!==1||lid[s]>=0)continue;const q=[s],id=LK.length,cells=[];lid[s]=id;let lo=1e9;
    while(q.length){const c=q.pop(),i=c%nx,k=(c-i)/nx;cells.push(c);
      for(const [di,dk] of nb){const ii=i+di,kk=k+dk;if(ii<0||kk<0||ii>=nx||kk>=nz)continue;const o=kk*nx+ii;
        if(T[o]===1){if(lid[o]<0){lid[o]=id;q.push(o);}}else if(T[o]===2)lo=Math.min(lo,H[o]);}}
    LK.push({lv:lo<1e8?lo:0,cells});}
  for(const l of LK)for(const c of l.cells){H[c]=l.lv-0.03;
    const i=c%nx,k=(c-i)/nx;for(let dk=-1;dk<=1;dk++)for(let di=-1;di<=1;di++){const ii=i+di,kk=k+dk;if(ii<0||kk<0||ii>=nx||kk>=nz)continue;const o=kk*nx+ii;if(T[o]===2&&H[o]<l.lv+0.012)H[o]=l.lv+0.012;}}
  /* distance from the coast (chamfer), then the sea floor falls away from the coast */
  const CD=new Float32Array(N),BIG=1e6;
  for(let i=0;i<N;i++)CD[i]=T[i]===0?-BIG:BIG;
  const pass=(sgn)=>{const f=(o,p,w)=>{if(sgn>0){if(T[o]!==0&&T[p]!==0&&CD[o]>CD[p]+w)CD[o]=CD[p]+w;}else if(T[o]===0&&T[p]===0&&CD[o]<CD[p]-w)CD[o]=CD[p]-w;};
    for(let k=0;k<nz;k++)for(let i=0;i<nx;i++){const o=k*nx+i;if(i)f(o,o-1,1);if(k){f(o,o-nx,1);if(i)f(o,o-nx-1,1.414);if(i<nx-1)f(o,o-nx+1,1.414);}}
    for(let k=nz-1;k>=0;k--)for(let i=nx-1;i>=0;i--){const o=k*nx+i;if(i<nx-1)f(o,o+1,1);if(k<nz-1){f(o,o+nx,1);if(i<nx-1)f(o,o+nx+1,1.414);if(i)f(o,o+nx-1,1.414);}}};
  for(let i=0;i<N;i++){if(T[i]===0){let c=false;for(const [di,dk] of nb){const ii=i%nx+di,kk=((i-i%nx)/nx)+dk;if(ii>=0&&kk>=0&&ii<nx&&kk<nz&&T[kk*nx+ii]!==0)c=true;}if(c)CD[i]=-0.5;}
    else{let c=false;for(const [di,dk] of nb){const ii=i%nx+di,kk=((i-i%nx)/nx)+dk;if(ii>=0&&kk>=0&&ii<nx&&kk<nz&&T[kk*nx+ii]===0)c=true;}if(c)CD[i]=0.5;}}
  pass(1);pass(-1);pass(1);pass(-1);
  for(let i=0;i<N;i++){if(T[i]===0){H[i]=-0.05-0.25*smooth(0,12,-CD[i]);G[i]=0;}else if(T[i]===1)G[i]=LK[lid[i]].lv;else G[i]=H[i];}
  const fx=x=>clamp((x+XW)/(2*XW)*(nx-1),0,nx-1.0001),fz=z=>clamp((z+ZW)/(2*ZW)*(nz-1),0,nz-1.0001);
  const bil=(A,x,z)=>{const u=fx(x),w=fz(z),i=Math.floor(u),k=Math.floor(w),a=u-i,c=w-k,o=k*nx+i;return (A[o]*(1-a)+A[o+1]*a)*(1-c)+(A[o+nx]*(1-a)+A[o+nx+1]*a)*c;};
  const box=(A,r)=>{const B=new Float32Array(N),C=new Float32Array(N);
    for(let k=0;k<nz;k++){let s=0;const o=k*nx;for(let i=-r;i<=r;i++)s+=A[o+clamp(i,0,nx-1)];for(let i=0;i<nx;i++){B[o+i]=s/(2*r+1);s+=A[o+Math.min(nx-1,i+r+1)]-A[o+Math.max(0,i-r)];}}
    for(let i=0;i<nx;i++){let s=0;for(let k=-r;k<=r;k++)s+=B[clamp(k,0,nz-1)*nx+i];for(let k=0;k<nz;k++){C[k*nx+i]=s/(2*r+1);s+=B[Math.min(nz-1,k+r+1)*nx+i]-B[Math.max(0,k-r)*nx+i];}}
    return C;};
  const SM={};
  const M={D,nx,nz,H,G,T,LK,lid,CD,cell:2*XW/(nx-1)*D.km,
    /* height of the ground (km) and of the surface the air meets (sea 0, lakes at their level) */
    hAt:(x,z)=>bil(H,x,z),gAt:(x,z)=>Math.max(0,bil(G,x,z)),
    /* kind of the nearest cell, share of land, distance from the coast in km (negative at sea) */
    kAt:(x,z)=>T[Math.round(fz(z))*nx+Math.round(fx(x))],
    cdAt:(x,z)=>bil(CD,x,z)*2*XW/(nx-1)*D.km,
    /* the surface smoothed over r cells (box filter, three times): for the flow over the mountains */
    sm(r){if(!SM[r]){let A=box(G,r);A=box(A,r);A=box(A,r);SM[r]=(x,z)=>bil(A,x,z);}return SM[r];},
    /* slope of the smoothed surface: o = [dh/dx, dh/dz] in km per km */
    grad(r,x,z,o){const f=M.sm(r),e=2*XW/(nx-1);o[0]=(f(x+e,z)-f(x-e,z))/(2*e*D.km);o[1]=(f(x,z+e)-f(x,z-e))/(2*e*D.km);return o;}};
  return M;
}

/* ---------- colours of the ground ---------- */
const LKC={farm:hexA('#a3b27a'),farm2:hexA('#86a062'),forest:hexA('#4f6a44'),alp:hexA('#97a06e'),rock:hexA('#8e8a83'),rock2:hexA('#6f6c69'),snow:hexA('#f1f4f8'),
  dry:hexA('#b8ad7d'),maquis:hexA('#7f8a55'),karst:hexA('#c2bcab'),sand:hexA('#dcc08a'),reg:hexA('#c49f6c'),desmt:hexA('#a78763'),city:hexA('#a39b92'),
  sea0:hexA('#0f3653'),sea1:hexA('#2b6f8f'),lake:hexA('#2d6684'),earth:hexA('#4d3b2c'),earth2:hexA('#2a2019')};
/* alpine and central European ground: fields, forest, alpine meadows, rock and snow above sn (km) */
function lkColAlp(c,h,sl,n,sn){mixC(c,LKC.farm,LKC.farm2,n);
  mixC(c,c,LKC.forest,smooth(0.55,0.9,h)*(1-smooth(1.7,2.1,h))*(0.55+0.45*smooth(0.12,0.35,sl))+0.5*smooth(0.25,0.55,sl)*(1-smooth(1.6,2,h)));
  mixC(c,c,LKC.alp,smooth(1.75,2.05,h)*(1-smooth(2.5,2.9,h)));
  mixC(c,c,n>0.5?LKC.rock:LKC.rock2,Math.max(smooth(2.35,2.9,h),smooth(0.6,1.1,sl)));
  if(sn!=null)mixC(c,c,LKC.snow,smooth(sn-0.12,sn+0.12,h+0.25*(n-0.5))*(1-0.75*smooth(0.75,1.4,sl)));return c;}
/* Mediterranean ground: dry plains, maquis, karst; sn snow line or null */
function lkColMed(c,h,sl,n,sn){mixC(c,LKC.dry,LKC.farm,0.35*n);
  mixC(c,c,LKC.maquis,smooth(0.12,0.4,h)*(1-smooth(1.3,1.8,h))*(0.5+0.5*n));
  mixC(c,c,LKC.forest,0.55*smooth(0.6,1,h)*(1-smooth(1.5,1.9,h))*smooth(0.15,0.4,sl));
  mixC(c,c,LKC.karst,Math.max(0.6*smooth(0.5,1.1,sl),smooth(1.4,2.0,h)));
  mixC(c,c,LKC.rock,smooth(2.2,2.8,h));
  if(sn!=null)mixC(c,c,LKC.snow,smooth(sn-0.15,sn+0.15,h+0.3*(n-0.5))*(1-0.7*smooth(0.75,1.4,sl)));return c;}
/* desert: sand seas, stony plains, bare mountains */
function lkColDes(c,h,sl,n){mixC(c,LKC.sand,LKC.reg,smooth(0.25,0.75,n));mixC(c,c,LKC.desmt,Math.max(smooth(0.5,1.2,h),smooth(0.25,0.6,sl)));return c;}

/* ---------- ground mesh: land with lakes, sea, cut sides ---------- */
/* opt.col(c,h,sl,x,z,n) colours the land (h km, sl slope, n noise 0..1); opt.sea(c,x,z,d) the sea (d km from the coast); opt.topic */
function demGround(parent,M,opt){
  const nx=M.nx,nz=M.nz,D=M.D,cc=[0,0,0];
  const lg=new THREE.PlaneGeometry(2*XW,2*ZW,nx-1,nz-1).rotateX(-Math.PI/2),p=lg.attributes.position,lb=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++)p.setY(i,M.H[i]);
  lg.computeVertexNormals();
  const e=2*XW/(nx-1),NV=new Float32Array(nx*nz),SL=new Float32Array(nx*nz);
  for(let k=0;k<nz;k++)for(let i=0;i<nx;i++){const o=k*nx+i,x=p.getX(o),z=p.getZ(o);
    SL[o]=Math.hypot((M.H[k*nx+Math.min(nx-1,i+1)]-M.H[k*nx+Math.max(0,i-1)])/(2*e*D.km),(M.H[Math.min(nz-1,k+1)*nx+i]-M.H[Math.max(0,k-1)*nx+i])/(2*e*D.km));
    NV[o]=clamp(0.5+0.9*(fbm(x*2.1+3.3,z*2.1+1.7)-0.5)+0.25*(vn(x*9,z*9)-0.5),0,1);}
  for(let o=0;o<nx*nz;o++){const T=M.T[o];
    if(T===1)mixC(cc,LKC.lake,LKC.lake,0);else if(T===0)mixC(cc,LKC.sea0,LKC.sea0,0);else opt.col(cc,M.H[o],SL[o],p.getX(o),p.getZ(o),NV[o]);
    lb[o*3]=cc[0];lb[o*3+1]=cc[1];lb[o*3+2]=cc[2];}
  lg.setAttribute('color',new THREE.BufferAttribute(lb.slice(),3));
  const land=new THREE.Mesh(lg,new THREE.MeshLambertMaterial({vertexColors:true,clippingPlanes:DOMAIN}));parent.add(land);
  /* sea at 0 km: coarser, coloured by the distance from the coast */
  const sx=Math.round(nx/2),sz=Math.round(nz/2),sg=new THREE.PlaneGeometry(2*XW,2*ZW,sx,sz).rotateX(-Math.PI/2),q=sg.attributes.position,sb=new Float32Array(q.count*3);
  for(let i=0;i<q.count;i++){const x=q.getX(i),z=q.getZ(i),d=M.cdAt(x,z);if(opt.sea)opt.sea(cc,x,z,d);else{mixC(cc,LKC.sea1,LKC.sea0,smooth(-25,-2,-d)*0.9+0.1);const n=0.94+0.1*vn(x*1.9,z*1.9);cc[0]*=n;cc[1]*=n;cc[2]*=n;}sb[i*3]=cc[0];sb[i*3+1]=cc[1];sb[i*3+2]=cc[2];}
  sg.setAttribute('color',new THREE.BufferAttribute(sb.slice(),3));
  const sea=new THREE.Mesh(sg,new THREE.MeshPhongMaterial({vertexColors:true,shininess:45,specular:0x2b4a66,clippingPlanes:DOMAIN}));sea.visible=M.T.some(t=>t===0);parent.add(sea);
  /* lakes: a quad at the level of each lake over its cells and their neighbours; the shore is where the land rises above it */
  {const P=[],C=[];for(const l of M.LK){const y=l.lv;for(const c of l.cells){const i=c%nx,k=(c-i)/nx,x0=-XW+(i-1.2)*e,x1=-XW+(i+1.2)*e,z0=-ZW+(k-1.2)*2*ZW/(nz-1),z1=-ZW+(k+1.2)*2*ZW/(nz-1);
      P.push(x0,y,z0,x0,y,z1,x1,y,z0,x1,y,z0,x0,y,z1,x1,y,z1);for(let j=0;j<6;j++)C.push(LKC.lake[0]*1.05,LKC.lake[1]*1.05,LKC.lake[2]*1.05);}}
   if(P.length){const lgm=geoFrom(P,null,C);lgm.computeVertexNormals();const m=new THREE.Mesh(lgm,new THREE.MeshPhongMaterial({vertexColors:true,shininess:60,specular:0x3a5a78,clippingPlanes:DOMAIN}));parent.add(m);if(opt.topic)tag(m,opt.topic);}}
  /* the four cut sides of the block */
  {const P=[],C=[],side=(pts)=>{for(let j=0;j<pts.length-1;j++){const [xa,za,ha]=pts[j],[xb,zb,hb]=pts[j+1],ta=Math.max(ha,0),tb=Math.max(hb,0),B=-0.5;
      const ca=ha>0?LKC.earth:LKC.sea0,cb=hb>0?LKC.earth:LKC.sea0;P.push(xa,B,za,xb,B,zb,xa,ta,za,xa,ta,za,xb,B,zb,xb,tb,zb);
      C.push(...LKC.earth2,...LKC.earth2,...ca,...ca,...LKC.earth2,...cb);}};
   const edge=(f,n)=>{const a=[];for(let j=0;j<n;j++)a.push(f(j));return a;};
   side(edge(i=>[-XW+i*e,-ZW,M.H[i]],nx));side(edge(i=>[XW-i*e,ZW,M.H[(nz-1)*nx+nx-1-i]],nx));
   side(edge(k=>[XW,-ZW+k*2*ZW/(nz-1),M.H[k*nx+nx-1]],nz));side(edge(k=>[-XW,ZW-k*2*ZW/(nz-1),M.H[(nz-1-k)*nx]],nz));
   parent.add(new THREE.Mesh(geoFrom(P,null,C),new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,clippingPlanes:DOMAIN})));}
  const base=sceneBase(parent,'#1d1712');base.scale.y=0.05;base.position.y=-0.505;
  if(opt.topic){tag(land,opt.topic);tag(sea,opt.topic);}
  const G={land,sea,lb,sb,lb0:lb.slice(),sb0:sb.slice()};
  /* foam on the sea: f(x,z) 0..1, broad streaks along the wind direction a (radians, 0 = east, clockwise towards the south); the sea mesh is coarse, so no fine detail */
  const FN=new Float32Array(q.count);for(let i=0;i<q.count;i++)FN[i]=hsh(q.getX(i)*3.1,q.getZ(i)*2.7);
  G.foam=(f,a)=>{const B=G.sb,ca=Math.cos(a||0),sa=Math.sin(a||0),W=hexA('#e6eef5');
    for(let i=0;i<q.count;i++){const o=i*3;B[o]=G.sb0[o];B[o+1]=G.sb0[o+1];B[o+2]=G.sb0[o+2];const x=q.getX(i),z=q.getZ(i);if(M.cdAt(x,z)>-0.5)continue;
      const k=f(x,z);if(k<0.02)continue;const s=vn((x*ca+z*sa)*0.35+7,(-x*sa+z*ca)*1.1),w=k*(0.35+0.65*smooth(0.3,0.8,s))*0.55;
      B[o]+=(W[0]-B[o])*w;B[o+1]+=(W[1]-B[o+1])*w;B[o+2]+=(W[2]-B[o+2])*w;}
    reshade(G.sea,G.sb);};
  /* the land colours again, e.g. with more or less snow */
  G.recolour=(col)=>{const B=G.lb;for(let o=0;o<nx*nz;o++){if(M.T[o]!==2)continue;col(cc,M.H[o],SL[o],p.getX(o),p.getZ(o),NV[o]);B[o*3]=cc[0];B[o*3+1]=cc[1];B[o*3+2]=cc[2];}
    G.lb0=B.slice();reshade(G.land,B);};
  return G;
}

/* ---------- wind particles ---------- */
/* colours by speed in knots */
const KTC=[[0,[0.42,0.66,1]],[10,[0.55,0.8,1]],[20,[0.93,0.96,1]],[30,[1,0.9,0.4]],[45,[1,0.6,0.22]],[60,[1,0.3,0.25]],[80,[0.95,0.25,0.75]]];
function ktCol(kt,o){let i=1;while(i<KTC.length-1&&kt>KTC[i][0])i++;const a=KTC[i-1],b=KTC[i];return mixC(o,a[1],b[1],clamp((kt-a[0])/(b[0]-a[0]),0,1));}
const ktCss=kt=>{const c=ktCol(kt,[0,0,0]);return `rgb(${Math.round(c[0]*255)},${Math.round(c[1]*255)},${Math.round(c[2]*255)})`;};
/* F.init(p) places a particle (x, z and its level lv), F.vel(p,o) gives its wind in m/s (o[0] east, o[1] south), F.y(p) its height in km,
   F.a(p) an optional factor for its opacity; F.k km per second for 1 m/s (how fast it moves on the screen).
   In a cross-section new particles start in the slab just behind the cut (F.slab units deep). */
function flowSys(layer,n,parent,F){
  const w=[0,0],c=[0,0,0],q={x:0,z:0,lv:0},k=(F.k||1)/SCE[F.s].km,tl=F.tail||0.32;
  const spawn=(p,first)=>{
    if(sec.mode!=='off'&&SCN===F.s){const G=secSeg(),D=F.slab||0.8;let s=rr(G.s0,G.s1),b=rr(0.05,D);
      p.x=G.ox+s*G.r[0]-G.e[0]*b;p.z=G.oz+s*G.r[1]-G.e[1]*b;p.sec=1;}else{p.x=rr(-XW,XW);p.z=rr(-ZW,ZW);p.sec=0;}
    F.init(p);p.l=first?rr(0.2,6):rr(2.5,6.5);p.age=0;};
  return psys(layer,n,parent,p=>spawn(p,true),(p,dt)=>{
    p.l-=dt;p.age+=dt;
    if(p.l<0||Math.abs(p.x)>XW||Math.abs(p.z)>ZW||(sec.mode!=='off')!==!!p.sec||(p.sec&&(p.x*sec.e[0]+p.z*sec.e[1]<sec.c-(F.slab||0.8)-0.3||p.x*sec.e[0]+p.z*sec.e[1]>sec.c+0.05)))spawn(p,false);
    F.vel(p,w);const sp=Math.hypot(w[0],w[1]);p.x+=w[0]*k*dt;p.z+=w[1]*k*dt;p.y=F.y(p);
    q.x=p.x-w[0]*k*tl;q.z=p.z-w[1]*k*tl;q.lv=p.lv;q.tag=p.tag;p.tx=q.x;p.tz=q.z;p.ty=F.y(q);
    ktCol(sp*1.944,c);p.r=c[0];p.g=c[1];p.b=c[2];p.a=Math.min(1,p.l,p.age*2)*(F.a?F.a(p,sp):1)*(0.45+0.55*smooth(2,8,sp));});
}

/* ---------- cloud helpers (pools from 52-szenen.js) ---------- */
/* a cumulus tower from b0 to top (km), radius r (units) */
function lkTower(P,x,z,b0,top,r,dx,dz){const n=Math.max(1,Math.round((top-b0)/0.38));
  for(let i=0;i<=n;i++){const k=i/n,y=b0+0.15+(top-b0-0.35)*k,rk=r*(1.1-0.35*k)*(0.85+0.3*hsh(x*7.1+i,z*5.3));P.add(x+(dx||0)*k,y,z+(dz||0)*k,rk,Math.min(0.32,(top-b0)/(n+1)+0.08),rk,0.62+0.38*k,0);}}
/* a lenticular cloud: a pile of smooth lenses, long axis across the wind (rot), len and wid half sizes in units */
function lkLens(P,x,z,y,len,wid,n,rot,th){for(let i=0;i<n;i++){const k=1-0.2*i;P.add(x+0.04*i,y+i*(th||0.2),z,len*k,0.06+0.02*hsh(x+i,z),wid*k,0.97+0.03*i,rot);}}

/* ---------- precipitation ---------- */
/* streaks from the sources SRC ([x, z, radius in units, top in km]) to the ground; snow above fz() km, wind drift from drift(x,z,o) in m/s */
function lkPrecip(layer,n,parent,SRC,gAt,fz,drift,s){
  const w=[0,0];
  return psys(layer,n,parent,p=>{p.k=-1;p.y=-1;p.gy=0;p.a=0;},(p,dt)=>{
    if(p.k<0||p.k>=SRC.length||p.y<p.gy){if(!SRC.length){p.a=0;return;}p.k=Math.floor(rnd()*SRC.length);const Q=SRC[p.k],a=rnd()*6.2832,r=Math.sqrt(rnd())*Q[2];
      p.x=Q[0]+Math.cos(a)*r;p.z=Q[1]+Math.sin(a)*r;p.gy=gAt(p.x,p.z);p.y=lerp(p.gy,Math.max(p.gy+0.3,Q[3]),rr(0.2,1));}
    const sn=p.y>fz(p.x,p.z),v=sn?0.9:3.2;if(drift)drift(p.x,p.z,w);else w[0]=w[1]=0;
    const k=(sn?0.018:0.008)*(s||1);p.x+=w[0]*k*dt;p.z+=w[1]*k*dt;p.y-=dt*v;
    p.tx=p.x-w[0]*k*0.1;p.tz=p.z-w[1]*k*0.1;p.ty=p.y+(sn?0.07:0.3);
    if(sn){p.r=p.g=p.b=0.97;p.a=0.85;}else{p.r=0.62;p.g=0.76;p.b=0.95;p.a=0.7;}});
}

/* ---------- haze of dust or smoke: translucent puffs that stay out of the cloud volume ---------- */
function lkHaze(n,parent,color,op,topic){
  /* soft edges: the haze thins out towards the rim of each puff, so that the puffs blend into one another instead of showing as discs */
  const mat=new THREE.MeshLambertMaterial({color,transparent:true,opacity:op,depthWrite:false,clippingPlanes:DOMAIN,emissive:new THREE.Color(color).multiplyScalar(0.35)});
  mat.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\n\t{float nv=clamp(abs(dot(normalize(vNormal),normalize(vViewPosition))),0.0,1.0);gl_FragColor.a*=nv*nv;}');};
  const m=new THREE.InstancedMesh(puffGeo,mat,n);
  m.frustumCulled=false;m.instanceMatrix.array.fill(0);parent.add(m);if(topic)tag(m,topic,true);
  const A=m.instanceMatrix.array;let i=0;
  return {m,begin(){i=0;},add(x,y,z,a,b,c,rot){if(i>=n)return;const o=i*16,cs=Math.cos(rot||0),sn=Math.sin(rot||0);i++;
      A[o]=a*cs;A[o+1]=0;A[o+2]=-a*sn;A[o+3]=0;A[o+4]=0;A[o+5]=b;A[o+6]=0;A[o+7]=0;A[o+8]=c*sn;A[o+9]=0;A[o+10]=c*cs;A[o+11]=0;A[o+12]=x;A[o+13]=y;A[o+14]=z;A[o+15]=1;},
    end(){A.fill(0,i*16);m.instanceMatrix.needsUpdate=true;},get count(){return i;}};
}

/* ---------- isobars: marching squares over a coarse grid ---------- */
function lkIso(parent,gn,col,op){
  const nx=gn[0],nz=gn[1],gx=i=>-XW+2*XW*i/nx,gz=k=>-ZW+2*ZW*k/nz,F=new Float32Array((nx+1)*(nz+1));
  const line=new THREE.LineSegments(geoFrom(new Float32Array(120000)),mLine(col||'#f4f8ff',op||0.85));line.frustumCulled=false;parent.add(line);
  return {line,F,
    /* pf(x,z) pressure in hPa, levels from lo to hi every st hPa, yOf(x,z) height of the line; bold: every b-th level brighter is not needed in 3D */
    update(pf,lo,hi,st,yOf){
      for(let k=0;k<=nz;k++)for(let i=0;i<=nx;i++)F[k*(nx+1)+i]=pf(gx(i),gz(k));
      const out=line.geometry.attributes.position.array;let n=0;
      for(let lev=lo;lev<=hi+1e-6;lev+=st)for(let k=0;k<nz;k++)for(let i=0;i<nx;i++){const o=k*(nx+1)+i,a=F[o],b=F[o+1],c=F[o+nx+2],d=F[o+nx+1];
        const s=(a>lev?1:0)|(b>lev?2:0)|(c>lev?4:0)|(d>lev?8:0);if(s===0||s===15)continue;
        const P=[],e=(fp,fq,x0,z0,x1,z1)=>{const u=(lev-fp)/(fq-fp);P.push(lerp(x0,x1,u),lerp(z0,z1,u));};
        const x0=gx(i),x1=gx(i+1),z0=gz(k),z1=gz(k+1);
        if((s&1)!==((s>>1)&1))e(a,b,x0,z0,x1,z0);if(((s>>1)&1)!==((s>>2)&1))e(b,c,x1,z0,x1,z1);if(((s>>2)&1)!==((s>>3)&1))e(c,d,x1,z1,x0,z1);if(((s>>3)&1)!==(s&1))e(d,a,x0,z1,x0,z0);
        for(let j=0;j+3<P.length;j+=4){if(n+6>out.length)break;out[n++]=P[j];out[n++]=yOf(P[j],P[j+1]);out[n++]=P[j+1];out[n++]=P[j+2];out[n++]=yOf(P[j+2],P[j+3]);out[n++]=P[j+3];}}
      line.geometry.attributes.position.needsUpdate=true;line.geometry.setDrawRange(0,n/3);}};
}

/* ---------- in a cross-section: the cut face of the terrain and lines of the flow ---------- */
function lkCurtain(parent,M,topic){
  const N=420,idx=[];
  for(let i=0;i<N;i++){const a=i*2,b=a+1,c=a+2,d=a+3;idx.push(a,c,b,b,c,d);}
  const g=geoFrom(new Float32Array((N+1)*6),idx,new Float32Array((N+1)*6)),pos=g.attributes.position.array,col=g.attributes.color.array,m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}));m.visible=false;m.frustumCulled=false;parent.add(m);if(topic)tag(m,topic);
  return {m,update(){if(sec.mode==='off'){m.visible=false;return;}const G=secSeg(),c=sec.c-0.004;m.visible=true;
    for(let i=0;i<=N;i++){const s=G.s0+(G.s1-G.s0)*i/N,x=G.ox+s*G.r[0]-G.e[0]*0.004,z=G.oz+s*G.r[1]-G.e[1]*0.004,h=M.hAt(x,z),t=M.kAt(x,z),top=t===2?h:Math.max(h,t===1?M.gAt(x,z):0),o=i*6;
      pos[o]=x;pos[o+1]=-0.5;pos[o+2]=z;pos[o+3]=x;pos[o+4]=top;pos[o+5]=z;
      const C=t===2?LKC.earth:t===1?LKC.lake:LKC.sea0;col[o]=LKC.earth2[0];col[o+1]=LKC.earth2[1];col[o+2]=LKC.earth2[2];col[o+3]=C[0];col[o+4]=C[1];col[o+5]=C[2];}
    void c;g.attributes.position.needsUpdate=true;g.attributes.color.needsUpdate=true;g.computeBoundingSphere();}};
}
/* lines of the flow on the cut (isentropes): yOf(x,z,lv) for each level in lv */
function lkSecLines(parent,lv,yOf,col,op){
  const N=300,g=geoFrom(new Float32Array(lv.length*N*6)),pos=g.attributes.position.array,m=new THREE.LineSegments(g,mLine(col||'#ffe9a8',op||0.9));m.frustumCulled=false;m.visible=false;parent.add(m);
  return {m,update(){if(sec.mode==='off'){m.visible=false;return;}m.visible=true;const G=secSeg();let n=0;
    for(const l of lv){let px=0,py=0,pz=0;for(let i=0;i<=N;i++){const s=G.s0+(G.s1-G.s0)*i/N,x=G.ox+s*G.r[0]-G.e[0]*0.012,z=G.oz+s*G.r[1]-G.e[1]*0.012,y=yOf(x,z,l);
      if(i){pos[n++]=px;pos[n++]=py;pos[n++]=pz;pos[n++]=x;pos[n++]=y;pos[n++]=z;}px=x;py=y;pz=z;}}
    g.attributes.position.needsUpdate=true;g.setDrawRange(0,n/3);}};
}

/* ---------- stations: pins, labels and wind arrows ---------- */
/* list: [code ('' if none), name, lon, lat, elevation m]; returns [{id,n,nm (name shown, English where LBL_EN has it),x,z,y,lab}] */
function lkStations(layer,topic,list,geo,M){
  const pin=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05,0.05,0.22,10),mLam('#ffffff'),list.length),M4=new THREE.Matrix4(),out=[];
  list.forEach(([id,n,lo,la,el],i)=>{const x=geo.x(lo),z=geo.z(la),y=Math.max(M.gAt(x,z),el/1000);M4.makeTranslation(x,y+0.11,z);pin.setMatrixAt(i,M4);
    const nm=EN&&LBL_EN[n]!=null?LBL_EN[n]:n,lab=addLabel(id?`${n} · ${id}`:n,[x,y+0.32,z],layer,topic,id?1:2,'v');if(id)lab.el.textContent=`${nm} · ${id}`;out.push({id,n,nm,x,z,y,el,lab,i});});
  pin.frustumCulled=false;L[layer].g.add(pin);tag(pin,topic);
  /* wind arrows lying on the ground: an arrow 1 unit long pointing east, turned and scaled */
  const sh=new THREE.Shape();sh.moveTo(-0.5,-0.05);sh.lineTo(0.18,-0.05);sh.lineTo(0.18,-0.14);sh.lineTo(0.5,0);sh.lineTo(0.18,0.14);sh.lineTo(0.18,0.05);sh.lineTo(-0.5,0.05);sh.closePath();
  const ag=new THREE.ShapeGeometry(sh).rotateX(-Math.PI/2),arr=new THREE.InstancedMesh(ag,mBasic('#ffffff',1,{polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),list.length);
  arr.frustumCulled=false;L[layer].g.add(arr);tag(arr,topic);const C=new THREE.Color(),q=new THREE.Quaternion(),Y=V3(0,1,0),S=V3(1,1,1),P=V3(0,0,0),c3=[0,0,0];
  for(let i=0;i<list.length;i++)arr.setColorAt(i,C.set(0xffffff));
  /* dir: where the wind comes from (degrees), kt: speed in knots */
  out.wind=(i,dir,kt)=>{const st=out[i],a=(dir+180)*Math.PI/180,ux=Math.sin(a),uz=-Math.cos(a),len=kt<1?0:0.35+Math.min(1.6,kt/30);
    q.setFromAxisAngle(Y,-Math.atan2(uz,ux));S.set(len,1,Math.max(0.6,len*0.8));P.set(st.x-ux*len*0.5,st.y+0.04,st.z-uz*len*0.5);M4.compose(P,q,S);arr.setMatrixAt(i,M4);
    ktCol(kt,c3);arr.setColorAt(i,C.setRGB(c3[0],c3[1],c3[2]));arr.instanceMatrix.needsUpdate=true;arr.instanceColor.needsUpdate=true;};
  out.pin=pin;out.arr=arr;return out;
}

/* ---------- METAR ---------- */
/* o: {id, day, h (UTC hours, decimal), dir, kt, g, vrb, vis (m), wx, cl:[[cover, ft, 'CB'|'TCU'|'']], T, Td, Q, rmk} */
function lkMetar(o){
  const p2=v=>String(v).padStart(2,'0'),mi=Math.round(o.h*60),hh=Math.floor(mi/60)%24,dd=o.day+Math.floor(mi/1440),mm=mi%60<30?20:50;
  let w;const kt=Math.round(o.kt);
  if(kt<3)w=kt<1?'00000KT':`VRB${p2(kt)}KT`;else{const d=Math.round(((o.dir%360)+360)%360/10)*10||360;w=(o.vrb?'VRB':String(d).padStart(3,'0'))+p2(kt)+(o.g&&o.g-kt>=10?'G'+p2(Math.round(o.g)):'')+'KT';}
  const vis=o.vis>=9999?'9999':o.vis<800?String(Math.max(0,Math.round(o.vis/50)*50)).padStart(4,'0'):o.vis<5000?String(Math.round(o.vis/100)*100).padStart(4,'0'):String(Math.round(o.vis/1000)*1000).padStart(4,'0');
  const cl=(o.cl||[]).filter(c=>c&&c[0]).map(c=>c[0]+String(Math.max(1,Math.round(c[1]/100))).padStart(3,'0')+(c[2]||''));
  const tC=v=>{const r=Math.round(v);return (r<0?'M':'')+p2(Math.abs(r));};
  const cavok=o.vis>=9999&&!o.wx&&!(o.cl||[]).some(c=>c&&c[0]&&(c[1]<5000||c[2]));
  return `${o.id} ${p2(dd)}${p2(hh)}${p2(mm)}Z ${w} `+(cavok?'CAVOK':`${vis}${o.wx?' '+o.wx:''} ${cl.length?cl.join(' '):'NSC'}`)+` ${tC(o.T)}/${tC(Math.min(o.T,o.Td))} Q${String(Math.round(o.Q)).padStart(4,'0')}${o.rmk?' '+o.rmk:''}`;
}
/* a box on the stage with the METAR of the moment; it shows while the layer lay of the scene is on */
const lkMBox=(()=>{let el=null,ls=null,on=window.innerWidth>700;
  const mk=()=>{el=document.createElement('div');el.className='metar';el.hidden=true;
    el.innerHTML=`<button type="button" class="mtb" aria-expanded="${on}">METAR</button><div class="mtl" aria-live="off"></div>`;stage.appendChild(el);ls=el.querySelector('.mtl');ls.hidden=!on;
    el.querySelector('.mtb').addEventListener('click',e=>{e.stopPropagation();on=!on;ls.hidden=!on;e.currentTarget.setAttribute('aria-expanded',on);calcUIR();});
    new ResizeObserver(()=>calcUIR()).observe(el);
    const st=document.createElement('style');st.textContent=`.metar{position:absolute;left:12px;top:12px;z-index:2;max-width:min(520px,calc(100% - 24px));color:#fff;font:12px/1.35 "B612 Mono",ui-monospace,Menlo,Consolas,monospace}
.metar .mtb{font:700 11px/1 var(--ar-font,inherit);letter-spacing:.06em;color:#fff;background:rgba(6,16,30,.82);border:1px solid rgba(255,255,255,.35);border-radius:14px;padding:6px 10px;cursor:pointer}
.metar .mtl{margin-top:6px;background:rgba(6,16,30,.78);border:1px solid rgba(255,255,255,.22);border-radius:8px;padding:6px 9px;max-height:40vh;overflow:auto}
.metar .mtl div{white-space:nowrap}.metar .mtl b{color:#ffd23f;font-weight:700}.metar .mtl i{font-style:normal;color:#9fd0ff}
@media (max-width:700px){.metar{font-size:10.5px;left:8px;top:8px}.metar .mtl div{white-space:normal}}
.metar.bl{top:auto;bottom:calc(var(--vtop,62px) + 74px)}.metar.br{left:auto;right:12px}.stage:not(.hascyc) .metar.bl{bottom:calc(var(--vtop,62px) + 10px)}body.bare .stage.hascyc .metar.bl{bottom:calc(var(--vtop,62px) + 128px)}
@media (max-width:820px){.metar.bl{bottom:calc(var(--vtop,52px) + 64px)}body.bare .stage.hascyc .metar.bl{bottom:calc(var(--vtop,52px) + 116px)}}`;document.head.appendChild(st);};
  /* a view can move the box with mb:'bl' (bottom left, above the timeline), e.g. a map whose north edge it would cover, or mb:'br' (bottom right) */
  return {set(lines,show){if(!el)mk();el.hidden=!show;if(!show)return;const V=VIEWS[curView],mb=V&&V.mb,bl=mb==='bl'||mb==='br',br=mb==='br';if(el.classList.contains('bl')!==bl||el.classList.contains('br')!==br){el.classList.toggle('bl',bl);el.classList.toggle('br',br);calcUIR();}const h=lines.map(t=>`<div><b>${t.slice(0,4)}</b>${t.slice(4).replace(/ (CAVOK|NOSIG|BECMG|TEMPO)/g,' <i>$1</i>')}</div>`).join('');if(ls.innerHTML!==h)ls.innerHTML=h;},
    hide(){if(el)el.hidden=true;},get el(){return el;}};})();
