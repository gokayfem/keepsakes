const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:process.platform=='darwin'?['--use-angle=metal','--enable-gpu']:['--enable-gpu']});
 try{
  const p=await b.newPage();
  await p.goto('file://'+path.resolve(process.argv[2]||'Keepsakes.html')+'#film');
  const data=await p.evaluate(()=>{
    const page=document.createElement('canvas'),w=1020,h=1020;
    page.width=w*3;page.height=h;
    const layer=page.getContext('2d');
    resize(w+360,h);
    for(let i of [1,0,2]){
      item=i;
      picture(1.29,[.8,1.97,.98][i],true,true);
      const pane=document.createElement('canvas');pane.width=sw;pane.height=sh;
      const d=pane.getContext('2d');d.drawImage(scene,0,0);
      if(i!=1){
       let end=i===0?sw-180:180, v=i===0?83:-83;
       const fade=d.createLinearGradient(end-v,0,end+v,0);fade.addColorStop(0,'black');fade.addColorStop(1,'transparent');
       d.globalCompositeOperation='destination-in';d.fillStyle=fade;d.fillRect(0,0,sw,sh)
      }
      layer.drawImage(pane,w*i-180,0)
    }
    return page.toDataURL('image/jpeg',.976).split(',')[1]
  })
  fs.writeFileSync(process.argv[3]||'Keepsakes.jpg',Buffer.from(data,'base64'))
 }finally{await b.close()}
})()
