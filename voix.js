/* ===================================================================================
   Voix enregistrée (Azure, fr-CA-ThierryNeural) : chaque phrase est un petit fichier audio
   rangé dans des paquets (voix/paquet-N.bin, index dans voix/index.js).
   Si une phrase n'a pas de fichier, la voix de l'appareil prend le relais (et la phrase est notée).
   =================================================================================== */
(function(){
  if(!window.VOIX||!window.VX)return;
  const IDX=VOIX.idx,packs={},clips=new Map();
  const on=()=>{try{return localStorage.getItem("spt_voixPro")!=="false"}catch(e){return true}};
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
  function pack(n){if(!packs[n])packs[n]=fetch("voix/paquet-"+n+".bin").then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()});return packs[n]}
  async function clip(h){
    if(clips.has(h))return clips.get(h);
    const [n,off,len]=IDX[h],ctx=actx();if(!ctx)throw new Error("audio");
    const buf=await pack(n);const ab=await ctx.decodeAudioData(buf.slice(off,off+len));
    clips.set(h,ab);if(clips.size>250)clips.delete(clips.keys().next().value);return ab;
  }
  function stopAll(){gen++;try{cur&&cur.stop()}catch(e){}cur=null;playing=false;while(Q.length)Q.shift().done()}
  async function run(){
    if(playing)return;playing=true;const g=gen;
    while(Q.length&&g===gen){
      const it=Q[0];
      try{
        for(let k=0;k<it.hs.length&&g===gen;k++){
          const ab=await clip(it.hs[k]);if(g!==gen)break;
          await new Promise(res=>{const ctx=actx(),src=ctx.createBufferSource();src.buffer=ab;
            src.playbackRate.value=Math.max(.7,Math.min(1.4,(typeof rate==="number"?rate:.8)/.8));
            src.connect(ctx.destination);src.onended=res;cur=src;src.start();setTimeout(res,ab.duration*1600+400)});
          if(k<it.hs.length-1&&g===gen)await new Promise(r=>setTimeout(r,90));
        }
      }catch(e){if(g===gen){it.fallback();}}
      if(g!==gen)break;
      Q.shift();it.done();
      if(Q.length)await new Promise(r=>setTimeout(r,60));
    }
    if(g===gen)playing=false;
  }
  function enqueue(hs,fallback){return new Promise(res=>{Q.push({hs,done:res,fallback:()=>{fallback()}});run()})}
  const _sp=window.speak,_sa=window.speakAsync,_tk=window.isTalking;
  window.speak=function(t,queue,slow){
    const tt=(window.spFix?spFix(t):String(t));
    if(!on())return _sp.call(this,t,queue,slow);
    const hs=find(tt,slow);
    if(!hs){note(tt);if(!queue)stopAll();return _sp.call(this,t,queue,slow)}
    if(!queue){stopAll();try{_cancel()}catch(e){}}
    enqueue(hs,()=>_sp(t,true,slow));
  };
  window.speakAsync=function(t,slow){
    const tt=(window.spFix?spFix(t):String(t));
    if(!on())return _sa.call(this,t,slow);
    const hs=find(tt,slow);
    if(!hs){note(tt);return _sa.call(this,t,slow)}
    return enqueue(hs,()=>_sa(t,slow));
  };
  window.isTalking=function(){return playing||Q.length>0||(_tk?_tk():false)};
  let _cancel=()=>{};
  try{if(window.speechSynthesis){const oc=speechSynthesis.cancel.bind(speechSynthesis);_cancel=oc;speechSynthesis.cancel=function(){stopAll();return oc()}}}catch(e){}
  window.VOIX_STOP=stopAll;window.VOIX_FIND=find;
})();
