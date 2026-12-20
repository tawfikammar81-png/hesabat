/* البرنامج يفتح من غير نت: ملفات البرنامج بتتحفظ على الجهاز
   · فيه نت: بياخد أحدث نسخة (عشان F5 يجيب التحديث على طول) · لو النت بطيء أو مقطوع: من اللي على الجهاز */
const V="hb-257-7f384127",SHELL=["./","index.html","fb.js","web.js","manifest.webmanifest","icon-192.png","icon-512.png","icon-mask.png","apple-touch-icon.png","favicon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(K=>Promise.all(K.filter(k=>k!==V&&k!=="hb-fonts").map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
  if(u.hostname==="fonts.googleapis.com"||u.hostname==="fonts.gstatic.com"){e.respondWith(caches.open("hb-fonts").then(c=>c.match(r).then(m=>m||fetch(r).then(x=>{if(x.ok||x.type==="opaque")c.put(r,x.clone());return x;}))));return;}
  if(u.origin!==location.origin)return;
  e.respondWith((async()=>{const c=await caches.open(V);const key=u.pathname.endsWith("/")?new Request(u.origin+u.pathname+"index.html"):r;
    const net=fetch(r,{cache:"no-cache"}).then(x=>{if(x.ok)c.put(key,x.clone());return x;});
    const slow=new Promise(res=>setTimeout(res,4000));
    try{const x=await Promise.race([net,slow.then(()=>null)]);if(x)return x;}catch(_){}
    const m=await c.match(key,{ignoreSearch:true});if(m)return m;return net;})());});
