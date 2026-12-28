// Original two-line locket inscriptions. Strokes on a very slightly domed surface.
function message(n) {
  const words=n?['STAY','WILD']:['COME','HOME'];
  const pts=[],width={C:.207,O:.226,M:.255,E:.18,H:.208,S:.203,T:.217,A:.236,Y:.22,W:.305,I:.132,L:.168,D:.23};
  for(let row=0; row<2; row++){
    const chars=Array.from(words[row]), gap=(1.21-chars.reduce((sum,k)=>sum+width[k],0))/3;
    let left=-.605;
    for(const k of chars){
      const w=width[k], by=row?-.383:.073, h=.310;
      function stroke(fn){
        const curve=[], arc=[0];let dist=0;
        for(let j=0;j<=96;j++){
          const [u,v]=fn(j/96),x=left+u*w,y=by+v*h;
          const p=[x,y,.046-.125*(x*x+y*y)];
          curve.push(p);
          if(j){
            const prev=curve[j-1];
            dist+=Math.hypot(x-prev[0],y-prev[1],p[2]-prev[2]);
            arc.push(dist);
          }
        }
        const count=Math.max(1,Math.round(dist/.0235));
        for(let j=0,r=1;j<=count;j++){
          const d=dist*j/count;
          while(r<96&&arc[r]<d)r++;
          const f=(d-arc[r-1])/(arc[r]-arc[r-1]);
          pts.push([...curve[r-1].map((a,l)=>a+f*(curve[r][l]-a)),1]);
        }
      }
      function path(...values){
        for(let j=2;j<values.length;j+=2){
          const [a,b,c,d]=values.slice(j-2,j+2);
          stroke(t=>[a+(c-a)*t,b+(d-b)*t]);
        }
      }
      function pen(...q){
        stroke(t=>[0,1].map(k=>(1-t)**3*q[k]+3*t*(1-t)**2*q[k+2]+3*t*t*(1-t)*q[k+4]+t**3*q[k+6]));
      }
      switch(k){
        case 'C':case 'O':
          stroke(t=>{const d=k==='C'?.64:0,a=d+2*t*(Math.PI-d);return [.5+.5*Math.cos(a),.5+.51*Math.sin(a)]});break;
        case 'M':path(0,0,0,1,.5,.43,1,1,1,0);break;
        case 'E':path(1,1,0,1,0,0,1,0);path(0,.515,.81,.515);break;
        case 'H':path(0,0,0,1);path(0,.51,1,.51);path(1,0,1,1);break;
        case 'S':
          pen(.93,.89,.58,1.17,-.06,.98,.06,.74);
          pen(.06,.74,.13,.47,.93,.55,.955,.28);
          pen(.955,.28,1.,-.01,.31,-.11,.01,.13);break;
        case 'T':path(0,1,1,1);path(.5,1,.5,0);break;
        case 'A':path(0,0,.5,1,1,0);path(.156,.313,.844,.313);break;
        case 'Y':path(0,1,.5,.52,1,1);path(.5,.52,.5,0);break;
        case 'W':path(0,1,.222,0,.5,.68,.778,0,1,1);break;
        case 'I':path(0,1,1,1);path(.5,1,.5,0);path(0,0,1,0);break;
        case 'L':path(0,1,0,0,1,0);break;
        case 'D':path(.275,0,0,0,0,1,.275,1);pen(.275,1,1.236,1,1.236,0,.275,0);break;
      }
      left+=w+gap;
    }
  }
  // Equalize stroke brightness while avoiding hot spots at corners and crossings.
  const neighbors=pts.map(p=>pts.map((q,k)=>{
    const d=(q[0]-p[0])**2+(q[1]-p[1])**2+(q[2]-p[2])**2;
    return d<.014?[k,Math.exp(-d/(2*.028**2))]:null;
  }).filter(Boolean));
  for(let j=0;j<8;j++){
    const next=neighbors.map((near,i)=>pts[i][3]/near.reduce((s,[k,g])=>s+g*pts[k][3],0));
    next.forEach((a,i)=>pts[i][3]=a);
  }
  return pts;
}
