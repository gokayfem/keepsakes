const fs=require('fs'),{worker}=require('./build.cjs'),assert=require('node:assert');
const {runCase,tunes}=new Function(worker+';return {runCase,tunes}')();
let out=[];
for(let c of process.argv.slice(2).map(Number))for(let h of [0,1]){
 let a={c,h};runCase(c,h,m=>{
  if(m.data) for (let k of ['total','choice','volErr','err','decoded','gain','dist'])
     if(k in m.data)a[k]=m.data[k]
 })
 console.log(a);assert.equal(a.choice,h);assert(a.volErr<.06);assert(a.err<.07);
 if(c===2)assert.deepEqual(a.decoded,tunes[h]);
 out.push(a);fs.writeFileSync('checks.json',JSON.stringify(out,null,2));
}
