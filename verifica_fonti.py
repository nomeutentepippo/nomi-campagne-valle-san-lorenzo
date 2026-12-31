"""Controlli sui rimandi a Carte della Valle. Richiede solo Python 3."""
import argparse
import csv
import json
import re
import unicodedata
from collections import defaultdict
from pathlib import Path
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parent
SITO = 'https://nomeutentepippo.github.io/carte-della-valle/'


def leggi(origine, nome):
    if origine:
        raw = (origine / (nome + '.json')).read_bytes()
    else:
        with urlopen(SITO + 'dati/' + nome + '.json', timeout=60) as f:
            raw = f.read()
    return json.loads(raw.decode('utf-8-sig'))


def tabella(nome):
    with (ROOT / 'dati' / (nome + '.csv')).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def normalizza(s):
    s = s.lower().replace('æ', 'ae').replace('œ', 'oe').replace('ſ', 's')
    s = ''.join(c for c in unicodedata.normalize('NFD', s) if not unicodedata.combining(c))
    s = re.sub(r'(?<=\w)(?:-\s+|=\s*)(?=\w)', '', s)
    return ' '.join(re.findall('[a-z0-9]+', re.sub(r'[\[\]?]', '', s)))


def controlla(test, msg):
    if not test:
        raise ValueError(msg)


def suggerimenti(dest, estratti, citazioni):
    # Un indice per parola iniziale evita di rileggere il corpus per ogni forma.
    indice = defaultdict(set)
    noti = {(c['sigla'], c['chiave']) for c in citazioni}
    forme = [(v['chiave'], v['forma']) for v in tabella('varianti')]
    forme += [(v['chiave'], v['nome']) for v in tabella('nomi')]
    for chiave, forma in forme:
        parole = tuple(normalizza(forma).split())
        if parole and len(''.join(parole)) >= 3:
            indice[parole[0]].add((parole, chiave))
    with dest.open('x', encoding='utf-8-sig', newline='') as f:
        out = csv.writer(f)
        out.writerow(['sigla', 'chiave', 'forma_normalizzata', 'url'])
        for sigla, testo, url in estratti:
            parole = tuple(normalizza(testo).split())
            ipotesi = set()
            for i, p in enumerate(parole):
                for forma, chiave in indice.get(p, ()):
                    if (sigla, chiave) not in noti and parole[i:i+len(forma)] == forma:
                        ipotesi.add((chiave, ' '.join(forma)))
            for chiave, forma in sorted(ipotesi):
                out.writerow([sigla, chiave, forma, url])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cartella', type=Path, help='Directory locale con schede.json e storie.json')
    parser.add_argument('--candidati', type=Path, help='Nuovo CSV locale di coincidenze da valutare')
    args = parser.parse_args()
    righe = leggi(args.cartella, 'schede')
    schede = {x[0]: x for x in righe}
    controlla(len(schede) == len(righe), 'Sigle di registro ripetute')
    storie = leggi(args.cartella, 'storie')
    rimandi = defaultdict(dict)
    estratti = [(k, a[5], SITO + '#scheda/' + k) for k, a in schede.items()]
    for s in storie:
        i = str(s['i'])
        for sigla, rubrica, testo in s['ref']:
            if sigla.startswith(('N', 'P.')):
                rimandi[sigla][i] = (rubrica, testo, ' '.join([s['t']] + s['body']))
                estratti.append((sigla, testo, SITO + '#storia/' + i))
    indice = tabella('spoglio')
    testamenti = {k for k, a in schede.items() if a[4] == 'testamento'}
    attese = set(rimandi) | testamenti
    trovate = {u['sigla'] for u in indice}
    controlla(trovate == attese and len(indice) == len(attese),
              'Aggiornare le unità dello spoglio ' + str(sorted(attese ^ trovate)))
    for u in indice:
        sig = u['sigla']
        storie_fonte = set(u['storie'].split())
        controlla(storie_fonte == set(rimandi.get(sig, {})), 'Storie da rivedere per ' + sig)
        urls = {SITO + '#storia/' + i for i in storie_fonte} or {SITO + '#scheda/' + sig}
        controlla(u['url'] in urls and (u['chiavi'] or u['nota']), 'Rivedere esito di ' + sig)
    citazioni = tabella('citazioni')
    for c in citazioni:
        sig = c['sigla']
        url = c['url']
        if not url.startswith(SITO):
            continue  # Le fonti esterne richiedono un controllo distinto.
        if sig in schede:
            controlla(url == SITO + '#scheda/' + sig, 'URL di registro errato per ' + sig)
            testo = schede[sig][5]
        else:
            i = url.rsplit('/', 1)[-1]
            controlla(i in rimandi.get(sig, {}) and url == SITO + '#storia/' + i, 'Storia errata per ' + sig)
            rubrica, testo, racconto = rimandi[sig][i]
            if c['stato'] == 'Nella rubrica':
                testo = rubrica
            elif c['stato'] == 'Nel racconto':
                testo = racconto
            elif c['stato'] == 'Possibile':
                testo += ' ' + racconto
        # Le interruzioni e le parentesi del trascrittore possono spezzare una parola.
        forma = normalizza(c['grafia']).replace(' ', '')
        controlla(forma and forma in normalizza(testo).replace(' ', ''),
                  'Rivedere grafia, stato e fonte per ' + sig + ' / ' + c['chiave'])
    print(len(storie), 'storie,', len(schede), 'estratti,', len(indice), 'unità indicizzate,',
          len(citazioni), 'rimandi in tabella')
    if args.candidati:
        suggerimenti(args.candidati, estratti, citazioni)
        print('Coincidenze da verificare manualmente in', args.candidati)


if __name__ == '__main__':
    main()
