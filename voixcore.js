/* Partagé : normalisation, découpage et nom de fichier d'une phrase dite par la voix */
const VX={
  norm(t){return String(t).replace(/[«»"“”]/g," ").replace(/[’]/g,"'").replace(/[.!?…:;,]+/g," ").replace(/\s+/g," ").trim().toLowerCase()},
  segs(t){return String(t).replace(/\s+/g," ").trim().split(/(?<=[:!?.…,;])\s+/).map(x=>x.trim()).filter(x=>x&&/[\p{L}\d]/u.test(x))},
  hash(s){let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}return ("0000000"+h.toString(16)).slice(-8)},
  key(t,slow){return (slow?"~":"")+VX.norm(t)}
};
if(typeof window!=="undefined")window.VX=VX;
if(typeof module!=="undefined")module.exports=VX;
