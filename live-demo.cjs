// Local use only. No access to deployed Firebase.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mossy-'))
fs.writeFileSync(path.join(dir,'demo.rules'),"rules_version = '2'; service cloud.firestore { match /databases/{database}/documents {\n"+fs.readFileSync('live.rules','utf8')+"\n}}")
fs.writeFileSync(path.join(dir,'firebase.json'),JSON.stringify({firestore:{rules:'demo.rules'},emulators:{firestore:{host:'127.0.0.1',port:8098},ui:{enabled:false}}}))
const proc=require('node:child_process').spawn(process.platform==='win32'?'npx.cmd':'npx',['--yes','firebase-tools@14.12.0','emulators:start','--only','firestore','--project','demo-mossy'],{cwd:dir,stdio:'inherit',shell:process.platform==='win32'})
const server=require('node:http').createServer((req,res)=>{
 const name=req.url.split('?')[0].slice(1)||'live-demo.html'
 if(!['live-demo.html','theme.css','live.js','live.css'].includes(name)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',({'html':'text/html','js':'text/javascript','css':'text/css'})[name.split('.').pop()]+'; charset=utf-8')
 res.end(fs.readFileSync(name))
}).listen(8181,'127.0.0.1',()=>console.log('Khi Emulator sẵn sàng, mở http://127.0.0.1:8181/'))
proc.on('exit',()=>server.close())
