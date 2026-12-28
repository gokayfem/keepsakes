// A chased gold locket with a guilloche ground, vitreous enamel,
// a rosette of moonstones and seed pearls, and a rose-cut center stone.
const float LK_pi = 3.14159265;
vec2 LK_min(vec2 a,vec2 b){ return a.x<b.x?a:b; }
float LK_box(vec2 p,vec2 s,float r) {
 vec2 d=abs(p)-s+r;
 return length(max(d,0.))+min(max(d.x,d.y),0.)-r;
}
float LK_fold(float a,float n){
 return abs(fract(a*n/(2.*LK_pi)+.5)-.5)*2.*LK_pi/n;
}
float LK_wire(float d,float z,float h){ return length(vec2(d,z))-h; }
float LK_hash(vec2 p){
 vec3 a=fract(p.xyx*vec3(.1031,.11369,.09801));a+=dot(a,a.yzx+19.19);
 return fract((a.x+a.y)*a.z);
}
float LK_leaf(vec2 q,float len,float wid){
 // Pointed marquise with continuous round flanks.
 float r=.5*(wid*wid+len*len)/wid;
 return length(abs(q)+vec2(0.,r-wid))-r;
}
vec2 LK_panel(float l,float z,float mat,float w){
 float face=max(z-.006-min(.013,-.26*l),l);
 return LK_min(vec2(face,mat),vec2(LK_wire(l,z-.008,w),1.));
}
vec2 LK_scene(vec3 p) {
 float r=length(p.xy), b=abs(p.z);
 vec2 d=vec2(LK_box(vec2(r,b-.058),vec2(.785,.055),.039),1.);
 // Dark hairline between the two leaves of the locket.
 d=LK_min(d,vec2(LK_box(vec2(r,b),vec2(.768,.058),.005),.5));
 // Barrel hinge and thumbnail clasp.
 if(abs(p.y)<.27&&abs(p.x)>.56){
   vec3 h=vec3(p.x+.772,abs(p.y)<.05?p.y:abs(p.y)-.1,p.z);
   d=LK_min(d,vec2(LK_box(vec2(length(h.xz),h.y),vec2(.046,.048),.008),1.));
   d=LK_min(d,vec2(length(vec3(p.x+.772,abs(p.y)-.146,p.z))-.026,1.));
   d=LK_min(d,vec2(.55*(length((p-vec3(.772,0.,.051))*vec3(1.,.47,1.64))-.057),1.));
 }
 if(p.y>.61){
   // Rivet and oval suspension ring, edge fillets and bezel.
   vec3 q=p-vec3(0.,.777,0.);
   d=LK_min(d,vec2(LK_box(vec2(length(q.xz),q.y),vec2(.048,.045),.012),1.));
   d=LK_min(d,vec2(LK_wire(length(q.xz)-.052,q.y-.019,.012),1.));
   float e=length(vec2(p.x,.85*(p.y-.886)))-.066;
   d=LK_min(d,vec2(LK_box(vec2(e,p.z),vec2(.02,.029),.0175),1.));
   d=LK_min(d,vec2(LK_wire(e,b-.029,.004),1.));
 }
 // Shallow paraboloid over the rounded gold edge.
 float z=b-(.19-.14*r*r);
 d=LK_min(d,vec2(max(z,r-.735),r<.625?2.:1.));
 if(z>.075)return LK_min(d,vec2(z-.062,1.));
 float a=atan(p.y,p.x+1.e-8);
 if(r>.532){
  // Granulated bezel, pearl cordon and twisted rope of two wires.
  float e=min(abs(r-.744),min(abs(r-.714),min(abs(r-.672),abs(r-.619))));
  d=LK_min(d,vec2(LK_wire(e,z-.003,.008),1.));
  float bead=length(vec3(r-.647,.647*LK_fold(a,112.),z-.004))-.0168;
  d=LK_min(d,vec2(bead,1.));
  vec2 v=vec2(r-.693,z-.009),w=.0071*vec2(cos(a*67.),sin(a*67.));
  float rope=min(length(v+w),length(v-w))-.0082;
  d=LK_min(d,vec2(rope,1.));
  d=LK_min(d,vec2(LK_wire(r-.599,z,.004),1.));
 }
 if(r>.64)return d;
 if(r<.176){
   float gem=r*cos(LK_fold(a,12.));
   float pr=gem-.085;
   float face=max(z-.055,max(pr,z-.024+pr*.76));
   face=max(face,.87*(z-.031+(r*cos(LK_fold(a+LK_pi/12.,12.))-.078)*1.43));
   d=LK_min(d,vec2(face,6.));
   d=LK_min(d,vec2(LK_wire(pr,z-.015,.010),1.));
   float pearl=length(vec3(r-.110,.110*LK_fold(a,24.),z-.008))-.012;
   d=LK_min(d,vec2(pearl,5.));
   d=LK_min(d,vec2(LK_wire(r-.129,z-.003,.0055),1.));
 }
 if (r>.08){
   float A=LK_fold(a,8.);
   vec2 q=r*vec2(cos(A),sin(A));
   vec2 v=r*vec2(cos(LK_pi*.125-A),sin(LK_pi*.125-A));
   // The central rosette
   float l=LK_leaf(q-vec2(.272,0.),.141,.066);
   d=LK_min(d,LK_panel(l,z,3.,.009));
   float c=LK_leaf(q-vec2(.291,0.),.084,.030);
   d=LK_min(d,LK_panel(c,z-.015,4.,.0048));
   // Gold spear and pearls at the ends of the rays.
   float pr=LK_leaf(v-vec2(.258,0.),.117,.014);
   d=LK_min(d,LK_panel(pr,z,1.,.004));
   float b1=length(vec3(v-vec2(.352,0.),z-.013))-.026;
   d=LK_min(d,vec2(b1,5.));
   d=LK_min(d,vec2(LK_wire(length(v-vec2(.352,0.))-.027,z-.009,.006),1.));
   if(r>.334){
     // Paired vine scrolls, a row of emerald leaves and small pearls.
     vec2 s=q-vec2(.478,.076);
     float ang=atan(-s.y,s.x+1e-8);
     float D=length(s), spiral=.014+.0095*(ang+LK_pi);
     float curl=min(abs(D-spiral),ang<-1.59?abs(D-spiral-.0095*LK_pi*2.):1.);
     d=LK_min(d,vec2(LK_wire(curl,z-.003,.0066),1.));
     d=LK_min(d,vec2(length(vec3(s-vec2(-.013,0.),z-.006))-.013,1.));
     d=LK_min(d,LK_panel(LK_leaf(q-vec2(.5,0.),.075,.022),z,3.,.0055));
     
     float tip=LK_leaf(v-vec2(.488,0.),.1,.038);
     d=LK_min(d,LK_panel(tip,z,3.,.006));
     d=LK_min(d,vec2(length(vec3(v-vec2(.49,0.),z-.014))-.020,4.));
     d=LK_min(d,vec2(length(vec3(q-vec2(.559,.088),z-.004))-.013,5.));
     d=LK_min(d,vec2(length(vec3(q-vec2(.374,.078),z-.004))-.011,1.));
   }
 }
 return d;
}
float LK_softbox(vec3 r,vec3 axis,vec2 dim,float soft){
 vec3 sx=normalize(vec3(axis.z,0.,-axis.x)),sy=cross(sx,axis);
 vec2 q=abs(vec2(dot(r,sx),dot(r,sy)));
 float b=max(q.x-dim.x,q.y-dim.y);
 return (1.-smoothstep(-soft,soft,b))*step(.15,dot(r,axis));
}
vec3 LK_env(vec3 v,float rough){
 vec3 soft=vec3(.025,.032,.044)+vec3(.22,.2,.17)*pow(abs(v.y),2.);
 soft+=vec3(.12,.08,.06)*smoothstep(-.18,.12,-v.y)*smoothstep(.01,.28,v.y+.5);
 soft+=vec3(.14,.21,.29)*smoothstep(.0,.9,-v.z);
 soft+=vec3(1.,.91,.78)*LK_softbox(v,normalize(vec3(-.84,.52,1.)),vec2(.28,.35),rough);
 soft+=vec3(.7,.96,1.28)*LK_softbox(v,normalize(vec3(.81,.24,1.)),vec2(.105,.54),rough);
 soft+=vec3(1.,.65,.39)*LK_softbox(v,normalize(vec3(-1.,-.62,-.44)),vec2(.15,.38),rough);
 soft+=vec3(2.,2.5,2.9)*LK_softbox(v,normalize(vec3(.34,.67,-.37)),vec2(.45,.15),rough);
 soft+=vec3(5.,4.5,3.85)*pow(max(0.,dot(v,normalize(vec3(-.48,.65,.87)))),115.);
 return soft;
}
vec4 locket(vec3 ro,vec3 rd,float t){
 float target=-dot(ro,rd);
 vec3 mid=ro+rd*target;
 if(dot(mid,mid)>1.)return vec4(0.);
 float bt=sqrt(1.-dot(mid,mid)),lo=target-bt,hi=target+bt;
 if(abs(rd.z)>1e-6){
   lo=max(lo,(-sign(rd.z)*.254-ro.z)/rd.z);
   hi=min(hi,(sign(rd.z)*.254-ro.z)/rd.z);
 }
 vec2 hit=vec2(1.,0.);
 vec3 p;
 for(int i=0;i<55;i++){
    if(lo>hi)return vec4(0.);
    p=ro+lo*rd;hit=LK_scene(p);
    if(hit.x<.00045)break;
    lo+=hit.x*.74;
 }
 if(hit.x>.001)return vec4(0.);
 float eps=.00058;
 vec3 dx=vec3(eps,0.,0.);
 vec3 n=normalize(vec3(LK_scene(p+dx).x-LK_scene(p-dx).x,
   LK_scene(p+dx.yxz).x-LK_scene(p-dx.yxz).x,
   LK_scene(p+dx.yzx).x-LK_scene(p-dx.yzx).x)+1e-8);
 float ao=clamp(.20+.64*LK_scene(p+.024*n).x/.024+.16*LK_scene(p+.007*n).x/.007,.14,1.);
 vec3 env=LK_env(reflect(rd,n),.058);
 float f=pow(1.-clamp(-dot(n,rd),0.,1.),5.);
 float r=length(p.xy),a=atan(p.y,p.x+1e-8);
 float shadow=.48+.52*max(0.,dot(n,normalize(vec3(-.54,.91,sign(p.z)))));
 float mat=hit.y;
 vec3 c;
 if(mat<1.5){
   float tooth=LK_hash(floor(p.xy*536.+p.z*327.));
   float patina=.92+.14*tooth;
   vec3 gold=vec3(.78,.37,.106)*patina;
   c=(mix(gold,vec3(1),f)*env+gold*shadow*.041)*ao;
   if(mat<1.) c*=.27;
 }else if(mat<3.5){
   // The cut pattern shows through the translucent enamel.
   float rose=sin(416.*r+3.25*cos(a*28.));
   float fan=sin(206.*a+.7*sin(r*177.));
   float etch=(.5+.5*rose)*(.33+.27*fan)+.16*LK_hash(floor(p.xy*579.));
   vec3 enamel=mat<2.5?vec3(.003,.037,.083):vec3(.007,.175,.094);
   c=(enamel*(.37+etch)*shadow + env*(.036+.92*f))*ao*ao;
 }else if(mat<5.5){
   vec3 opal=mat<4.5?vec3(.065,.41,.42):vec3(.76,.67,.45);
   float shine=pow(max(dot(n,normalize(vec3(-.27,.6,sign(p.z)))),0.),2.3);
   c=(opal*(.075+.88*shine) + env*(.155+.65*f))*ao;
 }else{
    vec3 d=refract(rd,n,1./1.72);
    vec2 off=p.xy+.046*d.xy;
    float i=atan(off.y,off.x+1e-8),k=(LK_pi/6.)*floor(i/(LK_pi/6.)+.5);
    vec3 back=normalize(vec3(-cos(k),-sin(k),.92*sign(p.z)));
    vec3 refr=reflect(d,back);refr.z*=sign(p.z);
    float tint=.66+.32*abs(cos(6.*k+14.*length(off)));
    c=(env*(.115+f*.77)+vec3(.018,.23,.39)*tint*(.12+LK_env(refr,.1)*1.53))*ao;
 }
 // A narrow warm key light falls away towards the bottom right.
 float sweep=dot(p.xy,vec2(-.65,.75));
 float glint=exp(-6.85*pow(abs(sweep-.22+rd.x*.4),2.));
 c*=mix(vec3(.34,.4,.54),vec3(.90,.88,.84),smoothstep(-.48,.2,sweep))+.46*glint;
 return vec4(c,1.);
}
