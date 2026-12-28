const g=scene.getContext('webgl2',{antialias:false,alpha:false,depth:false,powerPreference:'high-performance'});
if(!g){document.body.innerHTML='<p>This viewer requires WebGL 2. Try a browser with graphics acceleration enabled.</p>';throw Error('No GL')}
function create(f){
 const p=g.createProgram(),locations={};
 for(let [t,s] of [[g.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID%2,gl_VertexID/2);gl_Position=vec4(p*4.-1.,0.,1.);}'],[g.FRAGMENT_SHADER,f]]){
   let sh=g.createShader(t);g.shaderSource(sh,s);g.compileShader(sh);
   if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(sh));
   g.attachShader(p,sh)
 }
 g.linkProgram(p);
 if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p))
 return params=>{
  g.useProgram(p);
  for(let [name,v] of Object.entries(params)){
    if(!(name in locations))locations[name]=g.getUniformLocation(p,name);
    let l=locations[name];
    if(Array.isArray(v))g.uniform2fv(l,v);
    else if(['va','vb','tex','style'].includes(name))g.uniform1i(l,v);
    else g.uniform1f(l,v)
  }
  g.drawArrays(g.TRIANGLES,0,3)
 }
}
const drawBody=create(bodyGL),drawPost=create(postGL),T=g.TEXTURE_3D;
function volume(a,n=96){
 let tx=g.createTexture();g.activeTexture(g.TEXTURE0);g.bindTexture(T,tx);
 for(let f of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(T,f,g.LINEAR);
 for(let f of [g.TEXTURE_WRAP_R,g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(T,f,g.CLAMP_TO_EDGE);
 g.texImage3D(T,0,g.R16F,n,n,n,0,g.RED,g.FLOAT,a);
 return tx
}
const blank=volume(new Float32Array(8),2),fl=g.createFramebuffer(),buffer=g.createTexture(),ctx=hud.getContext('2d');
let vols={},sw=0,sh=0;
function resize(w,h){
 if(w==sw&&h==sh)return
 sw=w;sh=h;
 scene.width=hud.width=w;scene.height=hud.height=h;
 const S=g.TEXTURE_2D;
 g.activeTexture(g.TEXTURE2);g.bindTexture(S,buffer);
 g.texParameteri(S,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);
 for(let f of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(S,f,g.CLAMP_TO_EDGE);
 g.texImage2D(S,0,g.RGBA8,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null);
 g.bindFramebuffer(g.FRAMEBUFFER,fl);
 g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,S,buffer,0);
 g.viewport(0,0,w,h)
}
function paint(A,B,p){
 g.bindFramebuffer(g.FRAMEBUFFER,fl);
 g.activeTexture(g.TEXTURE0);g.bindTexture(T,vols[A]||blank);
 g.activeTexture(g.TEXTURE1);g.bindTexture(T,vols[B]||blank);
 let res=[sw,sh];
 drawBody({va:0,vb:1,res,...p});
 g.bindFramebuffer(g.FRAMEBUFFER,null);
 g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,buffer);
 g.generateMipmap(g.TEXTURE_2D);
 drawPost({tex:2,res,unit:p.unit})
}
