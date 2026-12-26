// 화면 검사: NODE_PATH=$(npm root -g) node tests/app.js  (화면 사진은 tests/out/)
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'..'),OUT=path.join(__dirname,'out');fs.mkdirSync(OUT,{recursive:true});
const TY={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.webmanifest':'application/manifest+json'};
let bad=0,n=0;const ok=(l,v)=>{n++;if(!v){bad++;console.log('FAIL '+l)}};
(async()=>{
 const sv=http.createServer((q,r)=>{const f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':TY[path.extname(f)]||'text/plain'});r.end(b||'')})}).listen(0);
 const U=`http://localhost:${sv.address().port}/`,b=await chromium.launch(),errs=[];
 const open=async(o={})=>{const c=await b.newContext(Object.assign({viewport:{width:390,height:844},hasTouch:true,isMobile:true,locale:'ko-KR',timezoneId:'Asia/Seoul'},o));await c.route(/jsdelivr/,r=>r.abort());const p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(e.message));await p.clock.install({time:new Date('2026-12-26T14:30:00+09:00')});await p.goto(U);return p};
 try{
 const p=await open(),T=()=>p.innerText('#view'),shot=f=>p.screenshot({path:path.join(OUT,f+'.png'),fullPage:true,animations:'disabled'});
 ok('홈',(await T()).includes('오늘 뭐 마셔요?')&&(await T()).includes('오후'));await shot('1-home');
 await p.fill('#q','ㅇㄱㄹㅇ');ok('초성 검색',(await p.innerText('#sg')).includes('얼그레이'));await p.fill('#q','막걸리');ok('술 안내',(await p.innerText('#sg')).includes('오늘술상'));
 await p.fill('#q','<img src=x>');ok('이스케이프',!(await p.$('#sg img')));await p.fill('#q','녹차');await p.press('#q','Enter');ok('결과',(await T()).includes('맛있게 마시는 법'));await shot('2-drink');
 await p.click('#tmb');await p.clock.runFor(10000);ok('타이머 1:20',/1:(19|20)/.test(await p.innerText('#tm')));await p.clock.runFor(81000);ok('타이머 끝',(await p.innerText('#toast')).includes('다 됐어요'));
 await p.click('[data-shelf]');await p.click('[data-back]');ok('뒤로 → 홈',(await T()).includes('최근 본 음료'));
 await p.click('#t-sit');await p.click('[data-tg=sit][data-v=sleep]');await p.click('[data-tg=food][data-v=cake]');const s=await p.innerText('.rec');ok('잠들기 전 추천 '+s,!/커피|홍차|녹차/.test(s));ok('피할 것',(await T()).includes('지금은 피하면 좋아요'));await shot('3-sit');
 for(const k of await p.$$eval('[data-tg=sit]',L=>L.map(x=>x.dataset.v))){await p.click('[data-clear]');await p.click(`[data-tg=sit][data-v=${k}]`);const w=await p.$$eval('.rec,.rec+.grid .row',(L,k)=>L.map(x=>x.dataset.go.split('/')[2]).filter(i=>!(CHA.D.find(d=>d.id===i).sit[k]>0)),k);ok(k+' 관계없는 추천 '+w,!w.length)}
 await p.click('[data-clear]');await p.click('[data-tg=sit][data-v=sleep]');await p.click('.rec');await p.goBack();ok('뒤로 → 상황 유지',(await p.getAttribute('[data-v=sleep]','aria-pressed'))==='true');await p.click('[data-clear]');
 await p.click('#t-shelf');await p.waitForSelector('#t-shelf[aria-selected=true]');ok('찻장',(await T()).includes('1가지 있어요'));await shot('4-shelf');
 await p.goto(U+'#/prof');await p.click('[data-tg="p.al"][data-v=milk]');await p.click('[data-tg="p.like"][data-v=sour]');await p.click('[data-tg="p.hate"][data-v=sour]');ok('좋아함과 싫어함은 하나만',(await p.getAttribute('[data-tg="p.like"][data-v=sour]','aria-pressed'))==='false');await shot('5-prof');
 await p.goto(U+'#/d/latte');const l=await T();ok('우유 위험',l.includes('위험')&&l.includes('드시지 마세요')&&!l.includes('맛있게 마시는 법'));await shot('6-danger');
 await p.reload();ok('저장 유지',(await T()).includes('드시지 마세요'));
 ok('150종 화면에 실림',await p.evaluate(()=>CHA.D.length>=150));for(const h of ['cat','set','about'])await p.goto(U+'#/'+h);ok('출처',(await T()).includes('NCCIH'));
 const ids=await p.evaluate(()=>CHA.D.map(d=>d.id));let over=[],undef=[];
 for(const w of [320,390])for(const h of ['','sit','shelf','cat','log','prof','set','about',...(w===320?ids.map(i=>'d/'+i):[])]){await p.setViewportSize({width:w,height:800});await p.evaluate(h=>location.hash='#/'+h,h);await p.waitForFunction(h=>location.hash==='#/'+h,h);await p.evaluate(()=>new Promise(r=>setTimeout(r,0))).catch(()=>{});if(await p.evaluate(()=>[...document.querySelectorAll('#view *')].some(e=>!e.closest('.hs')&&e.getBoundingClientRect().right>innerWidth+1)))over.push(w+h);if(/undefined|NaN|null/.test(await T()))undef.push(h)}
 ok('가로 넘침 '+over,!over.length);ok('빈 값 '+undef,!undef.length);
 // 기록, 개봉일, 백업
 await p.evaluate(()=>location.hash='#/d/americano');await p.waitForSelector('[data-drank=americano]');await p.click('[data-drank]');await p.click('[data-drank]');ok('합계 264',(await p.innerText('#toast')).includes('264mg'));await p.click('[data-drank]');ok('합계 넘침 경고',(await T()).includes('권고량 400mg을 넘어요'));
 await p.evaluate(()=>location.hash='#/log');await p.waitForSelector('.bars');ok('기록 396',(await p.innerText('.big')).includes('396'));await p.click('[data-cup="-"] >> nth=0');ok('반 잔 330',(await p.innerText('.big')).includes('330'));
 await p.evaluate(()=>{const o=JSON.parse(localStorage['oneulchatsang.v1']),n=Date.now();[[1,'hongcha',2],[2,'drip',2],[2,'espresso',3],[2,'energy',2],[3,'nokcha',1],[5,'latte',2]].forEach(([d,i,c],k)=>o.log.push({i,c,t:n-d*864e5+k}));o.log.push({i:'cola',c:1,t:n-70*864e5},{i:'없음',c:1,t:n});localStorage['oneulchatsang.v1']=JSON.stringify(o)});await p.reload();await p.waitForSelector('.bars');await p.click('[data-day] >> nth=4');ok('이틀 전 541',(await T()).includes('541mg')&&(await T()).includes('12월 24일'));await shot('8-log');
 await p.click('[data-day] >> nth=6');await p.click('[data-del] >> nth=0');ok('지우기 버튼 같은 줄',await p.$$eval('.lg',L=>L.every(x=>x.querySelector('.rm').offsetTop-x.querySelector('.stp2').offsetTop<20)));ok('지우기',(await p.$$('.lg')).length===2);
 await p.click('#t-shelf');await p.waitForSelector('[data-open=nokcha]');await p.click('[data-open=nokcha]');ok('개봉',(await T()).includes('60일 남음'));await p.fill('[data-od=nokcha]','2026-10-01');await p.dispatchEvent('[data-od=nokcha]','change').catch(()=>{});ok('향 약해짐',(await T()).includes('향이 약해졌을'));await shot('9-shelf');
 await p.goto(U+'#/set');const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#bksave')]);const bf=path.join(OUT,'bk.json');await dl.saveAs(bf);const bj=JSON.parse(fs.readFileSync(bf,'utf8'));ok('백업 내용',bj.data.log.length===8&&bj.data.open.nokcha==='2026-10-01');
 await p.click('#wipe');await p.click('#wipe');await p.setInputFiles('#bkf',{name:'x.json',mimeType:'application/json',buffer:Buffer.from('{"a":1}')});await p.waitForFunction(()=>document.querySelector('#toast').textContent.includes('아니에요'));
 bj.data.shelf.push('<b>');bj.data.p.al.push('zz');fs.writeFileSync(bf,JSON.stringify(bj));await p.setInputFiles('#bkf',bf);await p.click('#bkyes');const rs=await p.evaluate(()=>JSON.parse(localStorage['oneulchatsang.v1']));ok('복원',rs.log.length===8&&rs.shelf.join()==='nokcha'&&rs.p.al.join()==='milk');
 await p.goto(U+'#/prof');await p.click('[data-tg="p.etc"][data-v=teen]');await p.goto(U+'#/log');await p.waitForSelector('#kg');await p.fill('#kg','40');await p.press('#kg','Tab');ok('청소년 100mg',(await T()).includes('권고량 100mg을 넘었어요'));
 await p.goto(U+'#/set');await p.click('#wipe');await p.click('#wipe');ok('지우기',await p.evaluate(()=>localStorage.getItem('oneulchatsang.v1'))===null);
 const f=await open();let risky=[];for(let i=0;i<30;i++){await f.clock.setFixedTime(new Date(Date.parse('2026-12-26T14:30:00+09:00')+i*864e5));await f.evaluate(()=>dispatchEvent(new HashChangeEvent('hashchange')));const x=await f.innerText('.rec b');if(/홍삼|인삼|쌍화|율무|에너지/.test(x))risky.push(x)}ok('정보 입력 전 첫 추천 '+risky,!risky.length);
 const d=await open({colorScheme:'dark'});await d.goto(U+'#/d/hongcha');await d.screenshot({path:path.join(OUT,'7-dark.png'),fullPage:true,animations:'disabled'});
 await d.evaluate(()=>navigator.serviceWorker.ready);await d.context().setOffline(true);await d.reload();ok('오프라인',(await d.innerText('#view')).includes('홍차'));
 ok('버전 일치',/oneulchatsang-(v\d+)/.exec(fs.readFileSync(ROOT+'/sw.js','utf8'))[1]===/APP_VERSION='(v\d+)'/.exec(fs.readFileSync(ROOT+'/app.js','utf8'))[1]);
 }catch(e){ok('중단: '+e.message.split('\n').slice(0,3).join(' | '),false)}
 ok('오류 '+errs.join(';'),!errs.length);console.log(`app: 통과 ${n-bad}, 실패 ${bad}`);await b.close();sv.close();process.exit(bad?1:0)})();
