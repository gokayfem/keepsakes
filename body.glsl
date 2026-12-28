#version 300 es
precision highp float;
precision highp sampler3D;
uniform sampler3D va,vb;
uniform vec2 res,origin;
uniform float unit,yaw,pitch,tm,seal,phase,blend,level,cut,gain,vis,datum,density,polish;
uniform int style;
out vec4 outc;
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec3 obj(vec3 p){p.yz=rot(pitch)*p.yz;p.xz=rot(yaw)*p.xz;return p;}
float hash(vec2 p){
 vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 a+=dot(a,a.yxz+33.33);return fract((a.x+a.y)*a.z);
}
float noise(vec2 p){
 vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float cloud(vec2 p){
 float f=0.,w=.53;
 for (int i=0;i<5;i++){ f+=w*noise(p);p=rot(.73)*p*2.09+4.;w*=.495;}
 return f;
}
vec3 ice=vec3(.072,.62,1.),fire=vec3(1.,.262,.049),rose=vec3(1,.088,.182);
vec3 sky(vec2 q,float fog){
 float r=length(q);
 vec2 s=q/ max(r,.1);
 float beam=.3+.70*noise(7.*s+.15*tm);
 float blue=pow(max(0.,dot(s,vec2(.61,.79))),3.);
 float amber=pow(max(0.,dot(s,vec2(-.49,-.87))),5.);
 vec3 sc=vec3(.035,.11,.25)+blue*ice+amber*fire;
 vec3 c=vec3(.001,.002,.0055) + (sc*fog*beam)*exp(-3.*abs(r-1.))*.18;
 c+=ice*fog*.014*max(0.,q.y-.6*q.x)*smoothstep(-2.,.5,q.x);
 for(int i=0;i<4;i++){
   float fi=float(i);
   vec2 u=(q*rot(2.6*fi))* (42.-11.*fi)+.39*vec2(tm,-tm*.4)*(fi+1.);
   vec2 k=floor(u);
   float n=hash(k);
   vec2 d=fract(u)-.25-.48*vec2(hash(k-6.),hash(k+33.));
   float area=.01+.006*fi;
   float intensity=pow(n,31.+fi*3.)*exp(-dot(d,d)/area)*smoothstep(.92,1.04,r);
   c+=mix(ice,fire,hash(k+23.))*intensity*exp(-.85*fi)*.54*mix(.045,1.,smoothstep(-1.66,-.9,q.x));
 }
 return c;
}
float pressure(vec3 p){
 vec3 u=p/1.86+.5;
 float a=texture(va,u).x;
 if(blend>.0001)a=mix(a,texture(vb,u).x,blend);
 return a*gain;
}
vec3 bands(vec3 p) {
 float t=p.y*.76 + .27*sin(p.x*5.+p.y*3.6+p.z*6.)+.10*sin(tm*.75+p.y*6.);
 if(style==1)t=-t;
 if(style==2)t=p.x+.15*sin(p.y*9.+tm*.43);
 vec3 c=mix(vec3(.062,.215,1.35),ice,smoothstep(.02,.34,t));
 c=mix(c,vec3(.58,.072,.96),(1.-smoothstep(-.03,.21,t)));
 c=mix(c,rose,(1.-smoothstep(-.23,.01,t)));
 c=mix(c,vec3(1.4,.48,.045),(1.-smoothstep(-.44,-.17,t)));
 return c;
}
float gauss(float x){return exp(-x*x);}
void main(){
 vec2 q=(gl_FragCoord.xy-origin)/unit;
 float r=length(q), fog=cloud(q*3.+vec2(0.,-tm*.046));
 vec2 s=q/max(r,.001);
 vec3 c=sky(q,fog);
 float sparkle=hash(gl_FragCoord.xy);
 float z=sqrt(max(0.,1.-dot(q,q))),fr=1.-z;
 float b=dot(s,normalize(vec2(.54,.7))),a=atan(s.y,s.x);
 vec3 glow=b>0.?ice:fire;
 vec3 rim=vec3(.036,.092,.194)+glow*(.1+pow(abs(b),5.)*1.38);
 if (r<1.){
   vec3 n=vec3(q,z),ref=reflect(vec3(0.,0.,-1.),n);
   float f=cloud(ref.xy*3.5+ref.z+tm*.027);
   vec3 env=mix(vec3(.002,.005,.014),vec3(.018,.044,.128)*f*f,r);
   vec3 L=normalize(vec3(.59,.71,-.38));
   float box=gauss(7.*(ref.z+.36))*pow(max(dot(normalize(ref.xy),normalize(L.xy)),0.),34.);
   float highlight=pow(max(dot(ref,L),.0),440.);
   float lower=gauss(9.*(ref.z+.43))*pow(max(dot(normalize(ref.xy),normalize(-L.xy)),0.),48.);
   c=env*(.32+2.*seal);
   c+=rim*(pow(fr,2.6)*(.09+.95*f)+.048*pow(fr,1.4));
   c+=mix(.17,1.,seal)*(ice*(box*.57+highlight*6.)+fire*lower*.15);
   // A narrow travelling reflection defines the outside before the capture.
   float rid=sin(ref.y*6.+ref.x*4.+1.33*f-tm*.15);
   c+=seal*(.2+.8*r)*f*ice*.055*gauss((rid-.72)*16.);
   c+=rim*gauss((r-.97-.008*f)*270.)*.25*(f+.04);
   // Volume samples stay in a rigid frame shared by every method.
   if(vis>0. && r<.918){
     vec3 rd=obj(vec3(0,0,-1)),p=obj(vec3(q,0));
     float d=sqrt(.844-q.x*q.x-q.y*q.y);
     vec3 sum=vec3(0.);
     float trans=1., ds=.014,prev=0.,iso=.38,solid=1.-datum;
     p+=rd*(-d+ds*sparkle);
     for(int i=0;i<132;i++){
        if(float(i)*ds>2.*d||trans<.018)break;
        if(p.z<=cut){
         float h=pressure(p);
         float edgefade=1.-smoothstep(.78,.91,length(p));
         float v=max(0.,(h-level))*edgefade;
         if(v>.0001){
           // Emissive ink with a sharper incandescent interior and a thin bright isobar.
           vec3 ink=bands(p);
           // Traveling glint marks the passage from backprojection to fit.
           if(polish>0.&&polish<1.)
             ink+=vec3(.93,1.01,1.09)*2.3*gauss((p.y+.1*p.x-.93+1.86*polish)*14.);
           float grain=hash(floor(p.xy*387.)+floor(p.z*413.)*7.);
           float fiber=.58+.5*grain*grain+.44*gauss((h-.52)*34.);
           float light=mix(.58*v+3.15*v*v*v,.11*v+1.45*v*v*v,solid)*fiber;
           if(h>iso && prev<=iso && solid>.001){
             vec3 P=p-ds*rd*(h-iso)/max(.0001,h-prev);
             vec3 x=vec3(.011,0.,0.);
             vec3 n=normalize(vec3(pressure(P-x)-pressure(P+x),pressure(P-x.yxz)-pressure(P+x.yxz),pressure(P-x.yzx)-pressure(P+x.yzx))+.00001);
             float facing=abs(dot(rd,n));
             vec3 H=obj(normalize(vec3(.5,.23,.74)));
             float gloss=pow(max(dot(H,n),0.),75.);
             float rim=pow(1.-facing,2.55);
             float second=pow(max(0.,dot(n,obj(normalize(vec3(-.8,.3,.51))))),11.);
             float threads=gauss(sin(P.y*182.+1.1*sin(P.x*47.)+P.z*32.)*4.);
             float flakes=pow(hash(floor(P.xy*455.)+floor(P.z*381.)*1.37),27.);
             vec3 shine=mix(vec3(.62,.75,.89),ink,.37);
             vec3 shell=shine*(1.86*gloss+.13*threads+flakes*1.8*(.23+.74*rim));
             shell+=ink*(.03+2.15*rim+.7*second);
             sum+=trans*solid*edgefade*shell;
             trans*=1.-solid*.22;
           }
           float slice=gauss((p.z-cut)*85.);
           sum+=trans*ds*density*(ink*light+vec3(1.,.69,.31)*slice*v*5.)*(.92+.08*sin(tm*2.+p.x*8.-p.y*9.));
           trans*=exp(-ds*v*density*.65);
         }
         // Low-amplitude signed lobes around the early estimate disappear with refinement.
         if(solid>0.)sum+=solid*trans*edgefade*ds*min(.13,max(0.,abs(h)-.027))*(h>0.?vec3(.53,.21,.12):vec3(.05,.32,.74));
         prev=h;
         // Show negative lobes while sparse projections are resolving.
         if(datum>0.)sum+=max(-h-.07,0.)*edgefade*vec3(.021,.14,.30)*ds*datum*1.1;
        }
        p+=ds*rd;
     }
     c+=sum*vis;
   }
   if(cut<.88){
    vec3 dir=obj(vec3(0.,0.,1.)),cen=obj(vec3(q,0.));
    float dist=(cut-cen.z)/dir.z;
    if(abs(dist)<z){
     vec3 pt=cen+dist*dir;
     float mask=1.-smoothstep(.86,.88,cut);
     vec2 grid=abs(fract(pt.xy*12.+.5)-.5);
     float line=1.-smoothstep(.0,.027,min(grid.x,grid.y));
     c+=mask*vec3(.09,.68,.73)*(.01+.046*line+.9*gauss((length(pt)-.996)*280.));
    }
   }
 }
 // Spectral edges, aperture glints and corona. No refraction of the estimate.
 c+=rim*(.16*exp(-abs(r-1.)*45.)+1.65*gauss((r-.999)*unit*.88));
 c+=vec3(.26,.032,.41)*gauss((r-.989)*unit*.59)*pow(fog,1.4);
 for(int i=0;i<2;i++){
   float k=float(i),t=.95+sin(tm*.26+k)*.24+k*3.23;
   vec2 e=q-vec2(cos(t),sin(t));
   vec3 col=i==0?ice:fire;
   c+=col*(.0029/(.00025+dot(e,e)*17.)+gauss(380.*e.y)*gauss(e.x*3.7)*.52);
 }
 outc=vec4(sqrt(max(c,0.)/6.),1.);
}
