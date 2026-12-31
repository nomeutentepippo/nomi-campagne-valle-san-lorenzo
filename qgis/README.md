# Correggere una campagna in QGIS

[Scarica lo ZIP del progetto](https://github.com/nomeutentepippo/nomi-campagne-valle-san-lorenzo/archive/refs/heads/main.zip) ed estrailo interamente. Apri **qgis/Valle.qgz** con [QGIS](https://qgis.org/download/). Il progetto è stato provato con QGIS 3.44. Funziona offline e non richiede estensioni. Tieni i due GeoPackage nella stessa cartella del progetto.

Nella [carta pubblica](https://nomeutentepippo.github.io/nomi-campagne-valle-san-lorenzo/), apri una voce e scegli **Modifica in QGIS** per conoscere l’ID della geometria e la chiave del nome. Ad esempio, a Civezza le due letture di Poggi hanno ID diversi e condividono la chiave `C755-023`.

## Aggiungere lo sfondo fotografico

Con **Valle.qgz** aperto, trascina [Sfondi.qlr](Sfondi.qlr) nella finestra di QGIS e sposta il gruppo **Sfondi online** in fondo al pannello **Layer**, sotto i vettori. È facoltativo e richiede Internet. I due sfondi si escludono a vicenda. In QGIS scegli a mano quale mostrare.

- **Ortofoto AGEA 2022 · Regione Liguria** è attivo all’importazione. Per confrontare fasce e margini con i mappali attiva **particelle** e ingrandisci. [Ortofoto © AGEA 2022](https://srvcarto.regione.liguria.it/geoservices/apps/viewer/pages/apps/geoportale/?id=2555), [WMS di Regione Liguria](https://geoservizi.regione.liguria.it/geoserver/M2555/wms?service=WMS&request=GetCapabilities), livello `L10401`.
- **Satellite Sentinel-2 · 2025** offre la panoramica. [EOxCloudless](https://cloudless.eox.at/) by [EOX IT Services GmbH](https://eox.at/) (Contains modified Copernicus Sentinel data 2025) via [EOX::Maps](https://maps.eox.at/).

Il file contiene solo le connessioni e i crediti. Il progetto distribuito resta utilizzabile offline senza aggiungere il gruppo. Le immagini risalgono ad anni diversi e possono presentare scarti rispetto alle geometrie catastali. Prima di correggere un confine, verifica anche le altre fonti.

## Spostare un confine

1. Fai una copia della cartella prima di iniziare. Nel pannello **Layer** seleziona **campagne** e apri la tabella degli attributi con F6. Con **Seleziona per espressione** prova `"id" = 'C755-008'` per Campi a Civezza. Usa **Zoom alla selezione**.
2. Attiva la matita sul livello **campagne**. Scegli **Strumento vertici · livello corrente**. Seleziona un vertice e indica la nuova posizione. Per inserire un vertice, fai doppio clic sul segmento. Se serve, attiva lo **snap** su vertici e segmenti di **particelle**. Le particelle compaiono avvicinandosi a 1:5.500, i numeri a 1:1.700.
3. Nella tabella, compila **fonte** con un riferimento verificabile e **nota** con data, motivo e margine di dubbio. Salva le modifiche del livello con il dischetto e spegni la matita. Il salvataggio del progetto da solo non registra le modifiche alla geometria.
4. Per confrontare i due tracciati attiva **stime_iniziali**. Il profilo viola conserva la stima di partenza. Il verde indica stime da fonti territoriali, il ruggine i nuclei ricostruiti a partire dalle scritte catastali. Un nome può avere più nuclei e due ipotesi possono sovrapporsi.

[Manuale QGIS · modifica delle geometrie e degli attributi](https://docs.qgis.org/3.44/en/docs/user_manual/working_with_vector/editing_geometry_attributes.html)

## Aggiungere una campagna

Se il nome è già presente, riusa la sua **chiave**. Per un nome nuovo aggiungi prima una riga in **nomi** con una chiave univoca come `CV-N001`, nome, territorio e stato `Da studiare`. Salva la tabella.

Nel livello **campagne** attiva la matita e usa **Aggiungi poligono**. Termina il disegno con il tasto destro. Conserva l’ID proposto da QGIS o scegline uno univoco con prefisso `ADD-`. Compila chiave, nome, comune, settore, categoria `Proposta`, fonte e nota. Il settore è il comune o il nome della frazione, come in **nomi**. Usa **Aggiungi parte** per un secondo pezzo della stessa area. Per un’ipotesi alternativa crea una nuova riga.

Mantieni gli ID e i campi identificativi delle aree iniziali. Le correzioni ordinarie riguardano il perimetro, la fonte e la nota. Per non perdere la storia della proposta, l’esportazione segnala le cancellazioni di stime iniziali. Quando un nome già censito ha soltanto un punto, aggiungi il perimetro con un suo ID e riusa la chiave del nome.

## Etimologia e documenti

Apri la tabella **nomi**, seleziona il nome nel territorio giusto e passa alla vista modulo. Le relazioni mostrano le sue citazioni, aree e schede. Puoi modificare anche direttamente le tabelle con la matita.

- In **nomi** inserisci etimologia, stato, fonte e, se disponibile, URL HTTPS. Una tradizione locale, una forma storica, un’ipotesi e un confronto linguistico hanno significati diversi. Lascia vuoto il testo se manca un riscontro.
- In **citazioni** usa una riga per coppia di chiave e sigla. Indica data o periodo in **anno**, tipo, grafia, stato, fonte e collegamento HTTPS. Riassumi in **nota** quale terreno o vicenda compare. Una stessa fonte può interessare due nomi.
- Usa **Atto notarile**, **Attestazione notarile** o **Rinvio a rogito** per il filtro notarile. Un registro che menziona il rogito è una testimonianza indiretta. Indica il documento richiamato nella nota. Le sigle N comprendono anche lettere, relazioni e altre fonti.
- **Nel testo** indica una forma visibile nell’estratto. **Nel racconto** rimanda alla narrazione pubblicata. **Possibile** richiede la verifica della grafia o del luogo. Una forma presente nel testo può riferirsi a un omonimo.

Per esempio [Fascei](https://nomeutentepippo.github.io/nomi-campagne-valle-san-lorenzo/#C718-085) ha un [rinvio del 1835 al notaio Berardi](https://nomeutentepippo.github.io/carte-della-valle/#scheda/038.87.4). Per [Poggi](https://nomeutentepippo.github.io/nomi-campagne-valle-san-lorenzo/#C755-023) il riferimento è al [racconto che cita N0421.1](https://nomeutentepippo.github.io/carte-della-valle/#storia/60). Ciò spiega i due tipi di collegamento.

### Registrare un nome senza localizzazione

Aggiungi in **nomi** una chiave univoca con prefisso `DOC-`, per esempio `DOC-C-ESEMPIO`. Inserisci il nome, il territorio di ricerca e lo stato. Collega almeno una riga di **citazioni**. Per i nomi delle frazioni usa esattamente **Lingueglietta**, **Torre Paponi** o **Boscomare**. Conserva la grafia della fonte comprese le parentesi di lettura. Usa **Nella rubrica** per un titolo redazionale. Lascia vuota l’etimologia se non hai una fonte.

Il programma crea una voce consultabile nell’atlante per ogni chiave `DOC-`. La tabella **schede** nel GeoPackage conserva la corrispondenza delle sole schede di partenza. L’esportazione [schede.csv](../dati/schede.csv) comprende anche quelle documentarie. Per un terreno identificato e verificato, crea in **campagne** un’area con un proprio ID `ADD-` e la stessa chiave `DOC-`. Conserva la testimonianza originaria con il suo identificativo.

Per controllare rimandi, grafie, corrispondenze dubbie ed esiti negativi consulta la [guida alle fonti](../fonti/README.md). Conserva la cartella **fonti** accanto a **dati** quando copi il progetto.

### Correggere le ipotesi tratte dagli atti

1. Apri la tabella di **ricostruzioni** e cerca la chiave `DOC-`. Il livello contiene 117 righe, comprese le 102 ancora senza geometria. Mantieni la stessa chiave, il nome e l’ambito usati in **nomi**. Il livello **tracce** mostra in sola lettura i riferimenti disegnati sui fogli storici.
2. Attiva la modifica di **ricostruzioni**. Usa lo strumento vertici sui contorni esistenti. Per una riga senza geometria seleziona solo quella riga e usa **Aggiungi parte** per disegnarla. Puoi delimitare più alternative nella stessa riga. Il formato è MultiPolygon in WGS 84, EPSG:4326.
3. Scrivi in **confini** gli indizi del documento, in **riscontro** il confronto con la carta e in **verifica** il dubbio che rimane. Inserisci il foglio e i riferimenti storici in **carta**. In **mappali** usa soltanto i codici odierni del livello particelle, separati da spazi. In **confronti** puoi elencare gli ID delle schede di partenza nello stesso modo.
4. Scegli **Ipotesi di perimetro** per un contorno motivato oppure **Zona di confronto** per un luogo da indagare. Per **Da localizzare** lascia vuoti geometria e mappali. Salva e controlla i collegamenti in **citazioni**. Le proposte restano distinte dal livello **campagne**.

Per i criteri e le fonti consulta [Dai confini scritti alle ipotesi sulla carta](../fonti/CONFINI.md). Conserva `dati/compatibilita.csv` insieme al progetto. Se cambi la base delle particelle o le regole del confronto, esegui `python cerca_confini.py` prima di `python aggiorna.py` e ricontrolla i risultati e le note.

### Criteri e limiti della prima edizione

La ricognizione ha interessato gli estratti pubblici di [Carte della Valle](https://nomeutentepippo.github.io/carte-della-valle/) e i riferimenti delle storie. Abbiamo cercato nomi e varianti negli estratti, circoscritto gli omonimi per territorio e registro dove possibile e conservato come possibili i confronti più incerti. Per esempio, per Briga e Gombetto abbiamo utilizzato i registri 028 e 057 della chiesa di San Bernardo a Boscomare. Le grafie raccolte servono da indizi per la ricerca. Il repertorio è selettivo e non sostituisce la verifica dei documenti integrali. L’assenza di rimandi non prova che il nome manchi negli atti.

Le schede cartografiche della stessa grafia nello stesso territorio condividono una chiave, senza distinguere maiuscole e minuscole. Conservano ciascuna la geometria e le fonti originali. Grafie diverse possono rinviare allo stesso documento. Gli estratti possono contenere date incerte o riferire un evento anteriore a quello registrato. Nelle note linguistiche il dizionario documenta il vocabolo, mentre l’attribuzione locale va provata separatamente.

## Partite e inventari

Per Pietrabruna usa questi due livelli nel gruppo **Partite e inventari**. Sono entrambi in EPSG:4326. Consulta le [fonti delle perizie e degli atti](../fonti/PIETRABRUNA.md).

- **partite_perizie** contiene una riga per ciascun riscontro di partita su un immobile a una data. Con `"catasto" = 'Terreni'` si vedono il 465 in blu e il 469 e il 1059 in verde. Con `"catasto" = 'Fabbricati'` si trovano due righe sullo stesso 1036 in viola. Per contare gli immobili usa i codici distinti. I metri quadrati letti nelle visure sono nel campo **mq**. Conserva lo scarto segnalato per il 1059.
- **piste_terreni** raccoglie i riscontri privi di partita. Attiva il livello per vedere i perimetri tratteggiati. Con `"sezione" = 'A' AND "foglio" = '7'` puoi confrontare il deposito del 2004 e la perizia del 2022. Per le righe sospese filtra con `$geometry IS NULL`. Cerca le pagine nei campi **url**, **pagine** e **altra_fonte**.

Per aggiungere un’attestazione copia la geometria del mappale da **particelle**, controlla il codice e compila serie, partita, data, fonte, pagina e URL. Il codice combina comune, sezione, foglio, due zeri e numero dopo il punto, per esempio `G607B000600.465`. Usa le date nel formato `AAAA-MM-GG`. Per un’eventuale voltura indica anche la data di acquisizione in **in_atti**. Salva le modifiche e riesegui `aggiorna.py` come indicato sopra. Il comando rigenera [CSV delle perizie](../dati/partite_perizie.csv), [GeoJSON delle perizie](../dati/partite_perizie.geojson), [CSV delle piste](../dati/piste_terreni.csv), [GeoJSON delle piste](../dati/piste_terreni.geojson) e la pagina. La carta web riusa i contorni della base per codice. Correggi le stime delle campagne nel livello **campagne**.

Nel gruppo **Partite e inventari** attiva **partite** per vedere in turchese i mappali attuali concordi con gli inventari provinciali. La tabella comprende anche le righe sospese senza geometria. **partitari** contiene gli intervalli del Catasto Fabbricati. Sono due livelli di riferimento in sola lettura.

Nello stesso gruppo, **riscontri_registro** mostra con tratteggio viola i dieci confronti aggiunti dopo la lettura delle schede catastali. La geometria attuale si riferisce ai campi **foglio** e **mappale**. Confronta **foglio_2013** e **foglio_2021** per capire la scelta. Mantieni questo livello separato dagli inventari e dai confini stimati delle campagne.

Il livello **beni_documentati** contiene gli [otto confronti per immobile](../dati/beni_documentati.geojson) in arancione. Il campo **scheda** rimanda a cinque aree modificabili di **campagne** a Civezza. Per Giro Muraude si conservano due poligoni disgiunti nella stessa geometria multiparte. A Cipressa il riferimento alla 1107 è quello del predecessore 600. A Costarainera il 770 ha una geometria soltanto nel livello aggiuntivo. Evita di sommarlo due volte quando confronti gli inventari.

Per consultare o integrare le letture apri la tabella **volture**. Filtra per esempio con `"ambito" = 'Lingueglietta' AND "partita" = '1508'`. La partita di riferimento è quella dell’inventario, del registro o del predecessore documentato dalla visura. Il campo **pagine** elenca le pagine del registro, le pagine della visura o il numero cercato. Inserisci una riga per foglio e movimento. Separa i numeri dei mappali e delle pagine con uno spazio. Le pagine dei passaggi verificati seguono l’ordine dello scarico e del carico. Usa il tipo **Voltura**, **Impianto**, **Variazione**, **Revisione** o **Visura storica**, riporta la data o il solo anno leggibile e indica la fonte e la data di consultazione in formato AAAA-MM-GG. Il tipo **Ricerca** è riservato ai numeri senza immagine. Sostituisci quella riga quando la scheda diventa disponibile. Non includere nominativi o identificativi delle richieste.

Il comando di esportazione rigenera [volture.csv](../dati/volture.csv) e [riscontri_registro.geojson](../dati/riscontri_registro.geojson). Per ogni particella documentata confronta un punto interno con le aree di **campagne**. Il collegamento che appare nella mappa è un confronto spaziale e viene ricalcolato anche dopo una modifica dei perimetri. Vedi le [fonti e le letture](../fonti/PARTITE.md).

In **ricerche** seleziona la riga con la chiave del toponimo. Verifica prima la pista e il riferimento alla fonte. Registra eventuali numeri in **partita** e gli estremi in **voltura** solo dopo la lettura del documento. In **prova** indica serie, comune e sezione, registro, carta o fotogramma, data e motivazione del collegamento. I campi pubblicati sono testuali. Non inserirvi informazioni personali contemporanee. Se cambiano anche i confini, aggiorna separatamente **ricostruzioni**. Consulta [fonti e cautele](../fonti/PARTITE.md).

## File e pubblicazione

| File | Contenuto |
| --- | --- |
| `Valle.qgz` | Stili, etichette, moduli e relazioni. Carta in UTM 32N, EPSG:32632. |
| `atlante.gpkg` | Dati di lavoro. **campagne** usa multipoligoni WGS 84, EPSG:4326. **nomi** e **citazioni** sono modificabili. **schede** collega gli ID di partenza alle chiavi ed è di sola lettura nel progetto. |
| `basi.gpkg` | Stime iniziali, scritte d’impianto, riferimenti, altre aree, comuni, settori indicativi, reticolo, fogli e particelle per confronto. Le particelle sono in EPSG:32632. |
| `../dati/` | Esportazioni GeoJSON e CSV in UTF-8 per altri software o per confrontare versioni. |

Per lavorare in QGIS basta salvare i livelli. **Le modifiche restano locali** finché un curatore non aggiorna il sito. È possibile consegnargli una copia di `atlante.gpkg` dopo aver chiuso QGIS. Evita modifiche simultanee allo stesso GeoPackage. Concorda le aree di competenza o consegna solo gli elementi modificati indicando i rispettivi ID.

Per i curatori, dalla cartella principale della repository con Python 3.10 o successivo, a progetto chiuso, eseguire una volta il primo comando e poi gli altri a ogni modifica.

```sh
python -m pip install "shapely>=2,<3"
python aggiorna.py
python aggiorna.py --check
```

Il programma controlla collegamenti interni, fonti delle revisioni, coordinate e geometrie. Aggiorna il blocco GIS di `index.html` e la cartella `dati` senza Internet. Il nucleo originario della carta resta nella pagina. Apri il file localmente, verifica le schede e il filtro **Revisioni QGIS**. Pubblica insieme `qgis/atlante.gpkg`, `index.html` e `dati/` tramite Git. Includi il progetto solo se intendi cambiare anche stili o relazioni. Controlla prima che non contenga percorsi personali. Non pubblicare copie temporanee, nominativi di informatori, scansioni o dati di accesso.

### Provenienza delle basi

- [Agenzia delle Entrate, cartografia catastale WFS](https://www.agenziaentrate.gov.it/portale/cartografia-catastale-wfs), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Estrazione locale, conversione di coordinate e organizzazione per foglio. Le scritte degli originali d’impianto sono trascrizioni e localizzazioni dell’atlante.
- [ISTAT, basi territoriali](https://www.istat.it/notizia/basi-territoriali-e-variabili-censuarie/) e [Regione Liguria, reticolo 1:10.000](https://srvcarto.regione.liguria.it/geoviewer2/pages/apps/geoportale/index.html?id=2542). Per le altre aree, le fonti puntuali sono nella voce della carta, raggiungibile con il campo **link** di **schede**.
- I settori delle frazioni sono interpretazioni per orientarsi. A Boscomare e Torre Paponi la suddivisione segue una proposta basata sui fogli. Le stime non definiscono proprietà, confini legali o l’intera estensione storica di una campagna.
