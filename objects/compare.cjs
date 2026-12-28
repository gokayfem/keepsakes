// Compare the two initializations at the same 55-iteration setting.
const fs=require('fs'),{worker}=require('./build.cjs');
const compare=new Function(worker+`
return (c,h)=>{
 let pts=patterns(c)[h],tr=raster(pts),all=record(pts,recv);
 let obs=all.map((v,i)=>i%2?null:v),first,completed;
 let full=inversion(obs,m=>{if(m.key===434)first=Float32Array.from(m.a,x=>x*2);if(m.key==='jepa')completed=m.a});
 let baseline=hybrid(obs,first);
 return {c,h,completed:volError(tr,completed),physics:volError(tr,baseline.v),hybrid:volError(tr,full.v),
  withheldPhysics:traceError(all,baseline.pred),withheldHybrid:traceError(all,full.pred)}
}`)();
let stats=[];
for(let c=0;c<3;c++)for(let h=0;h<2;h++){
 const s=compare(c,h);stats.push(s);console.log(s);
}
fs.writeFileSync('comparison.json',JSON.stringify(stats,null,2))
