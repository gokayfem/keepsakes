const $=s=>document.getElementById(s),sat=x=>Math.max(0,Math.min(1,x)),mix=(a,b,x)=>a+(b-a)*x,sm=(a,b,x)=>{let z=sat((x-a)/(b-a));return z*z*(3-2*z)};
const C='#92e5fa',W='#f6f8fa',G='#ffda9c',mute='#bccddd',rule='#bbd4e746',SANS='Helvetica,Arial,sans-serif',OLD='Georgia,serif',MONO='Menlo,monospace';
const titles=['The river stone','The gold locket','The music box'];
const choices=[['Fish','Ammonite'],['Come home','Stay wild'],['Twinkle, Twinkle','Frère Jacques']];
const questions=[['Which','fossil?'],['Which','two words?'],['Which','lullaby?']];
const stories=[['Mira’s dad kept this stone from the river.','He was sure there was a fossil inside.'],['Her mother’s locket is stuck shut.','What did she have engraved inside?'],['The music box by Mira’s bed won’t wind.','Can she hear it again?']];
const hints=['Look for a spine or a curl.','Look for the first letter.','Read from the left. Twinkle jumps up. Frère Jacques climbs in steps.'];
const rewards=[['Follow the spine from the eye to the forked tail.','Follow the ribs around the tightly coiled shell.'],['Two words her mother carried close.','Two words her mother carried close.'],['Listen as the recovered pins play the tune.','Listen as the recovered pins play the tune.']];
const positions=receivers(),shot=[1,5,18,55,140,434,'jepa','fit'],at=[5.62,6.24,7.10,7.92,8.57,9.08,9.76,10.85],amps=[.24,.40,.58,.79,.91,1,1,1];
let item=0,secret=0,guess=-1,D={},order={},worker,truth=false,angleX=0,angleY=0,zoom=1,focusMode=false,playStart=-100;
const pitchNames=['C','D','E','F','G','A'];
function config(t,clock,viewer){
 const port=sh>=sw;
 const cx=sw*(port||focusMode?.5:viewer?.678:.67),cy=sh*(port&&!focusMode?.36:.512);
 const intro=mix([1.19,1.02,1.105][item],.926,sm(2.96,4.35,t));
 const f=sm(8.19,11.3,t),lens=mix(intro,[1.17,1.04,1.12][item],f)
 const base=focusMode?Math.min(sw,sh)*.44:port?Math.min(sw*.424,sh*.218):Math.min(sw*.258,sh*(viewer?.360:.41))
 const R=base*lens*zoom;
 let i=0;while(i+1<at.length&&t>=at[i+1])i++;
 const b=i==7?0:sm(at[i]+.11,at[i+1],t);
 const A=truth?'truth':shot[i],B=b>0?shot[i+1]:A;
 let yaw=.37*Math.sin(clock*.61-.86)-(item==2?.20:0),pitch=.11*Math.cos(clock*.64+.4);
 yaw=mix(yaw,item==2?0:.14*Math.sin(clock*.61),sm(5.3,10,t))+angleX;
 pitch=mix(pitch,item==2?0:.051*Math.sin(clock*.39),sm(5.3,10,t))+angleY;
 const listen=sm(3.21,4.20,t)*(1-sm(8.64,10.24,t)),scan=sm(5.13,7.04,t);
 const cursor=viewer?(clock-playStart)/.52:(t-11.25)/.52;
 return {cx,cy,R,A,B,origin:[cx,sh-cy],unit:R,tm:clock,style:item,yaw,pitch,cut:.93,seal:0,phase:-1.19+2.43*scan,
  gain:(D.gain||1)*mix(amps[i],amps[i+1]||1,b),vis:sm(5.4,5.91,t),
  blend:b,level:mix(.09,item===2?.22:.13,f),datum:1-sm(8.36,10.64,t),
  polish:i===6?b:-1,density:mix(1.83,15.8,sm(6.04,10.6,t)),listening:listen,
  roll:sm(8.73,10.72,t),playhead:cursor>=-.4&&cursor<15.61?.089*(cursor-7.5):9,cursor,index:i}
}
function write(s,x,y,n,c=W,font=SANS,align='left',weight=400){
 ctx.font=weight+' '+n+'px '+font;ctx.textAlign=align;ctx.textBaseline='alphabetic';ctx.fillStyle=c;ctx.fillText(s,x,y)
}
function dot(x,y,r,c,w=0){ctx.beginPath();ctx.arc(x,y,r,0,TAU);if(w){ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke()}else{ctx.fillStyle=c;ctx.fill()}}
function line(x,y,X,Y,c,w=1.4){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()}
function alpha(a,fn){ctx.save();ctx.globalAlpha*=sat(a);fn();ctx.restore()}
function plot(context,tr,x,y,w,h,col,scale,z=1,width=3){
 if(!tr)return;context.beginPath();context.lineWidth=width;context.lineJoin='round';context.strokeStyle=col;
 for(let k=0;k<=Math.floor(z*256);k++){let X=x+k*w/256,Y=y-h*tr[k]/scale;if(k==0)context.moveTo(X,Y);else context.lineTo(X,Y)}
 context.stroke()
}
function mx(...a){return Math.max(.0001,...a.flatMap(t=>[Math.max(...t),-Math.min(...t)]))}
function light(col){
 let c=document.createElement('canvas');c.width=c.height=96;let a=c.getContext('2d'),g=a.createRadialGradient(48,48,0,48,48,48);
 for(let [t,v] of [[0,W],[.09,col],[.19,col+'9a'],[.46,col+'28'],[1,col+'00']])g.addColorStop(t,v);
 a.fillStyle=g;a.fillRect(0,0,96,96);return c
}
const iceglow=light(C),aureole=light(G),pct=v=>(100*v).toFixed(2)+'%';
function where(x,y,z,{cx,cy,R,yaw:a,pitch:b}){
 const h=z*Math.cos(a)-x*Math.sin(a)
 return [cx+R*(x*Math.cos(a)+z*Math.sin(a)),cy-R*(y*Math.cos(b)+h*Math.sin(b)),h*Math.cos(b)-y*Math.sin(b)]
}
function overlays(t,p){
 const {R,listening:gl,playhead,cursor}=p;
 if(gl>.001&&D.obs){
  let k=Math.round(sat((t-3.52)/2.55)*256);
  ctx.save();ctx.globalCompositeOperation='lighter'
  for(let j=0;j<positions.length;j+=2){
   let {x,y,z}=positions[j], [a,b,r]=where(x,y,z,p),on=order[j]<Number(shot[p.index])&&t>5.6;
   let v=Math.sqrt(Math.abs(D.obs[j][k])/D.maxTrace),h=R*(on?.06:.104*v+.028);
   ctx.globalAlpha=sat(gl*(on?.91:r<0?.07:mix(.45,.16,sm(5.5,7.02,t))+v));
   if(!demo && t>7.9 && Math.hypot(a-p.cx,b-p.cy)<.76*R)ctx.globalAlpha*=1-.97*sm(7.9,8.57,t);
   if(v>.06||on)ctx.drawImage(on?aureole:iceglow,a-h,b-h,h*2,h*2);
   else dot(a,b,R*.005,C);
  }
  ctx.restore()
 }
 if(item===2&&t>10.45&&D.decoded&&cursor>=0&&cursor<16){
   const idx=Math.floor(cursor),r=D.decoded[idx];
   if(r!=null){
    let [x,y]=where(...pinXY(idx,r),0,p),rise=cursor-idx;
    alpha(1-sm(.29,.96,rise),()=>{
     dot(x,y,R*(.044+.070*rise),C,R*.0024);let z=R*.108;
     ctx.drawImage(iceglow,x-z,y-z,2*z,2*z);
    })
   }
 }
}
function filmCopy(t,p){
 // Authored on a 1920 × 1080 stage and rendered identically at all sizes.
 ctx.save();ctx.scale(sw/1920,sh/1080)
 let x=105;
 for(let j=0;j<5;j++){
  ctx.beginPath();ctx.ellipse(x+15,72,20,7,j*Math.PI/5,0,TAU);ctx.lineWidth=1.9;ctx.strokeStyle=G;ctx.stroke()
 }
 write('K E E P S A K E S',x+57,81,26,W,SANS,'left',600);
 write('/   SONORA',x+322,81,20,mute,MONO);
 write('SIMULATED SOUND   /   ILLUSTRATED OBJECTS',1815,81,20,mute,MONO,'right')
 let idx=t<4?0:t<10.68?1:2;
 let fade=idx===0?1-sm(3.78,4,t):idx===1?sm(4,4.28,t)*(1-sm(10.43,10.68,t)):sm(10.68,11.01,t);
 let headings=[questions[item],[['Listen to','the pulse.'],['Trace the','letters.'],['Find','the pins.']][item],
    [D.choice?['A spiral','shell.']:['A fossil','fish.'],D.choice?['“Stay','wild.”']:['“Come','home.”'],D.choice?['Frère','Jacques.']:['Twinkle,','Twinkle.']][item]][idx];
 let desc=[stories[item],[['The hidden shape emits a pulse.','Sensors time its arrival outside.'],['AI (JEPA) estimates missing signals.','Physics refines the image using','434 sensor recordings.'],['Each dot in the scan plays one note.','Higher dots mean higher pitches.']][item],
    [D.choice?['Follow the spiral to its center.']:['An eye. A spine. A forked tail.'],['Two words she carried close.'],['The melody you hear comes from','the recovered pattern of pins.']][item]][idx];
 alpha(fade,()=>{
   let h=idx===0||idx===2?322:278;
   line(x,h-7,x+47,h-7,G,2);
   write('0'+(item+1)+'   /   '+titles[item].toUpperCase(),x+68,h,24,G,MONO);
   let y=h+124;
   for(let v of headings){write(v,x-3,y,103,W,OLD);y+=103}
   y-=36;
   for(let v of desc){write(v,x,y,31,mute);y+=43}
   if(idx===1){
     let tr=D.obs[384],y0=778;
     line(x,y0,x+450,y0,rule);plot(ctx,tr,x,y0,450,65,C,mx(tr),sat((t-3.52)/2.55));
     write('SURFACE RECORDING   /   0–40 µs',x,892,20,C,MONO)
   }
   if(idx==2&&item===2){
     let c=p.cursor;for(let j=0;j<16;j++){
      const xx=x+31*j,note=D.decoded[j],col=j<=c?G:'#556274';
      if(note!=null)write(pitchNames[note],xx,805,24,col,MONO);else dot(xx+7,797,3,col)
     }
   }
 });
 for(let j=0;j<3;j++)line(x+48*j,1004,x+48*j+33,1004,j===item?G:rule,3);
 write(idx===2?'RECONSTRUCTED PRESSURE':idx===1?'ACOUSTIC SCAN':'SEALED',1815,1009,22,idx===2?G:mute,MONO,'right')
 let h=item===2?22:16;
 let q=(item?sm(-.07,.44,t):1)*(1-sm(h-(item===2?1.03:.40),h,t));
 alpha(1-q,()=>{ctx.fillStyle='#070d19';ctx.fillRect(0,0,1920,1080)});
 ctx.restore()
}
function picture(t,clock,film=false,cover=false){
 let p=config(t,clock,!film);
 if(cover){p.origin=[sw/2,sh*.48];p.unit=Math.min(sw,sh)*.5}
 let {A,B,...params}=p;paint(A,B,params);
 ctx.clearRect(0,0,sw,sh);
 if(!cover){overlays(t,p);if(film)filmCopy(t,p);
  else if(!focusMode&&phase==='record'&&D.obs&&sw/sh>1.22&&innerHeight>=590){
    const signal=D.obs[384],x=.056*sw,y=.718*sh,w=.24*sw;
    alpha(sm(3.24,3.52,t)*(1-sm(6.8,7.10,t)),()=>{
      line(x,y,x+w,y,rule);
      plot(ctx,signal,x,y,w,.055*sh,C,mx(signal),sat((t-3.52)/2.55),.0022*sh);
      write('ONE SENSOR   /   0–40 µs',x,y+.089*sh,.018*sh,C,MONO)
    })
  }}
}
