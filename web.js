/* ===== 🌐 256: البرنامج على النت من غير Claude =====
   · الأرقام في Firebase (جوجل) على حسابك · البرنامج نفسه على GitHub Pages
   · نفس طريقة الحفظ والدمج اللي كانت شغالة (الفهرس + الأجزاء + الدور) بس المخزن بقى جوجل
   · بيتسطّب ويفتح من غير نت (الملفات بتتحفظ على الجهاز) · الدخول بالإيميل وكلمة السر مرة واحدة على كل جهاز */
(function(){
  if(!window.FB)return;
  window.__HB_WEB=1;
  const CFG={apiKey:"AIzaSyDjKZ7urMRc-omZtVHtkulBv-Plx2YD9PQ",authDomain:"hesabat-bank.firebaseapp.com",projectId:"hesabat-bank",storageBucket:"hesabat-bank.firebasestorage.app",messagingSenderId:"731577284071",appId:"1:731577284071:web:b51aa3e601fec0537a7942"};
  const F=window.FB,app=F.initializeApp(CFG);
  const auth=F.initializeAuth(app,{persistence:[F.indexedDBLocalPersistence,F.browserLocalPersistence]});
  const fs=F.initializeFirestore(app,{localCache:F.memoryLocalCache()});
  /* المستخدم: أول ما جوجل يفتكره من الجهاز (حتى من غير نت) */
  let U=null,uRes;const uReady=new Promise(r=>uRes=r);let first=true;
  F.onAuthStateChanged(auth,u=>{U=u;if(first){first=false;uRes(u);}});
  const err=e=>{const c=String((e&&e.code)||"unavailable").replace(/^firestore\//,"");return{code:c==="resource-exhausted"?"quota_exceeded":c.replace(/-/g,"_"),message:e&&e.message};};
  const net=()=>{if(navigator.onLine===false)throw{code:"offline"};};
  const wrapSnap=s=>({id:s.id,exists:s.exists(),data:()=>s.data()});
  /* نفس شكل مخزن Claude اللي البرنامج متعود عليه */
  function mkDoc(ref,leaseRef){
    return{
      async get(){net();try{return wrapSnap(await F.getDocFromServer(ref));}catch(e){throw err(e);}},
      async set(o){net();try{await F.setDoc(ref,o);}catch(e){throw err(e);}},
      async delete(){net();try{await F.deleteDoc(ref);}catch(e){throw err(e);}},
      collection(name){const cr=F.collection(ref,name);return{
        doc(id){return mkDoc(F.doc(cr,id));},
        where(f,op,v){return{limit(n){return{async get(){net();try{const q=await F.getDocsFromServer(F.query(cr,F.where(f,op,v),F.limit(n)));return{docs:q.docs.map(wrapSnap)};}catch(e){throw err(e);}}};}};}};},
      onSnapshot(cb,ecb){return F.onSnapshot(ref,{includeMetadataChanges:false},s=>cb({exists:s.exists(),data:()=>s.data(),metadata:{hasPendingWrites:s.metadata.hasPendingWrites,fromCache:s.metadata.fromCache}}),e=>{try{ecb&&ecb(err(e));}catch(x){}});},
      /* الدور: جهاز واحد بس بيكتب في نفس الوقت */
      async acquire({holder,ttlMs}){net();if(!leaseRef)throw{code:"invalid_argument"};
        try{return await F.runTransaction(fs,async t=>{const s=await t.get(leaseRef),now=Date.now(),d=s.exists()?s.data():null;
          if(!d||!d.exp||d.exp<now||d.holder===holder){const exp=now+(ttlMs||12000);t.set(leaseRef,{holder,exp});return{acquired:true,expiresAt:new Date(exp).toISOString()};}
          return{acquired:false,expiresAt:new Date(d.exp).toISOString()};});}catch(e){throw err(e);}}};}
  /* 257: النسخ التلقائية على النت · users/<uid>/bk · مستند «i» فيه قايمة النسخ · وكل نسخة متقسمة أجزاء «<id>.<n>» */
  const bkApi=uid=>{const col=F.collection(F.doc(fs,"users",uid),"bk"),D=id=>F.doc(col,id),w=async f=>{net();try{return await f();}catch(e){throw err(e);}};
    return{idx:()=>w(async()=>{const s=await F.getDocFromServer(D("i"));return s.exists()?(s.data().L||[]):[];}),
      setIdx:L=>w(()=>F.setDoc(D("i"),{L})),
      putC:(id,i,j)=>w(()=>F.setDoc(D(id+"."+i),{j})),
      getC:(id,i)=>w(async()=>{const s=await F.getDocFromServer(D(id+"."+i));return s.exists()?s.data().j:null;}),
      delC:(id,i)=>w(()=>F.deleteDoc(D(id+"."+i)))};};
  const db={doc(path){const m=/^data\/users\/([^/]+)\/hb$/.exec(path);if(!m)throw{code:"invalid_argument"};
    return mkDoc(F.doc(fs,"users",m[1],"hb","main"),F.doc(fs,"users",m[1],"hb","lease"));},
    bk:uid=>bkApi(uid)};
  window.claude={async use(name){
    if(name==="db"){const u=await uReady;if(!u)throw{code:"noauth"};return db;}
    if(name==="user"){const u=await uReady;if(!u)throw{code:"noauth"};return{id:async()=>u.uid,email:u.email};}
    throw{code:"unsupported"};}};
  window.__hbAuth={out:()=>F.signOut(auth).then(()=>location.reload()),email:()=>U&&U.email};
  /* ===== شاشة الدخول (أول مرة على كل جهاز) ===== */
  const css=`#fbGate{position:fixed;inset:0;z-index:2000;display:grid;place-items:start center;overflow-y:auto;padding:40px 12px 50vh;background:radial-gradient(1200px 600px at 50% 25%,#2a3a5e,#1a2744 55%,#0f1830);direction:rtl;font-family:Cairo,system-ui,sans-serif}
#fbGate .bx{width:min(440px,94vw);background:#f8f3e6;border:2.5px solid #d4a245;border-radius:22px;padding:20px 18px 16px;text-align:center;color:#141c2e;box-shadow:0 30px 70px -20px #0009}
#fbGate h2{margin:4px 0 2px;font-size:22px;font-weight:900;color:#1a2744}#fbGate p{margin:4px 0 10px;color:#5b6476;font-weight:700;font-size:15px;line-height:1.6}
#fbGate label{display:block;text-align:start;font-weight:800;font-size:16px;margin-top:10px}
#fbGate input{width:100%;box-sizing:border-box;height:50px;margin-top:4px;border:2px solid #d4a245;border-radius:12px;font-size:19px;padding:0 12px;direction:ltr;text-align:left;background:#fff;color:#141c2e}
#fbGate button{all:unset;box-sizing:border-box;display:block;width:100%;text-align:center;cursor:pointer;font-weight:900;border-radius:999px}
#fbGate .go{margin-top:16px;height:52px;line-height:52px;background:#1a2744;color:#f2c46a;border:2.5px solid #d4a245;font-size:19px}
#fbGate .lnk{margin-top:10px;padding:8px;color:#1f5fb0;font-size:15px}
#fbGate .msg{min-height:1.5em;margin-top:8px;font-weight:800;font-size:15px;color:#b3261e}#fbGate .msg.ok{color:#137a49}
#fbGate .ic{font-size:34px}
body:has(#fbGate) #pwGate{display:none!important}`;
  function gate(){if(document.getElementById("fbGate"))return;const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
    const g=document.createElement("div");g.id="fbGate";let mode="in";
    const draw=()=>{g.innerHTML=`<div class="bx"><div class="ic">☁️</div><h2>${mode==="up"?"حساب جديد للبرنامج":"ادخل على حسابك"}</h2>
      <p>${mode==="up"?"مرة واحدة بس · اختار إيميل وكلمة سر للبرنامج · بعد كده كل الأجهزة بتدخل بيهم":"مرة واحدة على كل جهاز · بعد كده البرنامج بيفتح على طول حتى من غير نت"}</p>
      <label>الإيميل<input id="fbE" type="email" autocomplete="username" inputmode="email"></label>
      <label>كلمة السر${mode==="up"?" (٦ حروف أو أرقام على الأقل)":""}<input id="fbP" type="password" autocomplete="${mode==="up"?"new-password":"current-password"}"></label>
      ${mode==="up"?`<label>اكتبها تاني<input id="fbP2" type="password" autocomplete="new-password"></label>`:""}
      <button class="go" id="fbGo">${mode==="up"?"✅ اعمل الحساب وادخل":"دخول ←"}</button><div class="msg" id="fbM"></div>
      <button class="lnk" id="fbSw">${mode==="up"?"عندي حساب · ادخل":"أول مرة؟ اعمل حساب للبرنامج"}</button>${mode==="in"?`<button class="lnk" id="fbFg">نسيت كلمة السر؟</button>`:""}</div>`;
      const $=i=>g.querySelector(i),M=$("#fbM"),E=$("#fbE"),P=$("#fbP");
      const ar=e=>{const c=(e&&e.code)||"";return /invalid-credential|wrong-password|user-not-found|invalid-login/.test(c)?"الإيميل أو كلمة السر غلط":/email-already-in-use/.test(c)?"الإيميل ده عليه حساب · دوس «عندي حساب · ادخل»":/weak-password/.test(c)?"كلمة السر قصيرة · ٦ على الأقل":/invalid-email/.test(c)?"الإيميل مكتوب غلط":/network|unavailable/.test(c)?"مفيش نت دلوقتي · أول دخول محتاج نت":/too-many-requests/.test(c)?"محاولات كتير · استنى شوية وجرّب":/admin-restricted|operation-not-allowed/.test(c)?"عمل حسابات جديدة مقفول · ادخل بحسابك":"حصلت مشكلة · جرّب تاني";};
      $("#fbGo").onclick=async()=>{const e=E.value.trim(),p=P.value;if(!e||!p){M.className="msg";M.textContent="اكتب الإيميل وكلمة السر";return;}
        if(mode==="up"&&p!==$("#fbP2").value){M.className="msg";M.textContent="كلمتين السر مش زي بعض";return;}
        M.className="msg ok";M.textContent="⏳ لحظة…";
        try{if(mode==="up")await F.createUserWithEmailAndPassword(auth,e,p);else await F.signInWithEmailAndPassword(auth,e,p);M.textContent="✅ تمام";location.reload();}
        catch(x){M.className="msg";M.textContent=ar(x);}};
      [E,P,$("#fbP2")].forEach(x=>x&&(x.onkeydown=ev=>{if(ev.key==="Enter"){ev.preventDefault();$("#fbGo").click();}}));
      $("#fbSw").onclick=()=>{mode=mode==="up"?"in":"up";draw();};
      const fg=$("#fbFg");if(fg)fg.onclick=async()=>{const e=E.value.trim();if(!e){M.className="msg";M.textContent="اكتب الإيميل الأول";return;}try{await F.sendPasswordResetEmail(auth,e);M.className="msg ok";M.textContent="✅ اتبعتلك رسالة على الإيميل لتغيير كلمة السر";}catch(x){M.className="msg";M.textContent=ar(x);}};
      setTimeout(()=>E.focus(),50);
      /* الكيبورد على الآيفون: الخانة تطلع فوقه */
      g.querySelectorAll("input").forEach(i=>i.addEventListener("focus",()=>setTimeout(()=>{const r=i.getBoundingClientRect(),vh=(window.visualViewport&&visualViewport.height)||innerHeight;if(r.bottom>vh*0.5)g.scrollTop+=r.top-30;},300)));};
    draw();document.body.appendChild(g);}
  /* النسخ واللصق في شاشة الدخول: البرنامج قافل كليك يمين في كل حتة، هنا بس بنسمح بيه */
  addEventListener("contextmenu",e=>{if(e.target&&e.target.closest&&e.target.closest("#fbGate"))e.stopImmediatePropagation();},true);
  uReady.then(u=>{if(!u){if(document.body)gate();else addEventListener("DOMContentLoaded",gate);}});
  /* 257: على اللاب · البرنامج المتسطّب بيفتح بعرض الشاشة كلها */
  try{const app=matchMedia("(display-mode: standalone)").matches||matchMedia("(display-mode: window-controls-overlay)").matches,ph=/iPhone|iPad|Android/i.test(navigator.userAgent)||Math.min(screen.width,screen.height)<700;
    const full=()=>{const W=screen.availWidth,H=screen.availHeight;if(outerWidth<W*0.9||outerHeight<H*0.85){try{moveTo(screen.availLeft||0,screen.availTop||0);resizeTo(W,H);}catch(e){}}};
    /* 269: إيدج بيرجّع مقاس الشباك القديم بعد ما البرنامج يفتح · فبنكبّره كذا مرة في أول ٣ ثواني بس (بعدها لو إنت صغّرته بإيدك يفضل زي ما إنت عايز) */
    /* 279: بيكبّر الشباك أول مرة يفتح بس (مش كل ما الصفحة تتحدث) · وبس لو الشباك صغير فعلًا · عشان الشاشة ما تترعشش */
    let fst=true;try{fst=!sessionStorage.getItem("hb-full");sessionStorage.setItem("hb-full","1");}catch(e){}
    if(app&&!ph&&fst){[0,400,1400].forEach(t=>setTimeout(full,t));}}catch(e){}
  /* البرنامج يتسطّب ويفتح من غير نت */
  if("serviceWorker" in navigator)addEventListener("load",()=>{navigator.serviceWorker.register("sw.js").catch(()=>{});});
})();
