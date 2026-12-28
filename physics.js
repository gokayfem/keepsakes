// R = c = 1 in computation. R = 30 mm and c = 1.5 mm/us for display.
const L=257, N=96, sig=0.028, TAU=Math.PI*2;
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
function receivers(){
 let a=[];const n=20;
 for(let i=0;i<n;i++){
   let phi=(i+.5)*Math.PI/n,s=Math.sin(phi),m=Math.max(6,2*Math.round(34*s)),b=a.length;
   for(let j=0;j<m;j++){
     let t=TAU*(j+i*0.763)/m;
     a.push({x:s*Math.cos(t),y:Math.cos(phi),z:s*Math.sin(t),w:s*Math.sin(Math.PI/n/2)/m,
       near:[-3,-1,1,3].map(k=>b+(j+k+m)%m)})
   }
 }
 return a
}
const recv=receivers();
// Exact 3D homogeneous wave solution for radial initial pressure f with p_t=0:
// r p(r,t) = [(r-t) f(|r-t|) + (r+t) f(r+t)]/2.
// For compact supports strictly inside the measurement surface, second term vanishes.
function record(points,sensors=recv,c=1){
 let a=[];let g=new Float64Array(5001);
 for(let k=0;k<5001;k++)g[k]=Math.exp(-.5*(k/1000)**2);
 for(let {x,y,z} of sensors){
  let tr=new Float32Array(L);
  for(let h=0;h<points.length;h++){
    let p=points[h],w=p[4]||sig,r0=p[5]||0;
    let d=Math.sqrt((x-p[0])**2+(y-p[1])**2+(z-p[2])**2),A=p[3]*.5/d;
    let i0=Math.max(0,Math.ceil(128*(d-5*w-r0)/c)),end=Math.min(256,Math.floor(128*(d+5*w+r0)/c));
    for(let i=i0;i<=end;i++){
      let r=d-i*c/128,f=Math.abs(Math.abs(r)-r0)/w*1000;
      if(f>=5000)continue;
      let k=f|0;
      tr[i]+=A*r*(g[k]+(g[k+1]-g[k])*(f-k))
    }
  }
  a.push(tr)
 }
 return a
}
function twin(hollow){
 // Equal integral in the continuum (corrected for the 5-sigma truncation).
 const w=.043,s=.128,r=.37;
 return [[.12,.1,0,hollow?0.9999853309170821*s**3/(2*w*(w*w+r*r)):1,hollow?w:s,hollow?r:0]]
}
function estimate(obs) {
 // JEPA inference. The withheld traces are absent. All layers are positively homogeneous.
 const [E,A,B,C,D]=weights.map(w=>w.map(row=>Float32Array.from(row)));
 function mul(W,x,rect=false){
  let y=new Float32Array(W.length);
  for(let i=0;i<y.length;i++){
    let f=0,w=W[i];
    for(let j=0;j<x.length;j++) f+=w[j]*x[j];
    y[i]=rect?Math.max(f,0):f
  }
  return y
 }
 const pred=obs.slice(),linear=obs.slice(),win=Float32Array.from({length:48},(_,k)=>Math.pow(Math.sin(Math.PI*(k+.5)/48),4));
 for(let i=1;i<recv.length;i+=2){
  let a=recv[i].near.map(j=>obs[j]),out=new Float32Array(L),sw=new Float32Array(L);
  for(let start=0;start<217; start+=12){
    let k=Math.min(start,209),e=new Float32Array(56);
    for(let b=0;b<4;b++)e.set(mul(E,a[b].subarray(k,k+48)),14*b);
    let z=mul(C,mul(B,mul(A,e,true),true));
    for(let b=0;b<14;b++)z[b]+=(e[14+b]+e[28+b])*.5;
    let o=mul(D,z);
    for(let v=0;v<48;v++){out[k+v]+=win[v]*o[v];sw[k+v]+=win[v]}
  }
  for(let v=0;v<L;v++)out[v]/=Math.max(sw[v],.01);
  pred[i]=out;
  linear[i]=a[1].map((x,k)=>(x+a[2][k])*.5)
 }
 return {pred,linear}
}
// Universal backprojection of filtered pressure with solid-angle quadrature.
const size=N**3,edge=0.93;
const coord=Array.from({length:N},(_,i)=>edge*((2*i+1)/N-1));
function project(traces,ids,cb=null){
 const a=new Float32Array(size),kinds=[1,5,18,55,140,ids.length];
 let sumW=0;
 const dX=new Float64Array(N),uX=new Float64Array(N);
 for(let ii=0;ii<ids.length;ii++){
  let i=ids[ii], {x,y,z,w}=recv[i],t=traces[i],b=new Float64Array(L);
  // 2p - 2t dp/dt, 4th order derivative, pre-divided by distance cubed
  for(let j=2;j<255;j++)b[j]=w*2*(t[j]-j*(8*(t[j+1]-t[j-1])-t[j+2]+t[j-2])/12)*(128/j)**3;
  for(let h=0;h<N;h++){dX[h]=(coord[h]-x)**2;uX[h]=x*coord[h]}
  for(let v=0;v<N;v++){
    let dz=(coord[v]-z)**2,nz=1-z*coord[v];
    for(let l=0;l<N;l++){
     let rad=.92**2-coord[v]**2-coord[l]**2;
     if(rad<=0)continue;
     let left=Math.max(0,Math.ceil((1-Math.sqrt(rad)/edge)*N/2-.5));
     let j=(N*v+l)*N+left,D=dz+(coord[l]-y)**2,q=nz-y*coord[l];
     for(let h=left;h<N-left;h++,j++){
       let d=128*Math.sqrt(D+dX[h]),k=d|0;
       a[j]+=(q-uX[h])*(b[k]+(d-k)*(b[k+1]-b[k]))
     }
    }
  }
  sumW+=w;
  if(cb&&kinds.includes(ii+1)){let out=new Float32Array(size);for(let j=0;j<size;j++)out[j]=a[j]/sumW;cb(ii+1,out)}
 }
 return a
}
function raster(points){
 let out=new Float32Array(size);
 for(let [x,y,z,h,w=sig,r=0] of points){
   let ext=r+w*5,f=(u)=>Math.max(0,Math.min(N-1,Math.round((u/edge+1)*N/2-.5)));
   let end=f(x+ext);
   for(let k=f(z-ext);k<=f(z+ext);k++)for(let j=f(y-ext);j<=f(y+ext);j++){
     let d=(coord[k]-z)**2+(coord[j]-y)**2;
     for(let i=f(x-ext);i<=end;i++){
       let q=(Math.sqrt(d+(coord[i]-x)**2)-r)/w;
       if(Math.abs(q)<5)out[(k*N+j)*N+i]+=h*Math.exp(-.5*q*q);
     }
   }
 }
 return out
}
function moments(tr){
 let a=[0,0,0,0],m=[]
 for(let i=0;i<tr.length;i+=2){
  let s=recv[i],f=0;for(let k=1;k<L;k++)f-=k*tr[i][k]*4*Math.PI/128**2;
  m.push(f);f*=2*s.w;a[0]+=f;a[1]+=f*s.x;a[2]+=f*s.y;a[3]+=f*s.z
 }
 return {mass:a[0],center:a.slice(1).map(x=>3*x/a[0]),m}
}
function traceError(actual,pred){
 let num=0,den=0;
 for(let i=1;i<actual.length;i+=2)for(let j=0;j<L;j++){
  let x=actual[i][j];num+=(pred[i][j]-x)**2;den+=x*x
 }
 return Math.sqrt(num/den)
}
function volError(actual,est){
 let num=0,den=0;
 for(let i=0;i<size;i++){
  if(coord[i%N]**2+coord[Math.floor(i/N)%N]**2+coord[Math.floor(i/(N*N))]**2>.85**2)continue;
  num+=(actual[i]-est[i])**2;den+=actual[i]**2
 }
 return Math.sqrt(num/den)
}
function solve(id,seed,emit,ink=null){
 const isTwin=id=='core'||id=='shell',points=isTwin?twin(id=='shell'):id==="ink"?ink:specimen(id,seed);
 // Even sites only. Generate hidden-site ground truth after both predictors commit.
 let vis=recv.map((s,i)=>i).filter(i=>!(i%2)),other=vis.map(i=>i+1);
 const t=record(points,vis.map(i=>recv[i]));
 let obs=Array.from({length:recv.length},(_,i)=>i%2?null:t[i/2]);
 let rand=rng(11);
 for(let i=vis.length-1;i>0;i--){let j=rand()*(i+1)|0;[vis[i],vis[j]]=[vis[j],vis[i]]}
 emit({type:'data',obs,vis,...moments(obs)});
 let {pred,linear}=estimate(obs);

 function vol(key,a,err=null){emit({type:'vol',key,a,err})}
 let half=project(obs,vis,(n,a)=>vol(n,a));
 function combined(tr){
   let v=project(tr,other);
   for(let i=0;i<size;i++)v[i]+=half[i];
   return v
 }
 const jepa=combined(pred);
 vol('jepa',jepa);
 emit({type:'pred',pred});
 const rad=tryRadial(obs);
 const best=rad||hybrid(obs,jepa,s=>emit({type:'progress',it:s.i}));
 vol('hybrid',best.v);
 emit({type:'fitting',radial:!!rad});
 const active=Float32Array.from(half,x=>2*x);
 const fitOnly=rad||hybrid(obs,active);
 // Only now synthesize the blind test set and reference grid.
 const truth=raster(points);
 let ref=record(points,other.map(i=>recv[i])),all=obs.map((tr,i)=>tr||ref[i>>1]);
 const pair=isTwin?{other:record(twin(id=='core'),[recv[416]])[0],
  ms:ref.map(row=>row.reduce((m,v,k)=>m-k*v*4*Math.PI/128**2,0))}:null;
 emit({type:'scores',pred,all,linear,pair,err:traceError(all,pred),base:traceError(all,linear),
   puretrace:traceError(all,fitOnly.pred),verr:volError(truth,best.v),fit:best.resid,refined:best.pred,radial:!!rad,hyb:traceError(all,best.pred),jerr:volError(truth,jepa)});
 vol('pure',fitOnly.v,volError(truth,fitOnly.v));
 vol('truth',truth);
 emit({type:'half',err1:volError(truth,Float32Array.from(half,x=>2*x))});
 for(let [key,t] of [['linear',linear],['full',all]]){
    let v=combined(t);
    vol(key,v,volError(truth,v))
 }
 emit({type:'done'})
}
