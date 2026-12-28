// A bookmatched walnut music box, with a planar arrangement of the decoded pins.
function makeBox(T,root,closed,open,field,notes){
 const TAU=Math.PI*2,pi=Math.PI,cos=Math.cos,sin=Math.sin,abs=Math.abs,group=o=>{const g=new T.Group();o.add(g);return g;};
 let casework=group(root),lid=group(closed),plate=group(open),car=group(plate),crank=group(casework);
 const rng=(()=>{let s=515;return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)})();
 // Wood fibres, radial figure, pores and rubbed metal, all generated in place.
 let lut=Float32Array.from({length:256*256},rng);
 function noise(x,y){
   let a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);
   let n=(i,j)=>lut[(256*(j&255))+(i&255)];
   return (1-v)*((1-u)*n(a,b)+u*n(a+1,b))+v*((1-u)*n(a,b+1)+u*n(a+1,b+1));
 }
 function texture(size,fn,srgb=false){
   let data=new Uint8Array(4*size*size);
   for(let j=0;j<size;j++)for(let i=0;i<size;i++){
     let c=fn((i+.5)/size-.5,(j+.5)/size-.5),n=4*(i+j*size);
     for(let b=0;b<3;b++)data[n+b]=Math.max(0,Math.min(255,c[b]));
     data[n+3]=255;
   }
   let q=new T.DataTexture(data,size,size,T.RGBAFormat);q.anisotropy=4;q.generateMipmaps=true;q.minFilter=T.LinearMipmapLinearFilter;q.magFilter=T.LinearFilter;q.wrapS=q.wrapT=T.RepeatWrapping;
   if(srgb)q.colorSpace=T.SRGBColorSpace;
   q.needsUpdate=true;return q;
 }
 const grain=texture(1024,(x,y)=>{
   x=abs(x);const a=noise(x*10+1.28,y*9.47),b=noise(x*16+a*3,y*26+a*2);
   const p=x+.095*a+.027*b+.005*noise(31*x+a,33*y+b),q=y+.017*noise(41*x,20*y);
   const strata=noise(p*105,q*11),st=noise(p*615,q*30),v=Math.pow(.36*strata+.24*a+.19*b+.14*st+.07*rng(),1.53);
   return [33+164*v,9+105*v,4+54*v];
 },true);
 const rubbed=texture(512,(x,y)=>{
   const a=noise(x*8+4,y*9)+noise(x*26,y*28)*.39;
   let b=125+39*a+18*noise(x*14,y*400)+68*rng();
   return [b,b,b];
 });
 const wood=new T.MeshPhysicalMaterial({color:0xffe4c6,map:grain,metalness:.05,roughness:.52,specularIntensity:.66,specularColor:0xffdfaf,bumpMap:grain,bumpScale:.0018,clearcoat:.09,clearcoatRoughness:.4});
 const std=(c,r,m=0,t=true)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...t?{roughnessMap:rubbed,bumpMap:rubbed,bumpScale:.00030}:{}});
 const rose=std(0x391807,.44,.03),ebony=std(0x171113,.42,.19),bronze=std(0x8b602c,.50,.84),gold=std(0xe8ac4d,.38,.86),gilt=std(0xffdc89,.28,.81),ivory=std(0xffecd6,.34,.29),steel=std(0xb9bcc6,.34,.89),dark=std(0x282021,.63,.57),base=std(0x32434b,.48,.69),ink=std(0x141d24,.62,.28),ruby=std(0x770911,.15,.36,false);
 // A single buffer per material for each rigid assembly.
 function mesh(parent,geo,mat,x=0,y=0,z=0){
  let o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o;
 }
 function batch(obj){
   let bins=new Map;
   for(let o of [...obj.children]){
     if(!o.isMesh){batch(o);continue}
     let a=bins.get(o.material)||[];a.push(o);bins.set(o.material,a)
   }
   for(let [mat,parts] of bins){
    if(parts.length===1&&mat!==wood)continue;
    const np=parts.reduce((n,p)=>n+p.geometry.attributes.position.count,0);
    const ni=parts.reduce((n,p)=>n+(p.geometry.index?p.geometry.index.count:p.geometry.attributes.position.count),0);
    const pos=new Float32Array(np*3),norm=new Float32Array(np*3),uv=new Float32Array(np*2),ind=new Uint32Array(ni);
    let k=0,j=0;
    for(let p of parts){
      p.updateMatrix();let g=p.geometry;g.applyMatrix4(p.matrix);let a=g.attributes;
      pos.set(a.position.array,3*k);norm.set(a.normal.array,3*k);if(a.uv)uv.set(a.uv.array,k*2);
      if(g.index)for(let i=0;i<g.index.count;i++)ind[j++]=g.index.array[i]+k;
      else for(let i=0;i<a.position.count;i++)ind[j++]=i+k;
      k+=a.position.count;obj.remove(p);g.dispose();
    }
    if(mat===wood)for(let k=0;k<np;k++){
      let [x,y,z]=pos.subarray(3*k,3*k+3),[nx,ny,nz]=norm.subarray(3*k,3*k+3);
      uv[2*k]=.5+.468*(abs(nz)>.65?x:z+.3);uv[2*k+1]=.5+.468*(abs(nz)>.65?y:abs(nx)>abs(ny)?y:x)
    }
    let g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(pos,3));g.setAttribute("normal",new T.BufferAttribute(norm,3));g.setAttribute("uv",new T.BufferAttribute(uv,2));g.setIndex(new T.BufferAttribute(ind,1));mesh(obj,g,mat)
   }
 }
 function cyl(g,x,y,z,r,h,m,sides=40,rt=r){let geo=new T.CylinderGeometry(rt,r,h,sides,1,false);geo.rotateX(pi/2);return mesh(g,geo,m,x,y,z)}
 function ball(g,x,y,z,r,m,b=r,c=r){let p=mesh(g,new T.SphereGeometry(r,r>=.024?24:14,r>=.024?15:8),m,x,y,z);p.scale.set(1,b/r,c/r);return p}
 function wire(g,x,y,z,r,w,m){return mesh(g,new T.TorusGeometry(r,w,8,36),m,x,y,z)}
 function bar(g,x,y,z,w,h,d,m){return mesh(g,new T.BoxGeometry(w,h,d),m,x,y,z)}
 function screw(g,x,y,z,r=.014,m=steel){
   cyl(g,x,y,z-.002,r*1.18,.004,dark,24);cyl(g,x,y,z,r,.005,m,22,r*.88);
   bar(g,x,y,z+.0028,r*1.79,r*.19,.001,ink).rotation.z=rng()*pi;
 }
 function rect(w,h,r){
   let s=new T.Shape;
   s.moveTo(-w+r,-h);s.lineTo(w-r,-h);s.quadraticCurveTo(w,-h,w,-h+r);s.lineTo(w,h-r);s.quadraticCurveTo(w,h,w-r,h);s.lineTo(-w+r,h);
   s.quadraticCurveTo(-w,h,-w,h-r);s.lineTo(-w,-h+r);s.quadraticCurveTo(-w,-h,-w+r,-h);s.closePath();
   return s
 }
 function extrusion(g,s,z,h,b,m,x=0,y=0,Q=8){
   return mesh(g,new T.ExtrudeGeometry(s,{steps:1,curveSegments:Q,bevelEnabled:b>0,bevelSegments:3,bevelThickness:b,bevelSize:b,depth:Math.max(.0001,h-2*b)}),m,x,y,z+b)
 }
 function shell(g,z,w,h,d,m,b=.006,r=.03,thick=0,x=0,y=0){
   let s=rect(w-b,h-b,r);
   if(thick)s.holes.push(new T.Path(rect(w-thick+b,h-thick+b,Math.max(.002,r-thick)).getPoints(6).reverse()));
   return extrusion(g,s,z,d,b,m,x,y);
 }
 function tube(g,pts,r,m){
   let p=new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v)));
   return mesh(g,new T.TubeGeometry(p,Math.max(2,Math.min(72,pts.length*4)),r,8,false),m)
 }
 // Front and back mouldings on a hollow wooden frame.
 for(let a of [-1,1])for(let b of [-1,1]){
   ball(casework,a*.912,b*.542,-.438,.060,bronze,.060,.062);
   cyl(casework,a*.912,b*.542,-.414,.070,.021,gold,42)
 }
 shell(casework,-.418,1.049,.659,.073,wood,.018,.036);
 shell(casework,-.35,1.032,.643,.019,gold);
 shell(casework,-.345,1.018,.629,.502,wood,.014,.030,.081);
 shell(casework,.142,1.025,.636,.020,bronze,.007,.025,.080);
 shell(casework,.153,1.028,.639,.017,gold,.006,.025,.083);
 shell(casework,.162,1.017,.628,.010,ebony,.003,.025,.056);
 shell(casework,.166,1.012,.623,.009,wood,.002,.025,.047);
 shell(casework,-.285,1.019,.630,.006,gold,.001,.028,.009);
 shell(casework,.094,1.019,.630,.006,gold,.001,.028,.009);
 for(let side of [-1,1]){
  let hinge=group(casework);hinge.position.set(side*.657,.632,.174);hinge.rotation.y=pi/2;
  for(let b=-3;b<=3;b++)cyl(hinge,0,0,.043*b,.036,.041, b%2?gold:bronze);
  ball(hinge,0,0,-.15,.034,gilt,.034,.012);ball(hinge,0,0,.15,.034,gilt,.034,.012);
  shell(casework,.171,.142,.029,.01,bronze,.003,.005,0,side*.657,.603);
  for(let b of [-1,1])screw(casework,side*.657+b*.092,.586,.181,.011,gilt);
 }
 let clasp=group(casework);clasp.position.set(0,-.627,.092);clasp.rotation.x=pi/2;
 shell(clasp,-.003,.096,.096,.026,bronze,.009,.033);
 shell(clasp,.022,.083,.083,.006,gold,.002,.030,.0058);
 for(let a of [-1,1])screw(clasp,.064*a,0,.023,.012);
 cyl(clasp,0,0,.032,.042,.015,gold);wire(clasp,0,0,.043,.035,.003,gilt);
 ball(clasp,0,0,.043,.031,bronze,.031,.014);
 crank.position.set(1.012,.116,-.085);crank.rotation.y=pi/2;
 cyl(crank,0,0,.014,.105,.025,bronze);wire(crank,0,0,.026,.095,.005,gold);
 cyl(crank,0,0,.042,.071,.055,gold,40,.047);
 for(let a of [-1,1])screw(crank,0,a*.082,.027,.009);
 cyl(crank,0,0,.105,.025,.094,steel);cyl(crank,0,0,.136,.030,.012,gold);
 let wing=group(crank);wing.position.z=.15;wing.rotation.z=-.335;
 shell(wing,0,.024,.142,.027,bronze,.006,.014,0,0,-.124);
 shell(wing,.018,.015,.124,.009,gold,.003,.011,0,0,-.125);
 cyl(wing,0,0,.014,.039,.048,gold);screw(wing,0,0,.040,.026,bronze);
 cyl(wing,0,-.25,.045,.025,.074,gold);wire(wing,0,-.25,.077,.025,.003,gilt);
 let profile=[[0,0],[.026,0],[.034,.007],[.034,.015],[.030,.023],[.029,.038],[.032,.067],[.045,.100],[.047,.12],[.044,.133],[.031,.145],[0,.151]];
 let knob=mesh(wing,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),40),ebony,0,-.25,.081);knob.rotation.x=pi/2;
 wire(wing,0,-.25,.096,.034,.003,gold);wire(wing,0,-.25,.204,.046,.003,gold);ball(wing,0,-.25,.229,.016,gold,.016,.005);
 // The raised lid and the marquetry sit in one rigid assembly.
 shell(lid,.176,1.035,.646,.096,wood,.018,.031);
 shell(lid,.197,1.056,.668,.052,wood,.018,.039);
 shell(lid,.254,1.025,.634,.025,gold,.009,.038);
 shell(lid,.270,1.018,.627,.050,wood,.021,.034);
 shell(lid,.317,.959,.569,.005,ebony,.001,.020,.046);
 for(let d of [.003,.039,.060])shell(lid,.316,.959-d,.569-d,.008,gold,.001,.024,.0048);
 for(let side of [-1,1]){
  for(let row=-18;row<=18;row++)bar(lid,row*.049,side*.546,.323,.014,.014,.002,row%2===0?ivory:gilt).rotation.z=pi/4;
  for(let col=-10;col<=10;col++)bar(lid,side*.936,col*.049,.323,.014,.014,.002,col%2===0?ivory:gilt).rotation.z=pi/4;
 }
 function leaf(x,y,X,Y,w,m=gold){
   let d=Math.hypot(X-x,Y-y),s=new T.Shape();
   s.moveTo(0,0);s.quadraticCurveTo(.46*d,-1.7*w,d,0);s.quadraticCurveTo(.52*d,2.25*w,0,0);s.closePath();
   let ob=extrusion(lid,s,.320,.008,.0018,m,x,y,9);ob.rotation.z=Math.atan2(Y-y,X-x);
 }
 function star(x,y,a,b,m){
  let p=bar(lid,x,y,.324,.02,.02,.007,m);p.rotation.z=pi/4;
  for(let k of [-1,1]){leaf(x,y,x+k*a,y,.0045,m);leaf(x,y,x,y+k*b,.006,m)}
 }
 for(let dir of [-1,1]){
  let arc=(t,r=.44)=>[dir*1.22*r*sin(t),.035-r*cos(t),.324];
  let curve=Array.from({length:23},(_,k)=>arc(k*.111));tube(lid,curve,.004,gold);
  for(let j=0;j<10;j++){
   let t=.204+.22*j,[x,y]=arc(t);
   let [a,b]=arc(t+.21,.503),[c,d]=arc(t+.232,.390);
   leaf(x,y,a,b,.017,gold);leaf(x,y,c,d,.012,ivory);
  }
  leaf(...arc(2.432).slice(0,2),...arc(2.701).slice(0,2),.013,gilt);
  for(let sign of [-1,1]){
   let x=.778*dir,y=.405*sign;
   leaf(x,y,x-.14*dir,y+.007*sign,.018,ivory);
   leaf(x,y,x+.007*dir,y-.14*sign,.018,ivory);
   leaf(x,y,x-.104*dir,y-.106*sign,.021,gold);
   let a=Array.from({length:12},(_,j)=>[(.905-.151*cos(j*pi/22))*dir,(.518-.151*sin(j*pi/22))*sign,.324]);
   tube(lid,a,.0037,gilt);
   star(dir*.855,sign*.464,.016,.023,gold);
   for(let k=1;k<=3;k++)ball(lid,.676*dir-.018*dir*k,.297*sign-.018*k*sign,.324,.009-.0018*k,gold)
  }
  star(.733*dir,0,.035,.061,gilt);
  for(let k of [-1,1])ball(lid,.733*dir,.094*k,.322,.009,gold,.009,.003);
 }
 star(0,.386,.037,.046,gilt);star(0,-.407,.021,.028,ivory);
 // Pierced lyre with scrolled arms, eight strings and pegs.
 for(let side of [-1,1]){
   let s=new T.Shape;let B=(a,b,c,d,e,f)=>s.bezierCurveTo(side*a,b,side*c,d,side*e,f);
   s.moveTo(0,-.294);B(.167,-.287,.282,-.191,.215,-.037);B(.178,.049,.154,.13,.194,.181);
   B(.22,.222,.205,.293,.253,.299);B(.30,.307,.319,.243,.275,.229);B(.306,.244,.26,.267,.248,.239);
   B(.223,.189,.325,.184,.322,.270);B(.319,.348,.201,.361,.185,.268);B(.161,.159,.101,.11,.156,-.056);
   B(.182,-.137,.141,-.173,.115,-.179);s.lineTo(0,-.179);s.closePath();
   extrusion(lid,s,.32,.016,.003,gold,0,0,12);
   tube(lid,[[.116,-.247],[.189,-.178],[.194,-.088],[.150,.074],[.177,.183],[.203,.263],[.222,.306]].map(([x,y])=>[side*x,y,.336]),.0048,ivory)
 }
 shell(lid,.324,.224,.011,.014,gold,.003,.005,0,0,.195);
 shell(lid,.322,.135,.015,.013,gold,.004,.007,0,0,-.293);
 shell(lid,.321,.142,.006,.010,ivory,.003,.003,0,0,-.313);
 for(let j=0;j<8;j++){
  let x=(j-3.5)*.029;
  tube(lid,[[x,.238,.329],[x,-.186,.329]],.0037,gilt);
  ball(lid,x,.238,.328,.0088,ivory);
 }
 ball(lid,0,.198,.336,.071,gilt,.019,.008);ball(lid,0,-.222,.335,.093,bronze,.031,.008);
 ball(lid,0,-.221,.344,.060,gilt,.025,.009);ball(lid,0,-.221,.350,.020,ivory,.020,.008);
 // Floating steel score with six engraved channels.
 const pitch=.089,dy=.118,heads=[],tines=[],gears=[];
 shell(plate,-.19,.932,.543,.075,dark,.013,.045);
 shell(plate,-.11,.751,.379,.062,bronze,.01,.025);
 shell(plate,-.064,.743,.367,.027,base,.008,.026);
 shell(plate,-.038,.732,.357,.003,gold,.0007,.022,.0038);
 for(let i=0;i<6;i++){
   let y=(i-2.5)*dy;
   bar(plate,0,y,-.0364,1.384,.009,.001,ink);
   bar(plate,0,y-.0046,-.0364,1.384,.0032,.0013,bronze);
   for(let j=0;j<16;j++){
     let x=(j-7.5)*pitch;
     if(i!==notes[j]){
      cyl(plate,x,y,-.0361,.0095,.0016,bronze,16);
      cyl(plate,x,y,-.0352,.0079,.0011,ink,16);
     }else{
      let mat=gilt.clone();mat.emissive.setRGB(1,.34,.036);mat.emissiveIntensity=0;heads.push({mat,j,i});
      cyl(plate,x,y,-.035,.029,.004,ink);
      cyl(plate,x,y,-.032,.026,.005,bronze,40,.022);
      cyl(plate,x,y,-.015,.013,.029,gold);
      ball(plate,x,y,0,.024,mat,.024,.022);
     }
   }
 }
 for(let s of [-1,1]){
   for(let v of [-1,1])screw(plate,s*.707,v*.33,-.035,.014);
   shell(plate,-.112,.803,.056,.048,bronze,.009,.016,0,0,s*.453);
   bar(plate,0,s*.458,-.058,1.535,.063,.014,dark);
   for(let i=-41;i<=41;i++)bar(plate,i*.018,s*.412,-.055,.009,.021,.016,gold);
   for(let y of [.438,.48])cyl(plate,0,s*y,.011,.011,1.539,steel,24).rotation.y=pi/2;
   for(let v of [-1,1]){
     shell(plate,-.078,.025,.050,.109,gold,.008,.013,0,v*.776,s*.455);
     screw(plate,v*.776,s*.453,.033,.016)
   }
   shell(car,-.008,.031,.051,.052,bronze,.006,.014,0,0,s*.453);
   shell(car,.04,.028,.048,.012,gold,.004,.010,0,0,s*.453);
   cyl(car,0,s*.46,.055,.024,.012,bronze);wire(car,0,s*.46,.061,.019,.0025,gilt);
   ball(car,0,s*.46,.056,.016,ruby,.016,.010);
 }
 // Train of pierced wheels in the side channels.
 function wheel(x,y,z,N,sgn,m){
   let g=group(plate);g.position.set(x,y,z);
   let r=N*.0026,s=new T.Shape;
   for(let j=0;j<N;j++)for(let k=0;k<4;k++){
     let a=TAU*(j+[0,.116,.48,.596][k])/N, v=r+((k===0||k===3)?-.004:.0038);
     s[j+k===0?'moveTo':'lineTo'](cos(a)*v,sin(a)*v)
   }
   s.closePath();
   for(let j=0;j<6;j++){let h=new T.Path,a=TAU*j/6;h.absarc(r*.568*cos(a),r*.568*sin(a),r*.205,0,TAU,true);s.holes.push(h)}
   extrusion(g,s,0,.014,.0006,m,0,0,6);
   wire(g,0,0,.014,r*.826,.0013,gilt);
   cyl(g,0,0,.021,r*.33,.017,bronze);cyl(g,0,0,.03,r*.25,.004,gold);
   screw(g,0,0,.032,r*.135);
   gears.push({g,N,sgn})
 }
 for(let k of [-1,1]){
   let y=-.321,last=0,s=1,offset=0;
   for(let n of [31,20,29,32,16,28]){
     if(last)y+=.0026*(n+last);
     if(last)offset=(.5-offset+.5*n)%1;
     wheel(.842*k,y*k,-.034,n,s*k,s===1?gold:bronze);gears[gears.length-1].phase=k*pi/2+TAU*(offset-.298)/n;
     last=n;s=-s;
   }
   for(let j of [-1,1])screw(plate,.873*k,.468*j,-.108,.021,gilt)
 }
 // A moving comb traverses both guide rods, with a spring finger per pitch.
 shell(car,.031,.012,.439,.022,bronze,.004,.008);
 bar(car,-.004,0,.0545,.003,.850,.003,gilt);
 for(let i=0;i<6;i++){
   let y=(i-2.5)*dy,p=group(car);p.position.set(0,y,.053);tines.push(p);
   let arm=bar(p,.027,0,-.008,.057,.013,.0035,steel);arm.rotation.y=.293;
   tube(p,[[.052,0,-.015],[.058,0,-.021],[.061,0,-.034]],.0037,gilt);
   screw(car,0,y,.055,.008,gilt)
 }
 batch(casework);batch(lid);batch(plate);
 function play(cursor,seconds){
    let t=Math.max(-.02,Math.min(16.23,cursor||0));
    car.position.x=(t-7.5)*pitch-.05;
    for(let i=0;i<6;i++)tines[i].rotation.y=0;
    for(let {mat,j,i} of heads){
       let age=cursor-j;
       mat.emissiveIntensity=age>=0?3.8*Math.exp(-age*4.2):0;
       if(age>=0&&age<.98)tines[i].rotation.y=-.09*cos(age*44)*Math.exp(-age*7);
    }
    for(let {g,N,sgn,phase} of gears)g.rotation.z=phase+sgn*27*t/N;
 }
 play(-1,0);return play
}
