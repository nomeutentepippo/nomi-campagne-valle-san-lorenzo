# Spoglio di Carte della Valle

[Indice interattivo](https://nomeutentepippo.github.io/nomi-campagne-valle-san-lorenzo/#spoglio) · [Esiti per sigla](../dati/spoglio.csv) · [Grafie e forme locali](../dati/varianti.csv) · [Rimandi e note](../dati/citazioni.csv)

## Corpus e limiti

La fonte è [Carte della Valle](https://nomeutentepippo.github.io/carte-della-valle/), [edizione di riferimento](https://github.com/nomeutentepippo/carte-della-valle/tree/a0c6e9626c8f13c8e4d8417458ed9bcc03d67202/dati). Sono stati usati gli estratti pubblici dei registri e i testi delle 91 storie con i loro riferimenti. L’edizione presenta una selezione di testi. Una sigla può corrispondere a una porzione del documento. Le unità N comprendono anche elenchi, lettere e relazioni. Non è possibile dedurre da questi numeri il totale dei rogiti conservati in archivio.

Sono state confrontate tutte le occorrenze delle sigle N e P nelle storie, tenendo insieme i richiami alla stessa unità. Sono state incluse anche le schede di registro classificate come testamento. L’indice consente di ripercorrere queste 70 verifiche. La colonna “senza rimandi” segnala solo l’assenza di un collegamento ritenuto utile negli estratti pubblicati.

| Serie | Unità distinte | Con rimandi | Senza rimandi |
| --- | ---: | ---: | ---: |
| N | 55 | 36 | 19 |
| Primi documenti | 7 | 4 | 3 |
| Testamenti dei registri | 8 | 5 | 3 |
| Totale | 70 | 45 | 25 |

La ricerca è stata estesa ai **23.678 estratti** dei registri, compresi conti, legati e inventari. Per individuare rinvii indiretti sono state cercate anche formule italiane e latine riferite a notaio, rogito, atti, strumento e testamento, comprese abbreviazioni. Le ricerche hanno tenuto conto di accenti, legature, parole spezzate, forme locali, varianti di articolo e grafie differenti. I risultati sono stati vagliati nel contesto. Un’abbreviazione insolita o un nome non compreso nell’estratto possono sfuggire.

Il catalogo riunisce **838 coppie di chiave e sigla** per 171 nomi e 665 riferimenti. I collegamenti classificati come atto o attestazione notarile sono 26 su 20 sigle. Altri 252 sono rinvii a rogiti su 179 sigle. Il resto comprende, fra l’altro, menzioni territoriali e altre testimonianze. I conteggi dei filtri della mappa riguardano le schede, anche quando più schede condividono la stessa chiave. Le 117 voci documentarie sono raggruppate per ambito di ricerca. Ne figurano 90 sotto Lingueglietta, 17 sotto Boscomare, 8 sotto Torre Paponi e 2 sotto Civezza. Alcune riguardano vicoli, contrade o luoghi abitati.

Il [confronto con i fogli di impianto](CONFINI.md) distingue 3 ipotesi di perimetro e 12 zone di confronto. Altre 102 schede restano prive di geometria. Le [schede dei confini](../dati/ricostruzioni.csv) riportano i rimandi alle fonti, i confronti cartografici e le verifiche ancora necessarie.

La [ricerca sulle partite e sulle volture](PARTITE.md) distingue l’inventario provinciale dei terreni dai partitari dei fabbricati. La scheda 039.8.1 collega anche Sette Fontane all’estratto del catasto rustico di Boscomare, con riserva sulla localizzazione.

## Interpretazione

- **Nel testo** indica una grafia leggibile nell’estratto. **Nel racconto** e **Nella rubrica** distinguono la narrazione e il titolo. **Possibile** segnala una lettura incerta o una relazione dubbia fra la grafia e il luogo. La nota spiega il confronto. Fra gli 838 collegamenti ce ne sono 298 con questa riserva.
- Una grafia di registro non basta a documentare la pronuncia. Le righe di [varianti.csv](../dati/varianti.csv) con origine “Forma locale della carta” rimandano alle schede con forme dialettali. Le altre mantengono grafia, stato e sigla del documento. Le ripetizioni permettono di risalire a ogni fonte.
- [Piano del Bue](https://nomeutentepippo.github.io/nomi-campagne-valle-san-lorenzo/#C718-090) riunisce fra l’altro [Chian del Bò con lettura incerta](https://nomeutentepippo.github.io/carte-della-valle/#scheda/061.12.1), [Pian del Bò](https://nomeutentepippo.github.io/carte-della-valle/#scheda/062.38.1) e [Cian del bue](https://nomeutentepippo.github.io/carte-della-valle/#scheda/214.2.2).
- Per [Banchetta](https://nomeutentepippo.github.io/nomi-campagne-valle-san-lorenzo/#DOC-L-BANCHETTA) si possono confrontare [il richiamo al protocollo del 1749](https://nomeutentepippo.github.io/carte-della-valle/#scheda/044.62.1) e [il testamento del 1865](https://nomeutentepippo.github.io/carte-della-valle/#scheda/199.11.1). Nel secondo la lettura del nome è dubbia.
- [La tutela del 1858](https://nomeutentepippo.github.io/carte-della-valle/#storia/60) esemplifica la distinzione tra incipit e racconto. Quest’ultimo cita Poggi, Ciassetti e Bianche. Il confronto con Terre Bianche resta aperto. Nella [registrazione del 1711](https://nomeutentepippo.github.io/carte-della-valle/#scheda/018.3.7) il terreno di San Siro è a Boscomare. Civezza vi compare per una persona.
- L’ambito può riflettere il fondo o la comunità che ha prodotto il documento. Le grafie raccolte non giustificano nuovi perimetri. Le date possono riferirsi all’atto richiamato o alla sua registrazione. Controllare la nota e la fonte prima di ordinare cronologicamente le attestazioni.

## Aggiornamento

Per aggiungere una voce o una citazione segui la [guida QGIS](../qgis/README.md). [unita.csv](unita.csv) è la lista di controllo per le tre serie. Indica tutte le storie che rimandano alla sigla, separate da spazi, e aggiungi una breve motivazione se manca un collegamento. Le colonne con chiavi, nomi, grafie e stati in `dati/spoglio.csv` sono generate in ordine corrispondente. Non modificare direttamente le esportazioni.

Dopo aver eseguito `python aggiorna.py`, verifica il risultato dalla radice del progetto.

```sh
python aggiorna.py --check
python verifica_fonti.py
```

Il secondo comando usa la libreria standard di Python e legge dal sito pubblico solo `dati/schede.json` e `dati/storie.json`. Per una verifica ripetibile, scarica i due file della versione indicata sopra nella stessa cartella, poi usa `python verifica_fonti.py --cartella percorso`. Si controllano le serie dell’indice, le sigle, gli indirizzi e la presenza delle grafie dopo normalizzazione. Il controllo non decide il significato o l’identità dei luoghi.

Con `--candidati confronti.csv` il programma crea un nuovo file di lavoro con possibili corrispondenze lessicali anche fuori dalle tre serie. Cerca le parole intere dei nomi e delle forme già note negli estratti. Esclude le coppie già registrate. Il file contiene anche cognomi, parole comuni e omonimi. Esaminalo separatamente e non importarlo in blocco. Nessun aggiornamento automatico scrive nel GeoPackage.
