uniform sampler2D C,d0,d1;uniform mat4 velocity;
varying vec2 vUV;
uniform vec2 sz;
uniform float fade,tm;
vec3 tonemap(vec3 c){
 // filmic highlight desaturation
 c=mix(c,vec3(dot(c,vec3(.26,.61,.13))),.075);
 return min(vec3(1.),(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14));
}
float rnd(vec3 p){
 p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);
}
void main(){
 vec2 q=vUV-.5,pp=sz.y/(sz*1000.),u=.5+q*(.993+.012*dot(q,q));
 vec4 f=texture2D(C,u);float CoC=min(31.,abs(f.a));
 vec3 col=vec3(0.);float z=0.;
 float dep=tm>=10.17?texture2D(d1,u).r:texture2D(d0,u).r;
 vec4 last=velocity*vec4(u*2.-1.,dep*2.-1.,1.);
 vec2 move=clamp(.42*(u-.5*(last.xy/last.w+1.)),vec2(-.012),vec2(.012));
 if(CoC<1.18){
  for(int i=0;i<8;i++)col+=textureLod(C,u+move*(float(i)-3.5)*.125,CoC*.53).rgb*.125;
 }
 else{
  float r=6.28*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
  vec2 b=vec2(cos(r),sin(r));
  float level=max(0.,log2(CoC*sz.y*.00025));
  for(int i=0;i<25;i++){
   float d=sqrt((float(i)+.45)/25.);
   vec4 s=textureLod(C,u+pp*b*CoC*d+move*(fract(float(i)*.281+.48)-.5),level);
   float w=mix(1.,smoothstep(d-.26,d+.06,abs(s.a)/CoC),step(s.a+2.,f.a)*.96);
   col+=s.rgb*w;z+=w;
   b=mat2(-.73737,-.67549,.67549,-.73737)*b;
  }
  col/=z;
 }
 vec3 glow=vec3(0.);
 for(int i=0;i<5;i++)glow+=.014*textureLod(C,u,3.+1.03*float(i)).rgb;
 col+=glow+vec3(.003,.005,.006);
 col*=1.-.83*dot(q,q);
 col=tonemap(col);col=1.055*pow(col,vec3(.41667))-.055;col=clamp(col,0.,1.);
 col=col*.979+vec3(.018,.021,.028);
 col+=.017*(rnd(vec3(gl_FragCoord.xy,floor(tm*24.)))-.5);
 gl_FragColor=vec4(col*fade,1.);
}
