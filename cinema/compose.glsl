uniform sampler2D base,inner,d0,d1;
uniform highp sampler3D src0,src1;
uniform mat4 iw;
uniform float tm,focusD,lens,part,floorZ,exposure;
uniform int stage,kind;
uniform vec3 eye,pin;
uniform vec2 sz;
varying vec2 vUV;
float vDepth(float d){return 24./(60.-59.6*d);}
vec3 pos(vec2 u,float d){
 vec4 q=iw*vec4(2.*u-1.,2.*d-1.,1.);
 return q.xyz/q.w;
}
float noise(vec2 v){return fract(52.982 * fract(dot(v,vec2(.06711,.005837))));}
float obj(vec3 w){return kind==2?max(abs(w.x)*.96,abs(w.y)*1.55):length(w.xy)/.89;}
vec4 shade(sampler2D img,sampler2D dep,vec2 uv,vec3 w){
 vec3 c=texture2D(img,uv).rgb;if(any(isnan(c)))c=texture2D(img,uv+2./sz).rgb;
 float r0=noise(gl_FragCoord.xy),dist=vDepth(texture2D(dep,uv).r);
 vec3 N=normalize(cross(dFdx(w),dFdy(w)));
 float k=0.;vec2 v=vec2(cos(6.28*r0),sin(6.28*r0));
 for(int i=0;i<23;i++){
  float a=(float(i)+.6)/23.;
  vec2 Q=uv+vec2(sz.y/sz.x,1.)*v*.57/dist*(.009+a*a);
  vec3 s=pos(Q,texture2D(dep,Q).r)-w;
  k+=max(0.,dot(s,N)-.00055-.10*length(s))/(.000001+length(s)) * (1.-smoothstep(.12,.50,length(s)));
  v=mat2(-.73737,-.67549,.67549,-.73737)*v;
 }
 c*=exp(-.153*k);
 // Skylight and a strip of warm window light across the workbench.
 float strip=w.x*.37+w.y*.92-w.z*.47;
 float bar=1.-.69*(1.-smoothstep(.02,.31,abs(strip-.99)));
 bar*=1.-.68*(1.-smoothstep(-1.26,-.42,strip));
 c*=mix(vec3(.31,.39,.51),vec3(1.06,1.,.97),bar);
 c*=1.12-.60*smoothstep(.37,1.95,length(w.xy-vec2(-.28,.14)));
 c*=1.-.61*(1.-smoothstep(0.,.35,w.z-floorZ))*(1.-smoothstep(.69,1.43,obj(w)));
 return vec4(c,clamp((dist-focusD)*lens*.9,-31.,31.));
}
vec3 ice=vec3(.135,.76,1.);
void main(){
 vec2 uv=vUV;
 vec4 a;
 vec3 w=pos(uv,texture2D(d0,uv).r),b=pos(uv,texture2D(d1,uv).r);
 vec3 dir=normalize(pos(uv,.0)-eye),p0=eye-dir*(eye.z/dir.z);
 float diag=p0.x-.18*p0.y;
 float reveal=stage==2?1.:smoothstep(-.09,.09,(tm-10.18)*2.09-diag);
 if(stage==0)reveal=0.;
 if(reveal==1.)a=shade(inner,d1,uv,b);
 else if(reveal==0.)a=shade(base,d0,uv,w);
 else a=mix(shade(base,d0,uv,w),shade(inner,d1,uv,b),reveal);
 if(tm>=3.85&&tm<11.){
  float sweep=mix(-1.44,1.52,smoothstep(3.95,6.37,tm)),u=sweep-w.x+.18*w.y-.25*w.z;
  float shadow=smoothstep(3.93,6.14,tm)*(1.-smoothstep(9.60,11.,tm));
  float gate=smoothstep(4.,4.37,tm)*(1.-smoothstep(5.93,6.6,tm))*(1.-smoothstep(1.,1.62,length(w.xy)));
  vec2 xy=w.xy+vec2(.25,.13)*w.z;
  float grid=1.-smoothstep(.057,.133,length(fract(xy*15.)-.5));
  float dust=smoothstep(-.016,.03,u)*exp(-max(0.,u)*2.3);
  float power=sqrt(max(0.,min(1.0,dot(a.rgb,vec3(.4,.5,.1)))));
  float aperture=(1.-smoothstep(.78,1.06,obj(p0)));
  float ghost=aperture*smoothstep(.03,.62,sweep-diag)*(1.-reveal);
  a.rgb*=mix(vec3(1.),vec3(.235,.297,.37),shadow);
  a.rgb=mix(a.rgb,vec3(.21,.57,.83)*(.014+.077*min(.51,power)),ghost);
  a.rgb+=ice*gate*(.12+power)*((6.7*exp(-abs(u)*292.)+1.19*exp(-abs(u)*37.))+(grid*4.1+.10)*dust);
  if(ghost>.001){
    float m=0.,avg=0.;
    for(int i=0;i<24;i++){
      vec3 q=p0+dir/dir.z*((float(i)-10.5)*.021);
      vec3 p=.5+q/1.86;
      float h=mix(texture(src0,p).r,texture(src1,p).r,part);
      m=max(m,h);avg+=h;
    }
    float density=max(m-.06,0.);
    float edge=exp(-100.*abs(m-.245));
    float res=smoothstep(7.1,8.77,tm);
    float vox=.72+.28*sin(856.*(p0.y+0.008*sin(p0.x*14.)+.21*density));
    float contour=exp(-60.*abs(m-.38))+.71*exp(-69.*abs(m-.80));
    a.rgb+=ghost*(ice*(.18*density+.043*avg+res*(.40*edge+1.12*contour))+mix(ice,vec3(.56,.89,1.0),res)*density*density*vox*.97);
    a.a=mix(a.a,1.0,ghost*.93);
  }
  if(stage==1){
   float k=(tm-10.18)*2.09-diag;
   a.rgb+=vec3(.86,.63,.32)*(.07+.7*power)*exp(-abs(k)*19.)*(1.-smoothstep(.9,1.22,obj(p0)));
  }
 }
 if(kind==2&&tm>11.1&&pin.z>0.&&stage==2){
   float d=distance(b.xy,pin.xy);
   a.rgb+=pin.z*vec3(1.,.47,.109)*(2.6*exp(-d*d*2060.)+.29*exp(-d*17.));
 }
 gl_FragColor=vec4(min(exposure*a.rgb,vec3(15.)),a.a);
}
