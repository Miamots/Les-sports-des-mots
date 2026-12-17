/* ===================================================================================
   Voix de Thierry (Azure, fr-CA-ThierryNeural)
   1. D'abord les fichiers fabriqués d'avance (voix/paquet-N.bin, index dans voix/index.js).
   2. Une phrase sans fichier (ex. un mot de la semaine ajouté plus tard) : demandée à Azure en direct,
      comme dans Super Maths, si une clé est entrée (Coin des parents) et qu'Internet est là.
      Chaque phrase n'est demandée qu'une fois : elle est gardée sur l'appareil.
   3. Sinon, la voix de l'appareil prend le relais (et la phrase est notée).
   =================================================================================== */
(function(){
  if(!window.VX)return;
  const IDX=(window.VOIX&&VOIX.idx)||{},packs={},clips=new Map();
  const VOICE="fr-CA-ThierryNeural",RATE="-10%",RATE_S="-35%";
  const on=()=>{try{return localStorage.getItem("spt_voixPro")!=="false"}catch(e){return true}};
  /* clé Azure : celle de Sport des mots (synchronisée), sinon celle de Super Maths sur le même site */
  function az(){
    try{const a=JSON.parse(localStorage.getItem("spt_azure")||"null");if(a&&a.key&&a.region)return a}catch(e){}
    try{const s=JSON.parse(localStorage.getItem("superMaths.v2")||"null");if(s&&s.azure&&s.azure.key&&s.azure.region)return {key:s.azure.key,region:s.azure.region,from:"supermaths"}}catch(e){}
    return null;
  }
  window.VOIX_AZ=az;
  let gen=0,playing=false,cur=null;const Q=[];
  function find(text,slow){
    const h=VX.hash(VX.key(text,slow));if(IDX[h])return [h];
    const sg=VX.segs(text);if(sg.length<2)return null;
    const out=[];let i=0;
    while(i<sg.length){
      let ok=false;
      for(let j=sg.length;j>i;j--){const hh=VX.hash(VX.key(sg.slice(i,j).join(" "),slow));if(IDX[hh]){out.push(hh);i=j;ok=true;break}}
      if(!ok&&slow){const hh=VX.hash(VX.key(sg[i],false));if(IDX[hh]){out.push(hh);i++;ok=true}}
      if(!ok)return null;
    }
    return out;
  }
  function note(text){try{const k="spt_voixManque",a=JSON.parse(localStorage.getItem(k)||"[]");if(!a.includes(text)){a.push(text);localStorage.setItem(k,JSON.stringify(a.slice(-400)))}}catch(e){}}
  function pack(n){if(!packs[n])packs[n]=fetch("voix/paquet-"+n+".mp3").then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).catch(e=>{delete packs[n];throw e});return packs[n]}
  async function clip(h){
    if(clips.has(h))return clips.get(h);
    const [n,off,len]=IDX[h],ctx=actx();if(!ctx)throw new Error("audio");
    const buf=await pack(n);const ab=await ctx.decodeAudioData(buf.slice(off,off+len));
    clips.set(h,ab);if(clips.size>250)clips.delete(clips.keys().next().value);return ab;
  }
  /* ---- Azure en direct, pour les phrases sans fichier ---- */
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
  const pron=t=>{try{return String(t).replace(PRON_RE,(m,a,w)=>a+PRON[w])}catch(e){return String(t)}};
  let stamps=[];const budget=()=>{const now=Date.now();stamps=stamps.filter(t=>now-t<60000);return stamps.length<15};
  const liveOk=()=>!!az()&&navigator.onLine!==false;
  async function liveBuf(text,slow){
    const key="https://voix.local/"+VX.hash(VOICE+"|"+(slow?RATE_S:RATE)+"|"+VX.key(text,slow))+".mp3";
    let c=null;try{c=await caches.open("voix-direct-sport");const hit=await c.match(key);if(hit)return await hit.arrayBuffer()}catch(e){c=null}
    const a=az();if(!a||!budget())throw new Error("pas de voix en direct");
    stamps.push(Date.now());
    const ssml=`<speak version="1.0" xml:lang="fr-CA"><voice name="${VOICE}"><prosody rate="${slow?RATE_S:RATE}">${esc(pron(text))}</prosody></voice></speak>`;
    const r=await fetch(`https://${a.region}.tts.speech.microsoft.com/cognitiveservices/v1`,{method:"POST",headers:{"Ocp-Apim-Subscription-Key":a.key,"Content-Type":"application/ssml+xml","X-Microsoft-OutputFormat":"audio-24khz-48kbitrate-mono-mp3"},body:ssml});
    if(!r.ok)throw new Error("Azure "+r.status);
    const b=await r.arrayBuffer();
    try{if(c)await c.put(key,new Response(b.slice(0),{headers:{"Content-Type":"audio/mpeg"}}))}catch(e){}
    return b;
  }
  async function liveClip(text,slow){const ctx=actx();if(!ctx)throw new Error("audio");return ctx.decodeAudioData(await liveBuf(text,slow))}
  /* ---- file d'attente ---- */
  function stopAll(){gen++;try{cur&&cur.stop()}catch(e){}cur=null;playing=false;while(Q.length)Q.shift().done()}
  async function run(){
    if(playing)return;playing=true;const g=gen;
    while(Q.length&&g===gen){
      const it=Q[0];
      try{
        for(let k=0;k<it.parts.length&&g===gen;k++){
          const p=it.parts[k];let ab;try{ab=p.live?await liveClip(p.live,p.slow):await clip(p)}catch(e1){await new Promise(r=>setTimeout(r,400));ab=p.live?await liveClip(p.live,p.slow):await clip(p)}if(g!==gen)break;
          await new Promise(res=>{const ctx=actx(),src=ctx.createBufferSource();src.buffer=ab;
            src.playbackRate.value=Math.max(.7,Math.min(1.4,(typeof rate==="number"?rate:.8)/.8));
            src.connect(ctx.destination);src.onended=res;cur=src;src.start();setTimeout(res,ab.duration*1600+400)});
          if(k<it.parts.length-1&&g===gen)await new Promise(r=>setTimeout(r,90));
        }
      }catch(e){if(g===gen){it.fallback();}}
      if(g!==gen)break;
      Q.shift();it.done();
      if(Q.length)await new Promise(r=>setTimeout(r,60));
    }
    if(g===gen)playing=false;
  }
  function enqueue(parts,fallback){return new Promise(res=>{Q.push({parts,done:res,fallback});run()})}
  const _sp=window.speak,_sa=window.speakAsync,_tk=window.isTalking;
  function plan(tt,slow){const hs=find(tt,slow);if(hs)return hs;if(Object.keys(IDX).length)note(tt);return liveOk()?[{live:tt,slow:!!slow}]:null}
  window.speak=function(t,queue,slow){
    const tt=(window.spFix?spFix(t):String(t));
    if(!on())return _sp.call(this,t,queue,slow);
    const parts=plan(tt,slow);
    if(!parts){if(!queue)stopAll();return _sp.call(this,t,queue,slow)}
    if(!queue){stopAll();try{_cancel()}catch(e){}}
    enqueue(parts,()=>_sp(t,true,slow));
  };
  window.speakAsync=function(t,slow){
    const tt=(window.spFix?spFix(t):String(t));
    if(!on())return _sa.call(this,t,slow);
    const parts=plan(tt,slow);
    if(!parts)return _sa.call(this,t,slow);
    return enqueue(parts,()=>_sa(t,slow));
  };
  window.isTalking=function(){return playing||Q.length>0||(_tk?_tk():false)};
  let _cancel=()=>{};
  try{if(window.speechSynthesis){const oc=speechSynthesis.cancel.bind(speechSynthesis);_cancel=oc;speechSynthesis.cancel=function(){stopAll();return oc()}}}catch(e){}
  window.VOIX_STOP=stopAll;window.VOIX_FIND=find;window.VOIX_TEST=t=>liveBuf(t,false);
})();
