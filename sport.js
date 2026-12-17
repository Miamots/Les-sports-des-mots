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
  if(!renderHome._said||Date.now()-renderHome._said>60000){renderHome._said=Date.now();const say=()=>setTimeout(()=>speak(top.querySelector(".sp-bubble").textContent),400);
    /* le navigateur bloque le son avant le premier toucher : on attend ce toucher pour que ce soit bien Thierry qui parle */
    const ua=navigator.userActivation;if(!ua||ua.hasBeenActive)say();else{const go=()=>{document.removeEventListener("pointerdown",go,true);try{actx()}catch(e){}say()};document.addEventListener("pointerdown",go,true)}}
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
      ${(()=>{try{return localStorage.getItem("sm-code")?`<button type="button" class="pbig" id="pAiPh"><img src="${SP_IMG("ui-etoile2")}" alt="">Atelier de l'IA (phrases, histoire, devinettes, bilan)</button>`:""}catch(e){return ""}})()}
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
  {const ap=d.querySelector("#pAiPh");if(ap)ap.onclick=()=>{d.close();openAiHub()};}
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


/* ===================================================================================
   Mots de la semaine à partir d'une photo, avec Gemini (Firebase).
   Gemini reçoit la même consigne que l'astuce « avec une IA » ; sa réponse va dans la case,
   puis l'app vérifie la liste avec ses propres règles (« Vérifier la liste »). Rien n'est ajouté sans l'adulte.
   =================================================================================== */
(function(){
  const ta=$("wkText");if(!ta||$("wkPhoto"))return;
  const row=el("div","seg is1 wkai");
  const btn=el("button","card btn","📸 Lire une photo de la liste (IA)");btn.type="button";btn.id="wkPhoto";
  const inp=document.createElement("input");inp.type="file";inp.accept="image/*";inp.setAttribute("capture","environment");inp.hidden=true;
  const msg=el("p","expmsg","");msg.id="wkAiMsg";
  row.append(btn,inp);ta.parentNode.insertBefore(row,ta);ta.parentNode.insertBefore(msg,ta);
  /* réservé aux appareils branchés au code de famille (la portion gratuite de Gemini est celle de la famille) */
  const fam=()=>{try{return !!localStorage.getItem("sm-code")}catch(e){return false}};
  row.hidden=!fam();
  setInterval(()=>{row.hidden=!fam()},3000);
  btn.onclick=()=>{if(!fam()){msg.textContent="L'IA est réservée aux appareils branchés au code de famille.";return}if(!window.SPTai){msg.textContent="L'IA a besoin d'Internet (et de la version en ligne de l'app).";return}inp.value="";inp.click()};
  inp.onchange=()=>{
    const f=inp.files&&inp.files[0];if(!f)return;
    msg.textContent="📸 Lecture de la photo…";btn.disabled=true;
    const fr=new FileReader();
    fr.onload=()=>{const im=new Image();im.onload=async()=>{
      try{
        const k=Math.min(1,1600/Math.max(im.width,im.height)),c=document.createElement("canvas");
        c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);
        const b64=c.toDataURL("image/jpeg",.85).split(",")[1];
        msg.textContent="🤖 Gemini lit la liste…";
        let t=await SPTai(AI_PROMPT,b64);
        t=String(t||"").replace(/^```[a-z]*\s*/i,"").replace(/```\s*$/,"").trim();
        if(!t){msg.textContent="Gemini n'a trouvé aucun mot. Essayez une photo plus nette, bien droite.";return}
        ta.value=(ta.value.trim()?ta.value.trim()+"\n":"")+t;
        msg.textContent="✅ Liste lue. Vérifiez-la ci-dessous avant d'ajouter la semaine.";
        try{$("wkCheck").click()}catch(e){}
      }catch(e){
        const m=String(e&&(e.message||e.code)||e);
        msg.textContent=/quota|429|exhaust/i.test(m)?"L'IA a atteint sa limite pour l'instant. Réessayez plus tard.":/network|fetch|offline/i.test(m)?"Pas de connexion Internet pour l'instant.":"L'IA n'a pas pu lire la photo ("+m.slice(0,80)+").";
      }finally{btn.disabled=false}
    };im.onerror=()=>{msg.textContent="Cette image n'a pas pu être ouverte.";btn.disabled=false};im.src=fr.result};
    fr.readAsDataURL(f);
  };
})();

/* ===================================================================================
   Phrases de la semaine (Gemini).
   Gemini propose des phrases avec les mots que l'enfant sait lire et ses mots de la semaine ;
   l'app ne garde QUE celles qui passent ses propres règles de lecture (mêmes filtres que la banque de phrases) :
   aucun mot inconnu ou retiré, aucun son pas encore vu, mots-outils selon le niveau, réponse = un groupe de la phrase
   contenant au moins un mot de la banque, et au moins un distracteur possible. L'adulte coche ce qu'il ajoute.
   =================================================================================== */
/* les mots de la semaine comptent aussi comme mots lisibles dans les phrases (s'ils sont faits de sons connus) */
{let _wm=null,_n=-1;
 window.phrWordMap=function(){if(!_wm||_n!==WORDS.length){_wm={};_n=WORDS.length;WORDS.forEach(w=>{if(w.bank||w.custom)_wm[w.w.toLowerCase()]=w})}return _wm};}
let AI_PH=load("aiPhrases",[]);
function aiPhInstall(){
  for(let i=PHRASES_V1.length-1;i>=0;i--)if(String(PHRASES_V1[i][0]).startsWith("IA"))PHRASES_V1.splice(i,1);
  AI_PH.forEach(p=>PHRASES_V1.push(p));
  try{_phr=null}catch(e){}
}
aiPhInstall();
/* vérifie une phrase proposée ; renvoie null si elle est refusée (avec la raison dans .why) */
function aiPhCheck(o,lvl){
  const why=r=>({ok:false,why:r});
  const ph=String(o.phrase||"").trim().replace(/\s+/g," "),q=String(o.question||"").trim().replace(/\s+/g," "),rep=String(o.reponse||"").trim().replace(/[.!?]+$/,"");
  if(!ph||!q||!rep)return why("incomplète");
  if(ph.split(" ").length>9)return why("trop longue");
  if(!/\?$/.test(q))return why("question mal formée");
  const norm=t=>t.replace(/'/g,"’").toLowerCase().replace(/[.,!?;:]/g,"").replace(/\s+/g," ").trim();
  if(!(" "+norm(ph)+" ").includes(" "+norm(rep)+" "))return why("réponse absente de la phrase");
  const p={id:"IA-test",et:0,ph,q,rep,niv:1,qt:PHR_Q(q),tk:phrTokens(ph),ans:phrTokens(rep)};
  if(p.tk.some(t=>t.k==="x")||p.ans.some(t=>t.k==="x"))return why("mot inconnu ou retiré");
  if(!p.ans.some(t=>t.k==="b"))return why("réponse sans mot de la banque");
  if(!phrOK(p,lvl))return why("son ou mot-outil pas encore vu");
  let dis=[];try{dis=phrChoices(p,lvl)}catch(e){}
  if(!dis.length)return why("pas de choix de réponse possible");
  const all=PHRASES_V1.map(x=>norm(x[2]));if(all.includes(norm(ph)))return why("déjà dans la banque");
  return {ok:true,ph,q,rep,niv:p.tk.length>6?2:1};
}
function aiPhPrompt(lvl){
  const wm=phrWordMap(),ok=[],week=[];
  Object.values(wm).forEach(w=>{if(HIDDEN.has(w.w)||w.outil)return;const known=w.rq?w.rq.every(knownKey):knownW(w);if(!known)return;(w.weeks&&w.weeks.length?week:ok).push(w.w)});
  const outils=[...MO_SET].filter(m=>{const g=MO_GRP[m]||5;return g<=3||(g===4&&lvl>=1)||(g===5&&lvl>=2)});
  const ex=PHRASES_V1.slice(0,4).map(x=>`{"phrase":"${x[2]}","question":"${x[3]}","reponse":"${x[4]}"}`).join(",\n");
  return `Tu écris de très courtes phrases de lecture pour un enfant de 5 à 6 ans qui apprend à lire en français (Québec).
RÈGLE ABSOLUE : utilise SEULEMENT les mots des deux listes ci-dessous, écrits exactement pareil (pas d'autre mot, pas de pluriel ou de conjugaison qui n'est pas dans la liste).
Mots de contenu permis : ${ok.concat(week).join(", ")}
Petits mots permis : ${outils.join(", ")}
${week.length?`Mots de la semaine (utilise-les en priorité, au moins une fois chacun si possible) : ${week.join(", ")}\n`:""}Écris 15 phrases simples et vraies, de 3 à 7 mots, au présent, avec une majuscule et un point. Les prénoms possibles sont seulement ceux de la liste.
Pour chaque phrase, écris une question de compréhension qui commence par « Qui », « Où », « Qu’est-ce que » ou « Que fait », et la réponse : un groupe de mots copié EXACTEMENT de la phrase (par exemple « le sel », « sur le mur », « Milo »).
Réponds uniquement en JSON, un tableau comme ceci :
[${ex}]`;
}
async function aiPhCreate(){
  const lvl=phrLvl();
  let t=await SPTai(aiPhPrompt(lvl));
  t=String(t||"").replace(/^```[a-z]*\s*/i,"").replace(/```\s*$/,"").trim();
  let arr=[];try{const j=JSON.parse(t);arr=Array.isArray(j)?j:(j.phrases||j.items||[])}catch(e){const m=t.match(/\[[\s\S]*\]/);if(m)try{arr=JSON.parse(m[0])}catch(_){}}
  const seen=new Set(),ok=[],bad=[];
  arr.forEach(o=>{const r=aiPhCheck(o,lvl);if(r.ok){const k=r.ph.toLowerCase();if(seen.has(k))return;seen.add(k);ok.push(r)}else bad.push({ph:o&&o.phrase,why:r.why})});
  return {ok,bad,total:arr.length};
}
function aiPhSave(list){
  let n=AI_PH.reduce((m,p)=>Math.max(m,+String(p[0]).slice(2)||0),0);
  const et=((PROG&&PROG.i)||0)+1;
  list.forEach(r=>{n++;AI_PH.push(["IA"+String(n).padStart(3,"0"),et,r.ph,r.q,r.rep,r.niv])});
  save("aiPhrases",AI_PH);aiPhInstall();
}
function openAiPhrases(){
  let d=$("aiPhDlg");if(!d){d=document.createElement("dialog");d.id="aiPhDlg";d.className="pardlg";document.body.appendChild(d)}
  const draw=(res,msg)=>{
    const mine=AI_PH.slice().reverse();
    d.innerHTML=`<div class="dlg"><div class="dlg-head"><img class="hic" src="${SP_IMG("ui-etoile2")}" alt=""><h2>Phrases de la semaine</h2><button type="button" class="card closex" aria-label="Fermer">✕</button></div>
      <p class="tnote">Gemini propose des phrases avec les mots que ${(typeof kidName==="function"&&kidName())||"l'enfant"} sait lire et ses mots de la semaine. L'app garde seulement celles qui respectent ses règles de lecture (sons connus, mots de la banque, petits mots selon le niveau). Tu choisis ensuite celles à ajouter. Elles apparaissent dans « Lire des mots » (BMX), quand les phrases sont ouvertes pour l'enfant.</p>
      <div class="syncb"><button type="button" class="sp-btn gold" id="aiGo"><img src="${SP_IMG("bt-play")}" alt="">Créer de nouvelles phrases</button></div>
      <p class="syncs" id="aiMsg">${msg||""}</p>
      ${res?`<div class="aiph">${res.ok.length?res.ok.map((r,i)=>`<label class="aiph-it"><input type="checkbox" data-i="${i}" checked><span><b>${r.ph}</b><small>${r.q} → ${r.rep}</small></span></label>`).join(""):`<p class="synct">Aucune phrase n'a passé les règles cette fois-ci. Réessaie : Gemini en proposera d'autres.</p>`}
        ${res.bad.length?`<details class="aibad"><summary>${res.bad.length} phrase${res.bad.length>1?"s":""} refusée${res.bad.length>1?"s":""} par l'app</summary>${res.bad.map(b=>`<p>${b.ph||"(vide)"} <small>— ${b.why}</small></p>`).join("")}</details>`:""}
        ${res.ok.length?`<div class="syncb"><button type="button" class="sp-btn gold" id="aiAdd">Ajouter les phrases cochées</button></div>`:""}</div>`:""}
      <h3><img src="${SP_IMG("ui-clip")}" alt="">Phrases déjà ajoutées (${AI_PH.length})</h3>
      ${mine.length?`<div class="aiph">${mine.map(p=>`<div class="aiph-it"><span><b>${p[2]}</b><small>${p[3]} → ${p[4]}</small></span><button type="button" class="sp-later" data-del="${p[0]}">retirer</button></div>`).join("")}</div>`:`<p class="synct">Aucune pour l'instant.</p>`}</div>`;
    d.querySelector(".closex").onclick=()=>{SFX.tap();d.close()};
    d.querySelector("#aiGo").onclick=async()=>{
      const m=d.querySelector("#aiMsg"),b=d.querySelector("#aiGo");
      if(!(window.SPTaiOk&&SPTaiOk())){m.textContent="L'IA est réservée aux appareils branchés au code de famille.";return}
      b.disabled=true;m.textContent="🤖 Gemini écrit des phrases… (quelques secondes)";
      try{const r=await aiPhCreate();draw(r,`${r.ok.length} phrase${r.ok.length>1?"s":""} acceptée${r.ok.length>1?"s":""} sur ${r.total} proposée${r.total>1?"s":""}.`)}
      catch(e){const s=String(e&&(e.message||e.code)||e);b.disabled=false;m.textContent=/quota|429|exhaust/i.test(s)?"L'IA a atteint sa limite pour l'instant. Réessaie plus tard.":/network|fetch|offline/i.test(s)?"Pas de connexion Internet pour l'instant.":"L'IA n'a pas pu répondre ("+s.slice(0,80)+")."}
    };
    const add=d.querySelector("#aiAdd");if(add)add.onclick=()=>{const pick=[...d.querySelectorAll(".aiph-it input:checked")].map(c=>res.ok[+c.dataset.i]);aiPhSave(pick);SFX.tap();draw(null,`✅ ${pick.length} phrase${pick.length>1?"s":""} ajoutée${pick.length>1?"s":""}.`)};
    d.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{AI_PH=AI_PH.filter(p=>p[0]!==b.dataset.del);save("aiPhrases",AI_PH);aiPhInstall();draw(res,msg)});
  };
  draw(null,"");
  if(d.showModal&&!d.open)d.showModal();else d.setAttribute("open","");
}

/* ===================================================================================
   ANALYSE DES RÉPONSES
   1) Enregistreur : en plus de ce que chaque jeu note déjà, on garde la mauvaise image ou le mauvais son choisi (wr)
      et le temps de la première réponse après la fin de la consigne (rt). Rien d'autre ne change dans les jeux.
   2) Calculs (sans IA) : confusions, endroit de l'erreur dans le mot, réponses très rapides, fatigue, moment de la journée,
      ce qui tient dans le temps. Ils s'ajoutent au portrait.
   =================================================================================== */
const WRK={shown:0,talkEnd:0,first:0,wr:[]};
setInterval(()=>{try{if(window.isTalking&&window.isTalking())WRK.talkEnd=Date.now()}catch(e){}},150);
const wrLabel=n=>{const h=(n.innerHTML||"").trim();if(h){const w=WORDS.find(o=>o.e&&o.e===h);if(w)return w.w}
  let t=(n.getAttribute&&n.getAttribute("data-w"))||(n.textContent||"").trim();
  if(!t){const im=n.querySelector&&n.querySelector("img[alt]");t=im?im.alt:(n.getAttribute&&n.getAttribute("aria-label"))||""}
  return t.slice(0,24)};
const wordByLabel=t=>t?(WORDS.find(w=>w.w===t)||WORDS.find(w=>w.e&&w.e===t)||null):null;
new MutationObserver(ms=>{for(const m of ms){
  if(m.type==="childList"){for(const n of m.addedNodes){if(n.nodeType===1&&(n.classList.contains("choices")||(n.querySelector&&n.querySelector(".choices")))){WRK.shown=Date.now();WRK.first=0;WRK.wr=[]}}continue}
  const n=m.target;if(!n.classList)continue;const was=String(m.oldValue||"");
  const bad=n.classList.contains("bad")&&!/\bbad\b/.test(was),good=n.classList.contains("good")&&!/\bgood\b/.test(was);
  if(!bad&&!good)continue;
  if(!WRK.first)WRK.first=Date.now();
  if(bad){const lab=wrLabel(n);if(lab&&!WRK.wr.includes(lab)){WRK.wr.push(lab);try{wrFeedback(n,lab)}catch(e){}}}
}}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:["class"],attributeOldValue:true});
{const _la=window.logA;window.logA=function(e){
  try{if(WRK.wr.length)e.wr=WRK.wr.slice(0,4).map(t=>{const w=wordByLabel(t);return w?w.w:t});
    if(WRK.first&&WRK.shown){const st=Math.max(WRK.shown,Math.min(WRK.talkEnd,WRK.first));const rt=WRK.first-st;if(rt>=0&&rt<120000)e.rt=Math.round(rt/100)*100}
  }catch(_){}
  WRK.wr=[];WRK.first=0;WRK.shown=0;
  return _la.apply(this,arguments)};}

/* graphèmes d'un élément (mot de la banque, syllabe ou lettre) */
function grOf(x){if(!x)return null;const w=WORDS.find(o=>o.w===x);if(w)return readG(w);if(Array.from(x).length<=4&&/^[a-zàâäéèêëîïôöûùüçœ]+$/i.test(x))return parseG(x.toLowerCase());return null}
/* compare ce qui était demandé avec ce qui a été choisi : [voulu, choisi, endroit] */
function diffOf(want,got){
  const A=grOf(want),B=grOf(got);if(!A||!B)return null;
  if(A.length!==B.length)return {other:true};
  const d=[];A.forEach((g,i)=>{if(g!==B[i])d.push([g,B[i],A.length===1?"son":i===0?"début":i===A.length-1?"fin":"milieu"])});
  return d.length&&d.length<=2?{d}:{other:true};
}
const anTarget=e=>e.tg&&WORDS.some(w=>w.w===e.tg)?e.tg:(e.it||e.tg);
const FAST_MS=1500;
function anaReponses(days){
  const since=days?Date.now()-days*864e5:0,E=LOG.filter(e=>!e.test&&e.t>=since);
  const pairs={},pos={début:0,milieu:0,fin:0,son:0},R={n:E.length,withWr:0,other:0};
  E.forEach(e=>{(e.wr||[]).forEach(got=>{const r=diffOf(anTarget(e),got);if(!r)return;R.withWr++;if(r.other){R.other++;return}
    r.d.forEach(([a,b,p])=>{const k=[a,b].sort().join("|");const P=pairs[k]||(pairs[k]={a:[a,b].sort()[0],b:[a,b].sort()[1],n:0,dir:{},ex:[]});P.n++;P.dir[a+">"+b]=(P.dir[a+">"+b]||0)+1;if(P.ex.length<3&&!P.ex.includes(anTarget(e)))P.ex.push(anTarget(e));pos[p]++})})});
  R.conf=Object.values(pairs).filter(p=>p.n>=2).sort((x,y)=>y.n-x.n).slice(0,5);
  R.pos=pos;
  const rt=E.filter(e=>e.rt!=null);R.rtN=rt.length;R.fast=rt.filter(e=>e.rt<FAST_MS&&!e.f).length;R.fastWrongShare=rt.length?R.fast/rt.length:0;
  /* fatigue : séances = pauses de plus de 15 minutes */
  const B=[[0,5],[5,10],[10,15],[15,999]].map(([a,b])=>({a,b,n:0,f:0}));let s0=0,prev=0;
  E.forEach(e=>{if(!prev||e.t-prev>15*60e3)s0=e.t;prev=e.t;const mn=(e.t-s0)/60e3;const b=B.find(x=>mn>=x.a&&mn<x.b);if(b&&e.f!=null){b.n++;b.f+=e.f?1:0}});
  R.fat=B.map(b=>({lab:b.b===999?b.a+" min et +":b.a+"–"+b.b+" min",n:b.n,rate:b.n?b.f/b.n:null}));
  const ok=R.fat.filter(b=>b.n>=8);R.fatDrop=null;
  if(ok.length>=2){const base=ok[0].rate;const d=ok.slice(1).find(b=>b.rate<=base-.15);if(d)R.fatDrop={at:d.lab,from:base,to:d.rate}}
  const TD=[["Matin",0,12],["Après-midi",12,17],["Soir",17,24]].map(([l,a,b])=>{const l2=E.filter(e=>{const h=new Date(e.t).getHours();return h>=a&&h<b&&e.f!=null});return{lab:l,n:l2.length,rate:l2.length?l2.filter(e=>e.f).length/l2.length:null}});
  R.tod=TD;const tg=TD.filter(x=>x.n>=10).sort((a,b)=>b.rate-a.rate);R.best=tg.length>=2&&tg[0].rate-tg[tg.length-1].rate>=.1?tg[0].lab:null;
  /* ce qui tient : réussi du premier coup un jour, puis revu au moins 2 jours plus tard */
  const firstOk={},later={};
  LOG.forEach(e=>{if(e.test||!e.it||!["lire","musee","fusee","train","ecrire"].includes(e.g))return;const d=Math.floor(e.t/864e5);
    if(e.f&&firstOk[e.it]==null)firstOk[e.it]=d;else if(firstOk[e.it]!=null&&d>=firstOk[e.it]+2&&e.t>=since&&later[e.it]==null)later[e.it]=e.f?1:0});
  const ks=Object.keys(later);R.ret={n:ks.length,ok:ks.filter(k=>later[k]).length,lost:ks.filter(k=>!later[k]).slice(0,6)};
  /* sons qui résistent : souvent manqués récemment */
  R.hard=[];try{const S=soundStats();Object.entries(S).forEach(([k,r])=>{if(r.r.length>=6){const rate=r.r.reduce((a,b)=>a+b,0)/r.r.length;if(rate<.6)R.hard.push({g:k,rate})}});R.hard.sort((a,b)=>a.rate-b.rate);R.hard=R.hard.slice(0,5)}catch(e){}
  return R;
}
const anPct=x=>Math.round(x*100)+" %";
const anDir=P=>{const ent=Object.entries(P.dir).sort((a,b)=>b[1]-a[1]);const [k]=ent[0];const [a,b]=k.split(">");return ent.length===1||ent[0][1]>=2*ent[1][1]?`surtout « ${b} » à la place de « ${a} »`:"dans les deux sens"};
function anaLines(R){
  const L=[];
  if(R.conf.length)R.conf.forEach(p=>L.push(["🔁",`Confond « ${p.a} » et « ${p.b} » (${p.n} fois, ${anDir(p)})`+(p.ex.length?` — ex. ${p.ex.join(", ")}`:"")]));
  const pt=R.pos.début+R.pos.milieu+R.pos.fin;
  if(pt>=4){const top=Object.entries({début:R.pos.début,milieu:R.pos.milieu,fin:R.pos.fin}).sort((a,b)=>b[1]-a[1])[0];
    if(top[1]/pt>=.45)L.push(["🎯",`Ses erreurs de lecture tombent surtout ${top[0]==="début"?"au début":top[0]==="fin"?"à la fin":"au milieu"} du mot (${top[1]} sur ${pt}).`+(top[0]==="début"?" Piste : pointer le premier son avant de lire le reste.":top[0]==="fin"?" Piste : lire jusqu'au bout du mot avant de choisir.":"")])}
  if(R.withWr>=5&&R.other/R.withWr>=.4)L.push(["🖼️",`Souvent, l'image choisie n'a presque aucun son en commun avec le mot (${R.other} fois sur ${R.withWr}) : c'est peut-être deviné sans décoder.`]);
  if(R.rtN>=15&&R.fastWrongShare>=.12)L.push(["⚡",`${anPct(R.fastWrongShare)} des réponses sont des erreurs données très vite (moins de 1,5 seconde) : probablement au hasard.`]);
  if(R.fatDrop)L.push(["⏱️",`Après environ ${R.fatDrop.at.split(/[–\s]/)[0]} minutes, la réussite baisse (${anPct(R.fatDrop.from)} → ${anPct(R.fatDrop.to)}). Des séances plus courtes pourraient aider.`]);
  if(R.best)L.push(["🌤️",`Meilleure réussite ${R.best==="Matin"?"le matin":R.best==="Soir"?"le soir":"l'après-midi"} (${R.tod.filter(x=>x.n>=10).map(x=>x.lab.toLowerCase()+" "+anPct(x.rate)).join(", ")}).`]);
  if(R.ret.n>=4)L.push(["📌",`Ce qui tient dans le temps : ${R.ret.ok} mots sur ${R.ret.n} réussis du premier coup sont encore réussis 2 jours plus tard ou plus.`+(R.ret.lost.length?` À revoir : ${R.ret.lost.join(", ")}.`:"")]);
  if(R.hard.length)L.push(["🧩",`Sons qui résistent ces derniers temps : ${R.hard.map(h=>"« "+h.g+" »").join(", ")}.`]);
  return L;
}
function anaNote(R){return R.withWr<5&&R.rtN<15?"Les confusions et la vitesse des réponses sont notées depuis la mise à jour de décembre 2026 : ces lignes se rempliront au fil des parties.":""}
/* ajout au portrait (écran, texte copié, PDF) */
{const _rr=window.renderReport;window.renderReport=function(){const r=_rr.apply(this,arguments);
  try{const b=$("reportBody");if(!b)return r;const R=anaReponses(30),L=anaLines(R),n=anaNote(R);
    const card=el("div","pcard brief ana",`<b>🔎 Ce que montrent ses réponses <small>(30 derniers jours)</small></b>${L.length?L.map(([i,t])=>`<div class="arow"><span>${i}</span><span>${t}</span></div>`).join(""):`<p class="synct">Pas encore assez de réponses pour voir des tendances.</p>`}${n?`<p class="synct">${n}</p>`:""}`);
    const br=b.querySelector(".pcard.brief");if(br)br.after(card);else b.prepend(card)}catch(e){try{errLog(e,"analyse réponses")}catch(_){}}
  return r}}
{const _pr=window.plainReport;window.plainReport=function(){let t=_pr.apply(this,arguments);
  try{const L=anaLines(anaReponses(30));if(L.length){const lines=t.split("\n");const k=lines.findIndex(x=>/^📍 En termes précis/.test(x));lines.splice(k>0?k:2,0,"🔎 CE QUE MONTRENT SES RÉPONSES (30 jours)",...L.map(([i,x])=>"  "+i+" "+x),"");t=lines.join("\n")}}catch(e){}
  return t}}
{const _hr=window.htmlReport;window.htmlReport=function(){let h=_hr.apply(this,arguments);
  try{const L=anaLines(anaReponses(30));if(L.length){const sec=`<section class="card"><h2><span class="ic">🔎</span>Ce que montrent ses réponses</h2>${L.map(([i,x])=>`<p>${i} ${x}</p>`).join("")}</section>`;
    const k=h.indexOf("</section>",h.indexOf("En bref</h2>"));if(k>0)h=h.slice(0,k+10)+sec+h.slice(k+10)}}catch(e){}
  return h}}

/* ===================================================================================
   RÉACTION ADAPTÉE À L'ERREUR (sans IA, dans « Lire des mots ») :
   quand l'enfant choisit la mauvaise image, le coach nomme l'image choisie et montre OÙ regarder (début, milieu, fin),
   sans jamais donner la bonne réponse. Le pointage du jeu ne change pas.
   =================================================================================== */
function wrFeedback(n,lab){
  if(!R||!R.word||!n.classList.contains("plate")||!n.closest||!n.closest("#rBody")||!n.closest("#rBody").querySelector(".word"))return;
  const got=wordByLabel(lab);if(!got||got.w===R.word.w)return;
  const r=diffOf(R.word.w,got.w);
  let where="chaque son du mot";
  if(r&&r.d&&r.d.length===1)where={début:"le début du mot",milieu:"le milieu du mot",fin:"la fin du mot",son:"le son"}[r.d[0][2]];
  else{const A=grOf(R.word.w)||[],B=grOf(got.w)||[];let pre=0,suf=0;while(pre<A.length&&A[pre]===B[pre])pre++;while(suf<A.length-pre&&A[A.length-1-suf]===B[B.length-1-suf])suf++;
    if(pre>=1&&!suf)where="la fin du mot";else if(suf>=1&&!pre)where="le début du mot";else if(pre&&suf)where="le milieu du mot"}
  const say=`Ça, c'est « ${got.w} ». Regarde bien ${where}.`;
  setTimeout(()=>{try{speak("Ça c'est",false);speak(got.w,true);speak(`Regarde bien ${where}.`,true);const m=n.closest("#rBody").querySelector(".msg");if(m)m.textContent=say+(R.help?"":" L'aide 🐢 est là si tu veux.")}catch(e){}},30);
}

/* ===================================================================================
   DEVINETTES (indice en escalier dans « Lire des mots ») :
   1) 🐢 syllabes (déjà là)  2) 🦉 devinette sur le sens  3) 🔊 écouter le mot (déjà là).
   La devinette n'apparaît qu'après la tortue : le pointage reste le même (le mot compte déjà comme « lu avec aide »).
   Les devinettes sont préparées d'avance par Gemini, vérifiées par l'app (jamais le mot lui-même) et choisies par l'adulte.
   =================================================================================== */
let DEVIN=load("devinettes",{});
setInterval(()=>{try{
  const h=document.querySelector("#rBody .lhelps");if(!h||!R||!R.word)return;
  const txt=DEVIN[R.word.w];let b=h.querySelector(".devb");
  if(!txt){if(b)b.remove();return}
  const h2=[...h.querySelectorAll(".lpill")].find(x=>!x.dataset.hint&&!x.classList.contains("devb"));
  if(!b||b.dataset.w!==R.word.w){if(b)b.remove();b=el("button","lpill devb","🦉 Une devinette");b.dataset.w=R.word.w;
    b.onclick=()=>{R.help=Math.max(R.help,1);SFX.tap();speak(DEVIN[R.word.w],false);const m=document.querySelector("#rBody .msg");if(m)m.textContent="🦉 "+DEVIN[R.word.w]};
    if(h2)h.insertBefore(b,h2);else h.appendChild(b)}
  b.hidden=!h2||h2.hidden;
}catch(e){}},400);
function devCheck(w,t){
  t=String(t||"").trim().replace(/\s+/g," ");if(!t)return "vide";
  const strip=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  const T=strip(t),W=strip(w);
  if(T.includes(W)||(W.length>=5&&T.includes(W.slice(0,4))))return "dit le mot";
  if(t.split(" ").length>16)return "trop longue";
  if(/\d/.test(t))return "contient des chiffres";
  if(!/[.!?]$/.test(t))t+=".";
  return {t};
}
async function devCreate(){
  const cand=WORDS.filter(w=>w.e&&!HIDDEN.has(w.w)&&!w.outil&&!DEVIN[w.w]).sort((a,b)=>(knownW(b)?1:0)-(knownW(a)?1:0)).slice(0,30).map(w=>w.w);
  if(!cand.length)return {ok:[],bad:[],total:0};
  const p=`Pour un enfant de 5 ans (français du Québec), écris une devinette très simple pour chacun de ces mots : ${cand.join(", ")}.
Règles : une seule phrase de 6 à 12 mots, qui commence par « C'est », avec des mots très simples. Ne dis JAMAIS le mot lui-même ni un mot de la même famille. Pas de chiffres.
Exemple pour grenouille : « C'est un petit animal vert qui saute dans l'étang. »
Réponds uniquement en JSON : {"mot":"devinette", ...}`;
  let t=String(await SPTai(p)||"").replace(/^```[a-z]*\s*/i,"").replace(/```\s*$/,"").trim(),o={};
  try{o=JSON.parse(t)}catch(e){const m=t.match(/\{[\s\S]*\}/);if(m)try{o=JSON.parse(m[0])}catch(_){}}
  const ok=[],bad=[];Object.entries(o).forEach(([w,d])=>{if(!cand.includes(w)){bad.push({w,d,why:"mot non demandé"});return}const r=devCheck(w,d);if(r.t)ok.push({w,d:r.t});else bad.push({w,d,why:r})});
  return {ok,bad,total:Object.keys(o).length};
}

/* ===================================================================================
   HISTOIRE DE LA SEMAINE (à imprimer) : 5 ou 6 phrases qui se suivent, faites seulement de mots que l'enfant sait lire.
   Chaque phrase passe les mêmes règles que les phrases du BMX. Une page par phrase, avec un cadre pour dessiner.
   =================================================================================== */
let STORIES=load("histoires",[]);
function storyCheck(s,lvl){
  s=String(s||"").trim().replace(/\s+/g," ");if(!s)return {ok:false,why:"vide"};
  if(s.split(" ").length>9)return {ok:false,s,why:"trop longue"};
  const tk=phrTokens(s);
  if(tk.some(t=>t.k==="x"))return {ok:false,s,why:"mot inconnu : "+tk.filter(t=>t.k==="x").map(t=>t.t).join(", ")};
  if(!tk.every(t=>phrTokOK(t,lvl)))return {ok:false,s,why:"son ou petit mot pas encore vu"};
  if(tk.filter(t=>t.k==="f").length>1)return {ok:false,s,why:"trop de formes nouvelles"};
  if(!tk.some(t=>t.k==="b"))return {ok:false,s,why:"aucun mot de la banque"};
  return {ok:true,s:/[.!?]$/.test(s)?s:s+"."};
}
async function storyCreate(){
  const lvl=phrLvl(),base=aiPhPrompt(lvl).split("Écris 15 phrases")[0];
  const p=base+`Écris une toute petite histoire pour cet enfant : un titre de 1 à 4 mots, puis 6 phrases courtes (3 à 7 mots) qui se suivent et racontent quelque chose (un début, un petit problème, une fin heureuse). Utilise les mots de la semaine si possible.
Réponds uniquement en JSON : {"titre":"...","phrases":["...","..."]}`;
  let t=String(await SPTai(p)||"").replace(/^```[a-z]*\s*/i,"").replace(/```\s*$/,"").trim(),o={};
  try{o=JSON.parse(t)}catch(e){const m=t.match(/\{[\s\S]*\}/);if(m)try{o=JSON.parse(m[0])}catch(_){}}
  const tt=storyCheck(String(o.titre||"").replace(/[.!?]$/,""),lvl);
  return {titre:tt.ok?tt.s.replace(/\.$/,""):"Mon histoire",titreRefus:tt.ok?null:(o.titre||null),items:(o.phrases||[]).slice(0,8).map(x=>storyCheck(x,lvl))};
}
async function storyPDF(st){
  if(!window.html2canvas)await loadScript(PDF_LIBS.h2c);
  if(!(window.jspdf&&window.jspdf.jsPDF))await loadScript(PDF_LIBS.jspdf);
  const fu=f=>new URL("fonts/"+f,location.href).href,name=(typeof kidName==="function"&&kidName())||"";
  const css=`@font-face{font-family:Andika;font-weight:700;src:url(${fu("andika-latin-700-normal.woff2")})}@font-face{font-family:Lilita;src:url(${fu("lilita-one-latin-400-normal.woff2")})}
   body{margin:0;background:#fff}.pg{width:760px;height:1075px;box-sizing:border-box;padding:56px;display:flex;flex-direction:column;font-family:Andika,sans-serif;color:#2C2E33}
   .cv{justify-content:center;align-items:center;text-align:center;border:10px solid #F2B705}.cv h1{font-family:Andika,sans-serif;font-weight:700;font-size:80px;margin:0 0 30px;line-height:1.05}.cv p{font-size:30px}
   .draw{flex:1;border:4px dashed #C9C2AE;border-radius:24px;display:flex;align-items:flex-end;justify-content:flex-end;padding:14px;color:#B9B19B;font-size:22px}
   .tx{font-size:58px;font-weight:700;line-height:1.35;margin-top:44px;text-align:center}.no{text-align:center;color:#9A927C;font-size:20px;margin-top:18px}`;
  const pages=[`<div class="pg cv"><h1>${st.titre}</h1><p>${name?"Lu par "+name:""}</p><p style="font-size:22px;opacity:.6">${new Date(st.d).toLocaleDateString("fr-CA",{day:"numeric",month:"long",year:"numeric"})}</p></div>`]
    .concat(st.phrases.map((s,i)=>`<div class="pg"><div class="draw">Dessine ici ✏️</div><div class="tx">${s}</div><div class="no">${i+1}</div></div>`));
  const fr=document.createElement("iframe");fr.style.cssText="position:fixed;left:-10000px;top:0;width:760px;height:1100px;border:0;visibility:hidden";document.body.appendChild(fr);
  try{
    await new Promise(r=>{fr.onload=r;fr.srcdoc=`<!DOCTYPE html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${pages.join("")}</body></html>`});
    const doc=fr.contentDocument;try{await doc.fonts.ready}catch(e){}await wait(200);
    const {jsPDF}=window.jspdf,pdf=new jsPDF({unit:"mm",format:"a4",orientation:"portrait"});
    const els=[...doc.querySelectorAll(".pg")];
    for(let i=0;i<els.length;i++){const c=await window.html2canvas(els[i],{scale:1.6,backgroundColor:"#ffffff",logging:false});if(i)pdf.addPage();pdf.addImage(c.toDataURL("image/jpeg",.88),"JPEG",0,0,210,297)}
    return pdf.output("arraybuffer");
  }finally{fr.remove()}
}
async function saveFile(filename,data){
  if(DL){try{await DL.save({filename,data});return true}catch(e){if(e&&e.code==="declined")return false}}
  return classicDownload(filename,data);
}

/* ===================================================================================
   BILAN DE LA SEMAINE (Gemini) : l'app envoie seulement ses propres chiffres (aucun nom) ;
   Gemini les met en mots simples, avec des activités hors écran. Il ne décide rien.
   =================================================================================== */
let BILAN=load("bilan",null);
function bilanData(){
  const R=anaReponses(7),D=briefData(),E=LOG.filter(e=>!e.test&&e.t>=Date.now()-7*864e5);
  const days=new Set(E.map(e=>DAY(e.t))).size,f=E.filter(e=>e.f!=null);
  let mins=0;{let prev=0;E.forEach(e=>{if(prev&&e.t-prev<5*60e3)mins+=(e.t-prev)/60e3;prev=e.t})}
  const games={};E.forEach(e=>{const g=(typeof SRC_NAMES!=="undefined"&&SRC_NAMES[e.g])||e.g;games[g]=(games[g]||0)+1});
  return {jours_de_pratique:days,minutes_environ:Math.round(mins),reponses:E.length,reussite_du_premier_coup:f.length?anPct(f.filter(e=>e.f).length/f.length):null,
    jeux:games,moment_lecture:D.m[3],sons_travailles:D.known,sons_bien_connus:D.P?D.P.sons.ok:[],sons_qui_se_consolident:D.P?D.P.sons.app:[],prochaine_etape:D.soon,oreille:EAR_SIMPLE[D.e][0],
    constats_de_l_app:anaLines(R).map(x=>x[1])};
}
async function bilanCreate(){
  const data=bilanData();
  const p=`Tu aides un parent qui fait l'école à la maison avec son enfant de 5 ans qui apprend à lire en français (Québec), avec une app de jeux de lecture.
Voici les chiffres de la dernière semaine, calculés par l'app :
${JSON.stringify(data,null,1)}
Écris un court bilan pour le parent (150 mots au maximum), en français du Québec, chaleureux et concret, en tutoyant le parent. Appelle l'enfant « ton enfant ».
Structure, avec ces trois titres en gras :
**Cette semaine** (2 ou 3 phrases : ce qui va bien, avec les chiffres fournis)
**À surveiller** (1 ou 2 phrases, seulement à partir des constats fournis ; s'il n'y en a pas, dis que tout est sur la bonne voie)
**À essayer hors écran** (2 ou 3 activités de 5 minutes avec des objets de la maison, liées aux sons ou confusions mentionnés)
N'invente AUCUN chiffre ni aucune difficulté qui n'est pas dans les données. Pas de diagnostic, pas de jargon.`;
  const t=String(await SPTai(p)||"").trim();if(!t)throw new Error("réponse vide");
  BILAN={d:Date.now(),t};save("bilan",BILAN);return BILAN;
}
const mdLite=t=>String(t).replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c])).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/^\s*[-•]\s+/gm,"• ").replace(/\n/g,"<br>");

/* ===================================================================================
   ATELIER DE L'IA (Coin des parents, appareils branchés au code de famille seulement)
   =================================================================================== */
const aiErr=e=>{const s=String(e&&(e.message||e.code)||e);return /quota|429|exhaust/i.test(s)?"L'IA a atteint sa limite pour l'instant. Réessaie plus tard.":/network|fetch|offline/i.test(s)?"Pas de connexion Internet pour l'instant.":"L'IA n'a pas pu répondre ("+s.slice(0,80)+")."};
function aiDlg(id){let d=$(id);if(!d){d=document.createElement("dialog");d.id=id;d.className="pardlg";document.body.appendChild(d)}return d}
const aiOpen=d=>{if(d.showModal&&!d.open)d.showModal();else d.setAttribute("open","")};
const aiHead=(t,back)=>`<div class="dlg-head"><img class="hic" src="${SP_IMG("ui-etoile2")}" alt=""><h2>${t}</h2>${back?`<button type="button" class="sp-later aiback">‹ Atelier</button>`:""}<button type="button" class="card closex" aria-label="Fermer">✕</button></div>`;
function aiWire(d){d.querySelector(".closex").onclick=()=>{SFX.tap();d.close()};const b=d.querySelector(".aiback");if(b)b.onclick=()=>{d.close();openAiHub()}}
function openAiHub(){
  const d=aiDlg("aiHub"),kid=(typeof kidName==="function"&&kidName())||"l'enfant";
  d.innerHTML=`<div class="dlg">${aiHead("Atelier de l'IA")}
    <p class="tnote">Gemini propose, l'app vérifie avec ses propres règles, et c'est toi qui choisis. Rien ici ne change la progression de ${kid}.</p>
    <div class="pbtns">
      <button type="button" class="pbig" id="hPh"><img src="${SP_IMG("bt-play")}" alt="">Phrases de la semaine<small>pour « Lire des mots » au BMX</small></button>
      <button type="button" class="pbig" id="hSt"><img src="${SP_IMG("ui-clip")}" alt="">Histoire à imprimer<small>un petit livre qu'il peut lire et illustrer</small></button>
      <button type="button" class="pbig" id="hDv"><img src="${SP_IMG("ui-etoile")}" alt="">Devinettes<small>indice sur le sens, après la tortue 🐢</small></button>
      <button type="button" class="pbig gold" id="hBi"><img src="${SP_IMG("ui-etoile2")}" alt="">Bilan de la semaine<small>en mots simples, avec des activités hors écran</small></button>
    </div></div>`;
  aiWire(d);
  d.querySelector("#hPh").onclick=()=>{d.close();openAiPhrases()};
  d.querySelector("#hSt").onclick=()=>{d.close();openStory()};
  d.querySelector("#hDv").onclick=()=>{d.close();openDevin()};
  d.querySelector("#hBi").onclick=()=>{d.close();openBilan()};
  aiOpen(d);
}
function openBilan(){
  const d=aiDlg("aiBilan");
  const draw=msg=>{const L=anaLines(anaReponses(7));
    d.innerHTML=`<div class="dlg">${aiHead("Bilan de la semaine",1)}
      <h3>🔎 Ce que l'app a mesuré (7 derniers jours)</h3>${L.length?L.map(([i,t])=>`<div class="arow"><span>${i}</span><span>${t}</span></div>`).join(""):`<p class="synct">Pas encore assez de réponses cette semaine pour voir des tendances.</p>`}
      <div class="syncb"><button type="button" class="sp-btn gold" id="biGo"><img src="${SP_IMG("bt-play")}" alt="">${BILAN?"Refaire le bilan":"Écrire le bilan"}</button></div>
      <p class="syncs" id="biMsg">${msg||""}</p>
      ${BILAN?`<div class="bilan"><small>Rédigé par Gemini le ${new Date(BILAN.d).toLocaleDateString("fr-CA",{day:"numeric",month:"long"})}, à partir des chiffres de l'app seulement (sans le nom de l'enfant).</small><div>${mdLite(BILAN.t)}</div><button type="button" class="sp-later" id="biCopy">Copier le bilan</button></div>`:""}</div>`;
    aiWire(d);
    d.querySelector("#biGo").onclick=async()=>{const m=d.querySelector("#biMsg");if(!(window.SPTaiOk&&SPTaiOk())){m.textContent="L'IA est réservée aux appareils branchés au code de famille.";return}
      d.querySelector("#biGo").disabled=true;m.textContent="🤖 Gemini écrit le bilan…";try{await bilanCreate();draw("")}catch(e){draw(aiErr(e))}};
    const c=d.querySelector("#biCopy");if(c)c.onclick=()=>{try{navigator.clipboard.writeText(BILAN.t.replace(/\*\*/g,""));c.textContent="✅ Copié"}catch(e){copyUI(BILAN.t,"Voici le bilan :")}};
  };
  draw("");aiOpen(d);
}
function openDevin(){
  const d=aiDlg("aiDevin");
  const draw=(res,msg)=>{const mine=Object.entries(DEVIN);
    d.innerHTML=`<div class="dlg">${aiHead("Devinettes",1)}
      <p class="tnote">Dans « Lire des mots », après l'aide de la tortue 🐢, un bouton 🦉 lit une devinette sur le sens du mot, avant le dernier recours 🔊 (écouter le mot). Le mot compte déjà comme « lu avec aide » : le pointage ne change pas. L'app refuse toute devinette qui dit le mot.</p>
      <div class="syncb"><button type="button" class="sp-btn gold" id="dvGo"><img src="${SP_IMG("bt-play")}" alt="">Préparer des devinettes</button></div>
      <p class="syncs" id="dvMsg">${msg||""}</p>
      ${res?`<div class="aiph">${res.ok.length?res.ok.map((r,i)=>`<label class="aiph-it"><input type="checkbox" data-i="${i}" checked><span><b>${r.w}</b><small>${r.d}</small></span></label>`).join(""):`<p class="synct">Aucune devinette retenue. Réessaie.</p>`}
        ${res.bad.length?`<details class="aibad"><summary>${res.bad.length} refusée${res.bad.length>1?"s":""} par l'app</summary>${res.bad.map(b=>`<p><b>${b.w}</b> : ${b.d||""} <small>— ${b.why}</small></p>`).join("")}</details>`:""}
        ${res.ok.length?`<div class="syncb"><button type="button" class="sp-btn gold" id="dvAdd">Garder les devinettes cochées</button></div>`:""}</div>`:""}
      <h3><img src="${SP_IMG("ui-clip")}" alt="">Devinettes gardées (${mine.length})</h3>
      ${mine.length?`<div class="aiph">${mine.map(([w,t])=>`<div class="aiph-it"><span><b>${w}</b><small>${t}</small></span><button type="button" class="sp-later" data-del="${w}">retirer</button></div>`).join("")}</div>`:`<p class="synct">Aucune pour l'instant.</p>`}</div>`;
    aiWire(d);
    d.querySelector("#dvGo").onclick=async()=>{const m=d.querySelector("#dvMsg");if(!(window.SPTaiOk&&SPTaiOk())){m.textContent="L'IA est réservée aux appareils branchés au code de famille.";return}
      d.querySelector("#dvGo").disabled=true;m.textContent="🤖 Gemini prépare des devinettes…";
      try{const r=await devCreate();draw(r,r.total?`${r.ok.length} devinette${r.ok.length>1?"s":""} acceptée${r.ok.length>1?"s":""} sur ${r.total}.`:"Tous les mots ont déjà leur devinette.")}catch(e){draw(res,aiErr(e))}};
    const a=d.querySelector("#dvAdd");if(a)a.onclick=()=>{d.querySelectorAll(".aiph-it input:checked").forEach(c=>{const r=res.ok[+c.dataset.i];DEVIN[r.w]=r.d});save("devinettes",DEVIN);SFX.tap();draw(null,"✅ Devinettes gardées.")};
    d.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{delete DEVIN[b.dataset.del];save("devinettes",DEVIN);draw(res,msg)});
  };
  draw(null,"");aiOpen(d);
}
function openStory(){
  const d=aiDlg("aiStory");
  const draw=(res,msg)=>{
    d.innerHTML=`<div class="dlg">${aiHead("Histoire à imprimer",1)}
      <p class="tnote">Gemini écrit une petite histoire de 6 phrases avec les mots que l'enfant sait lire. L'app vérifie chaque phrase avec les mêmes règles que les phrases du BMX et retire celles qui ne passent pas. Le PDF a une page par phrase, avec un cadre pour dessiner.</p>
      <div class="syncb"><button type="button" class="sp-btn gold" id="stGo"><img src="${SP_IMG("bt-play")}" alt="">Écrire une histoire</button></div>
      <p class="syncs" id="stMsg">${msg||""}</p>
      ${res?`<div class="story"><h3>${res.titre}</h3>${res.titreRefus?`<small class="synct">(titre proposé refusé : « ${res.titreRefus} »)</small>`:""}
        ${res.items.map((x,i)=>x.ok?`<label class="aiph-it"><input type="checkbox" data-i="${i}" checked><span><b>${x.s}</b></span></label>`:`<div class="aiph-it off"><span><s>${x.s||""}</s><small>refusée : ${x.why}</small></span></div>`).join("")}
        ${res.items.filter(x=>x.ok).length>=3?`<div class="syncb"><button type="button" class="sp-btn gold" id="stKeep">Garder et faire le PDF</button></div>`:`<p class="synct">Trop peu de phrases ont passé les règles pour faire une histoire. Réessaie.</p>`}</div>`:""}
      <h3><img src="${SP_IMG("ui-clip")}" alt="">Histoires gardées (${STORIES.length})</h3>
      ${STORIES.length?`<div class="aiph">${STORIES.slice().reverse().map((s,i)=>`<div class="aiph-it"><span><b>${s.titre}</b><small>${s.phrases.join(" ")}</small></span><button type="button" class="sp-later" data-pdf="${STORIES.length-1-i}">PDF</button><button type="button" class="sp-later" data-del="${STORIES.length-1-i}">retirer</button></div>`).join("")}</div>`:`<p class="synct">Aucune pour l'instant.</p>`}</div>`;
    aiWire(d);
    const m=()=>d.querySelector("#stMsg");
    const pdf=async st=>{m().textContent="📄 Préparation du PDF…";try{const data=await storyPDF(st);const ok=await saveFile("histoire-"+st.titre.toLowerCase().replace(/[^a-zàâéèêëîïôûùç0-9]+/gi,"-")+".pdf",data);m().textContent=ok?"✅ PDF enregistré dans tes téléchargements.":"Le téléchargement n'a pas fonctionné ici."}catch(e){m().textContent="Le PDF n'a pas pu être créé ("+String(e&&e.message||e).slice(0,60)+")."}};
    d.querySelector("#stGo").onclick=async()=>{if(!(window.SPTaiOk&&SPTaiOk())){m().textContent="L'IA est réservée aux appareils branchés au code de famille.";return}
      d.querySelector("#stGo").disabled=true;m().textContent="🤖 Gemini écrit une histoire…";
      try{const r=await storyCreate();const n=r.items.filter(x=>x.ok).length;draw(r,`${n} phrase${n>1?"s":""} sur ${r.items.length} respecte${n>1?"nt":""} les règles de lecture.`)}catch(e){draw(res,aiErr(e))}};
    const k=d.querySelector("#stKeep");if(k)k.onclick=async()=>{const ph=[...d.querySelectorAll(".story input:checked")].map(c=>res.items[+c.dataset.i].s);const st={d:Date.now(),titre:res.titre,phrases:ph};STORIES.push(st);if(STORIES.length>12)STORIES.shift();save("histoires",STORIES);draw(null,"");await pdf(st)};
    d.querySelectorAll("[data-pdf]").forEach(b=>b.onclick=()=>pdf(STORIES[+b.dataset.pdf]));
    d.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{STORIES.splice(+b.dataset.del,1);save("histoires",STORIES);draw(res,msg)});
  };
  draw(null,"");aiOpen(d);
}

/* débloque le son de l'app dès le premier toucher (surtout sur iPhone et iPad) */
document.addEventListener("pointerdown",()=>{try{const a=actx();if(a&&a.state!=="running")a.resume()}catch(e){}},true);
