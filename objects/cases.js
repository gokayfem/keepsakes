// Each pin is a positive radial pressure source. The grid is a flat
// unrolled music-box roll: sixteen time slots and six possible pitches.
const tunes=[[0,0,4,4,5,5,4,null,3,3,2,2,1,1,0,null],
             [0,1,2,0,0,1,2,0,2,3,4,null,2,3,4,null]];
function pinXY(col,row){return [(col-7.5)*.089,(row-2.5)*.118]}
function score(n){return tunes[n].map((v,k)=>v===null?null:[...pinXY(k,v),0,1,.026]).filter(Boolean)}
function patterns(item){
 const make=[fossil,message,score][item], arr=[make(0),make(1)];
 // Equal integrated initial pressure in each pair, with a shared five-sigma truncation.
 let sums=arr.map(pts=>pts.reduce((s,p)=>s+p[3]*(p[4]||sig)**3,0));
 return arr.map((pts,h)=>pts.map(p=>[p[0],p[1],p[2],p[3]*Math.sqrt(sums[1-h]/sums[h]),p[4]||sig]))
}
function peaks(vol){
 let n=[],mx=0;
 for(let x=0;x<16;x++){
  let best=0,row=null;
  for(let y=0;y<6;y++){
   let [i,j]=pinXY(x,y).map(u=>Math.round((u/edge+1)*N/2-.5));
   let a=(vol[(i+N*(j+47*N))]+vol[(i+N*(j+48*N))])*.5;
   if(a>best){best=a;row=y}
  }
  n.push([best,row]);mx=Math.max(mx,best)
 }
 return n.map(([a,y])=>a>.51*mx?y:null)
}
function inversion(obs,emit){
 let random=rng(11),even=recv.map((_,i)=>i).filter(i=>!(i%2)),odd=even.map(i=>i+1)
 for(let k=even.length-1;k>0;k--){let j=Math.floor(random()*(k+1));[even[j],even[k]]=[even[k],even[j]]}
 let maxTrace=0;
 for(let tr of obs)if(tr)for(let v of tr)maxTrace=Math.max(maxTrace,Math.abs(v));
 emit({data:{obs,order:even,maxTrace,total:moments(obs).mass}})
 const observed=project(obs,even,(n,a)=>emit({key:n,a}));
 const {pred}=estimate(obs),bp=project(pred,odd);
 let max=0;
 for(let k=0;k<size;k++){
  bp[k]+=observed[k];max=Math.max(bp[k],max)
 }
 emit({key:'jepa',a:bp});emit({data:{gain:1/max}})
 const fit=hybrid(obs,bp,(s)=>emit({data:{it:s.i}}))
 emit({key:'fit',a:fit.v});
 return fit
}
function runCase(item,secret,emit){
 let both=patterns(item),pts=both[secret],t=record(pts,recv.filter((_,i)=>!(i%2)));
 const obs=recv.map((_,i)=>i%2?null:t[i/2]);
 // Blind pressure reconstruction. Neither support nor strength is taken from a template.
 const fit=inversion(obs,emit);
 const decoded=item===2?peaks(fit.v):null;
 // Names refer to two authored choices only. Matching occurs after the fit.
 const grids=both.map(raster),dist=grids.map(a=>volError(fit.v,a));
 const choice=item===2?tunes.findIndex(seq=>seq.every((x,j)=>x===decoded[j])):+(dist[0]>dist[1]);
 const ref=record(pts,recv.filter((_,i)=>i%2)),all=obs.map((v,i)=>v||ref[i>>1])
 emit({key:'truth',a:grids[secret]});
 emit({data:{decoded,choice,secret,dist,
   volErr:volError(grids[secret],fit.v),err:traceError(all,fit.pred),
   recording:all[385],replay:fit.pred[385],ready:true}})
}
