// 오늘찻상 서비스워커: 앱 파일만 저장해 인터넷 없이도 열리게 한다. 사용자가 입력한 정보는 여기 담지 않는다.
// 앱 파일을 바꾸면 CACHE 번호와 app.js의 APP_VERSION을 함께 올린다
const CACHE="oneulchatsang-v39";
const SHELL=["./","index.html","style.css?v=39","data.js?v=39","data-more.js?v=39","health.js?v=39","rules.js?v=39","app.js?v=39","privacy.html","install.html","sources.html","manifest.webmanifest","icon-192.png","icon-512.png","apple-touch-icon.png","howto/01-home.webp","howto/02-result.webp","howto/03-brew.webp","howto/04-cat.webp","howto/05-sit.webp","howto/06-prof.webp","howto/07-shelf.webp","howto/08-add.webp","howto/09-share.webp","howto/10-set.webp","splash/cup.webp","splash/wisp.webp","splash/steam-1.webp","splash/steam-2.webp","splash/font.woff2"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("oneulchatsang-")&&k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim()});
// 새 버전이 바로 반영되도록 인터넷 먼저, 안 되면 저장해 둔 것
self.addEventListener("fetch",e=>{const url=new URL(e.request.url);if(e.request.method!=="GET"||url.origin!==location.origin)return;
  const saved=()=>caches.open(CACHE).then(c=>c.match(e.request,{ignoreSearch:true}).then(m=>m||(e.request.mode==="navigate"?c.match("index.html"):undefined)));
  e.respondWith(fetch(e.request,{cache:"no-cache"}).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return r}return saved().then(m=>m||r)}).catch(()=>saved().then(m=>m||Response.error())))});
