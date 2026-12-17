/* ===================================================================================
   Appli sport — l'interface et le thème. La logique pédagogique reste celle de Miamots (app.js) :
   progression, banque, filtres, maîtrise, rappel, sons enregistrés, portrait. Ici : accueil 5 tuiles,
   missions de 8 questions qui alternent les jeux d'une habileté, coach, collection d'équipement.
   =================================================================================== */
const SP_IMG = n => "img/sport/" + n + ".webp";
const MIS_N = 8;           /* questions par mission */
const MIS_BLOCK = 2;       /* questions de suite dans le même jeu avant d'alterner */

/* ----- Équipement à collectionner (dans l'ordre où il se gagne) ----- */
const EQUIP = {
  soccer: [["so-ballon","Ballon"],["so-sifflet","Sifflet"],["so-cones","Cônes"],["so-coupelles","Coupelles"],["so-chandail","Chandail"],["so-short","Short"],["so-bas","Bas"],["so-souliers","Souliers à crampons"],["so-tibias","Protège-tibias"],["so-gants","Gants de gardien"],["so-gourde","Gourde"],["so-sac","Sac de sport"],["so-filet","Filet"],["so-coin","Drapeau de coin"]],
  hockey: [["ho-rondelle","Rondelle"],["ho-baton","Bâton"],["ho-patins","Patins"],["ho-casque","Casque"],["ho-chandail","Chandail"],["ho-gants","Gants"],["ho-jambieres","Jambières"],["ho-epaulieres","Épaulières"],["ho-culotte","Culotte"],["ho-gourde","Gourde"],["ho-ruban","Ruban"],["ho-sac","Sac de hockey"],["ho-filet","Filet"],["ho-tuque","Tuque"]],
  basket: [["ba-ballon","Ballon"],["ba-panier","Panier"],["ba-chandail","Chandail"],["ba-sac","Sac de sport"],["ba-chrono","Chronomètre"],["ba-cone","Cône"],["ba-echelle","Échelle d'agilité"],["ba-coupelles","Coupelles"],["ba-filet","Filet de ballons"],["ba-tableau","Tableau du coach"],["ba-pointage","Tableau de pointage"],["ba-sifflet","Sifflet"]],
  bmx:    [["bm-velo","Vélo"],["bm-casque","Casque"],["bm-gants","Gants"],["bm-plaque","Plaque de course"],["bm-souliers","Souliers"],["bm-plastron","Plastron"],["bm-lunettes","Lunettes"],["bm-gourde","Gourde"],["bm-pompe","Pompe"],["bm-masque","Masque"],["bm-coffre","Coffre à outils"],["bm-roue","Roue"],["bm-damier","Drapeau à damier"]],
  volley: [["vo-ballon","Ballon"],["vo-genouillere","Genouillères"],["vo-sac","Sac de sport"],["vo-gourde","Gourde"],["vo-serviette","Serviette"],["vo-ruban","Ruban"],["vo-sifflet","Sifflet"],["vo-tableau","Tableau du coach"],["vo-pointage","Tableau de pointage"],["vo-chariot","Chariot de ballons"]]
};
const MEDAL_IMG = {soccer:"so-medaille",hockey:"ho-medaille",basket:"ba-medaille",bmx:"so-medaille",volley:"so-medaille"};
const TROPHY_IMG = ["so-trophee","ho-trophee","tr-etoile","tr-hockey2","so-ecusson","so-fanion"];

/* ----- Les 5 sports : une habileté chacun. Les jeux de chaque tuile sont ceux de Miamots ----- */
/* act : {id, sec (section), hook (fonction « question suivante » du jeu), ok(), go(first)} */
function actDefs(){
  const lireOK = () => !isLocked("lire");
  return {
    "act-init": {sec:"sons", hook:"renderAct", ok:()=>true, go:f=>{S.k=null;A.mode="init";A.round=0;A.last=null;renderAct()}},
    "act-pd":   {sec:"sons", hook:"renderAct", ok:()=>true, go:f=>{S.k=null;A.mode="pd";A.round=0;A.last=null;renderAct()}},
    "act-fus":  {sec:"sons", hook:"renderAct", ok:()=>true, go:f=>{S.k=null;A.mode="fus";A.round=0;A.last=null;renderAct()}},
    "musee":    {sec:"musee", hook:"nextMusee", ok:()=>!isLocked("musee"), go:f=>{MU.round=0;MU.first=f;nextMusee()}},
    "ecouter":  {sec:"ecouter", hook:"nextListen", ok:()=>!isLocked("ecouter"), go:f=>{L.round=0;L.first=f;nextListen()}},
    "lire-chemin": {sec:"lire", hook:"nextRead", ok:lireOK, go:f=>{R.round=0;R.mode="chemin";nextRead()}},
    "lire-syl":    {sec:"lire", hook:"nextRead", ok:lireOK, go:f=>{R.round=0;R.mode="syl";nextRead()}},
    "lire-mots":   {sec:"lire", hook:"nextRead", ok:lireOK, go:f=>{R.round=0;R.mode="mots";nextRead()}},
    "fusee":    {sec:"fusee", hook:"nextRocket", ok:()=>!isLocked("fusee"), go:f=>{F.round=0;F.first=f;renderRocketScene();nextRocket()}},
    "train":    {sec:"train", hook:"nextTrain", ok:()=>!isLocked("train"), go:f=>{T.round=0;T.first=f;nextTrain()}},
    "chenille": {sec:"chenille", hook:"nextCat", ok:()=>!isLocked("chenille"), go:f=>{C.round=0;C.first=f;nextCat()}},
    "ecrire":   {sec:"ecrire", hook:"nextWrite", ok:()=>!isLocked("ecrire"), go:f=>{W.round=0;nextWrite()}}
  };
}
const SPORTS = {
  soccer: {n:"Soccer", hab:"Les sons", tile:"tile-soccer", player:"pl-soccer", ball:"ui-soccer", runner:"pl-soccer", mark:"so-ballon", cls:"sp-soccer",
           say:"Au soccer, on écoute un son et on tire dans le filet de la bonne lettre !",
           acts:()=> stageSons() ? ["act-init","musee","ecouter","act-pd"] : ["act-init","act-pd"]},
  hockey: {n:"Hockey", hab:"La fusion", tile:"tile-hockey", player:"pl-hockey", ball:"ui-rondelle", runner:"pl-hockey", mark:"ho-rondelle", cls:"sp-hockey",
           say:"Au hockey, la rondelle glisse d'un son à l'autre : on les colle ensemble !",
           acts:()=> stageSons() ? ["act-fus"] : ["lire-chemin","ecouter","lire-syl","act-fus"]},
  basket: {n:"Basket", hab:"Les syllabes", tile:"tile-basket", player:"pl-basket", ball:"ui-basket", runner:"pl-basket", mark:"ba-ballon", cls:"sp-basket",
           say:"Au basket, on fait un dribble par syllabe !",
           acts:()=> ["train","chenille"]},
  bmx:    {n:"BMX", hab:"La lecture", tile:"tile-bmx", player:"pl-bmx", ball:"ui-casque", runner:"pl-bmx", mark:"bm-roue", cls:"sp-bmx",
           say:"En BMX, chaque mot lu te fait sauter une bosse, jusqu'à l'arrivée !",
           acts:()=> stageSons() ? [] : ["lire-mots","fusee","musee"]},
  volley: {n:"Volleyball", hab:"L'écriture", tile:"tile-volley", player:"pl-volley", ball:"ui-volley", runner:"pl-volley", mark:"vo-ballon", cls:"sp-volley",
           say:"Au volleyball, chaque lettre bien placée est une passe, et le mot complet est un smash !",
           acts:()=> ["ecrire"]}
};
const SPORT_ORDER = ["soccer","hockey","basket","bmx","volley"];
const GAME_SPORT = g => ({sons:"soccer",chenille:"basket",train:"basket",lire:"bmx",fusee:"bmx",ecrire:"volley",
  ecouter: stageSons() ? "soccer" : "hockey", musee: stageSons() ? "soccer" : "bmx"})[g];

/* Jeux retirés des missions par l'adulte (clé « sport:jeu ») */
let SP_OFF=load("spOff",[]);
function sportActs(sp){const D=actDefs();const all=SPORTS[sp].acts().filter(a=>D[a]&&D[a].ok());const on=all.filter(a=>!SP_OFF.includes(sp+":"+a));return on.length?on:all}
function sportOpen(sp){return sportActs(sp).length>0||(sp==="soccer"&&!!pendingLesson())}

/* Nouveau son à découvrir (même règle que le parcours de Miamots) */
function pendingLesson(){
  if(!(progAuto()&&PROG))return null;
  try{
    const st=curStep(),fo=st.add.filter(g=>(PH_SIMPLE.includes(g)&&hasPh(nk(g)))||LESSONS[g]);
    let k=fo.find(g=>!sonsDone.includes(g))||null;
    if(!k&&!sonsDone.includes("emuet")&&emLessonOpen())k="emuet";
    return k;
  }catch(e){return null}
}

/* ----- Entraînement du jour : la tuile de l'étape du parcours (Hier · Aujourd'hui · Je joue) ----- */
function dailySport(){
  try{const P=curParc();if(!P||P.done)return null;const g=P.steps[P.i];return GAME_SPORT(g)||null}catch(e){return null}
}
function dailyGame(){try{const P=curParc();return P&&!P.done?P.steps[P.i]:null}catch(e){return null}}

/* ----- Collection ----- */
let EQ = load("eq", {}), MEDALS2 = load("medals2", {}), TROPH = load("troph", []), MISSIONS = load("missions", 0);
function eqOwned(sp){return (EQ[sp]||[]).length}
function giveEquip(sp){
  const list=EQUIP[sp],have=EQ[sp]=EQ[sp]||[];
  const nx=list.find(x=>!have.includes(x[0]));
  if(nx){have.push(nx[0]);save("eq",EQ);return {kind:"eq",img:nx[0],label:nx[1]}}
  MEDALS2[sp]=(MEDALS2[sp]||0)+1;save("medals2",MEDALS2);
  return {kind:"medal",img:MEDAL_IMG[sp],label:"Médaille de "+SPORTS[sp].n};
}

/* ===================================================================================
   Affichage d'une section de jeu sans passer par la carte ni les scènes de Miamots
   =================================================================================== */
function spShow(id){
  if(hasVoice){try{speechSynthesis.cancel()}catch(e){}}
  current=id;SECTIONS.forEach(x=>$(x).hidden=x!==id);
  document.body.classList.remove("wc-home");
  document.body.classList.toggle("wc-train",id==="train");
  document.body.classList.toggle("sp-game",id!=="home");
  SECTIONS.forEach(x=>document.body.classList.remove("g-"+x));document.body.classList.add("g-"+id);
  window.scrollTo(0,0);
}

/* ===================================================================================
   Mission : 8 questions, en alternant les jeux de l'habileté (2 de suite dans un même jeu)
   =================================================================================== */
const MIS = {on:false,sp:null,q:0,plan:[],cur:null,armed:false,perfect:true,seen:{},lesson:null,daily:false,busy:false,free:false};

function planMission(sp){
  let acts=sportActs(sp);
  const dg=dailyGame();
  /* l'étape du parcours passe en premier quand elle est dans ce sport */
  if(MIS.daily&&dg){
    const want={sons:(()=>{try{const a=curParc().act;return a?"act-"+a:null}catch(e){return null}})(),ecouter:"ecouter",lire:"lire-mots",fusee:"fusee",train:"train",chenille:"chenille",musee:"musee",ecrire:"ecrire"}[dg];
    if(want&&acts.includes(want))acts=[want].concat(acts.filter(a=>a!==want));
  }
  const plan=[];let i=0;
  while(plan.length<MIS_N){const a=acts[i%acts.length];for(let k=0;k<MIS_BLOCK&&plan.length<MIS_N;k++)plan.push(a);i++}
  return plan;
}

function startMission(sp,opt){
  opt=opt||{};
  const D=actDefs();
  Object.assign(MIS,{on:true,sp,q:0,cur:null,armed:false,perfect:true,seen:{},lesson:null,busy:false,free:false});
  MIS.daily=sp===dailySport();
  document.body.classList.add("mission");
  SPORT_ORDER.forEach(s=>document.body.classList.remove(SPORTS[s].cls));document.body.classList.add(SPORTS[sp].cls);
  /* Soccer : un nouveau son à découvrir passe avant tout (la leçon remplace la mission) */
  const lk=sp==="soccer"?pendingLesson():null;
  if(lk){
    MIS.lesson=lk;renderHud();spShow("sons");
    S.k=lk;S.pick=false;A.mode=null;S.simple=lk!=="emuet"&&!LESSONS[lk];S.step=0;
    try{if(curParc().steps[curParc().i]==="sons")PARC_ACTIVE=true}catch(e){}
    renderSons();return;
  }
  MIS.plan=planMission(sp);
  renderHud();
  launchAct(MIS.plan[0]);
}
function launchAct(id){
  const D=actDefs(),a=D[id];if(!a)return misEnd();
  MIS.cur=Object.assign({id},a);MIS.armed=true;
  spShow(a.sec);
  const first=!MIS.seen[id];MIS.seen[id]=1;
  try{a.go(first)}catch(e){try{errLog&&errLog(e)}catch(_){}misAdvance(true)}
  MIS.armed=false;
}
async function misAdvance(skip){
  if(!MIS.on||MIS.busy)return;
  MIS.busy=true;
  if(!skip){MIS.q++;renderHud(true);await sportCelebrate(MIS.sp)}
  MIS.busy=false;
  if(!MIS.on)return;
  if(MIS.q>=MIS_N)return misEnd();
  launchAct(MIS.plan[MIS.q]||MIS.plan[0]);
}
/* Branche chaque jeu : le 1er appel lance la question, les suivants veulent dire « question finie » */
function hookNext(name){
  const orig=window[name];if(typeof orig!=="function")return;
  window[name]=function(){
    if(MIS.on&&!MIS.lesson&&MIS.cur&&MIS.cur.hook===name&&!MIS.armed)return misAdvance();
    return orig.apply(this,arguments);
  };
}
["renderAct","nextMusee","nextListen","nextRead","nextRocket","nextTrain","nextCat","nextWrite"].forEach(hookNext);
/* Une question réussie du premier coup ? (pour la médaille d'une mission parfaite) */
{const _logA=window.logA;if(typeof _logA==="function")window.logA=function(e){try{if(MIS.on&&e&&e.f===0)MIS.perfect=false}catch(_){}return _logA.apply(this,arguments)}}

/* Leçon d'un nouveau son : chaque étape franchie fait avancer la barre */
{const _ns=window.nextStep;if(typeof _ns==="function")window.nextStep=function(){if(MIS.on&&MIS.lesson){MIS.q=Math.min(MIS_N-1,MIS.q+2);renderHud(true)}return _ns.apply(this,arguments)}}

function quitMission(){
  MIS.on=false;MIS.cur=null;SEQ++;try{if(curAudio)curAudio.pause()}catch(e){}
  document.body.classList.remove("mission");
  go("home");
}

/* ----- Barre de mission : le sport avance d'un cran à chaque question ----- */
function renderHud(bump){
  let h=$("misHud");
  if(!h){h=el("div","mishud");h.id="misHud";document.querySelector(".app").insertBefore(h,document.querySelector("main"))}
  if(!MIS.on&&!MIS.free){h.hidden=true;return}
  h.hidden=false;
  const sp=SPORTS[MIS.sp]||SPORTS.soccer;
  const n=MIS.free?0:MIS.q;
  let marks="";
  for(let i=0;i<MIS_N;i++){const last=i===MIS_N-1&&i>=n;marks+=`<span class="mk${i<n?" on":""}${last?" end":""}${bump&&i===n-1?" pop":""}"><img src="${SP_IMG(last?"ui-damier":"ui-coche")}" alt=""></span>`}
  const pct=Math.min(1,n/MIS_N)*100;
  h.innerHTML=`<button type="button" class="mh-home" aria-label="Retour à l'accueil"><img src="${SP_IMG("bt-maison")}" alt=""></button>
    <div class="mh-track">${MIS.free?`<b class="mh-free">${MIS.freeLabel||""}</b>`:`<div class="mh-marks">${marks}</div><img class="mh-runner" src="${SP_IMG(sp.runner)}" alt="" style="left:max(0px,calc(${pct}% - 24px))">`}</div>
    <div class="mh-lab">${MIS.free?"":MIS.lesson?"Nouveau son !":`${Math.min(n,MIS_N)} / ${MIS_N}`}</div>`;
  h.querySelector(".mh-home").onclick=()=>{SFX.tap();MIS.free=false;quitMission()};
}

/* ----- Petite fête du sport après chaque question ----- */
function sportCelebrate(sp){
  return new Promise(res=>{
    if(reduced){setTimeout(res,250);return}
    const ov=el("div","spcele "+sp);
    /* qui tire, quoi, vers quoi, puis l'éclat */
    const A={soccer:["ca-kick","fx-soccer","fx-but","fx-etoiles"],hockey:["ca-hockey","fx-hockey","fx-cage","fx-glace"],
             basket:["ca-shoot","fx-basket","fx-panier","fx-etoiles"],bmx:["pl-bmx","fx-poussiere","","fx-etoiles"],
             volley:["pl-smash","fx-volley","fx-filet","fx-brille"]}[sp];
    ov.innerHTML=`${A[2]?`<img class="c-goal" src="${SP_IMG(A[2])}" alt="">`:""}<img class="c-who" src="${SP_IMG(A[0])}" alt=""><img class="c-ball" src="${SP_IMG(A[1])}" alt=""><img class="c-fx" src="${SP_IMG(A[3])}" alt="">`;
    document.body.appendChild(ov);
    try{SFX.yes&&SFX.yes()}catch(e){}
    setTimeout(()=>{ov.classList.add("out")},1250);
    setTimeout(()=>{ov.remove();res()},1500);
  });
}

/* ----- Fin de mission : on gagne une pièce d'équipement (et une médaille si tout est réussi du premier coup) ----- */
const _party0 = window.party;
window.party = function(body,onAgain,line,extra){
  if(MIS.on)return misEnd(line);
  return sportParty(body,onAgain,line);   /* jeu lancé depuis le Coin des parents */
};
function misEnd(line){
  if(!MIS.on)return;
  const sp=MIS.sp,perfect=MIS.perfect&&!MIS.lesson,wasLesson=MIS.lesson;
  MIS.on=false;MIS.cur=null;
  MISSIONS++;save("missions",MISSIONS);
  const gifts=[giveEquip(sp)];
  if(perfect){MEDALS2[sp]=(MEDALS2[sp]||0)+1;save("medals2",MEDALS2);gifts.push({kind:"medal",img:MEDAL_IMG[sp],label:"Mission parfaite : une médaille !"})}
  if(PROG_NEW){const t=TROPHY_IMG[TROPH.length%TROPHY_IMG.length];TROPH.push({img:t,t:Date.now(),label:"Nouvelle étape"});save("troph",TROPH);gifts.push({kind:"trophy",img:t,label:"Nouvelle étape : un trophée !"})}
  /* entraînement du jour : l'étape du parcours est faite */
  let dailyMsg="";
  try{
    const P=curParc();
    if(P&&!P.done&&GAME_SPORT(P.steps[P.i])===sp){
      P.i++;if(P.i>=P.steps.length){P.done=true;if(!P.bonus){PDAYS++;save("pdays",PDAYS)}dailyMsg="Tu as fini l'entraînement du jour !"}
      else dailyMsg="Prochain entraînement : "+SPORTS[GAME_SPORT(P.steps[P.i])].n+" !";
      save("parc",P);
    }
  }catch(e){}
  PARC_ACTIVE=false;
  document.body.classList.remove("mission");
  showVictory(sp,gifts,{line:wasLesson?(line||"Tu connais un nouveau son !"):"Mission réussie !",daily:dailyMsg});
}
function sportParty(body,onAgain,line){
  body.innerHTML="";
  const p=el("div","party sp-party");
  p.innerHTML=`<img class="vic-coach" src="${SP_IMG("ca-cheer")}" alt="La coach"><h2 class="vic-ban">Bravo !</h2><p>${line||"Belle partie !"}</p>`;
  const row=el("div","row");
  const again=el("button","sp-btn gold",`<img src="${SP_IMG("bt-encore")}" alt="">Rejouer`);again.onclick=()=>{SFX.tap();onAgain()};
  const home=el("button","sp-btn",`<img src="${SP_IMG("bt-maison")}" alt="">Accueil`);home.onclick=()=>{SFX.tap();MIS.free=false;go("home")};
  row.append(again,home);p.appendChild(row);body.appendChild(p);
  try{SFX.win()}catch(e){}
  speak("Bravo !");
}
function showVictory(sp,gifts,o){
  renderHud();
  spShow("home");$("gamebar").hidden=true;
  SPORT_ORDER.forEach(s=>document.body.classList.remove(SPORTS[s].cls));document.body.classList.add(SPORTS[sp].cls);
  const body=$("hBody");body.innerHTML="";
  const v=el("div","victory "+SPORTS[sp].cls);
  let gh="";
  gifts.forEach(g=>{gh+=`<div class="gift ${g.kind}"><div class="g-img"><img src="${SP_IMG(g.img)}" alt=""></div><b>${g.label}</b></div>`});
  v.innerHTML=`<img class="vic-conf" src="${SP_IMG("fx-confettis")}" alt=""><div class="vic-top"><img class="vic-coach" src="${SP_IMG("ca-cheer")}" alt="La coach"><div class="vic-txt"><h2 class="vic-ban">${o.line}</h2>${o.daily?`<p class="vic-daily"><img src="${SP_IMG("ui-etoile")}" alt=""> ${o.daily}</p>`:""}</div></div>
    <p class="vic-sub">Tu gagnes :</p><div class="gifts">${gh}</div>`;
  if(PROG_NEW){try{const a=stepAnnounce(PROG_NEW);PROG_NEW=null;v.appendChild(a.box);setTimeout(()=>a.say(),2600)}catch(e){PROG_NEW=null}}
  const row=el("div","row");
  const again=el("button","sp-btn gold",`<img src="${SP_IMG("bt-play")}" alt="">Encore une mission`);again.onclick=()=>{SFX.tap();startMission(sp)};
  const col=el("button","sp-btn",`<img src="${SP_IMG("ui-trophee")}" alt="">Ma collection`);col.onclick=()=>{SFX.tap();openCollection(sp)};
  const home=el("button","sp-btn",`<img src="${SP_IMG("bt-maison")}" alt="">Accueil`);home.onclick=()=>{SFX.tap();go("home")};
  row.append(again,col,home);v.appendChild(row);
  body.appendChild(v);
  try{SFX.win()}catch(e){}
  
  const g0=gifts[0];
  speak((o.line||"Bravo !")+" Tu gagnes : "+g0.label.toLowerCase()+" !"+(o.daily?" "+o.daily:""));
}

/* ===================================================================================
   Accueil : 5 grandes tuiles
   =================================================================================== */
window.renderHome = function(){
  document.body.classList.remove("wc-home","mission","sp-game");
  SPORT_ORDER.forEach(s=>document.body.classList.remove(SPORTS[s].cls));
  MIS.on=false;MIS.free=false;renderHud();
  $("gamebar").hidden=true;
  const body=$("hBody");body.innerHTML="";
  const ds=dailySport(),name=(typeof kidName==="function"&&kidName())||"";
  const top=el("div","sp-hero");
  top.innerHTML=`<img class="sp-coach" src="${SP_IMG(ds?"coach-thumb":"coach-idle")}" alt="La coach"><div class="sp-bubble">${ds?`Salut${name?" "+name:""} ! Ton entraînement du jour : <b>${SPORTS[ds].n}</b> !`:`Bravo${name?" "+name:""} ! L'entraînement du jour est fait. Choisis un sport !`}</div>`;
  body.appendChild(top);
  const grid=el("div","sp-tiles");
  SPORT_ORDER.forEach(sp=>{
    const S0=SPORTS[sp],open=sportOpen(sp),n=eqOwned(sp),tot=EQUIP[sp].length;
    const b=el("button","sp-tile "+S0.cls+(open?"":" locked")+(sp===ds?" daily":""),
      `${sp===ds?`<span class="sp-daily"><img src="${SP_IMG("ui-etoile2")}" alt="">Entraînement du jour</span>`:""}
       <img class="sp-player" src="${SP_IMG(S0.player)}" alt="">
       ${open?"":`<img class="sp-lock" src="${SP_IMG("ui-cadenas")}" alt="Bientôt">`}
       <span class="sp-band"><span class="sp-txt"><span class="sp-name">${S0.n}</span><span class="sp-hab">${S0.hab}</span></span>
       <span class="sp-eq">${open?`<img src="${SP_IMG(S0.ball)}" alt=""> ${n}/${tot}`:"Bientôt"}</span></span>`);
    b.type="button";
    b.onclick=()=>{SFX.tap();if(!open){speak(S0.n+" : bientôt ! Continue à t'entraîner dans les autres sports.");return}startMission(sp)};
    grid.appendChild(b);
  });
  body.appendChild(grid);
  const bar=el("div","sp-bar");
  const col=el("button","sp-btn gold",`<img src="${SP_IMG("ui-trophee")}" alt=""> Ma collection`);col.onclick=()=>{SFX.tap();openCollection()};
  const par=el("button","sp-btn",`<img src="${SP_IMG("ui-clip")}" alt=""> Coin des parents`);par.onclick=()=>adultGate(openParents);
  bar.append(col,par);body.appendChild(bar);
  /* Installer l'app : un bandeau discret tant qu'elle n'est pas sur l'écran d'accueil */
  try{if(canOfferInstall()&&Date.now()>load("installLater",0)){
    const ib=el("div","sp-install",`<img src="${SP_IMG("logo")}" alt=""><span><b>Mettre l'app sur l'écran d'accueil</b><small>Pour l'ouvrir d'un toucher, en plein écran, même sans Internet.</small></span>`);
    const go=el("button","sp-btn gold","Installer");go.onclick=()=>{SFX.tap();openInstall()};
    const later=el("button","sp-later","Plus tard");later.onclick=()=>{save("installLater",Date.now()+3*864e5);ib.remove()};
    ib.append(go,later);body.appendChild(ib);
  }}catch(e){}
  if(!renderHome._said||Date.now()-renderHome._said>60000){renderHome._said=Date.now();setTimeout(()=>speak(top.querySelector(".sp-bubble").textContent),400)}
};

/* ===================================================================================
   Ma collection : l'équipement de chaque sport (silhouette tant qu'il n'est pas gagné), médailles, trophées
   =================================================================================== */
function openCollection(focus){
  let d=$("colDlg");
  if(!d){d=document.createElement("dialog");d.id="colDlg";d.className="coldlg";document.body.appendChild(d)}
  let cur=focus||SPORT_ORDER[0];
  const draw=()=>{
    const tabs=SPORT_ORDER.map(sp=>`<button type="button" class="ctab${sp===cur?" on":""}" data-sp="${sp}"><img src="${SP_IMG(SPORTS[sp].ball)}" alt=""><span>${SPORTS[sp].n}</span></button>`).join("");
    const have=EQ[cur]||[];
    const items=EQUIP[cur].map(([k,lab])=>{const ok=have.includes(k);return `<div class="citem${ok?"":" sil"}"><img src="${SP_IMG(k)}" alt="${ok?lab:"Pas encore gagné"}"><small>${ok?lab:"?"}</small></div>`}).join("");
    const md=MEDALS2[cur]||0;
    const tro=TROPH.map(t=>`<div class="citem"><img src="${SP_IMG(t.img)}" alt="Trophée"><small>${new Date(t.t).toLocaleDateString("fr-CA",{day:"numeric",month:"short"})}</small></div>`).join("");
    d.innerHTML=`<div class="dlg"><div class="dlg-head"><img class="hic" src="${SP_IMG("ui-trophee")}" alt=""><h2>Ma collection</h2><button type="button" class="card closex" aria-label="Fermer">✕</button></div>
      <div class="ctabs">${tabs}</div>
      <p class="cinfo"><b>${SPORTS[cur].n}</b> : ${have.length} sur ${EQUIP[cur].length}${md?` · <img class="mini" src="${SP_IMG("ui-medaille")}" alt=""> ${md} médaille${md>1?"s":""}`:""}</p>
      <div class="cbar"><i style="width:${Math.round(have.length/EQUIP[cur].length*100)}%"></i></div>
      <div class="cgrid">${items}</div>
      <h3><img src="${SP_IMG("ui-podium")}" alt="">Trophées</h3>${tro?`<div class="cgrid">${tro}</div>`:`<p class="cinfo">Chaque nouvelle étape te donne un trophée !</p>`}</div>`;
    d.querySelectorAll(".ctab").forEach(b=>b.onclick=()=>{SFX.tap();cur=b.dataset.sp;draw()});
    d.querySelector(".closex").onclick=()=>{SFX.tap();d.close()};
  };
  draw();
  if(d.showModal&&!d.open)d.showModal();else d.setAttribute("open","");
}

/* ===================================================================================
   Coin des parents : réglages, portrait, compte rendu, lancer un jeu précis
   =================================================================================== */
const MIS_CHOICES=[
  ["soccer",[["act-init","Le premier son"],["act-pd","Pareil ou pas ? / rimes"],["musee","Le vestiaire (lettres)"],["ecouter","Les rondelles (lettres)"]]],
  ["hockey",[["act-fus","Quel mot ?"],["lire-chemin","La glissade des sons"],["ecouter","Les rondelles (syllabes)"],["lire-syl","Quelle syllabe ?"]]],
  ["basket",[["chenille","Les cerceaux"],["train","Le train de ballons"]]],
  ["bmx",[["lire-mots","Lire des mots"],["fusee","La piste de BMX"],["musee","Le vestiaire (mots)"]]]
];
const FREE_GAMES=[
  ["act-init","Le premier son","soccer"],["act-pd","Pareil ou pas ?","soccer"],["musee","Le vestiaire (lettres ou mots)","soccer"],
  ["lire-chemin","La glissade des sons","hockey"],["ecouter","Les rondelles : la bonne syllabe","hockey"],["lire-syl","Quelle syllabe ?","hockey"],["act-fus","Quel mot j'ai dit ?","hockey"],
  ["train","Le train de ballons","basket"],["chenille","Les cerceaux (où est le son ?)","basket"],
  ["lire-mots","Lire des mots (et des phrases)","bmx"],["fusee","La piste de BMX","bmx"],
  ["ecrire","Écrire des mots","volley"]
];
function openParents(){
  let d=$("parDlg");
  if(!d){d=document.createElement("dialog");d.id="parDlg";d.className="pardlg";document.body.appendChild(d)}
  const D=actDefs();
  const games=SPORT_ORDER.map(sp=>`<div class="pgrp"><h4><img src="${SP_IMG(SPORTS[sp].ball)}" alt="">${SPORTS[sp].n} · ${SPORTS[sp].hab}</h4><div class="row">${
    FREE_GAMES.filter(g=>g[2]===sp).map(([id,lab])=>{const ok=D[id]&&D[id].ok();return `<button type="button" class="card pgame" data-id="${id}"${ok?"":" disabled"}>${lab}${ok?"":`<img class="lk" src="${SP_IMG("ui-cadenas")}" alt="verrouillé">`}</button>`}).join("")}</div></div>`).join("");
  const lk=pendingLesson();
  d.innerHTML=`<div class="dlg"><div class="dlg-head"><img class="hic" src="${SP_IMG("ui-clip")}" alt=""><h2>Coin des parents</h2><button type="button" class="card closex" aria-label="Fermer">✕</button></div>
    <div class="pbtns">
      <button type="button" class="pbig" id="pRep"><img src="${SP_IMG("ui-clip")}" alt="">Portrait de lecture et compte rendu</button>
      <button type="button" class="pbig" id="pSet"><img src="${SP_IMG("bt-reglages")}" alt="">Réglages</button>
      <button type="button" class="pbig" id="pSons"><img src="${SP_IMG("bt-son")}" alt="">Atelier des sons (leçons de chaque son)</button>
      <button type="button" class="pbig gold" id="pTry"><img src="${SP_IMG("ui-etoile2")}" alt="">Essayer les jeux et leurs versions (mode essai)</button>
    </div>
    <h3><img src="${SP_IMG("bt-son")}" alt="">Voix de Thierry</h3>
    <div class="syncbox voixbox">${(()=>{
      const offV=localStorage.getItem("spt_voixPro")==="false",n=window.VOIX&&VOIX.idx?Object.keys(VOIX.idx).length:0;
      let miss=0;try{miss=JSON.parse(localStorage.getItem("spt_voixManque")||"[]").length}catch(e){}
      const a=(window.VOIX_AZ&&VOIX_AZ())||null,mine=(()=>{try{return JSON.parse(localStorage.getItem("spt_azure")||"null")||{}}catch(e){return {}}})();
      return `<div class="syncb"><button type="button" class="sp-btn${offV?"":" gold"}" id="vxOn">${offV?"Voix de Thierry : désactivée":"Voix de Thierry : activée"}</button></div>
      <p class="synct">${n?`${n} phrases enregistrées dans l'app.`:"Les fichiers de la voix ne sont pas encore dans l'app."}${miss?` ${miss} phrase${miss>1?"s":""} sans fichier <button type="button" class="sp-later" id="vxCopy">copier la liste</button>`:""}</p>
      <p class="synct"><b>Voix en direct pour les nouveaux mots</b> (mots de la semaine, mots ajoutés) : avec ta clé Azure, ces phrases sont demandées à Azure une seule fois, puis gardées sur l'appareil. Sans clé ou sans Internet, c'est la voix de l'appareil.</p>
      ${a&&a.from==="supermaths"&&!mine.key?`<p class="synct">✓ La clé de Super Maths est utilisée.</p>`:""}
      <div class="syncb"><input id="vxKey" type="password" placeholder="Clé Azure (facultatif)" value="${(mine.key||"").replace(/"/g,"&quot;")}"><input id="vxReg" placeholder="Région" value="${(mine.region||"canadacentral").replace(/"/g,"&quot;")}" style="max-width:150px;min-width:110px"><button type="button" class="sp-btn" id="vxTest">Tester</button></div>
      <p class="syncs" id="vxMsg"></p>`})()}</div>
    <h3><img src="${SP_IMG("bt-reglages")}" alt="">Synchronisation (code de famille)</h3>
    <div id="syncBox" class="syncbox"><p class="synct">${window.SPTsync?"":"La synchronisation démarre quand l'appareil est connecté à Internet."}</p></div>
    <h3><img src="${SP_IMG("ui-clip")}" alt="">Jeux dans les missions</h3>
    <p class="rlegend">Touchez un jeu pour le retirer des missions de ${(typeof kidName==="function"&&kidName())||"l'enfant"} (ou le remettre). Chaque sport garde au moins un jeu. Certains jeux n'apparaissent qu'à partir d'une étape.</p>
    <div class="pgames">${MIS_CHOICES.map(([sp,list])=>`<div class="pgrp"><h4><img src="${SP_IMG(SPORTS[sp].ball)}" alt="">${SPORTS[sp].n}</h4><div class="row">${list.map(([g,lab])=>`<button type="button" class="chipg${SP_OFF.includes(sp+":"+g)?" off":""}" data-k="${sp}:${g}" aria-pressed="${!SP_OFF.includes(sp+":"+g)}">${lab}</button>`).join("")}</div></div>`).join("")}</div>
    <h3><img src="${SP_IMG("bt-play")}" alt="">Lancer un jeu précis</h3><p class="rlegend">Hors mission : le jeu ne donne pas d'équipement, mais il compte pour la progression.${lk?` Nouveau son à découvrir : « ${lk} » (dans la tuile Soccer).`:""}</p>
    <div class="pgames">${games}</div></div>`;
  d.querySelector(".closex").onclick=()=>{SFX.tap();d.close()};
  d.querySelector("#pRep").onclick=()=>{d.close();openReport()};
  d.querySelector("#pSet").onclick=()=>{d.close();openSettings()};
  d.querySelector("#pSons").onclick=()=>{d.close();freePlaySons()};
  d.querySelector("#pTry").onclick=()=>{d.close();openTrial()};
  try{if(window.SPTsync)SPTsync.box(d.querySelector("#syncBox"))}catch(e){}
  {const on=d.querySelector("#vxOn");if(on)on.onclick=()=>{const off=localStorage.getItem("spt_voixPro")==="false";localStorage.setItem("spt_voixPro",off?"true":"false");try{VOIX_STOP()}catch(e){}SFX.tap();on.textContent=off?"Voix de Thierry : activée":"Voix de Thierry : désactivée";on.classList.toggle("gold",off);if(off)speak("Bravo ! Tu as lu tout seul !")};
   const cp=d.querySelector("#vxCopy");if(cp)cp.onclick=()=>{const t=JSON.parse(localStorage.getItem("spt_voixManque")||"[]").join("\n");try{copyUI(t,"Phrases sans fichier de voix : envoie-les-moi pour les ajouter.")}catch(e){prompt("Phrases sans fichier de voix :",t)}};
   const saveAz=()=>{const k=d.querySelector("#vxKey").value.trim(),r=d.querySelector("#vxReg").value.trim().toLowerCase().replace(/\s+/g,"")||"canadacentral";if(k)localStorage.setItem("spt_azure",JSON.stringify({key:k,region:r}));else localStorage.removeItem("spt_azure")};
   const ki=d.querySelector("#vxKey"),ri=d.querySelector("#vxReg");if(ki){ki.onchange=saveAz;ri.onchange=saveAz}
   const ts=d.querySelector("#vxTest");if(ts)ts.onclick=async()=>{saveAz();const m=d.querySelector("#vxMsg");if(!(window.VOIX_AZ&&VOIX_AZ())){m.textContent="Entre d'abord ta clé Azure.";return}m.textContent="Test en cours…";try{const b=await VOIX_TEST("Bonjour ! Je lis les nouveaux mots de la semaine.");const ctx=actx(),ab=await ctx.decodeAudioData(b),src=ctx.createBufferSource();src.buffer=ab;src.connect(ctx.destination);src.start();m.textContent="Ça fonctionne ! Les nouveaux mots seront lus par Thierry."}catch(e){m.textContent="Le test n'a pas marché ("+e.message+"). Vérifie la clé et la région."}};
  }

  d.querySelectorAll(".chipg").forEach(c=>c.onclick=()=>{
    const k=c.dataset.k,sp=k.split(":")[0];
    if(SP_OFF.includes(k))SP_OFF=SP_OFF.filter(x=>x!==k);
    else{const list=MIS_CHOICES.find(x=>x[0]===sp)[1];const left=list.filter(([g])=>!SP_OFF.includes(sp+":"+g)&&sp+":"+g!==k);if(!left.length){SFX.no&&SFX.no();return}SP_OFF.push(k)}
    save("spOff",SP_OFF);SFX.tap();c.classList.toggle("off",SP_OFF.includes(k));c.setAttribute("aria-pressed",String(!SP_OFF.includes(k)));
  });
  d.querySelectorAll(".pgame").forEach(b=>b.onclick=()=>{d.close();freePlay(b.dataset.id,b.textContent)});
  if(d.showModal&&!d.open)d.showModal();else d.setAttribute("open","");
}
function spSportClass(sp){SPORT_ORDER.forEach(s=>document.body.classList.remove(SPORTS[s].cls));if(sp)document.body.classList.add(SPORTS[sp].cls)}
function freePlay(id,label){
  const a=actDefs()[id];if(!a)return;
  MIS.on=false;MIS.free=true;MIS.freeLabel=label;MIS.sp=FREE_GAMES.find(x=>x[0]===id)[2];
  document.body.classList.remove("mission");spSportClass(MIS.sp);renderHud();
  spShow(a.sec);try{a.go(true)}catch(e){}
}
function freePlaySons(){
  MIS.on=false;MIS.free=true;MIS.freeLabel="Atelier des sons";MIS.sp="soccer";spSportClass("soccer");renderHud();
  spShow("sons");S.k=null;S.pick=true;A.mode=null;renderSons();
}


/* ===================================================================================
   Habillage sportif de jeux existants (même logique, autre décor)
   =================================================================================== */
/* Fusée → piste de BMX : le vélo avance d'une bosse à chaque mot, jusqu'au drapeau à damier */
{const _rs=window.renderRocketScene;if(typeof _rs==="function")window.renderRocketScene=function(){
  const r=_rs.apply(this,arguments);
  try{
    const sky=$("sky");if(!sky)return r;sky.classList.add("bmxtrack");
    sky.style.background="linear-gradient(to bottom,#BFE3FF 0%,#E8F5FF 55%,#D9C29A 56%,#C9A874 100%)";
    sky.querySelectorAll(".st").forEach(s=>s.remove());
    const lab=sky.querySelector(".destlab");if(lab)lab.textContent="Course de BMX";
    const strip=el("div","bmxbumps");sky.appendChild(strip);
    const fl=document.createElement("img");fl.src=SP_IMG("bm-damier");fl.className="bmxflag";fl.alt="Arrivée";sky.appendChild(fl);
    const rk=$("rocket");if(rk){rk.innerHTML=`<img src="${SP_IMG("bm-rider")}" alt="Le vélo">`;rk.classList.add("bmxrider")}
  }catch(e){}
  return r;
}}
{const _sr=window.setRocket;if(typeof _sr==="function")window.setRocket=function(level){
  const r=_sr.apply(this,arguments);
  try{const rk=$("rocket"),sky=$("sky");if(rk&&sky&&sky.classList.contains("bmxtrack")){
    const n=dest().steps||5,f=Math.max(0,Math.min(1,level/n));
    rk.style.bottom="";rk.style.left=`calc(${6+f*72}% )`;
    rk.classList.remove("jump");void rk.offsetWidth;if(level>0)rk.classList.add("jump");
  }}catch(e){}
  return r;
}}

/* Le bouton « Carte » des jeux ramène à l'accueil sportif */
try{const hb=$("homeBtn");if(hb){hb.onclick=()=>{SFX.tap();MIS.free=false;quitMission()};const s=hb.querySelector("span");if(s)s.textContent="Accueil"}}catch(e){}
try{$("pill").onclick=()=>{SFX.tap();openCollection()}}catch(e){}
try{$("gear").onclick=()=>adultGate(openParents);$("gear").setAttribute("aria-label","Coin des parents")}catch(e){}
document.title="Sport des mots";
/* Logo et écran de démarrage */
try{const lg=document.querySelector(".sp-logo");if(lg)lg.innerHTML=`<img src="${SP_IMG("logo")}" alt=""><b>Sport des <i>mots</i></b>`}catch(e){}
(function splash(){
  const s=el("div","sp-splash",`<img src="${SP_IMG("coach-thumb")}" alt=""><b>Sport des <i>mots</i></b>`);
  document.body.appendChild(s);
  setTimeout(()=>{s.classList.add("out");setTimeout(()=>s.remove(),500)},1300);
})();
/* Images préchargées : rien ne saute à l'écran pendant le jeu */
setTimeout(()=>{["ca-kick","ca-hockey","ca-shoot","ca-cheer","pl-bmx","pl-smash","fx-soccer","fx-hockey","fx-basket","fx-volley","fx-poussiere","fx-but","fx-cage","fx-panier","fx-filet","fx-etoiles","fx-glace","fx-brille","fx-confettis","fx-rayons","ui-ruban",
  "bg-soccer","bg-hockey","bg-basket","bg-bmx","bg-volley","ui-coche","ui-damier","bt-maison","bt-encore","bt-play"].forEach(n=>{const i=new Image();i.src=SP_IMG(n)})},1500);
go("home");

/* Pas de photos de Miam ni d'atterrissage sur une planète : la piste de BMX finit au drapeau */
window.givePhoto=function(){};
window.landing=function(){return Promise.resolve()};
window.launch=function(){return new Promise(r=>setTimeout(r,300))};


/* ===================================================================================
   Mode essai (pour l'adulte) : essayer chaque jeu dans chacune de ses versions.
   L'essai se joue dans un profil à part (« essai ») : la progression, le portrait et la collection
   de l'enfant ne bougent pas. En quittant l'essai, ce profil est effacé.
   =================================================================================== */
const TRIAL_ID="essai";
const trialOn=()=>CUR_PROF===TRIAL_ID;
/* Chaque version : jeu, étape de lecture (0 = a, o), marche de l'oreille (0 à 6), niveau du jeu */
const TRIAL_CAT=[
 {sp:"soccer",items:[
  {g:"act-init",step:2,ear:4,lvl:1,n:"Le premier son",d:"Un mot est dit ; on choisit, parmi des sons, celui par lequel il commence."},
  {g:"act-pd",step:2,ear:0,lvl:1,n:"Pareil ou pas ?",d:"Deux sons : sont-ils pareils ou différents ?"},
  {g:"act-pd",step:2,ear:3,lvl:1,n:"Les rimes",d:"Le même jeu, plus tard : trouver le mot qui finit pareil."},
  {g:"musee",step:3,ear:4,lvl:1,n:"Le vestiaire des lettres",d:"Poser chaque lettre sur l'image qui commence par son son."},
  {g:"ecouter",step:3,ear:4,lvl:1,n:"Les rondelles des lettres",d:"Entendre un son et choisir la bonne lettre."},
  {g:"lecon",step:3,ear:4,lvl:1,n:"Leçon d'un son",d:"La petite leçon de l'atelier : on choisit un son et on le découvre."}]},
 {sp:"hockey",items:[
  {g:"act-fus",step:7,ear:2,lvl:1,n:"Quel mot ? (en syllabes)",d:"La coach dit le mot en morceaux (la… pin) ; on trouve l'image."},
  {g:"act-fus",step:7,ear:6,lvl:1,n:"Quel mot ? (en petits sons)",d:"Le même jeu, plus tard : la coach dit les petits sons (mmm-ou → mou)."},
  {g:"lire-chemin",step:7,ear:5,lvl:1,n:"La glissade des sons",d:"On fait glisser la lettre vers la suivante pour faire chanter les sons ensemble."},
  {g:"ecouter",step:7,ear:5,lvl:1,n:"Les rondelles : la bonne syllabe",d:"Entendre une syllabe et la trouver (2 choix au début, puis 3 et 4)."},
  {g:"lire-syl",step:7,ear:5,lvl:1,n:"Quelle syllabe ?",d:"Écouter des sons et toucher la syllabe entendue."}]},
 {sp:"basket",items:[
  {g:"chenille",step:2,ear:1,lvl:1,n:"Les cerceaux : compter",d:"Au début : on compte seulement les syllabes (un cerceau par syllabe)."},
  {g:"chenille",step:7,ear:5,lvl:2,n:"Les cerceaux : compter et trouver le son",d:"Plus tard : on compte, puis on touche le ballon où se cache le son."},
  {g:"train",step:9,ear:5,lvl:1,n:"Le train de ballons : 2 syllabes",d:"Lire les syllabes et les glisser dans l'ordre derrière la joueuse."},
  {g:"train",step:9,ear:5,lvl:2,n:"Le train de ballons : 3 syllabes",d:"Plus difficile : des mots de 3 wagons."}]},
 {sp:"bmx",items:[
  {g:"lire-mots",step:9,ear:5,lvl:1,n:"Lire des mots : 2 images",d:"Lire un mot et trouver son image parmi 2 (des phrases s'ajoutent quand l'enfant est prêt)."},
  {g:"lire-mots",step:9,ear:5,lvl:2,n:"Lire des mots : 3 images",d:"Plus difficile : 3 images."},
  {g:"musee",step:9,ear:5,lvl:1,n:"Le vestiaire des mots",d:"Ranger chaque mot sous la bonne image."},
  {g:"fusee",step:9,ear:5,lvl:1,n:"La piste de BMX : 2 mots",d:"Écouter un mot et le trouver parmi 2 pour avancer d'une bosse."},
  {g:"fusee",step:9,ear:5,lvl:3,n:"La piste de BMX : 4 mots",d:"Plus difficile : 4 mots proposés."}]},
 {sp:"volley",items:[
  {g:"ecrire",step:3,ear:4,lvl:1,n:"Écrire une lettre",d:"Entendre un son et écrire sa lettre."},
  {g:"ecrire",step:6,ear:5,lvl:1,n:"Écrire des syllabes",d:"On écrit des syllabes (ra, li, sou…)."},
  {g:"ecrire",step:9,ear:5,lvl:2,n:"Écrire des syllabes et des mots",d:"Ensuite : un mélange de syllabes et de petits mots."}]}
];
const TRIAL_GAMES={"act-init":"musee","act-pd":"musee","act-fus":"musee","lire-chemin":"lire","lire-syl":"lire","lire-mots":"lire"};
/* Mots simples pour l'adulte : le moment en lecture, ce que travaille l'oreille, la difficulté */
const MOMENTS=[[0,5,"🔤","Découvre les lettres"],[6,6,"🎵","Fait chanter les sons"],[7,11,"📖","Lit ses premiers mots"],[12,19,"📚","Lit des mots variés"]];
const momentOf=i=>MOMENTS.find(m=>i>=m[0]&&i<=m[1])||MOMENTS[0];
const EAR_SIMPLE=[["Pareil ou différent","pa / ba : pareil ?"],["Les syllabes","cro-co-dile"],["Coller des syllabes","la… pin → lapin"],["Les rimes","bateau, gâteau"],["Le premier son","sssoleil"],["Un son dans le mot","le « a » de lama"],["Coller des sons","mmm-ou → mou"]];
const LVL_SIMPLE=["","Facile","Moyen","Difficile"];
const knownSounds=i=>[...new Set(CURRIC.slice(0,i+1).flatMap(c=>c.add))];
function tagLine(t){const m=momentOf(t.step);return `<span class="tg">${m[2]} ${m[3]}</span><span class="tg">👂 ${EAR_SIMPLE[t.ear][0]}</span><span class="tg">${"⭐".repeat(t.lvl)} ${LVL_SIMPLE[t.lvl]}</span>`}
function startTrial(t){
  const P=k=>"spt_essai_"+k,set=(k,v)=>localStorage.setItem(P(k),JSON.stringify(v));
  try{
    Object.keys(localStorage).filter(k=>k.startsWith("spt_essai_")).forEach(k=>localStorage.removeItem(k));
    set("cfg",Object.assign({},CFG,{prog:"auto"}));set("setupDone",true);
    set("prog",{i:t.step,since:Date.now(),hist:[]});set("ear",{i:t.ear,since:Date.now(),v:2});
    const L={};["musee","ecouter","lire","ecrire","fusee","train","chenille"].forEach(g=>L[g]={lvl:t.lvl,streak:0,hard:0});set("levels",L);
    const done=[];CURRIC.slice(0,t.step).forEach(c=>c.add.forEach(g=>done.push(g)));set("sonsDone",done.concat(["emuet"]));
    if(!trialOn())localStorage.setItem("spt_trialBack",JSON.stringify(CUR_PROF));
    localStorage.setItem("spt_trialGo",JSON.stringify(t));
    localStorage.setItem("spt_curProfile",JSON.stringify(TRIAL_ID));
  }catch(e){alert("L'essai n'a pas pu démarrer (mémoire du navigateur pleine ?).");return}
  location.reload();
}
function exitTrial(){
  let back="p1";try{back=JSON.parse(localStorage.getItem("spt_trialBack"))||"p1"}catch(e){}
  Object.keys(localStorage).filter(k=>k.startsWith("spt_essai_")).forEach(k=>localStorage.removeItem(k));
  localStorage.removeItem("spt_trialBack");localStorage.removeItem("spt_trialGo");
  localStorage.setItem("spt_curProfile",JSON.stringify(back));
  location.reload();
}
function trialLaunch(t){
  if(t.g==="lecon")return freePlaySons();
  const lab=t.n;MIS.on=false;MIS.free=true;MIS.freeLabel="Essai · "+lab;
  MIS.sp=(TRIAL_CAT.find(c=>c.items.includes(t))||TRIAL_CAT.find(c=>c.items.some(i=>i.g===t.g&&i.n===t.n))||{sp:"soccer"}).sp;
  const a=actDefs()[t.g];if(!a)return;
  document.body.classList.remove("mission");spSportClass(MIS.sp);renderHud();spShow(a.sec);try{a.go(true)}catch(e){}
}
function openTrial(){
  let d=$("trialDlg");
  if(!d){d=document.createElement("dialog");d.id="trialDlg";d.className="pardlg";document.body.appendChild(d)}
  const opt=(n,sel,lab)=>Array.from({length:n},(_,i)=>`<option value="${i}"${i===sel?" selected":""}>${lab(i)}</option>`).join("");
  const cur=(()=>{try{return JSON.parse(localStorage.getItem("spt_trialGo"))}catch(e){return null}})()||{step:9,ear:5,lvl:1,g:"lire-mots"};
  const cards=TRIAL_CAT.map(c=>`<div class="pgrp"><h4><img src="${SP_IMG(SPORTS[c.sp].ball)}" alt="">${SPORTS[c.sp].n} · ${SPORTS[c.sp].hab}</h4><div class="tcards">${
    c.items.map((t,i)=>`<button type="button" class="tcard" data-sp="${c.sp}" data-i="${i}"><b>${t.n}</b><span>${t.d}</span><small class="tags">${tagLine(t)}</small></button>`).join("")}</div></div>`).join("");
  const games=[["act-init","Le premier son"],["act-pd","Pareil ou pas ? / rimes"],["act-fus","Quel mot ?"],["musee","Le vestiaire"],["ecouter","Les rondelles"],["lire-chemin","La glissade des sons"],["lire-syl","Quelle syllabe ?"],["chenille","Les cerceaux"],["train","Le train de ballons"],["lire-mots","Lire des mots"],["fusee","La piste de BMX"],["ecrire","Écrire"]];
  d.innerHTML=`<div class="dlg"><div class="dlg-head"><img class="hic" src="${SP_IMG("ui-etoile2")}" alt=""><h2>Essayer les jeux</h2><button type="button" class="card closex" aria-label="Fermer">✕</button></div>
    <p class="tnote"><b>Mode essai :</b> vous jouez dans un profil à part. La progression, le portrait et la collection de ${(typeof kidName==="function"&&!trialOn()&&kidName())||"l'enfant"} ne changent pas. Tout l'essai s'efface quand vous le quittez.</p>
    ${!trialOn()&&PROG?`<div class="tnow"><b>${(typeof kidName==="function"&&kidName())||"L'enfant"} en ce moment :</b>${tagLine({step:PROG.i||0,ear:earI(),lvl:1}).replace(/<span class="tg">⭐[^<]*<\/span>/,"")}<small>${(PROG.i||0)<=5?"Connaît : "+knownSounds(PROG.i||0).join(", "):"Étape : "+CURRIC[PROG.i||0].t}</small></div>`:""}
    <div class="pgames">${cards}</div>
    <h3><img src="${SP_IMG("bt-reglages")}" alt="">Choisir moi-même</h3>
    <p class="rlegend">Trois questions décident de la version d'un jeu : où en est l'enfant en lecture, ce que travaille son oreille, et la difficulté.</p>
    <div class="tfree">
      <label>📖 Où en est l'enfant en lecture ?<select id="tStep">${MOMENTS.map(m=>`<optgroup label="${m[2]} ${m[3]}">${Array.from({length:m[1]-m[0]+1},(_,k)=>m[0]+k).map(i=>`<option value="${i}"${i===cur.step?" selected":""}>${i<=5?"Connaît : "+knownSounds(i).join(", "):i===6?"Fait chanter les sons (ra, li, sou…)":"Nouveaux sons : "+CURRIC[i].add.join(", ")}</option>`).join("")}</optgroup>`).join("")}</select></label>
      <label>👂 Que travaille son oreille ?<select id="tEar">${opt(OREILLE.length,cur.ear,i=>EAR_SIMPLE[i][0]+" ("+EAR_SIMPLE[i][1]+")")}</select></label>
      <label>⭐ Difficulté<select id="tLvl">${[1,2,3].map(v=>`<option value="${v}"${v===cur.lvl?" selected":""}>${LVL_SIMPLE[v]}</option>`).join("")}</select></label>
      <label>Jeu<select id="tGame">${games.map(([g,n])=>`<option value="${g}"${g===cur.g?" selected":""}>${n}</option>`).join("")}</select></label>
      <button type="button" class="sp-btn gold" id="tGo"><img src="${SP_IMG("bt-play")}" alt="">Essayer avec ces réglages</button>
    </div>
    ${trialOn()?`<div class="row" style="margin-top:14px"><button type="button" class="sp-btn dark" id="tQuit"><img src="${SP_IMG("bt-maison")}" alt="">Quitter l'essai</button></div>`:""}</div>`;
  d.querySelector(".closex").onclick=()=>{SFX.tap();d.close()};
  d.querySelectorAll(".tcard").forEach(b=>b.onclick=()=>{SFX.tap();startTrial(TRIAL_CAT.find(c=>c.sp===b.dataset.sp).items[+b.dataset.i])});
  d.querySelector("#tGo").onclick=()=>{SFX.tap();const g=$("tGame").value;startTrial({g,step:+$("tStep").value,ear:+$("tEar").value,lvl:+$("tLvl").value,n:$("tGame").selectedOptions[0].textContent})};
  if(d.querySelector("#tQuit"))d.querySelector("#tQuit").onclick=exitTrial;
  if(d.showModal&&!d.open)d.showModal();else d.setAttribute("open","");
}
/* Au démarrage dans le profil d'essai : un bandeau, puis le jeu choisi */
if(trialOn()){
  const bar=el("div","trialbar",`<b>Mode essai</b><span>Rien ne compte pour l'enfant.</span><button type="button" id="tbMore">Autre jeu</button><button type="button" id="tbQuit">Quitter l'essai</button>`);
  document.querySelector(".app").insertBefore(bar,document.querySelector("header").nextSibling);
  bar.querySelector("#tbMore").onclick=()=>openTrial();
  bar.querySelector("#tbQuit").onclick=exitTrial;
  document.body.classList.add("trial");
  try{$("gear").onclick=()=>openParents()}catch(e){}
  let t=null;try{t=JSON.parse(localStorage.getItem("spt_trialGo"))}catch(e){}
  if(t)setTimeout(()=>trialLaunch(t),1500);
}

/* ===================================================================================
   Portrait de lecture : un résumé « En bref » en mots simples en haut, les détails techniques plus bas.
   Les calculs du portrait ne changent pas.
   =================================================================================== */
function briefData(){
  const i=(PROG&&PROG.i)||0,e=earI(),m=momentOf(i);
  let P=null;try{P=parentPortrait(analyse())}catch(_){}
  let soon;
  if(i<5)soon="Bientôt : "+(CURRIC[i+1].add.length>1?"les sons ":"le son ")+CURRIC[i+1].add.join(", ")+".";
  else if(i===5)soon="Bientôt : faire chanter les sons ensemble (ra, li, sou…).";
  else if(i<CURRIC.length-1)soon="Bientôt : "+(CURRIC[i+1].add.length?"les sons "+CURRIC[i+1].add.join(", ")+" — ":"")+CURRIC[i+1].t.replace(/^[^:]*:\s*/,"")+".";
  else soon="Dernière étape du chemin : tous les sons se mélangent.";
  const earSoon=e<EAR_SIMPLE.length-1?"Puis, pour l'oreille : "+EAR_SIMPLE[e+1][0].toLowerCase()+" ("+EAR_SIMPLE[e+1][1]+").":"L'oreille est à la dernière marche.";
  return {i,e,m,P,soon,earSoon,known:knownSounds(i)};
}
{const _rr=window.renderReport;if(typeof _rr==="function")window.renderReport=function(){
  const r=_rr.apply(this,arguments);
  try{
    const b=$("reportBody");if(!b)return r;const D=briefData(),name=(typeof kidName==="function"&&kidName())||"votre enfant";
    const seg=MOMENTS.map(x=>`<span class="bm${x===D.m?" on":""}${MOMENTS.indexOf(x)<MOMENTS.indexOf(D.m)?" done":""}">${x[2]} ${x[3]}</span>`).join("");
    const dots=EAR_SIMPLE.map((x,k)=>`<i class="${k<D.e?"done":k===D.e?"on":""}" title="${x[0]}"></i>`).join("");
    const chips=a=>a&&a.length?a.map(x=>`<span class="bchip">${x}</span>`).join(""):"<span class=\"bnone\">—</span>";
    const card=el("div","pcard brief",`<b>✨ En bref</b>
      <div class="brow"><span class="bl">📖 En lecture</span><div><div class="bmoments">${seg}</div><small>Sons travaillés jusqu'ici : ${D.known.join(", ")}</small></div></div>
      <div class="brow"><span class="bl">👂 Son oreille</span><div><b>${EAR_SIMPLE[D.e][0]}</b> <small>(${EAR_SIMPLE[D.e][1]})</small><div class="bdots">${dots}</div></div></div>
      ${D.P?`<div class="brow"><span class="bl">⭐ Bien connus</span><div>${chips(D.P.sons.ok)}</div></div><div class="brow"><span class="bl">🟡 Se consolident</span><div>${chips(D.P.sons.app)}</div></div>`:""}
      <div class="brow"><span class="bl">➡️ Ce qui s'en vient</span><div>${D.soon}<br><small>${D.earSoon}</small></div></div>`);
    const lg=b.querySelector(".rlegend");if(lg&&lg.nextSibling)b.insertBefore(card,lg.nextSibling);else b.prepend(card);
    /* détails techniques : regroupés dans une section à ouvrir */
    const det=document.createElement("details");det.className="rsec bdet";
    det.innerHTML=`<summary>🔍 Détails (étape exacte, marche de l'oreille, compétences, niveaux des jeux)</summary><div class="pcard"><b>📍 Où en est ${name}, en termes précis</b><p>Chemin de lecture : étape ${D.i+1} sur ${CURRIC.length} — ${CURRIC[D.i].t}</p><p>Oreille : marche ${D.e+1} sur ${OREILLE.length} — ${OREILLE[D.e].t}</p></div>`;
    [...b.querySelectorAll(".pcard")].forEach(c=>{const t=(c.querySelector("b")||{}).textContent||"";if(/Maîtrise par compétence|Progression dans les jeux/.test(t))det.appendChild(c)});
    const adv=b.querySelector("details.adv");if(adv)b.insertBefore(det,adv);else b.appendChild(det);
  }catch(e){try{errLog&&errLog(e,"en bref")}catch(_){}}
  return r;
}}
{const _pr=window.plainReport;if(typeof _pr==="function")window.plainReport=function(){
  let t=_pr.apply(this,arguments);
  try{const D=briefData(),L=["✨ EN BREF","  📖 En lecture : "+D.m[3]+" (sons travaillés : "+D.known.join(", ")+")","  👂 Son oreille : "+EAR_SIMPLE[D.e][0]+" ("+EAR_SIMPLE[D.e][1]+")","  ➡️ "+D.soon+" "+D.earSoon,"",
      "📍 En termes précis : étape "+(D.i+1)+" sur "+CURRIC.length+" ("+CURRIC[D.i].t+") · oreille, marche "+(D.e+1)+" sur "+OREILLE.length+" ("+OREILLE[D.e].t+")",""];
    const lines=t.split("\n");lines.splice(2,0,...L);t=lines.join("\n")}catch(e){}
  return t;
}}
{const _hr=window.htmlReport;if(typeof _hr==="function")window.htmlReport=function(){
  let h=_hr.apply(this,arguments);
  try{const D=briefData(),k=h.indexOf('<section class="card');
    const sec=`<section class="card"><h2><span class="ic">✨</span>En bref</h2>
      <p><b>📖 En lecture :</b> ${D.m[2]} ${D.m[3]} — sons travaillés jusqu'ici : ${D.known.join(", ")}</p>
      <p><b>👂 Son oreille :</b> ${EAR_SIMPLE[D.e][0]} (${EAR_SIMPLE[D.e][1]})</p>
      <p><b>➡️ Ce qui s'en vient :</b> ${D.soon} ${D.earSoon}</p>
      <p style="font-size:12px;opacity:.75">En termes précis : étape ${D.i+1} sur ${CURRIC.length} (${CURRIC[D.i].t}) · oreille, marche ${D.e+1} sur ${OREILLE.length} (${OREILLE[D.e].t}).</p></section>`;
    if(k>0)h=h.slice(0,k)+sec+h.slice(k)}catch(e){}
  return h;
}}

/* Piste de BMX : pas de carte du système solaire ni de « voyage vers Mars » */
window.startRocket=function(){F.round=0;F.first=true;renderRocketScene();nextRocket()};
window.spFix=t=>{t=String(t);
  if(/Prochain voyage :|pour décoller/.test(t))return "Prêt pour la course de BMX ?";
  if(/^(En route vers|C'est parti pour) /.test(t))return "C'est parti pour la course !";
  return t};
{const _sp=window.speak,_sa=window.speakAsync;
 window.speak=function(t,q,s){return _sp.call(this,spFix(t),q,s)};
 window.speakAsync=function(t,s){return _sa.call(this,spFix(t),s)};}

/* État lu par la synchronisation (sync.js) */
window.__sptState=()=>({cur:current,mis:!!(MIS&&MIS.on),prof:CUR_PROF});
