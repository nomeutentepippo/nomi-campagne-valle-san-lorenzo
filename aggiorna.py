"""Esporta il GeoPackage in HTML, GeoJSON e CSV, senza accessi alla rete.
Python 3.10+ e Shapely 2. Chiudere prima il progetto in QGIS.
"""
from pathlib import Path
import argparse
import csv
import io
import json
import re
import sqlite3
from urllib.parse import urlsplit
import shapely as sh

ROOT = Path(__file__).resolve().parent
Q = ROOT / 'qgis'
DATABASE = Q / 'atlante.gpkg'
BEGIN = '\nconst edizioneGis='
END = ';\n// fine edizione GIS\n'
KEY = re.compile(r'[A-Za-z0-9][A-Za-z0-9_.-]{0,80}')

def require(test, error):
    if not test:
        raise ValueError(error)

def dump(z):
    return json.dumps(z, ensure_ascii=False, separators=(',', ':'), allow_nan=False).replace('</', '<\\/')

def rows(db, name, order):
    return [{k: (v if v is not None else '') for k, v in dict(r).items() if k != 'fid'}
            for r in db.execute('SELECT * FROM '+name+' ORDER BY '+order)]

def csvdata(rows, fields):
    buf = io.StringIO(newline='')
    writer = csv.DictWriter(buf, fields, lineterminator='\n')
    writer.writeheader()
    writer.writerows(rows)
    return buf.getvalue().encode('utf-8-sig')

def polygon(blob, identifier):
    # OGC GeoPackage 1.3, intestazione binaria seguita dal WKB.
    require(isinstance(blob, bytes) and blob[:2] == b'GP', identifier+' · geometria mancante')
    flags = blob[3]
    env = (flags >> 1) & 7
    srid = int.from_bytes(blob[4:8], 'little' if flags & 1 else 'big', signed=True)
    require(srid == 4326 and env <= 4, identifier+' · usare EPSG:4326')
    geom = sh.from_wkb(blob[8 + (0,32,48,48,64)[env]:])
    require(not geom.is_empty and geom.is_valid and geom.geom_type in ('Polygon','MultiPolygon'),
            identifier+' · geometria non valida, '+sh.is_valid_reason(geom))
    require(sh.box(7.7,43.7,8.2,44.1).covers(geom), identifier+' · fuori zona')
    return geom

def generate(page, database=DATABASE):
    require(page.count(BEGIN)==1 and page.count(END)==1, 'Blocco GIS mancante o ripetuto')
    start = page.split(BEGIN)[0]
    end = page.split(END)[1]
    core = json.loads(start.rsplit('\nconst data=',1)[1].split(';\nconst parcels=',1)[0])
    atlas = {v['id']:v for v in core['items']}
    expected = {i for i,v in atlas.items() if v['status'] in {'Area stimata','Nucleo stimato'}}
    for suffix in ('-wal','-journal'):
        f = Path(str(database)+suffix)
        require(not f.exists() or not f.stat().st_size, 'Chiudere QGIS prima dell’esportazione')
    db = sqlite3.connect(database.resolve().as_uri()+'?mode=ro', uri=True)
    db.row_factory = sqlite3.Row
    try:
        require(db.execute('pragma integrity_check').fetchone()[0]=='ok', 'GeoPackage danneggiato')
        names = rows(db,'nomi','chiave')
        citations = rows(db,'citazioni','chiave,anno,sigla')
        links = rows(db,'schede','id')
        areas = rows(db,'campagne','id')
        confronti = rows(db,'ricostruzioni','chiave')
        tratti = rows(db,'tracce','chiave,fid')
        partite = rows(db,'partite','fid')
        partitari = rows(db,'partitari','fid')
        riscontri = rows(db,'riscontri_registro','fid')
        volture = rows(db,'volture','fid')
        integrazioni = rows(db,'beni_documentati','fid')
        perizie = rows(db,'partite_perizie','fid')
        piste = rows(db,'piste_terreni','fid')
        ricerche = rows(db,'ricerche','chiave')
    finally:
        db.close()
    lex = {}
    seen = set()
    for z in names+citations:
        k = z['chiave']
        require(KEY.fullmatch(k), 'Chiave non valida '+k)
        if z['url']:
            link = urlsplit(z['url'])
            require(link.scheme=='https' and link.hostname and not link.username, 'Usare un indirizzo HTTPS per '+k)
        if 'sigla' in z:
            require(k in lex and z['sigla'] and z['tipo'] and z['fonte'] and z['stato'], 'Citazione incompleta per '+k)
            ref = k,z['sigla']
            require(ref not in seen, 'Citazione duplicata '+str(ref))
            seen.add(ref)
            lex[k]['documenti'].append(z)
        else:
            require(k not in lex and z['nome'] and z['territorio'] and z['stato'], 'Nome mancante o duplicato '+k)
            require(not z['etimologia'] or (z['fonte'] and z['stato']!='Da studiare'), 'Indicare fonte e stato per '+k)
            lex[k] = dict(z,documenti=[])
    lookup = {s['id']:s['chiave'] for s in links}
    require(len(links)==len(lookup) and lookup.keys()==atlas.keys(), 'Controllare le schede di partenza')
    require(set(lookup.values()) <= lex.keys(), 'Scheda senza nome associato')
    changes, features, used = {}, [], set()
    for z in areas:
        i,k = z['id'],z['chiave']
        require(KEY.fullmatch(i) and i not in used and i not in ('constructor','prototype'), 'ID errato o doppio '+i)
        used.add(i)
        require(k in lex and z['nome'] and z['comune'] in core['towns'], 'Controllare nome, chiave e comune di '+i)
        require(z['settore'] in (z['comune'], *core['settori'].keys()) and z['settore']==lex[k]['territorio'], 'Controllare settore '+i)
        g = polygon(z.pop('geom'),i)
        ref = atlas.get(i)
        if ref:
            require(i in expected and k==lookup[i] and z['nome']==ref['n'] and z['comune']==ref['t']
                    and z['categoria']==ref['status'], 'Identità della stima iniziale alterata '+i)
        else:
            require(i.startswith('ADD-'), 'Per le aggiunte usare ID con prefisso ADD-')
            lookup[i] = k
        geom = sh.geometry.mapping(g)
        modified = not ref or not g.equals(sh.geometry.shape(ref['g']))
        if modified or z['nota'] or z['fonte']:
            require(z['fonte'].strip(), 'Indicare la fonte della revisione '+i)
            p = g.representative_point()
            changes[i] = dict(z, g=geom, pos=[p.y,p.x], modificata=modified)
        features.append(dict(type='Feature', geometry=geom, properties=dict(z,modificata=modified)))
    require(expected<=used, 'Mancano aree di partenza '+str(sorted(expected-used)))
    # Una scheda documentaria può precedere di anni la prima localizzazione.
    comuni = {s:s for s in core['towns']}
    comuni.update({'Lingueglietta':'Cipressa','Torre Paponi':'Pietrabruna','Boscomare':'Pietrabruna'})
    nuove = []
    for k,rec in lex.items():
        if not k.startswith('DOC-'):
            continue
        settore = rec['territorio']
        require(k not in lookup and settore in comuni and rec['documenti'], 'Scheda documentaria non valida '+k)
        lookup[k] = k
        nuove.append(dict(id=k,chiave=k,nome=rec['nome'],comune=comuni[settore],settore=settore,
                          categoria='Da localizzare',dialetto='',varianti='',
                          link='https://nomeutentepippo.github.io/nomi-campagne-valle-san-lorenzo/#'+k))
    require(lex.keys()==set(lookup.values()), 'Nomi senza scheda o area '+str(lex.keys()-set(lookup.values())))
    with (ROOT/'fonti/unita.csv').open(encoding='utf-8-sig',newline='') as f:
        unita = list(csv.DictReader(f))
    require(len({u['sigla'] for u in unita})==len(unita), 'Sigle duplicate nello spoglio')
    for u in unita:
        require(u['url'].startswith('https://nomeutentepippo.github.io/carte-della-valle/#'),
                'Controllare il riferimento '+u['sigla'])
    rimandi = {}
    varianti = []
    for c in citations:
        rimandi.setdefault(c['sigla'],[]).append(c)
        k = c['chiave']
        varianti.append(dict(chiave=k,nome=lex[k]['nome'],ambito=lex[k]['territorio'],forma=c['grafia'],
                         origine=c['tipo'],stato=c['stato'],riferimento=c['sigla'],url=c['url']))
    for s in links:
        for dial in s['dialetto'].split(' · '):
            if dial:
                varianti.append(dict(chiave=s['chiave'],nome=s['nome'],ambito=s['settore'],forma=dial,
                                 origine='Forma locale della carta',stato='Vedi scheda',
                                 riferimento=s['id'],url=s['link']))
    varianti.sort(key=lambda x:(x['ambito'],x['nome'],x['forma'].casefold(),x['riferimento']))
    spoglio = []
    for u in unita:
        sig = u['sigla']
        refs = rimandi.get(sig,[])
        require(refs or u['nota'], 'Manca l’esito di '+sig)
        spoglio.append(dict(u,chiavi=' | '.join(c['chiave'] for c in refs),
                        nomi=' | '.join(lex[c['chiave']]['nome'] for c in refs),
                        grafie=' | '.join(c['grafia'] for c in refs),
                        stati=' | '.join(c['stato'] for c in refs),
                        nota='' if refs else u['nota']))
    # Le ipotesi sono distinte dai perimetri della carta iniziale.
    prove, schede_prove, geo_prove = {}, [], []
    with (ROOT / 'dati/compatibilita.csv').open(encoding='utf-8-sig',newline='') as f:
        test = {}
        for caso in csv.DictReader(f):
            k = caso['chiave']
            require(k in lex and any(c['sigla']==caso['sigla'] for c in lex[k]['documenti']),
                    'Fonte del test assente '+k)
            prova = test.setdefault(k, dict(sigla=caso['sigla'],criterio=caso['criterio'],codici=[]))
            require(prova['sigla']==caso['sigla'] and prova['criterio']==caso['criterio'],
                    'Test non univoco '+k)
            prova['codici'].append(caso['codice'])
    with sqlite3.connect((Q/'basi.gpkg').resolve().as_uri()+'?mode=ro', uri=True) as db:
        mappali = {x[0] for x in db.execute('SELECT codice FROM particelle')}
    for z in confronti:
        k = z['chiave']
        require(k.startswith('DOC-') and k in lex and k not in prove, 'Chiave del confronto errata '+k)
        require(z['nome']==lex[k]['nome'] and z['ambito']==lex[k]['territorio'], 'Controllare nome e ambito '+k)
        require(z['confini'] and z['riscontro'] and z['verifica'], 'Manca la motivazione di '+k)
        require(set(z['confronti'].split()) <= lookup.keys(), 'Confronto senza scheda '+k)
        require(set(z['mappali'].split()) <= mappali, 'Particella non in carta '+k)
        if k in test:
            require(set(test[k]['codici']) <= mappali, 'Controllare il test '+k)
        g, pos = None, None
        blob = z.pop('geom')
        if blob:
            area = polygon(blob, k)
            require(z['esito'] in ('Ipotesi di perimetro','Zona di confronto') and z['carta'],
                    'Specificare esito e fonte cartografica '+k)
            g = sh.geometry.mapping(area)
            p = area.representative_point()
            pos = [p.y,p.x]
        else:
            require(z['esito']=='Da localizzare' and not z['mappali'], 'Manca la geometria di '+k)
        z['fogli'] = ' '.join(sorted({a.split('.')[0] for a in z['mappali'].split()}))
        z['sigle'] = ' '.join(c['sigla'] for c in lex[k]['documenti'])
        z['link'] = 'https://nomeutentepippo.github.io/nomi-campagne-valle-san-lorenzo/#'+k
        z['compatibili'] = len(test[k]['codici']) if k in test else ''
        schede_prove.append(z)
        geo_prove.append(dict(type='Feature', geometry=g, properties=z))
        prove[k] = dict(z, g=g, pos=pos, prova=test.get(k))
    require(test.keys() <= prove.keys(), 'Mancano confronti con le particelle')
    tracce = []
    for z in tratti:
        k = z['chiave']
        require(k in prove and z['foglio'] in core['sheets'] and z['nome'] and
                z['tipo'] in ('strada','acqua','edificio'), 'Controllare la traccia '+k)
        b = z.pop('geom')
        require(b and b[:2]==b'GP', 'Traccia priva di geometria '+k)
        g = sh.from_wkb(b[8+(0,32,48,48,64)[(b[3]>>1)&7]:])
        require(g.geom_type=='LineString' and g.is_valid and g.length>0 and
                sh.box(7.7,43.7,8.2,44.1).covers(g), 'Traccia non valida '+k)
        f = dict(type='Feature', geometry=sh.geometry.mapping(g), properties=z)
        prove[k].setdefault('tracce',[]).append(f)
        tracce.append(f)
    for s in nuove:
        if s['chiave'] in prove:
            s['categoria'] = prove[s['chiave']]['esito']
    # Le numerazioni dei due catasti restano separate. Una partita inventariata
    # non attribuisce da sola un fondo a una voce dell'atlante.
    indice = {}
    for z in ricerche:
        k = z['chiave']
        require(k in prove and k not in indice and z['nome']==prove[k]['nome'] and
                z['ambito']==prove[k]['ambito'] and z['pista'], 'Indizio non coerente '+k)
        require(any(c['sigla']==z['sigla'] and c['url']==z['fonte'] and c['anno']==z['data_scheda']
                    for c in lex[k]['documenti']), 'Controllare la fonte '+k)
        if z['numero_generale'] or z['notaio']:
            require(z['numero_generale'].isdigit() and z['notaio'] and
                    z['inventario'].startswith('https://archiviodistatoimperia.cultura.gov.it/'),
                    'Verificare il rinvio notarile '+k)
        if z['partita'] or z['voltura']:
            require(z['prova'], 'Citare la fonte della partita o voltura di '+k)
        indice[k] = z
    cat = []
    aree = []
    visti = set()
    for z in partite:
        b = z.pop('geom')
        fg, nm = z['foglio_2013'], z['mappale']
        idp = (z['ambito'], z['partita'], fg, nm)
        require(idp not in visti and z['partita'].isdigit() and fg.isdigit() and nm.isdigit(),
                'Controllare la riga di inventario '+str(idp))
        visti.add(idp)
        require(all(z[u].startswith('https://www.provincia.imperia.it/') for u in ('fonte_2013','fonte_2021')),
                'Controllare gli inventari provinciali')
        g = None
        if z['esito']=='Concorde':
            prefix = next(a['code'] for a in core['archive'] if a['name']==z['ambito'])
            code = prefix+fg.zfill(4)+'00.'+nm
            require(code==z['codice'] and code in mappali and fg==z['foglio_2021'],
                    'Mappale incongruente '+code)
            g = sh.geometry.mapping(polygon(b, code))
        else:
            require(not b and not z['codice'] and fg!=z['foglio_2021'] and
                    z['esito']==('Foglio diverso' if z['foglio_2021'] else 'Senza riscontro'),
                    'Sospendere la localizzazione di '+str(idp))
        cat.append(z)
        aree.append(dict(type='Feature',properties=z,geometry=g))
    for z in partitari:
        require(z['fonte'].startswith('https://archiviodistatoimperia.cultura.gov.it/') and
                0<int(z['da'])<=int(z['a']) and z['registro'].isdigit(),
                'Controllare il partitario '+z['registro'])
    # Le pagine indicano i registri effettivamente consultati. La partita è
    # la chiave dell'inventario provinciale e può differire dalla pagina.
    gruppi = {(v['ambito'],v['partita']) for v in cat+integrazioni}
    stati = {}
    documentati = set()
    for v in volture:
        key = (v['ambito'],v['partita'])
        require(key in gruppi and v['fonte'] and v['nota'] and v['esito'] and
                re.fullmatch(r'\d{4}-\d{2}-\d{2}',v['consultato']) and
                re.fullmatch(r'\d+(?: \d+)*',v['pagine']), 'Fonte incompleta '+str(key))
        assente = v['tipo']=='Ricerca'
        require(stati.setdefault(key,assente)==assente, 'Esiti incompatibili '+str(key))
        if assente:
            require(not (v['mappali'] or v['foglio'] or v['numero'] or v['data_nota'])
                    and v['partita']==v['pagine'], 'Ricerca senza scheda '+str(key))
            continue
        require(v['tipo'] in ('Voltura','Impianto','Variazione','Revisione','Visura storica')
                and v['foglio'].isdigit() and re.fullmatch(r'\d+(?: \d+)*',v['mappali']),
                'Riga del registro da rivedere '+str(key))
        for nm in v['mappali'].split():
            documentati.add((*key,v['foglio'],nm,v['pagine']))
    require(set(stati)==gruppi,'Documentare le ricerche delle partite')
    confronto = []
    riferimenti = []
    usati = {v['codice'] for v in cat if v['codice']}
    for v in riscontri:
        b = v.pop('geom')
        fg, nm, codice = v['foglio'], v['mappale'], v['codice']
        prefisso = next(a['code'] for a in core['archive'] if a['name']==v['ambito'])
        require(codice==prefisso+fg.zfill(4)+'00.'+nm and codice in mappali and
                codice not in usati and v['nota'] and v['fonte'] and
                (v['ambito'],v['partita'],fg,nm,v['pagine']) in documentati,
                'Riscontro senza pagina o duplicato '+codice)
        require(any(not z['codice'] and all(z[k]==v[k] for k in
                    ('ambito','partita','mappale','foglio_2013','foglio_2021')) for z in cat),
                'Manca la riga sospesa di inventario '+codice)
        usati.add(codice)
        confronto.append(v)
        riferimenti.append(dict(type='Feature',properties=v,geometry=sh.geometry.mapping(polygon(b,codice))))
    immobili = []
    altri = []
    for z in integrazioni:
        fg,nm,code=z['foglio'],z['mappale'],z['codice']
        prefisso = next(a['code'] for a in core['archive'] if a['name']==z['ambito'])
        require(code==prefisso+fg.zfill(4)+'00.'+nm and code in mappali and code not in usati
                and z['partita'].isdigit() and z['url'].startswith('https://') and z['fonte'] and z['nota'],
                'Controllare il riferimento aggiuntivo '+code)
        require(not z['scheda'] or (z['scheda'] in used and z['localita']),
                'Riferimento alla scheda non valido '+code)
        key = z['ambito'],z['partita']
        require(stati[key] or any(t[:4]==(*key,fg,nm) for t in documentati),
                'Manca il riscontro catastale '+code)
        usati.add(code)
        area = polygon(z.pop('geom'),code)
        altri.append(z)
        immobili.append(dict(type='Feature',properties=z,geometry=sh.geometry.mapping(area)))
    # Gli allegati delle perizie possono descrivere più stati dello stesso
    # immobile. Il codice del mappale da solo non identifica una partita.
    allegati = []
    chiavi = set()
    for tabella, dati in [('partite_perizie', perizie), ('piste_terreni', piste)]:
        elementi = []
        for z in dati:
            b = z.pop('geom')
            sec, fg, nm, codice = (z[k] for k in ('sezione','foglio','mappale','codice'))
            require(z['comune']=='Pietrabruna' and sec in ('A','B','') and
                    fg.isdigit() and nm.isdigit() and z['fonte'] and z['nota'] and
                    z['url'].startswith('https://') and
                    all(not z.get(k) or z[k].startswith('https://') for k in ('altra_fonte','localita_url')),
                    'Fonte incompleta in '+tabella+' '+codice)
            g = None
            if codice:
                require(sec and codice=='G607'+sec+fg.zfill(4)+'00.'+nm and codice in mappali,
                        'Controllare la sezione e il mappale '+codice)
                g = sh.geometry.mapping(polygon(b,codice))
            else:
                require(not b, 'Contorno senza identificativo')
            if tabella=='partite_perizie':
                key = (z['catasto'],codice,z['data'],z['partita'])
                require(codice and z['catasto'] in ('Terreni','Fabbricati') and
                        z['partita'].isdigit() and z['pagine'] and z['evento'] and
                        re.fullmatch(r'\d{4}-\d\d-\d\d', z['data']) and
                        re.fullmatch(r'\d{4}-\d\d-\d\d', z['data_visura']) and
                        (not z['voltura'] or z['in_atti']), 'Partita da documentare '+codice)
            else:
                require(z['gruppo'] in ('atti','piano','polveriera'), 'Gruppo sconosciuto')
                key = (z['gruppo'],sec,fg,nm)
            require(key not in chiavi, 'Ripetizione '+str(key))
            chiavi.add(key)
            elementi.append(dict(type='Feature',properties=z,geometry=g))
        allegati.append((tabella,dati,elementi))
    # Campagne di confronto, ricalcolate dopo ciascuna modifica delle aree.
    # L'inclusione di un punto interno non attribuisce il nome al fondo.
    zone = [(f['properties']['id'],sh.geometry.shape(f['geometry'])) for f in features]
    vicinanze = []
    for f in aree+riferimenti:
        z = f['properties']
        if not f['geometry'] or stati[z['ambito'],z['partita']]:
            continue
        fg = z.get('foglio',z['foglio_2013'])
        if not any(t[:4]==(z['ambito'],z['partita'],fg,z['mappale']) for t in documentati):
            continue
        punto = sh.geometry.shape(f['geometry']).representative_point()
        for ident, area in zone:
            if area.covers(punto):
                vicinanze.append(dict(id=ident,partita=z['partita'],codice=z['codice']))
    aggiunte = [dict(id=i,chiave=z['chiave'],nome=z['nome'],comune=z['comune'],settore=z['settore'],
                     categoria=z['categoria'],dialetto='',varianti='',
                     link='https://nomeutentepippo.github.io/nomi-campagne-valle-san-lorenzo/#'+i)
                for i,z in changes.items() if i not in atlas]
    edition = dict(perizie=perizie,piste=piste,beni=altri,vicinanze=vicinanze,volture=volture,riscontri=confronto,nomi=lex,chiavi=lookup,revisioni=changes,nuove=nuove,spoglio=spoglio,
                   ricostruzioni=prove,partite=cat,partitari=partitari,ricerche=indice)
    # Il modulo è incluso anche nella copia offline. Le proposte arrivate
    # tramite GitHub rimangono esterne all'edizione cartografica.
    for nome, percorso in [('sfondi','sfondi.js'), ('contributi','contributi/contributi.js')]:
        apertura = f'// inizio modulo {nome}\n'
        chiusura = f'// fine modulo {nome}\n'
        require(end.count(apertura)==1 and end.count(chiusura)==1, 'Verifica modulo '+nome)
        modulo = (ROOT/percorso).read_text('utf8').rstrip()
        end = end.split(apertura)[0]+apertura+modulo+'\n'+chiusura+end.split(chiusura)[1]
    suggeriti = json.loads((ROOT/'dati/suggerimenti.json').read_text('utf-8-sig'))
    require(isinstance(suggeriti,list), 'Elenco suggerimenti non valido')
    for proposta in suggeriti:
        require(isinstance(proposta,dict) and set(proposta)=={'nome','codice'} and
                isinstance(proposta['nome'],str) and 0<len(proposta['nome'].strip())<=90 and
                (proposta['codice'] in core['sheets'] or (proposta['codice'] in mappali and
                proposta['codice'].split('.')[-1].isdigit())), 'Verificare il suggerimento e il luogo')
    html = start+BEGIN+dump(edition)+END+end
    files = {'index.html':html.replace('\n','\r\n').encode('utf8'),
             'dati/campagne.geojson':('{"type":"FeatureCollection","features":[\n'+
                 ',\n'.join(map(dump,features))+'\n]}\n').encode('utf8'),
             'dati/tracce.geojson':(dump(dict(type='FeatureCollection',features=tracce))+'\n').encode('utf8'),
             'dati/ricostruzioni.csv':csvdata(schede_prove,list(schede_prove[0])),
             'dati/ricostruzioni.geojson':('{"type":"FeatureCollection","features":[\n'+
                 ',\n'.join(map(dump,geo_prove))+'\n]}\n').encode('utf8'),
             'dati/partite.csv':csvdata(cat,list(cat[0])),
             'dati/partite.geojson':(dump(dict(type='FeatureCollection',features=aree))+'\n').encode('utf8'),
             'dati/beni_documentati.geojson':(dump(dict(type='FeatureCollection',features=immobili))+'\n').encode('utf8'),
             'dati/volture.csv':csvdata(volture,list(volture[0])),
             'dati/riscontri_registro.geojson':(dump(dict(type='FeatureCollection',features=riferimenti))+'\n').encode('utf8'),
             'dati/partitari.csv':csvdata(partitari,list(partitari[0])),
             'dati/ricerche.csv':csvdata(ricerche,list(ricerche[0])),
             'dati/nomi.csv':csvdata(names, list(names[0])),
             'dati/citazioni.csv':csvdata(citations,['chiave','sigla','anno','tipo','grafia','stato','nota','fonte','url']),
             'dati/schede.csv':csvdata(links+nuove+aggiunte, list(links[0])),
             'dati/varianti.csv':csvdata(varianti,list(varianti[0])),
             'dati/spoglio.csv':csvdata(spoglio,list(spoglio[0]))}
    for tabella, dati, elementi in allegati:
        files['dati/'+tabella+'.csv'] = csvdata(dati,list(dati[0]))
        files['dati/'+tabella+'.geojson'] = ('{"type":"FeatureCollection","features":[\n'+
            ',\n'.join(map(dump,elementi))+'\n]}\n').encode('utf8')
    print(len(features),'aree,',len(names),'nomi,',len(citations),'rimandi,',len(changes),'revisioni o aggiunte')
    return files

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check',action='store_true',help='verifica senza scrivere')
    args = parser.parse_args()
    files = generate((ROOT/'index.html').read_text('utf8'))
    for name,content in files.items():
        dest = ROOT/name
        if dest.exists() and dest.read_bytes()==content:
            continue
        require(not args.check, 'Rigenerare '+name)
        dest.parent.mkdir(exist_ok=True)
        tmp = dest.with_suffix(dest.suffix+'.tmp')
        tmp.write_bytes(content)
        tmp.replace(dest)
        print('Aggiornato', name)

if __name__ == '__main__':
    main()
