// Decode world-atlas topojson land -> rings, simplify, encode compactly. The page uses: land-50m.json 0.03 0.003 land.js
// Usage: node build_land.js <land-50m.json> <tolerance in degrees> <smallest area in square degrees> <out>
const fs=require('fs');
const [,, inFile, tolArg, minAreaArg, outFile] = process.argv;
const tol=+tolArg, minArea=+minAreaArg;
const t=JSON.parse(fs.readFileSync(inFile,'utf8'));
const {scale:[sx,sy],translate:[tx,ty]}=t.transform;
const arcs=t.arcs.map(a=>{let x=0,y=0;return a.map(([dx,dy])=>{x+=dx;y+=dy;return [x*sx+tx,y*sy+ty]})});
const ring=idxs=>{const out=[];for(const i of idxs){let a=i<0?arcs[~i].slice().reverse():arcs[i];for(let k=out.length?1:0;k<a.length;k++)out.push(a[k])}return out};
let rings=[];
for(const g of t.objects.land.geometries){const polys=g.type==='Polygon'?[g.arcs]:g.arcs;for(const p of polys)for(const r of p)rings.push(ring(r))}
// unwrap longitudes
const unwrap=r=>{const o=[[r[0][0],r[0][1]]];for(let i=1;i<r.length;i++){let lon=r[i][0],prev=o[i-1][0];while(lon-prev>180)lon-=360;while(lon-prev<-180)lon+=360;o.push([lon,r[i][1]])}return o};
// Douglas-Peucker with cos(lat) scaling
function dp(pts,tol){const n=pts.length;if(n<5)return pts;const keep=new Uint8Array(n);keep[0]=keep[n-1]=1;const st=[[0,n-1]];
 while(st.length){const [a,b]=st.pop();let md=0,mi=-1;const ax=pts[a][0],ay=pts[a][1],bx=pts[b][0],by=pts[b][1];const c=Math.cos((ay+by)/2*Math.PI/180)||1e-6;const dx=(bx-ax)*c,dy=by-ay,L=Math.hypot(dx,dy);
  for(let i=a+1;i<b;i++){const px=(pts[i][0]-ax)*c,py=pts[i][1]-ay;const d=L<1e-12?Math.hypot(px,py):Math.abs(px*dy-py*dx)/L;if(d>md){md=d;mi=i}}
  if(md>tol){keep[mi]=1;st.push([a,mi],[mi,b])}}
 return pts.filter((_,i)=>keep[i])}
const area=r=>{let s=0;for(let i=0;i<r.length-1;i++){const c=Math.cos((r[i][1]+r[i+1][1])/2*Math.PI/180);s+=(r[i][0]*r[i+1][1]-r[i+1][0]*r[i][1])*c}return Math.abs(s/2)};
let out=[],dropped=0,polar=0;
for(const r0 of rings){const r=unwrap(r0);if(Math.max(...r.map(q=>q[1]))<-89.9){dropped++;continue}const net=r[r.length-1][0]-r[0][0];const isPolar=Math.abs(net)>180;if(isPolar)polar++;
 if(!isPolar&&area(r)<minArea){dropped++;continue}
 // simplify closed ring: split at farthest point to keep closure stable
 let s;if(isPolar){s=dp(r,tol)}else{let fi=0,fd=0;for(let i=1;i<r.length;i++){const d=Math.hypot(r[i][0]-r[0][0],r[i][1]-r[0][1]);if(d>fd){fd=d;fi=i}}
  const a=dp(r.slice(0,fi+1),tol),b=dp(r.slice(fi),tol);s=a.concat(b.slice(1))}
 if(s.length<4){dropped++;continue}
 out.push(s)}
const Q=50; // 0.02 deg
const A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
let str='';const num=v=>{do{let b=v&31;v>>>=5;if(v)b|=32;str+=A[b]}while(v)};const zz=v=>num(v<0?((-v)<<1)-1:v<<1);
let x=0,y=0,np=0;
for(const r of out){// drop closing duplicate point for non-polar rings
 let pts=r.map(([lo,la])=>[Math.round(lo*Q),Math.round(la*Q)]);
 // remove consecutive duplicates
 pts=pts.filter((p,i)=>i===0||p[0]!==pts[i-1][0]||p[1]!==pts[i-1][1]);
 num(pts.length);for(const [px,py] of pts){zz(px-x);zz(py-y);x=px;y=py;np++}}
console.log('rings in',rings.length,'out',out.length,'dropped',dropped,'polar',polar,'points',np,'chars',str.length);
if(outFile)fs.writeFileSync(outFile,'window.LAND="'+str+'";\n');
