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
// I dati rimangono nel browser finché il contributore non conferma l’invio.
const chiavi={"BUSTE":{"kty":"RSA","n":"vJG3iNMQMuX7hSqJKbX4lO8YPIsvZqSnsAxwZrsfETzR8CpHIid6nb2O-BKM_sThzJR2rGBli-L5YWO1P-mkUgxfORRqLnsvNoYHqqBOaZBYtX_H6OF1KtCEheNk-Yu6N6L2PiLbuU336d4nTeZF5KMvf1LkqWRdjfahONNTxYjbqqy7l7cQ3gKxoiW-4eazT3V2BlGO7d37wJ8dMmiHhhMtuCCs0CzbCd1G6As4W7fTG007O6mKOjR_HrTjRNi7cJ-yMj78ZLtQB2iWEoclnS8cYO2O922-Pd_z7LS0dTTwwFr3S7kl7k1Jnwb1ofWlmEAQwXwJ0KgLjqlbIkLmqrEjqfzyJg4ZLDBPSshzLdE8khRMhs45ds2n6U9WVJLEV-WEnCDoT7Q5IGXAlpiUXeH8TsjeC5G-Erg9Pb1cQwPRfWE_NVHj7WTujMT52c-P9igjIxVptm-OIazHk8BLCLd9qExtQdlFtiEGj58pa5Yb4DiKAilfqqJnFoBbUN-d","e":"AQAB"},"INVITI":{"kty":"EC","x":"9Dc8F_qfhSvIWgOmCarxIWt1R9rffb0ShHk85UtwrG8","y":"whs90CX6dScF7GcaTf9p8dMNgIXIqjlDqxCaYqpFdUM","crv":"P-256"}};
const dlg=$('contributo'), numeri=new Set(parcels.map(row=>row[0]));
const fogli=Object.keys(data.sheets).sort((a,b)=>lookupSheet(a).name.localeCompare(lookupSheet(b).name,'it')||a.localeCompare(b));
const sezioni=[...new Set(fogli.map(k=>k.slice(0,5)))];
const testo=(id,t)=>$(id).textContent=t;
const messaggio=t=>testo('cvMsg',t);
const indice=Object.values(edizioneGis.nomi);
let inCorso=false,invito='',scelta=false,aperto=false,busta='',proposte=[],relazione='';
for(const k of sezioni)$('cvComune').add(new Option(lookupSheet(k).name+(k==='G607B'?' / Torre Paponi':''),k));
const corrente=()=>$('cvFoglio').value;
const numeriScelti=()=>[...new Set($('cvNumero').value.trim().split(/[,;\s]+/).filter(Boolean).map(n=>n.replace(/^0+(?=\d)/,'')))];
const valore=()=>corrente()+($('cvF').checked?'':'.'+numeriScelti()[0]);
const valido=()=>{
 const nn=numeriScelti();
 return !!data.sheets[corrente()]&&($('cvF').checked||(nn.length>0&&nn.length<=100&&nn.every(n=>/^[1-9]\d{0,6}$/.test(n)&&numeri.has(corrente()+'.'+n))))
};
const riferimento=()=>!$('cvF').checked&&numeriScelti().length>1?descr(corrente())+' · mappali '+numeriScelti().join(', '):descr(valore());
const descr=k=>lookupSheet(k).name+' · foglio '+fgn(k)+(k.includes('.')?' · mappale '+k.split('.')[1]:'');
const titolo=()=>{testo('contribuisci',invito?'Inserisci nome':'Contribuisci');$('contribuisci').classList.toggle('attivo',!!invito)};
const infoInvio=$('cvInfo').textContent;
function azzeraBusta(){
 busta='';testo('cvStato','Controlla la proposta');testo('cvInfo',infoInvio);$('cvInfo').classList.remove('ricevuta');
 $('cvInvia').hidden=$('cvModifica').hidden=false;$('cvNuova').hidden=true;
 testo('cvFirma','');testo('cvRiassunto','')
}
function azzeraFirma(){
 $('cvAutore').value='';$('cvAutore').removeAttribute('aria-invalid');testo('cvFirma','')
}
function fine(){
 if(inCorso)return;
 selezione.clear();vista.clear();libera=false;
 azzeraFirma();
 invito='';scelta=false;aperto=false;azzeraBusta();$('cvLink').value='';barra(false);
 $('cvRiepilogo').hidden=true;$('cvDati').hidden=false;testo('cvRiassunto','');
 for(const id of ['cvNome','cvDial','cvNota','cvNumero'])$(id).value='';
 $('cvFonte').selectedIndex=0;
 try{sessionStorage.removeItem('invito-valle')}catch{}
 if(location.hash.startsWith('#invito='))history.replaceState(null,'',location.pathname+location.search);
 if(parent!==window)parent.postMessage('valle-fine',location.origin);
 titolo();dlg.close();detailsMap()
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
 testo('cvRif',!valido()?($('cvNumero').value?'Controlla che tutti i numeri siano sul foglio scelto. Puoi indicare fino a 100 mappali.':'Scegli un terreno sulla carta o scrivi il numero.'):riferimento()+($('cvF').checked?' · posizione da precisare':'')+(k==='G607B000600'?' · zona di Torre Paponi':''));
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
function avvia(id,riprendi=false){
 if(inCorso)return;
 if(scelta){scelta=false;libera=false;barra(false);selezione.clear();detailsMap()}
 if(!riprendi&&!id&&!aperto)id=origine();
 if(id){
  const k=id.split('.')[0];
  if(!fogli.includes(k))return;
  if(!$('cvNuova').hidden)for(const campo of ['cvNome','cvDial','cvNota'])$(campo).value='';
  azzeraBusta();setFoglio(k);$('cvNumero').value=id.split('.')[1]||'';
  $('cvF').checked=!id.includes('.')&&(scelta||sheet===k||relazione==='foglio');
  $('cvM').checked=!$('cvF').checked;aperto=true;scelta=false;barra(false);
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
   azzeraFirma();azzeraBusta();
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
 vista.clear();
 if(!numeri.has(k))return;
 const f=k.split('.')[0];sheetView(f);enable('par');centraPart(new Set([k]));
 grid.eachLayer(l=>{if(l.options.codiceCv===k)l.openPopup()})
}
let selezione=new Set(),vista=new Set(),libera=false;
const primoFoglio=()=>selezione.size?[...selezione][0].split('.')[0]:null;
const daIngrandire=()=>libera&&!selezione.size;
const nelFoglio=k=>libera?(zoomed()?!!data.sheets[k.split('.')[0]]:k.startsWith(primoFoglio()+'.')):k.startsWith(corrente()+'.');
function barra(visibile){
 $('cvBar').hidden=!visibile;
 map.invalidateSize({animate:false,pan:false})
}
const inVista=()=>!!sheet&&vista.size>0&&vista.values().next().value.startsWith(sheet+'.');
function evidenzia(p,k){
 const scelto=(scelta?selezione:vista).has(k);
 if(scelto)p.setStyle({color:'#032f61',fillColor:'#00dfff',fillOpacity:.63,weight:2.5,opacity:1});
 else if(scelta)p.setStyle({color:sfondi.foto()?'#fff':'#453f32',fillColor:'#ffffff',fillOpacity:.03,weight:.9,opacity:.85})
}
function colora(){
 grid.eachLayer(p=>{if(p.options.codiceCv)evidenzia(p,p.options.codiceCv)})
}
function pannello(avviso=''){
 const ids=[...selezione].map(k=>k.split('.')[1]);
 $('cvSolo').hidden=libera;
 if(libera&&!ids.length){
  testo('cvContatore','Trova il foglio sulla mappa');
  testo('cvElenco',zoomed()?'Tocca il primo terreno. Il foglio verrà riconosciuto automaticamente.':'Avvicinati con lo zoom finché vedi i confini dei mappali.');
  $('cvRibbon').disabled=true;testo('cvRibbon','Usa mappali');return
 }
 testo('cvContatore',descr(primoFoglio()||corrente())+' · '+(ids.length===1?'1 selezionato':ids.length+' selezionati'));
 testo('cvElenco',avviso||(ids.length?'Mappali '+ids.join(', ')+'. Tocca di nuovo per togliere.':'Ingrandisci e tocca i terreni. Tocca di nuovo per togliere.'));
 $('cvRibbon').disabled=!ids.length;
 testo('cvRibbon',ids.length===1?'Usa il mappale':ids.length?'Usa '+ids.length+' mappali':'Usa mappali')
}
function tocca(k){
 if(!scelta||!nelFoglio(k))return;
 if(libera&&selezione.size&&!k.startsWith(primoFoglio()+'.'))return pannello('Questo terreno è in un altro foglio. Invia una proposta separata oppure deseleziona i precedenti.');
 if(selezione.has(k))selezione.delete(k);
 else if(selezione.size>=100)return pannello('Puoi selezionare fino a 100 mappali per proposta.');
 else selezione.add(k);
 colora();pannello()
}
function gruppo(raw){
 const [f,nums]=raw.split('.');
 if(!fogli.includes(f)||!nums||nums.length>799)return;
 const ids=nums.split(',').map(n=>f+'.'+n);
 if(ids.length>100||!ids.every(id=>numeri.has(id)))return;
 vista=new Set(ids);sheetView(f);enable('par');$('layers').open=false;centraPart(vista)
}
function cercaSenzaFoglio(){
 if(!invito||inCorso)return;
 const zona=lookupSheet(corrente()).name;
 libera=true;scelta=true;vista.clear();selezione.clear();
 dlg.close();barra(true);$('layers').open=false;
 enable('par');enable('sheet');
 go(core.includes(zona)?'@'+zona:zona);
 pannello()
}
function vaiCarta(){
 libera=false;
 if(!invito||inCorso)return;
 const k=corrente();
 if(!$('cvF').checked&&$('cvNumero').value.trim()&&!valido())return messaggio('Correggi o cancella i numeri prima di scegliere sulla carta.');
 selezione=new Set($('cvF').checked?[]:numeriScelti().map(n=>k+'.'+n));
 dlg.close();scelta=true;vista.clear();barra(true);pannello();
 $('layers').open=false;sheetView(k);enable('par');
 if(selezione.size)centraPart(selezione);else detailsMap()
}
function terminaScelta(modo){
 if(!scelta)return;
 if(modo==='mappali'&&!selezione.size)return;
 if(modo!=='annulla'){
  if(libera&&primoFoglio())setFoglio(primoFoglio());
  $('cvF').checked=modo==='foglio';$('cvM').checked=!$('cvF').checked;
  $('cvNumero').value=$('cvF').checked?'':[...selezione].map(k=>k.split('.')[1]).join(', ');
  listaNumeri()
 }
 scelta=false;libera=false;barra(false);selezione.clear();detailsMap();avvia(null,true);
 if(modo!=='annulla'){
  const campo=$('cvAutore').value.trim()?'cvNome':'cvAutore';
  $(campo).focus({preventScroll:true});$(campo).scrollIntoView({block:'center'})
 }
}
$('cvRibbon').onclick=()=>terminaScelta('mappali');
$('cvSolo').onclick=()=>terminaScelta('foglio');
$('cvAnnulla').onclick=()=>terminaScelta('annulla');
$('baseCarta').addEventListener('change',()=>{if(scelta||inVista())requestAnimationFrame(colora)});
map.on('zoomend',()=>{if(scelta&&libera)pannello();if(scelta||inVista())requestAnimationFrame(colora)});
$('cvComune').onchange=()=>setFoglio(fogli.find(k=>k.startsWith($('cvComune').value)));
$('cvFoglio').onchange=()=>{$('cvNumero').value='';listaNumeri();aggiorna()};
$('cvNumero').oninput=()=>{listaNumeri();aggiorna()};
$('cvM').onchange=$('cvF').onchange=aggiorna;$('cvNome').oninput=candidati;
$('cvMappa').onclick=vaiCarta;$('cvCerca').onclick=cercaSenzaFoglio;
$('cvAccedi').onclick=()=>entra($('cvLink').value,true);
$('cvEsci').onclick=fine;$('chiudiCv').onclick=()=>dlg.close();

$('cvDalFoglio').onclick=()=>{relazione='foglio';avvia(sheet)};
$('contribuisci').onclick=()=>scelta?terminaScelta(selezione.size?'mappali':'annulla'):avvia();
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
  if(!$('cvF').checked)x.mappali=numeriScelti();
  const rif=riferimento();
  const risultato=await cifra(x,chiavi.BUSTE);
  if(!invito||x.invito!==invito)return;
  azzeraBusta();busta=risultato;
  testo('cvFirma','Contributo di '+x.autore);
  testo('cvRiassunto',[rif,x.nome,x.variante,x.fonte,x.nota].filter(Boolean).join(' · '));
  $('cvDati').hidden=true;$('cvRiepilogo').hidden=false;messaggio('');dlg.scrollTop=0
 }catch{messaggio('Non posso cifrare la proposta. Usa la pagina HTTPS aggiornata. Nessun dato è stato inviato.')}
 finally{$('cvPrepara').disabled=false}
};
$('cvInvia').onclick=async()=>{
 if(!invito||!busta||inCorso||$('cvInvia').hidden)return;
 if(location.protocol==='file:')return messaggio('Apri il link ricevuto nella pagina online per inviare la proposta.');
 inCorso=true;
 const blocca=['cvInvia','cvModifica','cvEsci','chiudiCv'];
 for(const id of blocca)$(id).disabled=true;
 testo('cvInvia','Invio in corso…');messaggio('');
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),18000);
 try{
  const res=await fetch('https://atlante-valle-invii.natopigro.workers.dev/invia',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify({invito,busta}),signal:ctrl.signal});
  if(res.status===403)return messaggio('Invito scaduto, revocato o non valido. Chiedi un nuovo link al curatore.');
  if(res.status===429)return messaggio('Limite giornaliero raggiunto. Riprova domani.');
  if(!res.ok)throw Error();
  const {ricevuta}=await res.json();
  if(!/^[a-f0-9]{12}$/.test(ricevuta))throw Error();
  busta='';testo('cvStato','Proposta inviata');testo('cvInfo','Ricevuta '+ricevuta+' · Il curatore esaminerà la tua proposta prima di pubblicarla sulla mappa.');
  $('cvInfo').classList.add('ricevuta');
  $('cvInvia').hidden=$('cvModifica').hidden=true;$('cvNuova').hidden=false;$('cvNuova').focus()
 }catch{
  messaggio('Non ho ricevuto conferma. Controlla la connessione e premi di nuovo «Invia al curatore». La stessa proposta verrà registrata una sola volta.')
 }finally{
  clearTimeout(timer);inCorso=false;testo('cvInvia','Invia al curatore');
  for(const id of blocca)$(id).disabled=false
 }
};
dlg.addEventListener('cancel',e=>{if(inCorso)e.preventDefault()});
let salvato='';try{salvato=sessionStorage.getItem('invito-valle')||''}catch{}
if(!location.hash.startsWith('#invito=')&&salvato)entra(salvato,false);
return {avvia,punto,entra,gruppo,tocca,evidenzia,inVista,nelFoglio,daIngrandire,attiva:()=>scelta}
})();
