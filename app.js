/* 오늘찻상 화면. 자료는 data.js, 점수 규칙은 rules.js */
(()=>{
const APP_VERSION='v3',KEY='oneulchatsang.v1';
const {SRC,D,SIT,FOOD,TIME,TASTE,CATS}=CHA,R=RULE;
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const by=id=>D.find(d=>d.id===id);
const LISTS={al:R.AL,med:R.MED,etc:R.ETC,like:R.LIKE,hate:R.LIKE};
const fresh=()=>({p:{al:[],med:[],etc:[],like:[],hate:[]},kg:null,shelf:[],open:{},log:[],recent:[],fs:'m',bright:'auto'});
/* 저장된 값은 아는 것만 골라 읽는다 */
const arr=(a,ok)=>Array.isArray(a)?[...new Set(a)].filter(ok):[];
const DAY=/^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/,KEEP=60;
function clean(o){const s=fresh();if(!o||typeof o!=='object')return s;for(const k in LISTS)s.p[k]=arr(o.p&&o.p[k],v=>LISTS[k].some(x=>x[0]===v));
  if(o.kg>=5&&o.kg<=200)s.kg=+o.kg;s.shelf=arr(o.shelf,by);for(const i of s.shelf){const v=o.open&&o.open[i];if(typeof v==='string'&&DAY.test(v))s.open[i]=v}
  if(Array.isArray(o.log))s.log=o.log.filter(x=>x&&by(x.i)&&Number.isFinite(x.t)&&x.t>Date.now()-KEEP*864e5&&x.t<Date.now()+864e5&&[.5,1,1.5,2,2.5,3].includes(x.c)).map(({i,t,c})=>({i,t,c})).slice(-1000);
  s.recent=arr(o.recent,by).slice(0,8);if(['s','m','l'].includes(o.fs))s.fs=o.fs;if(['light','dark'].includes(o.bright))s.bright=o.bright;return s}
function load(){try{return clean(JSON.parse(localStorage.getItem(KEY)))}catch(e){return fresh()}}
let st=load();const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
/* 오늘 고른 상황은 저장하지 않는다 */
const now={sit:[],food:[],time:null};let cat=null,q='',bub=false;
const time=()=>now.time||R.timeOf(new Date().getHours());
const ctx=o=>Object.assign({sit:now.sit,food:now.food,time:time(),season:R.seasonOf(new Date().getMonth()),p:st.p,had:mgOf(today()),limit:limit()},o);
const dayLog=k=>st.log.filter(x=>R.dayKey(x.t)===k),today=()=>dayLog(R.dayKey(Date.now())),mgOf=L=>Math.round(L.reduce((s,x)=>s+(by(x.i).caf||0)*x.c,0)),limit=()=>R.limitOf(st.p.etc,st.kg);
const seed=()=>new Date().toDateString();
const tlab=()=>TIME.find(x=>x[0]===time())[1];
function look(){const r=document.documentElement;r.style.setProperty('--fs',{s:1,m:1.125,l:1.3}[st.fs]);if(st.bright==='auto')r.removeAttribute('data-bright');else r.dataset.bright=st.bright}
let tt=0;const toast=m=>{const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,2600)};

/* 부품 */
const chips=(L,on,k,ic=1)=>`<div class="chips">${L.map(x=>`<button class="chip" data-tg="${k}" data-v="${x[0]}" aria-pressed="${on.includes(x[0])}">${ic?`<span class="e" aria-hidden="true">${x[1]}</span>${x[2]}`:x[1]}</button>`).join('')}</div>`;
const ring=r=>{const [l,c]=R.band(r.score);return r.score===null?'<span class="dng">위험</span>':`<span class="rw ${c}"><span class="ring"><b>${r.score}</b><small>점</small></span></span>`};
const row=(r,sub)=>`<button class="row" data-go="#/d/${r.d.id}"><span class="ic" aria-hidden="true">${r.d.e}</span><span class="rt"><b>${r.d.n}</b><small>${esc(sub||r.danger[0]||r.warn[0]||r.d.line)}</small></span>${ring(r)}</button>`;
const GEAR='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M5.300 18.700l2.100-2.100M16.600 7.400l2.100-2.100"/></svg>';
const top=l=>`<div class="top"><span class="eb">${l}</span><button class="ib" data-go="#/set" aria-label="설정">${GEAR}</button></div>`;
const bar=t=>`<div class="tbar"><button class="ib bk" data-back="1" aria-label="뒤로"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><h1>${esc(t)}</h1><span></span></div>`;
const bubble=()=>`<div class="bsw"><button class="bsb" data-bub="1" aria-expanded="${bub}">${tlab()}<i></i></button>${bub?`<div class="bub"><div>${TIME.map(([k,l])=>`<button data-time="${k}" aria-pressed="${time()===k}">${l}</button>`).join('')}</div></div>`:''}</div>`;
const health=()=>[...st.p.al,...st.p.med,...st.p.etc].length;
const hrow=()=>`<button class="row" data-go="#/prof" style="margin-top:12px"><span class="ic" aria-hidden="true">🩺</span><span class="rt"><b>${health()?'내 정보 반영 중':'알레르기·약·취향 입력'}</b><small>${health()?`${health()}가지를 점수에 반영해요`:'피해야 할 음료를 먼저 걸러 드려요'}</small></span><em aria-hidden="true">›</em></button>`;
const meter=()=>{const v=mgOf(today()),l=limit(),over=l&&v>l;return `<div class="mt" role="img" aria-label="오늘 카페인 ${v}mg${l?', 권고량 '+l+'mg':''}"><i style="width:${l?Math.min(100,v/l*100):0}%"${over?' class="over"':''}></i></div><small class="mtl">${l?(over?`⚠️ 권고량 ${l}mg을 넘었어요`:`권고량 ${l}mg까지 ${l-v}mg 남았어요`):'몸무게를 넣으면 권고량을 계산해 드려요'}</small>`};
const cafRow=()=>`<button class="row cafr" data-go="#/log"><span class="ic" aria-hidden="true">📒</span><span class="rt"><b>오늘 카페인 ${mgOf(today())}mg · ${today().length}번</b>${meter()}</span><em aria-hidden="true">›</em></button>`;
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;

/* 화면 */
function best(o){return R.rank(D,ctx(o),seed()).filter(r=>r.score!==null)}
function recCard(r,label){return `<button class="rec" data-go="#/d/${r.d.id}"><span class="bdg">${label}</span><div class="bd"><span aria-hidden="true">${r.d.e}</span><span><small>${r.d.cat}</small><b>${r.d.n}</b><small>${R.band(r.score)[0]} · ${r.score}점</small></span></div><ul class="ok"><li><b>✓</b><span><strong>${r.why[0][0]}</strong> · ${r.why[0][1]}</span></li></ul><span class="more">맛있게 마시는 법 ›</span></button>`}
function sugg(){if(!q)return '';const L=R.search(q,D).slice(0,8);
  if(R.ALCOHOL.test(q))return '<div class="sg"><p>술과 논알코올 술은 다루지 않아요. 술은 오늘술상에서 찾아보세요.</p></div>';
  return `<div class="sg">${L.length?L.map(d=>`<button data-go="#/d/${d.id}"><span>${d.e} ${d.n}</span><small>${d.cat}</small></button>`).join(''):`<p>'${esc(q)}'은(는) 아직 없어요. 다른 이름이나 초성으로 찾아보세요.</p>`}</div>`}
function home(){
  const pick=['nokcha','americano','yuja','chamomile','hongcha','sparkling','bori','latte'].map(by),rc=st.recent.map(by),r=best({sit:[],food:[]}).find(x=>!x.d.gins&&!x.d.lic&&!x.d.prop&&x.d.id!=='energy');
  return top('차 먼저')+`<div class="h1r"><h1>오늘 뭐 마셔요?</h1>${bubble()}</div><p class="sub">지금 어울리는 한 잔과 맛있게 마시는 법을 알려드려요</p>
  <div class="sbox"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="q" type="search" enterkeyhint="search" placeholder="${D.length}가지 음료 이름·초성 검색" aria-label="음료 검색" autocomplete="off" value="${esc(q)}"><div id="sg">${sugg()}</div></div>
  <div class="acts">${SR?'<button class="sbtn" id="voice">음성 검색</button>':''}<button class="sbtn" data-go="#/cat">분류별 보기</button><button class="sbtn" data-go="#/sit">상황별 보기</button></div>${hrow()}${cafRow()}
  <section class="sec"><div class="sh"><h2>${rc.length?'최근 본 음료':'이런 음료는 어때요?'}</h2></div><div class="chips">${(rc.length?rc:pick).map(d=>`<button class="chip" data-go="#/d/${d.id}"><span class="e" aria-hidden="true">${d.e}</span>${d.n}</button>`).join('')}</div></section>
  <section class="sec"><div class="sh"><h2>오늘의 추천</h2><small>${tlab()} 기준</small></div>${recCard(r,'🍵 오늘의 한 잔')}</section>`}
function sitView(){
  const any=now.sit.length+now.food.length,all=R.rank(D,ctx(),seed()),L=all.filter(r=>r.score!==null),bad=all.filter(r=>r.score===null||r.cap<60).sort((a,b)=>(a.score!==null)-(b.score!==null)||b.parts.sit-a.parts.sit).slice(0,4),six=R.mix(L.filter(r=>r.score>=60&&(!any||now.sit.some(k=>r.d.sit[k]>0)||now.food.some(k=>r.d.food[k]>0))),6,3);
  return top('내 상황 먼저')+`<div class="h1r"><h1>지금 어떠세요?</h1>${bubble()}</div><p class="sub">여러 개 고를 수 있어요. 고르는 대로 추천이 바뀌어요.</p>
  <section class="sec"><div class="sh"><h2>상황</h2>${any?'<button class="lk" data-clear="1" style="margin-left:auto">모두 풀기</button>':''}</div>${chips(SIT,now.sit,'sit')}</section>
  <section class="sec"><div class="sh"><h2>함께 먹는 것</h2></div>${chips(FOOD,now.food,'food')}</section>
  <section class="sec"><div class="sh"><h2>${any?'이 한 잔 어때요?':'지금 시간에 어울리는 한 잔'}</h2></div>${recCard(six[0]||L[0],'1위')}<div class="grid" style="margin-top:10px">${six.slice(1).map(r=>row(r,r.warn[0]||r.why[0][1])).join('')}</div></section>
  ${bad.length?`<section class="sec"><div class="sh"><h2>지금은 피하면 좋아요</h2></div><div class="grid">${bad.map(r=>row(r)).join('')}</div></section>`:''}${hrow()}`}
function openRow(d){const k=st.open[d.id];if(!k)return `<div class="opn"><button class="lk" data-open="${d.id}">오늘 개봉했어요</button></div>`;
  const n=R.daysSince(k,Date.now()),f=R.FRESH[d.cat],l=f&&f-n;return `<div class="opn"><label>개봉일 <input type="date" data-od="${d.id}" value="${k}" max="${R.dayKey(Date.now())}"></label><span class="dday${f&&l<=7?' soon':''}">${!f?`개봉 ${n}일째`:l>0?`향 좋은 기간 ${l}일 남음`:'향이 약해졌을 수 있어요'}</span></div>`}
function shelfView(){
  const mine=R.rank(st.shelf.map(by),ctx(),seed()),any=now.sit.length+now.food.length;
  return top('내 찻장')+`<div class="h1r"><h1>${mine.length?`${mine.length}가지 있어요`:'찻장이 비어 있어요'}</h1>${mine.length?bubble():''}</div><p class="sub">${mine.length?`${any?'고른 상황과 시간':'지금 시간'}에 맞는 순서로 보여 드려요.`:'집에 있는 차와 커피를 골라 두면 그중에서 추천해 드려요.'}</p>
  ${mine.length?`<section class="sec"><div class="grid">${mine.map(r=>`<div class="shf">${row(r)}${openRow(r.d)}</div>`).join('')}</div><p class="nt">향이 좋은 기간은 앱에서 정한 일반적인 기준이에요. 먹어도 되는 기한은 포장지의 날짜를 따르세요.</p></section>`:''}
  <section class="sec"><div class="sh"><h2>찻장에 넣기</h2><small>누르면 넣고, 다시 누르면 빼요</small></div><div class="chips hs" style="margin-bottom:12px">${CATS.map(([n,e])=>`<button class="chip" data-cat="${n}" aria-pressed="${(cat||CATS[0][0])===n}"><span class="e" aria-hidden="true">${e}</span>${n}</button>`).join('')}</div>${chips(D.filter(d=>d.cat===(cat||CATS[0][0])).map(d=>[d.id,d.e,d.n]),st.shelf,'shelf')}</section>`}
function catView(){const c=cat||CATS[0][0];return bar('분류별 보기')+`<div class="chips hs">${CATS.map(([n,e])=>`<button class="chip" data-cat="${n}" aria-pressed="${c===n}"><span class="e" aria-hidden="true">${e}</span>${n}</button>`).join('')}</div><div class="grid" style="margin-top:12px">${R.rank(D.filter(d=>d.cat===c),ctx(),seed()).map(r=>row(r)).join('')}</div>`}
const mmss=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
const dur=s=>s>=3600?`${s/3600}시간`:s>=60?`${Math.floor(s/60)}분${s%60?` ${s%60}초`:''}`:`${s}초`;
function link(k){const s=SRC[k];return s?`<br><a href="${s[1]}" target="_blank" rel="noopener">출처: ${s[0]} ↗</a>`:''}
function drink(d){
  const r=R.evaluate(d,ctx()),b=d.brew,alt=R.evaluate(by(d.alt),ctx()),on=st.shelf.includes(d.id),fd=FOOD.filter(([k])=>(d.food[k]||0)>=2).sort((x,y)=>d.food[y[0]]-d.food[x[0]]);
  const picked=[...now.sit.map(k=>SIT.find(x=>x[0]===k)[2]),...now.food.map(k=>FOOD.find(x=>x[0]===k)[2])];
  return bar(d.n)+`<section class="pk" style="margin-top:0"><p class="pe">${tlab()}에 마신다면${picked.length?' · '+picked.join(' · '):''}</p><div class="pm"><span class="til" aria-hidden="true">${d.e}</span><span class="pt"><b>${d.n}</b><span class="sub" style="margin:0">${d.line}</span><span class="tg"><span>${d.cat}</span><span>${d.caf?`카페인 약 ${d.caf}mg`:'무카페인'}</span></span></span>${ring(r)}</div>
  ${r.danger.length?`<div class="danger" role="alert">${r.danger.map(esc).join('<br>')} 드시지 마세요.</div>`:''}
  <div class="wy"><h2>${r.score===null?'왜 위험해요?':'왜 이 점수예요?'}</h2>${r.score===null?'':`<span class="${R.band(r.score)[1]}"><b>${R.band(r.score)[0]}</b></span>`}</div>
  <ul class="ok">${r.score===null?'':r.why.map(w=>`<li><b>✓</b><span><strong>${w[0]}</strong> · ${w[1]}</span></li>`).join('')}${(r.score===null?r.danger:[]).concat(r.warn).map(w=>`<li class="no"><b>!</b><span>${esc(w)}</span></li>`).join('')}</ul>
  ${r.score===null?'':`<button class="btn w" data-drank="${d.id}">마셨어요</button>`}<div class="btns" style="margin-top:8px"><button class="btn g" data-shelf="${d.id}" aria-pressed="${on}">${on?'찻장에서 빼기':'찻장에 넣기'}</button><button class="btn g" data-share="${d.id}">공유하기</button></div></section>
  ${r.score===null?'':`<section class="brew"><h2>맛있게 마시는 법</h2><div class="spec"><div class="a"><small>양</small><b>${b.amt}</b></div><div><small>온도</small><b>${b.t===null?'차게':b.t+'℃'}</b></div><div><small>시간</small><b>${b.s?dur(b.s):'바로'}</b></div></div><ol>${b.how.map(x=>`<li>${x}</li>`).join('')}</ol>
  ${b.s&&b.s<=3600?`<div class="tmr"><output id="tm" aria-live="off">${mmss(b.s)}</output><button class="btn" id="tmb" data-s="${b.s}">타이머 시작</button></div>`:''}<p><b>🧊 차갑게</b> ${b.ice}</p><p><b>💡 비법</b> ${d.tip}</p></section>`}
  <section class="sec panel"><h2>맛</h2><div class="taste">${TASTE.map((t,i)=>`<div><span>${t}</span><i style="--v:${d.taste[i]*20}%"></i><small>${['없음','약함','약함','보통','강함','강함'][d.taste[i]]}</small></div>`).join('')}</div></section>
  ${fd.length?`<section class="sec"><div class="sh"><h2>함께하면 좋은 것</h2></div><div class="chips">${fd.map(([k,e,l])=>`<span class="chip"><span class="e" aria-hidden="true">${e}</span>${l}</span>`).join('')}</div></section>`:''}
  <section class="sec panel"><h2>알아 두면 좋아요</h2><ul class="fct">${d.facts.map(f=>`<li><span class="ev ${f[1]}">${f[1]==='r'?'연구':'전통'}</span>${f[0]}${link(f[2])}</li>`).join('')}<li><span class="ev">카페인</span>${d.caf?`${d.ml}ml 한 잔에 약 ${d.caf}mg${d.cs==='est'?'(추정)':''}. 제품과 우리는 법에 따라 달라요.`:'원래 들어 있지 않아요.'}${link(d.caf?d.cs:'')}</li>${d.su>=2?'<li><span class="ev">당류</span>단맛을 넣는 음료라 당이 많은 편이에요.</li>':''}</ul></section>
  ${alt.score===null?'':`<section class="sec"><div class="sh"><h2>대신 마신다면</h2></div>${row(alt,alt.d.line)}</section>`}`}
const pick=(t,s,k)=>`<h3>${t}</h3>${s?`<p>${s}</p>`:''}${chips(LISTS[k],st.p[k],'p.'+k,0)}`;
const prof=()=>bar('내 정보와 취향')+`<p class="sub">고르는 대로 저장돼요. 이 휴대폰 안에만 저장되고 어디로도 보내지 않아요.</p><div class="panel">${pick('좋아하는 맛','','like')}${pick('싫어하는 맛','','hate')}</div><div class="panel">${pick('알레르기','든 음료는 점수 대신 위험으로 표시해요. 여기 없는 알레르기는 원재료를 꼭 확인하세요.','al')}</div><div class="panel">${pick('드시는 약','부딪힐 수 있는 음료를 알려 드려요. 모든 약을 가려내지는 못해요.','med')}</div><div class="panel">${pick('해당하는 것','','etc')}</div><button class="btn w" data-back="1">완료</button>`;
const seg=(L,v,k)=>`<div class="seg" style="margin-top:8px">${L.map(([a,l])=>`<button data-opt="${k}" data-v="${a}" aria-selected="${v===a}">${l}</button>`).join('')}</div>`;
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
async function bkRead(f){try{if(f.size>2e6)throw 0;const o=JSON.parse(await f.text());if(!o||o.app!=='oneul-chatsang'||!o.data)throw 0;bk=clean(o.data);render()}catch(e){bk=null;toast('오늘찻상 백업 파일이 아니에요')}}
const bkBox=()=>`<div class="panel"><h2>백업과 복원</h2><p>휴대폰을 바꾸기 전에 파일로 저장해 두세요. 파일에 알레르기·약 정보가 들어 있으니 다른 사람에게 보내지 마세요.</p>${bk?`<div class="bkq"><p>${bkInfo(bk)}을(를) 불러와요. 지금 있는 내용은 모두 바뀌어요.</p><div class="btns"><button class="btn g" id="bkno">취소</button><button class="btn" id="bkyes">불러오기</button></div></div>`:`<div class="btns" style="margin-top:0"><button class="btn g" id="bksave">파일로 저장</button><button class="btn g" id="bkopen">파일 불러오기</button></div><input type="file" id="bkf" accept=".json,application/json" hidden>`}</div>`;
let wipe=false;
const setv=()=>bar('설정')+`<div class="panel"><h2>글자 크기</h2>${seg([['s','작게'],['m','보통'],['l','크게']],st.fs,'fs')}</div><div class="panel"><h2>화면 밝기</h2>${seg([['auto','휴대폰 설정'],['light','밝게'],['dark','어둡게']],st.bright,'bright')}</div>${hrow()}<button class="row" data-go="#/about" style="margin-top:8px"><span class="ic">ℹ️</span><span class="rt"><b>안전 안내와 출처</b></span><em>›</em></button><a class="row" href="privacy.html" style="margin-top:8px;color:inherit;text-decoration:none"><span class="ic">🔒</span><span class="rt"><b>개인정보처리방침</b></span><em>›</em></a>${bkBox()}<div class="panel"><h2>내 정보 지우기</h2><p>취향, 건강 정보, 찻장, 마신 기록, 최근 본 음료를 모두 지워요. 되돌릴 수 없어요.</p><button class="go" id="wipe">${wipe?'한 번 더 누르면 지워요':'모두 지우기'}</button></div><p class="nt">오늘찻상 ${APP_VERSION}</p>`;
const about=()=>bar('안전 안내와 출처')+`<div class="panel"><h2>꼭 읽어 주세요</h2><ul class="src"><li>오늘찻상은 의료기기가 아니며 질병을 진단·치료·예방하지 않아요.</li><li>앱의 내용을 이유로 약을 끊거나 바꾸지 마세요.</li><li>모든 알레르기와 약을 가려낼 수는 없어요. 원재료를 확인하고 의사·약사와 상담하세요.</li><li>숨쉬기 어렵거나 얼굴이 붓는 등 심한 반응이 있으면 바로 119에 연락하세요.</li><li>돌이 안 된 아기에게는 꿀이 든 음료를 주지 마세요.</li></ul></div><div class="panel"><h2>점수는 이렇게 정해요</h2><p>상황 40 · 맛과 취향 30 · 음식 궁합 15 · 계절과 시간 15점이에요. 알레르기, 약, 카페인 같은 안전 기준은 먼저 적용해서, 걸리면 점수가 높아질 수 없어요.</p></div><div class="panel"><h2>'연구'와 '전통' 표시</h2><p>'연구'는 사람을 대상으로 한 연구나 공공기관 자료가 있다는 뜻이고, 효과를 보장하지는 않아요. '전통'은 예부터 그렇게 마셔 왔다는 뜻이에요. 맛, 우리는 법, 어울림은 일반적인 방법을 앱에서 정리한 것이라 포장지 안내가 다르면 그쪽을 따르세요.</p></div><div class="panel"><h2>하루 카페인 권고량</h2><p>성인 400mg 이하, 임신부 300mg 이하, 어린이·청소년은 체중 1kg당 2.5mg 이하예요. (식품의약품안전처)</p></div><div class="panel"><h2>출처</h2><ul class="src">${Object.values(SRC).map(s=>`<li><a href="${s[1]}" target="_blank" rel="noopener">${s[0]} ↗</a></li>`).join('')}</ul></div>`;

/* 이동: 해시 주소를 써서 휴대폰 뒤로 가기와 화면의 ‹ 버튼이 같은 기록을 쓴다 */
const pos={};let at='',depth=0;
const route=()=>location.hash||'#/';
function render(){const h=route(),m=h.match(/^#\/d\/(\w+)$/),d=m&&by(m[1]);
  $('#view').innerHTML=d?drink(d):h==='#/sit'?sitView():h==='#/shelf'?shelfView():h==='#/cat'?catView():h==='#/log'?logView():h==='#/prof'?prof():h==='#/set'?setv():h==='#/about'?about():home();
  for(const [i,x] of [['t-home','#/'],['t-sit','#/sit'],['t-shelf','#/shelf']])$('#'+i).setAttribute('aria-selected',h===x);
  document.title=(d?d.n+' · ':'')+'오늘찻상'}
function land(back){stopTimer();bub=false;wipe=false;bk=null;sel=null;const h=route(),d=(h.match(/^#\/d\/(\w+)$/)||[])[1];if(d&&by(d)){st.recent=[d,...st.recent.filter(x=>x!==d)].slice(0,8);save()}
  q='';render();const v=$('#view');v.classList.add('in');setTimeout(()=>v.classList.remove('in'),300);scrollTo(0,back?pos[h]||0:0);at=h}
let fwd=false;
addEventListener('hashchange',()=>{const b=!fwd;fwd=false;if(b)depth=Math.max(0,depth-1);land(b)});
function go(h){if(h===route())return scrollTo(0,0);pos[at]=scrollY;fwd=true;depth++;location.hash=h}
const back=()=>depth?history.back():go('#/');

/* 타이머: 화면이 꺼졌다 켜져도 맞도록 끝나는 시각으로 잰다 */
let ti=0,end=0,ac=null;
function stopTimer(){clearInterval(ti);ti=0}
function timer(b){const s=+b.dataset.s,o=$('#tm');if(ti){stopTimer();o.textContent=mmss(s);b.textContent='타이머 시작';return}
  try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}
  end=Date.now()+s*1000;b.textContent='멈추기';ti=setInterval(()=>{const l=Math.max(0,Math.ceil((end-Date.now())/1000));o.textContent=mmss(l);if(!l){stopTimer();b.textContent='다시 시작';toast('다 됐어요. 맛있게 드세요!');if(navigator.vibrate)navigator.vibrate([200,100,200]);beep()}},200)}
function beep(){if(!ac)return;[0,.35,.7].forEach(t=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=880;g.gain.setValueAtTime(.2,ac.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+t+.3);o.connect(g).connect(ac.destination);o.start(ac.currentTime+t);o.stop(ac.currentTime+t+.3)})}
async function share(d){const url=location.href.split('#')[0]+'#/d/'+d.id,text=`${d.e} ${d.n} — ${d.line}\n양: ${d.brew.amt}\n온도: ${d.brew.t===null?'차게':d.brew.t+'℃'}${d.brew.s?` · 시간: ${dur(d.brew.s)}`:''}\n비법: ${d.tip}`;   // 건강 정보와 점수는 넣지 않는다
  try{if(navigator.share)return await navigator.share({title:'오늘찻상 · '+d.n,text,url});await navigator.clipboard.writeText(text+'\n'+url);toast('내용을 복사했어요')}catch(e){if(e.name!=='AbortError')toast('공유하지 못했어요')}}
function voice(b){const r=new SR();r.lang='ko-KR';r.onresult=e=>{const v=e.results[0][0].transcript.trim().replace(/[.。]$/,''),L=R.search(v,D);if(L[0]&&!R.ALCOHOL.test(v))go('#/d/'+L[0].id);else{q=v;render()}};r.onerror=()=>toast('듣지 못했어요. 다시 눌러 말씀해 주세요.');r.onend=()=>b.removeAttribute('aria-pressed');b.setAttribute('aria-pressed','true');r.start()}
const tog=(a,v)=>a.includes(v)?a.splice(a.indexOf(v),1):a.push(v);
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b){if(bub){bub=false;render()}return}const s=b.dataset;
  const draw=()=>{const y=scrollY,hs=document.querySelector('.hs'),x=hs?hs.scrollLeft:0;const f=s.tg?`[data-tg="${s.tg}"][data-v="${s.v}"]`:s.opt?`[data-opt="${s.opt}"][data-v="${s.v}"]`:s.bub?'[data-bub]':s.day?`[data-day="${s.day}"]`:s.cup?`[data-cup="${s.cup}"][data-t="${s.t}"]`:s.shelf?'[data-shelf]':b.id?'#'+b.id:null;render();const h2=document.querySelector('.hs');if(h2)h2.scrollLeft=x;scrollTo(0,y);if(f&&$(f))$(f).focus({preventScroll:true})};
  if(s.go)go(s.go);else if(s.back)back();
  else if(s.tg){const [a,k]=s.tg.split('.');if(k){tog(st.p[k],s.v);const o={like:'hate',hate:'like'}[k];if(o)st.p[o]=st.p[o].filter(x=>x!==s.v);save()}else if(a==='shelf'){tog(st.shelf,s.v);if(!st.shelf.includes(s.v))delete st.open[s.v];save()}else tog(now[a],s.v);draw()}
  else if(s.bub){bub=!bub;draw()}else if(s.time){now.time=s.time;bub=false;draw()}
  else if(s.clear){now.sit=[];now.food=[];draw()}else if(s.cat){cat=s.cat;draw()}
  else if(s.drank){let t=Date.now();while(st.log.some(x=>x.t===t))t++;st.log.push({i:s.drank,t,c:1});save();const y=scrollY;stopTimer();render();scrollTo(0,y);toast(`기록했어요 · 오늘 카페인 ${mgOf(today())}mg`)}
  else if(s.day){sel=s.day;draw()}
  else if(s.cup){const x=st.log.find(x=>x.t===+s.t);x.c=Math.min(3,Math.max(.5,x.c+(s.cup==='+'?.5:-.5)));save();draw()}
  else if(s.del){st.log=st.log.filter(x=>x.t!==+s.del);save();draw();toast('기록을 지웠어요')}
  else if(s.open){st.open[s.open]=R.dayKey(Date.now());save();draw()}
  else if(b.id==='bksave')bkSave();else if(b.id==='bkopen')$('#bkf').click();else if(b.id==='bkno'){bk=null;draw()}
  else if(b.id==='bkyes'){st=bk;bk=null;save();look();draw();toast('백업을 불러왔어요')}
  else if(s.shelf){stopTimer();tog(st.shelf,s.shelf);if(!st.shelf.includes(s.shelf))delete st.open[s.shelf];save();draw();toast(st.shelf.includes(s.shelf)?'찻장에 넣었어요':'찻장에서 뺐어요')}
  else if(s.share)share(by(s.share));else if(s.opt){st[s.opt]=s.v;save();look();draw()}
  else if(b.id==='tmb')timer(b);else if(b.id==='voice')voice(b);
  else if(b.id==='wipe'){if(!wipe){wipe=true;draw()}else{wipe=false;st=fresh();now.sit=[];now.food=[];now.time=null;try{localStorage.removeItem(KEY)}catch(e){}look();draw();toast('모두 지웠어요')}}});
document.addEventListener('input',e=>{if(e.target.id==='q'){q=e.target.value;$('#sg').innerHTML=sugg()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&bub){bub=false;render()}if(e.target.id==='q'&&e.key==='Enter'&&!e.isComposing){const L=R.search(q,D);if(L[0]&&!R.ALCOHOL.test(q))go('#/d/'+L[0].id)}});
document.addEventListener('change',e=>{const x=e.target;if(x.id==='bkf'&&x.files[0])bkRead(x.files[0]);
  else if(x.id==='kg'){const v=parseFloat(x.value);st.kg=v>=5&&v<=200?v:null;if(x.value&&!st.kg)toast('5~200 사이로 넣어 주세요');save();render()}
  else if(x.dataset.od){const v=x.value;if(DAY.test(v)&&v<=R.dayKey(Date.now()))st.open[x.dataset.od]=v;else delete st.open[x.dataset.od];save();const y=scrollY;render();scrollTo(0,y)}});
/* 켜 둔 채 날이 바뀌면 오늘 합계를 새로 그린다 */
let dk=R.dayKey(Date.now());document.addEventListener('visibilitychange',()=>{const k=R.dayKey(Date.now());if(!document.hidden&&k!==dk){dk=k;if(!ti)render()}});
look();land();
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
