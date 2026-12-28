const fs=require('fs'),path=require('path')
const read=k=>fs.readFileSync(k,'utf8')
const shader=id=>read(id+'.glsl')
const model=id=>read(id+'.js')
let asm=fs.readFileSync('../project.wasm').toString('base64');
const worker='const weights='+read('../weights.json')+', wasm64="'+asm+'";\n'+
[read('../physics.js').split('function solve(')[0],read('../fast.js'),read('../hybrid.js'),model('fossil'),model('message'),read('cases.js')].join('\n')
module.exports={worker}
if(require.main===module){
 let bg=read('../body.glsl')
 let all=['stone','locket','box'];
 let body=all.map(k=>[
 bg.split('vec3 bands(')[0],
 shader(k),read('chapter.glsl').replace('MUSEUM(',k+'('),
 bg.slice(bg.indexOf('vec3 rd=obj(vec3(0,0,-1))'),bg.indexOf('   if(cut<.88)')).replace('c+=sum*vis;', 'c+=sum*vis*mask;'),
 read('edge.glsl')].join('\n'))
 let renderer=read('../render.js').replace('const drawBody=create(bodyGL)','let drawBody;const shades=[]').replace("drawBody({va", "drawBody=shades[p.style] ||= create(bodyGL[p.style]);drawBody({va")
 // Store separately so only the chosen object is compiled.
 let js='const bodyGL='+JSON.stringify(body)+';const postGL='+JSON.stringify(read('../post.glsl'))+';\nconst workerCode='+JSON.stringify(worker+'\nonmessage=e=>runCase(...e.data,m=>postMessage(m))')+';\n';
 js+=[read('../physics.js').split('// Exact 3D')[0],read('cases.js').split('function score')[0],renderer,read('rendercase.js'),read('controls.js')].join('\n')
 fs.writeFileSync(process.argv[2]||'test.html',read('base.html').replace('__SCRIPT__',()=>js))
}
