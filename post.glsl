#version 300 es
precision highp float;
uniform sampler2D tex;
uniform vec2 res;
uniform float unit;
out vec4 outc;
vec3 tap(vec2 u,float z){vec3 c=textureLod(tex,u,z).rgb;return c*c*6.;}
void main(){
 vec2 u=gl_FragCoord.xy/res;
 vec3 c=tap(u,0.);
 float k=log2(unit/400.);
 for(int i=0;i<6;i++){
   float z=float(i)+1.3+k;
   vec2 h=exp2(z)*.71/res;
   vec3 t=tap(u+h*vec2(1.,.2),z)+tap(u+h*vec2(-1.,-.2),z)
       + tap(u+h*vec2(.2,-1.),z)+tap(u+h*vec2(-.2,1.),z);
   c+=t*(.017+float(i)*.005);
 }
 c=pow(clamp((c*(2.51*c+.06))/(c*(2.43*c+.59)+.14),0.,1.),vec3(.4545));
 c+=.016*(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5);
 outc=vec4(c,1.);
}
