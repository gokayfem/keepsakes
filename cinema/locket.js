// Jewelry is modeled in Z-up coordinates. The inscription relief uses only field().
function makeLocket(THREE,root,closed,open,field){
 const T=THREE,pi=Math.PI,tau=2*pi,{sin,cos,abs,hypot,sqrt,max,min}=Math;
 const vec=(x,y,z)=>new T.Vector3(x,y,z);
 let state=2243;const rnd=()=>((state=(1664525*state+1013904223)>>>0)/4294967296);
 function smooth(a,b,x){let t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
 // Roughness variations and fine handling scratches in the metal.
 function surface(){
   const n=768,v=new Uint8Array(4*n*n);
   for(let j=0;j<n*n;j++){
     const x=j%n,y=j/n|0;let stripe=sin(.081*x+.893*y+.21*sin(.1*x));
     const g=rnd()-.5;
     v.set([126+15*g+stripe*1.65,186+32*g+3*sin(.055*x-.07*y),0,255],4*j)
   }
   for(let k=0;k<5200;k++){
     let x=rnd()*n,y=rnd()*n,l=6+rnd()**4*123;
     let a=rnd()<.45?.66+(.5-rnd())*.16:rnd()*pi,c=cos(a),s=sin(a);
     const strength=.2+.8*rnd();
     for(let t=0;t<l;t++){
       let i=4*(((x+t*c+n)%n|0)+n*((y+t*s+n)%n|0)),d=strength*sin(pi*t/l);
       v[i]=max(0,v[i]-37*d);v[i+1]=min(255,v[i+1]+68*d)
     }
   }
   const tex=new T.DataTexture(v,n,n,T.RGBAFormat);
   tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;
   tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;tex.needsUpdate=true;return tex
 }
 const wear=surface();
 function metal(color,roughness,aged=false,metalness=.88){
    return new T.MeshStandardMaterial({color,metalness,roughness,
      ...(aged?{roughnessMap:wear,bumpMap:wear,bumpScale:.002}:{}),vertexColors:true})
 }
 const hull=metal(0xce914c,.41,true),bright=metal(0xf4c173,.19),rose=metal(0xd5985e,.47,true,.79),brown=metal(0x793c18,.45),pale=metal(0xffdb91,.22);
 const enamel=new T.MeshPhysicalMaterial({color:0x063744,roughness:.31,metalness:.43,clearcoat:.75,clearcoatRoughness:.13,vertexColors:true});
 const emerald=new T.MeshPhysicalMaterial({color:0x0a776a,metalness:.40,roughness:.23,clearcoat:1,clearcoatRoughness:.13,vertexColors:true});
 const jade=new T.MeshPhysicalMaterial({color:0x4bc3bc,roughness:.21,metalness:.18,clearcoat:1,clearcoatRoughness:.16,vertexColors:true});
 const pearl=new T.MeshPhysicalMaterial({color:0xece0c3,metalness:.22,roughness:.24,clearcoat:.78,clearcoatRoughness:.16,vertexColors:true});
 const gem=new T.MeshPhysicalMaterial({color:0x158daf,roughness:.115,metalness:.54,clearcoat:1,clearcoatRoughness:.08,vertexColors:true});
 let group=root;
 const buckets=new Map();
 function add(geo,mat){
   if(!buckets.has(group))buckets.set(group,new Map());
   const b=buckets.get(group);
   if(!b.has(mat))b.set(mat,[]);
   b.get(mat).push(geo)
 }
 function loft(mat,n,m,fn,loop=true){
   const g=new T.BufferGeometry(),p=[],colors=[],ind=[],nx=loop?n:n+1;
   for(let j=0;j<=m;j++)for(let i=0;i<nx;i++){
      let [x,y,z,b=1]=fn(i/n,j/m,i,j);
      p.push(x,y,z);
      colors.push(...(Array.isArray(b)?b:[b,b,b]));
      if(j<m&&i<n){
        const a=j*nx+i,v=j*nx+(i+1)%nx;
        ind.push(a,v,v+nx, a,v+nx,a+nx);
      }
   }
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   g.setIndex(ind);g.computeVertexNormals();add(g,mat)
 }
 function revolve(mat,profile){
   loft(mat,180,profile.length-1,(u,v,i,j)=>{
     let [r,z,a]=profile[j];return [r*cos(u*tau),r*sin(u*tau),z,a]
   })
 }
 function ring(mat,r,z,w){
   add(new T.TorusGeometry(r,w,8,r>.3?160:64).translate(0,0,z),mat)
 }
 function bead(mat,x,y,z,rx,ry=rx,rz=rx,a=0){
   let size=rx>.025?16:10;
   add(new T.SphereGeometry(1,size,size>10?12:8).scale(rx,ry,rz).rotateZ(a).translate(x,y,z),mat)
 }
 function wire(mat,fn,w,n=52,loop=false,faces=7){
   const pts=Array.from({length:n+(loop?0:1)},(_,i)=>vec(...fn(i/n)));
   const curve=new T.CatmullRomCurve3(pts,loop);curve.arcLengthDivisions=n*3;
   add(new T.TubeGeometry(curve,n,w,faces,loop),mat)
 }
 // Rolled gold halves. The seam, pin, clasp and bail remain visible in the reveal.
 revolve(hull,[[.0001,-.198],[.54,-.198],[.74,-.173],[.82,-.144],[.851,-.128],
   [.869,-.11],[.879,-.084],[.879,-.041],[.873,-.02],[.864,-.014],[.839,-.012],
   [.832,-.014],[.818,-.026],[.785,-.056,.6],[.0001,-.071,.65]]);
 ring(bright,.88,-.046,.007);ring(brown,.855,-.013,.007);
 ring(bright,.829,-.015,.009);ring(bright,.809,-.023,.009)
 for(let k=-1;k<2;k++){
   let y=k*.114;
   add(new T.CylinderGeometry(.054,.054,.108,24).translate(-.867,y,-.007),hull);
   for(let h of [-1,1])add(new T.TorusGeometry(.051,.004,6,24).rotateX(pi/2).translate(-.867,y+h*.050,-.007),pale);
 }
 for(let h of [-1,1])bead(bright,-.867,h*.175,-.007,.033,.018,.033);
 bead(hull,.873,0,-.044,.048,.099,.031);
 bead(bright,.874,0,-.035,.056,.093,.017);
 add(new T.CylinderGeometry(.048,.058,.077,24).translate(0,.894,-.025),hull);
 add(new T.TorusGeometry(.05,.011,9,24).rotateX(pi/2).translate(0,.919,-.025),bright);
 // The connector and bail thread through each other in perpendicular planes.
 add(new T.TorusGeometry(.060,.016,11,44).translate(0,.97,-.026),bright);
 for(let x of [-.017,0,.017])add(new T.TorusGeometry(.058,x?.009:.017,11,36).scale(1,1.23,1).rotateY(pi/2).translate(x,1.067,-.026),x?pale:hull);
 // Linked chain draped flat on the tabletop. Adjacent links twist oppositely.
 let chain=new T.CatmullRomCurve3([
   [-3.2,.24],[-2.55,.07],[-1.74,.25],[-1.52,.64],[-1.66,1.04],[-1.46,1.37],[-1.07,1.40],[-.46,1.18],
   [-.18,1.1,-.130],[0,1.094,-.024],[.23,1.138,-.148],[.72,1.36],[1.21,1.37],[1.61,1.01],[1.66,.52],[1.83,.03],[2.38,-.09],[3.12,.12]
 ].map(([x,y,z=-.175])=>vec(x,y,z)));
 let num=Math.floor(chain.getLength()/.071);
 for(let i=0;i<num;i++){
   const t=(i+.5)/num,c=chain.getPointAt(t),dir=chain.getTangentAt(t);
   let ang=(i%2?-.78:.78)+.16*sin(i*.38)+.14*(rnd()-.5);
   let cross=vec(-dir.y,dir.x,0).normalize().applyAxisAngle(dir,ang);
   wire(i%5===2?pale:bright,s=>{
      const p=c.clone().addScaledVector(dir,.045*cos(s*tau)).addScaledVector(cross,.024*sin(s*tau));
      return [p.x,p.y,p.z]
   },.0062,20,true,6)
 }
 group=closed;
 bead(hull,.867,0,.026,.061,.118,.030);
 revolve(hull,[[.01,0],[.843,0],[.866,.003],[.88,.022],[.882,.053],[.875,.076],[.858,.095],
   [.819,.114],[.775,.126],[.708,.137],[.686,.133],[.663,.11,.5],[.01,.105,.5]]);
 ring(bright,.88,.026,.006);
 for(let [r,z,h] of [[.843,.103,.010],[.813,.118,.006],[.772,.129,.006],[.715,.136,.010],[.696,.137,.006]])ring(pale,r,z,h)
 for(let h of [0,1])wire(bright,t=>{
   let a=t*tau,v=a*57+pi*h,r=.792+.008*cos(v);
   return [r*cos(a),r*sin(a),.125+.008*sin(v)]
 },.008,638,true)
 for(let i=0;i<130;i++){
    let a=tau*i/130;
    bead(i%5?bright:pale,.744*cos(a),.744*sin(a),.138,.0155)
 }
 const zface=r=>.189-.113*r*r;
 // Guilloché under a glossy blue enamel. The variation follows the turner's radial pattern.
 loft(enamel,264,78,(u,v)=>{
    const a=tau*u,r=.706*(1.-v),w=.5+.5*sin(185*r+3.1*cos(22*a));
    return [cos(a)*r,sin(a)*r,zface(r)+.00018*w,(.63+.52*w)*smooth(.715,.67,r)]
 });
 ring(bright,.670,zface(.67),.0037)
 // Rose-cut blue stone surrounded by a rope of seed pearls.
 ring(hull,.108,.199,.012);ring(bright,.129,.195,.018);
 for(let j=0;j<28;j++){
   const a=j*tau/28;
   bead(pearl,.131*cos(a),.131*sin(a),.21,.0125)
 }
 ring(pale,.151,.19,.007);
 {
    let p=[],c=[],g=new T.BufferGeometry(),n=12;
    const V=(r,i,z)=>[r*cos(tau*i/n),r*sin(tau*i/n),z];
    const tri=(a,b,e,k)=>{p.push(...a,...b,...e);for(let j=0;j<3;j++)c.push(k,k,k)};
    for(let i=0;i<n;i++){
      const A=V(.107,i,.204),B=V(.107,i+1,.204),L=V(.059,i+.5,.244),M=V(.059,i+1.5,.244);
      tri(A,B,L,.53+.73*rnd());tri(L,B,M,.58+.69*rnd());tri(L,M,[0,0,.254],.67+.31*rnd())
    }
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));
    g.computeVertexNormals();add(g,gem)
    const facets=[],nrm=g.getAttribute("normal").array;
    for(let i=0;i<p.length;i+=9){
      let [x,y,z]=nrm.slice(i,i+3);facets.push(new T.Vector4(x,y,z,x*p[i]+y*p[i+1]+z*(p[i+2]-.204)));
    }
    for(let i=0;i<12;i++){
       let a=tau*(i+.5)/12;facets.push(new T.Vector4(.699*cos(a),.699*sin(a),-.71512,.07224))
    }
    gem.onBeforeCompile=shader=>{
      shader.uniforms.sides={value:facets};
      shader.vertexShader='varying vec3 cutPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n cutPoint=position;');
      shader.fragmentShader='varying vec3 cutPoint;uniform vec4 sides[48];\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 ray=normalize(cutPoint-cameraPosition), surface=inverseTransformDirection(normal,viewMatrix);
         vec3 at=cutPoint-vec3(0.,0.,.204);
         vec3 inc=refract(ray,surface,1./1.717);
         vec3 fac=vec3(.94);
         vec3 rad=.083*textureCubeUV(envMap,envMapRotation * reflect(ray,surface),.047).rgb;
         for(int stepNo=0;stepNo<6;stepNo++){
           float hit=1.;vec3 normalHit=surface;
           for(int j=0;j<48;j++){
             vec4 a=sides[j]; float slope=dot(a.xyz,inc);
             if(slope>.0001){float d=max(0.,a.w-dot(at,a.xyz))/slope;if(d<hit){hit=d; normalHit=a.xyz;}}
           }
           fac*=exp(-vec3(13.,3.77,1.68)*hit);
           at+=inc*hit;
           vec3 leak=refract(inc,-normalHit,1.717);
           if(dot(leak,leak)>.1){
             float a=normalHit.z<0.?.48:.89;
             vec3 room=textureCubeUV(envMap,envMapRotation * leak,.091).rgb;
             rad+=fac*a*(vec3(.012,.023,.039)+min(room,vec3(6.))*1.71);
             fac*=1.-a;
           }
           inc=reflect(inc,normalHit);
         }
         outgoingLight=rad+fac*.14+.15*outgoingLight;
         #include <opaque_fragment>
       `)
    }

 }
 // Cloisonne rosette. Tapered glass panels sit in gold bezels.
 for(let j=0;j<8;j++){
   let a=j*tau/8;
   const pt=(x,y,z)=>[cos(a)*x-sin(a)*y,sin(a)*x+cos(a)*y,zface(hypot(x,y))+z];
   function leaf(m,D,L,W,z,H,W2){
     const f=t=>[D+L*cos(t*tau),W*sin(t*tau)*abs(sin(t*tau))**.57];
     loft(m,48,9,(t,v)=>{
        let [x,y]=f(t),r=cos(v*pi*.498);
        return [...pt(D+r*(x-D),y*r,z+H*sin(v*pi*.5)),.51+.52*smooth(.03,.48,v)]
     })
     wire(bright,t=>pt(...f(t),z+.004),W2,48,true);
   }
   function setting(mat,x,y,z,r,h=r){
      const [X,Y,Z]=pt(x,y,z);
      bead(mat,X,Y,Z,r,r,h)
   }
   leaf(emerald,.306,.153,.071,.005,.024,.009);
   leaf(jade,.325,.092,.034,.025,.018,.005);
   leaf(emerald,.554,.093,.026,.004,.015,.006);
   for(let side of [-1,1]){
     wire(pale,t=>{
       let b=(1.0+2.48*t)*pi,r=.013+.074*t;
       return pt(.531+r*cos(b),side*(.091-r*sin(b)),.006)
     },.0075,45);
     setting(bright,.518,side*.091,.008,.014);
     setting(pearl,.625,side*.088,.008,.015);
     setting(bright,.409,side*.091,.004,.010);
   }
   a+=pi/8;
   leaf(bright,.284,.118,.011,.003,.008,.0045);
   leaf(emerald,.543,.109,.045,.008,.016,.006);
   setting(bright,.392,0,.010,.038,.016);
   setting(pearl,.392,0,.022,.029);
   setting(jade,.544,0,.023,.021)
 }
 group=open;
 // Fine double beaded rim against the inside plate.
 ring(pale,.790,-.024,.006);ring(hull,.766,-.020,.006);
 for(let i=0;i<156;i++){let t=tau*i/156;bead(bright,.777*cos(t),.777*sin(t),-.022,.010)}
 // Curved rose-gold plate with incised and darkened strokes. A square-to-disc
 // map keeps fine Cartesian sampling at the center and a true round perimeter.
 loft(rose,330,330,(u,v)=>{
    let a=2*u-1,b=2*v-1,x=.792*a*sqrt(1-b*b/2),y=.792*b*sqrt(1-a*a/2);
    const r=hypot(x,y),h=max(0,min(1,field(x,y)));
    let incise=smooth(.51,.98,h);
    const d=abs(r-.752);
    let z=-.014-.022*(r/.78)**2-.024*incise-.003*smooth(.008,.001,d);
    let occl=(.96-.7*smooth(.718,.784,r))*(1-.95*smooth(.57,.92,h));
    return [x,y,z,occl]
 },false)
 // Stamp tiny ornamental lozenges above and below the inscription.
 for(let side of [-1,1]){
   let y=side*.54;
   for(let sign of [-1,1])wire(pale,t=>[sign*(.054+.176*t),y,-.025-.003*t*t],.0038,8);
   bead(bright,0,y,-.024,.02,.016,.008)
 }
 // Merge into one indexed draw per material per group.
 for(const [parent,layers] of buckets)for(const [mat,geos] of layers){
   let n=0,m=0;
   for(const g of geos){n+=g.attributes.position.count;m+=g.index?.count??g.attributes.position.count}
   const pos=new Float32Array(3*n),nor=pos.slice(),col=pos.slice().fill(1),uv=new Float32Array(2*n),idx=new Uint32Array(m);
   let offset=0,st=0;
   for(const g of geos){
     const at=g.attributes,nv=at.position.count,ni=g.index?.count??nv;
     pos.set(at.position.array,3*offset);nor.set(at.normal.array,3*offset);
     if(at.color)col.set(at.color.array,3*offset);
     for(let k=0;k<nv;k++){
        const j=k+offset;
        uv[2*j]=.5+.62*pos[3*j]+.29*pos[3*j+2];
        uv[2*j+1]=.5+.62*pos[3*j+1]+.73*pos[3*j+2]
     }
     for(let k=0;k<ni;k++)idx[st+k]=offset+(g.index?g.index.array[k]:k);
     st+=ni;offset+=nv;g.dispose()
   }
   const g=new T.BufferGeometry();
   for(const [k,a] of [['position',pos],['normal',nor],['color',col],['uv',uv]])g.setAttribute(k,new T.BufferAttribute(a,k==='uv'?2:3));
   g.setIndex(new T.BufferAttribute(idx,1));
   const mesh=new T.Mesh(g,mat);
   mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);
 }
}
