const demo=location.hash==='#film',url=URL.createObjectURL(new Blob([workerCode],{type:'text/javascript'}));
const pick=()=>Math.random()<.5?0:1,secrets=Array.from({length:3},pick);
const center=()=>{angleX=angleY=0;zoom=1};
let phase='sealed',t=0,clock=0,more=0,sound=true,ac,bus,epoch=0,signature='',paused=false;
function audioInit(){
 if(!sound||demo)return;
 if(!ac){ac=new AudioContext();bus=ac.createGain();bus.connect(ac.destination)}
 ac.resume().catch(()=>{})
}
function hush(){
 if(!bus)return;
 let old=bus;old.gain.setTargetAtTime(0,ac.currentTime,.035);
 setTimeout(()=>old.disconnect(),300);bus=ac.createGain();bus.connect(ac.destination)
}
function ping(k,delay=0,level=.12){
 if(!ac||!sound)return;
 let a=ac.currentTime+delay,hz=440*2**((k-69)/12);
 for(let [b,g,l] of [[1,.64,.485],[1.0031,.25,.514],[2.008,.24,.185],[4.14,.092,.094],[6.34,.08,.073],[2.99,.085,.167]]){
   let node=ac.createOscillator(),v=ac.createGain();node.frequency.value=hz*b;v.gain.setValueAtTime(0,a);
   v.gain.linearRampToValueAtTime(g*level,a+.003);v.gain.setTargetAtTime(0,a+.008,l);node.connect(v);v.connect(bus);
   node.start(a);node.stop(a+3.22)
 }
}
const keys=[72,74,76,77,79,81];
function playTune(){
 audioInit();hush();clock=(performance.now()-epoch)/1000;playStart=clock+.28;
 D.decoded?.forEach((k,j)=>{if(k!=null)ping(keys[k],.28+.52*j)})
}
function choose(c,s=secrets[c]){
 worker?.terminate();for(let tx of Object.values(vols))g.deleteTexture(tx);
 vols={};D={};order={};hush();center()
 item=c;secret=secrets[c]=s;guess=-1;more=0;truth=false;phase='sealed';playStart=-100;
 t=clock=0;signature='';epoch=performance.now();
 worker=new Worker(url);worker.onmessage=ev=>{
  let m=ev.data;
  if(m.key)vols[m.key]=volume(m.a)
  if(m.data){Object.assign(D,m.data);
    if(m.data.order)m.data.order.forEach((i,k)=>order[i]=k);
    if(m.data.ready)worker.terminate()
  }
 };
 worker.onerror=ev=>{console.error(ev.message);$('story').textContent='The calculation stopped. Try Restart in a browser that allows local Web Workers.'};
 worker.postMessage([c,s])
 if(!demo)refresh()
}
function begin(){
 audioInit();ping(60,0,.052);ping(79,.18,.028);center();phase='record';t=3.22
}
function commit(g){
 audioInit();guess=g;phase='fitting';ping(67,0,.04);center()
}
function end(){
 phase='result';t=11.25;
 if(item===2)playTune();else {ping(60,.03,.048);ping(67,.22,.053);ping(76,.49,.069)}
}
function action(id,name,fn,type='',sub=false){
 let x=document.createElement('button');x.id=id;x.textContent=name;x.onclick=fn;x.className=type;
 $(sub?'under':'actions').append(x);return x
}
function refresh(){
 let status=[item,secret,phase,more,truth,guess,sound].join('/');
 if(signature==status)return;signature=status;
 $('audio').textContent=sound?'Sound on':'Sound off';$('info').textContent=phase==='result'?'Evidence':'How it works';
 [...$('menu').children].forEach((b,i)=>{b.classList.toggle('active',item===i);b.setAttribute('aria-current',String(item===i))});
 let heading=questions[item],blurb=stories[item].join(' '),label=titles[item].toUpperCase();
 $('actions').replaceChildren();$('under').replaceChildren();
 if(phase==='sealed'){
   action('start','Scan the '+['stone','locket','box'][item]+'  →',begin,'primary')
   if(/^https?:$/.test(location.protocol))action('film','Watch film',()=>location.href='./film.html')
 }else if(phase==='record'){
   heading=['Listening…'];blurb='The hidden shape emits a pulse. Each sensor lights up as the wave arrives.'
 }else if(phase==='clue'){
   label=[18,55,140][more]+' SENSORS   /   YOUR GUESS';
   blurb=hints[item];
   choices[item].forEach((s,i)=>action('guess'+i,(item==0&&i==1?'Spiral shell':s),()=>commit(i)))
   action('clue',['Use 55 sensors','Use 140 sensors','Back to 18'][more],()=>more=(more+1)%3,'text',true);
   action('skip','Just reveal it →',()=>commit(-1),'text',true);
 }else if(phase==='fitting'){
   label='434 SENSORS   /   PHYSICS FIT';heading=['Focusing…'];blurb='JEPA estimates the missing signals. A wave solver fits the shape to the recorded ones.'
 }else if(phase==='result'){
   let k=D.choice;label=(truth?'ORIGINAL':k<0?'NO MATCH':guess<0?'RECONSTRUCTION':guess===secret?'YOU GOT IT':'THE SCAN FOUND');
   heading=k<0?['Unknown tune']:[item===1?'“'+choices[item][k]+ '”':item===0&&k===0?'A fossil fish':choices[item][k]];
   blurb=truth?'The pattern that emitted the simulated pulse.':k<0?'The notes differ from both tunes.':rewards[item][k];
   if(item===2&&!truth&&k>=0)blurb='Each pin plays one note. Tap a pin to hear it.';
   if(item==2)action('music','Play tune ♫',()=>{sound=true;playTune()},'primary')
   action('next',item===2?'Back to stone':'Next keepsake →',()=>choose((item+1)%3),item===2?'':'primary')
   action('compare',truth?'Show estimate':'Show original',()=>truth=!truth,'text',true);
   action('swap','Swap inside ↻',()=>{choose(item,secret^1);begin()},'text',true)
 }
 $('phaseLabel').textContent='0'+(item+1)+'  /  '+label;
 $('question').innerHTML=heading.join(' <br>');$('story').textContent=blurb;
}
function evidence(){
 let yes=phase==='result';$('checkPanel').hidden=!yes;
 if(yes){
   let a=$('trace').getContext('2d');a.clearRect(0,0,800,225);
   const mx0=mx(D.replay,D.recording);
   plot(a,D.replay,12,112,776,102,G,mx0,1,10);
   plot(a,D.recording,12,112,776,102,C,mx0,1,4);
   $('scores').innerHTML='Relative image error <strong>'+pct(D.volErr)+'</strong><br>Relative error over 434 hidden recordings <strong>'+pct(D.err)+'</strong><br>Reference answer <strong>'+choices[item][secret]+'</strong>'
 }
 $('method').showModal()
}
function hide(){focusMode=!focusMode;$('back').hidden=!focusMode;document.body.classList.toggle('hide',focusMode)}
$('back').onclick=$('hide').onclick=hide;$('reset').onclick=center;$('replay').onclick=()=>choose(item,secret);
$('info').onclick=evidence;$('close').onclick=()=>$('method').close();
$('audio').onclick=()=>{sound=!sound;hush();if(sound){audioInit();if(phase==='result'&&item===2)playTune();else ping(75,0,.06)}};
[...$('menu').children].forEach((v,i)=>v.onclick=()=>choose(i));
let pos,travel;
hud.ondblclick=hide;
hud.onpointerdown=ev=>{hud.setPointerCapture(ev.pointerId);travel=0;pos=[ev.clientX,ev.clientY]};
hud.onpointermove=ev=>{
 if(!pos)return;let dx=ev.clientX-pos[0],dy=ev.clientY-pos[1];travel+=Math.hypot(dx,dy);angleX=Math.max(-.9,Math.min(.9,angleX+dx*.005));angleY=Math.max(-.72,Math.min(.72,angleY-dy*.006));pos=[ev.clientX,ev.clientY]
};
hud.onpointercancel=()=>pos=null;
hud.onpointerup=ev=>{
 if(pos&&travel<6&&item===2&&phase==='result'){
   const p=config(t,clock,true),scale=sw/innerWidth;let key=null,r=p.R*.081;
   D.decoded.forEach((n,i)=>{if(n==null)return;let [x,y]=where(...pinXY(i,n),0,p);
   let d=Math.hypot(x-ev.clientX*scale,y-ev.clientY*scale);if(d<r){r=d;key=n}});
   if(key!==null){audioInit();hush();playStart=-100;ping(keys[key])}
 }
 pos=null
};
hud.onwheel=e=>{zoom=Math.max(.68,Math.min(2.01,zoom*Math.exp(-e.deltaY*.0009)));e.preventDefault()};
document.onkeydown=e=>{
 if($('method').open)return;
 if(e.key==='Escape'&&focusMode)hide();
 if(e.key.toLowerCase()==='f')hide();
 if(e.key.toLowerCase()==='r')center();
}
let last=0;
function animate(m){
 const dt=Math.min(.17,(m-last)/1000);last=m;clock=(m-epoch)/1000;
 const d=Math.min(devicePixelRatio,Math.sqrt(1680000/(innerWidth*innerHeight)));
 resize(Math.round(d*innerWidth),Math.round(d*innerHeight));
 if(!$('method').open){
 if(phase==='record'){
   t=Math.min(vols[140]?7.10:5.5,t+dt);if(t>=7.10){phase='clue';if(focusMode)hide()}
 }else if(phase==='clue'){let k=at[2+more];t+=Math.sign(k-t)*Math.min(Math.abs(k-t),dt)}
 else if(phase==='fitting'){t=Math.min(!vols.jepa?8.59:D.ready?11.06:9.81,t+dt);
   if(t>=11.06){end();if(focusMode)hide()}}
 }
 refresh();picture(t,clock);
 requestAnimationFrame(animate)
}
if(demo)document.body.classList.add('hide');
else {choose(0);requestAnimationFrame(animate)}
