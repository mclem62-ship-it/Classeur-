// cartes déformées pour l'apprentissage : node aug.mjs <index.html> <cache>
import fs from 'node:fs';import path from 'node:path';import{rgba}from'./lib.mjs';
const[,,HTML,TMP]=process.argv,src=fs.readFileSync(HTML,'utf8'),core=new Function(src.slice(src.indexOf('/*<scan*/'),src.indexOf('/*scan>*/'))+';return{skPrep,skGrid}')();
let z=12345;const R=()=>(z=(z*48271)%2147483647)/2147483647,U=(a,b)=>a+(b-a)*R(),G=()=>Math.sqrt(-2*Math.log(R()+1e-9))*Math.cos(6.2832*R());
const J=JSON.parse(fs.readFileSync(path.join(TMP,'list.json'))),A=[...J.fr,...J.ja],F=new Float32Array(528),W=64,H=90,PW=84,PH=112;
const cl=fs.openSync(path.join(TMP,'clean.f32'),'w'),au=fs.openSync(path.join(TMP,'aug.f32'),'w');
for(const c of A){core.skGrid(core.skPrep(await rgba(path.join(TMP,c[2]),W,H),W,H),{x:32,y:45,s:64,a:90/(64*88/63)},F);fs.writeSync(cl,Buffer.from(F.buffer))}
const N=Math.min(7000,A.length),K=12;for(let n=0;n<N;n++){const c=A[Math.floor(R()*A.length)],p=await rgba(path.join(TMP,c[2]),W,H);
 for(let k=0;k<K;k++){const q=new Uint8ClampedArray(PW*PH*4),g=[U(.8,1.2),U(.85,1.1),U(.75,1.25)],e=U(.35,1.25),ga=U(.75,1.4),gx=U(-.5,.5),gy=U(-.5,.5),bg=[U(0,255),U(0,255),U(0,255)],off=U(0,45),nb=R()<.55?1+Math.floor(U(0,2.5)):0,B=Array.from({length:nb},()=>[U(0,1),U(0,1),U(.05,.3),U(.05,.3),U(60,230),U(0,3.14)]),nz=U(0,7),x0=(PW-W)/2,y0=(PH-H)/2;
  for(let y=0;y<PH;y++)for(let x=0;x<PW;x++){const X=x-x0,Y=y-y0,i=(y*PW+x)*4,a=X/W,b=Y/H;let gl=0;for(const m of B){const u=a-m[0],v=(b-m[1])*1.4,co=Math.cos(m[5]),si=Math.sin(m[5]);gl+=m[4]*Math.exp(-(((u*co+v*si)/m[2])**2)-(((v*co-u*si)/m[3])**2))}
   const L=e*(1+gx*(a-.5)+gy*(b-.5)),inn=X>=0&&Y>=0&&X<W&&Y<H;for(let t=0;t<3;t++){const s=inn?p[(Y*W+X)*4+t]:bg[t];q[i+t]=255*Math.pow(Math.max(0,s*g[t]/255),ga)*L*(1-off/255)+off+gl+G()*nz}q[i+3]=255}
  core.skGrid(core.skPrep(q,PW,PH),{x:PW/2+U(-.045,.045)*W,y:PH/2+U(-.055,.055)*H,s:W*U(.95,1.05),a:90/(64*88/63)*U(.97,1.03),r:U(-.05,.05),u:U(-.09,.09),v:U(-.09,.09)},F);fs.writeSync(au,Buffer.from(F.buffer))}
 const id=Buffer.alloc(4);id.writeUInt32LE(A.indexOf(c));fs.appendFileSync(path.join(TMP,'aug.idx'),id)}
