// 스토어 이미지(store/*.png) 다시 만들기: NODE_PATH=$(npm root -g) node tests/tools/store.js
// 앱 화면을 그대로 찍어 제목과 휴대폰 틀을 입힌다. 글꼴은 npm에서 받아 tests/out/에 둔다
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),{execSync}=require('child_process');
const ROOT=path.resolve(__dirname,'../..'),OUT=path.join(ROOT,'tests/out'),FT=path.join(OUT,'pret'),ST=path.join(ROOT,'store');
fs.mkdirSync(FT,{recursive:true});fs.mkdirSync(ST,{recursive:true});
if(!fs.existsSync(FT+'/package'))execSync('npm pack --silent pretendard@1.3.9 && tar xzf pretendard-1.3.9.tgz',{cwd:FT});
const TY={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2'},V=FT+'/package/dist/web/variable/';
const FONT=`@font-face{font-family:P;font-weight:45 920;src:url(data:font/woff2;base64,${fs.readFileSync(V+'woff2/PretendardVariable.woff2').toString('base64')})}*{box-sizing:border-box;margin:0}body{font-family:P;word-break:keep-all}`;
const uri=(b,t)=>`data:image/${t};base64,${b.toString('base64')}`;
const at=(p,s,d=20)=>p.evaluate(([s,d])=>scrollTo(0,document.querySelector(s).getBoundingClientRect().top+scrollY-d),[s,d]);
const day=(d,h)=>Date.parse(`2026-12-${d}T${h}:00+09:00`);
// [파일, 제목, 설명, 저장 내용, 화면까지 가는 동작]
const S=[
['phone-1','오늘 뭐 마실까?','지금 시간에 맞는 한 잔을 골라 드려요',{},async p=>{}],
['phone-2','기분과 상황에 맞게','지금 상태를 고르면 추천이 바뀌어요',{view:'#/sit'},async p=>{await p.click('#pq-now');await p.click('#pl-now [data-v="sit.relax"]');await p.evaluate(()=>scrollTo(0,0))}],
['phone-3','점수와 이유까지','왜 어울리는지 알려 드려요',{},async p=>{await p.fill('#q','얼그레이');await p.press('#q','Enter');await p.waitForSelector('.brew');await at(p,'#pk')}],
['phone-4','맛있게 우리는 법','물 온도와 시간, 타이머까지',{},async p=>{await p.fill('#q','얼그레이');await p.press('#q','Enter');await p.waitForSelector('.brew');await at(p,'.brew',61)}],
['phone-5','종류별로 둘러보기','차, 커피부터 전통 음료까지',{},async p=>{await p.click('#catb')}],
['phone-6','내 찻장','집에 있는 차를 한눈에 정리해요',{view:'#/shelf',shelf:['nokcha','earlgrey','chamomile','bori','drip','decaf']},async p=>{}],
['phone-7','오늘 마신 카페인','한 잔씩 기록하면 합계를 보여 줘요',{log:[[24,'09:10','drip'],[24,'15:00','nokcha'],[25,'10:20','americano'],[25,'16:00','bori'],[26,'08:40','drip'],[26,'13:10','nokcha']].map(([d,h,i])=>({i,t:day(d,h),c:1}))},async p=>{await p.evaluate(()=>location.hash='#/log');await p.waitForSelector('.bars')}],
['phone-8','알레르기도 함께 확인','입력한 정보는 휴대폰에만 저장돼요',{},async p=>{await p.evaluate(()=>location.hash='#/prof');await p.waitForSelector('#pq-p-al');await p.click('#pq-p-al');await p.click('#pl-p-al [data-v="우유"]');await p.evaluate(()=>{document.activeElement.blur();scrollTo(0,0)})}]];
(async()=>{const sv=http.createServer((q,r)=>{const f=path.join(ROOT,q.url.split('?')[0].replace(/\/$/,'/index.html'));fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':TY[path.extname(f)]||'text/plain'});r.end(b||'')})}).listen(0);
const U=`http://localhost:${sv.address().port}/`,b=await chromium.launch();
const draw=async(w,h,html,f)=>{const p=await b.newPage({viewport:{width:w,height:h}});await p.setContent(`<style>${FONT}</style>${html}`);await p.evaluate(async()=>{await document.fonts.load('800 40px P','가');await Promise.all([...document.images].map(i=>i.decode()))});await p.screenshot({path:`${ST}/${f}.png`});await p.close()};
const one=async([f,t,d,seed,go])=>{const c=await b.newContext({viewport:{width:390,height:680},deviceScaleFactor:3,isMobile:true,hasTouch:true,colorScheme:'light',locale:'ko-KR',timezoneId:'Asia/Seoul',serviceWorkers:'block'});
 await c.route('https://cdn.jsdelivr.net/**',r=>{const q=V+r.request().url().split('/variable/')[1].replace('.min.css','.css');return fs.existsSync(q)?r.fulfill({body:fs.readFileSync(q),headers:{'access-control-allow-origin':'*','content-type':/css$/.test(q)?'text/css':'font/woff2'}}):r.abort()});
 const p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>{throw e});await p.clock.setFixedTime(new Date('2026-12-26T14:10:00+09:00'));await p.goto(U);
 await p.evaluate(s=>localStorage.setItem('oneulchatsang.v1',JSON.stringify(s)),Object.assign({ob:'skip',conf:true,exp:{on:false,days:7}},seed));await p.reload();await p.waitForSelector('#view .top');await p.evaluate(()=>document.fonts.ready);await go(p);await p.waitForTimeout(500);
 const im=uri(await p.screenshot(),'png');await c.close();
 await draw(1080,1920,`<body style="background:linear-gradient(160deg,#c9772b,#7a3a0c);height:1920px;text-align:center;color:#fffaf0;overflow:hidden"><h1 style="font-size:84px;font-weight:800;letter-spacing:-.03em;padding-top:92px;line-height:1.2">${t}</h1><p style="font-size:42px;font-weight:500;color:#ffe3b0;margin-top:20px;letter-spacing:-.02em">${d}</p><div style="position:absolute;left:115px;top:356px;width:850px;height:1476px;border-radius:76px;background:#1a0f06;padding:25px 16px;box-shadow:0 40px 90px #3a180080"><img src="${im}" style="width:818px;height:1426px;border-radius:52px;display:block"></div></body>`,f)};
await Promise.all([S.slice(0,4),S.slice(4)].map(async L=>{for(const x of L)await one(x)}));
await draw(1024,500,`<body style="background:#c9772b;height:500px;color:#fffaf0;overflow:hidden"><div style="position:absolute;left:88px;top:134px"><h1 style="font-size:96px;font-weight:800;letter-spacing:-.04em;line-height:1.2">오늘찻상</h1><p style="font-size:36px;font-weight:600;color:#fff0cf;margin-top:16px;line-height:1.42;letter-spacing:-.02em">지금 나에게 맞는 한 잔,<br>맛있게 마시는 법까지</p></div><img src="${uri(fs.readFileSync(ROOT+'/icon-512.png'),'png')}" style="position:absolute;left:560px;top:34px;width:430px"></body>`,'feature-1024x500');
await b.close();sv.close()})().catch(e=>{console.error(e);process.exit(1)});
