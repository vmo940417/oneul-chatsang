// 자료와 점수 규칙 검사 (브라우저 없이)
const C=require('../data-more.js'),R=require('../rules.js');let bad=0,n=0;
const ok=(l,v)=>{n++;if(!v){bad++;console.log('FAIL '+l)}};
const by=id=>C.D.find(d=>d.id===id),ev=(id,o={})=>R.evaluate(by(id),Object.assign({time:'noon',season:'mild',sit:[],p:{}},o));
const ids=new Set(C.D.map(d=>d.id)),keys=a=>new Set(a.map(x=>x[0]));
ok('150종 '+C.D.length,C.D.length>=150);ok('id 중복 없음',ids.size===C.D.length);
for(const d of C.D){ok(d.n+' 맛 12개',d.taste.length===12&&d.taste.every(x=>x>=0&&x<=5));ok(d.n+' 대신',ids.has(d.alt)&&d.alt!==d.id);
  ok(d.n+' 컨디션',Object.keys(d.sit).every(k=>keys(C.SIT).has(k)));ok(d.n+' 음식',Object.keys(d.food).every(k=>keys(C.FOOD).has(k)));
  ok(d.n+' 분류',keys(C.CATS).has(d.cat));ok(d.n+' 카페인 출처',!d.caf||d.cs==='est'||C.SRC[d.cs]);
  ok(d.n+' 우리는 법',d.brew.amt&&d.brew.how.length===3&&d.brew.ice);
  for(const f of d.facts){ok(d.n+' 근거',f[1]==='t'||(f[1]==='r'&&C.SRC[f[2]]));ok(d.n+' 치료 표현 없음',!/치료|예방|완치|낫게/.test(f[0]))}
  ok(d.n+' 술 아님',!R.ALCOHOL.test(d.n))}
ok('우유 알레르기 → 위험',['latte','milktea','mix','cocoa'].every(i=>ev(i,{p:{al:['milk']}}).score===null));
ok('보리 알레르기',ev('sikhye',{p:{al:['barley']}}).score===null&&ev('bori',{p:{al:['barley']}}).score===null);
ok('국화과 알레르기',ev('chamomile',{p:{al:['aster']}}).score===null);
ok('자몽 약',ev('gfade',{p:{med:['gf']}}).score===null);ok('자몽 + 모르는 약',ev('gfade',{p:{med:['unk']}}).score<=40);
ok('와파린 + 캐모마일',ev('chamomile',{sit:['sleep'],p:{med:['warf']}}).score<=40);
for(const d of C.D){if(d.caf>=20){ok(d.n+' 밤',ev(d.id,{time:'night'}).score<=30);ok(d.n+' 잠들기 전',ev(d.id,{sit:['sleep']}).score<=30)}
  if(d.su>=3)ok(d.n+' 당뇨',ev(d.id,{p:{etc:['dm']}}).score<=35);if(d.herb)ok(d.n+' 임신',ev(d.id,{p:{etc:['preg']}}).score<=45)}
const nm=C.D.flatMap(d=>[...new Set([d.n,...(d.q||'').split(',')].filter(Boolean).map(x=>x.replace(/\s/g,'')))]),dup=nm.filter((x,i)=>nm.indexOf(x)!==i);
for(const d of C.D){ok(d.n+' 이름으로 찾기',R.search(d.n,C.D)[0].id===d.id);if((d.sit.sleep||0)>0)ok(d.n+' 불면인데 카페인',d.caf<20);for(const k of ['period','flu'])if((d.sit[k]||0)>0)ok(d.n+' '+k+' 카페인·탄산',d.caf<20&&!d.carb);
  if(d.caf>=20)ok(d.n+' 잠들기 전 표시',(d.sit.sleep||0)<0);if(d.cat==='허브차')ok(d.n+' 허브 주의',d.herb);if(d.carb)ok(d.n+' 목',(d.sit.flu||0)<=0)}
const wrong=C.D.filter(d=>/라떼|라씨|밀크티|요거트|아이스크림/.test(d.n+d.brew.amt)&&!d.milk||/우유/.test(d.brew.amt)&&!d.milk&&d.id!=='misu').map(d=>d.n);ok('우유 표시 빠짐 '+wrong,!wrong.length);
ok('겹치는 이름 '+dup,!dup.length);
for(const [k,id] of [['memil','memil'],['soy','soymilk'],['peach','peachtea'],['tomato','tomato'],['nuts','hazel'],['oat','oat'],['peanut','yulmu'],['aster','gukhwa']])ok('알레르기 '+k,ev(id,{p:{al:[k]}}).score===null);
ok('인삼 + 와파린',ev('hongsam',{p:{med:['warf']}}).score<=40);ok('크랜베리 + 와파린',ev('cranberry',{p:{med:['warf']}}).score<=40);ok('녹즙 + 와파린',ev('nokjeup',{p:{med:['warf']}}).score<=40);
ok('콩팥병 칼륨',ev('coconut',{p:{etc:['ckd']}}).score<=35);ok('콤부차 임신',ev('kombucha',{p:{etc:['preg']}}).score<=35);ok('에너지음료 청소년',ev('energy',{p:{etc:['teen']}}).score<=35);
// 오늘밥상과 같은 컨디션 종류·순서
ok('컨디션 이름',C.SIT.map(x=>x[2]).join()==='숙취,감기 기운,소화불량,체력 방전,불면,운동 후,생리 중,입맛 없음,스트레스,우울·무기력,신남,지침,위로가 필요해'&&C.MOODS.length===5);
{const f=require('path').join(__dirname,'../../vmo940417/oneul-bapsang/index.html'),fs=require('fs');if(fs.existsSync(f)){const h=fs.readFileSync(f,'utf8'),g=n=>new Function('return '+h.match(new RegExp('const '+n+'=(\\[\\[.*?\\]\\]);'))[1])();ok('밥상 목록과 같음',[...g('BODY'),...g('MOOD')].map(x=>x[1]+x[2]).join()===C.SIT.map(x=>x[1]+x[2]).join())}}
// 컨디션별 1~3위가 안전하고 어울리는지
for(const [k,,l] of C.SIT){const t=R.rank(C.D,{sit:[k],time:k==='sleep'?'night':'noon',season:'mild',p:{}}).slice(0,3);ok(l+' 상위 '+t.map(x=>x.d.n+x.score),(t[0].d.sit[k]||0)>=2&&t.every(x=>x.score>=70&&(x.d.sit[k]||0)>=1))}
ok('취향 반영',ev('yuja',{p:{like:['sour']}}).score>ev('yuja',{p:{hate:['sour']}}).score);
ok('검색 별칭',R.search('카모마일',C.D)[0].id==='chamomile');ok('검색 초성',R.search('ㄴㅊ',C.D)[0].id==='nokcha');ok('검색 커피',R.search('커피',C.D).length>=4);ok('없는 이름',!R.search('zzz',C.D).length);
ok('권고량',R.limitOf([])===400&&R.limitOf(['preg'])===300&&R.limitOf(['teen'],40)===100&&R.limitOf(['teen'],null)===null&&R.limitOf(['teen'],180)===400);
ok('오늘 합계 넘침',ev('americano',{had:300,limit:400}).score<=35&&ev('americano',{had:200,limit:400}).score>35&&ev('bori',{had:500,limit:400}).score>35);
ok('날짜 세기',R.daysSince('2026-12-26',new Date(2026,11,26,0,1))===0&&R.daysSince('2026-12-26',new Date(2027,0,1,23,59))===6);
ok('시간',R.timeOf(8)==='am'&&R.timeOf(23)==='night'&&R.timeOf(3)==='night');ok('계절',R.seasonOf(7)==='hot'&&R.seasonOf(11)==='cold'&&R.seasonOf(3)==='mild');
if(process.argv[2]==='report')for(const [k,,l] of C.SIT){console.log(l+': '+R.rank(C.D,{sit:[k],time:k==='sleep'?'night':'noon',season:'mild',p:{}}).slice(0,6).map(x=>x.d.n+' '+x.score).join(', '))}
// 밥상과 같은 알레르기·질환·약 목록
const H=require('../health.js');
ok('목록 수',H.ALG.length===11&&H.COND.length===12&&H.MEDS.length===27&&R.ALNAMES.length===36);
ok('v10 건강 정보 옮기기',JSON.stringify(R.migrate({al:['milk','aster'],med:['gf','unk','levo'],etc:['htn','preg']}))===JSON.stringify({al:['우유','국화과'],med:['gfa','levo'],etc:['preg'],drugs:[{n:'그 밖의 약',ing:'',unk:1}],cond:['htn']}));
for(const [a,id] of [['사과','apple'],['오렌지','orange'],['바나나','bananamilk'],['토마토','tomato'],['옥수수','corn'],['배','baesuk'],['달걀','affo'],['밀','misu'],['국화과','gukhwa'],['귀리','oat']])ok('알레르기 '+a,ev(id,{p:{al:[a]}}).score===null);
ok('알레르기 오탐 없음',ev('bpea',{p:{al:['우유']}}).score!==null&&ev('goguma',{p:{al:['돼지고기']}}).score!==null);
ok('직접 넣은 알레르기',ev('ginger',{p:{al:['생강']}}).score===null&&ev('nokcha',{p:{al:['생강']}}).score!==null);
for(const k of ['stat_sl','stat_u','ccb_fn','bp_u','imsup','gfa'])ok('자몽 위험 '+k,ev('gfade',{p:{med:[k]}}).score===null);
for(const k of ['stat_a','ccb_am','gfc','warf','noac','levo','fexo'])ok('자몽 주의 '+k,ev('gfade',{p:{med:[k]}}).score<=65);
ok('칼륨 올리는 약',ev('coconut',{p:{med:['ksp']}}).score<=55);ok('디곡신 감초',ev('ssanghwa',{p:{med:['dig']}}).score<=40);ok('모르는 약',ev('gfade',{p:{drugs:[{n:'x',unk:1}]}}).score<=40);
for(const k of H.COND.map(x=>x[0]))ok('질환 반영 '+k,C.D.some(d=>ev(d.id,{p:{cond:[k]}}).score<ev(d.id).score));
for(const id of ['insam','hongsam']){for(const [k] of H.MEDS)ok('인삼 약 주의 '+k,ev(id,{p:{med:[k]}}).block);ok('인삼 모르는 약',ev(id,{p:{drugs:[{n:'x',unk:1}]}}).block);for(const k of ['dm','htn'])ok('인삼 질환 '+k,ev(id,{p:{cond:[k]}}).block)}
// 근거 자료 페이지: 앱의 모든 주의 문구와 연구 문구가 실려 있는지, 없어진 문구가 남아 있지 않은지
{const fs=require('fs'),path=require('path'),rd=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),un=s=>s.replace(/&#x27;/g,"'").replace(/&quot;/g,'"').replace(/&amp;/g,'&'),W=rd('sources.html'),src=rd('rules.js');
 const M=[...W.matchAll(/data-m="([^"]*)"/g)].flatMap(m=>un(m[1]).split('|')),L=src.split('\n').filter(l=>/W_\(|danger\.push\(/.test(l)&&!/const W_=/.test(l)).flatMap(l=>[...l.matchAll(/'([^']*)'|`([^`]*)`/g)].map(m=>m[1]||m[2]||'').filter(s=>/[가-힣]/.test(s)&&s.length>12));
 ok('주의 문구를 찾음 '+L.length,L.length>=50);for(const s of L)ok('근거 자료에 있음: '+s,M.some(m=>s.includes(m)));for(const m of M)ok('앱에 있는 문구: '+m,src.includes(m));
 const F=[...W.matchAll(/data-f="([^"]*)"/g)].map(m=>un(m[1])),R1=[...new Set(C.D.flatMap(d=>d.facts).filter(f=>f[1]==='r'||f[2]).map(f=>f[0]))];for(const s of R1)ok('연구 문구 근거: '+s,F.some(f=>s.includes(f)));
 const miss=[...W.matchAll(/href="#([\w-]+)"/g)].map(m=>m[1]).filter(i=>!W.includes(`id="${i}"`));ok('출처 번호 이어짐 '+miss,!miss.length);ok('바깥 연결 https',[...W.matchAll(/<a href="(http[^"]+)"/g)].every(m=>m[1].startsWith('https://')))}
console.log(`rules: 통과 ${n-bad}, 실패 ${bad}`);process.exit(bad?1:0);
