const fs=require('fs');
const {rng,recv,record}=new Function(fs.readFileSync('physics.js','utf8')+';return {rng,recv,record}')();
let f=fs.openSync('data.f32','w'), r=rng(59418),u=()=>r()*2-1;
function pos(){let p;do p=[u(),u(),u()];while(Math.hypot(...p)>.76);return p}
for(let s=0;s<420;s++){
 let p=[],n=Math.floor(2+r()*19);
 for(let i=0;i<n;i++){
   let a=pos(),b=pos(),c=pos(),A=.25+r(),width=.022+r()*.017,q=r()<.26?1:28;
   for(let j=0;j<q;j++){
     let t=j/q, h=1-t;
     p.push([...a.map((v,k)=>h*h*v+2*t*h*b[k]+t*t*c[k]),A,width])
   }
 }
 let subset=[];
 for(let j=0;j<50;j++){
   let i=(r()*recv.length|0);
   subset.push(...recv[i].near.map(k=>recv[k]),recv[i])
 }
 for(let tr of record(p,subset))fs.writeSync(f,Buffer.from(tr.buffer))
}
fs.closeSync(f);
