/* 오늘찻상 화면. 자료는 data.js, 점수 규칙은 rules.js. 화면 구성과 부품은 오늘밥상과 같게 맞춘다 */
(()=>{
const APP_VERSION='v19',KEY='oneulchatsang.v1';
const {SRC,D,SIT,FOOD,TIME,TASTE,CATS}=CHA,R=RULE,H=HEALTH;
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const by=id=>D.find(d=>d.id===id);
const LISTS={etc:R.ETC,like:R.LIKE,hate:R.LIKE};
const TABS=['#/','#/sit','#/shelf'];
/* 화면 스타일 */
const UIS={style:[['tea','홍차 브라운','linear-gradient(140deg,#6b3608,#96500f 55%,#e0a95a)'],['green','말차 그린','linear-gradient(140deg,#0f2a1f,#24503b 55%,#4f8a68)'],['navy','미드나잇 네이비','linear-gradient(140deg,#0f2340,#1f3f6e 55%,#3f6aa3)'],['wine','히비스커스 레드','linear-gradient(140deg,#4a0d22,#7a1f3d 55%,#a3385a)']],
 bright:[['auto','시스템 따라'],['light','라이트'],['dark','다크']],fs:[['s','작게'],['m','보통'],['l','크게'],['xl','아주 크게']]};
const fresh=()=>({p:{al:[],med:[],drugs:[],cond:[],etc:[],until:{},like:[],hate:[]},conf:{},kg:null,shelf:[],shop:[],open:{},log:[],recent:[],fb:{},exp:{on:true,days:7},expDay:'',ob:'',view:'#/',now:null,style:'tea',fs:'m',bright:'auto'});
/* 저장된 값은 아는 것만 골라 읽는다 */
const arr=(a,ok)=>Array.isArray(a)?[...new Set(a)].filter(ok):[];
const DAY=/^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/,KEEP=60;
/* 직접 넣은 이름은 태그 문자를 빼고 20자까지 */
const tidy=v=>String(v).replace(/[<>"'&`]/g,'').replace(/\s+/g,' ').trim().slice(0,20);
const drugOf=n=>H.DRUG.find(d=>d.ns.includes(n)),drugKeys=n=>(drugOf(n)||{keys:[]}).keys;
const dayAfter=n=>R.dayKey(Date.now()+n*864e5);
function cleanP(o){const p=R.migrate(o),s=fresh().p;for(const k in LISTS)s[k]=arr(p[k],v=>LISTS[k].some(x=>x[0]===v));
  s.al=arr(p.al.filter(a=>typeof a==='string').map(tidy),Boolean).slice(0,30);
  s.med=arr(p.med,k=>H.MEDS.some(x=>x[0]===k));s.cond=arr(p.cond,k=>H.COND.some(x=>x[0]===k));
  const seen=new Set();for(const x of p.drugs.slice(0,40)){const n=x&&typeof x.n==='string'?tidy(x.n):'';if(!n||seen.has(n))continue;seen.add(n);const d=!x.unk&&drugOf(n);s.drugs.push(d?{n,ing:d.ing}:{n,ing:'',unk:1})}
  for(const [k,[g]] of Object.entries(H.UNTIL)){const L=g==='meds'?s.med:s.cond,u=o&&o.until&&o.until[k];if(L.includes(k)&&typeof u==='string'&&DAY.test(u)){
      if(u<R.dayKey(Date.now())){L.splice(L.indexOf(k),1);if(g==='meds')s.drugs=s.drugs.filter(x=>!drugKeys(x.n).includes(k))}else s.until[k]=u}}
  return s}
function clean(o){const s=fresh();if(!o||typeof o!=='object')return s;s.p=cleanP(o.p);
  if(o.kg>=5&&o.kg<=200)s.kg=+o.kg;s.shelf=arr(o.shelf,by);for(const i of s.shelf){const v=o.open&&o.open[i];if(typeof v==='string'&&DAY.test(v))s.open[i]=v}
  if(Array.isArray(o.log))s.log=o.log.filter(x=>x&&by(x.i)&&Number.isFinite(x.t)&&x.t>Date.now()-KEEP*864e5&&x.t<Date.now()+864e5&&[.5,1,1.5,2,2.5,3].includes(x.c)).map(({i,t,c})=>({i,t,c})).slice(-1000);
  s.recent=arr(o.recent,by).slice(0,12);s.shop=arr(o.shop,by);for(const k in UIS)if(UIS[k].some(x=>x[0]===o[k]))s[k]=o[k];
  if(o.fb&&typeof o.fb==='object')for(const d of D)if(o.fb[d.id]===1||o.fb[d.id]===-1)s.fb[d.id]=o.fb[d.id];
  if(o.conf===true)s.conf={al:true,med:true,cond:true};else if(o.conf&&typeof o.conf==='object')for(const k of ['al','med','cond'])if(o.conf[k]===true)s.conf[k]=true;   // v7까지는 하나로 확인했다
  if(s.p.al.length)delete s.conf.al;if(s.p.med.length||s.p.drugs.length)delete s.conf.med;if(s.p.cond.length)delete s.conf.cond;
  if(o.exp&&typeof o.exp==='object')s.exp={on:o.exp.on!==false,days:[3,7,14].includes(o.exp.days)?o.exp.days:7};if(typeof o.expDay==='string')s.expDay=o.expDay.slice(0,10);
  s.ob=['skip','done'].includes(o.ob)?o.ob:o.conf===true?'done':'';if(TABS.includes(o.view))s.view=o.view;
  if(o.now&&typeof o.now==='object')s.now={day:String(o.now.day),sit:arr(o.now.sit,k=>SIT.some(x=>x[0]===k)),food:arr(o.now.food,k=>FOOD.some(x=>x[0]===k)),fine:o.now.fine===true,mt:TIME.some(x=>x[0]===o.now.mt)?o.now.mt:''};
  return s}
function load(){try{return clean(JSON.parse(localStorage.getItem(KEY)))}catch(e){return fresh()}}
let st=load();
/* 오늘 고른 상황은 하루(새벽 4시 기준)만 기억한다 */
const autoTime=()=>R.timeOf(new Date().getHours()),condDay=()=>R.dayKey(Date.now()-4*36e5);
const now={sit:[],food:[],time:null,fine:false,mt:''};
if(st.now&&st.now.day===condDay())Object.assign(now,{sit:st.now.sit,food:st.now.food,fine:st.now.fine,mt:st.now.mt});
const save=()=>{st.now={day:condDay(),sit:now.sit,food:now.food,fine:now.fine,mt:now.mt};try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
let q='',bub='',tab='cat',foc='',uo=0,off=0,cf='',why=false,exOpen=false,careOpen=false,full=false,from='',note='',fview='',setOpen='',sh=null,addQ='',addNote='',zone='t';
const actOpen=new Set(['how']);
const time=()=>now.time||autoTime();
const ctx=o=>Object.assign({sit:now.sit,food:now.food,time:time(),season:R.seasonOf(new Date().getMonth()),p:st.p,had:mgOf(today()),limit:limit()},o);
const dayLog=k=>st.log.filter(x=>R.dayKey(x.t)===k),today=()=>dayLog(R.dayKey(Date.now())),mgOf=L=>Math.round(L.reduce((s,x)=>s+(by(x.i).caf||0)*x.c,0)),limit=()=>R.limitOf(st.p.etc,st.kg);
const seed=()=>new Date().toDateString();
const tlab=()=>TIME.find(x=>x[0]===time())[1];
function look(){const r=document.documentElement;r.style.setProperty('--fs',{s:1,m:1.125,l:1.25,xl:1.4}[st.fs]);r.dataset.style=st.style;if(st.bright==='auto')r.removeAttribute('data-bright');else r.dataset.bright=st.bright;const t=document.querySelector('meta[name=theme-color]');if(t)t.content=getComputedStyle(document.body).backgroundColor}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>look());
let tt=0;const toast=m=>{const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,2600)};

/* 부품 */
const chips=(L,on,k)=>`<div class="chips">${L.map(x=>`<button class="chip" data-tg="${k}" data-v="${x[0]}" aria-pressed="${on.includes(x[0])}">${x[1]}</button>`).join('')}</div>`;
const go_=d=>`data-go="#/d/${d.id}"`;
const ring=(r,l)=>{const [t,c]=R.band(r.score);return r.score===null?'<span class="dng">위험</span>':`<span class="rw ${c}"><span class="ring"><b>${r.score}</b><small>점</small></span>${l?t:''}</span>`};
/* 건강 정보에서 나온 이유는 바로 드러내지 않고 '이유 보기'를 눌렀을 때만 보여 준다 (오늘밥상과 같음) */
const plain=r=>R.evaluate(r.d,ctx({p:{al:[],med:[],etc:[],like:st.p.like,hate:st.p.hate}})).warn;
function reasons(r,open){const pw=health()?plain(r):r.warn,hid=!open&&health();
  if(r.score===null)return hid?[['hd','!','내 건강 정보와 맞지 않는 음료예요. 드시지 마세요.','안전 먼저']]:r.danger.map(t=>['hd','!',t,'안전 먼저']);
  const w=[...new Set(r.warn.map(t=>hid&&!pw.includes(t)?'내 건강 정보 때문에 주의가 필요해요.':t))];
  return [...w.map(t=>['no','!',t,t[0]==="'"?'상황':'안전 먼저']),...r.why.map(([k,t])=>['','✓',t,k])]}
const secret=r=>health()>0&&(r.score===null||r.warn.some(t=>!plain(r).includes(t)));
const okList=(r,n,open)=>`<ul class="ok">${reasons(r,open).slice(0,n).map(([c,i,t,p])=>`<li class="${c}"><b aria-hidden="true">${i}</b><span>${p?`<strong>${p}</strong> · `:''}${esc(t)}</span></li>`).join('')}</ul>`;
const row=(r,eb)=>`<button class="row sm" ${go_(r.d)}><span class="ic" aria-hidden="true">${r.d.e}</span><span class="rt">${eb?`<i>${eb}</i>`:''}<b>${r.d.n}</b><small>${esc(reasons(r)[0][2])}</small></span>${ring(r)}</button>`;
const mini=(r,o={})=>`<button class="mc sm${r.score===null?' hard':''}${o.neg?' no':''}" ${go_(r.d)}>${o.neg?`<span class="nob">🚫 ${r.score===null?'드시지 마세요':'지금은 피하세요'}</span>`:''}<span class="mh"><span>${o.eb?`<i>${o.eb}</i>`:''}<b class="n">${r.d.n}</b></span>${ring(r)}</span><p>${esc(reasons(r)[0][2])}</p>${o.alt?`<p class="al">${o.alt}</p>`:''}</button>`;
const rail=(id,t,sub,h)=>`<section class="sec"><div class="sh"><h2>${t}</h2>${sub?`<small>${sub}</small>`:''}<span class="rnav"><button data-rail="${id}" data-dir="-1" aria-label="이전">‹</button><button data-rail="${id}" data-dir="1" aria-label="다음">›</button></span></div><div class="rail" id="${id}" tabindex="0" aria-label="${t}, 옆으로 넘겨 보세요">${h}</div></section>`;
const I={gear:'<svg viewBox="0 0 24 24"><path d="M10.3 2.6h3.4l.5 2.6a7.4 7.4 0 0 1 1.9 1.1l2.5-.9 1.7 2.9-2 1.8a7.6 7.6 0 0 1 0 2.2l2 1.8-1.7 2.9-2.5-.9a7.4 7.4 0 0 1-1.9 1.1l-.5 2.6h-3.4l-.5-2.6a7.4 7.4 0 0 1-1.9-1.1l-2.5.9-1.7-2.9 2-1.8a7.6 7.6 0 0 1 0-2.2l-2-1.8 1.7-2.9 2.5.9a7.4 7.4 0 0 1 1.9-1.1z"/><circle cx="12" cy="12" r="3"/></svg>',
 find:'<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',mic:'<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
 grid:'<svg viewBox="0 0 24 24"><rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/></svg>',
 clock:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',back:'<svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg>'};
const top=(l,o={})=>`<div class="top">${o.back?`<button class="ib bk" data-back="1" aria-label="뒤로">${I.back}</button>`:''}<span class="eb">${l}</span>${o.right||''}<button class="ib" data-go="#/set" aria-label="설정">${I.gear}</button></div>`;
const bar=(t,g)=>`<header class="tbar"><button class="ib bk" data-back="1" aria-label="뒤로">${I.back}</button><h1>${esc(t)}</h1>${g?'<span></span>':`<button class="ib" data-go="#/set" aria-label="설정">${I.gear}</button>`}</header>`;
/* 눌러서 여는 말풍선 목록 */
const BUB={time:{t:'시간',L:()=>TIME.map(([k,l])=>[`data-time="${k}"`,l,time()===k])},
 cf:{t:'음료 종류',L:()=>[['','전체 음료'],...CATS.map(([n])=>[n,n])].map(([k,l])=>[`data-cf="${k}"`,l,cf===k])},
 foc:{t:'상황',L:()=>[['','모든 상황'],...picks().map(x=>[x.k,x.n])].map(([k,l])=>[`data-foc="${k}"`,l,foc===k])},
 etc:{t:'임신·나이·카페인',none:'해당 없음',L:()=>R.ETC.map(([k,l])=>[`data-etc="${k}"`,l,st.p.etc.includes(k)])},
 ...Object.fromEntries([['style','색 테마'],['bright','밝기'],['fs','글자 크기']].map(([k,t])=>[k,{t,L:()=>UIS[k].map(([v,l,g])=>[`data-opt="${k}" data-v="${v}"`,l,st[k]===v,g])}]))};
const bubble=(k,id=k,c='')=>{const B=BUB[k],L=B.L(),on=L.filter(x=>x[2]).map(x=>x[1]).join('·')||B.none||L[0][1],o=bub===id;return `<span class="bsw ${c}"><button type="button" class="bsb" data-bub="${id}" aria-expanded="${o}" aria-label="${B.t}: ${on}. 바꾸기">${on}<i aria-hidden="true"></i></button>${o?`<div class="bub" role="group" aria-label="${B.t}"><div>${L.map(([a,l,p,g])=>`<button type="button" ${a} aria-pressed="${p}"><span>${g?`<u style="background:${g}"></u>`:''}${l}</span>${p?'<em aria-hidden="true">✓</em>':''}</button>`).join('')}</div></div>`:''}</span>`};
const health=()=>[...st.p.al,...st.p.med,...st.p.drugs,...st.p.cond,...st.p.etc].length;
/* 확인한 묶음인지: 고른 것이 있거나 '없어요'를 눌렀으면 확인한 것 */
const inG={al:()=>st.p.al,med:()=>[...st.p.med,...st.p.drugs],cond:()=>st.p.cond},okG=g=>inG[g]().length>0||!!st.conf[g];
const missG=()=>[['al','알레르기'],['med','복용 약']].filter(([g])=>!okG(g));
function setNone(g){if(st.conf[g])delete st.conf[g];else{st.p[g]=[];if(g==='med')st.p.drugs=[];for(const k in H.UNTIL)if(H.UNTIL[k][0]===(g==='med'?'meds':g))delete st.p.until[k];st.conf[g]=true}}
/* 검색해서 고르기: 입력창이나 목록을 누르면 전체가 열리고, 글자를 넣으면 좁혀진다. 고른 것만 아래에 남는다 */
const SYN={wake:'졸림,졸려,잠깨,기상,나른',focus:'공부,업무,집중력',relax:'휴식,스트레스,쉬고싶',sleep:'취침,자기전,잠자기전,잠이안와',throat:'목아픔,목이아파,목칼칼',full:'소화,과식,더부룩',hang:'해장,과음,술마신',cold:'추위,쌀쌀,으슬으슬',hot:'더위,갈증,목말라',gym:'운동,땀',guest:'손님,대접',rain:'장마,비와요',warf:'쿠마딘',levo:'신지로이드,씬지로이드',iron:'철분',bis:'포사맥스'};
const ALLP=[...SIT.map(([k,e,n])=>({k:'sit.'+k,e,n,g:'상황',s:SYN[k]||''})),...FOOD.map(([k,e,n])=>({k:'food.'+k,e,n,g:'함께 먹는 것',s:''}))];
const isOn=k=>{const [a,b]=k.split('.');return now[a].includes(b)};
const picks=()=>ALLP.filter(x=>isOn(x.k)),ptxt=()=>picks().map(x=>x.n).join(' · ');
const condSet=()=>now.fine||picks().length>0,condTxt=()=>picks().length?ptxt():now.fine?'평소대로예요':'';
const PK={now:{ph:'상황·음식 검색 (예: 졸림)',nm:'지금 상황',L:()=>ALLP,on:isOn,done:'상황 넣기'},
 al:{ph:'재료 검색 (예: 새우, 키위)',nm:'알레르기',done:'닫기'},
 med:{ph:'약 이름 검색 (예: 리피토)',nm:'복용 중인 약',done:'닫기'},
 cond:{ph:'질환 검색 (예: 당뇨)',nm:'질환',done:'닫기'}};
const split=s=>(s||'').split(',').filter(Boolean),medLabel=H.medLabel;
const DATA={al:()=>[...H.ALG.map(a=>({k:a,n:a,s:split(H.ALSYN[a])})),...H.ALX.map(x=>({k:x.n,n:x.n,s:split(x.a)})),...R.AL_EXTRA.map(a=>({k:a,n:a,s:a==='국화과'?['국화','쑥','캐모마일','돼지풀']:a==='보리'?['맥아','엿기름']:['오트']}))].map(x=>({...x,sub:x.s.slice(0,4).join('·')})),
 med:()=>[...H.MEDG.flatMap(([t,,L])=>L.map(([k,l])=>({k:'k:'+k,n:l,s:[t,...l.split(/[·()\s]+/),...split(H.MEDSYN[k])],sub:t}))),
   ...H.DRUG.flatMap(d=>d.ns.map(n=>({k:'d:'+n,n,s:[],sub:(d.ing===n?'':d.ing+' · ')+(d.keys.length?d.keys.map(medLabel).join(' · ')+' 기준 적용':'음료와 함께 조심할 점이 등록돼 있지 않아요')})))],
 cond:()=>H.COND.map(([k,l])=>({k,n:l,s:split(H.CONDSYN[k]),sub:split(H.CONDSYN[k]).slice(0,2).join('·')}))};
function isPicked(k,v){if(k==='now')return isOn(v);if(k==='al')return st.p.al.includes(v);if(k==='cond')return st.p.cond.includes(v);return v[0]==='d'?st.p.drugs.some(x=>x.n===v.slice(2)):st.p.med.includes(v.slice(2))}
const kindOf=id=>id.split('-').pop();
let pkO='',pkQ='';
/* 이름·다른 이름·초성·비슷한 소리 순으로 찾고, 없으면 비슷한 이름을 알려 준다 (밥상과 같음) */
function pkFind(k){if(k==='now'){const t=R.norm(pkQ);if(!t)return {hit:ALLP};const c=/^[ㄱ-ㅎ]+$/.test(t);return {hit:ALLP.filter(x=>c?R.cho(R.norm(x.n)).includes(t):R.norm(x.n).includes(t)||(x.s||'').split(',').some(y=>y&&(y.includes(t)||t.includes(y))))}}
  const all=DATA[k]();if(!H.nrm(pkQ))return {hit:all};
  const r=all.map(x=>[Math.min(H.near(pkQ,[x.n]),H.near(pkQ,x.s)+.5),x]).filter(x=>x[0]<9).sort((a,b)=>a[0]-b[0]),good=r.filter(x=>x[0]<4);
  return good.length?{hit:good.map(x=>x[1])}:{hit:r.slice(0,6).map(x=>x[1]),sim:r.length>0}}
function pkRows(k){const {hit,sim}=pkFind(k),t=pkQ.trim();let g='';
  if(k==='now')return hit.length?hit.map(x=>{const o=isOn(x.k),h=!pkQ&&x.g&&x.g!==g?`<p class="pg">${g=x.g}</p>`:'';return `${h}<button type="button" data-pt="now" data-v="${x.k}" aria-pressed="${o}"><span>${x.e?`<span class="e" aria-hidden="true">${x.e}</span>`:''}${x.n}</span>${o?'<em>✓ 넣음</em>':''}</button>`}).join(''):`<p>“${esc(t)}”은(는) 목록에 없어요. 가까운 것을 골라 주세요.</p>`;
  const via=x=>{const v=H.nrm(t);return v&&k==='al'&&!H.nrm(x.n).includes(v)?x.s.find(y=>H.nrm(y).startsWith(v)):''};
  let h=sim?`<p>“${esc(t)}”은(는) 없지만 이름이 비슷해요. <b>${k==='med'?'약 봉투의 성분과 같은지 확인하고':k==='al'?'성분이 맞는지 확인하고':'맞는지 확인하고'}</b> 골라 주세요.</p>`:'';
  h+=hit.map(x=>{const o=isPicked(k,x.k),y=via(x);return `<button type="button" data-pt="${k}" data-v="${esc(x.k)}" aria-pressed="${o}"><span>${y?`${esc(y)} → `:''}${esc(x.n)}${x.sub?`<small>${esc(x.sub)}</small>`:''}</span>${o?'<em>✓ 넣음</em>':''}</button>`}).join('');
  const v=H.nrm(t),have=hit.some(x=>[x.n,...(k==='al'?x.s:[])].some(n=>H.nrm(n)===v))||(k==='al'?st.p.al:st.p.drugs.map(d=>d.n)).some(n=>H.nrm(n)===v);
  if(v&&!have&&k==='al')h+=`<button type="button" data-cadd="al" data-v="${esc(t)}"><span>“${esc(t)}” 직접 넣기<small>이름이나 재료에 이 말이 있는 음료를 위험으로 표시해요</small></span><em>＋</em></button>`;
  if(v&&!have&&k==='med'&&(!hit.length||sim))h+=`<button type="button" data-cadd="med" data-v="${esc(t)}"><span>“${esc(t)}” 직접 넣기<small>음료와의 궁합은 확인하지 못해요. 약사에게 물어보세요</small></span><em>＋</em></button>`;
  if(!hit.length&&k==='cond')h+=`<p>“${esc(t)}”은(는) 아직 점수에 반영하지 못해요. 의사·영양사와 상담해 주세요.</p>`;
  return h}
const fineChip=()=>`<button type="button" class="chip" data-fine="1" aria-pressed="${now.fine}"><span class="e" aria-hidden="true">🙂</span>평소대로예요</button>`;
const noneChip=g=>`<button type="button" class="chip none" data-none="${g}" aria-pressed="${!!st.conf[g]}">없어요</button>`;
const untilRow=g=>Object.entries(H.UNTIL).filter(([k,u])=>u[0]===g&&(g==='meds'?st.p.med:st.p.cond).includes(k)).map(([k,u])=>`<label class="until">${u[1]} <input type="date" data-until="${k}" value="${st.p.until[k]||''}" min="${R.dayKey(Date.now())}"> <span>지나면 자동으로 꺼져요</span></label>`).join('');
/* 고른 것: 입력창 아래 칩과, 확인하지 못하는 것에 대한 안내 */
function pkSel(k){const chip=(v,n,sub,e)=>`<button type="button" class="chip x" data-pt="${k}" data-v="${esc(v)}" aria-label="${esc(n)} 빼기">${e?e+' ':''}${esc(n)}${sub?`<span>${esc(sub)}</span>`:''}<b aria-hidden="true">×</b></button>`;let c='',note='';
  if(k==='now')c=picks().map(x=>chip(x.k,x.n,'',x.e)).join('');
  else if(k==='al'){c=st.p.al.map(a=>chip(a,a)).join('');const x=st.p.al.filter(a=>!R.ALNAMES.includes(a));if(x.length)note=`<p>⚠️ ${esc(x.join('·'))}: 음료 이름과 일반적인 재료로만 걸러요. 놓칠 수 있으니 원재료를 꼭 확인하세요.</p>`}
  else if(k==='med'){const cov=new Set(st.p.drugs.flatMap(d=>drugKeys(d.n)));c=st.p.drugs.map(d=>chip('d:'+d.n,d.n,d.unk?'궁합 확인 안 됨':d.ing===d.n?'':d.ing)).join('')+H.MEDS.filter(([m])=>st.p.med.includes(m)&&!cov.has(m)).map(([m,l])=>chip('k:'+m,l)).join('');
    const x=st.p.drugs.filter(d=>d.unk);if(x.length)note=`<p>⚠️ ${esc(x.map(d=>d.n).join('·'))}: 음료와의 궁합을 알지 못해 조심스러운 기준만 적용해요. 약사에게 물어보세요.</p>`}
  else c=H.COND.filter(([m])=>st.p.cond.includes(m)).map(([m,l])=>chip(m,l)).join('');
  return {c,note:note+(k==='med'?untilRow('meds'):k==='cond'?untilRow('cond'):'')}}
function pkr(k,id=k){const o=pkO===id,ob=id.startsWith('ob-'),S=pkSel(k),sel=(S.c?`<div class="chips">${S.c}</div>`:ob?'':`<div class="chips">${k==='now'?fineChip():noneChip(k)}</div>`)+S.note;
  return `<div class="pkr"><form class="pkf" data-pf="${id}">${I.find}<input id="pq-${id}" placeholder="${PK[k].ph}" aria-label="${PK[k].nm} 검색" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" value="${o?esc(pkQ):''}"><button type="button" data-pkt="${id}" aria-expanded="${o}" aria-controls="pl-${id}">${o?PK[k].done:'목록'}</button></form><div class="pkl" id="pl-${id}"${o?'':' hidden'}>${o?pkRows(k):''}</div>${sel?`<div class="pks">${sel}</div>`:''}</div>`}
function pkShow(id){pkO=id;pkQ='';document.querySelectorAll('.pkr').forEach(h=>{const f=h.querySelector('.pkf'),n=f.dataset.pf,k=kindOf(n),o=n===id,l=h.querySelector('.pkl'),b=h.querySelector('[data-pkt]');l.hidden=!o;l.innerHTML=o?pkRows(k):'';if(!o)f.querySelector('input').value='';b.textContent=o?PK[k].done:'목록';b.setAttribute('aria-expanded',o)});
  if(id&&sh)setTimeout(()=>liftIn(document.querySelector(`[data-pf="${id}"]`)),320);
  if(id&&!sh)setTimeout(()=>{const f=document.querySelector(`[data-pf="${id}"]`),l=$('#pl-'+id);if(!f||l.hidden)return;const x=l.getBoundingClientRect(),vh=(window.visualViewport||{}).height||innerHeight;if(x.bottom>vh-84)scrollBy({top:Math.min(x.bottom-vh+84,f.getBoundingClientRect().top-72)})},320)}
function resetPick(){foc='';uo=0;off=0}
/* 함께 쓸 수 없는 항목(콩팥병 투석 전·중, 같은 계열 약)은 하나만 남긴다 */
function turnOn(g,key){const L=g==='meds'?st.p.med:st.p.cond;for(const grp of H.EXCL)if(grp.includes(key))for(const o of grp)if(o!==key&&L.includes(o))turnOff(g,o);
  if(!L.includes(key))L.push(key);if(H.UNTIL[key]&&!st.p.until[key])st.p.until[key]=dayAfter(H.UNTIL[key][2])}
function turnOff(g,key){const L=g==='meds'?st.p.med:st.p.cond,i=L.indexOf(key);if(i>=0)L.splice(i,1);delete st.p.until[key];if(g==='meds')st.p.drugs=st.p.drugs.filter(x=>!drugKeys(x.n).includes(key))}
function pkSet(k,v){if(k==='now'){const [a,b]=v.split('.');tog(now[a],b);now.fine=false;now.mt=autoTime();resetPick();save();return}
  if(k==='al')tog(st.p.al,v);
  else if(k==='cond')st.p.cond.includes(v)?turnOff('cond',v):turnOn('cond',v);
  else{const n=v.slice(2);if(v[0]==='k')st.p.med.includes(n)?turnOff('meds',n):turnOn('meds',n);
    else if(st.p.drugs.some(x=>x.n===n)){const keys=drugKeys(n);st.p.drugs=st.p.drugs.filter(x=>x.n!==n);const still=new Set(st.p.drugs.flatMap(x=>drugKeys(x.n)));for(const m of keys)if(!still.has(m))turnOff('meds',m)}
    else{const d=drugOf(n);if(d){for(const m of d.keys)turnOn('meds',m);st.p.drugs.push({n,ing:d.ing})}else st.p.drugs.push({n,ing:'',unk:1})}}
  if(inG[k]().length)delete st.conf[k];save()}
function addCustom(k,v){const t=tidy(v);if(!H.nrm(t))return;if(k==='al'){if(!st.p.al.some(a=>H.nrm(a)===H.nrm(t)))st.p.al.push(t)}else if(!st.p.drugs.some(d=>H.nrm(d.n)===H.nrm(t)))st.p.drugs.push({n:t,ing:'',unk:1});delete st.conf[k];save()}
/* 내 상태 카드 */
const mrow=(l,b,i,a)=>`<button class="mrow" ${a}><span>${l}</span><b>${b}</b><i>${i} ›</i></button>`;
const condPick=h=>`<div class="mcond">${h?'':'<h2>지금 상황은 어떠세요?</h2>'}${pkr('now')}</div>`;
/* 시간대가 바뀌었는데 앞에서 고른 상황이 남아 있으면 카드 안에서 한 줄로 묻는다 */
const askSit=()=>picks().length&&now.mt&&now.mt!==autoTime()?`<div class="mask" role="status"><p>${TIME.find(t=>t[0]===now.mt)[1]}에 고른 <b>${ptxt()}</b>, 아직 그대로인가요?</p><div><button data-still="1">그대로예요</button><button data-better="1">바뀌었어요</button></div></div>`:'';
function mineCard(res){const v=mgOf(today()),l=limit(),miss=missG();
  return `<section class="mine" aria-label="내 상태">${res&&miss.length?'':mrow('건강',miss.length?`<em>${miss.map(x=>x[1]).join('·')} 확인 전</em>`:'내 정보 반영 중',miss.length?'30초 입력':'조회·수정',miss.length?`data-obopen="${miss[0][0]}"`:'data-go="#/prof"')}${mrow('카페인',l&&v>l?`<em>오늘 ${v}mg · 권고량 넘음</em>`:`오늘 ${v}mg${l?` · ${l-v}mg 남음`:''}`,'기록','data-go="#/log"')}${askSit()}${res&&condSet()?mrow('상황',condTxt(),'바꾸기','data-state="1"'):condPick()}</section>`}
const statePill=()=>`<button class="stp" data-state="1"><span>지금 상황</span><b>${condTxt()||'아직 안 골랐어요'}</b><i>${condTxt()?'바꾸기':'고르기'}</i></button>`;
/* 건강 정보에 따른 안내: 접어 두고 눌렀을 때만 보여 준다 */
const NOTI={iron:'철분제: 커피·차·우유와 2시간 이상 띄우세요.',levo:'갑상선호르몬제: 커피·차·우유·콩 음료와 시간을 띄우세요.',bis:'먹는 골다공증약: 물로만 드시고, 다른 음료는 30~60분 뒤에 드세요.',gfa:'자몽을 피해야 하는 약: 자몽이 든 음료는 위험으로 표시해요.',warf:'와파린: 자몽·크랜베리·인삼·홍삼·허브차는 드시기 전에 의사·약사와 상의하세요.',abx:'항생제: 일부는 카페인이 몸에 오래 남게 하고, 우유가 흡수를 줄이기도 해요.',theo:'테오필린: 카페인이 두근거림과 불면을 키울 수 있어요.',lith:'리튬: 카페인 양을 갑자기 바꾸지 마세요.',unk:'그 밖의 약: 음료와의 궁합을 모두 확인하지 못해요. 약사에게 물어보세요.',
 preg:'임신·수유 중: 임신부 카페인 권고량은 하루 300mg 이하예요.',teen:'어린이·청소년: 카페인 권고량은 체중 1kg당 하루 2.5mg 이하예요.',sens:'카페인에 예민하면: 디카페인이나 무카페인을 먼저 골라 드려요.',htn:'고혈압: 카페인은 혈압을 잠시 올릴 수 있고, 감초가 든 음료는 자주 드시지 마세요.',gerd:'위식도역류: 카페인·탄산·박하·신 음료는 속이 쓰릴 수 있어요.',dm:'당뇨: 당이 많은 음료는 점수를 낮춰요.',ckd:'콩팥병: 칼륨이 많은 음료와 한약재·허브차는 드시기 전에 의사와 상의하세요.'};
Object.assign(NOTI,{stat_sl:'심바스타틴·로바스타틴: 자몽이 든 음료는 위험으로 표시해요.',stat_u:'성분을 모르는 고지혈증약: 자몽이 든 음료는 위험으로 표시해요.',stat_a:'아토르바스타틴: 자몽이 든 음료는 많이 드시지 마세요.',
 ccb_fn:'펠로디핀·니페디핀: 자몽이 든 음료는 위험으로 표시해요.',ccb_am:'암로디핀: 자몽이 든 음료는 많이 드시지 마세요.',bp_u:'성분을 모르는 혈압약: 자몽은 위험, 칼륨이 많은 음료는 주의로 표시해요.',raas:'ACE 억제제·ARB: 칼륨이 많은 음료는 양을 확인하세요.',ksp:'칼륨보존 이뇨제: 칼륨이 많은 음료는 양을 확인하세요.',
 noac:'NOAC: 자몽이 든 음료는 많이 드시지 말고 약사에게 확인하세요.',gfc:'자몽을 조심할 약: 드시기 전에 약사에게 확인하세요.',imsup:'면역억제제: 자몽과 익히지 않은 채소즙은 위험, 허브차는 약사와 상의하세요.',maoi:'MAO 억제제: 카페인이 많은 음료는 줄이세요.',
 sglt2:'SGLT2 억제제: 수분을 충분히 드시고, 몸이 좋지 않으면 의사와 상담하세요.',ldopa:'레보도파: 우유 음료는 약 드시는 시간과 띄우세요.',inh:'이소니아지드: 발효 음료는 많이 드시지 마세요.',dig:'디곡신: 감초가 든 음료는 주의하세요.',fexo:'펙소페나딘: 과일주스와 4시간 이상 띄우세요.',hypo:'인슐린·혈당강하제: 식사 없이 당이 없는 음료만 오래 드시면 저혈당에 주의하세요.',
 ldl:'고지혈증: 크림·연유가 든 음료와 거르지 않은 커피는 줄이세요.',tg:'중성지방: 당이 많은 음료는 점수를 낮춰요.',gout:'통풍: 액상과당·과일 당이 많은 음료는 점수를 낮춰요.',ckd_d:'투석 중: 음료도 하루 수분 제한량에 들어가요.',hf:'심부전: 음료도 수분 제한량에 들어갈 수 있어요.',liver:'간질환: 허브·한약재·즙은 의사와 상의하세요.',immu:'면역저하: 익히지 않은 즙과 발효 음료는 피하세요.',rai:'방사성요오드 치료 준비: 유제품이 든 음료는 피하세요.'});
const missingBox=()=>{const m=missG();return m.length?`<div class="miss"><span>⚠️ ${m.map(x=>x[1]).join('·')} 정보를 아직 확인하지 않아 <b>위험 음료 판정이 빠져 있을 수 있어요.</b></span><button data-obopen="${m[0][0]}">30초 입력</button></div>`:''};
const banners=()=>{const L=[...st.p.med,...st.p.cond,...st.p.etc,...(st.p.drugs.some(d=>d.unk)?['unk']:[])].map(k=>NOTI[k]).filter(Boolean);return missingBox()+(L.length?`<details class="care"${careOpen?' open':''}><summary>내 건강 정보에 따른 주의 안내 보기</summary><ul class="nts">${L.map(t=>`<li><span aria-hidden="true">⚠️</span><span>${t}</span></li>`).join('')}</ul></details>`:'')};
const meter=()=>{const v=mgOf(today()),l=limit(),over=l&&v>l;return `<div class="mt" role="img" aria-label="오늘 카페인 ${v}mg${l?', 권고량 '+l+'mg':''}"><i style="width:${l?Math.min(100,v/l*100):0}%"${over?' class="over"':''}></i></div><small class="mtl">${l?(over?`⚠️ 권고량 ${l}mg을 넘었어요`:`권고량 ${l}mg까지 ${l-v}mg 남았어요`):'몸무게를 넣으면 권고량을 계산해 드려요'}</small>`};
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;

/* 화면 */
/* 별로였던 음료는 추천에서 빼고, 점수가 같으면 좋았던 음료를 앞에 둔다 */
function best(o){return R.rank(D,ctx(o),seed()).filter(r=>r.score!==null&&st.fb[r.d.id]!==-1).map((r,i)=>[r,i]).sort((a,b)=>b[0].score-a[0].score||(st.fb[b[0].d.id]||0)-(st.fb[a[0].d.id]||0)||a[1]-b[1]).map(x=>x[0])}
/* 추천에는 '위험'과 '안전 먼저' 주의가 붙은 음료를 넣지 않는다 */
const advise=r=>r.score!==null&&!r.block,picksBest=o=>best(o).filter(r=>advise(r)&&mild(r.d));
/* 고른 상황·음식 가운데 하나라도 어울리는 음료 */
const fits=(d,ks)=>ks.some(k=>{const [a,b]=k.split('.');return d[a][b]>0});
/* 약과 부딪히기 쉬운 것(인삼·감초·율무)과 고카페인 음료는 어느 추천에도 먼저 넣지 않는다 */
const mild=d=>!d.gins&&!d.lic&&!d.prop&&d.id!=='energy';
/* 분류를 고르면 그 안에서 점수순 15개. 전체 음료는 분류(차 → 우유·주스)마다 하나씩, 점수가 가장 높은 것의 분류부터 차례로 돈다.
 * 고른 상황에 맞는 것이 없는 분류는 그 분류에서 점수가 가장 높은 것으로 채운다.
 * 60점 이상이 없는 분류도 빼지 않고 최고점을 '참고'로 보여 준다(주의 문구가 먼저 나온다). 위험·별로였어요는 어느 경우에도 넣지 않는다 */
function homeList(){const ks=picks().map(x=>x.k),L=picksBest().filter(r=>!cf||r.d.cat===cf),ok=L.filter(r=>r.score>=60),a=ok.filter(r=>!ks.length||fits(r.d,ks));
  if(cf)return a.length?a.slice(0,15):L.slice(0,1);
  const one=CATS.map(([c])=>a.find(r=>r.d.cat===c)||ok.find(r=>r.d.cat===c)||L.find(r=>r.d.cat===c)).filter(Boolean),hi=Math.max(...one.filter(r=>!a.length||a.includes(r)).map(r=>r.score)),top=one.findIndex(r=>r.score===hi&&(!a.length||a.includes(r)));
  return one.length?one.slice(top).concat(one.slice(0,top)):L.slice(0,1)}
const sitHit=v=>{const t=R.norm(v);return t.length>1?ALLP.find(x=>x.k.startsWith('sit')&&(R.norm(x.n).includes(t)||x.s.split(',').some(y=>y.includes(t)||(y.length>1&&t.includes(y))))):null};
function sugg(){if(!q)return '';const L=R.search(q,D).slice(0,8),h=sitHit(q);
  if(R.ALCOHOL.test(q))return '<div class="sg"><p>술과 논알코올 술은 다루지 않아요. 술은 오늘술상에서 찾아보세요.</p></div>';
  return `<div class="sg">${h?`<button type="button" data-sitgo="${h.k}"><span>${h.e} <b>${h.n}</b>에 맞는 음료 보기</span><small>상황</small></button>`:''}${L.map(d=>`<button type="button" ${go_(d)}><span>${d.n}</span>${R.evaluate(d,ctx()).score===null?'<em class="rk">위험</em>':`<small>${d.cat}</small>`}</button>`).join('')}${L.length||h?'':`<p>“${esc(q)}”은(는) 아직 없어요. 다른 이름이나 초성으로 찾아보세요.</p><button type="button" data-go="#/cat"><span>분류에서 음료 고르기</span></button>`}</div>`}
const hero=(o={})=>`${top('차 먼저',{back:o.back,right:o.back?bubble('time'):''})}${o.back?'':`<div class="h1r"><h1>오늘 뭐 마셔요?</h1>${bubble('time')}</div><p class="sub">알레르기·복용약·카페인까지 보고 오늘 차를 골라드려요</p>`}
  <form class="sbox" id="qf">${I.find}<input id="q" type="text" enterkeyhint="search" placeholder="음료 이름·상황 검색" aria-label="음료 검색" autocomplete="off" value="${esc(q||o.v||'')}"><button type="button" class="clr" id="clr" aria-label="지우기"${q||o.v?'':' hidden'}>×</button><div id="sg">${sugg()}</div></form>
  <div class="acts">${SR?`<button class="sbtn" id="voice">${I.mic}음성 검색</button>`:''}<button class="sbtn" id="catb" aria-pressed="${!!o.cat}">${I.grid}분류/상황별 검색</button></div>`;
function home(){const rc=st.recent.map(by),L=homeList(),k=L.length?off%L.length:0,r=L[k];
  return hero()
   +`<section class="sec"><div class="sh"><h2>오늘의 추천</h2>${bubble('cf')}</div><p class="sub">${[tlab(),condTxt(),cf].filter(Boolean).join(' · ')} 기준</p>${r?`<div class="recw"><button class="rec" ${go_(r.d)}><span class="bdg">🍵 ${r.score<60?'참고':'찻상 추천'}${k?` · ${k+1}번째`:''}</span><span class="bd"><span aria-hidden="true">${r.d.e}</span><span><small>${r.d.cat}</small><b>${r.d.n}</b><small>궁합 ${r.score}점 · ${R.band(r.score)[0]}</small></span></span>${okList({...r,warn:r.warn.filter(t=>t[0]==="'")},1)}<span class="more">자세히 보기 ›</span></button>${L.length>1?'<button class="rnext" data-more="1" aria-label="다른 음료 보기">다른 음료 ›</button>':''}</div>`:'<div class="calm">조건에 맞는 음료가 없어요.</div>'}</section>`
   +mineCard()+(rc.length?`<section class="sec"><details class="rc"><summary><span class="ic">${I.clock}</span><span class="rt"><b>최근 본 음료</b><small>${rc.slice(0,3).map(d=>d.n).join(' · ')}</small></span><span class="sub">${rc.length} ›</span></summary><div class="chips">${rc.map(d=>`<button class="chip" ${go_(d)}>${d.n}</button>`).join('')}</div><div class="rcx"><button class="lk" data-clr="recent">모두 지우기</button></div></details></section>`
   :`<section class="sec"><div class="sh"><h2>이런 음료는 어때요?</h2></div><div class="chips">${['nokcha','americano','yuja','chamomile','hongcha','sparkling','bori','latte'].map(by).filter(d=>advise(R.evaluate(d,ctx()))).map(d=>`<button class="chip" ${go_(d)}>${d.n}</button>`).join('')}</div></section>`)}
/* 세 가지를 따로 보여 준다: 안전 기준 · 지금 상황 · 내 취향(마셔 본 뒤의 평가) */
const sitFit=r=>{let w=15,v=15*r.parts.time;if(now.sit.length){w+=40;v+=40*r.parts.sit}if(now.food.length){w+=15;v+=15*r.parts.food}return Math.round(v/w*100)};
const fitBox=r=>{const s=sitFit(r),fv=st.fb[r.d.id]||0;return `<div class="fits"><div><span>안전 기준</span><b class="${r.cap<60?'bad':r.cap<100?'cond':'great'}">${r.cap<100?'주의':'통과'}</b><small>${r.d.su>=3?'당이 많은 편':health()?'내 건강 정보':'카페인·시간'}</small></div><div><span>지금 상황</span><b class="${R.band(s)[1]}">${s}</b><small>${picks().length?'상황·시간':'시간·계절만'}</small></div><div><span>내 취향</span><b class="t">${fv>0?'👍':fv<0?'👎':'–'}</b><small>${fv>0?'좋았어요':fv<0?'추천에서 빼요':'평가 전'}</small></div></div>`};
function explain(r){const P=r.parts,n1=x=>String(Math.round(x*10)/10),lk=st.p.like.length+st.p.hate.length;
  const L=[['상황',R.W.sit,P.sit,now.sit.length?now.sit.map(k=>SIT.find(x=>x[0]===k)[2]).join(' · '):'고른 상황이 없어 중간 점수로 봤어요'],['맛과 취향',R.W.taste,P.taste,lk?'고른 맛 취향을 반영했어요':'좋아하는 맛을 고르면 반영돼요'],['음식 궁합',R.W.food,P.food,now.food.length?now.food.map(k=>FOOD.find(x=>x[0]===k)[2]).join(' · '):'함께 먹는 것을 고르면 반영돼요'],['계절과 시간',R.W.time,P.time,`${{hot:'더운 계절',cold:'추운 계절',mild:'선선한 계절'}[ctx().season]} · ${tlab()}`]];
  return `<details class="ex"${exOpen?' open':''}><summary>점수 자세히 보기</summary><div class="lay pp">${L.map(([n,w,v,t])=>`<div class="ppr"><div><b>${n}</b><span class="v">${n1(w*v)} / ${w}</span></div><span class="track z" aria-hidden="true"><i style="width:${v*100}%"></i></span><small>${t}</small></div>`).join('')}</div><p class="base">네 항목을 더해 반올림${r.d.su>=3?' · 당이 많아 3점 감점':''}${r.cap<100?` · 안전 기준에 주의가 있어 ${r.cap}점 상한 적용`:''}</p></details>`}
function mainCard(r,o){const d=r.d,hard=r.score===null,warn=reasons(r)[0][0]==='no',fv=st.fb[d.id]||0;
  const inner=`<span class="til" aria-hidden="true">${d.e}</span><span class="pt"><b>${d.n}</b><span class="tg"><span>${d.cat}</span><span>${d.caf?`카페인 약 ${d.caf}mg`:'무카페인'}</span></span>${o.open?'<span class="more">자세히 보기 ›</span>':''}</span>${ring(r,1)}`;
  return `<article class="pk${hard?' hard':''}" id="pk"><div class="pe">${o.eb}</div>${o.open?`<button class="pm" ${go_(d)}>${inner}</button>`:`<div class="pm">${inner}</div>`}
  <div class="wy"><h2>${hard?'왜 위험한가요?':warn?'조심할 점이 있어요':'왜 이 점수예요?'}</h2>${o.open?'':'<button class="lk" data-go="#/how">추천 원칙 ›</button>'}</div>
  ${hard?'':fitBox(r)}${okList(r,why||!o.open?9:3,why)}
  ${secret(r)?`<button class="lk whyb" data-why="1" aria-expanded="${why}">${why?'이유 가리기':'건강 관련 이유 보기 ›'}</button>`:''}
  ${st.p.al.length?'<p class="est">원재료를 꼭 확인하세요.</p>':''}<p class="est med">참고용 정보이며 의료기기가 아니에요.${health()?' 약이나 질환이 있으면 드시기 전에 의사·약사와 상담하세요.':''}</p>
  ${hard?'<button class="btn w" data-other="1">다른 음료 보기</button>':`<div class="btns"><button class="btn g" ${o.open?'data-unext="1"':'data-other="1"'}>다른 음료 보기</button><button class="btn g" data-share="${d.id}">공유하기</button></div>`}
  ${o.open||hard?'':`<div class="fb"><span>마셔 봤다면</span><button data-fb="${d.id}" data-v="1" aria-pressed="${fv>0}">좋았어요</button><button data-fb="${d.id}" data-v="-1" aria-pressed="${fv<0}">별로였어요</button></div>${explain(r)}`}</article>`}
/* 추천 다음 할 일: 마시는 법 · 준비물 · 맛 · 함께 먹을 것 · 알아 둘 것 */
function actBox(d){const b=d.brew,on=st.shelf.includes(d.id),fd=foods(d),box=(k,t,h)=>`<details class="act" data-act="${k}"${actOpen.has(k)?' open':''}><summary>${t}</summary>${h}</details>`;
  return `<section class="sec acts2"><div class="sh"><h2>마시기로 했다면</h2></div><div class="btns"><button class="btn g" data-shelf="${d.id}" aria-pressed="${on}">${on?'찻장에서 빼기':'찻장에 넣기'}</button><button class="btn" data-drank="${d.id}">마셨어요</button></div>
  ${box('how','🫖 맛있게 마시는 법',`<div class="brew"><div class="spec"><div class="a"><small>양</small><b>${b.amt}</b></div><div><small>온도</small><b>${b.t===null?'차게':b.t+'℃'}</b></div><div><small>시간</small><b>${b.s?dur(b.s):'바로'}</b></div></div><ol>${b.how.map(x=>`<li>${x}</li>`).join('')}</ol>${b.s&&b.s<=3600?`<div class="tmr"><output id="tm" aria-live="off">${mmss(b.s)}</output><button class="btn" id="tmb" data-s="${b.s}">타이머 시작</button></div><p class="nt">다른 화면을 봐도 계속 가요. 휴대폰 화면을 직접 끄면 알림이 늦을 수 있어요.</p>`:''}<p><b>🧊 차갑게</b> ${b.ice}</p><p><b>💡 비법</b> ${d.tip}</p></div>`)}
  ${on?'':box('buy','🛒 준비물과 장보기',`<ul><li><b>${b.amt}</b></li></ul>${st.shop.includes(d.id)?'<p>장보기 목록에 담겨 있어요. 내 찻장 탭에서 볼 수 있어요.</p>':`<button class="btn g w" data-shop="${d.id}">장보기에 담기</button>`}`)}
  ${box('taste','👅 맛',`<div class="taste">${TASTE.map((t,i)=>`<div><span>${t}</span><i style="--v:${d.taste[i]*20}%"></i><small>${['없음','약함','약함','보통','강함','강함'][d.taste[i]]}</small></div>`).join('')}</div>`)}
  ${fd.length?box('food','🍪 함께하면 좋은 것',`<ul>${fd.map(([k,e,l])=>`<li>${e} ${l}</li>`).join('')}</ul>`):''}
  ${box('facts','📚 알아 두면 좋아요',`<ul class="fct">${d.facts.map(f=>`<li><span class="ev ${f[1]}">${f[1]==='r'?'연구':'전통'}</span>${f[0]}${link(f[2])}</li>`).join('')}<li><span class="ev">카페인</span>${d.caf?`${d.ml}ml 한 잔에 약 ${d.caf}mg${d.cs==='est'?'(추정)':''}. 제품과 우리는 법에 따라 달라요.`:'원래 들어 있지 않아요.'}${link(d.caf?d.cs:'')}</li>${d.su>=2?'<li><span class="ev">당류</span>단맛을 넣는 음료라 당이 많은 편이에요.</li>':''}</ul>`)}</section>`}
const foods=d=>FOOD.filter(([k])=>(d.food[k]||0)>=2).sort((x,y)=>d.food[y[0]]-d.food[x[0]]);
function betterRows(r){const d=r.d,L=picksBest(),used=new Set([d.id]),out=[],add=(eb,x)=>{if(x&&x.score!==null&&!used.has(x.d.id)&&(r.score===null||x.score>r.score)){used.add(x.d.id);out.push(row(x,eb))}},ok=x=>!used.has(x.d.id);
  const a=R.evaluate(by(d.alt),ctx());if(st.fb[d.alt]!==-1)add('비슷하게 즐기려면',a);add(`같은 ${d.cat} 중에`,L.find(x=>ok(x)&&x.d.cat===d.cat));if(d.caf>=20)add('카페인이 적은',L.find(x=>ok(x)&&x.d.caf<20));add('지금 가장 잘 맞는',L.find(ok));
  return out.length?`<section class="sec"><div class="sh"><h2>더 잘 맞는 음료</h2></div>${out.slice(0,3).join('')}</section>`:''}
function sitView(){const P=picks(),ks=foc?[foc]:P.map(x=>x.k),all=R.rank(D,ctx(),seed()),base=picksBest(),good=base.filter(r=>r.score>=60),f0=ks.length?good.filter(r=>fits(r.d,ks)):[],fit=f0.length>0,src=fit?f0:good.length?good:base,a=R.mix(src,6,3),recs=a.concat(src.filter(r=>!a.includes(r))).slice(0,15),n=recs.length,i=uo%n,r=recs[i],what=foc?P.find(x=>x.k===foc).n:P.map(x=>x.n).join('·'),fd=r&&foods(r.d)[0];
  const ws=all.filter(x=>x.score===null||x.cap<60).sort((x,y)=>(x.score!==null)-(y.score!==null)||y.parts.sit-x.parts.sit).slice(0,10),alt=x=>{const y=R.evaluate(by(x.d.alt),ctx()),z=advise(y)&&y.score>=60?y:base.find(b=>b.d.cat===x.d.cat&&b.score>=60)||base[0];return z?`대신 <b>${z.d.n}</b> (${z.score}점)`:''};
  return top('내 상황 먼저')+`<div class="h1r"><h1>지금 어떠세요?</h1>${bubble('time')}</div><p class="sub">고르는 대로 추천이 바로 바뀌어요.</p><section class="mine" aria-label="지금 상황">${askSit()}${condPick(1)}</section>${banners()}
  ${ws.length?rail('warns','지금 피할 음료',`${ws.length}개 · 옆으로 넘겨 보세요`,ws.map(x=>mini(x,{alt:alt(x),neg:1})).join('')):P.length?'<div class="calm" style="margin-top:14px">등록된 기준으로는 지금 꼭 피할 음료를 찾지 못했어요.</div>':''}
  <div class="sh" style="margin-top:20px"><h2>지금 잘 맞는 한 잔</h2>${P.length>1?bubble('foc'):''}</div><p class="sub" style="margin:-4px 0 10px">${!P.length?(now.fine?'내 건강 정보와 시간에 맞춰 골랐어요.':'상황을 고르면 그 상황에 어울리는 음료를 보여 드려요.'):fit?`내 건강 정보를 먼저 보고, <b>${what}</b>에 어울리는 음료를 골랐어요.`:`<b>${what}</b>에 맞는 음료를 찾지 못해, 지금 시간에 맞는 음료를 보여 드려요.`}</p>
  ${r?mainCard(r,{open:1,eb:`${fit?what+'에 어울림':'지금은 이 한 잔'}${i?` · ${i+1}위`:''}`}):'<div class="calm">지금 건강 정보로는 안심하고 권할 음료를 찾지 못했어요.</div>'}
  ${n>1?rail('recs',fit&&(foc||P.length===1)?`${what}에 어울리는 음료`:fit?'상황에 어울리는 음료':'지금의 추천',`${n}개 · 옆으로 넘겨 보세요`,recs.map((x,j)=>mini(x,{eb:`${j+1}위`})).join('')):''}
  ${fd?`<p class="sub" style="margin-top:16px">곁들일 것: <b style="color:var(--ink)">${fd[2]}</b></p>`:''}`}
/* 내 찻장: 차 칸과 커피·음료 칸 */
const zoneOf=d=>['차','전통차','허브차'].includes(d.cat)?'t':'c',ZN=[['t','차','🍵'],['c','커피·음료','☕']];
const inZ=z=>st.shelf.map(by).filter(d=>zoneOf(d)===z);
/* 향 좋은 기간이 며칠 남았는지. 개봉 전이거나 기준이 없는 분류면 null */
const left=d=>{const k=st.open[d.id],f=R.FRESH[d.cat];return k&&f?f-R.daysSince(k,Date.now()):null};
const fresh_=d=>{const k=st.open[d.id],l=left(d);return !k?['','개봉 전']:l===null?['',`개봉 ${R.daysSince(k,Date.now())}일째`]:l<=0?['over','향 약해짐']:[l<=7?'soon':'',`향 D-${l}`]};
const expList=()=>!st.exp.on?[]:st.shelf.map(by).filter(d=>left(d)!==null&&left(d)<=st.exp.days).sort((a,b)=>left(a)-left(b));
const shopBox=()=>st.shop.length?`<section class="sec shop"><div class="sh"><h2>장보기 목록</h2><small>${st.shop.length}개</small></div><ul>${st.shop.map(by).map(d=>`<li><b>${d.n}</b>${R.evaluate(d,ctx()).score===null?'<span class="al">위험</span>':''}<button class="btn g" data-bought="${d.id}">샀어요</button><button class="rm" data-shopx="${d.id}" aria-label="${d.n} 빼기">×</button></li>`).join('')}</ul></section>`:'';
/* 주의가 있어 추천에서 뺀 찻장 음료: 말없이 빠지지 않게 개수와 이유를 보여 준다 */
const heldBox=L=>L.length?`<details class="care held"><summary>주의가 있어 추천에서 뺀 음료 ${L.length}개 보기</summary>${L.map(r=>row(r)).join('')}</details>`:'';
function shelfView(){const mine=R.rank(st.shelf.map(by),ctx(),seed()),n=mine.length,old=st.shelf.map(by).filter(d=>left(d)!==null&&left(d)<=0),items=inZ(fview).sort((a,b)=>(left(a)??9999)-(left(b)??9999)),near=n?picksBest().filter(r=>r.score>=70&&!st.shelf.includes(r.d.id)&&(!picks().length||fits(r.d,picks().map(x=>x.k)))):[];
  return top('내 찻장')+`<div class="h1r"><h1>${n?`${n}가지 있어요`:'찻장이 비어 있어요'}</h1>${n?bubble('time'):''}</div><p class="sub">${n?'지금 상태에 맞춰 마시기 좋은 순서로 골라 드려요.':'집에 있는 차와 커피를 넣으면 그중에서 점수 순으로 골라 드려요.'}</p>
  <div class="fzs">${ZN.map(([k,l,e])=>`<button class="fz" data-fview="${k}" aria-expanded="${fview===k}"><span aria-hidden="true">${e}</span><b>${l}</b><em>${inZ(k).length}</em><i aria-hidden="true">${fview===k?'▲':'▼'}</i></button>`).join('')}</div><div class="btns fadds">${ZN.map(([k,l])=>`<button class="btn" data-add="${k}">+ ${l} 추가</button>`).join('')}</div>
  ${old.length?`<button class="fover" data-fover="${zoneOf(old[0])}">⚠️ 향이 약해졌을 수 있는 것 ${old.length}개 (${old.slice(0,2).map(d=>d.n).join(', ')}${old.length>2?' 등':''}) · 눌러서 확인</button>`:''}
  ${fview?`<div class="fbox">${items.length?`<ul class="items">${items.map(d=>{const [c,t]=fresh_(d);return `<li><div><span class="in">${d.n}</span><span class="ty">${d.cat}</span></div><span class="dday ${c}">${t}</span><button class="rm" data-frm="${d.id}" aria-label="${d.n} 빼기">×</button><label>개봉일 <input type="date" data-od="${d.id}" value="${st.open[d.id]||''}" max="${R.dayKey(Date.now())}"></label></li>`}).join('')}</ul><p class="nt">향이 좋은 기간은 앱에서 정한 일반적인 기준이에요. 먹어도 되는 기한은 포장지의 날짜를 따르세요.</p>`:`<p class="nt">${ZN.find(x=>x[0]===fview)[1]} 칸이 비어 있어요.</p>`}</div>`:''}${shopBox()}
  ${n?statePill()+banners()+(mine.some(advise)?rail('cook','지금 마실 수 있는 음료',`${mine.filter(advise).length}개 · 점수 순`,mine.filter(advise).map((r,i)=>mini(r,{eb:`${i+1}위`})).join('')):'<div class="calm" style="margin-top:14px">지금은 찻장에 마음 편히 권할 음료가 없어요. 아래에서 이유를 확인해 보세요.</div>')+heldBox(mine.filter(r=>!advise(r))):''}
  ${near.length?`<section class="sec"><div class="sh"><h2>하나 더 있으면</h2><small>찻장에 없는 추천 음료</small></div><ul class="near">${R.mix(near,5,1).map(r=>`<li><button ${go_(r.d)}><b>${r.d.n}</b><span>${r.score}점</span></button><p>${esc(reasons(r)[0][2])}</p>${st.shop.includes(r.d.id)?'<p>장보기에 담았어요</p>':`<button class="lk" data-shop="${r.d.id}">장보기에 담기</button>`}</li>`).join('')}</ul></section>`:''}`}
/* 분류·상황 → 세부 분류 → 음료 */
const SUBR={'차':[['밀크티·라떼',/밀크티|라떼|버블|차이/],['녹차·말차',/녹차|말차|호지|센차|옥로|용정/],['홍차',/홍차|얼그레이|다즐링|아쌈|실론|랍상|아이스티/],['우롱·백차·보이차',/./]],
 '전통차':[['곡물·콩차',/보리|옥수수|메밀|현미|결명자|율무|미숫|검은콩|숭늉/],['과일·열매차',/대추|유자|오미자|모과|매실|배숙|호박/],['뿌리·한방차',/생강|쌍화|삼차|구기자|도라지|우엉|돼지감자|둥굴레|계피|제호|헛개/],['꽃·잎차',/연잎|국화|쑥|감잎|민들레/],['그 밖에',/./]],
 '허브차':[['상쾌한 허브',/민트|레몬|로즈마리/],['꽃차',/캐모마일|라벤더|린덴|장미|엘더|히비스커스|에키네시아|버터플라이/],['그 밖에',/./]],
 '커피':[['디카페인',/디카페인/],['우유 넣은 커피',/라떼|카푸|플랫|마키|카페모카|아인|믹스|프라페|달고나/],['블랙커피',/아메리카노|에스프레소|드립|콜드|프렌치|모카포트|인스턴트|리스트레토|헤이즐넛/],['그 밖에',/./]],
 '탄산':[['에이드',/에이드/],['탄산음료',/콜라|사이다|우유탄산|소다|진저|토닉|에너지/],['탄산수·발효',/./]],
 '우유·주스':[['주스·스무디',/주스|스무디|녹즙|레몬수|코코넛/],['우유·라떼',/우유|라떼|라씨|코코아/],['그 밖에',/./]]};
const tileL=k=>tab==='cat'?D.filter(d=>d.cat===k):D.filter(d=>(d.sit[k]||0)>=2);
function subsOf(k){const L=tileL(k),g=new Map();if(tab==='sit')for(const [c] of CATS)g.set(c,L.filter(d=>d.cat===c));else{for(const [n] of SUBR[k])g.set(n,[]);for(const d of L)g.get(SUBR[k].find(x=>x[1].test(d.n))[0]).push(d)}return [...g].filter(x=>x[1].length)}
function catView(){const defs=tab==='cat'?CATS.map(([n,e])=>[n,e,n]):SIT;return hero({back:1,cat:1})+`<div class="cats" id="cats"><div class="sh" style="margin:0"><h2>${tab==='cat'?'분류로':'상황으로'} 고르기</h2><small>음료 ${D.length}종</small></div>
  <div class="pseg"><button data-tab="cat" aria-pressed="${tab==='cat'}">분류</button><button data-tab="sit" aria-pressed="${tab==='sit'}">상황</button></div>
  <div class="pgrid">${defs.map(([k,e,n])=>`<button class="ptile" data-tile="${k}" aria-expanded="false" aria-haspopup="dialog"><span aria-hidden="true">${e}</span><b>${n}</b><small>${tileL(k).length}</small></button>`).join('')}</div><p class="nt" style="text-align:center">${tab==='cat'?'분류를':'상황을'} 누르면 말풍선에서 음료를 고를 수 있어요</p></div>`}
function closeTip(){const t=document.querySelector('.ptip');if(!t)return;t.remove();document.querySelectorAll('.ptile').forEach(b=>b.setAttribute('aria-expanded','false'));$('#cats').style.marginBottom=''}
function tipHTML(k,sub){const x=(tab==='cat'?CATS:SIT).find(c=>c[0]===k),nm=x[2]||x[0],L=tileL(k),S=subsOf(k);
  if(sub==null&&S.length>1)return `<div class="pth"><b>${x[1]} ${nm}</b><small>${L.length}종</small></div><div class="ptl">${S.map(([n,v])=>`<button data-ps="${n}"><span>${n}</span><small>${v.length} ›</small></button>`).join('')}<button data-ps=""><span>전체 보기</span><small>${L.length} ›</small></button></div>`;
  const F=R.rank(sub?S.find(s=>s[0]===sub)[1]:L,ctx(tab==='sit'?{sit:[k],food:[]}:{}),seed());
  return `${S.length>1?`<button class="ptb" data-psb="1">‹ ${nm}</button>`:''}<div class="pth"><b>${sub||(S.length>1?'전체':`${x[1]} ${nm}`)}</b><small>${F.length}종</small></div><div class="ptl">${F.map(r=>`<button ${go_(r.d)}><span>${r.d.n}</span>${r.score===null?'<em class="rk">위험</em>':''}</button>`).join('')}</div>`}
function roomTip(t){const box=$('#cats'),over=t.offsetTop+t.offsetHeight-box.offsetHeight;box.style.marginBottom=over>0?over+16+'px':'';const y=t.getBoundingClientRect().bottom-(innerHeight-96);if(y>0)scrollBy({top:y,behavior:'smooth'})}
function openTip(btn){const was=btn.getAttribute('aria-expanded')==='true';closeTip();if(was)return;btn.setAttribute('aria-expanded','true');const k=btn.dataset.tile;
  const box=$('#cats'),t=document.createElement('div');t.className='ptip';t.dataset.key=k;t.innerHTML=tipHTML(k,null);box.appendChild(t);
  const p=box.getBoundingClientRect(),b=btn.getBoundingClientRect(),cx=b.left-p.left+b.width/2,w=Math.min(300,p.width-12),l=Math.max(5,Math.min(p.width-w-7,cx-w/2));t.style.cssText=`width:${w}px;left:${l}px;top:${b.bottom-p.top+6}px;--ax:${Math.max(18,Math.min(w-18,cx-l))}px`;
  roomTip(t)}
const mmss=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
const dur=s=>s>=3600?`${s/3600}시간`:s>=60?`${Math.floor(s/60)}분${s%60?` ${s%60}초`:''}`:`${s}초`;
function link(k){const s=SRC[k];return s?`<br><a href="${s[1]}" target="_blank" rel="noopener">출처: ${s[0]} ↗</a>`:''}
function drink(d){
  const r=R.evaluate(d,ctx()),P=picks(),rk=from&&from!==d.id?homeList().findIndex(x=>x.d.id===d.id)+1:0,recs=full?picksBest().slice(0,20):[];
  return hero({back:1,v:d.n})+mineCard(1)+(note?`<p class="nt">${esc(note)}</p>`:'')+banners()+mainCard(r,{eb:`오늘 ${tlab()}에 마신다면${rk?` · 추천 ${rk}위`:''}${condSet()?'':'<span class="nc">상황 미반영</span>'}`})+`
  ${r.score===null?'':actBox(d)}${betterRows(r)}
  <button class="btn g w" data-full="1" aria-expanded="${full}">${full?'추천 순위 접기':'오늘의 추천 순위 보기 (20)'}</button>${full?`<div style="margin-top:10px">${recs.map((x,i)=>row(x,`${i+1}위`)).join('')}</div>`:''}`}
const prof=()=>bar('내 건강 정보')+`<div class="panel"><h2>알레르기</h2><p>검색해서 고르거나 직접 넣어 주세요. 든 음료는 점수 없이 '위험'으로 표시돼요. 없으면 '없어요'를 눌러 확인해 주세요.</p>${pkr('al','p-al')}</div>
  <div class="panel"><h2>복용 중인 약</h2><p>약 봉투나 처방전에 적힌 이름으로 찾아 주세요. 성분을 모르면 '성분 모름'을 검색해 고르세요. 목록에 없으면 직접 넣을 수 있어요.</p>${pkr('med','p-med')}</div>
  <div class="panel"><h2>질환</h2><p>있는 것을 모두 검색해서 골라 주세요. 안전 기준에 반영돼요.</p>${pkr('cond','p-cond')}</div>
  <div class="panel"><h2>그 밖에</h2><p>임신·수유 중이거나 어린이·청소년이면 카페인 기준이 달라져요.</p>${bubble('etc','p-etc','l')}</div>
  <div class="panel"><h2>맛 취향</h2><p>좋아하는 맛은 점수를 올리고, 싫어하는 맛은 내려요.</p><h3>좋아하는 맛</h3>${chips(LISTS.like,st.p.like,'p.like')}<h3>싫어하는 맛</h3>${chips(LISTS.hate,st.p.hate,'p.hate')}</div>
  <div class="panel"><h2>내 정보 지우기</h2><p>건강 정보는 이 기기의 브라우저에만 저장되고 어디로도 보내지 않아요. 지우면 건강 정보와 맛 취향, 내 평가, 최근 본 음료가 사라져요. 찻장과 마신 기록은 남아요.</p><button class="go" id="reset">내 정보 모두 지우기</button></div>
  <div class="done"><button class="btn w" data-done="1">완료</button></div>`;
/* 마신 기록 */
let sel=null;
const WD='일월화수목금토',hm=t=>{const d=new Date(t);return `${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`};
function logView(){
  const tk=R.dayKey(Date.now()),days=[...Array(7)].map((_,i)=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-6+i);const k=R.dayKey(d);return{k,w:k===tk?'오늘':WD[d.getDay()],md:`${d.getMonth()+1}월 ${d.getDate()}일`,v:mgOf(dayLog(k))}}),cur=days.find(x=>x.k===sel)||days[6],L=dayLog(cur.k).slice().sort((a,b)=>b.t-a.t),l=limit(),mx=Math.max(l||0,...days.map(x=>x.v),100)*1.2;
  const cnt={};st.log.filter(x=>x.t>Date.now()-30*864e5).forEach(x=>cnt[x.i]=(cnt[x.i]||0)+1);const tops=Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,3);
  return bar('마신 기록')+`<div class="panel" style="margin-top:0"><h2>오늘 카페인</h2><div class="big">${mgOf(today())}<small>mg</small></div>${meter()}
  ${st.p.etc.includes('teen')?`<label class="kg">몸무게 <input type="number" id="kg" inputmode="decimal" min="5" max="200" value="${st.kg||''}"> kg</label>`:''}</div>
  <section class="sec"><div class="sh"><h2>최근 7일 카페인</h2><small>막대를 누르면 그날 기록이 보여요</small></div><div class="bars">${l?`<div class="lim" style="bottom:calc(26px*var(--fs) + (100% - 26px*var(--fs))*${l/mx})"><span>권고량 ${l}mg</span></div>`:''}${days.map(x=>`<button data-day="${x.k}" aria-pressed="${x.k===cur.k}" aria-label="${x.md} 카페인 ${x.v}mg"><span class="col">${x.k===cur.k?`<b style="bottom:${x.v/mx*100}%">${x.v}</b>`:''}<i style="height:${x.v/mx*100}%"></i></span><small>${x.w}</small></button>`).join('')}</div></section>
  <section class="sec"><div class="sh"><h2>${cur.k===tk?'오늘':cur.md} 마신 것</h2><small>${cur.v}mg</small></div>${L.length?`<div class="grid">${L.map(x=>{const d=by(x.i);return `<div class="lg"><span class="ic" aria-hidden="true">${d.e}</span><span class="rt"><b>${d.n}</b><small>${hm(x.t)} · ${d.caf?Math.round(d.caf*x.c)+'mg':'무카페인'}</small></span><span class="stp2"><button data-cup="-" data-t="${x.t}" aria-label="${d.n} 반 잔 줄이기"${x.c<=.5?' disabled':''}>−</button><b>${x.c}잔</b><button data-cup="+" data-t="${x.t}" aria-label="${d.n} 반 잔 늘리기"${x.c>=3?' disabled':''}>＋</button></span><button class="rm" data-del="${x.t}" aria-label="${d.n} 기록 지우기">×</button></div>`}).join('')}</div>`:`<p class="calm">기록이 없어요. 음료 화면에서 '마셨어요'를 누르면 여기에 모여요.</p>`}</section>
  ${tops.length?`<section class="sec"><div class="sh"><h2>최근 30일 자주 마신 것</h2></div><div class="chips">${tops.map(([i,n])=>`<button class="chip" data-go="#/d/${i}"><span class="e" aria-hidden="true">${by(i).e}</span>${by(i).n} ${n}번</button>`).join('')}</div></section>`:''}<p class="nt">카페인은 음료마다 정한 한 잔 양으로 계산한 어림값이에요. 권고량은 식품의약품안전처 기준이고, 기록은 ${KEEP}일 동안 이 휴대폰에만 남아요.</p>`}
/* 백업: 파일에는 건강 정보가 들어가므로 화면에서 알린다 */
let bk=null;
const bkInfo=o=>`건강 정보와 취향 ${Object.values(o.p).filter(Array.isArray).flat().length}가지 · 찻장 ${o.shelf.length}가지 · 마신 기록 ${o.log.length}개 · 평가 ${Object.keys(o.fb).length}개`;
async function bkSave(){const {now:_,...data}=st,name=`오늘찻상-백업-${R.dayKey(Date.now())}.json`,f=new File([JSON.stringify({app:'oneul-chatsang',v:1,saved:new Date().toISOString(),data})],name,{type:'application/json'});
  try{if(/iPhone|iPad/.test(navigator.userAgent)&&navigator.canShare&&navigator.canShare({files:[f]}))return await navigator.share({files:[f]})}catch(e){if(e.name==='AbortError')return}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);toast('백업 파일을 저장했어요')}
async function bkRead(f){try{if(f.size>2e6)throw 0;const o=JSON.parse(await f.text());if(!o||o.app!=='oneul-chatsang'||!o.data)throw 0;bk=clean(o.data);setOpen='data';render()}catch(e){bk=null;toast('오늘찻상 백업 파일이 아니에요')}}
let wipeK='';
const wipeBtn=(k,l)=>`<button class="btn g w" data-wipe="${k}">${wipeK===k?'한 번 더 누르면 지워요':l}</button>`;
const setRow=(h,e,t,d)=>`<button class="row" data-go="${h}"><span class="ic" aria-hidden="true">${e}</span><span class="rt"><b>${t}</b><small>${d}</small></span><em>›</em></button>`;
const SPOP={style:()=>`${[['style','색 테마'],['bright','밝기'],['fs','글자 크기']].map(([k,l])=>`<div class="slr"><b>${l}</b>${bubble(k)}</div>`).join('')}<p style="margin-top:12px">고르는 즉시 앱 전체에 적용돼요.</p>`,
 data:()=>`<p>앱 버전 ${APP_VERSION} · 음료 ${D.length}종</p><p class="sl">백업 · 복원</p><p>모든 정보는 <b>이 휴대폰에만</b> 저장돼요. 폰을 바꾸거나 앱을 다시 설치하기 전에 백업 파일을 저장해 두세요.</p><p>백업 파일에는 <b>알레르기·약 정보가 그대로</b> 들어 있어요. 다른 사람에게 보내지 마세요.</p><button class="btn w" id="bksave">전체 백업 파일 저장</button><button class="btn g w" id="bkopen">백업 파일 불러오기</button><input type="file" id="bkf" accept=".json,application/json" hidden>
  ${bk?`<div class="bkq" role="alert"><p><b>지금 정보를 이 백업으로 바꿀까요?</b></p><p>${bkInfo(bk)}</p><p>지금 저장된 정보는 사라져요.</p><div class="btns"><button class="btn g" id="bkno">취소</button><button class="btn" id="bkyes">바꾸기</button></div></div>`:''}
  <p class="sl">정리</p>${wipeBtn('recent','최근 본 음료 지우기')}${wipeBtn('fb','내 음료 평가 지우기')}${wipeBtn('log','마신 기록 지우기')}${wipeBtn('shelf','찻장 비우기')}${wipeBtn('all','모든 정보 지우기')}<p style="margin-top:8px">모든 정보 지우기는 건강 정보와 화면 설정까지 지워요.</p>`,
 exp:()=>`<p>앱을 열 때 하루 한 번 알려 드리고, 내 찻장 탭에 개수를 표시해요. 앱을 닫아 둔 동안에는 알림이 가지 않아요.</p><div class="seg">${[['1','켜기'],['0','끄기']].map(([k,l])=>`<button data-expon="${k}" aria-selected="${st.exp.on===(k==='1')}">${l}</button>`).join('')}</div>${st.exp.on?`<p class="sl">며칠 전부터</p><div class="seg">${[3,7,14].map(n=>`<button data-expd="${n}" aria-selected="${st.exp.days===n}">${n}일</button>`).join('')}</div>`:''}`,
 tips:()=>`<ul class="tips">${[['초성만 입력','ㅇㄱㄹㅇ → 얼그레이, ㄴㅊ → 녹차'],['일부 글자만 입력','라떼 → 카페라떼와 고구마라떼가 모두 나와요'],['상황으로 찾기','졸림, 해장, 갈증처럼 적으면 상황에 맞는 음료를 보여 줘요'],['말로 찾기','음성 검색을 누르고 음료 이름만 말해 주세요']].map(([t,d])=>`<li><b>${t}</b><small>${d}</small></li>`).join('')}</ul>`};
const popRow=(k,e,t,d)=>`<button class="row" data-pop="${k}" aria-expanded="${setOpen===k}"><span class="ic" aria-hidden="true">${e}</span><span class="rt"><b>${t}</b><small>${d}</small></span><em>›</em></button>${setOpen===k?`<div class="spop" id="spop">${SPOP[k]()}</div>`:''}`;
const lab_=k=>UIS[k].find(x=>x[0]===st[k])[1];
const setv=()=>bar('설정',1)+setRow('#/prof','🩺','내 건강 정보',missG().length?'알레르기·약·맛 취향 입력':'입력한 정보 조회·수정')+setRow('#/priv','🔒','개인정보처리방침','건강 정보는 휴대폰 안에만 저장돼요')+setRow('#/about','🛟','안전 안내와 출처','의료 안내 · 응급 연락처 · 자료 출처')+setRow('#/howto','📖','앱 사용법','화면 사진으로 보는 기능 안내')+setRow('#/how','⚖️','추천 원칙','점수를 정하는 다섯 원칙')+popRow('style','🎨','화면 스타일',`${lab_('style')} · ${lab_('bright')}`)+popRow('data','💾','데이터',`백업·복원 · 앱 버전 ${APP_VERSION}`)+popRow('tips','💡','검색 팁','초성 · 일부 글자 · 상황')+popRow('exp','⏰','개봉 알림',st.exp.on?`켜짐 · 향 좋은 기간 ${st.exp.days}일 전부터`:'꺼짐')+setRow('#/log','📒','마신 기록',`오늘 카페인 ${mgOf(today())}mg`);
/* 앱 사용법: 사진은 tests/tools/howto.js로 만든다 */
const HOWTO=[['food','차 먼저 — 마시고 싶은 음료 점수 보기',[['01-home','① 음료를 검색하거나 ② 추천 음료를 눌러요. ③ 지금 상황과 ④ 시간도 골라 주세요'],['02-result','점수와 이유가 나와요. ① 다른 음료 보기 ② 공유하기 ③ 추천 원칙']],'점수 자세히 보기를 누르면 항목마다 몇 점인지 볼 수 있어요. 건강과 관련된 이유는 눌러야 보여요.'],
 ['how','맛있게 마시는 법',[['03-brew','① 양·온도·시간을 보고 ② 타이머로 우려요. 마신 뒤 ③ 마셨어요를 누르면 카페인이 기록돼요']],'맛, 함께하면 좋은 것, 알아 둘 점은 제목을 누르면 펼쳐져요.'],
 ['cat','분류/상황별로 찾기',[['04-cat','① 음료 종류나 ② 졸림·비 오는 날 같은 상황으로 골라요']],'마시고 싶은 음료가 떠오르지 않을 때 편해요.'],
 ['user','내 상황 먼저 — 지금 상황으로 추천받기',[['05-sit','① 시간과 ② 상황을 고르면 추천이 바로 바뀌어요'],['06-prof','알레르기·약·질환은 설정의 내 건강 정보에서 ① 검색하고 ② 골라요']],'지금 피할 음료도 함께 보여 드려요. 고른 상황은 하루가 지나면 지워져요.'],
 ['shelf','내 찻장 — 집에 있는 것 중에 고르기',[['07-shelf','① 칸을 누르면 든 것이 보이고, 마실 수 있는 음료를 점수 순으로 보여 줘요'],['08-add','① 칸을 고르고 ② 음료를 넣어요']],'개봉일을 넣으면 향이 좋은 기간을 알려 드려요. 설정의 개봉 알림에서 바꿀 수 있어요.'],
 ['set','공유 · 설정',[['09-share','그림 카드에 건강 정보와 상황은 넣지 않아요'],['10-set','마신 기록, 화면 스타일, 데이터(백업·복원), 검색 팁']],'']];
const howto=()=>bar('앱 사용법')+`<p class="sub" style="margin:0 0 10px">화면 사진의 빨간 번호를 따라 해 보세요. 사진을 누르면 크게 볼 수 있어요.</p>
  <div class="chips hs hnav" id="hsh">${HOWTO.map(([k,t])=>`<button class="chip" data-j="${k}">${t.split(' — ')[0]}</button>`).join('')}</div>
  ${HOWTO.map(([k,t,F,tip],i)=>`<section class="ht" id="ht-${k}"><h2><span>${i+1}</span>${t}</h2><div class="hf${F.length>1?'':' one'}">${F.map(([f,c])=>`<figure><button data-zoom="howto/${f}.webp" aria-label="크게 보기"><img src="howto/${f}.webp" alt="${c}" width="540" height="1169" loading="lazy"></button><figcaption>${c}</figcaption></figure>`).join('')}</div>${tip?`<p>${tip}</p>`:''}</section>`).join('')}
  <section class="ht"><h2><span>✓</span>알아 두면 좋은 것</h2><ul><li>점수는 참고용이에요. 약이나 질환이 있으면 의사·약사와 상담하세요.</li><li>알레르기가 있으면 추천 음료도 원재료를 꼭 확인하세요. 모든 위험을 가려낼 수는 없어요.</li><li>휴대폰의 뒤로 가기를 누르면 언제나 직전 화면으로 돌아가요.</li><li>입력한 정보는 모두 이 휴대폰에만 저장돼요.</li></ul></section>`;
const how=()=>bar('추천 원칙')+`<div class="ph"><span class="eb">추천 원칙</span><h2>음료와 내 상황을 맞추는 다섯 원칙</h2><p class="sub">점수가 어떻게 정해지는지 알려 드려요</p></div><div class="panel"><div class="legend">${[['great',`85점 이상 · ${R.band(90)[0]}`],['good',`70~84점 · ${R.band(75)[0]}`],['cond',`50~69점 · ${R.band(55)[0]}`],['bad',`50점 미만 · ${R.band(30)[0]}`],['bad','위험 · 점수 없이 표시']].map(([c,l])=>`<span><i style="background:var(--${c})"></i>${l}</span>`).join('')}</div>
  <p>네 항목을 더해 100점 만점으로 정하고, 안전 기준에 걸리면 점수에 상한을 둬요. 고르지 않은 항목은 중간 점수로 봐요.</p><p>결과 화면에서는 <b>안전 기준</b>과 <b>지금 상황</b>(상황·음식·시간)을 따로 보여 드려요. <b>내 취향</b>(좋았어요·별로였어요)은 점수에 넣지 않아요. 점수가 같을 때 좋아한 음료를 앞에 두고, 별로였던 음료는 추천에서 빼는 데만 써요.</p></div>
  <div class="panel"><h2>오늘의 추천 순서</h2><p>“전체 음료”에서는 차·전통차·허브차·커피·탄산·우유·주스를 하나씩 차례로 보여드려요. 점수가 가장 높은 분류부터 시작해요. “안전 먼저” 주의가 붙는 음료는 추천하지 않아서, 건강 정보나 시간에 따라 빠지는 분류가 있을 수 있어요. 인삼차·홍삼차·쌍화차·율무차와 에너지음료는 몸 상태에 따라 조심할 점이 많아 먼저 권하지 않아요. 분류를 고르면 그 안에서 점수가 높은 순서예요.</p></div>
  <div class="panel"><h2>추천 다섯 원칙</h2><ol class="prin">${[['안전 먼저','점수 상한','알레르기 성분이 들었거나 약과 크게 부딪히면 점수를 매기지 않고 “위험”으로 표시해요. 그보다 가벼운 주의는 다른 점이 좋아도 정해 둔 점수를 넘지 못해요.'],['상황','40점','졸림, 휴식, 감기 기운처럼 지금 고른 상황에 어울리는지 봐요.'],['맛과 취향','30점','내 건강 정보에서 고른 좋아하는 맛과 싫어하는 맛을 봐요.'],['음식 궁합','15점','케이크, 떡, 기름진 음식처럼 함께 먹는 것과 어울리는지 봐요.'],['계절과 시간','15점','더운 날과 추운 날, 아침과 밤에 어울리는지 봐요. 당이 많은 음료는 3점을 빼요.']].map(([n,p,t])=>`<li><b>${n}</b><small>${p}</small><p>${t}</p></li>`).join('')}</ol></div>
  <div class="panel"><h2>'연구'와 '전통' 표시</h2><p>'연구'는 사람을 대상으로 한 연구나 공공기관 자료가 있다는 뜻이고, 효과를 보장하지는 않아요. '전통'은 예부터 그렇게 마셔 왔다는 뜻이에요. 맛, 우리는 법, 어울림은 일반적인 방법을 앱에서 정리한 것이라 포장지 안내가 다르면 그쪽을 따르세요.</p></div><div class="panel"><h2>하루 카페인 권고량</h2><p>성인 400mg 이하, 임신부 300mg 이하, 어린이·청소년은 체중 1kg당 2.5mg 이하예요. (식품의약품안전처)</p></div>`;
const about=()=>bar('안전 안내와 출처')+`<div class="panel"><h2>의료기기가 아니에요</h2><p>오늘찻상은 의료기기가 아니며 질병의 진단, 치료, 예방을 목적으로 하지 않아요. 앱을 보고 드시던 약을 끊거나 바꾸지 마세요.</p></div><div class="panel"><h2>급할 때</h2><p>숨쉬기 어렵거나 얼굴이 붓는 등 심한 반응이 있으면 바로 119에 연락하세요.</p></div><div class="panel"><h2>점수의 한계</h2><p>모든 알레르기와 약을 가려낼 수는 없어요. 원재료를 확인하고, 약을 드시거나 질환이 있으면 의사·약사와 상담하세요. 돌이 안 된 아기에게는 꿀이 든 음료를 주지 마세요.</p></div><div class="panel"><h2>자료 출처</h2><ul class="src">${Object.values(SRC).map(s=>`<li><a href="${s[1]}" target="_blank" rel="noopener">${s[0]} ↗</a></li>`).join('')}</ul></div>`;
/* 개인정보처리방침: 스토어용 페이지(privacy.html) 내용을 그대로 읽어 온다 */
let pvH='';
function priv(){if(!pvH)fetch('privacy.html').then(r=>r.text()).then(t=>{const m=new DOMParser().parseFromString(t,'text/html').querySelector('main');m.querySelector('h1').remove();m.querySelector('p').remove();pvH=m.innerHTML;if(route()==='#/priv')render()}).catch(()=>{const p=$('#pv');if(p)p.innerHTML='<p><a class="lk" href="privacy.html">개인정보처리방침 열기</a></p>'});return bar('개인정보처리방침')+`<div class="pv" id="pv">${pvH}</div>`}

/* 아래에서 올라오는 시트. 휴대폰 뒤로 가기로도 닫힌다 */
const OBS=[['intro','알레르기·복용약·카페인까지 보고 오늘 차를 골라드려요','30초만 알려 주세요. 피해야 할 음료를 먼저 걸러 내고, 나에게 맞는 점수를 보여 드려요.'],['al','알레르기가 있나요?','검색해서 골라 주세요. 고른 성분이 든 음료는 \'위험\'으로 표시돼요.'],['med','매일 드시는 약이 있나요?','약 이름(상품명·성분명)으로 검색해 주세요. 목록에 없으면 직접 넣을 수 있어요.'],['cond','진단받은 질환이 있나요?','검색해서 모두 골라 주세요. 임신 중이거나 카페인에 예민하면 아래 \'그 밖에\'에서 골라 주세요.'],['now','지금 상황은 어떠세요?','검색하거나 목록에서 골라 주세요. 하루가 지나면 지워지고, 차 먼저 화면에서 언제든 바꿀 수 있어요.'],['done','준비됐어요','언제든 오른쪽 위 설정의 \'내 건강 정보\'에서 고칠 수 있어요.']];
const names=(L,v)=>v.map(k=>L.find(x=>x[0]===k)[1]).join(', ');
const medNames=()=>{const cov=new Set(st.p.drugs.flatMap(d=>drugKeys(d.n)));return [...st.p.drugs.map(d=>d.n),...st.p.med.filter(k=>!cov.has(k)).map(medLabel)].join(', ')};
const SHEET={
 state:()=>`<h2 id="sht" tabindex="-1">지금 상황</h2><p class="obl">여러 개 고를 수 있어요. 고르는 대로 점수가 바로 바뀌어요.</p>${pkr('now','sh-now')}<div class="obf"><button class="no" data-clear="1">모두 풀기</button><button class="yes" data-close="1">완료</button></div>`,
 add:()=>{const Z=ZN.find(x=>x[0]===zone),L=addRows();return `<h2 id="sht" tabindex="-1">${Z[1]} 추가</h2><p class="obl">집에 있는 음료를 넣어 주세요. 초성으로도 찾을 수 있어요.</p><div class="seg">${ZN.map(([k,l])=>`<button data-zone="${k}" aria-selected="${zone===k}">${l} ${inZ(k).length}</button>`).join('')}</div>
  <form class="ask" id="frf"><input id="fq" placeholder="예: ${zone==='t'?'녹차, 얼그레이':'핸드드립, 우유'}" autocomplete="off" aria-label="음료 이름" value="${esc(addQ)}"><button type="submit">넣기</button></form><p class="nt" id="fnote" role="status">${esc(addNote)}</p><div class="grp"><h3>눌러서 넣기</h3><div class="pkl" id="fquick">${L}</div></div><div class="obf"><button class="yes" data-close="1">완료</button></div>`},
 exp:()=>{const L=expList(),gone=L.some(d=>left(d)<=0);return `<h2 id="sht" tabindex="-1">${gone?'🍵 향이 약해졌는지 확인해 주세요':'🍵 먼저 드시면 좋은 것이 있어요'}</h2><ul class="expl">${L.map(d=>{const [c,t]=fresh_(d);return `<li><span><b>${d.n}</b><small>${d.cat}</small></span><span class="dday ${c}">${t}</span></li>`}).join('')}</ul><p class="nt">향이 좋은 기간이에요. 먹어도 되는 기한은 포장지의 날짜를 따르세요.</p><button class="btn w" data-expgo="open">내 찻장에서 확인하기</button><button class="btn g w" data-close="1">오늘은 그만 보기</button>`},
 share:()=>`<h2 id="sht" tabindex="-1">이 음료 공유하기</h2><div class="scp" id="scp"></div><button class="btn w" id="sctxt">${navigator.share?'링크 보내기':'링크 복사'}</button><p class="nt" style="text-align:center">건강 정보와 상황은 카드에 넣지 않아요.</p><button class="btn g w" data-close="1">닫기</button>`,
 ob:()=>{const [k,t,l]=OBS[sh.step],two=(no,yes,dis)=>`<button class="no" data-ob="none">${no}</button><button class="yes" data-ob="next"${dis?' disabled':''}>${yes}</button>`;let b='',f='';
  if(k==='intro'){b='<p class="obpriv">🔒 입력한 정보는 이 휴대폰의 브라우저에만 저장되고 어디로도 보내지 않아요. 오늘찻상은 의료기기가 아니며 진단·치료를 대신하지 않는 참고용 서비스예요. 약을 드시거나 질환이 있으면 의사·약사와 상담하세요. <button class="lk" data-go="#/priv" style="padding:0">개인정보처리방침 보기</button></p>';f='<button class="yes" data-ob="next">시작하기</button>'}
  else if(k==='now'){b=pkr('now','ob-now');f=two('평소대로예요','다음',!picks().length)}
  else if(k==='done'){const row=(n,g,v)=>`<li><b>${n}</b> ${v||(st.conf[g]?'없음 확인':'<span style="color:var(--cond)">아직 안 정했어요</span>')}</li>`;b=`<ul class="obsum">${row('알레르기','al',esc(st.p.al.join(', ')))}${row('약','med',esc(medNames()))}${row('질환 등','cond',[names(H.COND,st.p.cond),names(R.ETC,st.p.etc)].filter(Boolean).join(', '))}${row('상황','',condTxt())}</ul>`;f='<button class="yes" data-ob="finish">오늘찻상 시작하기</button>'}
  else{b=pkr(k,'ob-'+k)+(k==='cond'?`<h3>그 밖에 (임신·나이·카페인)</h3>${bubble('etc','ob-etc','l')}`:'');f=two('없어요','다음',!(inG[k]().length||k==='cond'&&st.p.etc.length))}
  return `<div class="obh"><div class="obdots">${OBS.slice(1,5).map((x,i)=>`<i class="${i+1<=sh.step?'on':''}"></i>`).join('')}</div>${k==='done'?'':'<button class="obx" data-skip="1">나중에 할게요</button>'}</div><h2 id="sht" tabindex="-1">${t}</h2><p class="obl">${l}</p><div class="obb">${b}</div><div class="obf">${f}</div>`}};
const addFind=()=>(addQ.trim()?R.search(addQ,D):CATS.flatMap(([c])=>D.filter(d=>d.cat===c&&zoneOf(d)===zone))).filter(d=>!st.shelf.includes(d.id));
const addRows=()=>addFind().map(d=>`<button data-fadd="${d.id}"><span><span class="e" aria-hidden="true">${d.e}</span>${d.n}</span><em>＋</em></button>`).join('')||`<p>${addQ.trim()?'찾는 음료가 없거나 이미 넣었어요.':'모두 들어 있어요.'}</p>`;
function addShelf(id){const d=by(id);if(!st.shelf.includes(id))st.shelf.push(id);st.shop=st.shop.filter(x=>x!==id);zone=zoneOf(d);addQ='';addNote=`${d.n}을(를) ${ZN.find(x=>x[0]===zone)[1]} 칸에 넣었어요`;save()}
/* 입력란이 있는 시트는 위에 붙이고 키보드를 뺀 보이는 높이에 맞춘다 */
function fitSheet(){const s=$('#sheet'),v=window.visualViewport,t=!!sh&&['ob','state','add'].includes(sh.k);s.classList.toggle('top',t);s.style.top=t&&v?v.offsetTop+'px':'';s.style.height=t&&v?v.height+'px':''}
if(window.visualViewport)for(const e of ['resize','scroll'])visualViewport.addEventListener(e,fitSheet);
/* 입력란을 시트 맨 위로 올려 아래 목록이 보이게 한다 */
const liftIn=f=>{const c=$('#obc');if(f&&sh)c.scrollTop+=f.getBoundingClientRect().top-c.getBoundingClientRect().top-8};
function drawSheet(){const s=$('#sheet');s.hidden=!sh;fitSheet();document.body.style.overflow=sh?'hidden':'';if(!sh||sh.k==='share'&&sh.on)return;const c=$('#obc'),y=c.scrollTop;c.innerHTML=SHEET[sh.k]();c.scrollTop=y;sh.on=1}
function openSheet(k,o){if(!sh)history.pushState({d:depth,sheet:1},'');pkO='';pkQ='';bub='';sh=Object.assign({k},o);drawSheet();$('#obc').scrollTop=0;$('#sht').focus()}
function hideSheet(){if(!sh)return;if(sh.k==='ob'&&!st.ob){st.ob='skip';save()}sh=null;pkO='';pkQ='';bub='';drawSheet()}
let after=null;
function closeSheet(f){after=f||null;if((history.state||{}).sheet)history.back();else{hideSheet();render();if(after){const g=after;after=null;g()}}}
const openOb=i=>openSheet('ob',{step:i});
/* 앱을 열었을 때 한 번: 첫 실행 안내, 빠진 정보, 향이 약해지는 것 알림 */
let autoDone=false;
function auto(){if(autoDone||sh||!TABS.includes(route()))return;
  if(!st.ob){autoDone=true;return openOb(0)}
  const m=missG()[0];if(m){autoDone=true;return openOb(OBS.findIndex(x=>x[0]===m[0]))}
  autoDone=true;autoExp()}
function autoExp(){if(sh||!st.ob||!TABS.includes(route())||st.expDay===condDay()||!expList().length)return;st.expDay=condDay();save();openSheet('exp')}

/* 휴대폰 '뒤로'를 이어서 네 번 누르면 앱이 꺼진다(술상과 같음). 세 번째에 안내 팝업을 띄우고, 보던 화면을 기록 맨 앞 칸으로 옮겨 다음 '뒤로'가 곧 종료가 되게 한다.
   화면을 누르거나 글을 쓰거나 새 화면을 열면 다시 센다. 앱이 스스로 되돌리는 것은 세지 않는다. hx는 기록의 실제 칸 번호(새로 고쳐도 이어짐) */
const BACK_EXIT=4,hP=history.pushState.bind(history),hR=history.replaceState.bind(history),hG=history.go.bind(history);
let hx=(history.state||{}).x||0,backN=0,selfBack=false,jump=null;
history.pushState=(s,t,u)=>{hP({...s,x:hx+1},t,u);hx++;backN=0};history.replaceState=(s,t,u)=>hR({...s,x:hx},t,u);
history.back=()=>{selfBack=true;hG(-1)};history.go=n=>{selfBack=true;hG(n)};
for(const ev of ['click','input'])document.addEventListener(ev,()=>{backN=0;selfBack=false},true);
const exitTip=()=>toast('한 번 더 누르면 앱이 종료돼요');
function backEnd(){if(backN<BACK_EXIT-1||jump)return;if(route()!==at)land(true);if(!hx){if(backN===BACK_EXIT-1)exitTip();return}
  const j=jump={y:scrollY,url:location.href};setTimeout(()=>{if(jump===j)jump=null},1000);hG(-hx)}
addEventListener('popstate',e=>{const s=e.state||{},j=jump,self=selfBack;jump=null;selfBack=false;
  if(j&&s.x===0){e.stopImmediatePropagation();hx=0;hR({d:0,x:0},'',j.url);depth=0;trail.length=0;trail[0]=at;scrollTo(0,j.y);requestAnimationFrame(()=>scrollTo(0,j.y));exitTip();return}
  if(s.x===undefined){const n=++hx;backN=0;setTimeout(()=>{const c=history.state||{};if(hx===n&&c.x===undefined)hR({...c,x:n},'')},300);return}   // 주소를 직접 바꿔 생긴 칸은 잠시 뒤 번호를 적는다
  const fwd=s.x>=hx;hx=s.x;if(fwd){backN=0;return}
  if(!self)backN++;setTimeout(backEnd,0)},true);
history.replaceState(history.state||{},'');
/* 이동: 해시 주소를 써서 휴대폰 뒤로 가기와 화면의 ‹ 버튼이 같은 기록을 쓴다. depth는 이 앱에서 쌓은 화면 수 */
const pos={},trail=[];let at='',depth=(history.state||{}).d||0;
const route=()=>location.hash||'#/',PAGES={'#/sit':sitView,'#/shelf':shelfView,'#/cat':catView,'#/log':logView,'#/prof':prof,'#/set':setv,'#/how':how,'#/howto':howto,'#/about':about,'#/priv':priv};
const drinkOf=h=>by((h.match(/^#\/d\/(\w+)$/)||[])[1]);
function render(){const h=route(),d=drinkOf(h),rs={},V=$('#view');V.querySelectorAll('.rail,.hs').forEach(x=>rs[x.id]=[x.scrollLeft,x.textContent]);
  V.innerHTML=d?drink(d):(PAGES[h]||home)();
  V.querySelectorAll('.rail,.hs').forEach(el=>{const o=rs[el.id];if(o&&o[1]===el.textContent)el.scrollLeft=o[0];if(el.classList.contains('rail')){el.addEventListener('scroll',()=>railNav(el),{passive:true});railNav(el)}});
  for(const [i,x] of [['t-home','#/'],['t-sit','#/sit'],['t-shelf','#/shelf']])$('#'+i).setAttribute('aria-selected',st.view===x);
  $('#foot').hidden=h==='#/about'||h==='#/priv';
  const n=expList().length,t=$('#t-shelf');let b=t.querySelector('.bdg');if(!n){if(b)b.remove();t.removeAttribute('aria-label')}else{if(!b){b=document.createElement('em');b.className='bdg';b.setAttribute('aria-hidden','true');t.append(b)}b.textContent=n>9?'9+':n;t.setAttribute('aria-label',`내 찻장, 향이 약해지는 것 ${n}개`)}
  document.title=(d?d.n+' · ':'')+'오늘찻상';if(ti)tick()}
function railNav(el){const m=el.scrollWidth-el.clientWidth-4;document.querySelectorAll(`[data-rail="${el.id}"]`).forEach(b=>{b.disabled=+b.dataset.dir<0?el.scrollLeft<=4:el.scrollLeft>=m;b.parentElement.hidden=m<=0})}
let keep=false;
function land(back){bub='';wipeK='';bk=null;sel=null;pkO='';pkQ='';why=false;exOpen=false;careOpen=false;full=false;setOpen=back&&route()==='#/set'?setOpen:'';if(!keep)from='';keep=false;const h=route(),d=drinkOf(h);trail[depth]=h;
  if(TABS.includes(h))st.view=h;else if(d||h==='#/cat')st.view='#/';if(d)st.recent=[d.id,...st.recent.filter(x=>x!==d.id)].slice(0,12);save();
  q='';render();note='';const v=$('#view'),p=back&&pos[h]||{y:0,rs:{}};v.classList.add('in');setTimeout(()=>v.classList.remove('in'),300);for(const k in p.rs){const e=$('#'+k);if(e)e.scrollLeft=p.rs[k]}scrollTo(0,p.y);at=h}
const keepPos=()=>{pos[at]={y:scrollY,rs:Object.fromEntries([...document.querySelectorAll('#view .rail')].map(x=>[x.id,x.scrollLeft]))}};
addEventListener('popstate',e=>{const s=e.state||{};depth=s.d||0;if(sh&&!s.sheet){const f=after;after=null;hideSheet();if(route()===at)render();if(f)f()}});
addEventListener('hashchange',()=>{if(route()!==at)land(true)});
function go(h){if(h===route()&&!sh)return scrollTo({top:0,behavior:'smooth'});keepPos();depth++;const s=!!sh;if(s)hideSheet();history[s?'replaceState':'pushState']({d:depth},'',h);land()}
const back=()=>depth?history.back():go('#/');
/* 건강 정보에서 '완료': 설정 화면들을 건너뛰고 보던 화면으로 */
function done(){toast('건강 정보를 점수에 반영했어요');let i=depth;while(i>=0&&['#/prof','#/set','#/how','#/about','#/howto','#/priv'].includes(trail[i]))i--;if(i<0||!trail[i])return go('#/');history.go(i-depth)}

/* 타이머: 화면이 꺼졌다 켜져도 맞도록 끝나는 시각으로 잰다 */
let ti=0,end=0,ac=null,tid='',wl=null;
const tHere=()=>(drinkOf(route())||{}).id===tid;
/* 우리는 동안 화면이 저절로 꺼지지 않게 한다. 오래 끓이는 것(10분 넘게)은 배터리를 위해 켜 두지 않는다 */
async function wake(){if(!ti||wl||end-Date.now()>6e5||!navigator.wakeLock||document.hidden)return;try{const w=await navigator.wakeLock.request('screen');if(!ti||wl)return w.release();wl=w;w.addEventListener('release',()=>{if(wl===w)wl=null})}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ti){tick();wake()}});
function stopTimer(){clearInterval(ti);ti=0;if(wl){wl.release().catch(()=>{});wl=null}const p=$('#tpill');if(p)p.remove()}
/* 다른 화면으로 가도 타이머는 계속 가고, 남은 시간을 아래에 띄운다. 누르면 그 음료로 돌아간다 */
function tick(){const l=Math.max(0,Math.ceil((end-Date.now())/1000)),here=tHere(),o=here&&$('#tm'),b=here&&$('#tmb'),n=by(tid).n;let p=$('#tpill');
  if(o){o.textContent=mmss(l);b.textContent=l?'멈추기':'다시 시작'}
  if(here||!l){if(p)p.remove()}else{if(!p){p=document.createElement('button');p.id='tpill';p.dataset.go='#/d/'+tid;document.body.append(p)}p.textContent=`⏱ ${n} ${mmss(l)} ›`;p.classList.toggle('up',route()==='#/prof')}
  if(!l){stopTimer();toast(`${n}, 다 됐어요. 맛있게 드세요!`);if(navigator.vibrate)navigator.vibrate([200,100,200]);beep()}}
function timer(b){const s=+b.dataset.s;if(ti&&tHere()){stopTimer();$('#tm').textContent=mmss(s);b.textContent='타이머 시작';return}
  stopTimer();try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}
  tid=drinkOf(route()).id;end=Date.now()+s*1000;ti=setInterval(tick,200);tick();wake()}
function beep(){if(!ac)return;[0,.35,.7].forEach(t=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=880;g.gain.setValueAtTime(.2,ac.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+t+.3);o.connect(g).connect(ac.destination);o.start(ac.currentTime+t);o.stop(ac.currentTime+t+.3)})}
/* 공유: 그림 카드 한 장과 문구로 보낸다. 그림은 휴대폰 안에서 그리고, 건강 정보·상황·이유는 넣지 않는다 */
let shot=null;
const shareText=r=>`오늘 ${tlab()}엔 ${r.d.n} 어때요? 오늘찻상 궁합 ${r.score}점 (${R.band(r.score)[0]}) · 보내는 사람 기준의 참고 점수예요\n맛있게 마시는 법: ${r.d.brew.amt} · ${brewT(r.d)}`;
const brewT=d=>`${d.brew.t===null?'차게':d.brew.t+'℃'}${d.brew.s?` · ${dur(d.brew.s)}`:''}`;
async function drawCard(r){const W=1080,HH=1350,X=84,M=W-X*2,d=r.d,F='"Pretendard Variable",Pretendard,"Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif';
  try{await Promise.race([document.fonts.load('800 100px "Pretendard Variable"',d.n),new Promise(k=>setTimeout(k,1500))])}catch(x){}
  const cv=document.createElement('canvas');cv.width=W;cv.height=HH;const c=cv.getContext('2d'),g=c.createLinearGradient(0,0,W*.4,HH);g.addColorStop(0,'#a65c17');g.addColorStop(1,'#432106');c.fillStyle=g;c.fillRect(0,0,W,HH);
  c.fillStyle='#fff';c.globalAlpha=.8;c.font=`600 40px ${F}`;c.fillText(`오늘 ${tlab()}엔 이 한 잔`,X,140);c.globalAlpha=1;
  c.textAlign='center';c.font=`330px ${F}`;c.fillText(d.e,W/2,640);
  c.beginPath();c.arc(W-X-105,330,105,0,7);c.fill();c.fillStyle='#7a3f0c';c.font=`800 92px ${F}`;c.fillText(String(r.score),W-X-105,350);c.font=`600 30px ${F}`;c.fillText('궁합',W-X-105,395);
  c.textAlign='left';c.fillStyle='#fff';let z=100;for(;z>46;z-=6){c.font=`800 ${z}px ${F}`;if(c.measureText(d.n).width<=M)break}
  let y=790+z;c.fillText(d.n,X,y);y+=z*.9;c.globalAlpha=.85;c.font=`500 40px ${F}`;c.fillText(`${d.cat} · ${brewT(d)}`,X,y);y+=66;c.fillText(R.band(r.score)[0],X,y);
  c.globalAlpha=.7;c.textAlign='right';c.font=`700 36px ${F}`;c.fillText('오늘찻상',W-X,HH-60);return cv}
async function share(d){const r=R.evaluate(d,ctx());if(r.score===null)return;const me=shot={r};openSheet('share');const box=$('#scp');
  try{const cv=await drawCard(r);if(shot!==me)return;cv.setAttribute('role','img');cv.setAttribute('aria-label',shareText(r));box.replaceChildren(cv)}
  catch(x){if(shot===me)box.innerHTML='<p class="nt">그림을 만들지 못했어요. 링크로 보내 주세요.</p>'}}
async function sendText(){const s=shot;if(!s)return;const text=shareText(s.r),url=location.href.split('#')[0]+'#/d/'+s.r.d.id;if(navigator.share)try{return await navigator.share({title:'오늘찻상',text,url})}catch(x){if(x.name==='AbortError')return}
  try{await navigator.clipboard.writeText(text+'\n'+url);toast('링크를 복사했어요. 대화창에 붙여 넣어 주세요')}catch(x){toast('복사하지 못했어요')}}
/* 검색해서 열기: 이름, 초성, 상황을 차례로 본다 */
function openQ(v){const t=v.trim(),L=R.search(t,D),h=sitHit(t);if(!t||R.ALCOHOL.test(t))return false;if(h&&!(L[0]&&[L[0].n,...(L[0].q||'').split(',')].some(n=>R.norm(n)===R.norm(t))))return sitGo(h.k),true;if(!L[0])return false;note=R.norm(t)===R.norm(L[0].n)?'':`"${t}" → ${L[0].n}(으)로 찾았어요`;go('#/d/'+L[0].id);return true}
function voice(b){let got=0;const r=new SR();r.lang='ko-KR';r.onresult=e=>{got=1;const v=e.results[0][0].transcript.trim().replace(/[.。]$/,'');if(!openQ(v)){q=v;render()}};
  r.onerror=e=>{got=1;toast(/not-allowed/.test(e.error)?'마이크 권한을 허용해 주세요':'음성을 알아듣지 못했어요. 다시 말씀해 주세요')};r.onend=()=>{b.removeAttribute('aria-pressed');if(!got)toast('음성을 알아듣지 못했어요. 다시 말씀해 주세요')};b.setAttribute('aria-pressed','true');toast('🎤 듣고 있어요… 음료 이름을 말씀해 주세요');try{r.start()}catch(e){}}
function sitGo(k){if(!isOn(k))pkSet('now',k);q='';toast(`지금 상황에 '${ALLP.find(x=>x.k===k).n}'을(를) 넣고 맞는 음료를 찾았어요`);go('#/sit')}
/* 다른 음료 보기: 처음 본 음료에서 시작해 추천 15위까지 차례로 넘긴다. 뒤로 가기는 처음 화면으로 간다 */
function other(){const c=route().slice(4);from=from||c;const L=homeList().map(r=>r.d.id).filter(x=>x!==from);if(R.evaluate(by(from),ctx()).score!==null)L.unshift(from);const n=L[(L.indexOf(c)+1)%L.length];if(!n||n===c)return toast('조건에 맞는 다른 음료가 없어요.');keep=true;history.replaceState({d:depth},'','#/d/'+n);land();$('#pk').scrollIntoView({block:'start'})}

/* 좌우로 밀어서 탭 이동 (오늘밥상과 같은 방식) */
{const view=$('#view'),EASE='transform .32s cubic-bezier(.22,.61,.36,1)';let sx=0,sy=0,t0=0,on=false,lock='',dx=0,idx=-1,busy=false,sc=null,sub=false;
const reset=()=>{view.style.transition=view.style.transform=view.style.willChange=''};
const settle=()=>{view.style.transition=EASE;view.style.transform='translateX(0)';setTimeout(()=>{if(!on&&!busy)reset()},340)};
const scrollerX=el=>{for(;el&&el!==view;el=el.parentElement)if(el.scrollWidth>el.clientWidth+2&&/auto|scroll/.test(getComputedStyle(el).overflowX))return el;return null};
document.addEventListener('touchstart',e=>{on=false;lock='';dx=0;if(busy||e.touches.length!==1||sh)return;const t=e.target,h=route(),x=e.touches[0].clientX;
  if(t.closest('input,.bub')||x<18||x>innerWidth-18)return;   // 가장자리는 휴대폰의 뒤로 가기 동작에 양보
  sub=!!drinkOf(h)||h==='#/cat';idx=sub?0:TABS.indexOf(h);if(idx<0)return;sc=scrollerX(t);sx=x;sy=e.touches[0].clientY;t0=Date.now();on=true},{passive:true});
document.addEventListener('touchmove',e=>{if(!on)return;const mx=e.touches[0].clientX-sx,my=e.touches[0].clientY-sy;
  if(!lock){if(Math.abs(mx)<8&&Math.abs(my)<8)return;lock=Math.abs(mx)>Math.abs(my)*1.3?'x':'y';
    if(lock==='x'&&sc&&(mx<0?sc.scrollLeft<sc.scrollWidth-sc.clientWidth-1:sc.scrollLeft>1))lock='y';   // 옆으로 넘기는 줄은 끝까지 간 뒤에만 탭을 옮긴다
    if(lock==='y'){on=false;return}view.style.willChange='transform'}
  if(e.cancelable)e.preventDefault();dx=(mx>0&&idx===0&&!sub)||(mx<0&&idx===TABS.length-1)?mx*.25:mx;view.style.transition='none';view.style.transform=`translateX(${dx}px)`},{passive:false});
document.addEventListener('touchend',()=>{if(!on)return;on=false;if(lock!=='x')return reset();
  const w=innerWidth,j=Math.max(sub?0:-1,idx+(dx<0?1:-1));if(!(Math.abs(dx)>w*.28||(Math.abs(dx)>40&&Date.now()-t0<300))||!TABS[j])return settle();
  busy=true;const dir=dx<0?-1:1,r=view.getBoundingClientRect(),g=view.cloneNode(true),L=[...view.querySelectorAll('.rail,.hs,.pkl')].map(x=>[x.scrollLeft,x.scrollTop]);
  g.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));g.removeAttribute('id');g.setAttribute('aria-hidden','true');g.className='ghost';
  g.style.cssText=`left:${r.left-dx}px;top:${r.top}px;width:${r.width}px;height:${Math.max(0,innerHeight-r.top)}px;transform:translateX(${dx}px)`;
  go(TABS[j]);document.body.append(g);g.querySelectorAll('.rail,.hs,.pkl').forEach((x,i)=>{[x.scrollLeft,x.scrollTop]=L[i]});view.style.transition='none';view.style.transform=`translateX(${dx-dir*w}px)`;void view.offsetWidth;
  requestAnimationFrame(()=>{g.style.transition=EASE;g.style.transform=`translateX(${dir*w}px)`;view.style.transition=EASE;view.style.transform='translateX(0)'});
  setTimeout(()=>{g.remove();busy=false;reset()},360)},{passive:true});
document.addEventListener('touchcancel',()=>{if(on){on=false;settle()}},{passive:true})}

const tog=(a,v)=>a.includes(v)?a.splice(a.indexOf(v),1):a.push(v);
const arm=(b,l,f)=>{if(b.dataset.on)return f();b.dataset.on=1;b.textContent='한 번 더 누르면 지워요';setTimeout(()=>{delete b.dataset.on;b.textContent=l},4000)};
const redraw=()=>{const y=scrollY;render();drawSheet();scrollTo(0,y)};
document.addEventListener('click',e=>{
  if(e.target.id==='sheet'&&sh.k!=='ob')return closeSheet();
  if(document.querySelector('.ptip')&&!e.target.closest('.ptip,.ptile'))closeTip();
  const b=e.target.closest('button');if(!e.target.closest('.sbox')&&q&&!(b&&b.dataset.go)){$('#sg')&&($('#sg').innerHTML='')}
  if(!b){if(bub&&!e.target.closest('.bub')){bub='';redraw()}if(pkO&&!e.target.closest('.pkr'))pkShow('');return}const s=b.dataset;
  const draw=()=>{const ls=[...document.querySelectorAll('.pkl:not([hidden])')].map(x=>[x.id,x.scrollTop]),f=b.id?'#'+b.id:Object.entries(s).map(([k,v])=>`[data-${k}="${CSS.escape(v)}"]`).join('');redraw();for(const [i,t] of ls){const l=i&&$('#'+i);if(l)l.scrollTop=t}const t=f&&document.querySelector((sh?'#sheet ':'#view ')+f);if(t)t.focus({preventScroll:true});const u=sh&&$('#sheet .bub');if(u)u.scrollIntoView({block:'nearest'})};
  if(bub&&!e.target.closest('.bsw')){bub='';if(!s.go&&!s.back)redraw()}
  if(s.go)go(s.go);else if(s.back)back();else if(s.close)closeSheet();else if(s.done)done();
  else if(s.state)openSheet('state');else if(s.obopen)openOb(OBS.findIndex(x=>x[0]===s.obopen));else if(s.skip)closeSheet();
  else if(s.ob){const k=OBS[sh.step][0];if(s.ob==='finish'){st.ob='done';save();return closeSheet()}
    if(s.ob==='none'){if(k==='now'){now.fine=true;now.sit=[];now.food=[];resetPick()}else{st.conf[k]=false;setNone(k);if(k==='cond')st.p.etc=[]}save()}
    sh.step=Math.min(OBS.length-1,sh.step+1);if(OBS[sh.step][0]==='now'&&condSet())sh.step++;pkO='';pkQ='';bub='';redraw();$('#obc').scrollTop=0;$('#sht').focus()}
  else if(s.cadd){addCustom(s.cadd,s.v);pkO='';pkQ='';draw()}
  else if(s.pt){if(!s.v)return;pkSet(s.pt,s.v);if(b.closest('.pkl'))pkO='';pkQ='';draw()}
  else if(s.pkt)pkShow(pkO===s.pkt?'':s.pkt);
  else if(s.fine){now.fine=!now.fine;if(now.fine){now.sit=[];now.food=[]}resetPick();save();draw()}
  else if(s.clear){now.fine=false;now.sit=[];now.food=[];resetPick();save();draw()}
  else if(s.still){now.mt=autoTime();save();draw()}else if(s.better){now.sit=[];now.food=[];now.fine=false;now.mt='';resetPick();save();draw()}
  else if(s.none){setNone(s.none);save();draw()}
  else if(s.etc){tog(st.p.etc,s.etc);save();draw()}
  else if(s.tg){const k=s.tg.slice(2),o={like:'hate',hate:'like'}[k];tog(st.p[k],s.v);st.p[o]=st.p[o].filter(x=>x!==s.v);save();draw()}
  else if(s.bub){bub=bub===s.bub?'':s.bub;draw()}else if(s.time){now.time=s.time;bub='';off=0;uo=0;draw()}
  else if('cf' in s){cf=s.cf;off=0;bub='';draw()}else if('foc' in s){foc=s.foc;uo=0;bub='';draw()}
  else if(s.more){off++;draw()}else if(s.unext){uo++;why=false;draw()}else if(s.other)other()
  else if(s.why){why=!why;draw()}else if(s.full){full=!full;draw()}
  else if(s.sitgo)sitGo(s.sitgo);
  else if(b.id==='catb')route()==='#/cat'?back():go('#/cat');
  else if(b.id==='clr'){q='';$('#q').value='';$('#sg').innerHTML='';if(drinkOf(route()))return go('#/');b.hidden=true;$('#q').focus()}
  else if(s.tab){tab=s.tab;draw()}else if(s.tile)openTip(b);
  else if('ps' in s||s.psb){const t=b.closest('.ptip');t.innerHTML=tipHTML(t.dataset.key,s.psb?null:s.ps);roomTip(t)}
  else if(s.rail){const el=$('#'+s.rail);el.scrollBy({left:+s.dir*(el.firstElementChild.offsetWidth+10),behavior:'smooth'})}
  else if(s.fview){fview=fview===s.fview?'':s.fview;draw()}else if(s.fover){fview=s.fover;draw();$('.fbox').scrollIntoView({block:'nearest'})}
  else if(s.add){zone=s.add;addQ='';addNote='';openSheet('add')}else if(s.zone){zone=s.zone;addQ='';addNote='';draw()}
  else if(s.fadd){addShelf(s.fadd);draw()}
  else if(s.shop){if(!st.shop.includes(s.shop))st.shop.push(s.shop);save();draw();toast('장보기 목록에 담았어요. 내 찻장 탭에서 볼 수 있어요')}
  else if(s.bought){const d=by(s.bought);addShelf(d.id);draw();toast(`${d.n}을(를) 찻장에 넣었어요`)}
  else if(s.shopx){st.shop=st.shop.filter(x=>x!==s.shopx);save();draw()}
  else if(s.expgo){const f=()=>{fview=zoneOf(expList()[0]);redraw();const el=$('.fbox');if(el)el.scrollIntoView({block:'nearest'})};if(route()==='#/shelf')closeSheet(f);else{go('#/shelf');f()}}
  else if(s.expon){st.exp.on=s.expon==='1';save();draw()}else if(s.expd){st.exp.days=+s.expd;save();draw()}
  else if(s.frm){st.shelf=st.shelf.filter(x=>x!==s.frm);delete st.open[s.frm];save();draw();toast('찻장에서 뺐어요')}
  else if(s.fb){const v=+s.v;if(st.fb[s.fb]===v)delete st.fb[s.fb];else st.fb[s.fb]=v;save();draw()}
  else if(s.j)$('#ht-'+s.j).scrollIntoView({block:'start'});
  else if(s.zoom){const z=document.createElement('button'),m=new Image();z.className='zoom';z.setAttribute('aria-label','닫기');m.src=s.zoom;m.alt='';z.append(m);z.onclick=ev=>{ev.stopPropagation();z.remove()};document.body.append(z);z.focus()}
  else if(b.id==='reset')arm(b,'내 정보 모두 지우기',()=>{const f=fresh();st.p=f.p;st.conf={};st.kg=null;st.fb={};st.recent=[];save();draw();toast('내 정보를 지웠어요')});
  else if(s.pop){setOpen=setOpen===s.pop?'':s.pop;wipeK='';bk=null;bub='';draw();const p=$('#spop');if(p){const o=p.getBoundingClientRect().bottom-(innerHeight-100);if(o>0)scrollBy({top:Math.min(o,p.previousElementSibling.getBoundingClientRect().top-64)})}}
  else if(s.drank){let t=Date.now();while(st.log.some(x=>x.t===t))t++;st.log.push({i:s.drank,t,c:1});save();draw();toast(`기록했어요 · 오늘 카페인 ${mgOf(today())}mg`)}
  else if(s.day){sel=s.day;draw()}
  else if(s.cup){const x=st.log.find(x=>x.t===+s.t);x.c=Math.min(3,Math.max(.5,x.c+(s.cup==='+'?.5:-.5)));save();draw()}
  else if(s.del){st.log=st.log.filter(x=>x.t!==+s.del);save();draw();toast('기록을 지웠어요')}
  else if(b.id==='bksave')bkSave();else if(b.id==='bkopen')$('#bkf').click();else if(b.id==='bkno'){bk=null;draw()}
  else if(b.id==='bkyes'){const ob=st.ob||'done';st=bk;st.ob=ob;bk=null;save();look();draw();toast('백업을 불러왔어요')}
  else if(s.shelf){tog(st.shelf,s.shelf);if(!st.shelf.includes(s.shelf))delete st.open[s.shelf];save();draw();toast(st.shelf.includes(s.shelf)?'찻장에 넣었어요':'찻장에서 뺐어요')}
  else if(s.share)share(by(s.share));else if(b.id==='sctxt')sendText();else if(s.opt){st[s.opt]=s.v;bub='';save();look();draw()}
  else if(b.id==='tmb')timer(b);else if(b.id==='voice')voice(b);
  else if(s.clr)arm(b,'모두 지우기',()=>{st.recent=[];save();draw();toast('최근 본 음료를 지웠어요')});
  else if(s.wipe){const k=s.wipe;if(wipeK!==k){wipeK=k;draw();setTimeout(()=>{if(wipeK===k){wipeK='';if(route()==='#/set')redraw()}},4000)}else{wipeK='';if(k==='all'){const ob=st.ob;st=fresh();st.ob=ob;Object.assign(now,{sit:[],food:[],time:null,fine:false,mt:''});resetPick();cf='';fview='';try{localStorage.removeItem(KEY)}catch(e){}look()}else{st[k]=k==='fb'?{}:[];if(k==='shelf'){st.open={};st.shop=[]}save()}draw();toast(k==='all'?'모든 정보를 지웠어요':'지웠어요')}}});
document.addEventListener('toggle',e=>{const t=e.target,L=t.classList;if(!L)return;if(L.contains('care')&&!L.contains('held'))careOpen=t.open;if(L.contains('ex'))exOpen=t.open;if(L.contains('act'))actOpen[t.open?'add':'delete'](t.dataset.act)},true);
document.addEventListener('input',e=>{const x=e.target;if(x.id==='q'){q=x.value;$('#sg').innerHTML=sugg();$('#clr').hidden=!q}else if(x.id==='fq'){addQ=x.value;$('#fquick').innerHTML=addRows();$('#fnote').textContent=''}else if(x.id&&x.id.startsWith('pq-')){const k=x.id.slice(3);if(pkO!==k)pkShow(k);pkQ=x.value;$('#pl-'+k).innerHTML=pkRows(kindOf(k))}});
document.addEventListener('focusin',e=>{const i=e.target.id||'';if(i.startsWith('pq-')&&pkO!==i.slice(3))pkShow(i.slice(3));if(i==='q')e.target.select();if(i==='fq')setTimeout(()=>liftIn($('#frf')),320)});
document.addEventListener('submit',e=>{e.preventDefault();const id=e.target.dataset.pf;
  if(id){const k=kindOf(id),v=H.nrm(pkQ);if(!v)return;const L=pkFind(k).hit,ex=k==='now'?L:L.filter(x=>H.nrm(x.n)===H.norm(v)||k==='al'&&x.s.some(y=>H.nrm(y)===v)),take=()=>{pkO='';pkQ='';redraw()};
    if(ex.length===1){if(!isPicked(k,ex[0].k))pkSet(k,ex[0].k);take()}else if(!L.length&&k==='al'){addCustom(k,pkQ);take()}return}
  if(e.target.id==='frf'){const d=addQ.trim()&&addFind()[0];if(d){addShelf(d.id);redraw();$('#fq').focus()}else if(addQ.trim())$('#fnote').textContent='찾는 음료가 없거나 이미 넣었어요.';return}
  if(openQ($('#q').value))$('#q')&&$('#q').blur()});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;const z=document.querySelector('.zoom');if(z)return z.remove();if(bub){bub='';return redraw()}if(pkO)return pkShow('');if(document.querySelector('.ptip'))return closeTip();if(sh)closeSheet()});
document.addEventListener('change',e=>{const x=e.target;if(x.id==='bkf'&&x.files[0])bkRead(x.files[0]);
  else if(x.dataset.until){const k=x.dataset.until;if(DAY.test(x.value)&&x.value>=R.dayKey(Date.now()))st.p.until[k]=x.value;else delete st.p.until[k];save()}
  else if(x.id==='kg'){const v=parseFloat(x.value);st.kg=v>=5&&v<=200?v:null;if(x.value&&!st.kg)toast('5~200 사이로 넣어 주세요');save();render()}
  else if(x.dataset.od){const v=x.value;if(DAY.test(v)&&v<=R.dayKey(Date.now()))st.open[x.dataset.od]=v;else delete st.open[x.dataset.od];save();const y=scrollY;render();scrollTo(0,y)}});
/* 켜 둔 채 날이 바뀌면 어제 고른 상황을 지우고 오늘 합계를 새로 그린다. 직접 고른 시간은 1분 넘게 다른 화면에 다녀오면 지금 시간으로 돌아온다 */
let dk=R.dayKey(Date.now()),cd=condDay(),slot=autoTime(),hid=0;
document.addEventListener('visibilitychange',()=>{if(document.hidden){hid=Date.now();return}
  const k=R.dayKey(Date.now()),c=condDay(),t=autoTime();let re=k!==dk;dk=k;if(c!==cd){cd=c;Object.assign(now,{sit:[],food:[],fine:false,mt:''});resetPick();save();re=true}
  if(t!==slot||(hid&&Date.now()-hid>=6e4&&now.time)){now.time=null;slot=t;re=true}hid=0;if(re&&!ti)redraw();setTimeout(autoExp,300)});
look();
if(!location.hash&&st.view!=='#/')history.replaceState({d:0},'',st.view);
if((history.state||{}).sheet)history.replaceState({d:depth},'');
land();setTimeout(auto,300);
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
