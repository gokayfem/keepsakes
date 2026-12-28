// Original lyre music box. Carved walnut, gold and ivory marquetry.
float BX_hash(vec2 p){
 vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);
}
float BX_noise(vec2 p){
 vec2 i=floor(p),u=fract(p);u*=u*(3.-2.*u);
 return mix(mix(BX_hash(i),BX_hash(i+vec2(1.,0.)),u.x),mix(BX_hash(i+vec2(0.,1.)),BX_hash(i+1.),u.x),u.y);
}
float BX_cube(vec3 q,vec3 b,float r){q=abs(q)-b+r;return length(max(q,0.))+min(0.,max(max(q.x,q.y),q.z))-r;}
float BX_rect(vec2 q,vec2 b,float r){q=abs(q)-b+r;return length(max(q,0.))+min(0.,max(q.x,q.y))-r;}
float BX_lathe(vec3 p,vec2 h,float r){return BX_rect(vec2(p.x,length(p.yz)),h,r);}
vec2 BX_choose(vec2 a,float d,float id){return a.x<d?a:vec2(d,id);}
float BX_line(vec2 p,vec2 a,vec2 b){
 vec2 v=b-a;return length(p-a-v*clamp(dot(p-a,v)/dot(v,v),0.,1.));
}
// Distance, material. 0 sides, 1 bronze, 2 ebony, 3 brass, 4 inlaid lid.
vec2 BX_shape(vec3 p){
 vec3 u=vec3(abs(p.xy),p.z);
 float base=BX_cube(u+vec3(0,0,.064),vec3(.685,.507,.183),.021);
 float foot=BX_cube(u+vec3(0,0,.245),vec3(.71,.534,.028),.016);
 float top=BX_cube(u-vec3(0,0,.187),vec3(.699,.519,.067),.021);
 float trim=BX_cube(u-vec3(0,0,.195),vec3(.717,.537,.026),.015);
 vec2 a=vec2(min(min(base,foot),min(top,trim)),0.);
 a=BX_choose(a,BX_cube(u-vec3(0,0,.252),vec3(.67,.49,.042),.032),4.);
 // Subtle rounded oak edging and brass piping.
 float border=BX_cube(u-vec3(0,0,.249),vec3(.683,.503,.0115),.0115);
 border=min(border,BX_cube(u+vec3(0,0,.211),vec3(.695,.517,.009),.009));
 a=BX_choose(a,border,1.);
 // Hardware mortised in the rim.
 if(p.y>.31){
  vec3 h=vec3(abs(p.x)-.408,p.y-.512,p.z-.126);
  h.x-=.044*clamp(floor(h.x/.044+.5),-2.,2.);
  a=BX_choose(a,BX_lathe(h,vec2(.0218,.033),.003),1.);
 }
 if(p.y<-.33){
  vec3 l=p-vec3(0,-.523,.092);
  a=BX_choose(a,BX_cube(l,vec3(.056,.027,.074),.025),1.);
  a=BX_choose(a,BX_lathe(l.yxz+vec3(.032,0,.012),vec2(.013,.028),.006),3.);
 }
 // Crank on the right. The shafts are parallel, and the
 // turned ebony grip is offset from the socket by the brass arm.
 if(p.x>.50){
  vec3 s=p-vec3(0.,.110,-.047);
  s.yz=mat2(-.9563,-.2924,.2924,-.9563)*s.yz;
  float d=BX_lathe(s-vec3(.690,0.,0.),vec2(.021,.096),.010);
  d=min(d,BX_lathe(s-vec3(.718,0.,0.),vec2(.014,.057),.009));
  a=BX_choose(a,d,1.);
  d=BX_lathe(s-vec3(.763,0.,0.),vec2(.060,.029),.005);
  d=min(d,BX_lathe(s-vec3(.804,0.,0.),vec2(.021,.039),.009));
  d=min(d,BX_cube(s-vec3(.798,.119,0.),vec3(.013,.121,.025),.010));
  s.y-=.235;
  d=min(d,BX_lathe(s-vec3(.824,0.,0.),vec2(.038,.029),.007));
  d=min(d,BX_lathe(s-vec3(.846,0.,0.),vec2(.007,.037),.005));
  d=min(d,BX_lathe(s-vec3(.939,0.,0.),vec2(.009,.041),.006));
  a=BX_choose(a,d,3.);
  float k=clamp((s.x-.90)*26.,-.9,1.);
  a=BX_choose(a,BX_lathe(s-vec3(.894,0.,0.),vec2(.045,.030+.008*k*(k+.40)),.007)*.89,2.);
 }
 return a;
}
float BX_leaf(vec2 q,vec2 a,vec2 b,float w){
 vec2 v=b-a;float l=length(v);v/=l;q-=a;
 float x=dot(q,v)/l;
 return abs(dot(q,vec2(-v.y,v.x)))-w*4.*x*(1.-x);
}
float BX_star(vec2 p,vec2 a){p=abs((p-a)*vec2(1.14,.80));return min(dot(p,vec2(.29,1.)),dot(p,vec2(1.,.29)));}
vec2 BX_decor(vec2 v){
 vec2 p=vec2(abs(v.x),v.y);
 vec2 q=abs(p);
 // Two clipped corners inside a double ebony and gold rule.
 float b=BX_rect(q,vec2(.601,.421),.003);
 float e=max(BX_rect(q,vec2(.558,.378),.002),.074-length(q-vec2(.561,.381)));
 float gold=min(abs(b)-.004,abs(b+.029)-.002);
 gold=min(gold,abs(e)-.002);
 // Diamond tesserae around the perimeter.
 float along=q.x-q.y-.18>0.?q.y:q.x;
 float u=abs(mod(along+.018,.036)-.018);
 float tess=abs(b+.0145)+u*.44-.006;
 float ivory=max(tess,abs(b+.0145)-.009);
 gold=min(gold,BX_star(q,vec2(.535,.355))-.0057);
 // Quarter corner fleurons.
 gold=min(gold,BX_leaf(q,vec2(.488,.305),vec2(.42,.243),.012));
 ivory=min(ivory,BX_leaf(q,vec2(.487,.309),vec2(.411,.316),.011));
 ivory=min(ivory,BX_leaf(q,vec2(.491,.309),vec2(.5,.236),.011));
 gold=min(gold,length(q-vec2(.4,.225))-.008);
 gold=min(gold,length(q-vec2(.376,.203))-.004);
 gold=min(gold,BX_star(p,vec2(.483,.00))-.009);
 // Curved laurel stems. Alternate ivory and gilt leaves.
 vec2 qp=p*vec2(.918,1.)-vec2(.004,.026);
 float r=length(qp)-.337,t=atan(qp.y,max(qp.x,.000001))+.5*3.141593;
 float edge=max(-t+.015,t-2.435)*.337;
 gold=min(gold,max(abs(r)-.0034,edge));
 vec2 l=vec2((mod(t-.205,.249))*.337,r);
 gold=min(gold,max(BX_leaf(l,vec2(.002,0.),vec2(.077,.047),.013),max(.205-t,t-2.45)*.337));
 ivory=min(ivory,max(BX_leaf(l,vec2(.002,0.),vec2(.072,-.047),.0105),max(.205-t,t-2.45)*.337));
 ivory=min(ivory,BX_leaf(p,vec2(.248,.283),vec2(.176,.335),.011));
 gold=min(gold,BX_star(p,vec2(0,.300))-.0091);
 gold=min(gold,length(p-vec2(.062,.296))-.0057);
 gold=min(gold,length(p-vec2(.095,.300))-.0039);
 ivory=min(ivory,BX_star(p,vec2(0,-.313))-.006);
 // Lyre. Scrolls on a flared pair of arms, eight pegs, gilt strings.
 p.x*=1.085;
 float d=p.y+.073;
 float x0=.159-.043*(1.-cos(clamp(d*23.8,0.,6.283)))*.5;
 float arms=d>=0.?p.x-x0:(length(vec2(p.x,d*1.299))-.159)*.91;
 float thick=.014+.013*(1.-smoothstep(-.19,.216,p.y));
 float h=p.y-.196;
 float lyre=max(h,abs(arms)-thick);
 vec2 curl=p-vec2(.195,.196);
 lyre=min(lyre,max(abs(length(curl)-.036)-.013,min(-curl.y,-curl.x)));
 lyre=min(lyre,length(curl+vec2(0,.025))-.017);
 // Soundboard and pedestal.
 float belly=max(length((p+vec2(0,.069))*vec2(1.,1.18))-.165,p.y+.129);
 lyre=min(lyre,belly);
 gold=min(gold,lyre);
 float oval=length((p+vec2(0,-.14))*vec2(.325,1.))-.022;
 gold=min(gold,oval);
 gold=min(gold,BX_rect(p+vec2(0,.227),vec2(.101,.011),.009));
 ivory=min(ivory,BX_rect(p+vec2(0,.246),vec2(.104,.004),.004));
 gold=min(gold,BX_rect(p-vec2(0,.142),vec2(.178,.009),.007));
 float stringX=.0115+.023*clamp(floor(p.x/.023),0.,3.);
 float string=BX_line(p,vec2(stringX,-.131),vec2(stringX,.170))-.00255;
 gold=min(gold,string);
 ivory=min(ivory,length(p-vec2(stringX,.171))-.0059);
 // White chased accents inside the silhouette.
 ivory=min(ivory,max(abs(arms-.002)-.005,max(-.158-p.y,h+.009)));
 ivory=min(ivory,BX_star(p,vec2(0,-.170))-.0066);
 ivory=min(ivory,length(p-vec2(.052,-.171))-.0045);
 return vec2(gold,ivory);
}
float BX_gauss(float x){return exp(-x*x);}
vec3 BX_lights(vec3 r){
 // Point glints and extended lights across the finish.
 vec3 base=vec3(.044,.064,.09)+.05*(r.y*.5+.5);
 base+=vec3(1.06,1.,.91)*BX_gauss((r.x+.36*r.y+.39)*7.)*smoothstep(.03,.41,r.z);
 base+=vec3(.45,.62,1.)*BX_gauss((r.x-.36*r.z-.26)*12.);
 base+=vec3(2.6,1.74,1.02)*BX_gauss((r.y+.63)*14.)*smoothstep(.21,.85,-r.x);
 base+=vec3(2.1,2.,1.85)*smoothstep(.77,.86,r.y);
 base+=vec3(.5,.31,.12)*smoothstep(.75,.975,-r.x);
 return base;
}
vec3 BX_wood(vec2 p){
 // Bookmatched burr walnut. Fibres cluster around several wandering veins.
 p.x=abs(p.x)+.012;
 float a=BX_noise(p*vec2(5.1,3.8)+3.);
 float b=BX_noise(p*11.2+vec2(5,6)*a);
 float f=a+.34*b+.08*BX_noise(p*21.+b);
 vec2 z=vec2(p.x+.25*f+.006*BX_noise(p*65.),p.y+.046*b);
 float flame=BX_noise(z*vec2(48.,7.));
 float st=BX_noise(z*vec2(319,18));
 float tone=.18+.46*flame+.33*a+.17*st;
 tone*=.92+.08*cos(340.*z.x+2.*f);
 return vec3(.178,.032,.008)*tone*tone*tone+vec3(.006,.00092,.00048);
}
vec4 box(vec3 ro,vec3 rd,float t){
 // Bounding sphere, followed by conservative distance marching.
 float a=dot(ro,rd),dis=a*a-dot(ro,ro)+.99;
 if(dis<0.)return vec4(0.);
 float s=max(0.,-a-sqrt(dis)),stop=-a+sqrt(dis);
 vec3 p;vec2 data;
 for(int j=0;j<60;j++){
   p=ro+rd*s; data=BX_shape(p);
   if(data.x<.00036)break;
   s+=data.x*.905;
   if(s>stop)return vec4(0.);
 }
 if(data.x>.00055)return vec4(0.);
 float id=data.y;
 vec3 n;
 vec2 e=vec2(.00042,-.00042);
 n=normalize(e.xyy*BX_shape(p+e.xyy).x+e.yyx*BX_shape(p+e.yyx).x
            +e.yxy*BX_shape(p+e.yxy).x+e.xxx*BX_shape(p+e.xxx).x);
 float shadow=clamp(.61+5.7*BX_shape(p+.070*n).x,.35,1.);
 if(abs(p.z-.123)<.012&&id==0.)shadow*=.50+.50*smoothstep(.002,.012,abs(p.z-.123));
 vec3 wood=vec3(0.);
 vec3 brass=vec3(.58,.286,.064);
 float gild=0.,pearl=0.;
 float dust=BX_noise(p.xy*177.+p.zz*218.);
 if(id==1.||id==3.){gild=1.;brass*=id==1.?.78:1.;}
 if(id==2.)wood=vec3(.013,.007,.004);
 if(id==0.||id==4.){
   vec2 q=abs(n.z)>.7?p.xy:vec2(p.z+1.,p.x+p.y);
   wood=BX_wood(q);
   if(id==4. && p.z>.284){
    vec2 edge=BX_decor(p.xy);
    float h=min(edge.x,edge.y);
    float aa=clamp(.5*fwidth(h),.0009,.0046);
    float border=abs(BX_rect(p.xy,vec2(.586,.406),.005));
    wood*=mix(.15,1.,smoothstep(.012,.019,border));
    wood*=mix(.43,1.,smoothstep(.365,.449,length(p.xy*vec2(.915,1.))));
    // Thinned edges and a dark engraved border.
    gild=1.-smoothstep(-aa,aa,edge.x);
    pearl=1.-smoothstep(-aa,aa,edge.y);
    wood*=.34+.66*smoothstep(.001,.007,h);
    // Derivative bump of the raised metal inlay.
    float hg=.00217*smoothstep(-.0008,.006,-h)+pearl*.0006;
    vec3 dx=dFdx(p),dy=dFdy(p);
    vec3 w=cross(dy,n),u=cross(n,dx);
    float det=dot(dx,w);
    vec3 grad=(dFdx(hg)*w+dFdy(hg)*u)*sign(det)/max(1.e-10,abs(det));
    n=normalize(n-grad+(vec3(p.x,p.y,0.)*.17));
    brass*=1.19;
   }else if(id==0. && abs(n.z)<.35){
    float bands=min(abs(p.z-.063),abs(p.z+.165));
    gild=1.-smoothstep(.001,.004,bands);
   }
 }
 vec3 nn=normalize(n+.015*vec3(dust-.5,cos(p.y*87.+p.z*142.)*.47,0));
 vec3 r=reflect(rd,nn), env=BX_lights(r);
 float fres=pow(1.-clamp(dot(n,-rd),0.,1.),4.);
 float diffuse=.40+.83*max(0.,dot(n,normalize(vec3(-.46,.55,.73))));
 vec3 ink=wood*diffuse*(.94+.12*dust)+env*(.011+.18*fres);
 ink=mix(ink,brass*(.19*diffuse+env)*(.88+.18*dust),gild);
 ink=mix(ink,vec3(.52,.400,.23)*(.54*diffuse+env*.77)*(.95+.1*dust),pearl);
 ink+=vec3(.025,.069,.13)*fres;
 return vec4(ink*shadow,1.);
}
