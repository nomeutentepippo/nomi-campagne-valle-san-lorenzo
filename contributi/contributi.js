const contribuzione=(()=>{
const encoder=new TextEncoder();
const encode64=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('/','_').replaceAll('+','-').replace(/=+$/g,'');
const decode64=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
const firma={name:'ECDSA',hash:'SHA-256'};
const curva={name:'ECDSA',namedCurve:'P-256'};
const rsa={name:'RSA-OAEP',hash:'SHA-256'};
async function valida(invito,pub,oggi=Date.now()){
 if(typeof invito!=='string'||!/^[\w-]{22}\.\d{10}\.[\w-]{86}$/.test(invito))return false;
 const [id,exp,sig]=invito.split('.');
 const key=await crypto.subtle.importKey('jwk',pub,curva,false,['verify']);
 return +exp*1000>oggi&&await crypto.subtle.verify(firma,key,decode64(sig),encoder.encode(id+'.'+exp))
}
async function cifra(x,pub){
 const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},true,['encrypt']);
 const iv=crypto.getRandomValues(new Uint8Array(12));
 const publicKey=await crypto.subtle.importKey('jwk',pub,rsa,false,['wrapKey']);
 const wrapped=await crypto.subtle.wrapKey('raw',key,publicKey,rsa);
 const body=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,encoder.encode(JSON.stringify(x)));
 return ['VALLE1',encode64(wrapped),encode64(iv),encode64(body)].join('.')
}
// I dati rimangono nel browser finché il contributore non sceglie un canale.
const chiavi={"BUSTE":{"kty":"RSA","n":"vJG3iNMQMuX7hSqJKbX4lO8YPIsvZqSnsAxwZrsfETzR8CpHIid6nb2O-BKM_sThzJR2rGBli-L5YWO1P-mkUgxfORRqLnsvNoYHqqBOaZBYtX_H6OF1KtCEheNk-Yu6N6L2PiLbuU336d4nTeZF5KMvf1LkqWRdjfahONNTxYjbqqy7l7cQ3gKxoiW-4eazT3V2BlGO7d37wJ8dMmiHhhMtuCCs0CzbCd1G6As4W7fTG007O6mKOjR_HrTjRNi7cJ-yMj78ZLtQB2iWEoclnS8cYO2O922-Pd_z7LS0dTTwwFr3S7kl7k1Jnwb1ofWlmEAQwXwJ0KgLjqlbIkLmqrEjqfzyJg4ZLDBPSshzLdE8khRMhs45ds2n6U9WVJLEV-WEnCDoT7Q5IGXAlpiUXeH8TsjeC5G-Erg9Pb1cQwPRfWE_NVHj7WTujMT52c-P9igjIxVptm-OIazHk8BLCLd9qExtQdlFtiEGj58pa5Yb4DiKAilfqqJnFoBbUN-d","e":"AQAB"},"INVITI":{"kty":"EC","x":"9Dc8F_qfhSvIWgOmCarxIWt1R9rffb0ShHk85UtwrG8","y":"whs90CX6dScF7GcaTf9p8dMNgIXIqjlDqxCaYqpFdUM","crv":"P-256"}};
const dlg=$('contributo'), numeri=new Set(parcels.map(row=>row[0]));
const fogli=Object.keys(data.sheets).sort((a,b)=>lookupSheet(a).name.localeCompare(lookupSheet(b).name,'it')||a.localeCompare(b));
const sezioni=[...new Set(fogli.map(k=>k.slice(0,5)))];
const testo=(id,t)=>$(id).textContent=t;
const messaggio=t=>testo('cvMsg',t);
const indice=Object.values(edizioneGis.nomi);
let invito='',scelta=false,aperto=false,busta='',proposte=[],relazione='';
for(const k of sezioni)$('cvComune').add(new Option(lookupSheet(k).name+(k==='G607B'?' / Torre Paponi':''),k));
const corrente=()=>$('cvFoglio').value;
const valore=()=>corrente()+($('cvF').checked?'':'.'+$('cvNumero').value.trim().replace(/^0+(?=\d)/,''));
const valido=()=>!!data.sheets[corrente()]&&($('cvF').checked||numeri.has(valore()));
const descr=k=>lookupSheet(k).name+' · foglio '+fgn(k)+(k.includes('.')?' · mappale '+k.split('.')[1]:'');
const titolo=()=>{testo('contribuisci',invito?'Inserisci nome':'Contribuisci');$('contribuisci').classList.toggle('attivo',!!invito)};
function azzeraBusta(){
 busta='';$('cvGit').removeAttribute('href');
 const file=$('cvSalva');
 if(file.hasAttribute('href'))URL.revokeObjectURL(file.href);
 file.removeAttribute('href');file.removeAttribute('download');
 $('cvTesto').value='';$('cvManuale').open=false;
 testo('cvFirma','');testo('cvRiassunto','')
}
function azzeraFirma(){
 $('cvAutore').value='';$('cvAutore').removeAttribute('aria-invalid');testo('cvFirma','')
}
function fine(){
 azzeraFirma();
 invito='';scelta=false;aperto=false;azzeraBusta();$('cvLink').value='';$('cvRibbon').hidden=true;
 $('cvRiepilogo').hidden=true;$('cvDati').hidden=false;$('cvGit').removeAttribute('href');testo('cvRiassunto','');
 for(const id of ['cvNome','cvDial','cvNota','cvNumero'])$(id).value='';
 $('cvFonte').selectedIndex=0;
 try{sessionStorage.removeItem('invito-valle')}catch{}
 if(location.hash.startsWith('#invito='))history.replaceState(null,'',location.pathname+location.search);
 if(parent!==window)parent.postMessage('valle-fine',location.origin);
 titolo();dlg.close()
}
function candidati(){
 const box=$('cvNomi');box.replaceChildren();
 const k=corrente();if(!k)return;
 const q=basic($('cvNome').value.trim()),area=lookupSheet(k).name,t=mun[k.slice(0,4)];
 const vicini=new Set(items.filter(v=>v.historic?.sheet===k||v.used?.some(c=>c.split('.')[0]===k)).map(v=>basic(v.n)));
 const gia=proposte.filter(o=>o.codice.split('.')[0]===k).map(o=>o.nome);
 const results=indice.map(v=>({nome:v.nome,p:vicini.has(basic(v.nome))?0:v.territorio===area||v.territorio===t||k==='G607B000600'&&v.territorio===tp?1:2}));
 const lista=[...gia.map(nome=>({nome,p:-1})),...results].filter(o=>q?basic(o.nome).includes(q):o.p<2).sort((a,b)=>a.p-b.p||a.nome.localeCompare(b.nome,'it'));
 const unici=[...new Set(lista.map(o=>o.nome))].slice(0,7);
 const info=document.createElement('small');info.textContent=unici.length?'Puoi scegliere una grafia o scriverne una nuova. I suggerimenti non attribuiscono il nome al terreno.':'Puoi proporre questa nuova grafia.';box.append(info);
 for(const nome of unici){
  const b=document.createElement('button');b.textContent=nome+(gia.includes(nome)?' · già suggerito':'');b.onclick=()=>{$('cvNome').value=nome;candidati();$('cvNome').focus()};box.append(b)
 }
}
function aggiorna(){
 $('cvN').hidden=$('cvF').checked;
 const k=corrente();
 testo('cvRif',!valido()?($('cvNumero').value?'Mappale assente nel foglio scelto. Correggi il numero oppure indica solo il foglio.':'Scegli un terreno sulla carta o scrivi il numero.'):descr(valore())+($('cvF').checked?' · posizione da precisare':'')+(k==='G607B000600'?' · zona di Torre Paponi':''));
 messaggio('');candidati()
}
function listaNumeri(){
 $('cvNumeri').replaceChildren();const k=corrente()+'.',v=$('cvNumero').value.trim();
 let count=0;for(const id of numeri)if(id.startsWith(k+v)){const n=id.split('.')[1];$('cvNumeri').append(new Option(n,n));if(++count>=25)break}
}
function setFoglio(k){
 $('cvComune').value=k.slice(0,5);
 $('cvFoglio').replaceChildren();
 for(const f of fogli)if(f.startsWith(k.slice(0,5)))$('cvFoglio').add(new Option(fgn(f)+(f==='G607B000600'?' · Torre Paponi':''),f));
 $('cvFoglio').value=k;
 $('cvNumero').value='';listaNumeri();aggiorna()
}
function origine(){
 if(sheet)return sheet;
 if(sel?.historic?.sheet)return sel.historic.sheet;
 if(partitaAttiva?.size)return [...partitaAttiva.keys()][0].split('.')[0];
 if(focus===tp)return 'G607B000600';
 const zona=String(focus).replace(/^@/,'');
 return fogli.find(k=>lookupSheet(k).name===zona)||'C755_000100'
}
function avvia(id){
 if(!id&&(!aperto||(!$('cvNome').value&&!$('cvNota').value&&!$('cvNumero').value)))id=origine();
 if(id){
  const k=id.split('.')[0];
  if(!fogli.includes(k))return;
  setFoglio(k);$('cvNumero').value=id.split('.')[1]||'';
  $('cvF').checked=!id.includes('.')&&(scelta||sheet===k||relazione==='foglio');
  $('cvM').checked=!$('cvF').checked;aperto=true;scelta=false;$('cvRibbon').hidden=true;
  $('cvRiepilogo').hidden=true;$('cvDati').hidden=false
 }
 relazione='';
 $('cvEntrata').hidden=!!invito;$('cvScheda').hidden=!invito;
 if(invito)testo('cvValido','Invito valido fino al '+new Date(Number(invito.split('.')[1])*1000).toLocaleString('it-IT',{dateStyle:'medium',timeStyle:'short',timeZone:'Europe/Rome'})+' (ora italiana). Le proposte saranno esaminate dal curatore.');
 aggiorna();if(!dlg.open)dlg.showModal();dlg.scrollTop=0
}
async function entra(t,esplicito){
 const token=t.split('#invito=').pop().trim();
 try{
  if(!await valida(token,chiavi.INVITI))throw Error();
  if(invito&&invito!==token){
   azzeraFirma();busta='';$('cvGit').removeAttribute('href');testo('cvRiassunto','');
   $('cvNuova').click()
  }
  invito=token;try{sessionStorage.setItem('invito-valle',invito)}catch{}
  $('cvLink').value='';titolo();
  if(esplicito)avvia();else if(dlg.open)avvia();
  if(location.protocol!=='file:')fetch('./dati/suggerimenti.json',{cache:'no-store',credentials:'omit'}).then(z=>z.json()).then(xs=>{
   if(Array.isArray(xs))proposte=xs.filter(x=>x&&typeof x.nome==='string'&&x.nome.length<=90&&(numeri.has(x.codice)||fogli.includes(x.codice)));
   if(dlg.open)candidati()
  }).catch(()=>{})
 }catch{
  if(esplicito){invito='';titolo();avvia();messaggio('Invito scaduto o non riconosciuto. Richiedi al curatore il link completo.')}
 }
}
function punto(k){
 if(!numeri.has(k))return;
 const f=k.split('.')[0];sheetView(f);enable('par');centraPart(new Set([k]));
 grid.eachLayer(l=>{if(l.options.codiceCv===k)l.openPopup()})
}
function vaiCarta(vedi){
 if(vedi&&!valido()){messaggio('Indica un mappale valido o scegli Solo foglio.');return}
 const k=corrente();dlg.close();scelta=true;sheetView(k);enable('par');$('layers').open=false;
 $('cvRibbon').hidden=false;testo('cvRibbon','Riprendi la proposta · '+fgn(k));
 if(vedi&&$('cvM').checked)punto(valore());else detailsMap()
}
$('cvComune').onchange=()=>setFoglio(fogli.find(k=>k.startsWith($('cvComune').value)));
$('cvFoglio').onchange=()=>{$('cvNumero').value='';listaNumeri();aggiorna()};
$('cvNumero').oninput=()=>{listaNumeri();aggiorna()};
$('cvM').onchange=$('cvF').onchange=aggiorna;$('cvNome').oninput=candidati;
$('cvMappa').onclick=()=>vaiCarta(false);$('cvVedi').onclick=()=>vaiCarta(true);
$('cvAccedi').onclick=()=>entra($('cvLink').value,true);
$('cvEsci').onclick=fine;$('chiudiCv').onclick=()=>dlg.close();
$('cvRibbon').onclick=()=>{scelta=false;$('cvRibbon').hidden=true;avvia()};
$('cvDalFoglio').onclick=()=>{relazione='foglio';avvia(sheet)};
$('contribuisci').onclick=()=>avvia();
map.on('popupopen',e=>{const b=e.popup.getElement().querySelector('[data-proponi]');if(b)b.onclick=()=>{map.closePopup();avvia(b.dataset.proponi)}});
$('cvModifica').onclick=()=>{azzeraBusta();$('cvRiepilogo').hidden=true;$('cvDati').hidden=false;messaggio('');dlg.scrollTop=0};
$('cvNuova').onclick=()=>{for(const id of ['cvNome','cvDial','cvNota','cvNumero'])$(id).value='';$('cvFonte').selectedIndex=0;$('cvModifica').click();aggiorna()};
$('cvAutore').oninput=()=>{$('cvAutore').removeAttribute('aria-invalid');messaggio('')};
$('cvPrepara').onclick=async()=>{
 const autore=$('cvAutore').value.trim();
 if(!/[\p{L}\p{N}]/u.test(autore)||autore.length>80||/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(autore)){
  $('cvAutore').setAttribute('aria-invalid','true');$('cvAutore').focus();
  return messaggio('Indica il tuo nome o uno pseudonimo per firmare il contributo.')
 }
 if(!valido())return messaggio('Manca il riferimento. Verifica foglio e mappale.');
 if(!$('cvNome').value.trim()){$('cvNome').focus();return messaggio('Scrivi il nome della campagna.')}
 $('cvPrepara').disabled=true;
 try{
  if(!await valida(invito,chiavi.INVITI))return messaggio('Invito scaduto. Chiedi un nuovo link.');
  const x={chiave:'p'+[...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(16).padStart(2,'0')).join(''),invito,autore,codice:valore(),nome:$('cvNome').value.trim(),variante:$('cvDial').value.trim(),fonte:$('cvFonte').value,nota:$('cvNota').value.trim()};
  const risultato=await cifra(x,chiavi.BUSTE);
  if(!invito||x.invito!==invito)return;
  azzeraBusta();busta=risultato;
  $('cvTesto').value=busta;
  $('cvSalva').download='proposta-valle-'+Date.now()+'.txt';
  $('cvSalva').href=URL.createObjectURL(new Blob([busta+'\n'],{type:'text/plain;charset=utf-8'}));
  testo('cvFirma','Contributo di '+x.autore);
  testo('cvRiassunto',[descr(x.codice),x.nome,x.variante,x.fonte,x.nota].filter(Boolean).join(' · '));
  $('cvGit').href='https://github.com/nomeutentepippo/nomi-campagne-valle-san-lorenzo/issues/new?title=Proposta%20cifrata%20per%20l%27atlante&body='+encodeURIComponent(busta);
  $('cvDati').hidden=true;$('cvRiepilogo').hidden=false;messaggio('');dlg.scrollTop=0
 }catch{messaggio('Non posso cifrare la proposta. Usa la pagina HTTPS aggiornata. Nessun dato è stato inviato.')}
 finally{$('cvPrepara').disabled=false}
};
$('cvCopia').onclick=async()=>{
 try{await navigator.clipboard.writeText(busta);messaggio('Testo cifrato copiato.')}
 catch{$('cvManuale').open=true;$('cvTesto').select();messaggio('Copia il testo selezionato e invialo al curatore.')}
};
$('cvTesto').onclick=()=>$('cvTesto').select();
let salvato='';try{salvato=sessionStorage.getItem('invito-valle')||''}catch{}
if(!location.hash.startsWith('#invito=')&&salvato)entra(salvato,false);
return {avvia,punto,entra,attiva:()=>scelta}
})();
