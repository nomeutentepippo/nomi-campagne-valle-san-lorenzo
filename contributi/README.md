# Contributi su invito

[Sezione di inserimento](https://nomeutentepippo.github.io/nomi-campagne-valle-san-lorenzo/contributi/) · [Quaderno privato del curatore](https://contributi-valle-san-lorenzo.leonardo-7645.chatgpt.site) · [Carta della valle](https://nomeutentepippo.github.io/nomi-campagne-valle-san-lorenzo/)

## Per chi riceve un invito

1. Apri il link ricevuto. Puoi usarlo fino alla scadenza per più proposte. Non inoltrarlo e non pubblicarlo. Se la pagina chiede di inserire l’invito, incolla il link completo.
2. Scegli la sezione e il foglio. Per esempio, per Torre Paponi puoi scegliere **Boscomare / Torre Paponi** e **B6**. L’ex polveriera si trova invece in **Pietrabruna, A7**.
3. Scrivi il numero oppure usa **Scegli sulla mappa**. Tocca il terreno e premi **Proponi un nome**. Se conosci il foglio ma non il mappale, scegli **Solo foglio**. La proposta resterà da precisare. Il nome non sarà esteso a tutto il foglio.
   Se vuoi confrontare i mappali con le immagini del terreno, apri **Livelli e legenda** e scegli **Satellite**. Ingrandendo vedrai l’ortofoto aerea del 2022. Puoi tornare a **Rilievo** conservando la selezione.
4. Inserisci il nome come lo conosci, anche in dialetto. Puoi riprendere una grafia suggerita o proporne una nuova. Aggiungi, se li conosci, una pronuncia, riferimenti locali, confini o estremi di un documento. Evita dati personali.
5. Seleziona **Controlla e prepara l’invio**. Verifica il riepilogo. **Apri la segnalazione su GitHub** richiede un account GitHub. Devi confermare la creazione dell’issue su GitHub. Non aggiungere testo libero o allegati pubblici. Se dopo il login manca la descrizione, torna alla scheda dell’atlante e usa **Copia testo cifrato**.
6. Senza GitHub puoi scaricare il file di testo cifrato e inviarlo direttamente a chi ti ha invitato. Il file scaricato rimane sul tuo dispositivo finché non lo inoltri. Puoi poi fare una nuova proposta o terminare la sessione.

**Visibilità.** Il profilo GitHub, la data, il titolo generico e la busta cifrata sono pubblici. La cifratura avviene nel browser prima di aprire GitHub. Non aggiungere il link di invito al testo dell’issue. Il riepilogo in chiaro nella scheda rimane visibile a chi ha accesso al dispositivo. Usa **Termina la sessione di inserimento** e chiudi la scheda quando hai finito.

## Per il curatore

1. Apri il [quaderno riservato](https://contributi-valle-san-lorenzo.leonardo-7645.chatgpt.site) con il tuo account ChatGPT. Inserisci un’etichetta privata, scegli 7, 30, 90 o 365 giorni e usa **Genera invito**. Copia il link e invialo direttamente. È preferibile generare un link diverso per ogni collaboratore. Puoi revocarlo dal quaderno.
2. Con **Controlla GitHub** leggi le segnalazioni della [repository pubblica](https://github.com/nomeutentepippo/nomi-campagne-valle-san-lorenzo/issues), comprese quelle chiuse. Puoi anche incollare la busta o caricare un file ricevuto. Seleziona la proposta e verifica i dati. Il collegamento cartografico apre il foglio o il mappale. **Aggiungi al quaderno** conserva la proposta. Una busta già importata non genera una seconda riga.
3. Confronta le attestazioni, annota le verifiche e salva l’esito. Puoi scaricare il CSV per unire le proposte al livello QGIS **particelle** usando **codice**. Le segnalazioni limitate al foglio possono essere confrontate con **fogli**. Il CSV contiene le tue note e resta privato.
4. Lo stato **Accolta** è interno. Se desideri mostrare una grafia ai successivi collaboratori, selezionala e prepara il file dei suggerimenti. Integra manualmente [dati/suggerimenti.json](../dati/suggerimenti.json) preservando le voci precedenti che vuoi tenere. Ogni oggetto contiene soltanto `codice` e `nome`. Dopo il tuo commit, il modulo mostra «già suggerito» per quel foglio. Questo elenco è pubblico. Le proposte ancora da valutare non sono suggerite.
5. La pubblicazione cartografica è un’operazione separata. Dopo la verifica delle fonti e dell’estensione, usa il [progetto QGIS](../qgis/README.md) e il normale comando di aggiornamento dell’atlante. Non esiste un collegamento di scrittura automatica fra il quaderno e il ramo principale.

## Come funziona

L’area di inserimento è ospitata su GitHub Pages. Il [modulo](contributi.js) è incorporato in `index.html` da `aggiorna.py`. I suggerimenti autorizzati vengono letti a parte sulla versione online. Gli inviti sono firmati con ECDSA P-256. Per ogni proposta il browser usa Web Crypto per creare una chiave AES-GCM diversa e avvolgerla con RSA-OAEP. Nella repository sono presenti soltanto le chiavi pubbliche. Il quaderno privato verifica la firma e lo stato dell’invito prima dell’importazione. Non sostituire i segreti del servizio durante una normale modifica.

La pagina statica verifica firma e scadenza. La revoca viene applicata nel quaderno e blocca nuove importazioni, anche quando il modulo è già aperto. Una proposta preparata prima della scadenza può essere esaminata successivamente con un avviso. Il link abilita l’inserimento, non dimostra l’identità dell’autore. Come in qualsiasi repository con issue pubbliche, altri utenti GitHub possono comunque aprire segnalazioni ordinarie. Non usare le issue per informazioni riservate in chiaro.
