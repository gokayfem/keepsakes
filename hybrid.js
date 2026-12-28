// Nonnegative least squares in a compact, smooth basis, initialized with
// backprojection on measured and JEPA-completed traces. Only even sites enter
// the forward residual, and this function never sees the hidden source.
function hybrid(obs,img,log=()=>{},iterations=55){
 const H=.021,scale=.5/H;
 const R=[],P=[];let peak=0;
 for(let k=0;k<img.length;k++){
   let x=coord[k%N],y=coord[k/N%N|0],z=coord[k/(N*N)|0];
   if(x*x+y*y+z*z<.82**2)peak=Math.max(peak,img[k]);
 }
 // Use the inferred volume to select a tractable set of basis centers.
 for(let k=0;k<img.length;k++){
   if(img[k]<.105*peak)continue;
   let x=coord[k%N],y=coord[k/N%N|0],z=coord[k/(N*N)|0];
   if(x*x+y*y+z*z>.818**2)continue;
   R.push([x,y,z]);P.push(img[k]**2/peak*.088);
 }
 // Deterministic subsampling if a drawing fills much of the domain.
 if(R.length>30000){
  let q=rng(43);
  for(let j=30000;j<R.length;j++){
    let b=q()*(j+1)|0;if(b<30000){R[b]=R[j];P[b]=P[j]}
  }
  R.length=P.length=30000
 }
 const n=R.length,S=obs.length/2,F=Float32Array;
 // Deposit each basis center onto two adjacent time bins. Correct the
 // spatial kernel variance for the triangular gridding kernel.
 const w=Math.sqrt(H*H-1/(128*128*6)),half=Math.ceil(5*w*128);
 const ker=F.from({length:half+1},(_,k)=>-k/256*scale*Math.exp(-.5*(k/(w*128))**2)*(H/w)**3);
 let m=new F(n*S);
 for(let s=0;s<S;s++){
  const {x,y,z}=recv[2*s];for(let j=0;j<n;j++){
    let p=R[j];m[s*n+j]=128*Math.sqrt((x-p[0])**2+(y-p[1])**2+(z-p[2])**2)
  }
 }
 let target=F.from(obs.filter(Boolean).flatMap(t=>Array.from(t,v=>v*scale)));
 let b=new F(L),res=new F(L),grad=new F(n);
 let sq=a=>a.reduce((s,v)=>s+v*v,0);
 function loss(c){
  grad.fill(0);let loss=0;
  for(let s=0;s<S;s++){
    b.fill(0);let o=s*n;
    for(let j=0;j<n;j++){
      let d=m[o+j],k=d|0,t=d-k;
      b[k]+=c[j]*(1-t);b[k+1]+=c[j]*t;
    }
    for(let k=4;k<L-4;k++)b[k]*=128/k;
    for(let k=half;k<L-half;k++){
      let v=0;for(let l=1;l<=half;l++)v+=(b[k-l]-b[k+l])*ker[l];
      let r=v-target[s*L+k];loss+=r*r;res[k]=r;
    }
    for(let k=half;k<L-half;k++){
      let v=0;for(let l=1;l<=half;l++)v+=(res[k+l]-res[k-l])*ker[l];
      b[k]=v*128/k;
    }
    for(let j=0;j<n;j++){
      let d=m[o+j],k=d|0;
      grad[j]+=b[k]+(b[k+1]-b[k])*(d-k)
    }
  }
  return loss
 }
 let x=F.from(P),y=x.slice(),next=new F(n),step=.00008;
 // FISTA with a secant-based estimate of the local spectral norm.
 let oldgrad=new F(n),oldy=new F(n),last=Infinity,run=0
 const energy=sq(target)
 for(let i=0;i<iterations;i++){
  let E=loss(y);
  if(i){
    let dg=0,dy=0;
    for(let j=0;j<n;j++){dg+=(grad[j]-oldgrad[j])**2;dy+=(y[j]-oldy[j])**2}
    if(dg>0&&dy>0)step=Math.min(step*1.04,Math.sqrt(dy/dg)*.84)
  }
  if(E>last*1.03)run=0;
  oldgrad.set(grad);oldy.set(y);last=E;
  for(let j=0;j<n;j++){
    next[j]=Math.max(y[j]-step*grad[j],0);
    y[j]=next[j]+(next[j]-x[j])*run/(run+3)
  }
  [x,next]=[next,x];run++;
  if(i%10==0)log({i,n,step,err:Math.sqrt(E/energy)})
 }
 const pts=R.map((p,j)=>[...p,x[j],H]).filter(p=>p[3]>.00001*peak);
 // Reevaluate the continuous radial solution rather than the fast gridded approximation.
 const pred=record(pts);
 let num=0;
 for(let s=0;s<obs.length;s+=2){
   for(let j=0;j<L;j++)num+=((pred[s][j]-obs[s][j])*scale)**2;
   pred[s]=obs[s]
 }
 return {pred,v:raster(pts),resid:Math.sqrt(num/energy),n:pts.length}
}
