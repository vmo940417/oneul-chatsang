// 앱 사용법 화면 사진(howto/*.webp) 다시 만들기: NODE_PATH=$(npm root -g) node tests/tools/howto.js
// Pillow 필요. 글꼴은 npm에서 받아 tests/out/에 둔다
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),{execSync,execFileSync}=require('child_process');
const ROOT=path.resolve(__dirname,'../..'),OUT=path.join(ROOT,'tests/out'),HW=path.join(OUT,'hw'),FT=path.join(OUT,'pret');
fs.mkdirSync(HW,{recursive:true});fs.mkdirSync(FT,{recursive:true});fs.mkdirSync(path.join(ROOT,'howto'),{recursive:true});
if(!fs.existsSync(FT+'/package'))execSync('npm pack --silent pretendard@1.3.9 && tar xzf pretendard-1.3.9.tgz',{cwd:FT});
const TY={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png'},V=FT+'/package/dist/web/variable/';
(async()=>{const sv=http.createServer((q,r)=>{const f=path.join(ROOT,q.url.split('?')[0].replace(/\/$/,'/index.html'));fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':TY[path.extname(f)]||'text/plain'});r.end(b||'')})}).listen(0);
const U=`http://localhost:${sv.address().port}/`,b=await chromium.launch();
const go=async(seed,f)=>{const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,colorScheme:'light',locale:'ko-KR',timezoneId:'Asia/Seoul',serviceWorkers:'block'});
 await c.route('https://cdn.jsdelivr.net/**',r=>{const q=V+r.request().url().split('/variable/')[1].replace('.min.css','.css');return fs.existsSync(q)?r.fulfill({body:fs.readFileSync(q),headers:{'access-control-allow-origin':'*','content-type':/css$/.test(q)?'text/css':'font/woff2'}}):r.abort()});
 const p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>console.log('ERR',e.message));await p.clock.setFixedTime(new Date('2026-12-26T14:10:00+09:00'));await p.goto(U);
 await p.evaluate(s=>localStorage.setItem('oneulchatsang.v1',JSON.stringify(s)),Object.assign({ob:'skip',conf:true,exp:{on:false,days:7}},seed));await p.reload();await p.waitForSelector('#view .top');await p.evaluate(()=>document.fonts.ready);await f(p);await c.close()};
const shot=async(p,n,marks)=>{await p.waitForTimeout(400);await p.evaluate(M=>M.forEach((s,i)=>{const e=document.querySelector(s);if(!e)throw new Error('no '+s);const r=e.getBoundingClientRect(),d=document.createElement('div'),x=Math.max(3,r.left-3);d.className='mk';d.style.cssText=`position:fixed;z-index:99;pointer-events:none;left:${x}px;top:${r.top-3}px;width:${Math.min(384-x,r.width+6)}px;height:${r.height+6}px;border:3px solid #e0342b;border-radius:16px`;d.innerHTML=`<b style="position:absolute;left:-3px;top:-15px;width:28px;height:28px;border-radius:50%;background:#e0342b;color:#fff;display:grid;place-items:center;font:700 17px sans-serif">${i+1}</b>`;document.body.append(d)}),marks);
 await p.screenshot({path:`${HW}/${n}.png`});await p.evaluate(()=>document.querySelectorAll('.mk').forEach(x=>x.remove()))};
const at=(p,s,d=20)=>p.evaluate(([s,d])=>scrollTo(0,document.querySelector(s).getBoundingClientRect().top+scrollY-d),[s,d]);
await Promise.all([
 go({},async p=>{await shot(p,'01-home',['.sbox','#view .sec .chips','.mcond','.h1r .bsb']);await p.fill('#q','얼그레이');await p.press('#q','Enter');await p.waitForSelector('.brew');await at(p,'#pk');await shot(p,'02-result',['[data-other]','[data-share]','.pk [data-go="#/how"]']);await at(p,'.acts2',70);await shot(p,'03-brew',['.spec','#tmb','[data-drank]']);await p.click('[data-share]');await p.waitForSelector('#scp canvas');await shot(p,'09-share',[])}),
 go({},async p=>{await p.click('#catb');await shot(p,'04-cat',['.pseg button:nth-child(1)','.pseg button:nth-child(2)'])}),
 go({view:'#/sit'},async p=>{await p.click('#pq-now');await p.click('#pl-now [data-v="sit.wake"]');await p.evaluate(()=>scrollTo(0,0));await shot(p,'05-sit',['.h1r .bsb','.mcond'])}),
 go({},async p=>{await p.click('[data-go="#/set"]');await shot(p,'10-set',[]);await p.click('[data-go="#/prof"]');await p.click('#pq-p-med');await p.click('#pl-p-med [data-v="k:levo"]');await at(p,'#view .panel:nth-of-type(2)',80);await shot(p,'06-prof',['[data-pf=p-med]','.panel:nth-of-type(2) .pks'])}),
 go({view:'#/shelf',shelf:['nokcha','earlgrey','chamomile','bori','drip','decaf']},async p=>{await shot(p,'07-shelf',['.fzs']);await p.click('[data-add=t]');await shot(p,'08-add',['#sheet .seg','#frf'])})]);
await b.close();sv.close();
execFileSync('python3',['-c',"import glob,os,sys\nfrom PIL import Image\nfor f in glob.glob(sys.argv[1]+'/*.png'): Image.open(f).convert('RGB').resize((540,1169),Image.LANCZOS).save(sys.argv[2]+'/'+os.path.basename(f)[:-4]+'.webp',quality=82)",HW,ROOT+'/howto']);
})().catch(e=>{console.error(e);process.exit(1)});
