/* ===================================================================================
   Sport des mots : synchronisation avec le code de famille (même projet Firebase que Super Maths).
   - Mêmes réglages Firebase et même code de famille (« sm-code ») que Super Maths.
   - Données rangées dans supermaths/{code}/donnees/sport (réglages, progression, collection…)
     et supermaths/{code}/donnees/sport-journal (journal des essais, pour le portrait).
   - Chaque donnée garde l'heure de sa dernière modification : la plus récente gagne.
     Le journal des essais est fusionné (rien ne se perd si deux appareils ont joué).
   - Restent sur chaque appareil : le mode essai, la voix, les enregistrements de sons, l'enfant choisi.
   =================================================================================== */
import {initializeApp} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";
import {getAuth,signInAnonymously,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";
import {initializeFirestore,persistentLocalCache,doc,setDoc,onSnapshot,getDoc} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

const cfg={apiKey:"AIzaSyAFdZrDzJdC80hPcv8he_g9yz9P4EzQSys",authDomain:"ma-famille-8909e.firebaseapp.com",projectId:"ma-famille-8909e",storageBucket:"ma-famille-8909e.firebasestorage.app",messagingSenderId:"1042318782108",appId:"1:1042318782108:web:1e4eb5d9a58f3571f4c759"};
const LOCAL=/^spt_(essai_|trial|voix|rec_|recm_|reprise|curProfile$|installLater$|lastBackup$|errlog$|sync|statsSeen$|statsOpt$)/;
const JOURNAL=/^spt_(p\d+_)?log$/;
const META="spt_syncMeta";
const ls=localStorage;
let FAM="";try{FAM=ls.getItem("sm-code")||""}catch(e){}
const hm=location.hash.match(/famille=([A-Za-z0-9]{12,})/);if(hm){FAM=hm[1];try{ls.setItem("sm-code",FAM)}catch(e){}history.replaceState(null,"",location.pathname+location.search)}
let app,auth,db,user=null,status="",unsub=[],timer=null,ready=false,applying=false,pending=null;
const syncable=k=>k.startsWith("spt_")&&!LOCAL.test(k);
const meta=()=>{try{return JSON.parse(ls.getItem(META)||"{}")}catch(e){return {}}};
const setMeta=m=>{try{Storage.prototype.setItem.call(ls,META,JSON.stringify(m))}catch(e){}};

/* chaque écriture de l'app note l'heure de la donnée, puis envoie (après un petit délai) */
{const _set=Storage.prototype.setItem,_rem=Storage.prototype.removeItem;
 Storage.prototype.setItem=function(k,v){const r=_set.call(this,k,v);if(this===ls&&!applying&&syncable(k)){const m=meta();m[k]=Date.now();setMeta(m);push()}return r};
 Storage.prototype.removeItem=function(k){const r=_rem.call(this,k);if(this===ls&&!applying&&syncable(k)){const m=meta();m[k]=-Date.now();setMeta(m);push()}return r};}

function snapshot(){
  const m=meta(),main={},jour={};
  Object.keys(ls).filter(syncable).forEach(k=>{(JOURNAL.test(k)?jour:main)[k]=ls.getItem(k)});
  Object.keys(m).forEach(k=>{if(m[k]<0&&syncable(k))main[k]=null});
  return {main,jour,meta:m};
}
const dMain=()=>doc(db,"supermaths",FAM,"donnees","sport"),dJour=()=>doc(db,"supermaths",FAM,"donnees","sport-journal");
async function pushNow(){
  if(!user||!FAM||!db)return;
  if(st().prof==="essai")return;
  const s=snapshot(),t=Date.now();
  await Promise.all([
    setDoc(dMain(),{json:JSON.stringify({keys:s.main,meta:s.meta}),updatedAt:t}),
    setDoc(dJour(),{json:JSON.stringify(s.jour),updatedAt:t})
  ]);
}
function push(){if(!ready)return;clearTimeout(timer);timer=setTimeout(()=>pushNow().then(()=>setStatus("Synchronisé")).catch(e=>setStatus(errMsg(e))),1500)}

/* fusion : chaque donnée prend la version la plus récente ; le journal des essais est réuni */
function mergeMain(r){
  if(!r||!r.keys)return 0;const m=meta();let n=0;
  for(const k of Object.keys(r.keys)){
    if(!syncable(k)||JOURNAL.test(k))continue;
    const rt=Math.abs((r.meta||{})[k]||0),lt=Math.abs(m[k]||0);
    if(rt>lt){applying=true;try{if(r.keys[k]===null)ls.removeItem(k);else ls.setItem(k,r.keys[k])}catch(e){}applying=false;m[k]=(r.meta||{})[k];n++}
  }
  setMeta(m);return n;
}
function mergeJournal(r){
  if(!r)return 0;let n=0;
  for(const k of Object.keys(r)){
    if(!JOURNAL.test(k))continue;
    let a=[],b=[];try{a=JSON.parse(ls.getItem(k)||"[]")}catch(e){}try{b=JSON.parse(r[k]||"[]")}catch(e){}
    const seen=new Set(a.map(x=>JSON.stringify(x)));const add=b.filter(x=>!seen.has(JSON.stringify(x)));
    if(!add.length)continue;
    const all=a.concat(add).sort((x,y)=>(x.t||0)-(y.t||0)).slice(-4000);
    applying=true;try{ls.setItem(k,JSON.stringify(all))}catch(e){}applying=false;n+=add.length;
  }
  return n;
}
/* quand des données arrivent d'un autre appareil : on recharge l'app à l'accueil (jamais au milieu d'un jeu) */
function refresh(){
  if(safe())location.reload();else{pending=true}
}
const st=()=>{try{return window.__sptState()}catch(e){return {cur:"home",mis:false,prof:"p1"}}};
const safe=()=>{const x=st();return (x.cur==="home"||!x.cur)&&!x.mis};
setInterval(()=>{if(pending&&safe()){pending=false;location.reload()}},2000);

const setStatus=t=>{status=t;const b=document.getElementById("syncBox");if(b)box(b)};
const errMsg=e=>/permission/i.test(String(e&&e.code||e))?"Ce code n'a pas accès. Vérifie le code de famille (et les règles Firestore).":"Hors ligne pour l'instant : les données se mettront à jour au retour d'Internet.";
async function start(){
  unsub.forEach(f=>f());unsub=[];ready=false;
  if(!user||!FAM){setStatus("");return}
  if(st().prof==="essai"){setStatus("En pause pendant le mode essai.");return}
  setStatus("Synchronisation en cours…");
  try{
    const [rm,rj]=await Promise.all([getDoc(dMain()),getDoc(dJour())]);
    const R=rm.exists()?JSON.parse(rm.data().json||"{}"):null,RJ=rj.exists()?JSON.parse(rj.data().json||"{}"):null;
    let n=0;
    if(ls.getItem("spt_syncJoined")!==FAM){
      /* premier branchement de cet appareil : on garde le côté qui a le plus joué (le journal, lui, est réuni) */
      const cnt=o=>Object.keys(o||{}).filter(k=>JOURNAL.test(k)).reduce((a,k)=>{try{return a+JSON.parse(o[k]||"[]").length}catch(e){return a}},0);
      const loc={};Object.keys(ls).forEach(k=>loc[k]=ls.getItem(k));
      const now=Date.now(),m={};
      if(R&&R.keys&&cnt(RJ)>=cnt(loc)){
        applying=true;
        for(const k of Object.keys(R.keys)){if(!syncable(k)||JOURNAL.test(k))continue;try{if(R.keys[k]===null)ls.removeItem(k);else ls.setItem(k,R.keys[k])}catch(e){}m[k]=Math.abs((R.meta||{})[k]||1)||1;n++}
        applying=false;
        Object.keys(ls).filter(syncable).forEach(k=>{if(!(k in m))m[k]=1});
      }else{Object.keys(ls).filter(syncable).forEach(k=>m[k]=now)}
      setMeta(m);n+=mergeJournal(RJ);
      try{Storage.prototype.setItem.call(ls,"spt_syncJoined",FAM)}catch(e){}
    }else{
      if(R)n+=mergeMain(R);
      if(RJ)n+=mergeJournal(RJ);
    }
    ready=true;await pushNow();
    if(n){setStatus("Synchronisé : mise à jour…");refresh();return}
  }catch(e){setStatus(errMsg(e));return}
  unsub.push(onSnapshot(dMain(),snap=>{if(!snap.exists()||snap.metadata.hasPendingWrites)return;const n=mergeMain(JSON.parse(snap.data().json||"{}"));if(n)refresh()},e=>setStatus(errMsg(e))));
  unsub.push(onSnapshot(dJour(),snap=>{if(!snap.exists()||snap.metadata.hasPendingWrites)return;const n=mergeJournal(JSON.parse(snap.data().json||"{}"));if(n)refresh()},e=>setStatus(errMsg(e))));
  setStatus("Synchronisé");
}
function connect(){if(!auth){setStatus("La synchronisation n'a pas pu démarrer.");return}if(user)start();else signInAnonymously(auth).catch(e=>setStatus(errMsg(e)))}
function box(el){
  el.innerHTML=FAM
    ?`<p class="synct">Cet appareil est branché au <b>code de famille</b> (le même que Super Maths). La progression, le portrait, la collection et les réglages suivent sur tous les appareils branchés.</p><p class="syncs"><b>${status||"Connexion…"}</b></p><div class="syncb"><button type="button" class="sp-btn" id="syRetry">Réessayer</button><button type="button" class="sp-btn" id="syOff">Débrancher cet appareil</button></div>`
    :`<p class="synct">Entre le code de famille (le même que dans Super Maths) une seule fois sur chaque appareil pour retrouver la progression partout.</p><div class="syncb"><input id="syCode" placeholder="Code de famille" autocomplete="off"><button type="button" class="sp-btn gold" id="syGo">Brancher</button></div>${status?`<p class="syncs"><b>${status}</b></p>`:""}`;
  const g=el.querySelector("#syGo");if(g)g.onclick=()=>{const v=el.querySelector("#syCode").value.trim().replace(/.*famille=/,"");if(!/^[A-Za-z0-9]{12,}$/.test(v)){setStatus("Ce code n'est pas valide.");return}FAM=v;try{ls.setItem("sm-code",v)}catch(e){}connect();box(el)};
  const r=el.querySelector("#syRetry");if(r)r.onclick=connect;
  const o=el.querySelector("#syOff");if(o)o.onclick=()=>{unsub.forEach(f=>f());unsub=[];ready=false;FAM="";try{ls.removeItem("sm-code")}catch(e){}setStatus("")};
}
window.SPTsync={box,push,status:()=>status};
/* Gemini par Firebase (comme dans Ma famille) : pour les outils des parents seulement */
let aiM=null;
window.SPTaiOk=()=>!!FAM;
window.SPTai=async function(prompt,imgB64){
  if(!auth)throw new Error("Firebase n'a pas pu démarrer");
  if(!FAM)throw new Error("famille");
  if(!user){await signInAnonymously(auth);for(let i=0;i<30&&!user;i++)await new Promise(r=>setTimeout(r,100))}
  if(!aiM){const ai=await import("https://www.gstatic.com/firebasejs/12.0.0/firebase-ai.js");
    aiM=ai.getGenerativeModel(ai.getAI(app,{backend:new ai.GoogleAIBackend()}),{model:"gemini-3.5-flash-lite",generationConfig:{temperature:0.2}})}
  const r=await aiM.generateContent(imgB64?[prompt,{inlineData:{data:imgB64,mimeType:"image/jpeg"}}]:prompt);
  return r.response.text();
};
try{app=initializeApp(cfg);auth=getAuth(app);db=initializeFirestore(app,{localCache:persistentLocalCache()})}catch(e){status="La synchronisation n'a pas pu démarrer."}
if(auth)onAuthStateChanged(auth,u=>{user=u;if(u)start();else if(FAM)signInAnonymously(auth).catch(e=>setStatus(errMsg(e)))});
