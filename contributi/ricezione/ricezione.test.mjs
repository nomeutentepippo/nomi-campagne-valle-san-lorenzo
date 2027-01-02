// Da questa cartella, con Node.js 24: node --test ricezione.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

const leggi=file=>readFileSync(new URL(file,import.meta.url),'utf8');
const encoder=new TextEncoder();
const hash=async s=>Buffer.from(await crypto.subtle.digest('SHA-256',encoder.encode(s))).toString('hex');

test('invito, consegna, controllo riservato e revoca in memoria',async()=>{
 const db=new DatabaseSync(':memory:');
 db.exec(leggi('schema.sql'));
 const env={DB:{prepare(q){
  const stmt=db.prepare(q);
  return {all:()=>({results:stmt.all()}),bind:(...p)=>({
   first:()=>stmt.get(...p),run:()=>({meta:stmt.run(...p)})
  })}
 }}};
 const keys=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
 const pub=await crypto.subtle.exportKey('jwk',keys.publicKey);
 const firma=async s=>Buffer.from(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},keys.privateKey,encoder.encode(s))).toString('base64url');
 const sorgente=leggi('index.mjs').replace(/^const firmatario=.*$/m,'const firmatario='+JSON.stringify(pub)+';');
 const {default:worker}=await import('data:text/javascript;base64,'+Buffer.from(sorgente).toString('base64'));
 const origine='https://nomeutentepippo.github.io';
 const invia=(body,path='invia',origin=origine)=>worker.fetch(new Request('https://test.invalid/'+path,{
  method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(body)
 }),env);
 const ts=Math.floor(Date.now()/1000),fine=ts+3600;
 const id=Buffer.from(crypto.getRandomValues(new Uint8Array(16))).toString('base64url'),tag=await hash(id);
 const invito=id+'.'+fine+'.'+await firma(id+'.'+fine);
 const quaderno=async(azione,dati={})=>{
  const testo=JSON.stringify({azione,ts,...dati});
  return invia({testo,firma:await firma('atlante-ricezione-v1\n'+testo)},'quaderno')
 };
 const modulo=leggi('../contributi.js');
 const funzioni=modulo.split('const contribuzione=(()=>{')[1].split('const dlg=')[0]+'\nexport {cifra,chiavi};';
 const {cifra,chiavi}=await import('data:text/javascript;base64,'+Buffer.from(funzioni).toString('base64'));
 const busta=await cifra({invito,autore:'Test',nome:'Prova',codice:'C755_000100.620',mappali:['620','464']},chiavi.BUSTE);
 const x={invito,busta};
 assert.equal((await invia(x)).status,403);
 assert.equal((await quaderno('attiva',{fine,tag})).status,200);
 assert.equal((await invia(x,'invia','https://example.org')).status,403);
 assert.equal((await invia({invito:'',busta})).status,403);
 assert.equal((await invia({invito,busta:'testo'})).status,400);
 assert.equal((await invia({invito,busta:'x'.repeat(12000)})).status,413);
 assert.equal((await invia({},'quaderno')).status,403);
 assert.equal((await quaderno('leggi',{ts:ts-300})).status,403);
 const ricevuta=await (await invia(x)).json();
 const rid=await hash(tag+'.'+busta);
 assert.deepEqual(ricevuta,{ricevuta:rid.slice(0,12)});
 assert.deepEqual(await (await invia(x)).json(),ricevuta);
 const arrivi=await (await quaderno('leggi')).json();
 assert.equal(arrivi.buste.length,1);
 assert.equal(arrivi.buste[0].busta,busta);
 assert.equal((await quaderno('conferma',{ricevute:[rid]})).status,200);
 assert.deepEqual(await (await invia(x)).json(),ricevuta);
 assert.equal((await (await quaderno('leggi')).json()).buste.length,0);
 assert.equal((await quaderno('revoca',{tag})).status,200);
 assert.equal((await quaderno('attiva',{fine,tag})).status,200);
 assert.equal((await invia(x)).status,403);
 db.close()
});
