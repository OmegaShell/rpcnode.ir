// Same-origin OmegaIota session awareness. This does not grant any authorization.
(()=>{if(location.origin!=='https://rpcnode.ir')return;
 async function load(){
  let status={authenticated:false,permissions:{}};
  try{let r=await fetch('/api/me',{credentials:'same-origin',cache:'no-store'});if(r.ok){let d=await r.json();if(d.authenticated===true)status={authenticated:true,permissions:d.permissions||{}}}else if(r.status!==401)status={authenticated:null,permissions:{}};}catch{status={authenticated:null,permissions:{}}}
  window.omegaSession=Object.freeze(status);
  document.documentElement.dataset.omegaSession=status.authenticated===null?'unavailable':status.authenticated?'signed-in':'signed-out';
  const link=document.querySelector('.login-control');if(link&&status.authenticated){const s=document.documentElement.lang==='fa'?'پروفایل':'Profile';link.title=s;link.setAttribute('aria-label',s);}
  window.dispatchEvent(new CustomEvent('omega:session',{detail:status}));
 }
 window.refreshOmegaSession=load;load();window.addEventListener('pageshow',e=>{if(e.persisted)load()});
})();
