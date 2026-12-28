function makeRock(THREE,root,closed,open,field) {
  const {PI,sin,cos,abs,sqrt,max,min,atan2,hypot,floor}=Math,T=2*PI
  function smooth(a,b,t){t=max(0,min(1,(t-a)/(b-a)));return t*t*(3-2*t)}
  function hash(x,y){let v=Math.imul(x,374761393)+Math.imul(y,668265263);v=Math.imul(v^(v>>>13),1274126177);return ((v^(v>>>16))>>>0)/2147483648-1}
  // Piecewise planar facets in the fractured sediment.
  function noise(x,y,f=1){
    x*=f;y*=f
    const i=floor(x),j=floor(y),a=x-i,b=y-j
    return hash(i,j)*(1-max(a,b))+hash(i+1,j+1)*min(a,b)+(a>b?hash(i+1,j):hash(i,j+1))*abs(a-b)
  }
  const mat=new THREE.MeshStandardMaterial({color:0xffffff})
  mat.onBeforeCompile=s=>{
    s.vertexShader='attribute vec4 stoneAttr;varying vec4 shellData;varying vec3 stonePos;\n'+s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n shellData=stoneAttr;stonePos=position;')
    s.fragmentShader=`
    varying vec4 shellData;
    varying vec3 stonePos;
    float rockHash(vec2 p){
      uvec2 a=uvec2(ivec2(p));uint h=a.x*374761393u+a.y*668265263u;
      h=(h^(h>>13u))*1274126177u;
      return float(h^(h>>16u))*(1./2147483648.)-1.;
    }
    float mineral(vec2 p, float scale){
      p*=scale;
      vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(rockHash(i),rockHash(i+vec2(1,0)),f.x),mix(rockHash(i+vec2(0,1)),rockHash(i+vec2(1)),f.x),f.y);
    }
    `+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 pos=stonePos.xy+vec2(.32,.58)*stonePos.z;
    vec2 other=vec2(-stonePos.z+stonePos.y*.53,stonePos.x+stonePos.y*.35);
    float f=min(length(dFdx(stonePos)),length(dFdy(stonePos)));
    float sh=shellData.x;
    float cloud=mineral(pos,3.74)+.44*mineral(other,8.);
    float layers=mineral(vec2(pos.x,pos.y*2.3),15.);
    float coarse=mineral(other,61.);
    float grit=mineral(pos,179.);
    float sand=mineral(stonePos.xy+stonePos.z*vec2(-.67,.03),417.)*(1.-.75*smoothstep(.0017,.005,f));
    float dust=mineral(other,1017.)*(1.-.85*smoothstep(.0007,.002,f));
    float granule=coarse*.18+grit*.29+sand*.61+dust*.67;
    float warp=cloud+.26*layers+.105*coarse+.051*grit+.018*sand;
    float q=dot(stonePos,vec3(.73,1.,-.44))+.036*warp;
    float thin=abs(q+.59+.006*warp);
    float band=min(abs(q-.43),abs(q+.63)*.42);
    float calc=max(1.-smoothstep(.004,.019+.009*layers,band),1.-smoothstep(.002,.006,thin));
    float vein=abs(stonePos.x-stonePos.y*.37-.088+warp*.022);
    float crack=1.-smoothstep(.0007,.0022+f*.35,vein);
    float rust=smoothstep(.12,.72,cloud*.66+layers*.35+.32*granule);
    float pits=smoothstep(.42,.76,grit*.39+coarse*.46-sand*.47);
    vec3 slate=mix(vec3(.074,.083,.091),vec3(.18,.114,.068),rust);
    slate *= exp(.66*warp+.76*granule);
    slate = mix(slate,vec3(.59,.53,.41)*exp(.48*granule+.23*layers),calc*.82);
    float seam=shellData.y;
    float rib=shellData.z;
    float sweep=shellData.w;
    float stripe=sin(sweep*1940.+warp*3.)*(1.-smoothstep(.8,2.,fwidth(sweep)*1400.));
    float fine=mineral(vec2(2.*sweep,shellData.y*.014),499.)*(1.-smoothstep(.8,2.,fwidth(sweep)*1400.));
    float amber=smoothstep(-.67,.73,cloud*.65+layers*.19+fine*.13+coarse*.19+rib*.55);
    vec3 shell=mix(vec3(.175,.063,.016),vec3(.79,.54,.29),amber);
    shell=mix(shell,vec3(.81,.704,.539),.31*calc);
    shell*=exp(.32*granule+.19*fine+.055*stripe+.12*coarse+.29*rib-.26);
    float occlusion=mix(.19,1.,smoothstep(.03,.53,seam));
    diffuseColor.rgb=mix(slate,shell,sh)*mix(1.,occlusion,sh)*(1.-.50*crack-.24*pits);
    float sheen=smoothstep(.22,.81,amber)*sh;
    float bump=(coarse*.0015+grit*.00073+sand*.00048+dust*.00022-pits*.00125)*mix(1.,.38,sh)
              -crack*.0013+sh*(fine*.00038+stripe*.00015);
    `).replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
    vec3 rx=cross(dy,normal),ry=cross(normal,dx);
    normal=normalize(normal-(dFdx(bump)*rx+dFdy(bump)*ry)/max(dot(dx,rx),1.e-11));
    `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=clamp(.84-.21*sh-.21*sheen-.14*granule,.3,.95);')
       .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n metalnessFactor=sheen*.19;')
  }
  function add(parent,g,m){
    let o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;parent.add(o)
    return o
  }
  const radius=t=>.02+.7*(max(0,t)/2.47)**1.45
  function slab(parent,kind,n){
    let vertices=[],attrs=[],faces=[]
    for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
      const u=i/n*2-1,v=j/n*2-1
      let x=u*sqrt(1-.5*v*v),y=v*sqrt(1-.5*u*u)
      const r=hypot(x,y),a=atan2(y,x)
      const radial=.927+.032*cos(3*a)+.028*cos(5*a-1.65)
              +.031*noise(cos(a),sin(a),5)+.007*noise(cos(a),sin(a),20)
      x*=radial*1.046;y*=radial*.93
      const side=sqrt(max(0,1-r**3.6))
      const h=.042*noise(x-y*.75,y+x*.33,4)+.014*noise(x,y,12)+.007*noise(y-x,y,28)+.003*noise(y,x,63)
      let z=-.027+h,sh=0,seam=0,rib=0,sweep=0
      if(kind===0)z=max(-.349,z-.355*side)
      if(kind===1)z+=.40*side+.03*x*side
      if(kind===2){
        const X=x+.084+.004*noise(x,y,14),Y=y+.035+.006*noise(y,x,11)
        const l=hypot(X,Y)
        const end=2.47,a=atan2(Y,X)
        const turns=end-(a+.768)/T
        let d=end*(max(0,l-.02)/.70)**(1/1.45)
        const t=turns+Math.ceil(d-turns)
        const lo=t>1?radius(t-1):0,hi=radius(t),span=hi-lo
        const w=max(0,min(1,(l-lo)/span))
        seam=Math.pow(max(0,sin(w*PI)),.70)
        sweep=t+.34*span*sin(w*PI)/(T*(l+hi))
        sh=smooth(end+.006,end-.003,sweep)
        rib=field(x,y)
        if(!Number.isFinite(rib))rib=0
        // The imaged field shapes the septa. Fine ribs and mineral deposits are illustrative.
        const ridges=.50+.50*cos(sweep*349)
        const hump=.78*seam+.22*sqrt(seam)
        const lift=span*hump*(.287+.113*rib+.034*ridges)
        z+=.055*side
        z+=sh*(lift-h*.8*seam+.003*noise(y,x,45))
      }
      attrs.push(sh,seam,rib,sweep)
      vertices.push(x,y,z)
      if(i&&j){
        const d=j*(n+1)+i,b=d-n-1,c=d-1,a=b-1
        if(kind) faces.push(a,b,d,a,d,c);else faces.push(a,d,b,a,c,d)
      }
    }
    if(kind===2){
      // Keep the fractured rim exactly coincident with the coarser lower half.
      for(let edge of [k=>k,k=>n*(n+1)+k,k=>k*(n+1),k=>k*(n+1)+n])
        for(let k=0;k<n;k+=3)for(let m=0;m<3;m++){
          let a=vertices[edge(k)*3+m],b=vertices[edge(k+3)*3+m]
          vertices[edge(k+1)*3+m]=(2*a+b)/3
          vertices[edge(k+2)*3+m]=(a+2*b)/3
        }
    }
    let g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3))
    g.setAttribute('stoneAttr',new THREE.Float32BufferAttribute(attrs,4))
    g.setIndex(faces);g.computeVertexNormals()
    add(parent,g,mat)
  }
  slab(root,0,132);slab(closed,1,132);slab(open,2,396)
}
