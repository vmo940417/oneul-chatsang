/* 오늘찻상 화면. 자료는 data.js, 점수 규칙은 rules.js */
(()=>{
const APP_VERSION='v7',KEY='oneulchatsang.v1';
const {SRC,D,SIT,FOOD,TIME,TASTE,CATS}=CHA,R=RULE;
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const by=id=>D.find(d=>d.id===id);
const LISTS={al:R.AL,med:R.MED,etc:R.ETC,like:R.LIKE,hate:R.LIKE};
const fresh=()=>({p:{al:[],med:[],etc:[],like:[],hate:[]},kg:null,shelf:[],conf:false,open:{},log:[],recent:[],fs:'m',bright:'auto'});
/* 저장된 값은 아는 것만 골라 읽는다 */
const arr=(a,ok)=>Array.isArray(a)?[...new Set(a)].filter(ok):[];
const DAY=/^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/,KEEP=60;
function clean(o){const s=fresh();if(!o||typeof o!=='object')return s;for(const k in LISTS)s.p[k]=arr(o.p&&o.p[k],v=>LISTS[k].some(x=>x[0]===v));
  if(o.kg>=5&&o.kg<=200)s.kg=+o.kg;s.shelf=arr(o.shelf,by);for(const i of s.shelf){const v=o.open&&o.open[i];if(typeof v==='string'&&DAY.test(v))s.open[i]=v}
  if(Array.isArray(o.log))s.log=o.log.filter(x=>x&&by(x.i)&&Number.isFinite(x.t)&&x.t>Date.now()-KEEP*864e5&&x.t<Date.now()+864e5&&[.5,1,1.5,2,2.5,3].includes(x.c)).map(({i,t,c})=>({i,t,c})).slice(-1000);
  s.conf=o.conf===true;s.recent=arr(o.recent,by).slice(0,12);if(['s','m','l'].includes(o.fs))s.fs=o.fs;if(['light','dark'].includes(o.bright))s.bright=o.bright;return s}
function load(){try{return clean(JSON.parse(localStorage.getItem(KEY)))}catch(e){return fresh()}}
let st=load();const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
/* 오늘 고른 상황은 저장하지 않는다 */
const now={sit:[],food:[],time:null};let q='',bub='',tab='cat',foc='',uo=0,off=0,cf='',why=false,full=false,from='',fview=false,addO=false,setOpen='';
const time=()=>now.time||R.timeOf(new Date().getHours());
const ctx=o=>Object.assign({sit:now.sit,food:now.food,time:time(),season:R.seasonOf(new Date().getMonth()),p:st.p,had:mgOf(today()),limit:limit()},o);
const dayLog=k=>st.log.filter(x=>R.dayKey(x.t)===k),today=()=>dayLog(R.dayKey(Date.now())),mgOf=L=>Math.round(L.reduce((s,x)=>s+(by(x.i).caf||0)*x.c,0)),limit=()=>R.limitOf(st.p.etc,st.kg);
const seed=()=>new Date().toDateString();
const tlab=()=>TIME.find(x=>x[0]===time())[1];
function look(){const r=document.documentElement;r.style.setProperty('--fs',{s:1,m:1.125,l:1.3}[st.fs]);if(st.bright==='auto')r.removeAttribute('data-bright');else r.dataset.bright=st.bright}
let tt=0;const toast=m=>{const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,2600)};

/* 부품 */
const chips=(L,on,k)=>`<div class="chips">${L.map(x=>`<button class="chip" data-tg="${k}" data-v="${x[0]}" aria-pressed="${on.includes(x[0])}">${x[1]}</button>`).join('')}</div>`;
const go_=d=>`data-go="#/d/${d.id}"`;
const ring=(r,l)=>{const [t,c]=R.band(r.score);return r.score===null?'<span class="dng">위험</span>':`<span class="rw ${c}"><span class="ring"><b>${r.score}</b><small>점</small></span>${l?t:''}</span>`};
/* 건강 정보에서 나온 이유는 바로 드러내지 않고 '이유 보기'를 눌렀을 때만 보여 준다 (오늘밥상과 같음) */
const plain=r=>R.evaluate(r.d,ctx({p:{al:[],med:[],etc:[],like:st.p.like,hate:st.p.hate}})).warn;
function reasons(r,open){const pw=health()?plain(r):r.warn,hid=!open&&health();
  if(r.score===null)return hid?[['hd','!','내 건강 정보와 맞지 않는 음료예요. 드시지 마세요.','안전']]:r.danger.map(t=>['hd','!',t,'안전']);
  const w=[...new Set(r.warn.map(t=>hid&&!pw.includes(t)?'내 건강 정보 때문에 주의가 필요해요.':t))];
  return [...w.map(t=>['no','!',t,'']),...r.why.map(([k,t])=>['','✓',t,k])]}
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
 cf:{t:'음료 종류',L:()=>[['','모든 음료'],...CATS.map(([n])=>[n,n])].map(([k,l])=>[`data-cf="${k}"`,l,cf===k])},
 foc:{t:'상황',L:()=>[['','모든 상황'],...picks().map(x=>[x.k,x.n])].map(([k,l])=>[`data-foc="${k}"`,l,foc===k])},
 bright:{t:'밝기',L:()=>[['auto','휴대폰 설정'],['light','밝게'],['dark','어둡게']].map(([k,l])=>[`data-opt="bright" data-v="${k}"`,l,st.bright===k])},
 fs:{t:'글자 크기',L:()=>[['s','작게'],['m','보통'],['l','크게']].map(([k,l])=>[`data-opt="fs" data-v="${k}"`,l,st.fs===k])}};
const bubble=k=>{const L=BUB[k].L(),on=(L.find(x=>x[2])||L[0])[1],o=bub===k;return `<span class="bsw"><button class="bsb" data-bub="${k}" aria-expanded="${o}" aria-label="${BUB[k].t}: ${on}. 바꾸기">${on}<i aria-hidden="true"></i></button>${o?`<div class="bub" role="group" aria-label="${BUB[k].t}"><div>${L.map(([a,l,p])=>`<button ${a} aria-pressed="${p}"><span>${l}</span>${p?'<em aria-hidden="true">✓</em>':''}</button>`).join('')}</div></div>`:''}</span>`};
const health=()=>[...st.p.al,...st.p.med,...st.p.etc].length;
/* 검색해서 고르기: 입력창이나 목록을 누르면 전체가 열리고, 글자를 넣으면 좁혀진다. 고른 것만 아래에 남는다 */
const SYN={wake:'졸림,졸려,잠깨,기상,나른',focus:'공부,업무,집중력',relax:'휴식,스트레스,쉬고싶',sleep:'취침,자기전,잠자기전,잠이안와',throat:'목아픔,목이아파,목칼칼',full:'소화,과식,더부룩',hang:'해장,과음,술마신',cold:'추위,쌀쌀,으슬으슬',hot:'더위,갈증,목말라',gym:'운동,땀',guest:'손님,대접',rain:'장마,비와요',warf:'쿠마딘',levo:'신지로이드,씬지로이드',iron:'철분',bis:'포사맥스'};
const ALLP=[...SIT.map(([k,e,n])=>({k:'sit.'+k,e,n,g:'상황',s:SYN[k]||''})),...FOOD.map(([k,e,n])=>({k:'food.'+k,e,n,g:'함께 먹는 것',s:''}))];
const isOn=k=>{const [a,b]=k.split('.');return now[a].includes(b)};
const picks=()=>ALLP.filter(x=>isOn(x.k)),ptxt=()=>picks().map(x=>x.n).join(' · ');
const plist=k=>LISTS[k].map(x=>({k:x[0],n:x[1],s:SYN[x[0]]||''}));
const PK={now:{ph:'상황·음식 검색 (예: 졸림)',nm:'지금 상황',L:()=>ALLP,on:isOn,done:'상황 넣기'},
 shelf:{ph:'음료 검색 (예: 녹차)',nm:'찻장에 넣을 음료',L:()=>CATS.flatMap(([c])=>D.filter(d=>d.cat===c)).map(d=>({k:d.id,e:d.e,n:d.n,g:d.cat})),on:k=>st.shelf.includes(k),done:'닫기'},
 al:{ph:'재료 검색 (예: 우유)',nm:'알레르기',L:()=>plist('al'),on:k=>st.p.al.includes(k),done:'닫기',no:'원재료를 꼭 확인하세요.'},
 med:{ph:'약 검색 (예: 와파린)',nm:'드시는 약',L:()=>plist('med'),on:k=>st.p.med.includes(k),done:'닫기',no:'‘그 밖의 약’을 고르고 약사에게 물어보세요.'},
 etc:{ph:'항목 검색 (예: 임신)',nm:'해당하는 것',L:()=>plist('etc'),on:k=>st.p.etc.includes(k),done:'닫기',no:'의사와 상담해 주세요.'}};
let pkO='',pkQ='';
function pkFind(k){const t=R.norm(pkQ),L=PK[k].L();if(!t)return L;if(k==='shelf'){const ids=R.search(pkQ,D).map(d=>d.id);return ids.map(i=>L.find(x=>x.k===i))}
  const c=/^[ㄱ-ㅎ]+$/.test(t);return L.filter(x=>c?R.cho(R.norm(x.n)).includes(t):R.norm(x.n).includes(t)||(x.s||'').split(',').some(y=>y&&(y.includes(t)||(y.length>1&&t.includes(y)))))}
function pkRows(k){const L=pkFind(k);let g='';if(!L.length)return `<p>“${esc(pkQ.trim())}”은(는) 목록에 없어요. ${PK[k].no||'가까운 것을 골라 주세요.'}</p>`;
  return L.map(x=>{const o=PK[k].on(x.k),h=!pkQ&&x.g&&x.g!==g?`<p class="pg">${g=x.g}</p>`:'';return `${h}<button data-pt="${k}" data-v="${x.k}" aria-pressed="${o}"><span>${x.e?`<span class="e" aria-hidden="true">${x.e}</span>`:''}${x.n}</span>${o?'<em>✓ 넣음</em>':''}</button>`}).join('')}
const QUICK={am:['sit.wake','food.bread'],noon:['food.meal','sit.focus'],pm:['sit.focus','food.cake'],eve:['sit.relax','food.meal'],night:['sit.sleep','sit.relax']};
function pkr(k){const o=pkO===k,on=k==='shelf'?[]:PK[k].L().filter(x=>PK[k].on(x.k));
  const sel=on.map(x=>`<button class="chip x" data-pt="${k}" data-v="${x.k}" aria-label="${x.n} 빼기">${x.e?x.e+' ':''}${x.n}<b aria-hidden="true">×</b></button>`).join('')||(k==='now'?QUICK[time()].map(i=>ALLP.find(x=>x.k===i)).map(x=>`<button class="chip" data-pt="now" data-v="${x.k}"><span class="e" aria-hidden="true">${x.e}</span>${x.n}</button>`).join(''):'');
  return `<div class="pkr"><form class="pkf" data-pf="${k}">${I.find}<input id="pq-${k}" placeholder="${PK[k].ph}" aria-label="${PK[k].nm} 검색" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" value="${o?esc(pkQ):''}"><button type="button" data-pkt="${k}" aria-expanded="${o}" aria-controls="pl-${k}">${o?PK[k].done:'목록'}</button></form><div class="pkl" id="pl-${k}"${o?'':' hidden'}>${o?pkRows(k):''}</div>${sel?`<div class="pks"><div class="chips">${sel}</div></div>`:''}</div>`}
function pkShow(k){pkO=k;pkQ='';document.querySelectorAll('.pkr').forEach(h=>{const f=h.querySelector('.pkf'),n=f.dataset.pf,o=n===k,l=h.querySelector('.pkl'),b=h.querySelector('[data-pkt]');l.hidden=!o;l.innerHTML=o?pkRows(n):'';if(!o)f.querySelector('input').value='';b.textContent=o?PK[n].done:'목록';b.setAttribute('aria-expanded',o)});
  if(k)setTimeout(()=>{const f=document.querySelector(`[data-pf="${k}"]`),l=$('#pl-'+k);if(!f||l.hidden)return;const x=l.getBoundingClientRect(),vh=(window.visualViewport||{}).height||innerHeight;if(x.bottom>vh-84)scrollBy({top:Math.min(x.bottom-vh+84,f.getBoundingClientRect().top-72)})},320)}
function pkSet(k,v){if(k==='now'){const [a,b]=v.split('.');tog(now[a],b);foc='';uo=0;off=0}else if(k==='shelf'){tog(st.shelf,v);if(!st.shelf.includes(v))delete st.open[v];save()}else{tog(st.p[k],v);save()}}
/* 내 상태 카드 */
const mrow=(l,b,i,h)=>`<button class="mrow" data-go="${h}"><span>${l}</span><b>${b}</b><i>${i} ›</i></button>`;
const condPick=()=>`<div class="mcond"><h2>지금 상황은 어떠세요?</h2>${pkr('now')}</div>`;
function mineCard(res){const v=mgOf(today()),l=limit(),ok=health()||st.conf;
  return `<section class="mine" aria-label="내 상태">${mrow('건강',ok?'내 정보 반영 중':'<em>알레르기·약 확인 전</em>',ok?'조회·수정':'30초 입력','#/prof')}${mrow('카페인',l&&v>l?`<em>오늘 ${v}mg · 권고량 넘음</em>`:`오늘 ${v}mg${l?` · ${l-v}mg 남음`:''}`,'기록','#/log')}${res&&picks().length?mrow('상황',ptxt(),'바꾸기','#/sit'):condPick()}</section>`}
const meter=()=>{const v=mgOf(today()),l=limit(),over=l&&v>l;return `<div class="mt" role="img" aria-label="오늘 카페인 ${v}mg${l?', 권고량 '+l+'mg':''}"><i style="width:${l?Math.min(100,v/l*100):0}%"${over?' class="over"':''}></i></div><small class="mtl">${l?(over?`⚠️ 권고량 ${l}mg을 넘었어요`:`권고량 ${l}mg까지 ${l-v}mg 남았어요`):'몸무게를 넣으면 권고량을 계산해 드려요'}</small>`};
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;

/* 화면 */
function best(o){return R.rank(D,ctx(o),seed()).filter(r=>r.score!==null)}
/* 고른 상황·음식 가운데 하나라도 어울리는 음료 */
const fits=(d,ks)=>ks.some(k=>{const [a,b]=k.split('.');return d[a][b]>0});
/* 건강 정보를 확인하기 전에는 약과 부딪히기 쉬운 것과 고카페인 음료를 홈에서 먼저 권하지 않는다 */
const mild=d=>!d.gins&&!d.lic&&!d.prop&&d.id!=='energy';
function homeList(){const ks=picks().map(x=>x.k),L=best().filter(r=>mild(r.d)&&(!cf||r.d.cat===cf)),a=L.filter(r=>r.score>=60&&(!ks.length||fits(r.d,ks)));return (cf?a:R.mix(a,15,4)).slice(0,15).concat(a.length?[]:L.slice(0,1))}
const sitHit=v=>{const t=R.norm(v);return t.length>1?ALLP.find(x=>x.k.startsWith('sit')&&(R.norm(x.n).includes(t)||x.s.split(',').some(y=>y.includes(t)||(y.length>1&&t.includes(y))))):null};
function sugg(){if(!q)return '';const L=R.search(q,D).slice(0,8),h=sitHit(q);
  if(R.ALCOHOL.test(q))return '<div class="sg"><p>술과 논알코올 술은 다루지 않아요. 술은 오늘술상에서 찾아보세요.</p></div>';
  return `<div class="sg">${h?`<button type="button" data-sitgo="${h.k}"><span>${h.e} ${h.n}</span><small>상황으로 찾기 ›</small></button>`:''}${L.map(d=>`<button type="button" ${go_(d)}><span>${d.e} ${d.n}</span><small>${d.cat}</small></button>`).join('')}${L.length||h?'':`<p>'${esc(q)}'은(는) 아직 없어요. 다른 이름이나 초성으로 찾아보세요.</p>`}</div>`}
const hero=(o={})=>`${top('차 먼저',{back:o.back,right:o.back?bubble('time'):''})}${o.back?'':`<div class="h1r"><h1>오늘 뭐 마셔요?</h1>${bubble('time')}</div><p class="sub">알레르기·복용약·카페인까지 보고 오늘 차를 골라드려요</p>`}
  <form class="sbox" id="qf">${I.find}<input id="q" type="text" enterkeyhint="search" placeholder="음료 이름·상황 검색" aria-label="음료 검색" autocomplete="off" value="${esc(q||o.v||'')}"><button type="button" class="clr" id="clr" aria-label="지우기"${q||o.v?'':' hidden'}>×</button><div id="sg">${sugg()}</div></form>
  <div class="acts">${SR?`<button class="sbtn" id="voice">${I.mic}음성 검색</button>`:''}<button class="sbtn" id="catb" aria-pressed="${!!o.cat}">${I.grid}분류/상황별 검색</button></div>`;
function home(){const rc=st.recent.map(by),L=homeList(),k=L.length?off%L.length:0,r=L[k];
  return hero()+mineCard()+(rc.length?`<section class="sec"><details class="rc"><summary><span class="ic">${I.clock}</span><span class="rt"><b>최근 본 음료</b><small>${rc.slice(0,3).map(d=>d.n).join(' · ')}</small></span><span class="sub">${rc.length} ›</span></summary><div class="chips">${rc.map(d=>`<button class="chip" ${go_(d)}>${d.n}</button>`).join('')}</div><div class="rcx"><button class="lk" data-clr="recent">모두 지우기</button></div></details></section>`
   :`<section class="sec"><div class="sh"><h2>이런 음료는 어때요?</h2></div><div class="chips">${['nokcha','americano','yuja','chamomile','hongcha','sparkling','bori','latte'].map(by).map(d=>`<button class="chip" ${go_(d)}>${d.n}</button>`).join('')}</div></section>`)
   +`<section class="sec"><div class="sh"><h2>오늘의 추천</h2>${bubble('cf')}</div><p class="sub">${[tlab(),ptxt(),cf].filter(Boolean).join(' · ')} 기준</p>${r?`<button class="rec" ${go_(r.d)}><span class="bdg">🍵 오늘의 찻상 추천${k?` · ${k+1}번째`:''}</span><span class="bd"><span aria-hidden="true">${r.d.e}</span><span><small>${r.d.cat}</small><b>${r.d.n}</b><small>궁합 ${r.score}점 · ${R.band(r.score)[0]}</small></span></span>${okList(r,1)}<span class="more">자세히 보기 ›</span></button>${L.length>1?'<button class="btn g" data-more="1">다른 음료 보기</button>':''}`:'<div class="calm">조건에 맞는 음료가 없어요.</div>'}</section>`}
function mainCard(r,o){const d=r.d,on=st.shelf.includes(d.id),hard=r.score===null,warn=reasons(r)[0][0]==='no';
  const inner=`<span class="til" aria-hidden="true">${d.e}</span><span class="pt"><b>${d.n}</b><span class="tg"><span>${d.cat}</span><span>${d.caf?`카페인 약 ${d.caf}mg`:'무카페인'}</span></span>${o.open?'<span class="more">자세히 보기 ›</span>':''}</span>${ring(r,1)}`;
  return `<article class="pk${hard?' hard':''}" id="pk"><div class="pe">${o.eb}</div>${o.open?`<button class="pm" ${go_(d)}>${inner}</button>`:`<div class="pm">${inner}</div>`}
  <div class="wy"><h2>${hard?'왜 위험한가요?':warn?'조심할 점이 있어요':'왜 이 점수예요?'}</h2>${o.open?'':'<button class="lk" data-go="#/how">추천 원칙 ›</button>'}</div>${okList(r,why||!o.open?9:3,why)}
  ${secret(r)?`<button class="lk whyb" data-why="1" aria-expanded="${why}">${why?'이유 가리기':'건강 관련 이유 보기 ›'}</button>`:''}
  <p class="est">참고용 정보이며 의료기기가 아니에요.${health()?' 약이나 질환이 있으면 드시기 전에 의사·약사와 상담하세요.':''}</p>
  ${hard?'<button class="btn w" data-other="1">다른 음료 보기</button>':`<div class="btns"><button class="btn g" ${o.open?'data-unext="1"':'data-other="1"'}>다른 음료 보기</button><button class="btn" data-share="${d.id}">공유하기</button></div>`}
  ${o.open||hard?'':`<div class="fb"><span>마신다면</span><button data-drank="${d.id}">마셨어요</button><button data-shelf="${d.id}" aria-pressed="${on}">${on?'찻장에서 빼기':'찻장에 넣기'}</button></div>`}</article>`}
function sitView(){const P=picks(),ks=foc?[foc]:P.map(x=>x.k),all=R.rank(D,ctx(),seed()),base=all.filter(r=>r.score!==null),good=base.filter(r=>r.score>=60),f0=ks.length?good.filter(r=>fits(r.d,ks)):[],fit=f0.length>0,src=fit?f0:good.length?good:base,a=R.mix(src,6,3),recs=a.concat(src.filter(r=>!a.includes(r))).slice(0,15),n=recs.length,i=uo%n,r=recs[i],what=foc?P.find(x=>x.k===foc).n:P.map(x=>x.n).join('·');
  const ws=all.filter(x=>x.score===null||x.cap<60).sort((x,y)=>(x.score!==null)-(y.score!==null)||y.parts.sit-x.parts.sit).slice(0,10),alt=x=>{const y=R.evaluate(by(x.d.alt),ctx()),z=y.score>=60?y:base.find(b=>b.d.cat===x.d.cat&&b.score>=60)||base[0];return `대신 <b>${z.d.n}</b> (${z.score}점)`};
  return top('내 상황 먼저')+`<div class="h1r"><h1>지금 어떠세요?</h1>${bubble('time')}</div><p class="sub">고르는 대로 추천이 바로 바뀌어요.</p><section class="mine" aria-label="지금 상황">${condPick()}</section>
  ${ws.length?rail('warns','지금 피할 음료',`${ws.length}개 · 옆으로 넘겨 보세요`,ws.map(x=>mini(x,{alt:alt(x),neg:1})).join('')):P.length?'<div class="calm" style="margin-top:14px">등록된 기준으로는 지금 꼭 피할 음료를 찾지 못했어요.</div>':''}
  <div class="sh" style="margin-top:20px"><h2>지금 잘 맞는 한 잔</h2>${P.length>1?bubble('foc'):''}</div><p class="sub" style="margin:-4px 0 10px">${!P.length?'상황을 고르면 그 상황에 어울리는 음료를 보여 드려요.':fit?`내 건강 정보를 먼저 보고, <b>${what}</b>에 어울리는 음료를 골랐어요.`:`<b>${what}</b>에 맞는 음료를 찾지 못해, 지금 시간에 맞는 음료를 보여 드려요.`}</p>
  ${mainCard(r,{open:1,eb:`${fit?what+'에 어울림':'지금은 이 한 잔'}${i?` · ${i+1}위`:''}`})}
  ${n>1?rail('recs',fit&&(foc||P.length===1)?`${what}에 어울리는 음료`:fit?'상황에 어울리는 음료':'지금의 추천',`${n}개 · 옆으로 넘겨 보세요`,recs.map((x,j)=>mini(x,{eb:`${j+1}위`})).join('')):''}`}
/* 내 찻장 */
const fresh_=d=>{const k=st.open[d.id];if(!k)return ['','개봉 전'];const n=R.daysSince(k,Date.now()),f=R.FRESH[d.cat],l=f&&f-n;return [f&&l<=7?'soon':'',!f?`개봉 ${n}일째`:l>0?`향 좋은 기간 ${l}일`:'향이 약해졌을 수 있어요',f&&l<=0]};
function shelfView(){const mine=R.rank(st.shelf.map(by),ctx(),seed()),n=mine.length,old=mine.filter(r=>fresh_(r.d)[2]);
  return top('내 찻장')+`<div class="h1r"><h1>${n?`${n}가지 있어요`:'찻장이 비어 있어요'}</h1>${n?bubble('time'):''}</div><p class="sub">${n?'지금 상태에 맞춰 마시기 좋은 순서로 골라 드려요.':'집에 있는 차와 커피를 넣으면 그중에서 점수 순으로 골라 드려요.'}</p>
  <div class="fzs one"><button class="fz" data-fview="1" aria-expanded="${fview}"><span aria-hidden="true">🍵</span><b>찻장</b><em>${n}</em><i aria-hidden="true">${fview?'▲':'▼'}</i></button></div><div class="btns fadds one"><button class="btn" data-add="1" aria-expanded="${addO}">+ 찻장에 추가</button></div>
  ${addO?`<section class="mine"><div class="mcond"><h2>찻장에 추가</h2>${pkr('shelf')}</div></section>`:''}
  ${old.length?`<button class="fover" data-fview="open">⚠️ 향이 약해졌을 수 있는 것 ${old.length}개 (${old.slice(0,2).map(r=>r.d.n).join(', ')}${old.length>2?' 등':''}) · 눌러서 확인</button>`:''}
  ${fview?`<div class="fbox">${n?`<ul class="items">${mine.map(({d})=>{const [c,t]=fresh_(d);return `<li><div><span class="in">${d.n}</span><span class="ty">${d.cat}</span></div><span class="dday ${c}">${t}</span><button class="rm" data-frm="${d.id}" aria-label="${d.n} 빼기">×</button>${st.open[d.id]?`<label>개봉일 <input type="date" data-od="${d.id}" value="${st.open[d.id]}" max="${R.dayKey(Date.now())}"></label>`:`<label><button class="lk" data-open="${d.id}">오늘 개봉했어요</button></label>`}</li>`}).join('')}</ul><p class="nt">향이 좋은 기간은 앱에서 정한 일반적인 기준이에요. 먹어도 되는 기한은 포장지의 날짜를 따르세요.</p>`:'<p class="nt">찻장이 비어 있어요.</p>'}</div>`:''}
  ${n?rail('cook','지금 마실 수 있는 음료',`${n}개 · 점수 순`,mine.map((r,i)=>mini(r,{eb:`${i+1}위`})).join('')):''}`}
/* 분류·상황 → 음료 */
const tileL=k=>tab==='cat'?D.filter(d=>d.cat===k):D.filter(d=>(d.sit[k]||0)>=2);
function catView(){const defs=tab==='cat'?CATS.map(([n,e])=>[n,e,n]):SIT;return hero({back:1,cat:1})+`<div class="cats" id="cats"><div class="sh" style="margin:0"><h2>${tab==='cat'?'분류로':'상황으로'} 고르기</h2><small>음료 ${D.length}종</small></div>
  <div class="pseg"><button data-tab="cat" aria-pressed="${tab==='cat'}">분류</button><button data-tab="sit" aria-pressed="${tab==='sit'}">상황</button></div>
  <div class="pgrid">${defs.map(([k,e,n])=>`<button class="ptile" data-tile="${k}" aria-expanded="false" aria-haspopup="dialog"><span aria-hidden="true">${e}</span><b>${n}</b><small>${tileL(k).length}</small></button>`).join('')}</div><p class="nt" style="text-align:center">${tab==='cat'?'분류를':'상황을'} 누르면 말풍선에서 음료를 고를 수 있어요</p></div>`}
function closeTip(){const t=document.querySelector('.ptip');if(!t)return;t.remove();document.querySelectorAll('.ptile').forEach(b=>b.setAttribute('aria-expanded','false'));$('#cats').style.marginBottom=''}
function openTip(btn){const was=btn.getAttribute('aria-expanded')==='true';closeTip();if(was)return;btn.setAttribute('aria-expanded','true');const k=btn.dataset.tile,L=R.rank(tileL(k),ctx(tab==='sit'?{sit:[k],food:[]}:{}),seed()),x=(tab==='cat'?CATS.find(c=>c[0]===k):SIT.find(c=>c[0]===k));
  const box=$('#cats'),t=document.createElement('div');t.className='ptip';t.innerHTML=`<div class="pth"><b>${x[1]} ${x[2]||x[0]}</b><small>${L.length}종</small></div><div class="ptl">${L.map(r=>`<button ${go_(r.d)}><span>${r.d.n}</span>${r.score===null?'<em class="rk">위험</em>':`<small>${r.score}점</small>`}</button>`).join('')}</div>`;box.appendChild(t);
  const p=box.getBoundingClientRect(),b=btn.getBoundingClientRect(),cx=b.left-p.left+b.width/2,w=Math.min(300,p.width-12),l=Math.max(5,Math.min(p.width-w-7,cx-w/2));t.style.cssText=`width:${w}px;left:${l}px;top:${b.bottom-p.top+6}px;--ax:${Math.max(18,Math.min(w-18,cx-l))}px`;
  const over=t.offsetTop+t.offsetHeight-box.offsetHeight;box.style.marginBottom=over>0?over+16+'px':'';const y=t.getBoundingClientRect().bottom-(innerHeight-96);if(y>0)scrollBy({top:y,behavior:'smooth'})}
const mmss=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
const dur=s=>s>=3600?`${s/3600}시간`:s>=60?`${Math.floor(s/60)}분${s%60?` ${s%60}초`:''}`:`${s}초`;
function link(k){const s=SRC[k];return s?`<br><a href="${s[1]}" target="_blank" rel="noopener">출처: ${s[0]} ↗</a>`:''}
function drink(d){
  const r=R.evaluate(d,ctx()),b=d.brew,alt=R.evaluate(by(d.alt),ctx()),fd=FOOD.filter(([k])=>(d.food[k]||0)>=2).sort((x,y)=>d.food[y[0]]-d.food[x[0]]);
  const picked=[...now.sit.map(k=>SIT.find(x=>x[0]===k)[2]),...now.food.map(k=>FOOD.find(x=>x[0]===k)[2])];
  const recs=full?best().slice(0,20):[];
  return hero({back:1,v:d.n})+mineCard(1)+mainCard(r,{eb:`${tlab()}에 마신다면${picked.length?' · '+picked.join(' · '):'<span class="nc">상황 미반영</span>'}`})+`
  ${r.score===null?'':`<section class="brew"><h2>맛있게 마시는 법</h2><div class="spec"><div class="a"><small>양</small><b>${b.amt}</b></div><div><small>온도</small><b>${b.t===null?'차게':b.t+'℃'}</b></div><div><small>시간</small><b>${b.s?dur(b.s):'바로'}</b></div></div><ol>${b.how.map(x=>`<li>${x}</li>`).join('')}</ol>
  ${b.s&&b.s<=3600?`<div class="tmr"><output id="tm" aria-live="off">${mmss(b.s)}</output><button class="btn" id="tmb" data-s="${b.s}">타이머 시작</button></div>`:''}<p><b>🧊 차갑게</b> ${b.ice}</p><p><b>💡 비법</b> ${d.tip}</p></section>`}
  <section class="sec panel"><h2>맛</h2><div class="taste">${TASTE.map((t,i)=>`<div><span>${t}</span><i style="--v:${d.taste[i]*20}%"></i><small>${['없음','약함','약함','보통','강함','강함'][d.taste[i]]}</small></div>`).join('')}</div></section>
  ${fd.length?`<section class="sec"><div class="sh"><h2>함께하면 좋은 것</h2></div><div class="chips">${fd.map(([k,e,l])=>`<span class="chip"><span class="e" aria-hidden="true">${e}</span>${l}</span>`).join('')}</div></section>`:''}
  <section class="sec panel"><h2>알아 두면 좋아요</h2><ul class="fct">${d.facts.map(f=>`<li><span class="ev ${f[1]}">${f[1]==='r'?'연구':'전통'}</span>${f[0]}${link(f[2])}</li>`).join('')}<li><span class="ev">카페인</span>${d.caf?`${d.ml}ml 한 잔에 약 ${d.caf}mg${d.cs==='est'?'(추정)':''}. 제품과 우리는 법에 따라 달라요.`:'원래 들어 있지 않아요.'}${link(d.caf?d.cs:'')}</li>${d.su>=2?'<li><span class="ev">당류</span>단맛을 넣는 음료라 당이 많은 편이에요.</li>':''}</ul></section>
  ${alt.score===null?'':`<section class="sec"><div class="sh"><h2>대신 마신다면</h2></div>${row(alt)}</section>`}<button class="btn g w" data-full="1" aria-expanded="${full}">${full?'추천 순위 접기':'오늘의 추천 순위 보기 (20)'}</button>${full?`<div style="margin-top:10px">${recs.map((x,i)=>row(x,`${i+1}위`)).join('')}</div>`:''}`}
const pick=(t,h,k)=>`<div class="panel"><h2>${t}</h2><p>${h}</p>${pkr(k)}</div>`;
const prof=()=>bar('내 정보와 취향')+`<p class="sub">고르는 대로 저장돼요. 이 휴대폰 안에만 저장되고 어디로도 보내지 않아요.</p>${pick('알레르기','든 음료는 점수 대신 위험으로 표시해요. 여기 없는 알레르기는 원재료를 꼭 확인하세요.','al')}${pick('드시는 약','부딪힐 수 있는 음료를 알려 드려요. 모든 약을 가려내지는 못해요.','med')}${pick('해당하는 것','임신·질환처럼 카페인이나 당을 더 살펴야 하는 경우예요.','etc')}<div class="panel"><h2>맛 취향</h2><h3>좋아하는 맛</h3>${chips(LISTS.like,st.p.like,'p.like')}<h3>싫어하는 맛</h3>${chips(LISTS.hate,st.p.hate,'p.hate')}</div><button class="btn w" data-conf="1">${health()?'완료':'해당하는 것이 없어요 · 완료'}</button>`;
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
const bkInfo=o=>`찻장 ${o.shelf.length}가지, 마신 기록 ${o.log.length}개, 내 정보와 취향 ${Object.values(o.p).flat().length}가지`;
async function bkSave(){const name=`오늘찻상-백업-${R.dayKey(Date.now())}.json`,f=new File([JSON.stringify({app:'oneul-chatsang',v:1,saved:new Date().toISOString(),data:st})],name,{type:'application/json'});
  try{if(/iPhone|iPad/.test(navigator.userAgent)&&navigator.canShare&&navigator.canShare({files:[f]}))return await navigator.share({files:[f]})}catch(e){if(e.name==='AbortError')return}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);toast('백업 파일을 저장했어요')}
async function bkRead(f){try{if(f.size>2e6)throw 0;const o=JSON.parse(await f.text());if(!o||o.app!=='oneul-chatsang'||!o.data)throw 0;bk=clean(o.data);setOpen='data';render()}catch(e){bk=null;toast('오늘찻상 백업 파일이 아니에요')}}
let wipeK='';
const wipeBtn=(k,l)=>`<button class="btn g w" data-wipe="${k}">${wipeK===k?'한 번 더 누르면 지워요':l}</button>`;
const setRow=(h,e,t,d)=>`<button class="row" data-go="${h}"><span class="ic" aria-hidden="true">${e}</span><span class="rt"><b>${t}</b><small>${d}</small></span><em>›</em></button>`;
const SPOP={style:()=>`<div class="slr"><b>밝기</b>${bubble('bright')}</div><div class="slr"><b>글자 크기</b>${bubble('fs')}</div><p style="margin-top:12px">고르는 즉시 앱 전체에 적용돼요.</p>`,
 data:()=>`<p>앱 버전 ${APP_VERSION} · 음료 ${D.length}종</p><p class="sl">백업 · 복원</p><p>모든 정보는 <b>이 휴대폰에만</b> 저장돼요. 폰을 바꾸거나 앱을 다시 설치하기 전에 백업 파일을 저장해 두세요.</p><p>백업 파일에는 <b>알레르기·약 정보가 그대로</b> 들어 있어요. 다른 사람에게 보내지 마세요.</p><button class="btn w" id="bksave">전체 백업 파일 저장</button><button class="btn g w" id="bkopen">백업 파일 불러오기</button><input type="file" id="bkf" accept=".json,application/json" hidden>
  ${bk?`<div class="bkq" role="alert"><p><b>지금 정보를 이 백업으로 바꿀까요?</b></p><p>${bkInfo(bk)}</p><p>지금 저장된 정보는 사라져요.</p><div class="btns"><button class="btn g" id="bkno">취소</button><button class="btn" id="bkyes">바꾸기</button></div></div>`:''}
  <p class="sl">정리</p>${wipeBtn('recent','최근 본 음료 지우기')}${wipeBtn('log','마신 기록 지우기')}${wipeBtn('shelf','찻장 비우기')}${wipeBtn('all','모든 정보 지우기')}<p style="margin-top:8px">모든 정보 지우기는 건강 정보와 화면 설정까지 지워요.</p>`,
 tips:()=>`<ul class="tips">${[['초성만 입력','ㅇㄱㄹㅇ → 얼그레이, ㄴㅊ → 녹차'],['일부 글자만 입력','라떼 → 카페라떼와 고구마라떼가 모두 나와요'],['상황으로 찾기','졸림, 해장, 갈증처럼 적으면 상황에 맞는 음료를 보여 줘요'],['말로 찾기','음성 검색을 누르고 음료 이름만 말해 주세요']].map(([t,d])=>`<li><b>${t}</b><small>${d}</small></li>`).join('')}</ul>`};
const popRow=(k,e,t,d)=>`<button class="row" data-pop="${k}" aria-expanded="${setOpen===k}"><span class="ic" aria-hidden="true">${e}</span><span class="rt"><b>${t}</b><small>${d}</small></span><em>›</em></button>${setOpen===k?`<div class="spop" id="spop">${SPOP[k]()}</div>`:''}`;
const lab_=k=>BUB[k].L().find(x=>x[2])[1];
const setv=()=>bar('설정',1)+setRow('#/prof','🩺','내 정보와 취향',health()?'입력한 정보 조회·수정':'알레르기·약·취향을 넣으면 점수에 반영돼요')+setRow('#/log','📒','마신 기록',`오늘 카페인 ${mgOf(today())}mg`)+popRow('style','🎨','화면 스타일',`${lab_('bright')} · ${lab_('fs')}`)+popRow('data','💾','데이터',`백업·복원 · 앱 버전 ${APP_VERSION}`)+popRow('tips','💡','검색 팁','초성 · 일부 글자 · 상황')+setRow('#/how','⚖️','추천 원칙','점수를 정하는 기준')+setRow('#/about','🛟','안전 안내와 출처','의료 안내 · 응급 연락처 · 자료 출처')+`<a class="row" href="privacy.html"><span class="ic" aria-hidden="true">🔒</span><span class="rt"><b>개인정보처리방침</b><small>건강 정보는 휴대폰 안에만 저장돼요</small></span><em>›</em></a>`;
const how=()=>bar('추천 원칙')+`<div class="panel"><h2>점수는 이렇게 정해요</h2><p>상황 40 · 맛과 취향 30 · 음식 궁합 15 · 계절과 시간 15점이에요. 알레르기, 약, 카페인 같은 안전 기준은 먼저 적용해서, 걸리면 점수가 높아질 수 없어요.</p></div><div class="panel"><h2>'연구'와 '전통' 표시</h2><p>'연구'는 사람을 대상으로 한 연구나 공공기관 자료가 있다는 뜻이고, 효과를 보장하지는 않아요. '전통'은 예부터 그렇게 마셔 왔다는 뜻이에요. 맛, 우리는 법, 어울림은 일반적인 방법을 앱에서 정리한 것이라 포장지 안내가 다르면 그쪽을 따르세요.</p></div><div class="panel"><h2>하루 카페인 권고량</h2><p>성인 400mg 이하, 임신부 300mg 이하, 어린이·청소년은 체중 1kg당 2.5mg 이하예요. (식품의약품안전처)</p></div>`;
const about=()=>bar('안전 안내와 출처')+`<div class="panel"><h2>꼭 읽어 주세요</h2><ul class="src"><li>오늘찻상은 의료기기가 아니며 질병을 진단·치료·예방하지 않아요.</li><li>앱의 내용을 이유로 약을 끊거나 바꾸지 마세요.</li><li>모든 알레르기와 약을 가려낼 수는 없어요. 원재료를 확인하고 의사·약사와 상담하세요.</li><li>숨쉬기 어렵거나 얼굴이 붓는 등 심한 반응이 있으면 바로 119에 연락하세요.</li><li>돌이 안 된 아기에게는 꿀이 든 음료를 주지 마세요.</li></ul></div><div class="panel"><h2>출처</h2><ul class="src">${Object.values(SRC).map(s=>`<li><a href="${s[1]}" target="_blank" rel="noopener">${s[0]} ↗</a></li>`).join('')}</ul></div>`;

/* 이동: 해시 주소를 써서 휴대폰 뒤로 가기와 화면의 ‹ 버튼이 같은 기록을 쓴다 */
const pos={};let at='',depth=0;
const route=()=>location.hash||'#/';
function render(){const h=route(),m=h.match(/^#\/d\/(\w+)$/),d=m&&by(m[1]);
  $('#view').innerHTML=d?drink(d):h==='#/sit'?sitView():h==='#/shelf'?shelfView():h==='#/cat'?catView():h==='#/log'?logView():h==='#/prof'?prof():h==='#/set'?setv():h==='#/how'?how():h==='#/about'?about():home();
  document.querySelectorAll('.rail').forEach(el=>{el.addEventListener('scroll',()=>railNav(el),{passive:true});railNav(el)});
  for(const [i,x] of [['t-home','#/'],['t-sit','#/sit'],['t-shelf','#/shelf']])$('#'+i).setAttribute('aria-selected',h===x||(x==='#/'&&(!!d||h==='#/cat')));
  document.title=(d?d.n+' · ':'')+'오늘찻상'}
function railNav(el){const m=el.scrollWidth-el.clientWidth-4;document.querySelectorAll(`[data-rail="${el.id}"]`).forEach(b=>{b.disabled=+b.dataset.dir<0?el.scrollLeft<=4:el.scrollLeft>=m;b.parentElement.hidden=m<=0})}
let keep=false;
function land(back){stopTimer();bub='';wipeK='';bk=null;sel=null;pkO='';pkQ='';why=false;full=false;addO=false;setOpen='';if(!keep)from='';keep=false;const h=route(),d=(h.match(/^#\/d\/(\w+)$/)||[])[1];if(d&&by(d)){st.recent=[d,...st.recent.filter(x=>x!==d)].slice(0,12);save()}
  q='';render();const v=$('#view');v.classList.add('in');setTimeout(()=>v.classList.remove('in'),300);scrollTo(0,back?pos[h]||0:0);at=h}
let fwd=false;
addEventListener('hashchange',()=>{const b=!fwd;fwd=false;if(b)depth=Math.max(0,depth-1);land(b)});
function go(h){if(h===route())return scrollTo(0,0);pos[at]=scrollY;fwd=true;depth++;location.hash=h}
const back=()=>depth?history.back():go('#/');

/* 타이머: 화면이 꺼졌다 켜져도 맞도록 끝나는 시각으로 잰다 */
let ti=0,end=0,ac=null;
function stopTimer(){clearInterval(ti);ti=0}
/* 기록·찻장 버튼을 눌러 화면을 다시 그려도 타이머는 계속 간다 */
function tick(){const l=Math.max(0,Math.ceil((end-Date.now())/1000)),o=$('#tm'),b=$('#tmb');if(o){o.textContent=mmss(l);b.textContent=l?'멈추기':'다시 시작'}if(!l){stopTimer();toast('다 됐어요. 맛있게 드세요!');if(navigator.vibrate)navigator.vibrate([200,100,200]);beep()}}
function timer(b){const s=+b.dataset.s;if(ti){stopTimer();$('#tm').textContent=mmss(s);b.textContent='타이머 시작';return}
  try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}
  end=Date.now()+s*1000;ti=setInterval(tick,200);tick()}
function beep(){if(!ac)return;[0,.35,.7].forEach(t=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=880;g.gain.setValueAtTime(.2,ac.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+t+.3);o.connect(g).connect(ac.destination);o.start(ac.currentTime+t);o.stop(ac.currentTime+t+.3)})}
async function share(d){const url=location.href.split('#')[0]+'#/d/'+d.id,text=`${d.e} ${d.n} — ${d.line}\n양: ${d.brew.amt}\n온도: ${d.brew.t===null?'차게':d.brew.t+'℃'}${d.brew.s?` · 시간: ${dur(d.brew.s)}`:''}\n비법: ${d.tip}`;   // 건강 정보와 점수는 넣지 않는다
  try{if(navigator.share)return await navigator.share({title:'오늘찻상 · '+d.n,text,url});await navigator.clipboard.writeText(text+'\n'+url);toast('내용을 복사했어요')}catch(e){if(e.name!=='AbortError')toast('공유하지 못했어요')}}
function voice(b){const r=new SR();r.lang='ko-KR';r.onresult=e=>{const v=e.results[0][0].transcript.trim().replace(/[.。]$/,''),L=R.search(v,D);if(L[0]&&!R.ALCOHOL.test(v))go('#/d/'+L[0].id);else if(sitHit(v))sitGo(sitHit(v).k);else{q=v;render()}};r.onerror=()=>toast('듣지 못했어요. 다시 눌러 말씀해 주세요.');r.onend=()=>b.removeAttribute('aria-pressed');b.setAttribute('aria-pressed','true');r.start()}
function sitGo(k){if(!isOn(k))pkSet('now',k);q='';toast(`지금 상황에 '${ALLP.find(x=>x.k===k).n}'을(를) 넣고 맞는 음료를 찾았어요`);go('#/sit')}
/* 다른 음료 보기: 처음 본 음료에서 시작해 추천 15위까지 차례로 넘긴다. 뒤로 가기는 처음 화면으로 간다 */
function other(){const c=route().slice(4);from=from||c;const L=homeList().map(r=>r.d.id).filter(x=>x!==from);if(R.evaluate(by(from),ctx()).score!==null)L.unshift(from);const n=L[(L.indexOf(c)+1)%L.length];if(!n||n===c)return;keep=true;fwd=true;location.replace('#/d/'+n)}
const tog=(a,v)=>a.includes(v)?a.splice(a.indexOf(v),1):a.push(v);
document.addEventListener('click',e=>{
  if(document.querySelector('.ptip')&&!e.target.closest('.ptip,.ptile'))closeTip();
  const b=e.target.closest('button');if(!b){if(bub&&!e.target.closest('.bub')){bub='';render()}if(pkO&&!addO&&!e.target.closest('.pkr'))pkShow('');return}const s=b.dataset;
  const draw=()=>{const y=scrollY,l=document.querySelector('.pkl:not([hidden])'),ly=l?l.scrollTop:0,f=b.id?'#'+b.id:Object.entries(s).map(([k,v])=>`[data-${k}="${CSS.escape(v)}"]`).join('');render();if(ti)tick();const l2=document.querySelector('.pkl:not([hidden])');if(l2)l2.scrollTop=ly;scrollTo(0,y);const t=f&&document.querySelector('#view '+f);if(t)t.focus({preventScroll:true})};
  if(s.go)go(s.go);else if(s.back)back();
  else if(s.pt){if(!s.v)return;pkSet(s.pt,s.v);pkQ='';draw()}
  else if(s.pkt){if(pkO===s.pkt){if(s.pkt==='shelf')addO=false;pkShow('');if(s.pkt==='shelf')draw()}else pkShow(s.pkt)}
  else if(s.tg){const k=s.tg.slice(2),o={like:'hate',hate:'like'}[k];tog(st.p[k],s.v);st.p[o]=st.p[o].filter(x=>x!==s.v);save();draw()}
  else if(s.bub){bub=bub===s.bub?'':s.bub;draw()}else if(s.time){now.time=s.time;bub='';off=0;uo=0;draw()}
  else if('cf' in s){cf=s.cf;off=0;bub='';draw()}else if('foc' in s){foc=s.foc;uo=0;bub='';draw()}
  else if(s.more){off++;draw()}else if(s.unext){uo++;why=false;draw()}else if(s.other)other()
  else if(s.why){why=!why;draw()}else if(s.full){full=!full;draw()}
  else if(s.sitgo)sitGo(s.sitgo);
  else if(b.id==='catb')route()==='#/cat'?back():go('#/cat');
  else if(b.id==='clr'){q='';$('#q').value='';$('#sg').innerHTML='';b.hidden=true;$('#q').focus()}
  else if(s.tab){tab=s.tab;draw()}else if(s.tile)openTip(b);
  else if(s.rail)$('#'+s.rail).scrollBy({left:+s.dir*280,behavior:'smooth'});
  else if(s.fview){fview=s.fview==='open'||!fview;draw()}
  else if(s.add){addO=!addO;pkO=addO?'shelf':'';pkQ='';draw()}
  else if(s.frm){st.shelf=st.shelf.filter(x=>x!==s.frm);delete st.open[s.frm];save();draw();toast('찻장에서 뺐어요')}
  else if(s.conf){st.conf=true;save();back()}
  else if(s.pop){setOpen=setOpen===s.pop?'':s.pop;wipeK='';bk=null;bub='';draw()}
  else if(s.drank){let t=Date.now();while(st.log.some(x=>x.t===t))t++;st.log.push({i:s.drank,t,c:1});save();draw();toast(`기록했어요 · 오늘 카페인 ${mgOf(today())}mg`)}
  else if(s.day){sel=s.day;draw()}
  else if(s.cup){const x=st.log.find(x=>x.t===+s.t);x.c=Math.min(3,Math.max(.5,x.c+(s.cup==='+'?.5:-.5)));save();draw()}
  else if(s.del){st.log=st.log.filter(x=>x.t!==+s.del);save();draw();toast('기록을 지웠어요')}
  else if(s.open){st.open[s.open]=R.dayKey(Date.now());save();draw()}
  else if(b.id==='bksave')bkSave();else if(b.id==='bkopen')$('#bkf').click();else if(b.id==='bkno'){bk=null;draw()}
  else if(b.id==='bkyes'){st=bk;bk=null;save();look();draw();toast('백업을 불러왔어요')}
  else if(s.shelf){tog(st.shelf,s.shelf);if(!st.shelf.includes(s.shelf))delete st.open[s.shelf];save();draw();toast(st.shelf.includes(s.shelf)?'찻장에 넣었어요':'찻장에서 뺐어요')}
  else if(s.share)share(by(s.share));else if(s.opt){st[s.opt]=s.v;bub='';save();look();draw()}
  else if(b.id==='tmb')timer(b);else if(b.id==='voice')voice(b);
  else if(s.clr){if(!b.dataset.on){b.dataset.on=1;b.textContent='한 번 더 누르면 지워요';setTimeout(()=>{delete b.dataset.on;b.textContent='모두 지우기'},4000)}else{st.recent=[];save();draw();toast('최근 본 음료를 지웠어요')}}
  else if(s.wipe){const k=s.wipe;if(wipeK!==k){wipeK=k;draw()}else{wipeK='';if(k==='all'){st=fresh();now.sit=[];now.food=[];now.time=null;foc='';cf='';try{localStorage.removeItem(KEY)}catch(e){}look()}else{st[k]=[];if(k==='shelf')st.open={};save()}draw();toast(k==='all'?'모든 정보를 지웠어요':'지웠어요')}}});
document.addEventListener('input',e=>{const x=e.target;if(x.id==='q'){q=x.value;$('#sg').innerHTML=sugg();$('#clr').hidden=!q}else if(x.id&&x.id.startsWith('pq-')){const k=x.id.slice(3);if(pkO!==k)pkShow(k);pkQ=x.value;$('#pl-'+k).innerHTML=pkRows(k)}});
document.addEventListener('focusin',e=>{const i=e.target.id||'';if(i.startsWith('pq-')&&pkO!==i.slice(3))pkShow(i.slice(3));if(i==='q')e.target.select()});
document.addEventListener('submit',e=>{e.preventDefault();const k=e.target.dataset.pf;
  if(k){const L=pkQ.trim()?pkFind(k):[];if(L.length===1&&!PK[k].on(L[0].k)){pkSet(k,L[0].k);pkQ='';render()}return}
  const v=$('#q').value,L=R.search(v,D),h=sitHit(v);if(R.ALCOHOL.test(v))return;if(L[0])go('#/d/'+L[0].id);else if(h)sitGo(h.k)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeTip();if(bub){bub='';render()}else if(pkO&&!addO)pkShow('')}});
document.addEventListener('change',e=>{const x=e.target;if(x.id==='bkf'&&x.files[0])bkRead(x.files[0]);
  else if(x.id==='kg'){const v=parseFloat(x.value);st.kg=v>=5&&v<=200?v:null;if(x.value&&!st.kg)toast('5~200 사이로 넣어 주세요');save();render()}
  else if(x.dataset.od){const v=x.value;if(DAY.test(v)&&v<=R.dayKey(Date.now()))st.open[x.dataset.od]=v;else delete st.open[x.dataset.od];save();const y=scrollY;render();scrollTo(0,y)}});
/* 켜 둔 채 날이 바뀌면 오늘 합계를 새로 그린다 */
let dk=R.dayKey(Date.now());document.addEventListener('visibilitychange',()=>{const k=R.dayKey(Date.now());if(!document.hidden&&k!==dk){dk=k;if(!ti)render()}});
look();land();
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
