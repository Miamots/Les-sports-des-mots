/* Sport des mots : au tout premier lancement, proposer de reprendre la progression de Miamots.
   Miamots et Sport des mots sont sur le même site (miamots.github.io) : ils voient les mêmes données du navigateur.
   On COPIE les données de Miamots (« lam_… ») vers « spt_… ». Miamots n'est jamais modifié. */
(function(){
  try{
    const ks=Object.keys(localStorage);
    const hasSport=ks.some(k=>k.startsWith("spt_")&&k!=="spt_repriseVue");
    const hasMiam=ks.some(k=>k.startsWith("lam_"));
    if(hasSport||!hasMiam||localStorage.getItem("spt_repriseVue"))return;
    localStorage.setItem("spt_repriseVue","1");
    if(!confirm("Pour l'adulte : Miamots est déjà utilisé sur cet appareil.\n\nVoulez-vous reprendre la progression de Miamots dans Sport des mots (sons connus, étape, oreille, niveaux, portrait, réglages) ?\n\nMiamots ne sera pas modifié. Touchez « Annuler » pour commencer à zéro."))return;
    /* ce qui appartient au thème de Miamots ne suit pas : album, autocollants, étoiles, parcours du jour, photos */
    const SKIP=/^(album|gold|medals|stars|parc|photos|statsNotice)$/;
    let n=0;
    ks.filter(k=>k.startsWith("lam_")).forEach(k=>{
      const rest=k.slice(4),base=rest.replace(/^p\d+_/,"");
      if(SKIP.test(base))return;
      try{localStorage.setItem("spt_"+rest,localStorage.getItem(k));n++}catch(e){}
    });
    localStorage.setItem("spt_repriseFaite",JSON.stringify({n,date:new Date().toISOString()}));
  }catch(e){}
})();
