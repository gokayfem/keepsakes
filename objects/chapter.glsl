uniform float listening, roll, playhead;
vec3 bands(vec3 p){
 float u=.5+.5*sin(3.*p.x-5.*p.y+.65*sin(p.y*14.)+tm*.18);
 vec3 copper=vec3(1.27,.285,.04),amber=vec3(1.16,.66,.18),mint=vec3(.07,.85,.95);
 if(style==0)return mix(mix(copper,amber,u),mint,.77*pow(1.-u,8.));
 if(style==1)return mix(amber,mix(mint,ice,u),smoothstep(-.012,.012,p.y));
 return mix(mix(rose,copper,.55),amber,p.y+.5)+ice*exp(-800.*pow(abs(p.x-playhead),2.));
}
float gauss(float x){return exp(-x*x);}
void main(){
 vec2 q=(gl_FragCoord.xy-origin)/unit;
 float r=length(q),fog=cloud(q*2.7+vec2(0.,tm*.011));
 vec2 s=q/max(.001,r);
 float lamp=dot(s,normalize(vec2(-.54,.7)));
 vec3 tint=style==2?mix(fire,rose,.23):ice;
 vec3 rim=vec3(.036,.092,.15)+(lamp>0.?tint:fire)*(.1+pow(abs(lamp),5.)*1.31);
 vec3 c=sky(q,fog)*.31;
 c+=vec3(.002,.003,.005)+tint*(.008+.13*pow(max(0.,lamp),3.))*fog*exp(-abs(r-.73)*3.);
 c+=.036*fire*gauss(length(q+vec2(-.52,.59))/.44);
 c*=1.-.82*gauss(length((q+vec2(0.,.88))*vec2(1.3,9.)));
 float sparkle=hash(gl_FragCoord.xy);
 float edge=phase-(q.x+.10*q.y),mask=smoothstep(-.038,.038,edge);
 if(abs(q.x)<1.17 &&abs(q.y)<1.25){
   vec3 ro=obj(vec3(q,2.5)),dir=obj(vec3(0.,0.,-1.));
   vec4 h=MUSEUM(ro,dir,tm);
   vec3 pt=ro-ro.z*dir/(abs(dir.z)>.01?dir.z:.01);
   if(h.a>0.){
     vec3 b=h.rgb;
     float core;
     if(style==0)core=1.-smoothstep(.80,1.,length(pt.xy/vec2(.84,.69)));
     else if(style==1)core=1.-smoothstep(.711,.747,length(pt.xy));
     else core=1.-smoothstep(.98,1.,max(abs(pt.x)/.71,abs(pt.y)/.397));
     float w=style==0?.14:.002;
     vec3 base=vec3(.0008,.0055,.010)+gauss(length(q)*1.8)*vec3(.0003,.008,.017);
     c=mix(c,mix(b,mix(b*.58,base+b*w,core),mask),h.a);
     c+=gauss(edge*185.)*vec3(.50,2.5,3.)*.60+gauss(edge*21.)*.095*tint;
   }
   if(style==2&&roll>.001&&abs(pt.x)<.703&&abs(pt.y)<.352){
     float l=.01+gauss((fract(pt.y/.118)-.5)*30.)*.14;
     float a=abs(fract(pt.x/.356+.5)-.5);
     l+=gauss(a*180.)*.08;
     c+=roll*(vec3(.68,.47,.20)*l+ice*(gauss((pt.x-playhead)*280.)*.68+gauss((pt.x-playhead)*32.)*.055));
   }
 }
 if(vis>0.&&r<.918&&mask>0.){
