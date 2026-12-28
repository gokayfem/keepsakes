const {chromium}=require('playwright-core'), fs=require('fs'),{spawn}=require('child_process'),{once}=require('events');
const IS=process.argv[2]==='film',SHOT=process.argv[2]==='still';
const S=SHOT?3840:IS?2880:1184,H=Math.round(S*.5);
(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true,args:process.platform==='darwin'?['--use-angle=metal','--enable-gpu']:['--enable-gpu']});
try{
 for(let k of process.argv[3].split('').map(Number)){
 let p=await b.newPage(),err=0;
 p.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(k,m.type(),m.text().slice(-1000));if(m.type()=='error'&&!m.text().includes('404'))err++});p.on('pageerror',console.error)
 await p.goto('http://127.0.0.1:8127/');await p.waitForFunction('window.setup!=null');
 await p.evaluate(([k,s,h])=>setup(k,s,h),[k,S,H]);
 console.log(k,await p.evaluate(()=>frame(10.1,true)));if(err)throw new Error('WebGL error');
 let ff; if(IS)ff=spawn('ffmpeg',['-hide_banner','-loglevel','error','-r','24','-f','mjpeg','-i','pipe:0','-vf','scale=2560:1280:flags=lanczos:in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709','-c:v','libx264','-preset','fast','-crf','16','-maxrate','10900k','-bufsize','17M','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-y',k+'b.mp4'],{stdio:['pipe','inherit','inherit']});
 const times=IS?Array.from({length:24*(k==2?22:16)},(_,j)=>j/24):process.argv[4]?process.argv[4].split(',').map(Number):[.6,2.6,3.7,5.2,6.3,9.4,10.16,11.79,14.4,...k===2?[17.1,20]:[]];
 let begin=Date.now();
 for(let t of times){
  const buff=Buffer.from(await p.evaluate(t=>frame(t),t),'base64');
  if(err)throw new Error('GL error');
  if(IS){if(!ff.stdin.write(buff))await once(ff.stdin,'drain');if(t%3==0)console.log(k,t,(Date.now()-begin)/1000)}
  else fs.writeFileSync((SHOT?'big':'view')+k+'-'+t+'.jpg',buff)
 }
 if(IS){ff.stdin.end();const [rc]=await once(ff,'close');if(rc)throw new Error('ffmpeg')}
 await p.close()
 }
}finally{await b.close()}
})()
