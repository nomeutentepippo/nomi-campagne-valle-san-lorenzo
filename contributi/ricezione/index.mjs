// Recapito per le buste VALLE1. La chiave privata rimane nel quaderno.
const origine='https://nomeutentepippo.github.io';
const firmatario={"kty":"EC","x":"9Dc8F_qfhSvIWgOmCarxIWt1R9rffb0ShHk85UtwrG8","y":"whs90CX6dScF7GcaTf9p8dMNgIXIqjlDqxCaYqpFdUM","crv":"P-256"};
const enc=new TextEncoder();
const digest=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(s))),b=>b.toString(16).padStart(2,'0')).join('');
const hex=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
async function verifica(testo,firma){
 if(typeof firma!=='string'||!/^[\w-]{86}$/.test(firma))return false;
 const key=await crypto.subtle.importKey('jwk',firmatario,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
 const bytes=Uint8Array.from(atob(firma.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
 return crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,bytes,enc.encode(testo))
}
const risposta=(status,dati={})=>Response.json(dati,{status,headers:{
 'Cache-Control':'no-store','Access-Control-Allow-Origin':origine,'Access-Control-Allow-Methods':'POST, OPTIONS',
 'Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'3600','X-Content-Type-Options':'nosniff'
}});
async function consegna({invito,busta},db,ora){
 if(typeof invito!=='string'||!/^[\w-]{22}\.\d{10}\.[\w-]{86}$/.test(invito))return risposta(403);
 const [id,fine,firma]=invito.split('.');
 if(+fine<=ora||!await verifica(id+'.'+fine,firma))return risposta(403);
 if(typeof busta!=='string'||busta.length>10000||!/^VALLE1\.[\w-]{512}\.[\w-]{16}\.[\w-]{160,}$/.test(busta))return risposta(400);
 const tag=await digest(id),rid=await digest(tag+'.'+busta);
 // La stessa busta può essere ritrasmessa senza creare doppioni.
 const attivo=await db.prepare("SELECT 1 FROM inviti WHERE tag=? AND fine=? AND attivo=1").bind(tag,+fine).first();
 if(!attivo)return risposta(403);
 const inizio=ora-ora%86400;
 const x=await db.prepare("INSERT OR IGNORE INTO posta(rid,tag,ora,busta) SELECT ?,?,?,? WHERE EXISTS(SELECT 1 FROM inviti WHERE tag=? AND attivo=1 AND fine>?) AND (SELECT count(*) FROM posta WHERE tag=? AND ora>=?)<250").bind(rid,tag,ora,busta,tag,ora,tag,inizio).run();
 if(!x.meta.changes&&!await db.prepare("SELECT 1 FROM posta WHERE rid=?").bind(rid).first())return risposta(429);
 return risposta(200,{ricevuta:rid.slice(0,12)})
}
async function quaderno({testo,firma},db,ora){
 if(typeof testo!=='string'||!await verifica('atlante-ricezione-v1\n'+testo,firma))return risposta(403);
 const {azione,ts,tag,fine,ricevute}=JSON.parse(testo);
 if(!Number.isSafeInteger(ts)||Math.abs(ora-ts)>90)return risposta(403);
 if(azione==='attiva'&&hex(tag)&&Number.isSafeInteger(fine)&&fine>ora){
  // L'attivazione ripetuta non riapre un invito revocato.
  await db.prepare("INSERT OR IGNORE INTO inviti(tag,fine) VALUES(?,?)").bind(tag,fine).run();
 }else if(azione==='revoca'&&hex(tag)){
  await db.prepare("UPDATE inviti SET attivo=0 WHERE tag=?").bind(tag).run();
 }else if(azione==='leggi'){
  const {results}=await db.prepare("SELECT rid,tag,ora,busta FROM posta WHERE busta IS NOT NULL ORDER BY ora,rid LIMIT 8").all();
  return risposta(200,{buste:results})
 }else if(azione==='conferma'&&Array.isArray(ricevute)&&ricevute.length&&ricevute.length<=8&&ricevute.every(hex)){
  await db.prepare("UPDATE posta SET busta=NULL WHERE rid IN ("+ricevute.map(()=>'?').join(',')+")").bind(...ricevute).run();
 }else return risposta(400);
 return risposta(200,{ok:true})
}
export default {
 async fetch(req,env){
  const u=new URL(req.url);
  if(u.search||!['/invia','/quaderno'].includes(u.pathname))return risposta(404);
  if(u.pathname==='/invia'){
   if(req.headers.get('Origin')!==origine)return risposta(403);
   if(req.method==='OPTIONS')return risposta(200)
  }
  if(req.method!=='POST')return risposta(405);
  if(!/^application\/json(?:;|$)/i.test(req.headers.get('content-type')||''))return risposta(415);
  if(!req.body||Number(req.headers.get('content-length'))>11000)return risposta(413);
  let dati;
  try{
   const lettore=req.body.getReader(),dec=new TextDecoder();
   let n=0,s='';
   for(;;){
    const {value,done}=await lettore.read();if(done)break;
    n+=value.length;if(n>11000){await lettore.cancel();return risposta(413)}
    s+=dec.decode(value,{stream:true})
   }
   dati=JSON.parse(s+dec.decode());
   if(!dati||typeof dati!=='object')return risposta(400)
  }catch{return risposta(400)}
  try{
   return await (u.pathname==='/invia'?consegna:quaderno)(dati,env.DB,Math.floor(Date.now()/1000))
  }catch{return risposta(503)}
 }
};
