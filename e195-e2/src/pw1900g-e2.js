/* ---- engines: Pratt & Whitney PW1900G in the E2 nacelle ---- */
// Outer lines after the APM side view (Fig. 2.2): inlet lip at station 13.5, lowest point 0.57 m at 15.7, fan nozzle at 17.19,
// core cowl, core nozzle and plug behind it as drawn there. Inside: spinner, fan and outlet guide vanes after the PW1900G model
// of this repository (pw1900g/): fan 1.85 m (73 in) with 18 blades, fan face 0.86 m behind the lip, spinner with spiral marking.
// Seams, latches, drain mast and liner are schematic. a = distance aft of the inlet lip, r = radius; local x = -a.
// Source: e195-e2/src/pw1900g-e2.js, inserted into index.html in place of the old placeholder.
const ZE=5.25,YE=1.65,XL=13.5;
{
const crv=pts=>{const d=new T.SplineCurve(pts.map(p=>new T.Vector2(p[0],p[1]))).getSpacedPoints(Math.max(80,pts.length*24));
 return a=>{if(a<=d[0].x)return d[0].y;for(let i=1;i<d.length;i++)if(a<=d[i].x){const p=d[i-1],q=d[i],w=q.x-p.x;return w<1e-9?q.y:p.y+(q.y-p.y)*(a-p.x)/w;}return d[d.length-1].y;};};
const smp=(fn,a0,a1,n)=>{const o=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;o.push([a,fn(a)]);}return o;};
// nacelle outer line (APM) and inner line (inlet, fan case, bypass duct)
const fO=crv([[0,0.99],[0.03,1.035],[0.3,1.06],[0.9,1.078],[1.6,1.08],[2.2,1.074],[2.85,1.035],[3.45,0.955],[3.69,0.91]]);
const fI=crv([[0,0.99],[0.04,0.962],[0.12,0.947],[0.35,0.937],[0.7,0.934],[0.86,0.935],[1.2,0.936],[1.5,0.937],[1.9,0.93],[2.6,0.915],[3.3,0.893],[3.69,0.875]]);
// core cowl with its hump, core nozzle (APM) and plug
const fC=crv([[1.19,0.44],[1.2,0.456],[1.24,0.476],[1.32,0.5],[1.6,0.535],[2.0,0.59],[2.5,0.655],[3.0,0.705],[3.3,0.718],[3.75,0.70],[4.3,0.62],[4.85,0.5]]);
const fP=crv([[4.35,0.405],[4.85,0.38],[5.2,0.29],[5.42,0.19],[5.55,0.12],[5.62,0.05],[5.65,0]]);
// hub line of the fan (PW1900G model, s = a - FA)
const FA=0.86,fH=crv([[-0.419,0],[-0.413,0.018],[-0.39,0.046],[-0.34,0.085],[-0.26,0.135],[-0.17,0.181],[-0.08,0.219],[0,0.245],[0.08,0.268],[0.16,0.292],[0.24,0.316],[0.30,0.333],[0.36,0.345],[0.44,0.351],[0.52,0.353]]);
const EN={liner:mat('#a9b0b6',{roughness:0.7,metalness:0.08,side:T.DoubleSide}),seam:mat('#6e767d',{roughness:0.5,metalness:0.3}),
 core:mat('#c3c8cc',{roughness:0.5,metalness:0.22,side:T.DoubleSide}),hot:mat('#8a8279',{roughness:0.5,metalness:0.45,side:T.DoubleSide}),
 plug:mat('#55504b',{roughness:0.5,metalness:0.7,side:T.DoubleSide}),vc:mat('#ffffff',{roughness:0.36,metalness:0.55,vertexColors:true,side:T.DoubleSide}),
 ogv:mat('#353b41',{roughness:0.55,metalness:0.45,side:T.DoubleSide}),hole:mat('#0c0f12',{roughness:0.95,metalness:0,side:T.DoubleSide})};
skinMats.push(EN.liner,EN.seam);
const lathe=(pts,seg)=>{const g=new T.LatheGeometry(pts.map(p=>new T.Vector2(Math.max(p[1],0),p[0])),seg||72);g.rotateZ(Math.PI/2);return g;};
// one geometry from many (position, normal, optional color, index)
const mergeG=list=>{const pos=[],nor=[],colr=[],idx=[];let n=0;const hasC=!!list[0].attributes.color;
 for(const g of list){const p=g.attributes.position.array,q=g.attributes.normal.array;for(let i=0;i<p.length;i++){pos.push(p[i]);nor.push(q[i]);}
  if(hasC){const c=g.attributes.color.array;for(let i=0;i<c.length;i++)colr.push(c[i]);}
  const ix=g.index?g.index.array:[...Array(p.length/3).keys()];for(let i=0;i<ix.length;i++)idx.push(ix[i]+n);n+=p.length/3;}
 const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(pos,3));o.setAttribute('normal',new T.Float32BufferAttribute(nor,3));
 if(hasC)o.setAttribute('color',new T.Float32BufferAttribute(colr,3));o.setIndex(idx);return o;};
// fan blade after the PW1900G model (NACA thickness, camber, twist, sweep), built along s and turned to the engine frame
const blade=o=>{const nu=o.nu,nv=o.nv,M2=2*nu,pos=[],idx=[],cl=[],xs=[];for(let k=0;k<=nu;k++)xs.push(0.5*(1-Math.cos(Math.PI*k/nu)));
 const yt=(x,t)=>t/0.2*(0.2969*Math.sqrt(x)-0.126*x-0.3516*x*x+0.2843*x*x*x-0.1015*x*x*x*x)+0.0015;
 const loop=[];for(let k=nu;k>=0;k--)loop.push([xs[k],1]);for(let k=1;k<nu;k++)loop.push([xs[k],-1]);
 const pt=(x,sd,v)=>{const c=o.chord(v),g=o.stag(v),m=o.camber(v),t=o.thick(v),X=(x-0.5)*c,Y=(4*m*x*(1-x)+sd*yt(x,t))*c;
  const s=o.s+X*Math.cos(g)-Y*Math.sin(g)+o.sweep(v),tg=X*Math.sin(g)+Y*Math.cos(g)+o.lean(v),rh=o.rh(s)-0.014,r=rh+(o.rt-rh)*v,th=tg/r;
  return [s,r*Math.cos(th),-r*Math.sin(th)];};
 for(let j=0;j<=nv;j++){const v=j/nv;for(let k=0;k<M2;k++){const q=pt(loop[k][0],loop[k][1],v);pos.push(q[0],q[1],q[2]);const c=o.color(loop[k][0],v);cl.push(c.r,c.g,c.b);}}
 for(let j=0;j<nv;j++)for(let k=0;k<M2;k++){const a=j*M2+k,b=j*M2+(k+1)%M2;idx.push(a,b,b+M2,a,b+M2,a+M2);}
 const tip=nv*M2;for(let k=1;k<M2-1;k++)idx.push(tip,tip+k,tip+k+1);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(cl,3));g.setIndex(idx);g.computeVertexNormals();return g;};
const C_TI=col('#c9d1d8'),C_BL=col('#2b3138'),C_SP=col('#262b31'),C_MK=col('#eef1f3');
const bl=blade({s:0.14,nu:7,nv:10,rt:0.924,rh:a=>fH(a),chord:v=>0.27+0.115*Math.pow(v,0.8),stag:v=>-(0.20+0.92*Math.pow(v,0.85)),
 camber:v=>-(0.10-0.088*Math.pow(v,0.7)),thick:v=>0.085-0.063*Math.pow(v,0.6),sweep:v=>-0.045*Math.sin(Math.PI*Math.pow(v,1.25))+0.03*v*v*v,
 lean:v=>0.028*Math.sin(Math.PI*v),color:(x,v)=>x<0.03+0.03*v?C_TI:C_BL});
bl.translate(FA,0,0);bl.rotateY(Math.PI);   // s -> a, then local x = -a (turning about y keeps the blades right-handed)
const blades=[];for(let k=0;k<18;k++){const g=bl.clone();g.rotateX(k/18*TAU);blades.push(g);}
const fanG=mergeG(blades);
// spinner and hub with the spiral marking (vertex colours: a white band that winds once from the tip to the hub)
const spinPts=smp(fH,-0.419,0.36,30).map(p=>[p[0]+FA,p[1]]);
const spinG=lathe(spinPts,96);{const p=spinG.attributes.position,c=[];for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=Math.hypot(y,z),a=Math.atan2(z,y);
 const cc=r>0.24?C_TI:C_SP;c.push(cc.r,cc.g,cc.b);}
 spinG.setAttribute('color',new T.Float32BufferAttribute(c,3));}
// spiral marking: a white band 3 cm wide that winds once round the spinner, slightly proud of the surface
const markG=(()=>{const pos=[],idx=[],n=48;for(let i=0;i<=n;i++){const t=i/n,s=-0.385+0.2*t,r=fH(s)+0.002,th=-t*0.9*TAU,dw=0.015/r;
 for(const d of [-dw,dw])pos.push(-(s+FA),r*Math.cos(th+d),-r*Math.sin(th+d));if(i<n){const k=2*i;idx.push(k,k+1,k+3,k,k+3,k+2);}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;})();
const markM=mat('#eef1f3',{roughness:0.4,metalness:0.1,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
// outlet guide vanes behind the fan (count is a model value)
const vanes=[];{const r0=0.5,r1=0.94,g0=new T.BoxGeometry(0.17,r1-r0,0.012);g0.translate(0,(r0+r1)/2,0);g0.rotateY(0.16);g0.translate(-(FA+0.70),0,0);
 for(let k=0;k<44;k++){const g=g0.clone();g.rotateX(k/44*TAU);vanes.push(g);}}
const ogvG=mergeG(vanes.map(g=>g.toNonIndexed()));
// shells
const outA=smp(fO,0.1,0.78,14),outB=smp(fO,0.78,1.95,18),outC=smp(fO,1.95,3.69,24);
const inner=smp(fI,3.69,0.1,48);
const lipPts=[];{const rc=(fO(0.1)+fI(0.1))/2,ry=(fO(0.1)-fI(0.1))/2;for(let i=0;i<=16;i++){const t=-Math.PI/2+Math.PI*i/16;lipPts.push([0.1-0.1*Math.cos(t),rc+ry*Math.sin(t)]);}lipPts.reverse();}
const coreA=smp(fC,1.19,4.45,40),coreB=smp(fC,4.45,4.85,6).concat([[4.85,0.5],[4.82,0.47],[4.6,0.48]]);
const plugPts=smp(fP,4.35,5.65,22);
const ring=(a,r,m)=>{const g=new T.TorusGeometry(r,0.0055,5,96);g.rotateY(Math.PI/2);g.translate(-a,0,0);return new T.Mesh(g,m);};
for(const sd of [1,-1]){const z=ZE*sd;const grp=new T.Group();grp.position.copy(P(XL,YE,z));G.eng.add(grp);
 const add=(g,m,ud,sh=true)=>{const me=new T.Mesh(g,m);me.castShadow=sh;me.receiveShadow=true;grp.add(me);tag(me,'eng',ud);return me;};
 add(lathe(lipPts,96),M.lip,{skin:1});
 for(const pts of [outA,outB,outC])add(lathe(pts,96),M.nac,{skin:1});
 add(lathe(inner,96),EN.liner,{skin:1},false);
 for(const a of [0.78,1.95])add(ring(a,fO(a)+0.002,EN.seam).geometry,EN.seam,{skin:1},false);
 // hinge line at 12 o'clock under the pylon is hidden; latch line, latches and drain mast at 6 o'clock
 {const g=new T.BoxGeometry(1.17,0.006,0.012);const me=add(g,EN.seam,{skin:1},false);me.position.set(-1.365,-fO(1.365)-0.001,0);
  for(const a of [1.0,1.35,1.7]){const lg=new T.BoxGeometry(0.11,0.012,0.05);const l=add(lg,EN.seam,{skin:1},false);l.position.set(-a,-fO(a)-0.004,0);}
  const ms=new T.Shape();ms.moveTo(0,0);ms.lineTo(-0.16,0);ms.lineTo(-0.21,-0.1);ms.lineTo(-0.13,-0.1);ms.closePath();
  const dg=new T.ExtrudeGeometry(ms,{depth:0.016,bevelEnabled:false});dg.translate(-1.72,-fO(1.75)+0.01,-0.008);add(dg,M.nac,{skin:1});}
 add(lathe(coreA,96),EN.core);add(lathe(coreB,96),EN.hot);add(lathe(plugPts,72),EN.plug);
 add(lathe([[4.55,0.39],[4.55,0.5]],72),EN.hole,null,false);
 add(lathe([[FA+0.5,0],[FA+0.5,0.46]],48),EN.hole,null,false);
 add(ogvG,EN.ogv,null,false);
 const fan=new T.Group();grp.add(fan);engFans.push(fan);
 const fb=new T.Mesh(fanG,EN.vc);fb.castShadow=true;fan.add(fb);tag(fb,'eng');
 const sp=new T.Mesh(spinG,EN.vc);fan.add(sp);tag(sp,'eng');fan.add(new T.Mesh(markG,markM));
 // pylon
 const sh=new T.Shape();const pp=[[14.2,2.66],[15.4,2.86],[16.3,2.86],[17.6,2.93],[19.6,2.76],[19.0,2.52],[17.8,2.44],[17.15,2.52],[14.2,2.66]];sh.moveTo(OX-pp[0][0],pp[0][1]);for(let i=1;i<pp.length;i++)sh.lineTo(OX-pp[i][0],pp[i][1]);
 const pg=new T.ExtrudeGeometry(sh,{depth:0.34,bevelEnabled:true,bevelThickness:0.05,bevelSize:0.04,bevelSegments:2});pg.translate(0,0,z-0.17);const pm=new T.Mesh(pg,M.nac);pm.castShadow=true;G.eng.add(pm);tag(pm,'pylon',{skin:1});
