// From this directory: node film.cjs ../../outputs/Keepsakes.html ../../outputs/Keepsakes.mp4
const {chromium}=require('playwright-core'),{spawn}=require('child_process'),{once}=require('events'),path=require('path'),fs=require('fs');
(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true,args:process.platform==='darwin'?['--use-angle=metal','--enable-gpu']:['--enable-gpu']});
try{
const p=await b.newPage();p.on('pageerror',e=>console.error(e))
await p.goto('file://'+path.resolve(process.argv[2]||'Keepsakes.html')+'#film')

await p.evaluate(()=>{resize(2560,1440);window.image=document.createElement('canvas');image.width=sw;image.height=sh;window.draw=image.getContext('2d')});
const ff=spawn('ffmpeg',['-hide_banner','-loglevel','error','-r','30','-f','mjpeg','-i','pipe:0','-i','score.wav','-vf','scale=1920:1080:flags=lanczos:in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709','-c:v','libx264','-preset','fast','-crf','15','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','224k','-movflags','+faststart','-t','54','-y',process.argv[3]||'Keepsakes.mp4'],{stdio:['pipe','inherit','inherit']})
for(let c=0;c<3;c++){
 await p.evaluate(i=>{choose(i,0);picture(.9,.9,true)},c);
 await p.waitForFunction('D.ready',null,{timeout:120000});
 for(let k=0;k<(c===2?22:16)*30;k++){
 let frame=await p.evaluate(t=>{
  picture(t,t,true);draw.drawImage(scene,0,0);draw.drawImage(hud,0,0);
  return image.toDataURL('image/jpeg',.968).split(',')[1]},k/30);
 if(!ff.stdin.write(Buffer.from(frame,'base64')))await once(ff.stdin,'drain');
 if(k%100===0)console.log(c,k)
}
}
ff.stdin.end()
const [rc]=await once(ff,'close');if(rc!==0)throw new Error('ffmpeg failed')
} finally{await b.close()}
})()
