/* 오늘찻상 점수 규칙. 화면과 분리해 두어 tests/rules.js에서 바로 검사한다.
 * 안전은 점수 비중에 넣지 않고 먼저 거른다: danger(점수 없음) > cap(점수 상한).
 */
(root=>{
const W={sit:40,taste:30,food:15,time:15};
const AL=[['milk','우유'],['barley','보리'],['nuts','견과류'],['aster','국화과 (쑥·돼지풀 등)'],['memil','메밀'],['soy','대두 (콩)'],['peanut','땅콩'],['peach','복숭아'],['tomato','토마토'],['oat','귀리']];
const ALN={barley:'보리',nuts:'견과류',aster:'국화과',memil:'메밀',soy:'대두',peanut:'땅콩',peach:'복숭아',tomato:'토마토',oat:'귀리'};
const MED=[['gf','자몽을 피하라고 들은 약'],['warf','와파린'],['iron','철분제'],['levo','갑상선호르몬제'],['theo','테오필린'],['lith','리튬'],['abx','항생제'],['bis','먹는 골다공증약'],['unk','그 밖의 약 · 이름 모름']];
const ETC=[['preg','임신·수유 중'],['teen','어린이·청소년'],['sens','카페인에 예민해요'],['htn','고혈압'],['gerd','위식도역류'],['dm','당뇨'],['ckd','콩팥병']];
const LIKE=[['sweet','단맛',0],['bitter','쌉쌀한 맛',1],['astr','떫은맛',2],['sour','새콤한 맛',3],['aroma','진한 향',4],['body','묵직한 맛',5]];
const norm=s=>String(s).toLowerCase().replace(/\s+/g,'');
const frac=v=>v>=3?1:v===2?.86:v===1?.72:v===0?.5:v===-1?.25:.05;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const timeOf=h=>h<5?'night':h<11?'am':h<14?'noon':h<17?'pm':h<21?'eve':'night';
const seasonOf=m=>m>=5&&m<=8?'hot':m>=10||m<=1?'cold':'mild';   // m: 0~11. 6~9월 / 11~2월
/* ctx: {sit:[], food:[], time, season, p:{al,med,etc,like,hate}} */
function evaluate(d,ctx){
  const p=Object.assign({al:[],med:[],etc:[],like:[],hate:[]},ctx.p),sit=ctx.sit||[],food=ctx.food||[],danger=[],warn=[],why=[];
  const has=(k,v)=>p[k].includes(v);let cap=100;const W_=(t,c)=>{warn.push(t);cap=Math.min(cap,c)};
  const caf=d.caf||0;
  // 1. 위험: 점수를 내지 않는다
  if(d.milk&&has('al','milk'))danger.push('우유가 들어 있어요.');
  for(const k in ALN)if((d.al||[]).includes(ALN[k])&&has('al',k))danger.push(k==='aster'?`${d.n}의 재료는 국화과 식물이에요. 같은 과 알레르기가 있으면 반응할 수 있어요.`:`${ALN[k]} 성분이 들어 있거나 들어갈 수 있어요.`);
  if(d.gf&&has('med','gf'))danger.push('자몽은 드시는 약의 농도를 크게 바꿀 수 있어요.');
  // 2. 약
  if(d.gf&&(has('med','warf')||has('med','unk')))W_('자몽은 여러 약과 부딪혀요. 약사에게 먼저 물어보세요.',40);
  if(d.gf&&has('med','levo'))W_('자몽은 갑상선호르몬제 흡수를 늦출 수 있어요. 약과 시간을 띄우세요.',65);
  if(d.cham&&has('med','warf'))W_('캐모마일과 와파린이 부딪혔다는 보고가 있어요. 드시기 전에 약사와 상의하세요.',40);
  if(d.id==='ssanghwa'&&p.med.length)W_('한약재가 여러 가지 들어 있어요. 약과 함께 드셔도 되는지 약사에게 물어보세요.',40);
  if(d.herb&&!d.cham&&!d.gins&&d.id!=='ssanghwa'&&(has('med','warf')||has('med','unk')))W_('허브차는 약과 부딪힐 수 있어요. 자주 드신다면 약사에게 확인하세요.',70);
  if(d.id==='malcha'&&has('med','warf'))W_('말차는 잎을 통째로 마셔 비타민 K가 들어와요. 갑자기 양을 늘리지 마세요.',60);
  if(d.gins&&has('med','warf'))W_('인삼·홍삼은 와파린 효과를 바꿀 수 있어요. 드시기 전에 의사·약사와 상의하세요.',40);
  if(d.cran&&(has('med','warf')||has('med','unk')))W_('크랜베리는 와파린과 부딪힐 수 있어요. 약사에게 먼저 물어보세요.',40);
  if(d.vk&&has('med','warf'))W_('비타민 K가 많은 잎채소예요. 와파린을 드신다면 갑자기 양을 늘리지 마세요.',40);
  const tannin=d.cat==='커피'||d.cat==='차';
  if(has('med','iron')&&(tannin||d.milk))W_('커피·차·우유는 철분 흡수를 줄여요. 철분제와 2시간 이상 띄우세요.',70);
  if(has('med','levo')&&(tannin||d.milk||(d.al||[]).includes('대두')))W_('커피·차·우유·콩은 갑상선호르몬제 흡수를 줄일 수 있어요. 약을 드신 뒤 시간을 띄우세요.',70);
  if(has('med','theo')&&caf>=20)W_('카페인이 테오필린의 부작용(두근거림·불면)을 키울 수 있어요.',45);
  if(has('med','lith')&&caf>=40)W_('카페인 양이 갑자기 바뀌면 리튬 농도가 흔들릴 수 있어요. 평소 마시던 만큼만 드세요.',65);
  if(has('med','abx')&&caf>=20)W_('일부 항생제는 카페인이 몸에 오래 남게 해요. 카페인을 줄이세요.',60);
  if(has('med','abx')&&d.milk)W_('우유는 일부 항생제 흡수를 줄여요. 약과 2시간 이상 띄우세요.',60);
  if(has('med','bis')&&ctx.time==='am')W_('먹는 골다공증약은 물로만 드시고, 다른 음료는 30~60분 뒤에 드세요.',70);
  // 3. 몸 상태
  if(has('etc','preg')){
    if(caf>=90)W_('한 잔 카페인이 많은 편이에요. 임신부 권고량은 하루 300mg 이하예요.',45);
    else if(caf>=20)W_('카페인이 있어요. 임신부 권고량(하루 300mg 이하) 안에서 드세요.',70);
    if(d.herb)W_('임신·수유 중 안전성 자료가 충분하지 않아요. 의사와 상의하세요.',45);
    if(d.id==='ginger')W_('임신 중 생강을 많이 드시기 전에는 의사와 상의하세요.',65)}
  if(has('etc','preg')&&d.prop)W_('율무는 임신 중에 피하는 재료로 알려져 있어요. 의사와 상의하세요.',45);
  if((has('etc','preg')||has('etc','teen'))&&d.ferm)W_('발효 음료라 미량의 알코올이 있을 수 있어요. 다른 음료를 골라 보세요.',35);
  if(has('etc','ckd')&&d.k)W_('칼륨이 많은 편이에요. 콩팥병이 있다면 드시기 전에 의사와 상의하세요.',35);
  if(has('etc','ckd')&&(d.herb||d.lic))W_('콩팥병이 있다면 한약재·허브차는 드시기 전에 의사와 상의하세요.',45);
  if(has('etc','teen')&&caf>=20)W_('어린이·청소년은 체중 1kg당 하루 2.5mg 이하가 권고량이에요.',caf>=40?35:55);
  if(has('etc','sens')&&caf>=20)W_('카페인에 예민하시면 디카페인이나 무카페인을 골라 보세요.',caf>=40?40:60);
  if(has('etc','htn')&&d.lic)W_('감초가 들어 있어요. 혈압을 올릴 수 있으니 자주 드시지 마세요.',40);
  if(has('etc','htn')&&caf>=90)W_('카페인은 혈압을 잠시 올릴 수 있어요.',60);
  if(has('etc','gerd')&&(caf>=40||d.carb||d.mint||d.taste[3]>=4))W_(d.mint?'박하는 속쓰림을 키울 수 있어요.':d.carb?'탄산은 역류를 키울 수 있어요.':caf>=40?'카페인은 역류를 키울 수 있어요.':'신맛이 강해 속이 쓰릴 수 있어요.',45);
  if(has('etc','dm')&&d.su>=2)W_('당이 많은 편이에요. 덜 달게 만들거나 다른 음료를 골라 보세요.',d.su>=3?35:50);
  // 4. 시간과 카페인
  const late=ctx.time==='night'||sit.includes('sleep');
  if(late&&caf>=20)W_('잠들기 전 카페인은 잠을 방해할 수 있어요.',30);
  else if(ctx.time==='eve'&&caf>=40)W_('자기 6시간 전에 마신 카페인도 잠을 줄일 수 있다는 연구가 있어요.',55);
  // 오늘 이미 마신 카페인 (ctx.had: mg, ctx.limit: mg 또는 null)
  if(ctx.had&&ctx.limit&&caf>=20&&ctx.had+caf>ctx.limit)W_(`한 잔 더 마시면 오늘 카페인이 약 ${ctx.had+caf}mg으로 권고량 ${ctx.limit}mg을 넘어요.`,35);
  // 5. 점수
  const S={};
  const pick=(arr,m)=>{const v=arr.map(k=>m[k]||0);const min=Math.min(...v),avg=v.reduce((a,b)=>a+frac(b),0)/v.length;return min<=-2?Math.min(avg,.35):avg};
  S.sit=sit.length?pick(sit,d.sit):.7;S.food=food.length?pick(food,d.food):.7;
  let t=.7;for(const [k,,i] of LIKE){if(p.like.includes(k))t+=(d.taste[i]-2.2)*.11;if(p.hate.includes(k))t-=Math.max(0,d.taste[i]-1)*.15}
  S.taste=clamp(t,0,1);
  let s=ctx.season==='mild'||d.season==='both'?.75:d.season===ctx.season?1:.4;
  if(ctx.time==='am'&&caf>=40)s+=.2;if((ctx.time==='eve'||late)&&caf<10)s+=.2;if(ctx.time==='pm'&&caf>=25&&caf<100)s+=.1;
  S.time=clamp(s,0,1);
  let raw=d.su>=3?-3:0;for(const k in W)raw+=W[k]*S[k];   // 당이 많은 음료는 동점일 때 뒤로
  const score=danger.length?null:Math.round(Math.min(raw,cap));
  // 6. 이유
  const D=root.CHA||(typeof require!=='undefined'?require('./data.js'):null),lab=(L,k)=>L.find(x=>x[0]===k)[2];
  const WHY={wake:'카페인이 있어 잠을 깨우고 싶을 때 어울려요',focus:'산뜻해서 일하며 곁에 두기 좋아요',relax:'천천히 쉬어 가기 좋은 맛이에요',sleep:'카페인이 없어 늦은 시간에 부담이 적어요',throat:'목이 칼칼할 때 많이 찾는 음료예요',full:'속이 무거울 때 부담 없이 마시기 좋아요',hang:'자극이 적어 수분을 채우기 좋아요',cold:'몸을 따뜻하게 녹이기 좋아요',hot:'시원하게 마시기 좋아요',gym:'땀 흘린 뒤 산뜻하게 마시기 좋아요',guest:'향과 빛깔이 좋아 손님상에 어울려요',rain:'빗소리와 어울리는 향이에요'};
  for(const k of sit)if((d.sit[k]||0)>=2)why.push([lab(D.SIT,k),WHY[k]]);else if((d.sit[k]||0)<0)warn.push(`'${lab(D.SIT,k)}'에는 덜 어울려요.`);
  for(const k of food)if((d.food[k]||0)>=2)why.push(['음식 궁합',`${lab(D.FOOD,k)}에 잘 어울려요`]);
  const lk=LIKE.filter(([k,,i])=>p.like.includes(k)&&d.taste[i]>=4).map(x=>x[1]);if(lk.length)why.push(['내 취향',`좋아하시는 ${lk.join('·')}이 살아 있어요`]);
  if(ctx.season!=='mild'&&d.season===ctx.season)why.push(['계절',ctx.season==='hot'?'더운 계절에 시원하게 즐기기 좋아요':'추운 계절에 따뜻하게 즐기기 좋아요']);
  if(!why.length)why.push(['맛',d.line]);
  return {d,score,danger,warn:[...new Set(warn)],why,parts:S,cap}}
const band=s=>s===null?['위험','bad']:s>=85?['아주 잘 맞아요','great']:s>=70?['잘 맞아요','good']:s>=50?['무난해요','cond']:['덜 맞아요','bad'];
/* 점수가 같으면 날짜(seed)에 따라 순서를 바꿔 매일 같은 음료만 나오지 않게 한다 */
const hash=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h};
function rank(list,ctx,seed=''){return list.map(d=>evaluate(d,ctx)).sort((a,b)=>(b.score??-1)-(a.score??-1)||hash(a.d.id+seed)-hash(b.d.id+seed))}
/* 하루 카페인 권고량(식품의약품안전처). 어린이·청소년은 몸무게를 알아야 하므로 모르면 null */
function limitOf(etc,kg){const L=[400];if(etc.includes('preg'))L.push(300);if(etc.includes('teen')){if(!kg)return null;L.push(Math.floor(kg*2.5))}return Math.min(...L)}
/* 개봉 뒤 향이 좋은 기간(일). 앱에서 정한 일반적인 기간이며 안전 기한이 아니다. 없으면 날짜만 센다 */
const FRESH={'차':60,'전통차':90,'허브차':90,'커피':21};
const dayKey=t=>{const d=new Date(t);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const daysSince=(k,now)=>{const [y,m,d]=k.split('-').map(Number),n=new Date(now);return Math.round((Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())-Date.UTC(y,m-1,d))/864e5)};
/* 앞쪽 n개에 같은 분류가 max개를 넘지 않게 고른다 */
function mix(rs,n,max=2){const c={},out=[];for(const r of rs){if((c[r.d.cat]||0)>=max)continue;c[r.d.cat]=(c[r.d.cat]||0)+1;out.push(r);if(out.length===n)break}return out}
/* 검색: 이름, 별칭, 초성 */
const CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const cho=s=>[...s].map(c=>{const n=c.charCodeAt(0)-44032;return n>=0&&n<11172?CHO[Math.floor(n/588)]:c}).join('');
function search(q,list){const k=norm(q);if(!k)return[];const isCho=/^[ㄱ-ㅎ]+$/.test(k);
  return list.map(d=>{const names=[d.n,...(d.q||'').split(',')].map(norm);let s=0;
    names.forEach((n,i)=>{if(!n)return;const t=isCho?cho(n):n,b=i?0:.5;if(t===k)s=Math.max(s,4+b);else if(t.startsWith(k))s=Math.max(s,3+b);else if(t.includes(k))s=Math.max(s,2+b);else if(!isCho&&n.length>=2&&k.includes(n))s=Math.max(s,1+b)});return[s,d]})
    .filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).map(x=>x[1])}
const ALCOHOL=/맥주|소주|와인|위스키|막걸리|사케|칵테일|하이볼|보드카|럼|꼬냑|뱅쇼|아이리시|깔루아|논알[코콜]/;
const API={norm,cho,W,AL,MED,ETC,LIKE,evaluate,rank,mix,limitOf,FRESH,dayKey,daysSince,band,search,timeOf,seasonOf,ALCOHOL};
if(typeof module!=='undefined')module.exports=API;else root.RULE=API;
})(typeof window!=='undefined'?window:globalThis);
