// Stylized fossil tracings as simultaneous pressure sources.
function fossil(n){
  const {sin,cos,PI,hypot,exp}=Math,T=2*PI;
  const mix=(x,y,t)=>x*(1-t)+y*t;
  const pts=[];
  function line(fn,a=1,b=a) {
    let v=[fn(0)],l=[0];
    for(let i=1;i<=300;i++){
      let p=fn(i/300),q=v[i-1];
      l.push(l[i-1]+hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]));v.push(p)
    }
    const L=l[300],count=Math.max(1,Math.round(L/.033));
    for(let i=0,j=1;i<=count;++i){
      let r=L*i/count;
      while(j<300 && l[j]<r)++j;
      let t=(r-l[j-1])/(l[j]-l[j-1]);
      pts.push([...v[j-1].map((x,k)=>mix(x,v[j][k],t)),mix(a,b,i/count)]);
    }
  }
  if(n===0) {
    // A bent spine, articulated rays and skull with open eye socket.
    // The curves are in a plane gently folded along the backbone.
    const bend=x=>0.106*sin(4.3*x-.33);
    const surf=(x,y,z=0)=>[x,y+bend(x),z+.048*sin(6*x)+.09*y];
    function b(x,y,u,v,w,h,a=1,d=a,z=0){
      line(t=>surf(x+t*(2*(u-x)+t*(x-2*u+w)),y+t*(2*(v-y)+t*(y-2*v+h)),z+.017*sin(t*PI)),a,d);
    }
    b(-.71,-.033,-.50,.29,-.32,.246);
    b(-.32,.246,-.193,-.084,-.322,-.237);
    b(-.322,-.237,-.525,-.17,-.677,-.100,.92);
    b(-.677,-.10,-.497,-.091,-.402,-.116,.73,.66);
    b(-.71,-.033,-.634,-.012,-.526,-.024,.80,.70);
    line(t=>surf(-.425+.079*cos(T*t),.060+.084*sin(T*t),.029),1.04);
    b(-.402,-.116,-.326,-.051,-.341,.077,.76,.67);
    line(t=>surf(mix(-.26,.494,t),0),1.1,.96);
    for(let i=0;i<7;i++){
      let x=-.184+i*.093;
      let h=[.264,.306,.283,.236,.191,.14,.083][i];
      for(let q of [-1,1]) {
        line(t=>surf(x+h*(.52*t-.132*t*t),h*q*t,
             (.047-.033*i/6)*sin(t*PI*.95)*q),.974,.61)
      }
    }
    // Forked tail.
    for(let q of [-1,1]){
      b(.447,0,.50,q*.177,.665,q*.247,.92,.62);
      b(.447,0,.554,q*.046,.623,q*.143,.85,.71);
      b(.665,q*.247,.593,q*.063,.566,0,.64,.84)
    }
    // A dorsal fan.
    b(.025,.285,.134,.39,.202,.393,.69,.55);
    b(.115,.277,.184,.270,.262,.312,.70,.55);
  }else if(n===1){
    // An expanding spiral with gently curved septa between successive whorls.
    const end=2.47, angle=t=>-.768+T*(end-t),
          radius=t=>.020+.700*(t/end)**1.45;
    const ring=(r,a,z)=>[-.084+r*cos(a),-.035+r*sin(a),z];
    function rim(t){
      let a=angle(t),r=radius(t);
      return ring(r,a,.012*cos(a*3)-.046*(1-r/.72))
    }
    line(t=>rim(t*end),.98,1.08);
    let t=end,k=0;
    while(t>1.22){
      let ri=radius(t-1),ro=radius(t),span=ro-ri;
      line(s=>{
        let r=ri+s*span,a=angle(t)+span*.34*sin(s*PI)/(r+ro);
        return ring(r,a,.012*cos(a*3)-.046*(1-r/.72)+span*.342*sin(s*PI))
      },k===0?1.03:.74,k===0?1:.86);
      t-=Math.max(.037,.112/(T*(ro+ri)*.5));
      k++
    }
  }else throw new Error('Unknown fossil');
  let r=0;for(let p of pts)r=Math.max(r,hypot(p[0],p[1],p[2]));
  if(r>.735)for(let p of pts)for(let j=0;j<3;j++)p[j]*=.735/r;
  const sigma=.028,neighbors=new Float64Array(pts.length).fill(1);
  for(let i=0;i<pts.length;i++){
    let a=pts[i];
    for(let j=0;j<i;j++){
      let b=pts[j],d=(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2;
      if(d>16*sigma*sigma)continue;
      let g=exp(-.5*d/(sigma*sigma));neighbors[i]+=g;neighbors[j]+=g
    }
  }
  pts.forEach((p,i)=>p[3]/=neighbors[i]);
  return pts;
}
