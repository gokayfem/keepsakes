// Run node process.cjs <path-to-solver-root> <path-to-Keepsakes-Macro.mp4>
// Requires Chrome, playwright-core and FFmpeg. Writes process.png beside this script.
const fs=require('node:fs'), path=require('node:path'), {execFileSync}=require('node:child_process');
const {chromium}=require('playwright-core');
const source=path.resolve(process.argv[2]), film=path.resolve(process.argv[3]);
process.chdir(path.join(source,'objects'));
const {worker}=require(path.join(process.cwd(),'build.cjs'));
let traces, mip;
new Function(worker+';return runCase')()(0,1,m=>{
  if(m.data?.obs)traces=Array.from({length:11},(_,k)=>Array.from(m.data.obs[270+8*k]));
  if(m.key==='fit'){
    mip=new Array(96*96).fill(0);
    for(let i=0;i<m.a.length;i++){
      const j=i%mip.length;
      mip[j]=Math.max(mip[j],m.a[i]);
    }
  }
});
const filmFrame=execFileSync('ffmpeg',['-loglevel','error','-ss','12','-i',film,'-frames:v','1',
  '-vf','crop=ih:ih,scale=768:768','-c:v','png','-f','image2pipe','-'],{maxBuffer:8e6}).toString('base64');
(async()=>{
const browser=await chromium.launch({channel:'chrome'});
try {
  const page=await browser.newPage();
  const img=await page.evaluate(async({mip,traces,filmFrame})=>{
    const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
    const board=canvas(1500,618),c=board.getContext('2d');
    const img=new Image();img.src='data:image/png;base64,'+filmFrame;await img.decode();
    const disc=()=>{c.beginPath();c.arc(0,0,191,0,2*Math.PI)};
    const radial=(r,...stops)=>{
      let g=c.createRadialGradient(0,0,0,0,0,r);
      stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));
      return g;
    };
    // Max along depth at each xy, normalized and displayed with a cyan scale.
    const heat=canvas(96,96), h=heat.getContext('2d'), data=h.createImageData(96,96);
    const peak=Math.max(...mip);
    const stops=[[0,0,0],[0,103,166],[45,197,217],[142,238,241],[255,255,236]];
    for(let i=0;i<mip.length;i++){
      const t=Math.sqrt(mip[i]/peak)*4,k=Math.min(3,Math.floor(t));
      const pix=4*((95-Math.floor(i/96))*96+i%96);
      for(let n=0;n<3;n++)data.data[pix+n]=stops[k][n]*(1+k-t)+stops[k+1][n]*(t-k);
      data.data[pix+3]=255;
    }
    h.putImageData(data,0,0);
    c.fillStyle='#0d1117';c.fillRect(0,0,1500,618);
    c.imageSmoothingQuality='high';
    const titles=[['Simulated','surface signals'],['Recovered','initial pressure'],['Artistic','fossil rendering']];
    for(let j=0;j<3;j++){
      c.save();c.translate(263+487*j,236);
      const accent=j===2?'#f2c995':'#99dfef';
      c.save();disc();c.clip();
      c.fillStyle=radial(194,'#0f283a','#07111f');c.fillRect(-194,-194,388,388);
      if(j===0){
        c.fillStyle='rgba(158,216,229,.20)';
        for(let x=-192;x<192;x+=24)for(let y=-192;y<192;y+=24)c.fillRect(x,y,2,2);
        // Eleven even-indexed sensor recordings, peak-normalized separately for display.
        traces.forEach((v,i)=>{
          c.beginPath();let peak=Math.max(...v.map(Math.abs));
          v.forEach((val,k)=>c.lineTo(-212+424*k/(v.length-1),(i-5)*27-20*val/peak));
          c.lineWidth=2.9;c.lineJoin='round';c.strokeStyle=radial(185,'#c8fffc','#64d2e5','#3596d0','#32638755');
          c.shadowColor='#55c8f3';c.shadowBlur=7;c.stroke();
        });
      }
      if(j===1){
        c.globalCompositeOperation='screen';
        c.drawImage(heat,-211,-211,422,422);
        c.globalAlpha=.36;c.filter='blur(14px)';c.drawImage(heat,-211,-211,422,422);
      }
      if(j===2)c.drawImage(img,-230,-230,460,460);
      c.restore();disc();c.strokeStyle=accent+'6c';c.lineWidth=2;c.stroke();
      c.textAlign='center';c.fillStyle=accent;c.font='400 50px Helvetica,Arial,sans-serif';
      c.fillText(titles[j][0],0,265);
      c.fillStyle='#f0f6fa';c.font='bold 53px Helvetica,Arial,sans-serif';
      c.fillText(titles[j][1],0,326,459);
      if(j<2){
        c.lineWidth=5;c.lineCap='round';c.lineJoin='round';c.strokeStyle='#a4b9c9';
        c.beginPath();c.moveTo(219,0);c.lineTo(268,0);c.moveTo(249,-19);c.lineTo(268,0);c.lineTo(249,19);c.stroke();
      }
      c.restore();
    }
    return board.toDataURL('image/png').split(',')[1];
  },{mip,traces,filmFrame});
  fs.writeFileSync(path.join(__dirname,'process.png'),Buffer.from(img,'base64'));
} finally {await browser.close()}
})();
