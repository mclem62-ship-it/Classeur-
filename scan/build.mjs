// Fabrique les empreintes des images de cartes pour le scanner de l'appli.
// node build.mjs <index.html> <dossier donnees> <cache> [train]
import fs from 'node:fs';import path from 'node:path';import sharp from 'sharp';import{rgba,readModel,readIndex}from'./lib.mjs';
const [,,HTML,OUT,TMP,MODE]=process.argv,src=fs.readFileSync(HTML,'utf8'),API='https://api.tcgdex.net/v2/';
const grab=(a,b)=>{const i=src.indexOf(a);if(i<0)throw Error('introuvable : '+a);return src.slice(i,src.indexOf(b,i)+b.length)};
const core=new Function(grab('/*<scan*/','/*scan>*/')+';return{SK,skPrep,skGrid,skProj,skTop}')();
const line=k=>src.split('\n').find(l=>l.startsWith(k));
// mêmes images de secours que l'appli
const s0=src.split('\n'),i1=s0.findIndex(l=>l.startsWith('const alt=')),ctx=s0.slice(s0.findLastIndex((l,i)=>i<i1&&/^const EN=/.test(l)),i1+3).join('\n');
const alt=new Function(ctx+';return alt')();
fs.mkdirSync(TMP,{recursive:true});
const get=async(u,t=0)=>{try{const r=await fetch(u,{signal:AbortSignal.timeout(30000)});if(r.status===404)return null;if(!r.ok)throw Error(r.status);return r}catch(e){if(t>3)return null;await new Promise(r=>setTimeout(r,1500*2**t));return get(u,t+1)}};
const STUB=/cfl2loWl84E|cfg13PmuXBh86/;
async function list(L){if(MODE==='test')return JSON.parse(fs.readFileSync(path.join(TMP,'list.json')))[L].map(c=>({id:c[0],name:c[1],u:['x']}));const l=await(await get(API+L+'/cards')).json();let r=l.filter(c=>L==='fr'?!/^[A-Z]/.test(c.id):!/^([AB]\d|P-[AB]|CS)/.test(c.id)).map(c=>({id:c.id,name:c.name,u:[c.image&&c.image+'/low.webp',alt({id:c.id,lang:L})].filter(Boolean)}));
 if(L==='ja'){const x=JSON.parse(fs.readFileSync(path.join(OUT,'data/ja.json')));const h=new Map(r.map(c=>[c.id,c]));for(const k in x.s)for(const c of x.s[k].c){const id=k+'-'+c[0];if(!h.has(id))h.set(id,{id,name:c[1],u:[alt({id,lang:'ja'})].filter(Boolean)})}r=[...h.values()]}return r}
const f=(L,id)=>path.join(TMP,L+'_'+encodeURIComponent(id)+'.jpg');
async function load(L,c){const g=f(L,c.id);if(fs.existsSync(g))return true;for(const u of c.u){const r=await get(u);if(!r)continue;if(STUB.test(r.headers.get('etag')||''))continue;try{await sharp(Buffer.from(await r.arrayBuffer())).flatten({background:'#888'}).resize(256,358,{fit:'fill'}).jpeg({quality:88}).toFile(g);return true}catch{}}return false}
async function pool(a,n,fn){let i=0;await Promise.all(Array.from({length:n},async()=>{while(i<a.length){const x=a[i++];await fn(x)}}))}
const mf=path.join(OUT,'data/scan-model.bin'),D=64;
{
 const F=new Float32Array(528),raw=async(L,c)=>core.skGrid(core.skPrep(await rgba(f(L,c.id),64,90),64,90),{x:32,y:45,s:64*1,a:90/(64*88/63)},F);
 const all={};for(const L of['fr','ja']){const l=all[L]=await list(L);let ok=0,t=Date.now();const old=MODE!=='train'&&fs.existsSync(mf)&&fs.existsSync(path.join(OUT,`data/scan-${L}.bin`))?readIndex(path.join(OUT,`data/scan-${L}.bin`)):null,have=new Set(old?.ids);
  const todo=l.filter(c=>!have.has(c.id)&&c.u.length);await pool(todo,24,async c=>{c.ok=await load(L,c);if(c.ok)ok++});console.log(L,'cartes',l.length,'| avec image',ok+have.size,'| nouvelles',ok,'|',Math.round((Date.now()-t)/1000)+'s');all[L].old=old}
 if(MODE==='train'){fs.writeFileSync(path.join(TMP,'list.json'),JSON.stringify(Object.fromEntries(['fr','ja'].map(L=>[L,all[L].filter(c=>c.ok).map(c=>[c.id,c.name,path.basename(f(L,c.id))])]))));process.exit()}
 const M=readModel(mf);for(const L of['fr','ja']){const l=all[L].filter(c=>c.ok),o=all[L].old,by=new Map();if(o&&!l.length)continue;const put=(id,v)=>{const i=id.lastIndexOf('-'),k=id.slice(0,i);if(!by.has(k))by.set(k,[]);by.get(k).push([id.slice(i+1),v])};
  if(o)o.ids.forEach((id,i)=>put(id,o.V.slice(i*M.D,(i+1)*M.D)));const q=new Float32Array(M.D);for(const c of l){await raw(L,c);core.skProj(M,F,q);let m=0;put(c.id,Int8Array.from(q,x=>Math.max(-127,Math.min(127,Math.round(x*127)))))}
  const s={},V=[];for(const[k,a]of by){s[k]=a.map(x=>x[0]);for(const x of a)V.push(Buffer.from(x[1].buffer,x[1].byteOffset,M.D))}const j=Buffer.from(JSON.stringify({D:M.D,s})),h=Buffer.alloc(4);h.writeUInt32LE(j.length);fs.writeFileSync(path.join(OUT,`data/scan-${L}.bin`),Buffer.concat([h,j,...V]));console.log(L,'empreintes',V.length)}
}
