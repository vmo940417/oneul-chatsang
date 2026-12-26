// 시작 화면을 동영상으로 뽑기: NODE_PATH=$(npm root -g) node tests/tools/splash-video.js 결과.mp4  (ffmpeg 필요)
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const ROOT=path.resolve(__dirname,'../..'),OUT=path.resolve(process.argv[2]||'splash.mp4'),FPS=30,SEC=4,N=FPS*SEC,JOBS=3;
const TY={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.woff2':'font/woff2'};
(async()=>{const sv=http.createServer((q,r)=>{const f=path.join(ROOT,q.url.split('?')[0].replace(/\/$/,'/index.html'));fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':TY[path.extname(f)]||'application/octet-stream'});r.end(b||'')})}).listen(0);
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'chatsang-splash-')),b=await chromium.launch();
await Promise.all([...Array(JOBS)].map(async(_,j)=>{const c=await b.newContext({viewport:{width:360,height:640},deviceScaleFactor:3,serviceWorkers:'block'});await c.route(/jsdelivr/,r=>r.abort());
 // 멈춰 둔 애니메이션의 시각을 한 장씩 옮겨 찍는다
 await c.addInitScript(()=>{Object.defineProperty(Navigator.prototype,'webdriver',{get:()=>false});const st=window.setTimeout;window.setTimeout=(f,t,...a)=>t>=3000?0:st(f,t,...a)});
 const p=await c.newPage();await p.goto(`http://localhost:${sv.address().port}/`);await p.waitForSelector('#splash.play');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(1500);
 await p.evaluate(()=>document.getAnimations().forEach(a=>a.pause()));
 for(let i=j;i<N;i+=JOBS){await p.evaluate(t=>{document.getAnimations().forEach(a=>a.currentTime=t);const im=document.querySelector('#splash img'),st=document.querySelector('#splash .st');im.style.transition=st.style.transition='none';im.style.opacity=Math.min(1,t/600);st.style.opacity=.62*Math.max(0,Math.min(1,(t-200)/1000))},i*1000/FPS);await p.screenshot({path:path.join(dir,String(i).padStart(4,'0')+'.jpg'),type:'jpeg',quality:95})}}));
await b.close();sv.close();
execFileSync('ffmpeg',['-y','-loglevel','error','-framerate',String(FPS),'-i',path.join(dir,'%04d.jpg'),'-vf',`fade=t=out:st=${SEC-.5}:d=0.5`,'-c:v','libx264','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',OUT]);
console.log(OUT,'장면 사진:',dir)})().catch(e=>{console.error(e);process.exit(1)});
