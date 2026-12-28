// Tilted, flaked shale with occasional pyrite inclusions.
float ST_hash(vec3 p){
 p=fract(p*.1031);
 p+=dot(p,p.yzx+33.33);
 return fract((p.x+p.y)*p.z);
}
float ST_n(vec3 p){
 vec3 i=floor(p),u=fract(p),v=vec3(1,0,0);
 // A linear term retains the angular facets of a freshly broken surface.
 u=u*(.24+.76*u*(3.-2.*u));
 return mix(mix(mix(ST_hash(i),ST_hash(i+v),u.x),
                mix(ST_hash(i+v.yxz),ST_hash(i+v.xxy),u.x),u.y),
            mix(mix(ST_hash(i+v.yzx),ST_hash(i+v.xyx),u.x),
                mix(ST_hash(i+v.yxx),ST_hash(i+v.xxx),u.x),u.y),u.z);
}
float ST_bed(vec3 p){return dot(p,vec3(.47,-.82,.69));}
float ST_meet(float d,float e,float k) {
 float f=max(0.,1.-abs(e-d)/k);return max(e,d)+k*.25*f*f;
}
float ST_d(vec3 p){
 float d=.48*(length(p/vec3(.889,.763,.547))-1.);
 // Irregular rounded fracture planes.
 d=ST_meet(d,dot(p,vec3(-.714,.681,.151))-.731,.069);
 d=ST_meet(d,dot(p,vec3(.88,-.43,.19))-.803,.080);
 d=ST_meet(d,dot(p,vec3(-.86,-.41,-.29))-.760,.046);
 d=ST_meet(d,dot(p,vec3(.116,.991,-.061))-.700,.047);
 d=ST_meet(d,dot(p,vec3(.053,.07,.994))-.466,.084);
 d=ST_meet(d,dot(p,vec3(-.062,-.063,-.994))-.449,.059);
 d=ST_meet(d,dot(p,vec3(-.408,.265,.872))-.532,.027);
 d=ST_meet(d,dot(p,vec3(.444,.336,.833))-.581,.043);
 d=ST_meet(d,dot(p,vec3(.06,-.996,.088))-.688,.047);
 float h=ST_n(p*4.7);
 float b=ST_bed(p)+.043*h;
 float f=ST_n(vec3(p.x*8.,p.z*12.,b*29.));
 d+=(h-.5)*.057+(f-.5)*.015;
 return d+.004*(ST_n(37.*p)-.5);
}
// Broken bands and sparse quartz inclusions form veins along bedding planes.
vec4 ST_grain(vec3 p){
 float a=ST_n(p*8.4+1.01),h=ST_n(p*30.7-1.12);
 float micro=ST_n(p*226.);
 float v=ST_bed(p)+.057*a+.019*h+.007*ST_n(p*74.)+.005*micro;
 float band=ST_n(vec3(p.xy*36.,v*310.));
 float bed=ST_n(vec3(p.x*7.,p.z*11.,v*66.));
 float u=min(abs(v-.185),1.5*abs(v-.659));
 u=min(u,abs(v+.026)*2.6);
 // A subsidiary branching seam ends inside the main one.
 float r=v+.123*(.49-p.x)+.036*(a-.5);
 u=min(u,max((p.x-.47)*1.6,abs(r-.185)*1.46));
 float seam=exp(-u*u*5830.);
 float grit=.78*micro+.63*band+.47*h+.19*a+.5*bed;
 float ore=smoothstep(1.49,1.73,grit+.56*seam+.21*exp(-u*63.));
 float chalk=seam*(.04+.96*smoothstep(.26,.69,bed));
 float dark=ST_n(vec3(v*9.,p.y,p.z));
 // A few opposing fissures.
 float hair=dot(p,vec3(.92,.52,.29))+.079*a+.019*h+.004*micro;
 float split=exp(-min(abs(hair-.375),abs(hair+.416))*244.)*smoothstep(.25,.62,ST_n(5.*p+9.2));
 float z=.0036*h+.0033*bed+.00091*micro+.00091*band-.0023*seam-.0043*split;
 return vec4(z,(.15+.24*(grit*grit)+.68*dark*dark+.1*chalk)*(1.-split*.73),ore,chalk);
}
vec4 stone(vec3 ro,vec3 rd,float t){
 float h=-dot(ro,rd),disc=.95*.95-dot(ro+h*rd,ro+h*rd);
 if(disc<0.)return vec4(0);
 float z=h-sqrt(disc);
 vec3 p;float d;
 for(int i=0;i<108;i++){
  p=ro+z*rd;
  d=ST_d(p);
  if(d<.00044)break;
  z+=.70*d;
  if(z>h+.95)return vec4(0);
 }
 if(d>.001)return vec4(0);
 vec4 grit=ST_grain(p);float value=grit.y,ore=grit.z,quartz=grit.w;
 // Raking light on slopes at three scales.
 vec3 a=vec3(1.,-1.,-1.),N=vec3(0),K=vec3(0);
 for(int i=0;i<4;i++){
  vec3 w=i==0?a:i==1?a.yxz:i==2?a.yzx:a.xxx;
  N+=w*ST_d(p+w*.0015);
  K+=w*ST_grain(p+w*.0012).x;
 }
 N=normalize(N);
 K=K/.0048;
 vec3 B=normalize(N-(K-dot(N,K)*N));
 vec3 V=-rd, L=normalize(vec3(-.57,.92,.419));
 vec3 fill=normalize(vec3(.89,.28,-.64));
 vec3 edge=normalize(vec3(.77,-.74,-.35));
 float facing=1.-clamp(dot(N,V),0.,1.);
 float A=max(dot(L,B),0.),F=max(dot(fill,B),0.),G=max(dot(B,edge),0.);
 vec3 ivory=vec3(1,.917,.796),blue=vec3(.31,.65,1.),warm=vec3(1,.41,.12);
 vec3 ambient=vec3(.084,.128,.20)+.042*(B.y*.5+.5);
 vec3 lighting=ambient+A*ivory*1.24+F*blue*2.+G*warm*.59;
 vec3 slate=mix(vec3(.039,.045,.051),vec3(.32,.23,.119),quartz*.6)*value;
 vec3 pyrite=vec3(.345,.175,.042)*(value+.06);
 float gloss=pow(max(dot(B,normalize(L+V)),0.),mix(27.,116.,ore));
 vec3 spec=mix(vec3(.067),vec3(1.8,1.,.29),ore)*gloss*ivory;
 spec+=blue*pow(max(dot(B,normalize(fill+V)),0.),44.)*.26;
 spec+=warm*pow(max(dot(B,normalize(edge+V)),0.),48.)*.085;
 vec3 rim=(ivory*A+2.*blue*F+.92*warm*G+ambient)*.185*pow(facing,3.);
 return vec4(lighting*mix(slate,pyrite,ore)+spec+rim,1);
}
