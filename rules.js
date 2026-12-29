/* 오늘찻상 점수 규칙. 화면과 분리해 두어 tests/rules.js에서 바로 검사한다.
 * 안전은 점수 비중에 넣지 않고 먼저 거른다: danger(점수 없음) > cap(점수 상한).
 */
(root=>{
const W={sit:40,taste:30,food:15,time:15};
const H=root.HEALTH||(typeof require!=='undefined'?require('./health.js'):null);
/* 알레르기: 밥상과 같은 목록 + 음료에 필요한 국화과·보리·귀리. 직접 넣은 이름은 음료 이름·재료에 그 말이 있으면 위험 */
const AL_EXTRA=['국화과','보리','귀리'];
const ALNAMES=[...H.ALG,...H.ALX.map(x=>x.n),...AL_EXTRA];
/* 자료의 al·milk 표시에 더해, 재료가 분명한 음료 */
const ALID={'사과':['apple','carrot','nokjeup'],'배':['baesuk'],'바나나':['bananamilk'],'망고':['mango'],'딸기':['strawb'],'포도':['grapeade','grape'],'멜론':['creamsoda','watermelon'],
 '오렌지':['orange','yuja','yujaade','lemonade','gfade','lemontea','lemonginger','lemonwater','limemint'],'토마토':['tomato'],'옥수수':['corn'],'달걀':['affo','creamsoda'],'밀':['misu','goklatte']};
function alHit(d,a){if(a==='우유'&&d.milk)return true;if((d.al||[]).includes(a)||(ALID[a]||[]).includes(d.id))return true;
  if(ALNAMES.includes(a))return false;const k=norm(a);return k.length>1&&norm(d.n+','+(d.q||'')+','+d.brew.amt).includes(k)}
const UNK='그 밖의 약';
/* v10까지 저장한 건강 정보를 지금 형식으로 바꾼다 */
const OLDAL={milk:'우유',barley:'보리',nuts:'견과류',aster:'국화과',memil:'메밀',soy:'대두',peanut:'땅콩',peach:'복숭아',tomato:'토마토',oat:'귀리'};
const CKEY=H.COND.map(x=>x[0]),MKEY=H.MEDS.map(x=>x[0]);
function migrate(p){p=p||{};const L=a=>Array.isArray(a)?a:[],med=L(p.med),etc=L(p.etc),drugs=L(p.drugs).slice();
  if(med.includes('unk')&&!drugs.some(d=>d&&d.n===UNK))drugs.push({n:UNK,ing:'',unk:1});
  const uniq=a=>[...new Set(a)];
  return Object.assign({},p,{al:uniq(L(p.al).map(a=>OLDAL[a]||a)),med:uniq(med.map(k=>k==='gf'?'gfa':k).filter(k=>MKEY.includes(k))),drugs,
   cond:uniq([...L(p.cond),...etc.filter(k=>CKEY.includes(k))]).filter(k=>CKEY.includes(k)),etc:etc.filter(k=>!CKEY.includes(k))})}
const ETC=[['preg','임신·수유 중'],['teen','어린이·청소년'],['sens','카페인에 예민해요']];
const LIKE=[['sweet','단맛',0],['bitter','쌉쌀한 맛',1],['astr','떫은맛',2],['sour','새콤한 맛',3],['aroma','진한 향',4],['body','묵직한 맛',5],['roast','고소·구수한 맛',6],['fizz','톡 쏘는 청량감',7],['mint','박하의 시원함',8],['milk','우유의 부드러움',9],['floral','꽃향·과일향',10],['spicy','알싸한 맛',11]];
const norm=s=>String(s).toLowerCase().replace(/\s+/g,'').replace(/까페|까패|카패/g,'카페');
const frac=v=>v>=3?1:v===2?.86:v===1?.72:v===0?.5:v===-1?.25:.05;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const timeOf=h=>h<5?'night':h<11?'am':h<14?'noon':h<17?'pm':h<21?'eve':'night';
const seasonOf=m=>m>=5&&m<=8?'hot':m>=10||m<=1?'cold':'mild';   // m: 0~11. 6~9월 / 11~2월
/* ctx: {sit:[], food:[], time, season, p:{al,med,etc,like,hate}} */
function evaluate(d,ctx){
  const p=migrate(Object.assign({al:[],med:[],etc:[],cond:[],drugs:[],like:[],hate:[]},ctx.p)),sit=ctx.sit||[],food=ctx.food||[],danger=[],warn=[],why=[];
  const has=(k,v)=>p[k].includes(v),med=(...L)=>L.some(k=>p.med.includes(k)),cond=(...L)=>L.some(k=>p.cond.includes(k));let cap=100;const W_=(t,c,all)=>{warn.push(t);cap=Math.min(cap,c);if(!all)block=true};
  let block=false;   // 조심할 점이 있으면 추천하지 않는다. 모든 음료에 똑같이 붙는 안내(all)는 빼고 본다
  const caf=d.caf||0,unk=p.drugs.some(x=>x.unk),anyMed=p.med.length>0||p.drugs.length>0;
  // 1. 위험: 점수를 내지 않는다
  for(const a of p.al)if(alHit(d,a))danger.push(a==='국화과'?`${d.n}의 재료는 국화과 식물이에요. 같은 과 알레르기가 있으면 반응할 수 있어요.`:`알레르기 성분(${a})이 들어 있거나 들어갈 수 있어요.`);
  if(d.gf&&med('gfa','stat_sl','stat_u','ccb_fn','bp_u','imsup'))danger.push('드시는 약과 자몽을 함께 먹으면 약이 너무 세지거나 약해질 수 있어요.');
  if(cond('immu')&&d.id==='nokjeup'||med('imsup')&&d.id==='nokjeup')danger.push('면역이 떨어져 있을 때는 익히지 않은 채소즙이 식중독·감염 위험을 높여요.');
  // 2. 약
  if(d.gf&&(med('warf')||unk))W_('자몽은 함께 먹으면 안 되는 약이 많아요. 약사에게 먼저 물어보세요.',40);
  if(d.gf&&med('stat_a','ccb_am','gfc'))W_('자몽은 드시는 약을 더 세거나 약하게 만들 수 있어요. 드시기 전에 약사에게 물어보세요.',45);
  if(d.gf&&med('noac'))W_('자몽은 피를 묽게 하는 약의 효과를 바꿀 수 있어요. 많이 드시지 말고 약사에게 물어보세요.',65);
  if(d.gf&&med('levo'))W_('자몽은 갑상선 약이 몸에 늦게 흡수되게 할 수 있어요. 약은 물로 드시고, 자몽은 함께 드시지 마세요.',65);
  if(d.cham&&med('warf'))W_('캐모마일이 와파린 효과를 바꿨다는 보고가 있어요. 드시기 전에 약사에게 물어보세요.',40);
  if(d.id==='ssanghwa'&&anyMed)W_('한약재가 여러 가지 들어 있어요. 약과 함께 드셔도 되는지 약사에게 물어보세요.',40);
  if(d.herb&&!d.cham&&!d.gins&&d.id!=='ssanghwa'&&(med('warf','imsup')||unk))W_('허브차는 약의 효과를 바꿀 수 있어요. 자주 드신다면 약사에게 물어보세요.',med('imsup')?45:70);
  if(d.id==='malcha'&&med('warf'))W_('말차에는 와파린 효과를 줄일 수 있는 비타민 K가 들어 있어요. 평소보다 갑자기 많이 드시지 마세요.',60);
  if(d.gins&&med('warf'))W_('인삼·홍삼은 와파린 효과를 바꿀 수 있어요. 드시기 전에 의사·약사와 상의하세요.',40);
  if(d.gins&&!med('warf')&&anyMed)W_('인삼·홍삼은 혈당·혈압이나 여러 약의 효과에 영향을 줄 수 있어요. 약과 함께 드셔도 되는지 의사·약사에게 물어보세요.',40);
  if(d.gins&&cond('dm','htn','hf','immu'))W_('인삼·홍삼은 혈당·혈압·면역에 영향을 줄 수 있어요. 질환이 있으면 드시기 전에 의사와 상의하세요.',45);
  if(d.cran&&(med('warf')||unk))W_('크랜베리는 와파린 같은 약의 효과를 바꿀 수 있어요. 약사에게 먼저 물어보세요.',40);
  if(d.vk&&med('warf'))W_('와파린 효과를 줄일 수 있는 비타민 K가 많아요. 평소보다 갑자기 많이 드시지 마세요.',40);
  const tannin=d.cat==='커피'||d.cat==='차';
  if(med('iron')&&(tannin||d.milk))W_('커피·차·우유는 철분이 몸에 덜 흡수되게 해요. 철분제를 먹기 전후 2시간 동안은 드시지 마세요.',70);
  if(med('levo')&&(d.al||[]).includes('대두'))W_('콩·두유는 갑상선 약이 몸에 덜 흡수되게 할 수 있어요. 약을 먹고 4시간 뒤에 드세요.',70);
  else if(med('levo')&&(tannin||d.milk))W_('커피·차·우유는 갑상선 약이 몸에 덜 흡수되게 할 수 있어요. 약을 먹고 1시간 뒤에 드세요.',70);
  if(med('theo')&&caf>=20)W_('천식약(테오필린)과 카페인을 함께 드시면 가슴이 두근거리거나 잠이 안 올 수 있어요.',45);
  if(med('lith')&&caf>=40)W_('카페인 양이 갑자기 바뀌면 리튬 약효가 달라질 수 있어요. 평소 마시던 만큼만 드세요.',65);
  if(med('abx')&&caf>=20)W_('일부 항생제는 카페인이 몸에 오래 남게 해요. 카페인을 줄이세요.',60);
  if(med('abx')&&d.milk)W_('우유는 일부 항생제가 몸에 덜 흡수되게 해요. 약 먹기 전후 2시간 동안은 드시지 마세요.',60);
  if(med('maoi')&&caf>=40)W_('카페인이 혈압을 올릴 수 있어요. MAO 억제제나 리네졸리드를 드시는 동안에는 줄이세요.',60);
  if(med('ldopa')&&d.milk)W_('우유는 파킨슨병 약(레보도파)이 몸에 덜 흡수되게 할 수 있어요. 약과 함께 드시지 말고 시간을 두고 드세요.',75);
  if(med('fexo')&&(d.gf||/주스/.test(d.n)))W_('과일주스는 알레르기약(펙소페나딘)이 몸에 덜 흡수되게 해요. 약은 물로 드시고, 주스는 약 먹기 전후 4시간 동안 드시지 마세요.',55);
  if(med('raas','ksp','bp_u','imsup')&&d.k&&!cond('ckd','ckd_d'))W_('드시는 약 때문에 몸에 칼륨이 쌓일 수 있어요. 이 음료는 칼륨이 많으니 많이 드시지 마세요.',55);
  if(d.lic&&(cond('htn','hf')||med('dig')))W_('감초가 들어 있어요. 혈압을 올리고 몸속 칼륨을 줄일 수 있으니 자주 드시지 마세요.',40);
  if(med('bis')&&ctx.time==='am')W_('먹는 골다공증약은 물로만 드시고, 다른 음료는 30~60분 뒤에 드세요.',70);
  // 3. 몸 상태
  if(has('etc','preg')){
    if(caf>=90)W_('한 잔 카페인이 많은 편이에요. 임신부 권고량은 하루 300mg 이하예요.',45);
    else if(caf>=20)W_('카페인이 있어요. 임신부 권고량(하루 300mg 이하) 안에서 드세요.',70);
    if(d.herb)W_('임신·수유 중에 마셔도 안전한지 아직 잘 알려지지 않았어요. 의사와 상의하세요.',45);
    if(d.id==='ginger')W_('임신 중 생강을 많이 드시기 전에는 의사와 상의하세요.',65)}
  if(has('etc','preg')&&d.prop)W_('율무는 임신 중에 피하는 재료로 알려져 있어요. 의사와 상의하세요.',45);
  if((has('etc','preg')||has('etc','teen'))&&d.ferm)W_('발효 음료라 미량의 알코올이 있을 수 있어요. 다른 음료를 골라 보세요.',35);
  if(cond('ckd','ckd_d')&&d.k)W_('칼륨이 많은 편이에요. 콩팥병이 있다면 드시기 전에 의사와 상의하세요.',35);
  if(cond('ckd','ckd_d')&&(d.herb||d.lic))W_('콩팥병이 있다면 한약재·허브차는 드시기 전에 의사와 상의하세요.',45);
  if(cond('ckd','ckd_d')&&(d.id==='cola'||d.id==='zero'))W_('콜라에는 인이라는 성분이 들어 있어요. 콩팥병이 있으면 줄여야 하는 성분이에요.',50);
  if(cond('ckd_d'))W_('투석 중에는 하루에 마셔도 되는 물의 양에 이 음료도 넣어 계산하세요.',75,true);
  if(cond('hf'))W_('마시는 물의 양을 제한받고 있다면 이 음료도 넣어 계산하세요.',75,true);
  if(cond('hf')&&caf>=90)W_('카페인이 많은 편이에요. 심장 질환이 있으면 줄이세요.',55);
  if(has('etc','teen')&&caf>=20)W_('어린이·청소년의 카페인 권고량은 하루에 몸무게 1kg당 2.5mg까지예요.',caf>=40?35:55);
  if(has('etc','sens')&&caf>=20)W_('카페인에 예민하시면 디카페인이나 무카페인을 골라 보세요.',caf>=40?40:60);
  if(cond('htn')&&caf>=90)W_('카페인은 혈압을 잠시 올릴 수 있어요.',60);
  if(cond('gerd')&&(caf>=40||d.carb||d.mint||d.taste[3]>=4))W_(d.mint?'박하는 속쓰림을 키울 수 있어요.':d.carb?'탄산은 위산이 올라오는 증상을 키울 수 있어요.':caf>=40?'카페인은 위산이 올라오는 증상을 키울 수 있어요.':'신맛이 강해 속이 쓰릴 수 있어요.',45);
  if(cond('dm')&&d.su>=2)W_('당이 많은 편이에요. 덜 달게 만들거나 다른 음료를 골라 보세요.',d.su>=3?35:50);
  if(cond('tg')&&d.su>=2)W_('당이 많으면 중성지방이 오를 수 있어요.',d.su>=3?35:50);
  if(cond('gout')&&d.su>=2)W_('단 음료는 통풍을 일으키는 요산을 늘릴 수 있어요.',d.su>=3?35:50);
  if(cond('ldl')&&d.milk&&d.su>=2)W_('우유·크림이 든 단 음료는 콜레스테롤을 올리는 포화지방이 많을 수 있어요.',65);
  if(cond('ldl')&&d.id==='fpress')W_('종이 필터를 쓰지 않은 커피는 콜레스테롤을 올릴 수 있어요.',65);
  if(cond('liver')&&(d.herb||d.lic||d.id==='nokjeup'))W_('허브·한약재·즙은 간에 부담이 될 수 있어요. 드시기 전에 의사와 상의하세요.',45);
  if(cond('liver','immu')&&d.ferm)W_('발효 음료는 피하는 게 좋아요.',35);
  if(cond('rai')&&d.milk)W_('유제품에는 요오드가 있어요. 치료 준비 중에는 피하는 게 좋아요.',45);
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
  let t=.7;for(const [k,,i] of LIKE){if(p.like.includes(k))t+=(i<6?d.taste[i]-2.2:Math.max(0,d.taste[i]-2.2))*.11;if(p.hate.includes(k))t-=Math.max(0,d.taste[i]-1)*.15}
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
  return {d,score,danger,warn:[...new Set(warn)],why,parts:S,cap,block}}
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
const API={norm,cho,W,ALNAMES,AL_EXTRA,UNK,ETC,alHit,migrate,LIKE,evaluate,rank,mix,limitOf,FRESH,dayKey,daysSince,band,search,timeOf,seasonOf,ALCOHOL};
if(typeof module!=='undefined')module.exports=API;else root.RULE=API;
})(typeof window!=='undefined'?window:globalThis);
