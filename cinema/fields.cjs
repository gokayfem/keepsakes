const fs=require('fs');process.chdir('../objects');let {worker}=require('../objects/build.cjs');
let run=new Function(worker+';return runCase')();
for(let c of [0,1,2]){
 let dest='../cinema/'+c;
 run(c,c?0:1,m=>{
 if([18,140,434,'jepa','fit'].includes(m.key)){
  let a=m.a,p=new Float32Array(96*96),max=0;
  for(let i=0;i<a.length;i++){let j=i%p.length;p[j]=Math.max(p[j],a[i]);max=Math.max(max,p[j]);}
  if(m.key==='fit')fs.writeFileSync(dest+'.json',JSON.stringify(Array.from(p,x=>+((x/max).toFixed(5)))))
  fs.writeFileSync(dest+'-'+m.key+'.raw',Buffer.from(Uint8Array.from(a,v=>Math.round(Math.max(0,v/max)*255))));
 }
 if(m.data?.ready&&c===2)fs.writeFileSync('../cinema/notes.json',JSON.stringify(m.data.decoded))
 })
}
