// Le immagini esterne si caricano soltanto se viene scelta la vista Satellite.
// L'ortofoto regionale sostituisce Sentinel-2 alla scala dei singoli terreni.
const sfondi=(()=>{
 const link=(url,label)=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+label+'</a>';
 const comuni={noWrap:true,updateWhenIdle:true,keepBuffer:1,referrerPolicy:'no-referrer'};
 const panorama=L.tileLayer('https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2025_3857/default/g/{z}/{y}/{x}.jpg',{
  ...comuni,minZoom:11,maxZoom:13.5,
  attribution:link('https://cloudless.eox.at/','EOxCloudless')+' by '+link('https://eox.at/','EOX IT Services GmbH')+
    ' (Contains modified Copernicus Sentinel data 2025) · '+link('https://maps.eox.at/','EOX::Maps')
 });
 const dettaglio=L.tileLayer.wms('https://geoservizi.regione.liguria.it/geoserver/M2555/wms',{
  ...comuni,minZoom:13.5,maxNativeZoom:19,maxZoom:20,tileSize:512,
  layers:'L10401',format:'image/jpeg',version:'1.1.1',crs:L.CRS.EPSG3857,
  attribution:link('https://srvcarto.regione.liguria.it/geoservices/apps/viewer/pages/apps/geoportale/?id=2555','Ortofoto © AGEA 2022 · Regione Liguria')
 });
 let foto=false,attuale=null,timer;
 const avviso=$('avvisoBase');
 function avvisa(testo){
  clearTimeout(timer);
  avviso.hidden=!testo;
  avviso.textContent=testo;
  if(testo)timer=setTimeout(()=>{avviso.hidden=true},6500);
 }
 function aggiorna(){
  // Leaflet arrotonda lo zoom per le richieste ma usa lo zoom reale per rimuovere
  // le tessere fuori scala. I due intervalli devono incontrarsi a 13,5.
  const nuova=foto?(Math.round(map.getZoom())<14?panorama:dettaglio):rilievo;
  if(nuova===attuale)return;
  attuale?.remove();
  attuale=nuova;
  nuova.addTo(map);
  $('fonteBase').hidden=!foto;
  $('fonteBase').textContent=!foto?'':nuova===panorama?'Sentinel-2 · 2025':'Ortofoto AGEA · 2022';
 }
 function scegli(usaFoto){
  avvisa('');
  if(usaFoto&&!navigator.onLine){
   usaFoto=false;
   avvisa('Sei offline. Per ora resta visibile il rilievo.');
  }
  $('baseSatellite').checked=usaFoto;
  $('baseRilievo').checked=!usaFoto;
  foto=usaFoto;
  $('view').classList.toggle('foto',foto);
  aggiorna();
  // Conserva il mappale e l'eventuale scheda aperta durante il confronto.
  grid.eachLayer(p=>p.setStyle(stile(originali.get(p))));
  roads();
  draw();
 }
 for(const layer of [panorama,dettaglio]){
  layer.on('tileerror',e=>e.tile.classList.add('foto-assente'));
  layer.on('load',()=>{
   if(layer!==attuale)return;
   const box=layer.getContainer();
   if(!box.querySelector('.foto-assente'))return;
   if(box.querySelector('.leaflet-tile-loaded:not(.foto-assente)')){
    avvisa('Alcune immagini mancano. Riprova selezionando di nuovo Satellite.');
   }else{
    scegli(false);
    avvisa('Immagini non disponibili. Ripristinato il rilievo.');
   }
  });
 }
 // Tinte chiare per gli stessi tipi di confine. Restano invariati i tratteggi.
 const colori={
  '#314e3b':'#f9fff0','#81466e':'#ffb9f1','#724c2a':'#ffe6a3','#8b4621':'#ffd05e',
  '#565143':'#ffffff','#005673':'#70edff','#b4500b':'#ffa950','#762806':'#ffb477',
  '#46742f':'#bdff7a','#164e25':'#c6ff72','#03695d':'#65ffda','#00483d':'#69ffcf',
  '#a34f24':'#ffc17b','#87370d':'#ffb567','#9b4016':'#ffad6e','#005d72':'#6addff',
  '#004d62':'#6ae7ff','#762263':'#ff9fea','#155880':'#94daff','#14668d':'#84dafa',
  '#984000':'#ffc569','#702984':'#f2acff','#006572':'#68f9ec','#12489c':'#88caff',
  '#03634b':'#7ef9cb','#77285d':'#ffabdf','#864c0c':'#ffcc7e','#405a73':'#c8e4ff'
 };
 function stile(base){
  if(!foto)return base;
  const catasto=base.color==='#565143';
  return {...base,color:colori[base.color]||base.color,
    fillOpacity:(base.fillOpacity??.2)*.34,
    weight:catasto?1:base.weight,opacity:catasto?.92:(base.opacity??1)};
 }
 const originali=new WeakMap();
 function particella(points,options){
  const p=L.polygon(points,stile(options)).addTo(grid);
  originali.set(p,options);
  return p;
 }
 function avvia(){
  attuale=rilievo;
  map.on('zoomend',aggiorna);
  $('baseCarta').onchange=()=>scegli($('baseSatellite').checked);
  if(new URLSearchParams(location.search).get('base')==='satellite')scegli(true);
 }
 return {avvia,stile,particella,foto:()=>foto};
})();
