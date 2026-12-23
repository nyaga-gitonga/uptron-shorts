// node render.mjs <episode> [stills t1,t2,... | meta]
import http from 'http';import fs from 'fs';import path from 'path';import {spawn} from 'child_process';import {createRequire} from 'module';
const require=createRequire(process.env.STUDIO_MODULES||'/opt/npm-tools/node_modules/');const {chromium}=require('playwright');
const [ep,mode,ts]=process.argv.slice(2);if(!/^[\w-]+$/.test(ep||''))throw Error('usage: render.mjs <episode>');
const root=path.dirname(new URL(import.meta.url).pathname),T={js:'text/javascript',html:'text/html',ttf:'font/ttf'};
const srv=http.createServer((q,s)=>{const f=path.normalize(path.join(root,new URL(q.url,'http://x').pathname));if(!(f.startsWith(root+'/src/')||f.startsWith(root+'/episodes/'))||!fs.existsSync(f)){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':T[f.split('.').pop()]||'application/octet-stream'});fs.createReadStream(f).pipe(s)}).listen(0,'127.0.0.1');
await new Promise(r=>srv.once('listening',r));
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage();p.on('console',m=>/error/i.test(m.type())&&console.log(m.text()));p.on('pageerror',e=>console.log('PAGE',e.stack));
const sp=`out/${ep}.speech.json`;if(mode!=='meta'&&fs.existsSync(sp))await p.addInitScript(`window.speech=${fs.readFileSync(sp,'utf8')}`);
await p.goto(`http://127.0.0.1:${srv.address().port}/src/index.html?ep=${ep}`);await p.waitForFunction('window.ready',null,{timeout:60000});
const meta=await p.evaluate('meta');fs.mkdirSync('out',{recursive:true});fs.writeFileSync(`out/${ep}.json`,JSON.stringify(meta));
const get=async t=>Buffer.from((await p.evaluate(t=>frame(t),t)).split(',')[1],'base64');
if(mode==='meta'){}
else if(mode==='stills'){for(const t of ts.split(','))fs.writeFileSync(`out/s_${(+t).toFixed(2).padStart(5,'0')}.jpg`,await get(+t))}
else{const n=Math.round(meta.duration*30),tmp=`out/${ep}.tmp.mp4`;
const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-crf','19','-preset','fast','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',tmp],{stdio:['pipe','inherit','inherit']});
const st=Date.now();for(let i=0;i<n;i++){if(!ff.stdin.write(await get(i/30)))await new Promise(r=>ff.stdin.once('drain',r));if(i%60===0)console.log(i,n,((Date.now()-st)/1000).toFixed(0)+'s')}
ff.stdin.end();const c=await new Promise(r=>ff.on('close',r));if(c)process.exit(1);fs.renameSync(tmp,`out/${ep}.silent.mp4`)}
await b.close();srv.close();
