"""Cerca configurazioni compatibili nei mappali attuali. Python 3.10 e Shapely 2."""
import csv
import math
import sqlite3
from collections import defaultdict
from pathlib import Path
import shapely as sh

ROOT = Path(__file__).resolve().parent
# La sezione è l'ambito del confronto. Il documento può citare beni fuori sezione.
CASI = [
    ('DOC-B-ARAGLI', '038.40.2', 'G607B', 'due fronti stradali'),
    ('DOC-B-BORRONE', '057.46.3', 'G607B', 'acqua'),
    ('DOC-L-CABERTA', '062.43.2', 'C718B', 'strada'),
    ('DOC-L-CHIAZZE', '035.91.1', 'C718B', 'strada e acqua'),
    ('DOC-L-GERBON', '001.18.2', 'C718B', 'acqua'),
    ('DOC-L-LIBAGO', '016.12.1', 'C718B', 'strada'),
    ('DOC-L-PIAN-DEL-GO', '016.152.1', 'C718B', 'strada'),
    ('DOC-L-SEGHIZZI', '062.22.4', 'C718B', 'due fronti stradali'),
    ('DOC-T-SOPPERANA', '236.59.10', 'G607B000600', 'acqua'),
]


def geom(b):
    pos = 8 + (0, 32, 48, 48, 64)[(b[3] >> 1) & 7]
    return sh.from_wkb(b[pos:])


def svolta(contatto):
    # Direzioni di segmenti semplificati, senza distinguere i due sensi di marcia.
    angoli = []
    for linea in sh.get_parts(sh.simplify(sh.line_merge(contatto), 0.6)):
        punti = list(linea.coords)
        for a,b in zip(punti, punti[1:]):
            if math.dist(a,b) >= 4:
                angoli.append(math.atan2(b[1]-a[1], b[0]-a[0]))
    return any(abs(math.cos(x-y)) <= math.cos(math.radians(50))
               for x in angoli for y in angoli)


def cerca():
    path = ROOT / 'qgis/basi.gpkg'
    fogli = defaultdict(dict)
    with sqlite3.connect(path.as_uri()+'?mode=ro', uri=True) as db:
        crs = db.execute("SELECT srs_id FROM gpkg_contents WHERE table_name='particelle'").fetchone()
        if crs != (32632,):
            raise ValueError('Attese coordinate metriche UTM 32N')
        for f, n, b in db.execute('SELECT foglio,numero,geom FROM particelle ORDER BY codice'):
            if any(f.startswith(p) for _,_,p,_ in CASI):
                fogli[f][n] = geom(b)
    for foglio, v in fogli.items():
        # Tolleranza di 20 cm per i piccoli disallineamenti dei bordi vettoriali.
        strade, acque = [sh.union_all([g for n,g in v.items() if n.startswith(s)]).buffer(0.20)
                         for s in ('STRADA','ACQUA')]
        sh.prepare(strade)
        sh.prepare(acque)
        for n,g in v.items():
            if not n.isdecimal():
                continue
            strada, acqua = [m.intersection(g.boundary) if m.intersects(g) else sh.LineString()
                              for m in (strade, acque)]
            a, b = strada.length, acqua.length
            passa = {'strada': a >= 5, 'acqua': b >= 5, 'strada e acqua': a >= 5 and b >= 5,
                      'due fronti stradali': a >= 10 and svolta(strada)}
            for key, sig, pref, regola in CASI:
                if foglio.startswith(pref) and passa[regola]:
                    yield key, sig, regola, foglio+'.'+n, round(a,1), round(b,1)


if __name__ == '__main__':
    risultati = list(cerca())
    with (ROOT / 'dati/compatibilita.csv').open('w', encoding='utf-8-sig', newline='') as f:
        writer = csv.writer(f, lineterminator='\n')
        writer.writerow(['chiave','sigla','criterio','codice','strada_m','acqua_m'])
        writer.writerows(risultati)
    for key, sig, _, regola in CASI:
        print(key, regola, sum(row[0] == key for row in risultati))
