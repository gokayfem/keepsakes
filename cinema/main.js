import * as T from 'three'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
const N=96,V=T.Vector3,pi=Math.PI,sat=x=>Math.min(1,Math.max(0,x)),smooth=x=>sat(x)**2*(3-2*sat(x)),s=(a,b,t)=>smooth((t-a)/(b-a)),mix=(a,b,t)=>a+(b-a)*t;
function lookup(im){
 const cubic=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*b-3*c+d-a)));
 return (x,y)=>{
  x=(x/.93+1)*48-.5;y=(y/.93+1)*48-.5;
  if(x<1||x>93||y<1||y>93)return 0
  const u=x|0,v=y|0;
  function line(j){const l=u+96*j;return cubic(im[l-1],im[l],im[l+1],im[l+2],x-u)}
  return sat(cubic(line(v-1),line(v),line(v+1),line(v+2),y-v))
 }
}
const read=async url=>(await fetch(url)).text()
window.setup=async function(kind,W,H,proto=false){
 const r=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'})
 window.r=r;r.setSize(W,H);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
 document.body.appendChild(r.domElement)
 const c=new T.PerspectiveCamera(22,W/H,.40,60),sc=new T.Scene();
 c.up.set(0,1,0);
 let res=[18,140,'jepa','fit'];
 let [hdr,im,notes,comp,finish,...tex]=await Promise.all([new HDRLoader().loadAsync('studio.hdr'),read(kind+'.json'),read('notes.json'),read('compose.glsl'),read('finish.glsl'),...res.map(async k=>{
  let raw=new Uint8Array(await (await fetch(kind+'-'+k+'.raw')).arrayBuffer());
  let tx=new T.Data3DTexture(raw,96,96,96);tx.format=T.RedFormat;tx.minFilter=tx.magFilter=T.LinearFilter;tx.unpackAlignment=1;tx.needsUpdate=true;return tx;
 })])
 hdr.mapping=T.EquirectangularReflectionMapping;sc.environment=hdr;sc.environmentIntensity=[.52,.68,.61][kind];
 sc.environmentRotation.set(pi/2,[.5,1.4,2.4][kind],0);
 const light=new T.DirectionalLight(0xffead2,[3.1,2.26,2.45][kind]);light.position.set(-3,2,3.4);
 sc.add(light);light.castShadow=true;
 Object.assign(light.shadow.camera,{near:.5,far:10,left:-2.7,right:2.7,bottom:-2.7,top:2.7});light.shadow.mapSize.set(2048,2048);light.shadow.normalBias=.0022;light.shadow.bias=-.00024
 const fill=new T.DirectionalLight(0xb3dbff,.66);fill.position.set(3,1.5,1);sc.add(fill)
 const root=new T.Group(),open=new T.Group(),closed=new T.Group();
 const floor=[-.35,-.20,-.50][kind];
 sc.add(root,open,closed);
 const tl=new T.TextureLoader();
 function mount(geom,mat,x=0,y=0,z=floor){let mesh=new T.Mesh(geom,mat);mesh.position.set(x,y,z);mesh.receiveShadow=true;sc.add(mesh);return mesh}
 if(kind===1){
   const plane=new T.PlaneGeometry(12,12,240,240),a=plane.attributes.position;
   for(let i=0;i<a.count;i++){
     let x=a.getX(i),y=a.getY(i),q=Math.abs(x)-.26*y-.16*Math.sin(1.73*y),m=s(1,1.62,q)
     a.setZ(i,m*(.055*Math.sin(8*q-1.48*y)+.125*Math.sin(4*q-.97*y)+.10)+.002*Math.sin(y*27+x))
   }
   plane.computeVertexNormals();
   let ar=new Uint8Array(1024*1024);for(let i=0;i<ar.length;i++)ar[i]=49+110*(Math.sin(i*2.98)*.67+.3*Math.sin((i>>10)*3.1425)+1)*.5+Math.random()*90;
   let tx=new T.DataTexture(ar,1024,1024,T.RedFormat);tx.generateMipmaps=true;tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(9,9);tx.magFilter=T.LinearFilter;tx.minFilter=T.LinearMipmapLinearFilter;tx.needsUpdate=true;
   let fabric=mount(plane,new T.MeshPhysicalMaterial({color:0x172832,sheen:.86,sheenColor:0x527989,sheenRoughness:.83,roughness:.91,bumpMap:tx,bumpScale:1.5}),0,0,floor-.001);fabric.castShadow=true;
 }else{
   let [map,normalMap]=await Promise.all(['Diffuse','nor_gl'].map(j=>tl.loadAsync('wood_table_'+(kind?'001':'worn')+j+'.jpg')));
   for(let tx of [map,normalMap]){tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(6,6);tx.offset.set(.14,.31);tx.anisotropy=4}
   map.colorSpace=T.SRGBColorSpace;
   mount(new T.PlaneGeometry(42,42),new T.MeshStandardMaterial({map,normalMap,normalScale:new T.Vector2(.56,.56),roughness:.86,color:kind?0x959495:0xb3aca4})).rotation.z=kind?1.27:.18;
 }
 if(kind===2)T.ShaderChunk.envmap_physical_pars_fragment=T.ShaderChunk.envmap_physical_pars_fragment.replace('return envMapColor.rgb * envMapIntensity;', 'return mix(vec3(.056,.027,.009),envMapColor.rgb * envMapIntensity,smoothstep(-.52,.26,reflectVec.z));');
 let melody=JSON.parse(notes),up;
 if(proto){
   let g=new T.CylinderGeometry(.88,.88,.3,128);g.rotateX(pi/2);
   for(let el of [open,closed]){let m=new T.Mesh(g,new T.MeshStandardMaterial({color:0xf7bc61,metalness:1,roughness:.35}));m.castShadow=m.receiveShadow=true;el.add(m)}
 }else up=[window.makeRock,window.makeLocket,window.makeBox][kind](T,root,closed,open,lookup(JSON.parse(im)),melody);
 const targets=[1,1,0].map(b=>{
 let t=new T.WebGLRenderTarget(W,H,{samples:b?2:0,type:T.HalfFloatType,depthBuffer:!!b,generateMipmaps:!b,minFilter:b?T.LinearFilter:T.LinearMipmapLinearFilter});
 if(b)t.depthTexture=new T.DepthTexture(W,H,T.UnsignedIntType);return t;
 })
 const U={base:targets[0].texture,inner:targets[1].texture,d0:targets[0].depthTexture,d1:targets[1].depthTexture,C:targets[2].texture,sz:new T.Vector2(W,H),iw:new T.Matrix4(),eye:c.position,focusD:4,lens:1,exposure:[1.0,.94,.96][kind],velocity:new T.Matrix4(),tm:0,kind,stage:0,src0:tex[0],src1:tex[0],part:0,fade:0,pin:new T.Vector3(),floorZ:floor};
 for(let k of Object.keys(U))U[k]={value:U[k]};
 const pp=new T.Scene(),o=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const quad=new T.Mesh(new T.PlaneGeometry(2,2));pp.add(quad);
 const mats=[comp,finish].map(f=>new T.ShaderMaterial({uniforms:U,depthWrite:false,depthTest:false,vertexShader:'varying vec2 vUV;void main(){vUV=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:f}));
 let prev=-3,stats=[]
 window.U=U;window.sc=sc;window.c=c;window.light=light;window.fill=fill;
 let last=-Infinity; window.frame=(t,show=false,override)=>{
  let cursor=(t-11.25)/.52,idx=Math.floor(cursor),n=melody[idx];
  if(typeof up==='function')up(cursor,t);
  U.pin.value.set((idx-7.5)*.089,(n-2.5)*.118,n!=null?Math.exp(-3.3*(cursor-idx)):0)
  U.tm.value=t;
  let [tx,ty,tz,hh,ax,ay,roll,fd,iris]=override||shot(kind,t);
  U.velocity.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);
  const at=new V(tx,ty,tz),distance=hh/(2*Math.tan(c.fov*pi/360));
  c.position.set(Math.sin(ax)*Math.cos(ay),Math.sin(ay),Math.cos(ax)*Math.cos(ay)).multiplyScalar(distance).add(at);
  c.lookAt(at);c.rotateZ(roll);c.updateMatrixWorld();U.iw.value.multiplyMatrices(c.matrixWorld,c.projectionMatrixInverse);
  if(t>last&&t-last<.05&&![3.6,12.88,15.33,19.17].some(y=>last<y&&t>=y))U.velocity.value.multiply(U.iw.value);
  else U.velocity.value.identity();
  last=t;
  U.focusD.value=distance+fd;U.lens.value=iris;
  let z=sat((t-6.05)/2.94)*3,k=Math.min(2,z|0);U.src0.value=tex[k];U.src1.value=tex[k+1];U.part.value=smooth(z-k)
  let which=t<9.4?0:t>=11?2:1;
  U.stage.value=which;
  U.fade.value=(kind?s(-.05,.26,t):1)*(1-s(kind==2?20.65:15.7,kind==2?22:16,t));
  for(let q=0;q<=1;q++){
    if((q===0&&which===2)||(q===1&&which===0))continue
    closed.visible=!q;open.visible=!!q;
    r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=q!==prev||kind===2;prev=q;
    r.setRenderTarget(targets[q]);r.render(sc,c);stats[q]=[r.info.render.calls,r.info.render.triangles];
  }
  for(let j=0;j<2;j++){quad.material=mats[j];r.setRenderTarget(j?null:targets[2]);r.render(pp,o)}
  return show?stats:r.domElement.toDataURL('image/jpeg',.972).split(',')[1]
 }
}
function shot(kind,t){
 function track(a,b,z){return a.map((v,i)=>mix(v,b[i],z))}
 // Look-at xyz, vertical field, camera tilt on both axes, roll, focus offset, aperture
 let k=t/3.6;
 if(t<3.60){
  if(kind==0)return track([-.27,-.07,.25,.78,-.52,-.83,-.17,-.09,52],[.04,.02,.2,1.31,.03,-.73,-.07,-.12,32],k);
  if(kind==1)return track([-.23,-.18,.13,.58,-.38,-.78,-.31,.012,84],[.09,.06,.13,.88,.31,-.71,.06,-.071,68],k);
  return track([.77,-.12,.09,1.07,.76,-.51,.23,-.08,48],[.08,-.04,.28,1.04,.37,-.72,.1,-.03,50],k)
 }
 if(kind===0&&t>=12.88)return track([.14,-.016,.055,.88,.39,-.68,-.26,-.03,46],[-.06,.01,.055,.74,.025,-.63,-.12,.04,59],(t-12.88)/3.12);
 if(kind===1&&t>=12.88)return track([-.09,0,.0,1.27,-.37,-.54,.20,0,29],[.005,.0,.0,1.13,-.078,-.42,.095,0,21],(t-12.88)/3.12)
 if(kind===2&&t>=15.33&&t<19.17)return track([-.08,.08,0,.91,-.08,-.59,-.21,-.012,38],[.51,-.13,0,.84,.13,-.57,-.14,-.064,37],(t-15.33)/3.84)
 if(kind===2&&t>=19.17)return track([0,.01,0,1.48,.16,-.32,.13,.004,17],[.072,-.05,-.12,2.14,.31,-.44,.21,-.11,21],s(18.29,22.15,t))
 const a=[[0,0,0,2.25,-.26,-.41,-.17,-.24,27],[0,.056,0,2.28,-.21,-.34,-.24,-.147,24],[.085,-.12,0,2.04,.086,-.53,.15,-.25,22]][kind]
 const b=[[0,0,0,1.88,.19,-.22,.13,-.04,17],[0,0,0,1.81,.21,-.15,.024,.0,16],[-.019,0,0,1.53,-.21,-.19,.032,.0,17]][kind];
 k=s(1.8,kind===2?16.3:14.4,t);
 let v=track(a,b,k);v[7]=mix(a[7],b[7],s(5,7.6,t));return v
}
