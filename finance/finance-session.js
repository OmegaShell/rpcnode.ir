'use strict';
const show=id=>['pending','guest','error','signed'].forEach(x=>document.getElementById(x).hidden=x!==id);
(async()=>{try{const r=await fetch('/api/account',{cache:'no-store',credentials:'same-origin'});if(r.status===401){show('guest');return;}if(!r.ok)throw Error();const d=await r.json();if(!d.authenticated)throw Error();document.getElementById('customer').textContent=d.profile[0]||d.username;window.renderOmegaUsage(document.getElementById('events'),document.getElementById('total'),d.metering,'fa');show('signed')}catch{show('error')}})();
