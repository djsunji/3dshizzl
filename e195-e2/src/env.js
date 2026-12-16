
/* ---------------- surroundings: sky, apron stand at Zurich (LSZH), ground equipment; clouds for the flight mode ---------------- */
let seed=20260;const rnd=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^(seed>>>15),1|seed);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};
const SKY={day:{top:'#1f5ebd',mid:'#4a89d6',hor:'#cde0f1',gnd:'#9b9c99',fog:[170,820]},night:{top:'#02050b',mid:'#06101f',hor:'#18243a',gnd:'#0a0c10',fog:[120,700]},
 flight:{top:'#1550ad',mid:'#3b7dd3',hor:'#d5e6f5',gnd:'#b7c9de',fog:null},flightDark:{top:'#040b1c',mid:'#0c2149',hor:'#3d5d8a',gnd:'#1d2c45',fog:null},studio:{top:'#c4c9ce',mid:'#d0d4d8',hor:'#e2e4e6',gnd:'#b6b8ba',fog:null}};
function skyAt(p,y){const top=col(p.top),mid=col(p.mid),hor=col(p.hor),gnd=col(p.gnd);if(y>=0.3)return mid.lerp(top,smooth(0.3,0.95,y));if(y>=0)return hor.lerp(mid,smooth(0,0.3,y));return hor.lerp(gnd,smooth(0,-0.1,y));}
const skyGeo=new T.SphereGeometry(780,48,24),skyCol=new Float32Array(skyGeo.attributes.position.count*3);skyGeo.setAttribute('color',new T.BufferAttribute(skyCol,3));
const sky=new T.Mesh(skyGeo,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,depthWrite:false,fog:false,toneMapped:false}));sky.renderOrder=-10;sky.frustumCulled=false;scene.add(sky);
const sunDir=sun.position.clone().normalize();
const sunSpr=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xfff3d6,blending:T.AdditiveBlending,depthWrite:false,transparent:true,fog:false,toneMapped:false}));sunSpr.scale.setScalar(140);sunSpr.position.copy(sunDir).multiplyScalar(700);sky.add(sunSpr);
scene.fog=new T.Fog(col(SKY.day.hor),170,820);
let envRT=null,skyNow=null;
function paintSky(p){if(skyNow===p)return;skyNow=p;const pos=skyGeo.attributes.position;for(let i=0;i<pos.count;i++){const k=skyAt(p,pos.getY(i)/780);skyCol[i*3]=k.r;skyCol[i*3+1]=k.g;skyCol[i*3+2]=k.b;}skyGeo.attributes.color.needsUpdate=true;
 sunSpr.visible=p===SKY.day||p===SKY.flight;
 if(p.fog){scene.fog=scene.fog||new T.Fog(0,1,2);scene.fog.color.copy(col(p.hor));scene.fog.near=p.fog[0];scene.fog.far=p.fog[1];}else scene.fog=null;
 // reflections from the same sky, with a bright sun spot for the gloss on the paint
 const es=new T.Scene(),g=new T.SphereGeometry(100,32,16),c=new Float32Array(g.attributes.position.count*3);for(let i=0;i<g.attributes.position.count;i++){const k=skyAt(p,g.attributes.position.getY(i)/100);c[i*3]=k.r;c[i*3+1]=k.g;c[i*3+2]=k.b;}
 g.setAttribute('color',new T.BufferAttribute(c,3));es.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide})));
 if(sunSpr.visible){const s=new T.Mesh(new T.SphereGeometry(5,12,8),new T.MeshBasicMaterial({color:new T.Color(7,6.6,6)}));s.position.copy(sunDir).multiplyScalar(80);es.add(s);}
 const rt=pmrem.fromScene(es,0.02);if(envRT&&envRT.dispose)envRT.dispose();envRT=rt;scene.environment=rt.texture;}
const G_env=new T.Group(),G_gse=new T.Group(),G_cloud=new T.Group();G_env.name='env';G_gse.name='gse';G_cloud.name='clouds';scene.add(G_env,G_gse,G_cloud);G_cloud.visible=false;
const wpt=(X,y,z)=>P(X,y,z).applyMatrix4(ROOT.matrixWorld);
const gm2=(hex,o={})=>mat(hex,Object.assign({roughness:0.6,metalness:0.1},o));
const GM={white:gm2('#eceeef',{roughness:0.45}),yellow:gm2('#f2b705',{roughness:0.5}),dark:gm2('#2b3036',{roughness:0.7}),grey:gm2('#8e979e',{roughness:0.4,metalness:0.6}),orange:gm2('#ff6a13',{roughness:0.55}),
 refl:gm2('#f4f4f4',{roughness:0.3,emissive:col('#555555'),emissiveIntensity:0.2}),glass:gm2('#1d2a33',{roughness:0.08,metalness:0.7}),blue:gm2('#2c4f7c',{roughness:0.5}),red:gm2('#b3261e',{roughness:0.55}),bag:[gm2('#3b4a5a'),gm2('#7a2e2e'),gm2('#2f5d3a'),gm2('#1f1f22'),gm2('#5a4a8a')]};
function bx(w,h,d,m,x,y,z,grp){const me=new T.Mesh(new T.BoxGeometry(w,h,d),m);me.position.set(x,y,z);me.castShadow=true;me.receiveShadow=true;(grp||G_gse).add(me);return me;}
function wheelAt(grp,x,y,z,r,w){const t=new T.Mesh(new T.CylinderGeometry(r,r,w,18),M.rubber);t.rotation.x=Math.PI/2;t.position.set(x,y,z);t.castShadow=true;grp.add(t);const h=new T.Mesh(new T.CylinderGeometry(r*0.55,r*0.55,w+0.01,14),GM.grey);h.rotation.x=Math.PI/2;h.position.set(x,y,z);grp.add(h);}
function tube(pts,r,m,grp){const c=new T.CatmullRomCurve3(pts);const me=new T.Mesh(new T.TubeGeometry(c,Math.max(8,pts.length*8),r,6,false),m);me.castShadow=true;grp.add(me);return me;}
function cTex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=maxAniso;return t;}

/* apron concrete with 5 m slabs, grass beyond, backdrop with the Alps to the south, terminal, tower and floodlight masts */
const mastLights=[];
function buildEnv(){
 const conc=cTex(1024,1024,(g,W)=>{g.fillStyle='#a2a4a3';g.fillRect(0,0,W,W);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=rnd()*0.10-0.05;g.fillStyle=v>0?'rgba(255,255,255,'+v+')':'rgba(0,0,0,'+(-v)+')';g.fillRect(i*256,j*256,256,256);}
  for(let k=0;k<9000;k++){const v=rnd();g.fillStyle=v>0.5?'rgba(255,255,255,0.10)':'rgba(30,30,30,0.10)';g.fillRect(rnd()*W,rnd()*W,1+rnd()*2,1+rnd()*2);}
  for(let k=0;k<22;k++){const x=rnd()*W,y=rnd()*W,r=10+rnd()*44,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(45,45,42,0.16)');gr.addColorStop(1,'rgba(45,45,42,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r);}
  g.strokeStyle='rgba(55,57,57,0.6)';g.lineWidth=3;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*256,0);g.lineTo(i*256,W);g.stroke();g.beginPath();g.moveTo(0,i*256);g.lineTo(W,i*256);g.stroke();}});
 conc.wrapS=conc.wrapT=T.RepeatWrapping;conc.repeat.set(40,40);
 const ap=new T.Mesh(new T.PlaneGeometry(800,800),new T.MeshStandardMaterial({map:conc,roughness:0.93,metalness:0}));ap.rotation.x=-Math.PI/2;ap.receiveShadow=true;G_env.add(ap);
 const grass=cTex(256,256,(g,W)=>{g.fillStyle='#6f8550';g.fillRect(0,0,W,W);for(let k=0;k<5000;k++){const v=rnd();g.fillStyle=v>0.5?'rgba(190,200,120,0.18)':'rgba(30,50,20,0.2)';g.fillRect(rnd()*W,rnd()*W,1+rnd()*2,1+rnd()*2);}});
 grass.wrapS=grass.wrapT=T.RepeatWrapping;grass.repeat.set(240,240);
 const gd=new T.Mesh(new T.CircleGeometry(1500,48),new T.MeshStandardMaterial({map:grass,roughness:1,metalness:0}));gd.rotation.x=-Math.PI/2;gd.position.y=-0.04;gd.receiveShadow=true;G_env.add(gd);
 // stand markings drawn to one transparent texture over the apron: taxilane, lead-in line with curve, stop bar for the E195-E2, stand number, equipment restraint line, walkway
 const xN=wpt(4.55,0.685,0).x;
 const x0=-84,x1=44,z0=-44,z1=60,s=14,MW=Math.round((x1-x0)*s),MH=Math.round((z1-z0)*s);
 const mk=cTex(MW,MH,(g)=>{const X=x=>(x-x0)*s,Z=z=>(z-z0)*s;g.lineCap='butt';
  const yel='#f3c21a',red='#d62d2d',wht='#f2f2f2';
  g.strokeStyle=yel;g.lineWidth=0.2*s;g.beginPath();g.moveTo(X(-66),Z(z0));g.lineTo(X(-66),Z(z1));g.stroke();                       // taxilane centreline
  g.beginPath();g.moveTo(X(-66),Z(40));g.lineTo(X(-66),Z(30));g.arc(X(-36),Z(30),30*s,Math.PI,Math.PI*1.5,false);g.lineTo(X(xN),Z(0));g.stroke(); // lead-in line
  g.lineWidth=0.3*s;g.beginPath();g.moveTo(X(xN),Z(-2.2));g.lineTo(X(xN),Z(2.2));g.stroke();                                         // stop bar at the nose wheel
  g.save();g.translate(X(xN+0.9),Z(2.6));g.rotate(Math.PI/2);g.fillStyle=yel;g.font='700 '+Math.round(1.1*s)+'px "Barlow Semi Condensed",Arial,sans-serif';g.fillText('E295',0,0);g.restore();
  g.fillStyle='#1b1b1b';g.fillRect(X(-71),Z(43),9*s,4*s);g.fillStyle=yel;g.font='700 '+Math.round(3.2*s)+'px "Barlow Semi Condensed",Arial,sans-serif';g.textAlign='center';g.fillText('71',X(-66.5),Z(46.4));g.textAlign='left';
  g.strokeStyle=red;g.lineWidth=0.2*s;g.setLineDash([1.2*s,0.6*s]);g.strokeRect(X(-24.5),Z(-20.5),46.5*s,41*s);g.setLineDash([]);     // equipment restraint line
  g.fillStyle=red;g.font='700 '+Math.round(1.2*s)+'px Arial,sans-serif';g.fillText('ERA',X(-23.5),Z(-21.1));
  g.strokeStyle=wht;g.lineWidth=0.15*s;for(let k=0;k<8;k++){g.strokeRect(X(-14+k*3.2),Z(-30),2.6*s,5*s);}                            // GSE parking boxes
  g.fillStyle='rgba(242,242,242,0.9)';for(let z=-20.4;z>-29;z-=1.2)g.fillRect(X(14.3),Z(z),3.2*s,0.5*s);                              // walkway from the stairs to the bus
  g.strokeStyle='rgba(242,242,242,0.85)';g.lineWidth=0.12*s;for(let k=0;k<18;k++){g.beginPath();g.moveTo(X(23.2+k*0.9),Z(-2.4));g.lineTo(X(23.2+k*0.9+0.9),Z(2.4));g.stroke();} // no-parking hatch ahead of the nose
 });
 const mp=new T.Mesh(new T.PlaneGeometry(x1-x0,z1-z0),new T.MeshStandardMaterial({map:mk,transparent:true,depthWrite:false,roughness:0.8,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));
 mp.rotation.x=-Math.PI/2;mp.position.set((x0+x1)/2,0.01,(z0+z1)/2);mp.receiveShadow=true;mp.renderOrder=-1;G_env.add(mp);
 // Alps panorama to the south (procedural skyline, snow above the tree line) with the hills of the Zurich lowlands in front
 const alps=cTex(4096,512,(g,W,Hh)=>{const peaks=[];for(let k=0;k<70;k++){const u=0.12+rnd()*0.62;peaks.push([u,0.12+rnd()*rnd()*0.26+(Math.abs(u-0.42)<0.15?0.06:0),0.012+rnd()*0.03]);}
  const sky=(u)=>{let h=0.06+0.012*Math.sin(u*40)+0.008*Math.sin(u*97);for(const p of peaks){const d=Math.abs(u-p[0])/p[2];if(d<1)h=Math.max(h,0.05+p[1]*Math.pow(1-d,1.25));}return h;};
  for(let x=0;x<W;x++){const u=x/W,h=sky(u),top=Hh*(1-h);const gr=g.createLinearGradient(0,top,0,Hh);gr.addColorStop(0,'#9fb1c6');gr.addColorStop(1,'#c4d2df');g.fillStyle=gr;g.fillRect(x,top,1,Hh-top);
   if(h>0.13){g.fillStyle='rgba(246,249,252,0.95)';g.fillRect(x,top,1,(h-0.13)*Hh*0.55+2);}}
  for(let x=0;x<W;x++){const u=x/W,h=0.045+0.025*Math.sin(u*23+1)+0.012*Math.sin(u*71)+0.006*Math.sin(u*190),top=Hh*(1-h);g.fillStyle='#55697a';g.fillRect(x,top,1,Hh-top);}
  const hz=g.createLinearGradient(0,Hh*0.8,0,Hh);hz.addColorStop(0,'rgba(205,224,241,0)');hz.addColorStop(1,'rgba(205,224,241,0.8)');g.fillStyle=hz;g.fillRect(0,Hh*0.8,W,Hh*0.2);});
 const al=new T.Mesh(new T.CylinderGeometry(740,740,120,96,1,true),new T.MeshBasicMaterial({map:alps,transparent:true,side:T.BackSide,fog:false,depthWrite:false,toneMapped:false}));
 al.position.y=54;al.rotation.y=-0.4;al.renderOrder=-9;al.frustumCulled=false;al.name='alps';G_env.add(al);G_env.userData.alps=al;
 // terminal pier with glass facade and the control tower, both far behind the stand
 const fac=cTex(1024,256,(g,W,Hh)=>{g.fillStyle='#d9d7d1';g.fillRect(0,0,W,Hh);const gr=g.createLinearGradient(0,40,0,210);gr.addColorStop(0,'#5d7d98');gr.addColorStop(1,'#2b4258');g.fillStyle=gr;g.fillRect(0,40,W,170);
  g.fillStyle='rgba(230,236,240,0.85)';for(let x=0;x<W;x+=64)g.fillRect(x,40,4,170);g.fillRect(0,118,W,3);g.fillStyle='rgba(255,255,255,0.12)';for(let x=0;x<W;x+=128)g.fillRect(x+10,44,40,160);});
 fac.wrapS=T.RepeatWrapping;fac.repeat.set(14,1);
 const cm=mat('#cfccc4',{roughness:0.85}),fm=new T.MeshStandardMaterial({map:fac,roughness:0.35,metalness:0.3});
 const term=new T.Mesh(new T.BoxGeometry(300,16,28),[cm,cm,cm,cm,cm,fm]);term.position.set(-20,8,128);term.receiveShadow=true;G_env.add(term);
 const roof=new T.Mesh(new T.BoxGeometry(304,1.2,32),mat('#e6e4df',{roughness:0.7}));roof.position.set(-20,16.6,128);G_env.add(roof);
 for(const x of [-120,-60,0,60]){const jb=new T.Mesh(new T.BoxGeometry(3,3,22),cm);jb.position.set(x,5,103);G_env.add(jb);const rot=new T.Mesh(new T.CylinderGeometry(2.2,2.2,3.2,16),cm);rot.position.set(x,5,92);G_env.add(rot);}
 const tw=new T.Group();tw.position.set(-150,0,175);G_env.add(tw);
 const sh=new T.Mesh(new T.CylinderGeometry(3.0,3.8,40,24),mat('#dedbd4',{roughness:0.8}));sh.position.y=20;tw.add(sh);
 const cab=new T.Mesh(new T.CylinderGeometry(8,6.2,6,12),GM.glass);cab.position.y=43;tw.add(cab);
 const cr=new T.Mesh(new T.CylinderGeometry(9,8.6,1.3,24),mat('#f0eeea',{roughness:0.6}));cr.position.y=46.6;tw.add(cr);
 const ms=new T.Mesh(new T.CylinderGeometry(0.15,0.25,7,8),GM.grey);ms.position.y=50.7;tw.add(ms);
 const tb=new T.Mesh(new T.BoxGeometry(24,8,16),cm);tb.position.set(6,4,0);tw.add(tb);
 // floodlight masts; at night two of them light the stand
 for(const p of [[-30,-40],[34,-40],[-36,44],[30,46]]){const m=new T.Mesh(new T.CylinderGeometry(0.3,0.45,30,10),GM.grey);m.position.set(p[0],15,p[1]);m.castShadow=true;G_env.add(m);
  const hd=new T.Mesh(new T.BoxGeometry(3.2,1.4,0.6),GM.dark);hd.position.set(p[0],30.4,p[1]);hd.lookAt(0,0,0);G_env.add(hd);
  const em=new T.Mesh(new T.PlaneGeometry(2.8,1.0),new T.MeshBasicMaterial({color:0xfff1cc,toneMapped:false}));em.position.set(p[0],30.4,p[1]);em.lookAt(0,0,0);em.translateZ(0.32);em.visible=false;G_env.add(em);mastLights.push(em);
  if(p[1]<0){const sl=new T.SpotLight(0xffe6c0,0,160,0.55,0.6,1.2);sl.position.set(p[0],30,p[1]);sl.target.position.set(0,2,0);sl.visible=false;G_env.add(sl,sl.target);mastLights.push(sl);}}
 // simple ground disc for the plain studio view without surroundings
 const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');const gr=g.createRadialGradient(128,128,10,128,128,128);gr.addColorStop(0,'#fff');gr.addColorStop(0.55,'#e6e6e6');gr.addColorStop(1,'#000');g.fillStyle=gr;g.fillRect(0,0,256,256);
 groundMat=new T.MeshStandardMaterial({color:0xa9abad,roughness:0.95,metalness:0,alphaMap:new T.CanvasTexture(c),transparent:true,depthWrite:false});studioGround=new T.Mesh(new T.CircleGeometry(95,64),groundMat);studioGround.rotation.x=-Math.PI/2;studioGround.receiveShadow=true;studioGround.renderOrder=-1;studioGround.visible=false;scene.add(studioGround);
 // soft contact shadow under the aircraft
 const sc=cTex(256,128,(g,W,Hh)=>{const gr=g.createRadialGradient(W/2,Hh/2,4,W/2,Hh/2,Hh/2);gr.addColorStop(0,'rgba(0,0,0,0.42)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.save();g.scale(W/Hh,1);g.beginPath();g.arc(Hh/2,Hh/2,Hh/2,0,TAU);g.fill();g.restore();});
 const cs=new T.Mesh(new T.PlaneGeometry(46,9),new T.MeshBasicMaterial({map:sc,transparent:true,depthWrite:false,toneMapped:false}));cs.rotation.x=-Math.PI/2;cs.position.set(wpt(20.8,0,0).x,0.02,0);cs.renderOrder=0;G_env.add(cs);
 const cw=new T.Mesh(new T.PlaneGeometry(9,36),cs.material);cw.rotation.x=-Math.PI/2;cw.position.set(wpt(19.5,0,0).x,0.021,0);cw.renderOrder=0;G_env.add(cw);
}
let studioGround=null;

/* ground equipment on the stand: chocks, cones, GPU with cable, passenger stairs at L1 and L2, belt loader at the forward hold, baggage carts, bus */
const docks=[];
function buildGSE(){
 // chocks fore and aft of every tyre
 const chock=(x,z,w)=>{const me=bx(0.24,0.17,w,GM.yellow,x,0.085,z);return me;};
 for(const sd of [1,-1])for(const o of [-0.45,0.45]){const c=wpt(20.26,0.71,sd*3.37+o);for(const dx of [-0.5,0.5])chock(c.x+dx,c.z,0.36);}
 for(const o of [-0.227,0.227]){const c=wpt(4.55,0.685,o);for(const dx of [-0.38,0.38])chock(c.x+dx,c.z,0.22);}
 // cones at nose, engines, wingtips and tail
 const cone=(x,z)=>{const g=new T.Group();g.position.set(x,0,z);G_gse.add(g);const b=new T.Mesh(new T.BoxGeometry(0.4,0.035,0.4),GM.orange);b.position.y=0.018;g.add(b);
  const c=new T.Mesh(new T.CylinderGeometry(0.03,0.16,0.7,20),GM.orange);c.position.y=0.38;c.castShadow=true;g.add(c);for(const y of [0.42,0.56]){const r=new T.Mesh(new T.CylinderGeometry(0.03+0.13*(0.73-y)/0.7+0.003,0.03+0.13*(0.73-y+0.07)/0.7+0.003,0.07,20),GM.refl);r.position.y=y;g.add(r);}};
 const nose=wpt(0,2.6,0);cone(nose.x+2.2,0);const tl=wpt(FLEN,4.4,0);cone(tl.x-2.0,0);
 for(const sd of [1,-1]){const e=wpt(13.5,0.6,sd*5.25);cone(e.x+1.4,e.z);const t=W[sd].pt(17.4,0.3,1).applyMatrix4(ROOT.matrixWorld);cone(t.x+0.9,t.z+sd*0.8);}
 // ground power unit with cable to the receptacle on the right side of the nose
 {const g=new T.Group();g.position.set(wpt(2.4,0,0).x,0,4.6);G_gse.add(g);bx(2.1,1.05,1.15,GM.white,0,0.85,0,g);bx(2.12,0.12,1.17,GM.yellow,0,0.42,0,g);bx(0.5,0.6,1.0,GM.dark,1.05,0.95,0,g);
  for(const x of [-0.7,0.7])for(const z of [-0.5,0.5])wheelAt(g,x,0.22,z,0.22,0.16);bx(1.2,0.05,0.05,GM.dark,1.6,0.3,0,g);
  if(gpuPt){const r=gpuPt.clone().applyMatrix4(ROOT.matrixWorld),a=V(g.position.x+0.6,1.2,g.position.z-0.58);tube([a,V(a.x+0.3,0.05,a.z-1.0),V(r.x+0.2,0.05,r.z+1.6),V(r.x+0.1,r.y-0.9,r.z+0.5),V(r.x,r.y,r.z+0.03)],0.03,GM.dark,G_gse);}}
 // passenger stairs: platform at sill height in front of the door, flight down and away from the fuselage, cab under the platform;
 // they drive up once the doors are open and leave before the doors close
 const stairs=(Xd,dir)=>{const c=wpt(Xd,FLY,0),h=c.y-0.02,zs=dir*(zAt(Xd,FLY)+0.03),g=new T.Group(),o=dir,pw=1.3,pl=1.3,hb=0.4,run=(h-hb)*1.45,n=Math.max(4,Math.round((h-hb)/0.19));
  g.position.set(c.x,0,zs);G_gse.add(g);
  bx(pw,0.08,pl,GM.grey,0,h-0.04,o*(pl/2+0.05),g);                                                   // platform
  for(let i=1;i<=n;i++){const y=h-i*(h-hb)/n,z=pl+0.05+i*run/n;bx(pw-0.12,0.045,run/n+0.05,GM.grey,0,y,o*(z-run/n/2),g);} // treads
  const L=Math.hypot(h-hb,run),ang=Math.atan2(h-hb,run),zm=o*(pl+0.05+run/2),ym=(h+hb)/2;
  for(const x of [-pw/2,pw/2]){const sb=bx(0.06,0.26,L,GM.dark,x,ym-0.08,zm,g);sb.rotation.x=o*ang;
   const hr=bx(0.05,0.05,L,GM.white,x,ym+0.95,zm,g);hr.rotation.x=o*ang;
   for(let k=0;k<=4;k++){const t=k/4,y=h-t*(h-hb);bx(0.04,0.95,0.04,GM.white,x,y+0.47,o*(pl+0.05+t*run),g);}
   bx(0.05,0.05,pl-0.25,GM.white,x,h+0.95,o*(pl/2+0.17),g);bx(0.04,0.95,0.04,GM.white,x,h+0.47,o*0.35,g);}  // side rails only, the stair end stays open
  const ce=pl+run-0.9;bx(1.9,0.3,ce,GM.yellow,0,0.47,o*(0.15+ce/2),g);                                // chassis
  bx(1.8,1.7,1.4,GM.white,0,0.62+0.85,o*0.9,g);bx(1.6,0.75,0.05,GM.glass,0,1.85,o*0.18,g);             // cab under the platform
  for(const sx of [-0.91,0.91])bx(0.05,0.6,0.9,GM.glass,sx,1.85,o*0.95,g);
  for(const x of [-0.45,0.45])bx(0.16,h-2.4,0.16,GM.grey,x,(h+2.32)/2,o*0.9,g);                      // columns cab to platform
  for(const z of [0.75,ce-0.25])for(const x of [-0.92,0.92])wheelAt(g,x,0.33,o*z,0.33,0.24);
  docks.push({g,z0:zs,dz:o*2.2});};
 stairs(5.45,-1);stairs(33.6,-1);
 // belt loader at the forward cargo door (right side): belt from the sill down and away, chassis below, driver beside the belt
 {const Xd=7.395,sill=wpt(Xd,1.99,0).y,zs=zAt(Xd,2.0)+0.12,g=new T.Group();g.position.set(wpt(Xd,0,0).x,0,zs);G_gse.add(g);
  const L=6.2,low=0.72,ang=Math.atan2(sill-low,L),ym=(sill+low)/2,bxo=-0.3;const belt=bx(0.75,0.1,L,GM.dark,bxo,ym,L/2,g);belt.rotation.x=ang;
  for(const x of [bxo-0.42,bxo+0.42]){const r=bx(0.05,0.16,L,GM.yellow,x,ym+0.06,L/2,g);r.rotation.x=ang;}
  bx(1.8,0.42,4.6,GM.white,0,0.5,3.6,g);bx(1.82,0.08,4.6,GM.yellow,0,0.27,3.6,g);
  bx(0.72,1.1,1.1,GM.white,0.52,1.26,4.2,g);bx(0.05,0.5,0.9,GM.glass,0.89,1.5,4.2,g);
  for(const z of [1.9,5.1])for(const x of [-0.8,0.8])wheelAt(g,x,0.3,z,0.3,0.22);
  bx(0.16,0.55,0.16,GM.grey,bxo,0.98,2.2,g);
  docks.push({g,z0:zs,dz:2.0});}
 // baggage tug with two carts beside the belt loader, apron bus on the left
 {const g=new T.Group();g.position.set(wpt(7.4,0,0).x-4,0,10.5);G_gse.add(g);
  bx(2.2,1.0,1.3,GM.white,3.2,0.75,0,g);bx(1.0,0.9,1.2,GM.glass,2.8,1.6,0,g);for(const x of [2.5,3.9])for(const z of [-0.55,0.55])wheelAt(g,x,0.3,z,0.3,0.2);
  for(const k of [0,1]){const x=-k*3.4;bx(2.8,0.12,1.4,GM.dark,x,0.55,0,g);for(const z of [-0.72,0.72])bx(2.8,0.9,0.04,GM.blue,x,1.05,z,g);bx(2.9,0.06,1.5,GM.blue,x,1.98,0,g);
   for(let b=0;b<6;b++)bx(0.7,0.45,0.45,GM.bag[(b+k)%5],x-1.0+(b%3)*0.75,0.85+Math.floor(b/3)*0.47,(b%2?0.3:-0.25),g);for(const xx of [-1.0,1.0])for(const z of [-0.55,0.55])wheelAt(g,x+xx,0.22,z,0.22,0.14);}}
 {const g=new T.Group();g.position.set(wpt(6.5,0,0).x-3,0,-31);G_gse.add(g);const L=12.5;
  const bt=cTex(1024,256,(c,W,Hh)=>{c.fillStyle='#eef0f1';c.fillRect(0,0,W,Hh);c.fillStyle='#253645';for(let x=40;x<W-40;x+=118)c.fillRect(x,40,100,120);c.fillStyle='#2f7fd0';c.fillRect(0,196,W,14);});
  const bm=new T.MeshStandardMaterial({map:bt,roughness:0.45,metalness:0.1});const body=new T.Mesh(new T.BoxGeometry(L,2.6,2.9),[GM.white,GM.white,GM.white,GM.dark,bm,bm]);body.position.y=1.75;body.castShadow=true;g.add(body);
  for(const x of [-4.4,4.4])for(const z of [-1.3,1.3])wheelAt(g,x,0.45,z,0.45,0.3);}
}
/* clouds for the flight mode: a deck below and scattered cumulus around */
const clouds=[];
function buildClouds(){const tex=[0,1,2].map(v=>cTex(256,256,(g,W,Hh)=>{for(let k=0;k<30;k++){const x=44+rnd()*168,y=100+rnd()*70-k*0.6,r=20+rnd()*46,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,0.9)');gr.addColorStop(0.6,'rgba(250,252,255,0.55)');gr.addColorStop(1,'rgba(245,248,252,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();}
  const sh=g.createLinearGradient(0,120,0,230);sh.addColorStop(0,'rgba(120,140,165,0)');sh.addColorStop(1,'rgba(120,140,165,0.35)');g.globalCompositeOperation='source-atop';g.fillStyle=sh;g.fillRect(0,0,W,Hh);}));
 for(let k=0;k<90;k++){const deck=k<60,s=new T.Sprite(new T.SpriteMaterial({map:tex[k%3],transparent:true,depthWrite:false,fog:false,opacity:deck?0.95:0.85}));
  const sc=deck?90+rnd()*120:40+rnd()*60;s.scale.set(sc*1.6,sc,1);s.position.set(-700+rnd()*1400,deck?-150+rnd()*40:-40+rnd()*120,(deck?-700:-640)+rnd()*(deck?1400:1280));
  if(!deck&&Math.abs(s.position.z)<160)s.position.z+=Math.sign(s.position.z||1)*200;s.userData.y0=s.position.y;G_cloud.add(s);clouds.push(s);}}
