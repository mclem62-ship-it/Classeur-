import fs from 'node:fs';import sharp from 'sharp';
export async function rgba(p,w,h){const{data}=await sharp(p).resize(w,h,{fit:'fill',kernel:'linear'}).ensureAlpha().raw().toBuffer({resolveWithObject:true});return data}
export const readModel=p=>{const b=fs.readFileSync(p),a=new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)),D=(a.length-528)/528;return{D,mean:a.subarray(0,528),P:a.subarray(528)}};
export const readIndex=p=>{const b=fs.readFileSync(p),n=b.readUInt32LE(0),j=JSON.parse(b.subarray(4,4+n));const ids=[];for(const k in j.s)for(const l of j.s[k])ids.push(k+'-'+l);return{...j,ids,n:ids.length,V:new Int8Array(b.buffer.slice(b.byteOffset+4+n,b.byteOffset+b.length))}};
