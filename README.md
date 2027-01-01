# Itaca Lite

Itaca Lite è un editor Markdown locale in un unico file HTML. Offre una modalità visuale e una sorgente Markdown, supporta le estensioni di Material for MkDocs e permette di esportare i documenti in PDF o in Word e una selezione di documenti in un unico file HTML da mandare a chi non ha l’archivio (o in un sito HTML statico).

## Avvio

1. Scarica `Itaca Lite.html` e aprilo in Chrome o Edge.
2. Al primo avvio usa **Scegli cartella** per selezionare la cartella dei documenti `.md` (di solito quella che contiene Itaca) e consenti la modifica dei file: il browser chiede un solo permesso, valido per lettura e scrittura.
   Agli avvii successivi Itaca riapre da sola l’ultima cartella, sul **documento iniziale**: `index.md` se esiste (altrimenti `README.md` o il primo documento), oppure quello che hai scelto in **Impostazioni › File › Documento iniziale** (scrivi il nome e scegli tra i suggerimenti; casella vuota = predefinito) o con **⋯ › Apri all’avvio** su un documento. La scelta vale per quella cartella e segue il documento se lo rinomini o lo sposti. Se il browser ha dimenticato il permesso, basta un clic o un tasto qualsiasi per concederlo di nuovo; scegli **Consenti a ogni visita**, se il browser lo propone, per non doverlo più ripetere.
3. Seleziona un documento dalla barra laterale. Le cartelle hanno l’icona piena colorata e il nome in grassetto; i documenti l’icona del foglio, con l’estensione `.md` attenuata. Linee sottili mostrano a quale cartella appartiene ogni voce.

## Pagina di benvenuto

All’apertura Itaca ti accoglie con la galea sul mare, di giorno o di notte: **Riprendi il viaggio** riapre l’ultima cartella, sotto ci sono le cartelle salvate e le bozze, e una riga avvisa di aggiornamenti e novità. Scelta la cartella, la nave vola al suo posto nella barra laterale. Compare una volta per scheda del browser; si spegne con **Non mostrare all’avvio** o in **Impostazioni › Documenti › Apertura**.

Dopo un aggiornamento importante il **Tour illustrato** mostra le novità principali arrivate dopo la versione che usavi. Da **Impostazioni › Aggiornamenti › Guarda il tour** puoi rivedere tutte le schede.

## File della cartella

La barra laterale mostra **tutti i file** della cartella, non solo i documenti Markdown. Ogni tipo ha un’icona e un colore propri per riconoscerlo a colpo d’occhio: immagini, PDF, documenti di testo (Word, ODT, RTF), fogli di calcolo (Excel, CSV), presentazioni, archivi (ZIP, RAR, 7z), audio, video, codice e configurazioni (JS, Python, HTML, JSON, YAML…), messaggi email (EML, MSG) e testo semplice; gli altri hanno un’icona generica. Word, Excel e PowerPoint si riconoscono dalla lettera W, X o P, PDF e archivi dall’etichetta «PDF» o «ZIP», i file di testo e di codice dall’estensione in primo piano (MD, TXT, CSV, CSS, JSON…).

- Clic su un documento Markdown: si apre in Itaca. Clic su un’immagine: anteprima. Clic su PDF, Word, Excel, PowerPoint, testo, audio o video: si apre in una nuova scheda. Gli altri file (ZIP, vecchi .ppt, programmi…) non si scaricano subito: una finestra mostra tipo, dimensione e, per gli ZIP, l’elenco dei file contenuti, e il file si scarica solo con **Scarica**.
- Il menu **⋯** permette di rinominare (l’estensione resta se non ne scrivi un’altra), spostare, duplicare, eliminare, copiare il percorso e vedere le **Informazioni** di qualsiasi file o cartella (vedi **Gestire file e cartelle**).
- Passando sopra un file, il suggerimento mostra percorso, dimensione e data dell’ultima modifica.
- La ricerca nel testo riguarda solo i documenti Markdown.

L’elenco **si aggiorna da solo**: file e cartelle creati, rinominati o eliminati fuori da Itaca compaiono o spariscono in pochi secondi (su Windows entro una ventina di secondi, e più di rado se la cartella è lenta, per esempio di rete), e subito quando torni sulla finestra. Il pulsante **Aggiorna** accanto al nome della cartella resta per forzare una nuova lettura (e per ricaricare le cartelle importate, che sono una copia e non si aggiornano da sole).

## Gestire file e cartelle

Tutto quello che serve per organizzare la cartella si fa dall’elenco, senza pulsanti in più.

- **Cartella consigliata**. In **Nuovo documento** e **Sposta** Itaca propone fino a tre cartelle e indica i documenti simili e i tag in comune. Per un nuovo documento confronta anche il nome che scrivi con quello delle cartelle. Se una spicca sulle altre, la evidenzia. In **Nuovo documento**, quando la scelta è incerta, puoi aggiungere un tag suggerito per affinare i risultati. La destinazione la scegli sempre tu, anche senza assistente.
- **Trascina una voce** su una cartella per spostarla lì (sul nome di un file: nella sua cartella; nello spazio vuoto in fondo: nella cartella principale). Tenendo premuto **Alt** (**⌥** su Mac) la copi invece di spostarla. La cartella di destinazione si evidenzia con un tratteggio e un’etichetta in basso dice cosa succederà («Sposta in…», «Copia in…»); fermandoti un attimo su una cartella chiusa, si apre. I collegamenti vengono aggiornati come indicato in **Impostazioni › File › Aggiorna i collegamenti**. Si aggiornano sia i collegamenti che puntano all’elemento spostato, sia quelli scritti dentro il documento spostato: un collegamento relativo come `Appunti/Idee.md` diventa `../../Appunti/Idee.md`, così funziona anche in MkDocs e nel sito esportato.
- **Selezione multipla**: `Ctrl + clic` (`⌘ + clic` su Mac) aggiunge o toglie un elemento, `Maiusc + clic` o `Maiusc + ↑/↓` prende un intervallo, `Ctrl/⌘ + A` tutti quelli visibili. Sotto l’elenco compare una barra con il numero degli elementi e i pulsanti **Sposta…** ed **Elimina**; anche `M` e `Canc` (`⌘ + Backspace` su Mac) agiscono su tutti, e trascinandone uno si spostano (o con **Alt** si copiano) tutti insieme. Le cartelle selezionate portano con sé il contenuto. Per eliminare più elementi la seconda conferma chiede di scriverne il numero. Un documento aperto con modifiche non salvate (o una cartella che lo contiene) non si elimina: prima salvalo o chiudilo senza salvare. `Esc` o un clic semplice annullano la selezione.
- **Trascina file e cartelle dal computer** (Finder, Esplora risorse) sull’elenco: vengono copiati nella cartella sotto il puntatore, con tutte le sottocartelle. Se un nome è già usato il nuovo diventa «Nome (2).pdf». Gli elementi aggiunti lampeggiano per un attimo. Lo stesso fa **⋯ › Aggiungi file qui…**.
- **Trascina un file dall’elenco nel documento** (in Modifica): diventa un collegamento nel punto di rilascio, oppure un’immagine se è un’immagine.
- **Informazioni** (**⋯** o `Ctrl/⌘ + I`): tipo, dimensione, data dell’ultima modifica e **chi l’ha fatta**, chi lo sta modificando adesso e, se la cartella è un repository git, l’ultimo commit che lo ha cambiato, poi la posizione; per i documenti anche parole e tempo di lettura, titoli, tag, collegamenti, immagini e quanti documenti li citano; per le immagini le dimensioni in pixel; per le cartelle quanti documenti, file e sottocartelle contengono, lo spazio occupato, il file modificato più di recente e i tag più usati. Chi ha modificato un file lo sa Itaca: a ogni salvataggio scrive il tuo nome (Impostazioni › File) in un piccolo file nella cartella nascosta `.itaca-edits`. Se il file viene poi cambiato da un altro programma, il nome non compare più.
- **Duplica** crea «Nome copia.md» accanto all’originale (anche per le cartelle, con tutto il contenuto).

Con una voce selezionata nell’elenco (clic, oppure `Ctrl/⌘ + Maiusc + E` per andarci dalla tastiera):

| Tasto | Azione |
| --- | --- |
| ↑ ↓ · ← → | Spostati tra le voci · chiudi o apri le cartelle |
| `N` · `Maiusc + N` | Nuovo documento · nuova cartella in quella cartella |
| `F2` | Rinomina |
| `M` | Sposta in un’altra cartella |
| `Ctrl/⌘ + D` | Duplica |
| `Ctrl/⌘ + X`, `C`, `V` | Taglia o copia, poi incolla nella cartella selezionata |
| `Ctrl/⌘ + I` | Informazioni |
| `Ctrl/⌘ + Alt + C` | Copia percorso |
| `Ctrl/⌘ + Alt + Maiusc + C` | Copia riferimento (vedi **Riferimenti ai documenti**) |
| `Canc` (`⌘ + ⌫` su Mac) | Elimina |

Le stesse scorciatoie sono indicate a destra nel menu **⋯** e nel **Glossario**. Spostare, copiare, rinominare ed eliminare funzionano con le cartelle aperte con **Apri cartella**; in una copia importata si possono solo aggiungere file, che restano nella copia.

## Nuovo documento

- **Nuovo documento** in alto nella barra laterale chiede il nome, i **Tag** (facoltativi) e la **Cartella** (proposta: quella del documento aperto). Scrivendo `Sottocartella/Nome` crei anche la sottocartella. Mentre scrivi i tag, sotto la cartella compare quella **suggerita**: la cartella con più documenti che hanno gli stessi tag (i tag rari contano di più), con il motivo («3 documenti con #stampanti»). Un clic la sceglie; se la cartella scelta è già la più adatta compare una spunta.
- **Inserimento rapido** (da accendere in **Impostazioni › File**, spento all’inizio): fermati con il puntatore tra due voci dell’elenco. Una linea di puntini si carica dal centro e dopo un secondo l’elenco si apre come un varco nella griglia di puntini del grafo, nei colori del tema, con un **+** al centro; le voci sotto scendono per fare posto. Clicca, scrivi il nome e premi **Invio** (**Esc** annulla). Il documento va nella cartella della voce sopra, oppure dentro di essa se è una cartella aperta. Allontanandoti il varco si richiude.
- **Titoli al posto dei nomi** (in **Impostazioni › File › Documenti mostrati con › Titolo**, spento all’inizio): ogni documento compare con il suo titolo, come nel menu di un sito MkDocs: nell’elenco, nelle schede e nelle colonne affiancate, nel percorso in basso, nel titolo della finestra del browser, in **Citato da**, **Documenti simili** e nel grafo. Il titolo è `title:` dell’intestazione YAML o, se manca, il primo titolo di livello 1 (`# …`); senza titolo resta il nome del file. I documenti di ogni cartella sono in ordine di titolo, le cartelle restano prima; se usi il nome del file per decidere l’ordine (`01-introduzione.md`, `02-…`, come in MkDocs) scegli **Ordine dei documenti › Per nome del file**. Se due documenti della stessa cartella hanno lo stesso titolo, accanto compare anche il nome del file. Il titolo del documento aperto si aggiorna mentre lo cambi, anche prima di salvare; una scheda lasciata con modifiche non salvate mostra il titolo della sua bozza. I collegamenti `[[nome]]` già scritti nei documenti restano come sono: il testo che si legge è quello scritto nel file (per mostrare un titolo: `[[nome|Titolo]]`). Passando sopra una voce vedi il percorso del file; nella **ricerca** ogni risultato mostra il titolo e sotto il percorso intero. È solo ciò che si vede: **collegamenti, nomi dei file e percorsi non cambiano** (i collegamenti puntano sempre al file, e cambiare un titolo non rompe nulla). Per collegare un documento basta ricordarne il titolo: il riquadro del collegamento 🔗, `[[` e `[testo](` lo trovano scrivendo una parte del titolo e mostrano il titolo con sotto il percorso del file; il testo del collegamento è il titolo (`[[nome-del-file|Titolo]]` per i collegamenti tra doppie parentesi), anche trascinando una voce nel documento. **Rinomina** (F2) ha anche il campo **Titolo**, che cambia il titolo dentro il documento (`title:` se c’è, altrimenti il primo `# …`; se manca lo aggiunge): il nome del file e i collegamenti restano. Con il documento aperto e modifiche non salvate il titolo si cambia direttamente nel testo.
- Anche il menu **⋯** di una cartella o di un documento ha **Nuovo documento qui**.

## Nuova cartella

- L’icona con la cartella e il **+**, a destra di **Nuovo documento**, chiede dove crearla (**Dentro**) e il nome. Scrivendo `A/B` crei anche le cartelle intermedie.
- Il menu **⋯** di una cartella o di un documento ha **Nuova cartella qui**.
- Nell’**inserimento rapido** tra due voci dell’elenco, un nome che finisce con `/` (per esempio `Archivio/`) crea una cartella invece di un documento.
- La nuova cartella compare aperta; finché è vuota sotto di lei si legge «Cartella vuota». Funziona con le cartelle aperte con **Apri cartella** (non con quelle importate).

**Copia percorso** nel menu **⋯** di un file o di una cartella, oppure l’icona accanto al percorso in basso, copia il percorso completo sul computer (per esempio `/Users/nome/Documenti/docs/Procedure/Guida.md`). Il browser non rivela dove si trova la cartella: se è quella che contiene Itaca lo ricava da solo, altrimenti te lo chiede la prima volta e lo ricorda. Puoi correggerlo in **Impostazioni › File › Percorso della cartella aperta**.

## Cartelle e file

In basso nella barra laterale c’è un solo pulsante, **Cartelle e file**, che apre un menu con:

- le **cartelle salvate** (vedi sotto) e, se la cartella aperta non lo è ancora, **Salva «nome»**;
- **Apri cartella…**: lavori direttamente sui file della cartella (Chrome ed Edge);
- **Apri file…**: un singolo documento Markdown;
- **Importa una copia…**: legge una copia della cartella, utile nei browser che non permettono di aprirla in scrittura (Firefox, Safari);
- **Salva cartella altrove…**, solo con una copia importata (vedi sotto).

## Cartelle importate

Una cartella importata è una **copia in memoria**: Itaca non può scrivere nella cartella originale. Puoi leggere, cercare e modificare i documenti, ma **Salva** scarica il singolo `.md` nella cartella Download; allegati, nuove cartelle, rinomina, spostamento ed eliminazione non sono disponibili e l’elenco non si aggiorna da solo. I file trascinati dal computer nell’elenco si aggiungono alla copia (e partono con **Salva cartella altrove…**).

Per portare via tutto il lavoro usa **Cartelle e file › Salva cartella altrove…**:

- in **Chrome ed Edge** scegli dove salvarla: Itaca crea lì la cartella con tutti i file (anche quelli non Markdown, le cartelle vuote, i documenti nuovi e le modifiche non salvate del documento aperto) e da quel momento lavora su di lei come con **Apri cartella**, quindi Salva scrive sul disco;
- in **Firefox e Safari** la voce diventa **Scarica la cartella (ZIP)**: scarica un archivio con lo stesso contenuto, da estrarre dove vuoi; la copia importata resta aperta.

## Cartelle salvate

Se lavori spesso con le stesse cartelle, salvale per riaprirle senza cercarle ogni volta.

- Con una cartella aperta, premi la **stella** accanto al suo nome in cima all’elenco. La stella piena indica che è già salvata; premila di nuovo per toglierla.
- Il menu **Cartelle e file**, in basso nella barra laterale, elenca le cartelle salvate: clic sul nome per aprirla. Passando sopra una voce compaiono **Modifica** (cambia il nome nell’elenco o, con **Cambia cartella…**, la cartella sul disco) e **×**, che la toglie dall’elenco senza toccare i file.
- Il browser può chiedere di nuovo il permesso quando apri una cartella salvata.
- Due cartelle con lo stesso nome in posti diversi si possono salvare entrambe: la seconda compare come «Nome (2)». I nomi nell’elenco devono essere tutti diversi.
- Se una cartella salvata **non risponde** (il browser conserva un riferimento alla cartella che, per esempio dopo un cambio di rete, può rovinarsi), Itaca propone di **sceglierla di nuovo** — la voce salvata viene aggiornata — o di toglierla dall’elenco. Se l’elenco non si riesce a salvare, Itaca trova le voci rovinate e propone di toglierle, conservando le altre.

### Bozze personali

Le **bozze** sono una cartella solo tua, fuori da quelle condivise: quello che scrivi lì non lo vede nessuno finché non lo pubblichi.

- Si attivano in **Impostazioni › File › Bozze personali**: Itaca chiede quale cartella usare (per esempio una cartella `Bozze` nei tuoi Documenti). Non può essere una cartella condivisa né una sua sottocartella. **Cambia…** sceglie un’altra cartella; spegnendo l’interruttore la cartella e i documenti restano sul disco.
- Si aprono da **Cartelle e file › Le mie bozze**. In cima all’elenco compare **solo tu**, per ricordarti dove sei. Dentro funziona tutto come al solito: documenti, cartelle, immagini, ricerca.
- In Le mie bozze i documenti **si salvano da soli** mentre scrivi e quando passi a un altro documento, anche se il salvataggio automatico è spento.
- **Bozza al volo** (**Alt/⌥ + N**, da qualsiasi punto): apre una bozza nuova in Le mie bozze. Prende il nome dalla prima riga e ricorda da dove sei partito: la pillola **↶ Da …** sopra il testo ti riporta alla guida e alla sezione che stavi leggendo. **Alt/⌥ + Maiusc + N** apre una bozza con dentro quello che hai copiato (codice e query restano in un blocco di codice). Una bozza lasciata vuota non viene tenuta.
- **Aggiungi a una guida…** (menu **⋯** del documento, quando sei in Le mie bozze): porta la parte selezionata, o tutta la bozza, in fondo a una sezione di una guida, anche di un’altra cartella. Scegli cartella, guida e sezione (di solito sono già quelle da cui è nata la bozza) e vedi prima cosa esce dalle bozze, immagini e allegati compresi. Le immagini vengono copiate accanto alla guida. Quello che hai aggiunto può sparire dalla bozza (se non resta niente, la bozza va nel cestino di Itaca). Una guida che un’altra persona sta modificando non si tocca; chi l’aveva già letta trova la novità evidenziata.
- **Pubblica…** (menu **⋯** di un file o di una cartella, anche con più elementi selezionati, oppure **⋯ › Pubblica in una cartella…** del documento aperto) mostra cosa esce dalle bozze e sposta il documento in una cartella salvata, nella sottocartella che scegli. Itaca porta con sé le immagini e gli allegati che usa, li mette nella stessa posizione della destinazione (di solito `_allegati`) e riscrive i collegamenti per la nuova posizione. Un collegamento a un documento che esiste solo nella destinazione (per esempio `Toner.md` scritto pensando a dove andrà la bozza) resta com’è e lì funziona.
- Dalle altre cartelle la stessa voce si chiama **In un’altra cartella…**: copia o sposta file e cartelle nelle bozze (per rielaborare un documento con calma) o in un’altra cartella salvata. Se un nome c’è già, Itaca usa «Nome (2)»; un allegato identico già presente non viene copiato due volte.
- **Spostare** è sicuro: Itaca scrive e controlla tutto nella destinazione e solo dopo toglie i file dall’origine; un file cambiato nel frattempo non viene tolto. Un documento che un’altra persona sta modificando non si sposta (si può copiare).

### Cartelle di rete

Itaca funziona anche con le cartelle condivise (`\\server\condivisione`). Se la rete è lenta o cambia (per esempio passando dall’ethernet alla WiFi):

- **Cartelle e file** si apre sempre, e puoi scegliere un’altra cartella anche mentre una è in apertura;
- un file che non risponde entro 30 secondi mostra un avviso invece di bloccare Itaca;
- se salvando la rete è caduta, le modifiche restano in una **Bozza di emergenza** e arrivano nella cartella quando torna (Itaca non scambia la cartella che non risponde per un file eliminato);
- il **Cestino di Itaca**, se la cartella è troppo lenta per leggerlo, lo dice con **Riprova** invece di sembrare vuoto;
- durante un cambio di rete Itaca sospende per qualche secondo le letture automatiche.

## Ricerca nei documenti

La casella **Cerca nei documenti…** in alto nella barra laterale cerca nei nomi, nelle cartelle e nel testo di tutti i documenti della cartella, e tiene l’elenco completo dei risultati mentre li apri uno dopo l’altro. Sotto i documenti, in **Altri file**, compaiono anche PDF, Excel, CSV, immagini e gli altri file il cui nome corrisponde (solo il nome, non il contenuto). Per una ricerca al volo c’è **Ricerca e comandi** (`Ctrl/⌘ + K`, vedi sotto), con gli stessi risultati.

- Non distingue maiuscole e accenti: `perche` trova anche «Perché». Più parole valgono prima di tutto come **frase**, senza virgolette: `motore principale` mostra per primi i documenti che contengono proprio «motore principale» (evidenziato per intero), poi quelli che hanno le due parole sparse; sopra i risultati Itaca dice quanti hanno la frase intera. Con le virgolette decidi tu: `"motore principale" pompa` cerca la frase e la parola, ovunque siano.
- Ogni risultato mostra la sezione in cui si trova (§ titolo), quante volte compare e un estratto. Clic sul risultato per aprirlo sulla prima occorrenza; clic di nuovo per passare alla successiva.
- **I titoli vengono prima**: i documenti e le sezioni il cui titolo corrisponde a quello che cerchi compaiono in cima, poi quelli che hanno le parole solo nel testo. Sotto ogni risultato ci sono fino a due sezioni da cliccare.
- Tastiera: **Invio** apre il primo risultato (sul titolo giusto), **↓/↑** scorrono i risultati, **Esc** torna alla casella o la svuota.
- I file cambiati fuori da Itaca (da un altro programma o da un altro utente) vengono riletti alla ricerca successiva.
- **Indice ricordato**: Itaca ricorda l’indice della ricerca di ogni cartella. Riaprendola rilegge solo i file cambiati, e la cartella è pronta molto prima, soprattutto in rete. Si spegne in **Impostazioni › File › Ricerca**.
- Incollando un **riferimento** (`itaca:…`) il risultato è il documento indicato: vedi **Riferimenti ai documenti**.
- **Stato**: `stato:da-revisionare` trova i documenti con quello stato (scrivendo `stato:` compaiono gli stati con il numero di documenti); si può unire al testo e ai tag. Vedi **Stato del documento**.
- **Tag**: `#stampanti` trova i documenti con quel tag; si può unire al testo (`#stampanti toner`) o ad altri tag (`#stampanti #milano`, servono tutti). I tag con spazi vanno tra virgolette: `#"guasti comuni"`. Scrivendo `#` compaiono i tag esistenti con il numero di documenti; **Tab** completa quello evidenziato. Sotto ogni risultato si vedono i suoi tag. Vedi **Tag**.

### Ricerca e comandi (Ctrl/⌘ + K)

Una finestra in alto da cui raggiungere qualsiasi cosa senza cercare il pulsante. Si apre con **Ctrl/⌘ + K**, con **Cerca…** nella panoramica (o con il pulsante colorato con la lente, a barra laterale aperta), oppure scrivendo `>`, `@` o `?` nella casella vuota della barra laterale.

- **Scrivi e cerchi nei documenti**, come nella barra laterale: frasi, tag, stati, scadenze e riferimenti `itaca:`. Scrivi `#`, `stato:` o `scadenza:` e scegli un suggerimento con **Tab** o **Invio**. Su un risultato, **Invio** apre il documento sul punto trovato, **Maiusc + Invio** porta tutti i risultati nella barra laterale. In **Altri file** compaiono anche PDF, Excel, CSV, immagini e gli altri file della cartella il cui nome corrisponde (solo il nome, non il contenuto): **Invio** li apre come dalla barra laterale, e la ricerca resta aperta: chiudendo l’anteprima di un’immagine si torna ai risultati. Sotto compaiono anche i comandi che corrispondono bene.
- **`>` comandi**: le azioni di Itaca (esporta in PDF o Word, presenta, confronta, nuovo documento, versioni, inserisci tabella o diagramma…) e tutte le **Impostazioni**: `> tema scuro` cambia subito il tema. Le impostazioni hanno lo stesso aspetto che nelle Impostazioni: interruttori da accendere e spegnere, pulsanti a scelta da cliccare nella riga e menu con il valore attuale (Tab o Invio mostrano tutte le scelte). La ricerca resta aperta, così vedi subito il cambio. Bastano le iniziali (`> nd` per Nuovo documento).
- **`@` sezioni**: i titoli del documento aperto; scrivendo, anche quelli degli altri documenti. **Invio** apre il documento già alla sezione.
- **`?` Glossario**: le voci del Glossario e le scorciatoie; **Invio** apre il Glossario su quella voce.
- **Tab** apre le scelte della riga evidenziata: le opzioni di un’impostazione (per esempio **Tema** → Automatico, Chiaro, Scuro) o le sezioni di un documento. **Esc** o **Backspace** tornano indietro.
- A finestra vuota compaiono i documenti e i comandi usati di recente e quelli utili in quel momento (in Lettura, in Modifica, nella panoramica). I comandi che non si possono usare restano grigi e dicono perché.

## Ricerca per significato

Facoltativa: si accende in **Impostazioni › Assistente › Ricerca per significato**. Trova anche i documenti che dicono la stessa cosa con **parole diverse**: «dove rinvio la copia automatica?» trova la guida sul backup.

- I risultati di sempre compaiono subito; sotto, nel gruppo **Per significato**, arrivano gli altri. Il clic apre il documento sul passaggio giusto.
- Funziona nella barra laterale e in `Ctrl/⌘ + K`, anche con `#tag`, `stato:` e `scadenza:`. Tra virgolette cerchi solo la frase esatta.
- La prima volta **Scarica…** prende i file che servono (circa 143 MB, una volta sola) e li tiene nel browser. Con **Salva anche una copia in cartella** puoi metterli in una cartella condivisa: sugli altri computer basta **Ho già i file…**, senza scaricarli di nuovo.
- Poi Itaca legge i documenti mentre lavori e, quando cambi qualcosa, rilegge solo le parti cambiate. L’indice resta nel browser di ogni computer.
- Nessun testo esce dal computer. **Togli** libera lo spazio; spenta, la ricerca funziona come prima.

## Assistente AI

Facoltativo: si accende in **Impostazioni › Assistente › Risposte dall’assistente**. L’assistente (un modello Qwen) lavora **sul tuo computer**: i documenti non vengono mandati a nessun servizio esterno. Serve Chrome o Edge con l’accelerazione grafica (WebGPU): se manca, Itaca lo dice.

- **Profili**: **Leggero** (2B, 1,2 GB) per riscrivere, correggere, tradurre, nomi e tag; **Bilanciato** (4B, 2,6 GB) va bene anche con le schede grafiche integrate; **Qualità** (9B, 5,3 GB) dà le risposte migliori ma vuole una buona scheda grafica. Itaca consiglia quello adatto al computer. In **Gestisci modelli** cambi profilo senza riscaricare quelli tenuti da parte, o liberi spazio. Anche il modello si può salvare in una cartella e riusare con **Ho già il file…**.
- **Scheda grafica**: sotto il modello Itaca mostra quale scheda usa. Su Windows, se è quella integrata (Intel) e il PC ne ha anche una NVIDIA o AMD, apri **Impostazioni di Windows › Sistema › Schermo › Grafica**, scegli **Prestazioni elevate** per il browser e riaprilo: le risposte arrivano molto più in fretta.

### Fare domande

Passa da **Documenti** ad **Assistente** in cima alla barra laterale oppure premi `Alt/⌥ + Maiusc + D`. Dal menu **⋯** della chat puoi spostarla a destra o in una finestra fluttuante. Quando la barra è chiusa puoi usare le stelline in basso. Sopra la casella scegli su cosa si basa: il **documento** aperto (o un altro, con la freccia), tutta la **Cartella**, oppure **Libera**, per chiacchierare d’altro con le sole conoscenze del modello, senza fonti.

Il **globo di puntini** mostra che cosa sta facendo l’assistente: un fascio di luce lo percorre quando cerca, diventa un gorgo quando pensa e onde quando scrive. Si scosta dal mouse, reagisce a quello che scrivi e nella chat vuota si può far girare trascinandolo. Quando non serve si ferma; se la risposta non riesce resta sbiadito. Se nel sistema hai ridotto le animazioni non si muove. Si spegne da **Impostazioni › Assistente › Animazione dell’assistente**.

Con la chat **fluttuante**, il pulsante **–** la riduce al solo globo. L’assistente continua a rispondere e un puntino avvisa quando ha finito. Fai clic sul globo per riaprire la chat, trascinalo per spostarlo.

- **Sulla cartella**: scrivi la domanda nella barra laterale o in `Ctrl/⌘ + K` e premi **Chiedi all’assistente** (`Ctrl/⌘ + Invio`). L’assistente risponde leggendo i passaggi trovati dalla ricerca. Passa il mouse su un **numero** per leggere il passaggio da cui viene la frase; un clic apre il documento in quel punto. **Mostra passaggi** fa leggere anche quelli non citati. Se non trova la risposta, prova una seconda volta con altre parole e scrive quali; se non c’è, lo dice. Con la **Ricerca per significato** accesa trova la guida giusta più spesso.
- **Continuare da una risposta**: **Rielabora** la rende più breve, più semplice o in passaggi, oppure come scrivi tu, e mantiene le fonti. **Approfondisci** aggiunge quello che il modello sa in generale, senza fonti; la domanda dopo torna sui documenti.
- **Controllare una risposta**: le frasi sottolineate a puntini non indicano una fonte; **Da controllare** elenca numeri e sigle che non compaiono nei passaggi letti.
- **Leggere una risposta lunga**. Scegli **⋯ › Vista estesa** sotto la risposta per leggere con più spazio, anche per tabelle e codice. Premi `Esc` o fai clic fuori dalla finestra per tornare alla chat.
- **Conservare una risposta**. Sotto il testo trovi **Inserisci** e **Copia** con le fonti citate. Dal menu **⋯** puoi salvarla come bozza, chiedere di nuovo o vedere i dettagli. Il menu in alto permette di salvare tutta la conversazione in una bozza.
- **Domande sulle immagini**. Apri una foto o uno schema della cartella e premi **Chiedi**. Se serve un file aggiuntivo, puoi scaricarlo dalla chat o da **Impostazioni › Assistente**. L’immagine resta sul computer. Ricontrolla sempre scritte, codici e valori.
- **Su un documento**: `Alt/⌥ + Maiusc + K` o **⋯ › Chiedi a questo documento**. **Solo in questo documento**, nella barra laterale, limita le domande al documento aperto. Se lì la risposta non c’è, **Cerca in tutta la cartella** rifà la domanda a tutti i documenti.
- **Domande su tutto il documento**: con «Di cosa parla?», «Quali sono i passaggi principali?» o «Ci sono avvertenze?» l’assistente legge il documento intero, a parti, e mostra a che punto è. Se è lungo servono alcuni minuti; puoi fermarlo, e le parti già lette non si rileggono. Per le altre domande c’è **⋯ › Leggi tutto e rispondi**.
- **Su Word, PDF, PowerPoint ed Excel**: con **Domande anche sui file** acceso, il menu **⋯** di questi file (e il loro riquadro quando sono incorporati) ha **Chiedi a questo file** e **Riassumi il file**. Nei PDF la fonte apre la pagina citata. Il testo letto resta sul computer e si rilegge solo se il file cambia. Se è spento, nelle domande sulla cartella l’assistente dice quanti file non legge, con **Includili** per aggiungerli.
- **Sul testo selezionato**: in Lettura seleziona del testo e premi le stelline che compaiono lì sotto; in Modifica premi **Chiedi in chat** nella nuvoletta. Il testo resta sopra la casella finché non premi la **×**.
- **Sul codice**: le stelline su un blocco di codice fanno una domanda sul codice o sulla selezione; nel **Confronto affiancato** **Chiedi** spiega le differenze. Il codice non viene eseguito.

### Scrivere e organizzare

- **Scrivere da zero**. In Modifica scegli **Inserisci › Scrivi con l’assistente** oppure scrivi `/` e scegli lo stesso comando. Su una riga vuota puoi usare anche `Alt/⌥ + Maiusc + A`. Scegli Testo, Procedura, Tabella o Script e descrivi cosa ti serve. Controlla la proposta prima di inserirla.
- **Dove va il testo**. Resta dove hai il cursore, anche dentro una nota, una scheda, una citazione o un elenco. Una risposta a elenco diventa altre voci. In un blocco di codice entra solo il codice, con il rientro adattato al punto in cui sei. Se adattarlo potrebbe cambiarne il significato, o la risposta ha più blocchi, il documento resta com’è e puoi copiare il codice. In una cella di tabella entra solo testo semplice; elenchi e testi di più paragrafi vanno sotto la tabella.

- **Riscrivere**: seleziona del testo in Modifica e premi le **stelline** sopra la selezione: **Correggi**, **Più chiaro**, **Più breve**, **Riassumi**, **Traduci**, oppure scrivi tu cosa vuoi («tono amichevole»). La proposta mostra le parole tolte e aggiunte: **Accetta** sostituisce il testo, **Inserisci sotto** lo lascia e aggiunge la proposta, **Rifiuta** (`Esc`) lascia tutto com’è. `Alt/⌥ + Maiusc + A` apre la finestra con tutte le scelte.
- **Riassumere un documento**: **⋯ › Riassumi il documento…**. Il riassunto compare nel pannello **Assistente**; poi puoi averlo in punti, in una frase o per chi non conosce l’argomento, e metterlo in cima al documento. Un documento lungo si legge a pezzi: intanto puoi lavorare, fare domande o chiudere il pannello, e un pulsante in basso dice a che punto è.
- **Nome e tag**: nella finestra **Rinomina** c’è **Suggerisci un nome** (anche per allegati e immagini con delle scritte); accanto ai tag, in Modifica, **Suggerisci** propone tag scelti prima fra quelli già usati nella cartella.

## Testo nelle immagini

Facoltativo: si accende in **Impostazioni › Assistente › Leggi il testo nelle immagini** (circa 21 MB da scaricare una volta). Itaca legge sul computer il testo di immagini, schermate e PDF scansionati, in italiano, inglese e molte altre lingue.

- Nell’anteprima di un’immagine premi **T** (o **⋯ › Testo dell’immagine**): il testo compare accanto all’immagine. Cliccando una riga dell’immagine la trovi nel testo, e viceversa.
- Le parole poco sicure sono tratteggiate: **Righe da controllare** le scorre una per una. **Solo una zona** legge solo il rettangolo che trascini.
- Correggi il testo e copialo, oppure chiedi all’assistente o riassumilo. Con l’assistente acceso, le scansioni nei PDF si possono anche interrogare.

## Scrivere in Markdown

In **Modifica** puoi usare la barra di formattazione oppure scrivere direttamente in Markdown e Material per MkDocs: la sintassi diventa formattazione appena è completa e vedi subito il risultato. Se una conversione non ti serve, `Ctrl/⌘ + Z` la riporta al testo scritto.

- **Inizio riga** (dopo lo spazio): `#` … `######` titoli, `-` `*` `+` elenco puntato, `1.` elenco numerato (anche da un altro numero), `>` citazione, `[]`, `[ ]` / `[x]` casella da spuntare. La riga cambia forma con un breve movimento (**Impostazioni › Documenti › Movimenti morbidi**).
- **Nel testo** (alla chiusura, o al più tardi con lo spazio o la punteggiatura che seguono): `**grassetto**`, `*corsivo*`, `_corsivo_`, `` `codice` ``, `~~barrato~~`, `==evidenziato==`, `^^inserito^^`, `++ctrl+s++` tasti, `H~2~O` pedice, `x^2^` apice, `[testo](indirizzo)`, `![immagine](percorso)`, `[[documento]]`.
- **Blocchi** (con **Invio**): ` ``` ` o ` ```python ` blocco di codice, `---` linea di separazione, `!!! note "Titolo"` / `??? tip` ammonimenti, `=== "Scheda"` schede, `> [!NOTE]` riquadro, `| Nome | Valore |` tabella con intestazione.
- **Invio su una riga vuota** in fondo a citazione, riquadro, ammonimento o sezione espandibile esce dal blocco.
- **Backspace a inizio riga** toglie il segno: una casella torna voce d'elenco, una voce torna paragrafo (o sale di un livello), un titolo torna paragrafo, la prima riga di una citazione ne esce. Unendo due righe (Backspace a inizio riga o `Canc` a fine riga) il testo prende il formato della riga sopra. `Ctrl/⌘ + Z` annulla anche questi passaggi.
- **Ai bordi dei blocchi** (ammonimenti, schede, riquadri, citazioni, sezioni espandibili, note, definizioni) Backspace e `Canc` non uniscono il testo al titolo né alle righe fuori dal blocco: spostano il cursore, e tolgono una riga vuota se c'è. Invio nel titolo di un ammonimento porta al contenuto; con le frecce si esce anche da un blocco in fondo o in cima al documento; un blocco rimasto senza testo si cancella con Backspace. Eliminando una tabella, un blocco di codice o un file incorporato al suo posto resta una riga vuota con il cursore.
- **Tab** e **Maiusc + Tab** in un elenco spostano la voce di un livello più dentro o più fuori.
- **Elenchi e caselle**: i pulsanti dell’elenco puntato, numerato e delle caselle cambiano il tipo di **tutto l’elenco**; lo stesso pulsante lo toglie (in una voce rientrata la fa salire di un livello). Anche «1. » scritto all’inizio di una voce puntata, o «- » su una numerata, cambia il tipo. **Invio** su una voce vuota sale di un livello o esce dall’elenco. Un elenco numerato diviso da un paragrafo continua la numerazione. Nelle caselle il cursore sta sempre nel testo, dopo la casella; in un elenco di sole caselle Backspace sulla casella fa della voce un paragrafo normale.
- **Uscendo dalla riga** (Invio, frecce, clic altrove) quello che è rimasto scritto in Markdown nella riga in cui hai scritto viene convertito (spostarsi soltanto su una riga non la cambia). Se annulli una conversione con `Ctrl/⌘ + Z`, quella riga resta com'è.
- **Suggerimenti**: scrivendo `[[` compare l'elenco dei documenti (con `#` le loro sezioni; scelto un documento compaiono anche le sue sezioni: **Invio** di nuovo collega tutto il documento, oppure scegli una sezione); dentro le parentesi di `[testo](` e `![immagine](` l'elenco dei file e delle immagini della cartella. Frecce per scegliere, **Invio** o **Tab** per inserire, **Esc** per chiudere. Il percorso viene scritto relativo al documento aperto, anche con spazi nel nome.
- **Documenti che non esistono**: un collegamento a un documento mancante è tratteggiato; un clic (in Lettura, o `Ctrl/⌘ + clic` in Modifica) crea il documento nella stessa cartella e lo apre.
- **Chiudi automaticamente** (Impostazioni › Documenti, spento all'inizio): scrivendo `*`, `_`, `` ` ``, `[` o `(` viene aggiunta subito la chiusura e il cursore resta in mezzo; scrivendo la chiusura la si scavalca, e `Backspace` su una coppia vuota la cancella tutta. Uno spazio subito dopo `*` o `` ` `` toglie la chiusura aggiunta (così `* ` a inizio riga resta un elenco), e ` ```js ` o `***` funzionano come senza chiusura automatica. Con del testo selezionato, il segno lo racchiude (anche `=` e `~`; un secondo `*` fa il grassetto) e la formattazione compare appena sposti il cursore.
- **Incolla**: un testo in Markdown (per esempio da un editor di codice) viene mostrato già formattato; **Incolla senza formattazione** lo lascia com'è.
- **Immagini incollate**: Itaca tiene sempre la copia migliore che c’è negli appunti (da Teams o Outlook prima arrivava una miniatura sgranata). Le **schermate** si vedono alla grandezza che avevano sullo schermo, nitide anche su uno schermo Retina o ingrandito, mentre il file resta a piena risoluzione (si spegne in **Impostazioni › Documenti › Schermate nitide**).

**Lettura** serve solo a leggere; **Markdown** mostra e modifica il sorgente, senza anteprima. Si disattiva in **Impostazioni › Documenti › Markdown mentre scrivi**.

## Notifiche

I messaggi (documento salvato, errori, avvisi) compaiono in alto al centro del documento, in una piccola etichetta con un'icona colorata: verde per le operazioni riuscite, ambra per gli avvisi, rossa per gli errori. Se la barra di Lettura/Modifica occupa il centro, l'etichetta si sposta alla sua sinistra (o appena sotto, nelle finestre strette); sopra una finestra aperta compare al centro dello schermo. Scompare da sola dopo qualche secondo, ma resta finché ci tieni sopra il mouse; un clic la chiude subito.

## Novità per te

Nella cartella condivisa vedi subito cosa è cambiato da quando hai letto un documento, come nella posta non letta:

- **Pallino** accanto ai documenti cambiati da quando li hai letti; **nuovo** accanto a quelli arrivati dopo e mai aperti. Una cartella chiusa ha il pallino se dentro c'è qualcosa da vedere.
- **Barra sopra il documento**: aprendolo dice quando l'avevi letto e chi l'ha cambiato. In **Lettura** le parti nuove sono in verde e quelle tolte in rosso; le frecce (o `Alt/⌥ + ↓` e `↑`) passano da una all'altra. **Ho visto** (o `Esc`) chiude la barra.
- **Aperto vuol dire visto.** Per rimettere un documento tra le novità: **⋯ › Segna da vedere**.
- **Tutti insieme**: **Panoramica › Recenti › Da vedere**, oppure `Ctrl/⌘ + K` › «Da vedere». Lì c'è anche **Segna tutto come visto**.
- Le tue modifiche non contano, e alla prima apertura di una cartella non ci sono arretrati.

Per il confronto Itaca tiene il testo che hai letto solo su questo computer. Si spegne in **Impostazioni › Documenti › Lettura › Novità per te** (spegnendola le copie si cancellano).

## Barra di formattazione

Compare in basso quando sei in **Modifica** e tiene in vista i comandi più usati: stile del paragrafo, grassetto, corsivo, sottolineato, colori, allineamento, elenchi, collegamento, immagine, tabella, annulla e ripeti. Gli altri sono in tre menu: **Aa** (barrato, codice, password, stili Material, dimensione del testo), **+ Inserisci** (diagrammi, allegati, memo vocali, registrazione dello schermo, linee, blocchi di codice, riquadri e blocchi Material) e **Tabella** (righe, colonne, allineamento ed elimina), che compare con il cursore in una tabella. Nei menu si va con le frecce, una lettera porta alla voce che comincia così e **Esc** chiude. La **puntina** accanto a una voce (o **Maiusc + Invio**) la fissa nella barra, in fondo a destra prima di **Annulla**; di nuovo la puntina e torna solo nel menu. La barra con tutti i pulsanti, come prima, si sceglie in **Impostazioni › Documenti › Scrittura › Barra di Modifica**.

**Comandi con /**: su una riga nuova, o dopo uno spazio, scrivi `/` e cerca il comando (`/tab`, `/titolo 2`, `/h2`, `/codice`…). Le frecce e **Invio** (o **Tab**) lo scelgono, **Esc** chiude lasciando il testo; in cima ci sono i comandi usati di recente. Sulle righe vuote un suggerimento chiaro lo ricorda. Un solo `Ctrl/⌘ + Z` riporta il testo scritto. Si spegne in **Impostazioni › Documenti › Scrittura**.

In **Modifica**, passando su un titolo, un paragrafo, una voce di elenco o un blocco compare a sinistra la maniglia **⠿**: trascinala per spostarlo, fai clic per selezionarlo. Poi `Alt + ↑/↓` lo sposta, `Ctrl/⌘ + D` lo duplica e `Canc` lo elimina. Per il testo si spegne da **Impostazioni › Documenti › Maniglia su testo ed elenchi**.

Con il cursore in una tabella il menu **Tabella** aggiunge o elimina righe e colonne e ne cambia l’allineamento; **Blocchi** contiene riquadro, sezione espandibile e i blocchi Material for MkDocs. Con il cursore in una voce di elenco, il blocco va dentro la voce, sotto il suo testo, e l’elenco non si spezza. Il pulsante **Linea di separazione** inserisce una riga orizzontale (`---`) dopo il paragrafo in cui si trova il cursore. I titoli non hanno più una linea automatica sopra: le separazioni le metti tu dove servono. La freccina accanto ad **A** apre i **colori del testo**: quelli classici già pronti (il primo, barrato, toglie il colore dal testo selezionato) e **I miei colori**: con **+** ne crei uno nuovo nella tavolozza stessa (quadrato, tonalità o codice come `#1A56C4`) e resta salvato; **A** colora con l’ultimo colore usato. Accanto c’è l’**evidenziatore**: evidenzia il testo selezionato con l’ultimo colore usato, e la sua freccina apre la stessa tavolozza con i colori dell’evidenziatore (pronti, **I miei colori** e **+**). Il giallo è l’evidenziato di MkDocs (`==testo==`), gli altri sono sfondi semitrasparenti, leggibili anche con il tema scuro; il primo, barrato, toglie l’evidenziatore. Copiando e incollando dentro Itaca colori ed evidenziatore restano. Il pulsante **Blocco di codice** trasforma il testo selezionato in codice anche dentro una citazione, un riquadro o una voce d’elenco (il codice resta nella voce), e un solo `Ctrl/⌘ + Z` lo riporta al testo. Il pulsante **Casella da spuntare** aggiunge o toglie la casella sulla riga: fuori da una tabella crea una voce di elenco con la casella (`- [ ]`), in una cella di tabella mette la casella nella cella. Sugli schermi stretti la barra è una sola riga che scorre in orizzontale, con il bordo sfumato dove ci sono altri comandi.

## Collegamenti

In **Lettura**, passando sopra un collegamento a un documento ne vedi l’anteprima; un clic lo apre.

In **Modifica** un clic su un collegamento apre subito il riquadro per modificarlo (per aprirlo: `Ctrl/⌘ + clic` oppure il pulsante **Apri** del riquadro). Il pulsante 🔗 della barra di formattazione apre lo stesso riquadro per un nuovo collegamento, o per quello in cui si trova il cursore.

- Una sola casella: mentre scrivi compaiono i **suggerimenti** tra **tutti i file** della cartella (documenti, PDF, immagini, video, fogli di calcolo…), con l’icona del tipo e la cartella. `↑ ↓` per scegliere; **Invio** (o un clic) **scrive** il suggerimento nella casella e, per un documento, ne elenca subito le **sezioni**; un altro **Invio** (o **Inserisci**) crea il collegamento. Così puoi scegliere il documento e poi aggiungere `#` e la sezione senza riaprire il riquadro.
- Puoi anche incollare un **indirizzo web** (`https://…`, `www.…`, un indirizzo e-mail), scrivere un percorso o `[[Documento]]`.
- Per collegare una **sezione**: `#` seguito dal titolo per il documento aperto (`#installazione`), oppure nome del documento, `#` e titolo (`procedure#uso`).
- Inserendo o modificando un collegamento la pagina resta dove sei.
- **Testo** è il testo del collegamento: se lo lasci vuoto si usa il nome del file.
- **Rimuovi** toglie il collegamento lasciando il testo (`Ctrl/⌘ + Z` lo ripristina).
- **Esc**, **Annulla** o un **clic fuori dal riquadro** chiudono senza cambiare nulla.

**Collegamento o immagine?** Il pulsante 🔗 crea un **collegamento** (anche a un'immagine: nel testo resta una parola cliccabile). Il pulsante **Immagine** apre lo stesso riquadro ma per **mostrare** l'immagine nel documento: la ricerca elenca solo le immagini della cartella (senza ricerca, prima quelle vicine al documento), accetta l'indirizzo di un'immagine sul web e in fondo ha **Scegli un'immagine dal computer…** (copiata in `_allegati` al salvataggio). La casella **Descrizione** è il testo alternativo; se la lasci vuota vale il nome del file.

### Percorsi di rete

I percorsi delle cartelle condivise si scrivono così come sono, `\\server\condivisa\progetto`, oppure tra `< >` se contengono spazi (`<\\server\Progetti 2024\Impianto>`); vanno bene anche gli indirizzi `file://…`. Itaca li mostra con l’icona della rete e in **Lettura** un clic **copia il percorso** (in **Modifica** `Ctrl/⌘ + clic`; un doppio clic lo modifica): il browser non apre le cartelle di rete da una pagina, ma incollato in Esplora file o nel Finder il percorso ci porta subito.

- **Incollando** un percorso di rete (anche tra virgolette, come lo copia Esplora file) diventa subito un percorso cliccabile; scrivendolo a mano si converte alla chiusura di `>` o lasciando la riga.
- Nel riquadro dei **collegamenti** puoi scrivere `\\server\cartella` o `C:\cartella`: il collegamento diventa `file://…` e anche lui, cliccato, copia il percorso.
- Nel sito esportato restano collegamenti `file://`.

## Video

Incollando nel documento l’indirizzo di un video (**YouTube**, **Vimeo**, **Dailymotion**, **Loom**, **Twitch**, **TikTok** o un file `.mp4`, `.webm`, `.mov`…) Itaca inserisce un collegamento con un testo leggibile, ad esempio «▶ Video su YouTube», invece dell’indirizzo per intero; se prima selezioni del testo, il collegamento va su quel testo. Il video si apre con un clic in **Lettura** (o `Ctrl/⌘ + clic` in **Modifica**). Il testo si cambia come per ogni collegamento.

Itaca è aperta come file (`file://`): da lì i lettori di YouTube e degli altri servizi rifiutano di essere mostrati dentro la pagina, perciò i video di questi siti restano collegamenti. I **file** video e audio invece (scaricati nella cartella o indirizzi web che finiscono in `.mp4`, `.mp3`…) si guardano e si ascoltano dentro il documento: vedi [Video e audio incorporati](#video-e-audio-incorporati).

## Allegati

Oltre alle immagini puoi inserire file di qualsiasi tipo (PDF, Word, Excel, archivi…): **incollali** dopo averli copiati dal Finder o da Esplora risorse, **trascinali** dal computer o dall’elenco dei file, oppure usa il pulsante 📎 della barra di formattazione. Al salvataggio il file viene copiato in `_allegati` (se il nome è già usato diventa «Nome (2).pdf»).

Dove lo lasci decide come compare, per tutti i tipi di file:

- **Tra due righe** (paragrafi, titoli, elenchi, tabelle) **o su una riga vuota**: il file entra subito in **anteprima**. Un’immagine si vede, PDF, Word, Excel, PowerPoint e testo diventano un [riquadro incorporato](#pdf-incorporati), video e audio un [lettore](#video-e-audio-incorporati), gli altri file una [scheda](#schede-dei-file). Mentre trascini, una **linea** indica dove andrà.
- **Dentro il testo** (una frase, un titolo, una voce di elenco o di attività, una cella): diventa un **collegamento** con il nome del file; un cursore lampeggiante indica il punto, e a metà di una parola, di un numero (`12,5`), di un percorso (`A/B`) o di un codice il collegamento va in fondo a tutta la sequenza, senza spezzarla. Dopo il collegamento si scrive di nuovo testo normale.

Sotto il collegamento compare la scelta **Collegamento** (resta com’è) o la sua anteprima: **Incorpora**, **Lettore**, **Immagine** o **Anteprima**. In una voce di elenco l’anteprima resta dentro la voce, sotto il suo testo, e l’elenco non si spezza; in una tabella va sotto la tabella; in un paragrafo o in un titolo va sotto la riga. Un tasto o un clic altrove chiudono la scelta lasciando il collegamento; la stessa trasformazione si fa dopo con il pulsante del riquadro del collegamento. Se il collegamento è solo il nome del file lascia il posto all’anteprima; se ha parole sue (per esempio «vedi il manuale completo») resta nella frase e l’anteprima va sotto. Incollando un file o con 📎 vale il cursore: su una riga vuota anteprima, nel testo collegamento.

Aprendo il collegamento (clic in **Lettura**, **Apri** nel riquadro del collegamento in **Modifica**) PDF, testi, audio e video si aprono in una nuova scheda; per gli altri file Itaca chiede prima conferma e li scarica solo con **Scarica**.

### PDF incorporati

I **PDF** si possono leggere direttamente dentro il documento: un PDF incollato, trascinato (dal computer o dall’elenco dei file) o scelto con 📎 su una riga vuota, o tra due righe, compare come un riquadro con il visualizzatore del browser (pagine, zoom, rotazione, scarica, stampa) e, in alto, il titolo e il pulsante **Apri**, che apre il PDF in una nuova scheda.

Trascinando un PDF tra due righe una **linea** indica dove verrà inserito; dentro il testo un cursore lampeggiante indica il punto del collegamento (vedi [Allegati](#allegati)).

Il PDF si comporta come un blocco unico: **Backspace** dalla riga sotto (o **Canc** da quella sopra) e le frecce lo **selezionano** (contorno colorato), e una riga vuota accanto viene tolta; solo un secondo Backspace/Canc lo elimina (`Ctrl/⌘ + Z` lo rimette). Con il PDF selezionato **Invio** o la scrittura proseguono nella riga sotto; anche un clic sul titolo lo seleziona. Se ci sono più riquadri uno dopo l'altro (PDF, schede delle pagine web, lettori), le frecce passano dall'uno all'altro senza aggiungere righe vuote in mezzo; una riga creata solo per il cursore sparisce se la lasci vuota.

In **Modifica** c’è anche **Collegamento**, che riporta il PDF a un semplice collegamento; al contrario, il riquadro di un collegamento a un PDF ha il pulsante **Incorpora**. Il riquadro si può allungare o accorciare trascinando l’angolo in basso a destra.

Nel Markdown un PDF incorporato è un’immagine che punta a un PDF, **da sola su una riga** (si può scrivere anche a mano, si trasforma appena chiudi la parentesi):

```markdown
![Manuale d’uso](_allegati/manuale.pdf)
![Manuale d’uso](_allegati/manuale.pdf#page=3)
![[manuale.pdf]]
```

`#page=3` apre il PDF alla pagina indicata, anche in un collegamento: in Modifica scrivi il numero nella casella **Pagina** del collegamento, o premi **Pagina** nel riquadro del PDF. Nel PDF esportato compare solo il titolo; nel sito HTML esportato il PDF resta incorporato, con il link Apri.

**Da PDF a Markdown.** Un PDF si può trasformare in testo modificabile in due modi: in **Modifica**, il pulsante **Nel documento** del riquadro mette il contenuto del PDF al posto del riquadro (`Ctrl/⌘ + Z` lo riporta); dal menu ⋯ di un `.pdf` nell’elenco, **Converti in Markdown** crea un documento nuovo accanto al file (se il PDF sta in `_allegati`, nella cartella sopra) e lo apre. Il PDF resta dov’è.

Itaca ricostruisce **titoli** con i loro livelli, **paragrafi** (anche quelli spezzati tra due pagine, con le parole sillabate a fine riga ricucite), **elenchi** puntati e numerati con i sottolivelli, **tabelle**, **blocchi di codice**, **grassetto**, *corsivo*, apici, **collegamenti** e **immagini** (in `_allegati/<nome del PDF>/`, alla larghezza che avevano). Intestazioni, piè di pagina, numeri di pagina e sommario restano fuori. I PDF esportati da Word, LibreOffice, Chrome e simili contengono la loro struttura («tag»): in quel caso il risultato è il più fedele, con il testo alternativo delle immagini. Negli altri PDF Itaca guarda caratteri, posizioni e allineamenti (anche le pagine a due colonne). Le pagine scansionate, che non contengono testo, diventano immagini; con «Leggi il testo nelle immagini» acceso (Impostazioni › File) diventano invece testo, letto con il riconoscimento del testo (OCR); una scansione incollata in una pagina con poco testo resta come immagine, con il testo letto sotto. Conviene confrontare il testo con il PDF, soprattutto numeri e codici. Un PDF protetto chiede la password, che non viene ricordata.

Per leggere i PDF Itaca usa [pdf.js](https://mozilla.github.io/pdf.js/) di Mozilla, scaricato solo la prima volta che serve (serve la connessione; il file di Itaca non cresce). La conversione mostra a che pagina è arrivata e si ferma con **Annulla** o `Esc`.

### Documenti Word incorporati

Allo stesso modo si possono incorporare i **documenti Word** (`.docx` e `.doc` di Word 97–2003): incollati, trascinati o scelti con 📎 (tra due righe o su una riga vuota) compaiono in un riquadro con un’anteprima in modalità **Pagine**, con l’impaginazione del documento. **Lettura** fa andare a capo il testo seguendo la larghezza del riquadro; Itaca ricorda la scelta per ogni file. Usa **Indice** per scegliere un titolo, sfogliare le miniature in **Pagine** o leggere un estratto di ogni corrispondenza in **Risultati**; trascinando il suo bordo lo allarghi o lo stringi. In basso puoi scrivere un numero di pagina e premere **Invio** oppure scegliere **Affianca** per vedere due pagine insieme. Con **Pagine** puoi controllare l’impaginazione; lo zoom è in basso a destra, come in Word: un cursore con − e +, e un clic sulla percentuale adatta le pagine alla finestra. Frecce e riquadri disegnati su una schermata restano sul punto che indicano, e le immagini ancorate stanno alla distanza che hanno in Word. Itaca tiene conto delle interruzioni salvate da Word. Per una copia fedele alla stampa usa il PDF. In alto ci sono **Apri** (l’anteprima in una nuova scheda), **Scarica** (il file originale, per aprirlo con Word) e, in Modifica, **Collegamento**. Anche un semplice collegamento a un `.docx` o `.doc`, o un clic sul file nell’elenco, apre l’anteprima in una nuova scheda, con in alto il pulsante **Scarica**. Cursore, selezione, trascinamento e **Incorpora** funzionano come per i PDF.

```markdown
![Relazione annuale](_allegati/relazione.docx)
![[relazione.docx]]
![Verbale](_allegati/verbale.doc)
```

**Word 97–2003**. Itaca prepara l’anteprima dei `.doc` in memoria con [Zrimo DOC-only](https://github.com/bnku/zrimo/tree/fd38b2a1f4d759659174795085c81919acfa9120), senza modificare il file. I collegamenti web e gli indirizzi email riconosciuti sono cliccabili. Alcune immagini PNG e JPEG flottanti compaiono accanto al paragrafo di riferimento. Se uno stile o un commento impedisce l’apertura, Itaca prova a recuperare il documento in memoria. Alcuni contenuti possono mancare. La conversione ha un limite di 64 MiB e 15 secondi. Se il documento è protetto da password o non si apre, usa **Scarica** per ottenere l’originale. **Nel documento** per Word è disponibile solo per i `.docx`.

**Da Word a Markdown.** Come per i PDF, **Nel documento** (in Modifica) o **Converti in Markdown** (menu ⋯ di un `.docx` nell’elenco) trasformano il Word in testo modificabile: titoli, paragrafi, elenchi puntati e numerati con i loro livelli, tabelle, collegamenti, note e immagini (in `_allegati/<nome del Word>/`, alla larghezza che avevano, poi ridimensionabili con la maniglia). Le forme disegnate sopra un’immagine (frecce, riquadri, linee, scritte, fumetti e inchiostro) entrano nell’immagine convertita, nella posizione che avevano.

In **Lettura** le tabelle larghe si restringono per quanto possibile mantenendo le proporzioni delle colonne. In **Pagine** ritrovano la larghezza del documento. Itaca usa i caratteri del file quando disponibili e prova caratteri simili se mancano.

Gli elenchi numerati su più livelli possono combinare numeri romani, lettere e cifre. L’anteprima mostra anche forme semplici e caselle di testo. I campi del numero di pagina, del totale delle pagine e dei rimandi ai segnalibri seguono le pagine ricostruite da Itaca. La numerazione può differire in particolare nei documenti con più sezioni.

**Cerca in Word ed Excel**. Fai clic nell’anteprima e premi **Ctrl/⌘ + F**. Con il pulsante delle opzioni accanto alla ricerca puoi distinguere le maiuscole o cercare solo parole intere. **Invio** passa al risultato successivo e **Maiusc + Invio** torna a quello precedente.

**Immagini e grafici in Word ed Excel**. Fai clic sull’immagine o sul grafico per ingrandirlo, oppure raggiungilo con **Tab** e premi **Invio**. Usa **+** e **−** o la rotellina con **Ctrl/⌘**. Un doppio clic alterna la dimensione originale e la vista adattata alla finestra. Trascina per spostarti. Con **Copia** o **Ctrl/⌘ + C** copi l’immagine intera a prescindere dallo zoom. Con **Esc** torni al documento. Itaca ricostruisce i grafici semplici a barre, colonne, linee e torta dai dati salvati. In Excel può anche leggere un intervallo del foglio se manca la serie nel grafico. Scala, colori e posizione possono variare. I grafici combinati, in pila o senza dati utilizzabili possono mancare.

Nelle anteprime Word ed Excel premi **ⓘ Dettagli dell’anteprima** per vedere i conteggi e gli eventuali avvisi, ad esempio per commenti Word o regole di formattazione condizionale Excel. All’apertura del pannello Itaca controlla un campione del testo visibile e segnala i caratteri che sembrano sostituiti. Il controllo è indicativo.

Per Word ed Excel, Itaca ricorda in questo browser la posizione e lo zoom degli ultimi 40 file consultati, finché il contenuto resta uguale. Per Excel ricorda anche il foglio aperto. Per Word conserva la modalità di lettura e la scelta dell’indice laterale. Le impostazioni si salvano mentre Itaca è aperta.

L’anteprima è in sola lettura e preparata da Itaca, senza Word né Internet: caratteri non installati, caselle di testo, forme, revisioni e commenti possono apparire semplificati e le pagine non sempre si interrompono come in Word. Nel PDF esportato compare solo il titolo; nel sito HTML esportato il riquadro ha il link **Scarica**.

### Fogli Excel e presentazioni PowerPoint incorporati

Nello stesso modo si incorporano i **fogli Excel** (`.xls`, `.xlsx`, `.xlsm`) e le **presentazioni PowerPoint** (`.pptx`), con gli stessi pulsanti **Apri**, **Scarica** e **Collegamento**; un clic sul file nell’elenco apre l’anteprima in una nuova scheda.

```markdown
![Budget 2026](_allegati/budget.xlsx)
![Riunione di reparto](_allegati/riunione.pptx)
```

- **Excel 97–2003** (`.xls`). Puoi cambiare foglio, cercare e copiare i valori salvati, con formati numerici, date e celle unite. Se una formula ha un risultato vuoto o assente, la cella resta vuota. Selezionala per leggere la formula. Vedi anche caratteri, colori, bordi, allineamenti, testo a capo e immagini PNG e JPEG. Itaca riproduce grafici semplici a colonne, barre, linee e torta e la formattazione condizionale basata su confronti numerici. Forme, immagini vettoriali, grafici combinati o in pila e regole con formule possono mancare. Premi **ⓘ** per controllare i dettagli.
- **Excel** (`.xlsx`, `.xlsm`). Le schede in basso cambiano foglio. Itaca mostra i numeri formattati, le celle unite, i collegamenti, i colori fissi, i caratteri, gli allineamenti, i rientri, i bordi e il testo a capo. I formati numerici e le date standard usano le convenzioni italiane. Per alcune tabelle strutturate sono visibili anche l’intestazione e le bande alternate. Con **Colori originali** accanto allo zoom puoi usare lo sfondo bianco anche nel tema scuro. Passa sulla cella per vedere formula e commenti. Il **punto interrogativo** indica una formula senza risultato salvato. Itaca non ricalcola le formule.
  - **Barra delle formule**. Seleziona una cella per leggere la formula o il contenuto nella barra **ƒx**. La freccia espande il testo. Il pulsante di copia nella barra prende la formula, mentre **Copia** in alto prende i valori della selezione.
  - **Filtri**. Scegli una colonna e un criterio, poi premi **Applica**. Puoi aggiungere un filtro su un’altra colonna, ordinare i dati e scegliere quante righe iniziali lasciare ferme. Con **0** includi anche la prima riga. Le celle unite in verticale devono restare fuori dalle righe da riordinare o filtrare.
  - Durante il filtro o l’ordinamento i numeri di riga restano quelli originali. Selezione, ricerca, copia e statistiche seguono le righe visibili nell’ordine mostrato. Le immagini e i grafici restano nascosti. **Ripristina** torna alla vista originale. I filtri valgono solo per l’anteprima aperta e non modificano il file.
  - **Formattazione condizionale**. Itaca mostra confronti con soglie numeriche, valori unici e duplicati, scale di colore, barre dati e alcuni indicatori a tre livelli. I simboli e le barre possono apparire semplificati. Le regole con formule complesse o con dati insufficienti possono restare escluse. Premi **ⓘ** per controllare i dettagli.
  - Le righe e le colonne bloccate nel file restano visibili finché lo spazio lo permette. Puoi regolare lo zoom dal 50% al 200%.
  - Seleziona più celle per vedere il conteggio delle celle compilate, la somma e la media. Somma e media usano i valori numerici salvati, compresi gli zeri. Le formule senza risultato sono escluse dal calcolo.
  - **Cerca nel foglio** trova valori e formule. Premi **Invio** per il risultato successivo o **Maiusc + Invio** per il precedente.
  - Scrivi `B3` e premi **Vai** per raggiungere una cella. Per copiare un intervallo scrivi `B3:D12` oppure trascina sulle celle, poi premi **Copia**. I valori sono separati da tabulazioni. Righe e colonne nascoste sono escluse.
  - Ricerca e copia riguardano la parte caricata. Nel riquadro sono disponibili fino a 2.000 righe, 120 colonne e 80.000 celle per foglio. Con **Apri** si arriva a 20.000 righe, 300 colonne e 600.000 celle.
- **PowerPoint**: le diapositive una sotto l’altra, numerate, con sfondi e colori del tema, titoli ed elenchi, immagini, forme, frecce, tabelle e SmartArt. Grafici, oggetti incorporati, animazioni e video non si vedono (un riquadro lo dice); caratteri e posizioni possono differire un po’ da PowerPoint.

Le anteprime sono in sola lettura e preparate da Itaca, senza Office né Internet. I vecchi file **.ppt** restano un collegamento.

### File di testo incorporati

Anche i **file di testo** si possono incorporare: `.txt`, `.log`, `.csv`, `.tsv`, `.json`, `.xml`, `.yaml`, `.toml`, `.ini`, `.sql` e i file di codice (`.py`, `.js`, `.sh`, `.html`, `.css`…). Incollati, trascinati o scelti con 📎 (tra due righe o su una riga vuota) diventano un riquadro con il contenuto: numeri di riga e colori della sintassi per codice e log, testo a capo per i `.txt`, una **tabella** per CSV e TSV, JSON su una sola riga mostrato indentato. Il riquadro è alto quanto il contenuto (fino a un massimo) e segue il tema chiaro o scuro.

**CSV e TSV** si consultano con la stessa griglia di Excel. Cerca un valore con **Ctrl/⌘ + F**, vai a una cella o scrivi un intervallo come `B2:D8` e premi **Copia**. Con **Filtri** puoi ordinare le righe o combinare più condizioni. I codici conservano gli zeri iniziali e le formule restano testo.

Itaca riconosce virgola, punto e virgola, tabulazione e barra verticale. Se le colonne sono sfalsate, scegli il separatore sopra la tabella. **Intestazione** tiene ferma la prima riga ed evita di ordinarla insieme ai dati. Le scelte riguardano solo l’anteprima. Premi **ⓘ** per controllare la codifica e le righe irregolari. Se compare **Anteprima parziale**, usa **Apri** per caricare più dati o **Scarica** per ottenere il file completo.

Come per Word ci sono **Apri** (anteprima in una nuova scheda, con **Scarica** in alto), **Scarica** e, in Modifica, **Collegamento**. Anche un clic sul file nell’elenco o su un collegamento apre l’anteprima. Dei file molto grandi il riquadro mostra solo l’inizio.

Per **SVG** e **HTML** in alto c’è anche la scelta **Anteprima / Codice**: l’anteprima mostra l’immagine o la pagina come appare, il codice il sorgente con i colori della sintassi (la scelta vale anche per Apri). La pagina HTML viene mostrata isolata: i suoi script funzionano, ma non possono leggere Itaca né i tuoi documenti; fogli di stile e immagini che la pagina prende da altri file della cartella non vengono caricati.

```markdown
![Configurazione](_allegati/config.yaml)
![[registro.log]]
```

**Modificare il file.** In Modifica il pulsante **Modifica** del riquadro apre il contenuto del file in una finestra con i numeri di riga (`Tab` rientra come il resto del file, `Ctrl/⌘ + Invio` o `Ctrl/⌘ + S` applica). Le modifiche si vedono subito nel riquadro ma il file viene **scritto quando salvi il documento**, come il resto delle modifiche: fino ad allora il documento risulta modificato e **Non salvare** le scarta. `Ctrl/⌘ + Z` nel documento riporta il riquadro alla versione di prima (`Ctrl/⌘ + Maiusc + Z` la rifà); se annulli dopo aver salvato e salvi di nuovo, il file torna com’era. Itaca conserva **codifica** (UTF-8, con o senza BOM, oppure Windows-1252 «ANSI», comune negli script di Windows e di iFix) e **fine riga** (CRLF di Windows o LF) del file; se scrivi caratteri che la codifica ANSI non ha, chiede se salvare il file in UTF-8. Se nel frattempo un altro programma ha cambiato il file, prima di sovrascriverlo chiede conferma. Serve la cartella di lavoro aperta con il permesso di scrittura.

**Nel documento.** Il pulsante **Nel documento** porta il contenuto dentro il documento, senza più collegamento al file: diventa un **blocco di codice** con il linguaggio giusto e il nome del file come titolo; un CSV o TSV può diventare una **tabella** (ordinabile e filtrabile in Lettura) o restare testo. Per la tabella si sceglie se **la prima riga contiene i titoli delle colonne**: Itaca lo propone da sé guardando la prima riga (celle tutte piene, nomi diversi, nessun numero); se non la spunti anche la prima riga è un dato e le colonne si chiamano «Colonna 1», «Colonna 2» e così via. Il file resta nella cartella; `Ctrl/⌘ + Z` riporta il riquadro. Se il file aveva modifiche non ancora salvate, nel documento finisce la versione modificata e il file non viene toccato.

In Modifica, nei riquadri stretti, i pulsanti mostrano solo l’icona (il nome compare passandoci sopra).

### Video e audio incorporati

I **video** (`.mp4`, `.mov`, `.m4v`, `.webm`, `.mkv`, `.ogv`) si guardano dentro il documento con il lettore del browser: riproduzione, volume, velocità, schermo intero. I file **audio** (`.mp3`, `.wav`, `.m4a`, `.aac`, `.ogg`, `.opus`, `.flac`) hanno un lettore di Itaca con la **forma d’onda** del file: clic o trascinamento sulla forma d’onda per spostarsi, frecce `←/→` per 5 secondi avanti o indietro, `Spazio` per avviare o fermare, il pulsante **1×** cambia la velocità (1,25×, 1,5×, 2×, 0,75×). Suona un lettore alla volta: avviandone uno, gli altri si fermano.

**Il lettore di Itaca.** Un audio avviato continua a suonare anche se apri un altro documento: compare il lettore di Itaca, piccolo, con titolo, documento di provenienza (un clic ci riporta), forma d’onda, tempi e **×** per fermare e chiuderlo. In **Impostazioni › Aspetto › Lettore audio** si sceglie come appare:

- **Nella barra** (predefinito): nella barra laterale, sopra **Cartelle e file**. Se la barra laterale è nascosta passa nell’angolo.
- **Fluttuante**: sopra al documento, si trascina dove vuoi dalla maniglia a puntini; Itaca ricorda la posizione.
- **Nell’angolo**: in basso a destra; con la freccia si riduce a un piccolo disco (l’anello mostra l’avanzamento, le barrette si muovono mentre suona) e un clic lo riapre.
- **Spento**: nessun lettore, l’audio si ferma quando cambi documento (una radio resta comunque nell’angolo).

I tasti multimediali della tastiera (play/pausa) comandano il lettore. Il lettore distingue a colpo d’occhio un **file** (forma d’onda, tempi, velocità) da una **radio in diretta** (logo della stazione, etichetta rossa **LIVE**, da quanto ascolti).

### Appunti a tempo e memo vocali

**Appunti a tempo.** Un elenco subito sotto un video o un audio, con il minuto all’inizio di ogni voce (`- 1:23 Punto chiave`): in Itaca il minuto si clicca e il video va lì; mentre scorre, l’appunto del momento è evidenziato e compare in una scheda sotto il video, e una **linea del tempo** mostra dove stanno gli appunti (passaci sopra per leggerli, clic per andarci). In **Modifica** il pulsante **Appunto** scrive il minuto attuale e mette in pausa; **Invio** in fondo a un appunto ne crea uno nuovo con il minuto. A **schermo intero** (doppio clic sul video) gli appunti stanno a lato oppure come **post-it** sopra il video, e si scrivono senza uscire (`N`). Nel file resta un normale elenco: MkDocs lo mostra come tale.

**Memo vocali.** In Modifica il microfono nella barra (`Ctrl/⌘ + Maiusc + M`) registra un memo con la forma d’onda dal vivo; puoi continuare a scrivere, mettere in pausa, riascoltare e dargli un nome. **Inserisci** lo mette nel documento come audio incorporato (il file va in `_allegati` al salvataggio). La prima volta il browser chiede il permesso del microfono.

**Registrazione dello schermo.** **Registra › Registra lo schermo** nella barra in basso (o `Alt/⌥ + Maiusc + R`) registra una finestra, una scheda o lo schermo intero, con la voce dal microfono e, dove il sistema lo permette, l’audio del computer. Qualità **Leggera** (720p), **Normale** (1080p) o **Alta**. Mentre registri resta solo un pallino rosso con il tempo nella barra in basso, fuori dal video; un clic mostra i comandi (pausa, microfono, fine). Lo stesso vale per i memo vocali. Alla fine **Inserisci** mette il video nel documento (serve Modifica), **Salva in Registrazioni** lo salva nella cartella `Registrazioni` della cartella di lavoro: si può registrare anche senza documenti aperti. Le registrazioni salvate non vanno mai nel cestino da sole.

**Volume.** L’altoparlante in fondo al lettore apre il volume di Itaca (indipendente da quello del computer, con passi più fini in basso; trascina o fai clic sulle barrette, rotella del mouse, `M` = muto). Per le radio il volume è ricordato **stazione per stazione**; **Impostazioni › Audio e radio** permette di dimenticarli. Per le stazioni che lo trasmettono, il lettore mostra anche il **brano in onda**.

### Radio online

Il pulsante **Radio** nella barra in basso apre l’elenco delle stazioni in diretta di tutto il mondo, da [radio-browser.info](https://www.radio-browser.info/): un archivio libero, senza registrazione. Serve la connessione a internet; funziona anche con Itaca aperta come file.

- **Cerca**: scrivi il nome della stazione e filtra per **genere** e **paese** (insieme). Senza ricerca compaiono le più ascoltate; **Altre stazioni** carica le successive.
- **A caso**: con un genere scelto, ascolta una stazione a caso di quel genere (e di quel paese, se scelto). Mentre suona, il pulsante con le frecce incrociate nel lettore passa a un’altra stazione dello stesso genere; anche il tasto «traccia successiva» della tastiera.
- **Preferite**: la stella accanto a una stazione (o nel lettore) la mette tra le preferite. **Recenti**: le ultime stazioni ascoltate, con **Svuota**.
- Un clic sulla stazione la ascolta, un altro la ferma. Il lettore di Itaca mostra la diretta come per i file audio e continua a suonare cambiando documento; un clic sul nome della stazione apre il suo sito.

Fermare una diretta la stacca: riprendendo, si ascolta quello che va in onda in quel momento. Se una stazione cambia indirizzo, Itaca usa quello nuovo da sola; se non risponde o trasmette in un formato che il browser non sa riprodurre, un messaggio lo dice e la stazione è segnata come **Non raggiungibile**. Preferite e recenti restano nel browser. Per nascondere il pulsante: **Impostazioni › Aspetto › Radio online**.

Anche gli **indirizzi web** di file audio e video (`https://…/intervista.mp3`) funzionano: incollati su una riga vuota propongono **Collegamento** o **Lettore**. Le pagine di YouTube e simili restano collegamenti (vedi [Video](#video)).

```markdown
![Presentazione del progetto](_allegati/presentazione.mp4)
![Intervista](_allegati/intervista.mp3)
![Podcast](https://esempio.it/puntata-12.mp3)
![Dal minuto 1:30](_allegati/lezione.mp4#t=90)
```

Il browser legge i formati più diffusi; un `.mkv` si vede se il video è H.264, VP9 o AV1 (i casi più comuni). Formati come `.avi`, `.wmv`, `.wma`, `.aiff` o codifiche rare il browser non li sa riprodurre: il riquadro lo dice e **Scarica** porta il file su un programma che li legge. **Apri** mostra il video in una nuova scheda (l’audio non ne ha bisogno: c’è il lettore); cursore, selezione, trascinamento e **Collegamento** funzionano come per i PDF. Nel PDF esportato compare solo il titolo, nel sito HTML esportato il lettore resta.

### Schede dei file

Un file che Itaca non mostra dentro il documento (**archivi ZIP**, vecchi .ppt, programmi…) può comparire come **scheda**: icona del tipo con l’estensione, titolo, tipo e dimensione del file. Per gli **ZIP** la scheda dice anche quanti file contiene e il pulsante **Contenuto** (in Lettura basta un clic sulla scheda) mostra l’elenco dei file dell’archivio con cartelle e dimensioni, senza estrarlo. **Scarica** scarica il file, **Apri** lo apre nel browser se sa mostrarlo, in Modifica **Collegamento** torna al semplice link.

```markdown
[Materiale del corso](_allegati/materiale.zip){ .card }
[Budget 2026](../Finanza/budget.xlsx){ .card }
```

È la stessa sintassi delle schede delle pagine web, con il percorso di un file al posto dell’indirizzo. In MkDocs la riga resta un normale collegamento.

### Scheda di un confronto

Due file di testo da soli su una riga, con `↔` in mezzo e `{ .confronto }` alla fine, diventano una scheda che li apre nel [Confronto affiancato](#confronto-affiancato). In Modifica, **Modifica** cambia i due file. Se un file non c’è più, la scheda dice quale. Quando rinomini un file da Itaca cambia anche il nome nella scheda, a meno che tu non l’abbia sostituito con un testo tuo (per esempio `[Produzione](script/vecchio.sql)`).

```markdown
[vecchio.sql](script/vecchio.sql) ↔ [nuovo.sql](script/nuovo.sql){ .confronto }
```

In MkDocs restano due normali collegamenti. Nell’HTML esportato la scheda elenca i due file, con il collegamento a quelli inclusi; in Word e nel PDF resta il titolo.

### Schede delle pagine web

Incollando l’indirizzo di una pagina web **su una riga vuota**, sotto compare la scelta **Collegamento** (come prima) o **Scheda**. La scheda è un riquadro compatto con l’icona del sito, il titolo e l’indirizzo: in Lettura un clic la apre in una nuova scheda del browser, in Modifica ci sono **Apri** e **Collegamento** per tornare al semplice link. Anche il riquadro di un collegamento a una pagina web ha il pulsante **Scheda**.

```markdown
[Documentazione di Python](https://docs.python.org/3/){ .card }
```

Il titolo proposto viene dall’indirizzo (Itaca non legge la pagina): si cambia con un doppio clic sulla scheda in Modifica o nel Markdown. L’icona è quella del sito, chiesta al sito stesso; se non c’è compare l’iniziale. In MkDocs la riga resta un normale collegamento.

## Tabelle

**Da Excel**: copia le celle in Excel (o LibreOffice, Numbers, Fogli Google) e incollale in **Modifica**: diventano una tabella Markdown pulita, con la prima riga come intestazione (se è fatta solo di numeri Itaca aggiunge «Colonna 1, 2…») e le colonne di numeri allineate a destra. Le celle su più righe e le virgolette sono conservate. Incollando **dentro una tabella** le celle riempiono la tabella a partire da quella del cursore, aggiungendo righe e colonne se servono (`Ctrl/⌘ + Z` annulla). Con **Incolla senza formattazione** arriva il testo semplice.

**Verso Excel o un database**: passa sopra una tabella e usa **Copia tabella**, sopra l’angolo in alto a destra, oppure seleziona una o più righe (anche solo alcune celle): il pulsante diventa **Copia 2 righe**, e lo stesso fa Ctrl/⌘ + C. Nelle tabelle con la casella per filtrare (in Lettura) **Copia** sta nella barra della ricerca e copia solo le righe trovate. Ogni riga resta una riga e le celle sono separate come in un foglio di calcolo, così si incollano nelle colonne giuste.

**Tabelle grandi**: oltre 15 righe o con almeno 7 colonne la tabella sta in un riquadro alto al massimo circa mezza pagina, che **scorre** in verticale e in orizzontale; l’intestazione resta ferma in alto e, nelle tabelle larghe, anche la prima colonna resta ferma a sinistra. Le colonne prendono la larghezza del contenuto (fino a un massimo, poi il testo va a capo) invece di schiacciarsi, e le righe sono a colori alterni. Nel PDF la tabella è stampata per intero. Anche con migliaia di righe la scrittura nelle celle resta immediata.

**Eliminare una tabella**: con il cursore in una cella il pulsante **Elimina tabella** della barra di formattazione (accanto a Elimina riga ed Elimina colonna) la toglie tutta; oppure `Backspace` dalla riga sotto (o `Canc` da quella sopra) la seleziona con un contorno e un secondo tasto la elimina, come i PDF e i blocchi di codice. `Ctrl/⌘ + Z` la riporta.

**Con la tastiera, in Modifica**, la tabella si usa come un foglio di calcolo: `Tab` / `Maiusc + Tab` passano alla cella successiva / precedente (selezionandone il contenuto, così si scrive sopra) e `Tab` nell’ultima cella aggiunge una riga; `Invio` scende alla cella sotto, nell’ultima riga aggiunge una riga nuova e un secondo `Invio` sulla riga vuota la toglie ed **esce dalla tabella**; `Maiusc + Invio` va a capo dentro la cella; `↑ ↓` passano alla riga sopra o sotto e oltre il bordo escono dalla tabella.

**In Lettura** un clic sull’intestazione di una colonna la **ordina** (crescente, poi decrescente, la terza volta torna l’ordine originale): numeri anche all’italiana con unità (`1.234,5`, `3,2 bar`, `75 %`), date (`21/11/2026`), testo in ordine alfabetico; le celle vuote restano in fondo. Le tabelle con almeno 6 righe (sulle più corte non serve) hanno sopra una casella per **filtrare** le righe (tutte le colonne o una sola, senza badare ad accenti e maiuscole) e **Azzera**. È comodo per elenchi di tag, allarmi e parametri. Il documento non cambia: tornando in Modifica la tabella è com’era. Si disattiva in Impostazioni › Documenti › **Ordina e filtra le tabelle**.

## Blocchi di codice

Accanto ai tre accenti gravi va il linguaggio, per i colori. Con il cursore accanto a una parentesi `(` `[` `{` (o di chiusura) si evidenzia anche quella che la chiude o la apre, come in Notepad++; se manca, la parentesi diventa rossa (si spegne in **Impostazioni › Documenti › Evidenzia le parentesi**). Per l’automazione:

- `vba` — VBA di Excel e Access e gli **script di iFix**: oltre a parole chiave e funzioni di VBA riconosce le subroutine di iFix (`OpenPicture`, `ReadValue`, `WriteValue`, `ToggleDigitalPoint`, `AcknowledgeAllAlarms`…), i tag del database (`Fix32.NODO.TAG.F_CV`, anche dentro le stringhe), i nomi delle Sub e le etichette di `On Error GoTo`. Valgono anche `vbs`, `vb6`, `ifix`, `bas`.
- `sql` (standard), `tsql` (SQL Server: `TOP`, `NOLOCK`, `@variabili`, `[nomi]`, `GO`…), `postgresql`, `mysql`, `plsql` (Oracle).

In **Modifica** il pulsante **Opzioni** del blocco imposta il **titolo** o il **nome del file** mostrato sopra il codice, le **righe evidenziate** (`12-15 20`) e il numero da cui parte la numerazione; un clic su un numero di riga evidenzia la riga, `Maiusc + clic` un intervallo dall’ultimo clic (come per selezionare il testo: un altro `Maiusc + clic` lo allunga o lo accorcia). Nel Markdown sono le opzioni di Material for MkDocs:

````markdown
```vba title="Pagina1.bas" hl_lines="12-15"
Private Sub CFixPicture_Initialize()
    OpenPicture "Panoramica.grf"
End Sub
```
````

Come i PDF, il blocco di codice si cancella in due tempi: `Backspace` dalla riga sotto (o `Canc` da quella sopra) lo **seleziona** con un contorno, e solo un secondo `Backspace`/`Canc` lo elimina (`Ctrl/⌘ + Z` lo rimette); anche un clic sulla sua intestazione lo seleziona. Le frecce invece entrano nel codice.

**Copia** copia il codice senza i numeri di riga; `Maiusc + clic` su **Copia** copia solo le righe evidenziate.

**Scrivere codice.** In **Modifica** nel blocco si scrive come in un editor di codice:

- `Tab` e `Maiusc + Tab` rientrano o tolgono il rientro, anche di più righe selezionate. Un blocco già rientrato continua con il suo rientro (spazi o tabulazioni); in uno nuovo `Tab` aggiunge 4 spazi, o 2 (**Impostazioni › Documenti › Rientro nel codice**). `Backspace` nel rientro torna indietro di un livello.
- Andando a capo il rientro resta, con un livello in più dopo `{` `[` `(` (e dopo `:` in Python e YAML); tra `{` e `}` la chiusura va sulla riga sotto.
- Parentesi e virgolette si chiudono da sole (con del testo selezionato lo racchiudono); scrivendo la chiusura che c’è già il cursore la scavalca.
- Mentre scrivi compaiono le **parole già usate nel blocco** e quelle del linguaggio: `↑ ↓` per scegliere, `Tab` o `Invio` per usarla, `Esc` per chiudere.
- `Ctrl/⌘ + D` duplica la riga, `Alt + ↑/↓` la sposta, `Ctrl/⌘ + /` commenta o toglie il commento alle righe (con il simbolo giusto per il linguaggio: `//`, `#`, `--`, `'`…).

Per uscire dal blocco: `Esc` oppure le frecce dalla prima o dall’ultima riga. Suggerimenti, chiusure e rientro a capo si spengono in **Impostazioni › Documenti › Aiuti nel codice**.

## Tag

I **tag** dicono di cosa parla un documento: `stampanti`, `procedure`, `milano`. Stanno nel file, nell’intestazione all’inizio del documento (la stessa che usa il plugin dei tag di Material per MkDocs):

```markdown
---
tags:
  - stampanti
  - procedure
---
# Sostituzione del toner
```

**Collegamenti o tag?** Servono a cose diverse e si usano insieme.

- Un **collegamento** dice «questo documento rimanda a *quello*»: lo scrivi in un punto preciso del testo, quando conosci l’altro documento («per il toner vedi [Sostituzione toner]»).
- Un **tag** dice «questo documento parla di *questo argomento*». Non serve sapere quali altri documenti esistono: tutti quelli con lo stesso tag formano un gruppo da soli, anche quelli scritti domani. Venti procedure sulle stampanti non hanno bisogno di 190 collegamenti tra loro: basta il tag `stampanti`.
- Un documento sta in **una sola cartella**, ma può avere **più tag**: «Stampante dell’ufficio di Milano» va in `Stampanti/` e ha anche il tag `milano`, così lo ritrovi da entrambe le parti.

Come si usano:

- **Etichette**: i tag compaiono sopra il documento. In **Lettura** un clic cerca tutti i documenti con quel tag; in **Modifica** apre il suo menu: **Mostra i documenti con il tag** e i comandi per rinominarlo, unirlo o toglierlo ovunque. In **Modifica** ogni etichetta ha la **×** per toglierla e **+ Tag** ne aggiunge uno: mentre scrivi compaiono i tag già usati nella cartella; **Invio** o la virgola lo aggiungono, **Backspace** sulla casella vuota toglie l’ultimo. Non serve scrivere l’intestazione a mano (in **Markdown** la vedi e la puoi cambiare). Maiuscole e accenti non contano: `Stampanti` e `stampanti` sono lo stesso tag. Bastano pochi tag: oltre 5 Itaca lo fa notare.
- **Ricerca**: `#tag` nella ricerca (vedi **Ricerca nei documenti**).
- **Nuovo documento**: i tag scritti suggeriscono la cartella (vedi **Nuovo documento**).
- **Documenti simili**: in fondo al documento, quelli con più tag in comune; i tag rari contano di più. Il simbolo del collegamento indica quelli già collegati: gli altri sono spesso collegamenti che mancano. Si spegne in **Impostazioni › Pannelli**.
- **Grafo**: il pulsante a forma di etichetta mostra i tag anche nel grafo (vedi **Grafo dei collegamenti**).
- **Rinominare, unire o togliere un tag** in tutti i documenti: in **Modifica** un clic su un’etichetta sopra il documento apre il suo menu (**Mostra i documenti con il tag**, **Rinomina o unisci…**, **Togli da tutti i documenti…**); cercando un solo tag (`#stampante`) mentre sei in Modifica gli stessi pulsanti compaiono in un riquadro sopra i risultati. Scrivendo un nome che esiste già i due tag diventano uno solo (**Unisci**); **Togli da tutti** lo elimina dall’intestazione dei documenti. Cambia solo l’intestazione, il testo resta com’è. I documenti in modifica da un’altra persona non vengono toccati e un file che cambia mentre Itaca lo aggiorna viene riletto: alla fine Itaca dice quali documenti sono rimasti com’erano e propone **Riprova**.
- **Informazioni** mostra i tag di un documento e i tag più usati in una cartella; nell’esportazione in **Word** i tag diventano le parole chiave del file e, a scelta, una riga sotto il titolo anche nel PDF.

### Stato del documento

Oltre ai tag, un documento può avere **uno stato**, che dice a che punto è il lavoro: **Pianificato** (c’è solo il titolo o una traccia), **Da finire**, **Da revisionare**, **Nuovo** e **Obsoleto**. A differenza dei tag lo stato è uno solo e cambia nel tempo.

- In **Modifica** si sceglie con **+ Stato** sopra il documento (o con un clic sullo stato già messo); **Nessuno stato** lo toglie. In **Lettura** un clic mostra tutti i documenti con lo stesso stato.
- Nell’elenco dei file un **pallino colorato** accanto al nome mostra lo stato di ogni documento; lo stato compare anche in **Informazioni**. I pallini compaiono appena apri la cartella: Itaca ricorda gli stati dell’ultima volta e li aggiorna leggendo i documenti in sottofondo.
- Si cerca con `stato:` (vedi **Ricerca nei documenti**).
- **Stati tuoi**: con **Nuovo stato…** nel menu dello stato crei uno stato per la cartella (per esempio *Da unire*), con nome, spiegazione e colore; la matita accanto lo rinomina, gli cambia colore o lo elimina. Gli stati creati valgono per **tutti quelli che aprono la cartella** con Itaca, anche in una cartella di rete condivisa: ognuno scrive solo il suo file nella cartella nascosta `.itaca-stati`, così nessuno sovrascrive le modifiche degli altri, e vale sempre l’ultima modifica. Nei documenti c’è solo il nome breve (`status: da-unire`): rinominare lo stato non tocca i documenti. Eliminando uno stato, i documenti che lo avevano lo tengono con un pallino grigio. Senza permesso di scrivere nella cartella (o in una cartella importata) lo stato vale solo su questo computer.
- Sta nell’intestazione come `status: da-revisionare`, la stessa chiave che usa Material per MkDocs: `new` e `deprecated` (Nuovo e Obsoleto) il sito li mostra già con un’icona; per gli altri stati basta aggiungerli in `extra.status` di `mkdocs.yml`.

### Scadenza e conto alla rovescia

Un documento può avere una **scadenza** (solo la data), visibile a tutti quelli che usano la cartella. In **Modifica** si sceglie con **+ Scadenza** sopra il documento (scelte rapide o calendario); sopra il documento compare «Scade tra 12 giorni» con i **giorni lavorativi** che restano (senza sabati, domeniche e feste italiane). Nell’elenco un segno avvisa quando mancano 7 giorni o meno, e in cima all’elenco il riquadro **In scadenza** raccoglie quelli vicini. Si cerca con `scadenza:` (tutte), `scadenza:7` (entro 7 giorni) e `scadenza:scadute`. Sta nell’intestazione come `scadenza: 2026-12-15`; MkDocs la ignora.

Il **conto alla rovescia** nella barra in basso è invece personale: i giorni che mancano ai tuoi eventi (ferie, compleanni…, anche ogni anno), con Natale già pronto. Mostra il più vicino oppure quello con la stella; un clic apre l’elenco per aggiungerli e cambiarli.

## Grafo dei collegamenti

Il riquadro **Grafo dei collegamenti** mostra come i documenti della cartella si collegano tra loro: ogni nodo è un documento, ogni linea un collegamento (in un verso o nell’altro). Il documento aperto ha il colore d’accento del tema, gli altri il colore della loro cartella principale.

- **Locale** mostra il documento aperto e quelli collegati, **Tutto** l’intera cartella (anche i documenti senza collegamenti). La scelta è una sola: vale sia nel riquadro sia nella vista a schermo intero, e cambiandola in una delle due cambia anche nell’altra.
- Trascina un nodo: i documenti collegati lo seguono. Trascina lo sfondo per spostare la vista, usa la rotella per lo zoom, doppio clic sullo sfondo (o `0`) per adattare.
- Passando sopra un nodo si evidenziano i suoi collegamenti; un clic apre il documento.
- **⤢** apre il grafo grande in una finestra, con la legenda delle cartelle.
- **Tag** (il pulsante a forma di etichetta, spento all’inizio) aggiunge al grafo i tag che uniscono almeno due documenti: pillole `#tag` con linee tratteggiate, più leggere dei collegamenti, che avvicinano un po’ i documenti dello stesso argomento senza cambiare la forma data dai collegamenti. Passando sopra un tag si illuminano i suoi documenti; un clic lo cerca. In **Locale** compaiono i tag del documento aperto e i documenti che li condividono, anche se non sono collegati: nel grafo grande tutti, nel riquadro i 12 più vicini (prima quelli con più tag in comune) e la pillola dice quanti ne restano fuori (`#procedure +28`). Nel riquadro piccolo, con poco spazio, i tag sono piccoli rombi e il nome compare zoomando o passandoci sopra.

Come gli altri pannelli, si accende e si sposta da **Impostazioni › Pannelli** oppure trascinandolo (vedi **Spostare i pannelli**).

## Spostare i pannelli

**Indice del documento** e **Citato da** stanno sempre insieme: nella barra laterale oppure in un angolo del documento. Il **Grafo dei collegamenti** ha la sua posizione, ma se anche indice e citazioni sono nel documento sta nel loro stesso angolo e si sposta con loro.

- Per spostarli, tieni premuto il **titolo** di un pannello e trascinalo: compaiono le **zone tratteggiate** dove puoi lasciarlo (la barra laterale e i quattro angoli). La zona sotto il puntatore si evidenzia e una linea mostra dove finirà rispetto agli altri pannelli. **Esc** annulla.
- Spostando l’indice o le citazioni si spostano entrambi; nel documento si sposta tutto il gruppo, grafo compreso. Il grafo portato nella barra laterale si stacca dal gruppo; riportato in un angolo, se indice e citazioni sono nel documento, li raggiunge.
- Trascinando un pannello sopra o sotto gli altri dello stesso posto ne cambi l’**ordine**, che si sceglie anche in **Impostazioni › Pannelli › Ordine**.
- Un semplice clic sul titolo continua ad aprire e chiudere il pannello.
- Nelle finestre strette gli angoli non sono disponibili e i pannelli tornano nella barra laterale.

Al primo avvio l’indice è nella barra laterale, «Citato da» è spento e il grafo è nel documento in alto a destra.

## Password oscurate

Scrivi una password come codice con `{ .password }` dopo, oppure selezionala e premi il pulsante col lucchetto: `` `la-mia-password`{ .password } ``. In Lettura, in presentazione e nelle esportazioni (se scelto nelle opzioni) si vede a puntini; un clic la mostra, un altro la nasconde. `Alt/⌥ + O` o l’icona nella barra in basso le mostrano e nascondono tutte (**Impostazioni › Documenti › Lettura**). In Modifica si vedono, con il lucchetto. Finché sono oscurate la ricerca non le trova. Nelle esportazioni la scelta **Password** (opzioni del PDF, **Impostazioni › PDF**) vale per PDF, Word e HTML: **Come in Itaca adesso** (segue `Alt/⌥ + O`), **Sempre oscurate** o **Sempre visibili**. In MkDocs diventa `<code class="password">`.

## Riferimenti ai documenti

Un **riferimento** è un testo come `itaca:PLC/Avviamento.md#ripristino-allarmi`, da mandare a un collega su Teams o per e-mail. Non si clicca: chi lo riceve lo incolla nella ricerca di Itaca (`Ctrl/⌘ + K`) e con **Invio** si apre il documento, già sulla sezione giusta (il titolo lampeggia).

- **Documento**: **⋯ › Copia riferimento** (anche dal menu ⋯ del file nell’elenco, `Ctrl/⌘ + Alt + Maiusc + C`).
- **Sezione**: il pulsante **#** che compare passando sopra un titolo, oppure `Alt/⌥ + Maiusc + C` per la sezione in cui sei.
- Il percorso parte dalla cartella di lavoro, quindi funziona per tutti quelli che aprono la stessa cartella, anche da un livello sopra o sotto. Se il documento è stato spostato, Itaca lo cerca per nome; se la sezione non c’è più apre il documento e lo dice.

## Controllo della documentazione

Il pulsante con la cartellina e la spunta accanto a **Documenti** (o il riquadro nella **panoramica**) controlla tutta la cartella, solo quando lo apri. Usa l’indice della ricerca, quindi è veloce anche in rete, e non manda nulla fuori dal computer. Sei schede:

- **Collegamenti**: rotti o verso sezioni che non ci sono, percorsi assoluti. Quando Itaca trova il file giusto propone **Correggi** (o **Correggi tutti**).
- **Isolati**: documenti che nessun altro collega (la pagina iniziale e quelli nel menu di `mkdocs.yml` non contano).
- **Menzioni**: il titolo di un documento scritto in un altro senza collegamento. Contano solo le menzioni nel testo normale: quelle dentro titoli, codice o collegamenti già presenti non si segnalano, perché lì non si può mettere un collegamento. **Collega** trasforma la prima menzione in collegamento; se non ci riesce (per esempio la menzione è dentro HTML scritto a mano o ha la formattazione a metà) lo dice e la segnalazione resta nell’elenco, così sai quale documento sistemare a mano (o la nascondi con l’occhio barrato). I documenti che un collega sta modificando non vengono toccati.
- **Allegati**: mancanti, non usati da nessun documento, pesanti (immagini oltre 2 MB), uguali salvati più volte.
- **Da aggiornare**: scadenza passata, obsoleti ancora collegati, da rivedere o da finire, fermi da tanto tempo (**Fermo da**: 6 mesi, 1 anno, 2 anni o mai), con TODO o «da completare», vuoti o con sezioni vuote (un titolo in cima seguito subito da un sottotitolo non conta).
- **Simili**: documenti quasi uguali, uno contenuto nell’altro, molto simili, sezioni copiate in più documenti, stesso titolo. Il confronto è parola per parola, e il testo che sta in tanti documenti (modelli, piè di pagina) non conta. **Confronta** li mette affiancati. **Unisci…** chiede quale tenere e spiega cosa succederà: in fondo a quello che tieni si aggiungono le parti che ha solo l’altro, anche quelle quasi uguali ma con qualche parola o numero diverso (da sistemare poi a mano, tenendo la versione giusta), i collegamenti all’altro e alle sue sezioni portano a lui e l’altro va nel **cestino di Itaca**.

L’occhio barrato **ignora** una segnalazione. In una cartella condivisa la scelta vale per tutti: si salva nella cartella nascosta `.itaca-quality` (un file per persona, così due persone non si sovrascrivono) e si vede chi l’ha ignorata e quando. Lì c’è anche l’ultimo controllo, che il riquadro della panoramica mostra anche se l’ha fatto un collega.

## Proposte di correzione

Per correggere un documento senza cambiarlo e senza bloccarlo: in **Lettura** seleziona le parole da correggere e scegli **Proponi correzione** (oppure `Alt/⌥ + Maiusc + P`, o **⋯ › Proponi una correzione…**). Scrivi come diventano e, se serve, una nota.

- Chi apre il documento vede il testo proposto evidenziato e, sopra il titolo, quante proposte ci sono. Con un clic vede prima e dopo, chi l’ha proposta e la nota, con **Accetta** e **Rifiuta** (con un motivo facoltativo). Le tue proposte le decide un collega: tu puoi solo ritirarle.
- **Accetta** cambia il documento solo se quel paragrafo è ancora com’era. Se nel frattempo è stato riscritto, la proposta diventa «da rivedere»: vedi il paragrafo di adesso e, se la parte da cambiare c’è ancora, **Applica alla versione nuova**. Se un collega sta modificando il documento, la proposta resta aperta. La versione di prima resta in **Versioni precedenti**.
- Quando un collega decide una tua proposta, appena apri un documento o torni su Itaca compare un avviso in basso. Tutte le proposte della cartella, e l’esito delle tue, sono in **⋯ › Proposte di correzione…**.
- Se rinomini o sposti un documento (o la sua cartella) da Itaca, le proposte lo seguono, anche per i colleghi. Se è stato rinominato fuori da Itaca, la finestra delle proposte suggerisce dove si trova adesso: **È questo** le sposta lì.
- Le proposte si salvano nella cartella nascosta `.itaca-proposte`, un file per persona, come per il controllo della documentazione. Si spengono in **Impostazioni › Documenti › Lettura**.

## Dove si ripercuote una modifica

Prima di rinominare una sezione o spostare un file, Itaca mostra i passaggi esatti che ci puntano. Contano solo i collegamenti veri, non le parole che nominano la sezione.

- Nell’**indice del documento**, accanto ai titoli citati da altri documenti, c’è il numero dei collegamenti; lo stesso numero compare dopo il titolo quando ci passi sopra. Sul titolo principale contano anche i collegamenti al documento intero. Un clic mostra le righe che ci puntano, con **Apri**.
- **⋯ › Dove si ripercuote…** (`Alt/⌥ + Maiusc + L`) mostra tutti i passaggi che puntano al documento o alla sezione dove sei.
- Se salvi dopo aver rinominato un titolo citato altrove, in basso compare un avviso: **Aggiorna** fa puntare i collegamenti al titolo nuovo, **Mostra** ti fa scegliere il titolo giusto quando ne hai tolto o spostato uno. I documenti che un collega sta modificando restano come sono.
- Le finestre **Rinomina**, **Sposta** ed **Elimina** dell’elenco dei file dicono quanti collegamenti puntano al file o alla cartella, con le righe esatte.
- Numeri e avviso si spengono in **Impostazioni › Barra e pannelli › Dove si ripercuote**.

## Confronto affiancato

Due testi uno accanto all’altro, come in WinMerge: righe uguali, cambiate (in giallo, con le parole diverse evidenziate), solo a sinistra (rosso) o solo a destra (verde). Si apre dal pulsante **±** di un blocco di codice, dal menu ⋯ di un file di testo (**Confronta con…**), selezionando due file nell’elenco o dal menu ⋯ del documento (**Confronta testi…**: con del testo selezionato, la selezione va a sinistra). Da ogni lato si mette il **testo selezionato**, gli **appunti**, un blocco di codice, un file o un testo incollato, scegliendo da un elenco che si può cercare. **Solo differenze** nasconde le righe uguali lontane dalle modifiche. Con `Alt + ↓/↑` passi da una differenza all’altra.

**Nascondi orfani**, accanto ai conteggi in Righe e Tabelle, toglie dalla vista le righe presenti da un lato solo: restano quelle cambiate. I conteggi nascosti diventano barrati: premine uno per rivedere solo quel lato. Le righe non si perdono, copia, bozza e report le comprendono sempre.

Per **tenere un confronto in un documento**, per esempio in una procedura, usa **Azioni › Inserisci nel documento** oppure **Inserisci › Confronto tra due file…**. Compare una scheda con i due nomi: in Lettura un clic apre i due file come sono in quel momento. Se dal confronto inserisci un testo incollato, un blocco di codice o un file che hai modificato lì, Itaca ne salva una copia in `_allegati` insieme al documento: puoi cambiarle il nome e l’originale resta com’è. Per un file modificato puoi anche scegliere di usare l’originale.

Per partire **da zero**, premi **±** in **Altri comandi** nella barra in basso, anche con un documento aperto. Puoi trascinare l’icona fuori dal cassetto. Scrivi o incolla nei due riquadri e premi **Confronta** oppure `Ctrl/⌘ + Invio`.

Puoi tenere **più confronti aperti**: premi **+** in alto (`Alt + N`) e ognuno sta in una scheda, con i suoi testi, le modifiche, le righe verificate e la posizione. Passi dall’uno all’altro con un clic o con `Alt + Pag↓/Pag↑`; `Alt + W` chiude la scheda. Il pallino indica modifiche da conservare. **–** riduce la finestra: torni al documento e nella barra in basso compare il numero dei confronti aperti, un clic li riapre. Se intanto avvii un altro confronto, per esempio da un file nell’elenco, si aggiunge come scheda. I confronti restano aperti finché non chiudi o ricarichi Itaca.

In **Righe** fai clic sul testo e scrivi direttamente nel confronto, su uno o entrambi i lati. I colori e i numeri rimangono visibili. Le righe modificate sono sottolineate fino al ricalcolo. Premi **Aggiorna** o `Ctrl/⌘ + Invio` per vedere le nuove differenze.

Se preferisci, attiva **Opzioni › Aggiornamento automatico**. Itaca attende una breve pausa dopo l’ultimo tasto. Anche partendo da zero il confronto si avvia appena entrambi i lati contengono testo e smetti di scrivere. La scelta viene ricordata. Inizialmente è disattivata.

Un clic sul **nome** di un testo (o `F2`) lo cambia nel confronto, anche prima di incollare qualcosa. Il nome compare anche nei report e nelle copie, il file non viene rinominato.

Con **−** e **+** in alto cambi la **dimensione dei dati**, dal 50 al 200%, in tutte le viste. Vanno bene anche `Ctrl/⌘ + rotellina` e `Ctrl/⌘ + +/−`. Un clic sulla percentuale, o `Ctrl/⌘ + 0`, torna al 100%. La scelta viene ricordata.

In alto scegli come confrontare i testi. In **Opzioni** puoi ignorare spazi in più o maiuscole e regolare il ritorno a capo e lo scorrimento tra differenze.

- **Righe** confronta i testi nell’ordine. Premi un conteggio colorato per vedere solo le righe cambiate, solo quelle a sinistra o solo quelle a destra. Premilo di nuovo per togliere il filtro. Copia e bozza includono sempre tutte le differenze.
  Con dati separati da tabulazioni, Itaca cerca una chiave univoca nelle prime otto colonne. Se tutte le chiavi del testo più corto compaiono anche nell’altro e nello stesso ordine, abbina le righe automaticamente. **Chiave · colonna** indica la colonna usata. Premi il pulsante per tornare al confronto per posizione. Se la corrispondenza è parziale, Itaca può proporti **Allinea per colonna**.
- **Elenchi**: cosa c’è solo a sinistra, solo a destra e in entrambi, senza badare all’ordine. Cerca nei tre gruppi o premi **Solo ripetuti** per isolare i valori che compaiono più volte. Nel gruppo **In entrambi**, ad esempio, `2 / 1` indica due presenze a sinistra e una a destra. Il pulsante di copia di ogni gruppo prende tutti i valori filtrati, anche quelli ancora da mostrare.
- **Tabelle**: le righe si abbinano con la colonna **Chiave** (un codice, un nome di tag) e si vedono le righe aggiunte, tolte e le celle cambiate, anche se l’ordine è diverso. Vale per tabelle Markdown, righe copiate da Excel e risultati di SSMS.

In **Righe**, attiva **Opzioni › Evidenzia singoli caratteri** per vedere quale cifra o lettera è cambiata. Il simbolo ↕ collega le due posizioni di un blocco spostato di almeno due righe, quando Itaca riesce a riconoscerlo. Premi il numero di una riga diversa per copiarla sul lato opposto. Per trasferire **un blocco intero**, fai clic sul testo cambiato e usa le frecce orizzontali o `Alt + ←/→`. La freccia rossa elimina dal lato di destinazione un blocco assente sull’altro lato.

Per **sostituire un passaggio** in Righe trascina sul testo, anche tra righe diverse dello stesso lato. Puoi copiarlo, tagliarlo con `Ctrl/⌘ + X`, scrivere o incollare al suo posto. Se hai attivato un filtro le righe nascoste restano intatte.

Per **trasferire più blocchi insieme**, tieni premuto Ctrl/⌘ e fai clic sul testo di ciascun blocco diverso, sempre dallo stesso lato. Fai clic sui numeri per scegliere invece singole righe distanti. Ripeti il gesto per togliere una selezione. Premi la freccia accanto al conteggio per copiare le righe scelte sull’altro lato. Annulla ripristina tutto il gruppo in un solo passo.

Per **copiare più righe negli appunti**, trascina sui numeri in Righe o sulle etichette colorate in Tabelle. Puoi estendere la selezione con Maiusc + clic. Premi il pulsante di copia del lato desiderato oppure `Ctrl/⌘ + C`. In Tabelle la scorciatoia usa il lato sinistro se presente sulla prima riga selezionata, altrimenti quello destro. Ottieni le colonne visibili separate da tabulazioni, pronte da incollare in un foglio di calcolo. Esc toglie la selezione.

**Cerca e sostituisci** con `Ctrl/⌘ + F` o da **Azioni** in Righe e Tabelle. Scegli un lato o entrambi. La ricerca considera tutte le righe della vista filtrata, anche fuori schermo, e le colonne incluse. Puoi limitarti alle differenze, distinguere le maiuscole, cercare parole intere o usare espressioni regolari. Invio e Maiusc + Invio scorrono i risultati. **Sostituisci** cambia la singola occorrenza, **Tutti** le cambia insieme. In Elenchi la scorciatoia porta alla ricerca nei tre gruppi.

**Come sono divisi i blocchi?** Nel testo, le righe consecutive dello stesso tipo formano un blocco. Una riga uguale, un cambio di tipo o un allineamento manuale lo interrompono. Le righe nascoste dai filtri separano i gruppi visibili. Con una chiave attiva ogni riga è indipendente.

**Verifica le differenze** con il clic destro. Scegli **Verifica riga** per la sola riga indicata. Se il blocco comprende più righe puoi anche scegliere **Verifica blocco** dopo aver controllato numero e intervallo. Per una selezione personalizzata usa **Azioni › Verifica o riapri**. Dopo la prima verifica compare la scelta **Tutte · Da verificare · Verificate**, con i conteggi: vedi ogni riga, nascondi quelle già controllate o mostra solo quelle. Puoi riaprire una verifica con il clic destro.

**Opzioni › Scorri separatamente** apre in Righe due viste di lettura indipendenti. Premi **Riallinea i testi** o Esc per tornare alla modifica dalla posizione di sinistra.

In **Tabelle**, trascina il bordo destro di un’intestazione per allargare la colonna. Un doppio clic sul bordo adatta la larghezza ai valori. Premi una cella per leggere i valori, modificarli o copiarli da un lato all’altro. Fai clic fuori dal riquadro per chiuderlo senza applicare le modifiche.

- Premi **Colonne** accanto a **Chiave**. Cerca per nome, valore di esempio o numero (ad esempio `#3`). Puoi includere o escludere insieme tutte le colonne trovate. Per sceglierne poche, parti da **Solo chiave** e spunta quelle che ti servono. La chiave resta inclusa.
- Premi il conteggio delle righe **cambiate**, **tolte** o **aggiunte** per vedere solo quelle. Ripremilo per togliere il filtro. Il riepilogo copiato o aperto in una bozza comprende tutte le differenze delle colonne incluse.

**Se un codice da solo non basta**, scegli la prima colonna in **Chiave**, poi apri **Colonne** e premi l’icona dei cursori accanto alla seconda colonna. Con **Usa come chiave** puoi distinguere, ad esempio, lo stesso codice in due reparti. Cambiare la chiave principale riparte da una sola colonna.

Nello stesso riquadro, **Abbina a destra** permette di confrontare colonne con nomi diversi, ad esempio “Nome” e “Descrizione”. Se la colonna è già abbinata, le due destinazioni si scambiano. **Testo** e **Tolleranza** valgono solo per la colonna scelta. Lascia vuota la tolleranza per seguire quella generale o inserisci `0` per richiedere un valore esatto. Le colonne chiave non usano la tolleranza.

**Opzioni › Sostituzioni ignorate** tratta due testi come equivalenti anche dentro un codice. Per esempio, se inserisci `IMP01` e `IMP02`, Itaca ignora quel cambio di prefisso e continua a segnalare le altre differenze. La regola vale anche in Elenchi e nelle chiavi delle tabelle.

In **Righe › Opzioni › Allinea righe** inserisci i due numeri e controlla le anteprime. Puoi fissare più coppie nello stesso ordine. Le righe intermedie si allineano automaticamente. Per tornare al confronto normale elimina le coppie e premi **Applica**. Queste regole restano solo nel confronto aperto.

**Tolleranza numerica** è disattivata a ogni apertura. Per ignorare piccoli scarti, in **Opzioni** scrivi il massimo consentito, ad esempio `0,01`. Vale per celle e righe che contengono solo un numero. Le chiavi e i codici con zeri iniziali restano esatti. Svuota il campo per disattivarla.

**Opzioni › Profili di confronto** salva sul dispositivo le regole attuali, incluse sostituzioni, tolleranze e scelte delle colonne. Per riusarle scegli il profilo e premi **Applica**. Le colonne sono ricordate per posizione, quindi controlla l’ordine quando cambi esportazione. Puoi aggiornare o eliminare un profilo dalla stessa finestra.

**Azioni › Esporta HTML** crea un report interattivo da aprire in un browser con JavaScript attivo, anche offline. Scegli se includere i dati uguali in Righe ed Elenchi. In Tabelle sono incluse le righe diverse per le colonne scelte. Prima di condividerlo ricorda che il file comprende anche le differenze verificate o nascoste dai filtri di Itaca.

- Premi un conteggio per filtrare. Puoi cercare in tutte le pagine e, in Righe e Tabelle, scegliere il lato e filtrare per verifica se hai già messo delle spunte.
- In Righe scegli la vista affiancata, sovrapposta o breve. In Tabelle puoi passare dalla sintesi alla griglia completa o esaminare una colonna.
- Premi lo stato di una riga per leggere il dettaglio. Con dati abbinati per chiave trovi in cima i campi diversi. **Stampa** comprende tutte le pagine filtrate.

**Le modifiche restano nel confronto.** Un pallino accanto al lato indica le modifiche da conservare. La cronologia conserva fino a 40 passaggi e si riduce per i testi molto grandi. Puoi annullare con `Ctrl/⌘ + Z` e ripristinarle con `Ctrl/⌘ + Maiusc + Z` o `Ctrl + Y`. Mentre scrivi annulli la digitazione. Dopo ogni aggiornamento annulli insieme le ultime modifiche dei due lati. Per conservare il risultato copia il lato modificato oppure scegli **Azioni › Scarica copia sinistra** o **Scarica copia destra**. Il file scaricato è in UTF-8. Se modifichi una tabella a colonne separate da spazi, la copia usa tabulazioni. In **Azioni** (⋯ nelle finestre strette) puoi anche copiare le sole differenze o aprirle in una bozza.

## Trasforma il testo

Le operazioni che di solito si fanno in Excel o con un’espressione regolare scritta ogni volta. Seleziona le righe (in un documento, in un blocco di codice o nel Markdown) e premi **Alt/⌥ + Maiusc + T**, oppure **⋯ › Trasforma il testo…**, scrivi `/Trasforma` o cerca in **Ctrl/⌘ + K** (per esempio `> doppioni`, `> snake`). Senza selezione vale l’elenco, il paragrafo o il blocco di codice dove sta il cursore.

A sinistra le operazioni sono in sei gruppi e se ne apre uno alla volta. In alto, **Per questo testo** propone quelle adatte (per esempio «Togli i doppioni» se ci sono righe ripetute, «Tabella Markdown» se il testo ha delle colonne). Senza proposte, lì trovi le ultime usate. Le operazioni scritte più chiare, su quel testo, non cambierebbero niente.

- **Ordina e filtra**: ordina (in ordine naturale: `MOTOR_2` prima di `MOTOR_10`), inverti, togli i doppioni o le righe vuote, filtra (tieni o togli le righe che contengono un testo), conta le ripetizioni.
- **Unisci e dividi**: unisci in una riga o dividi (il testo fra virgolette, come nei CSV, resta un valore solo), ricuci le righe spezzate di un testo copiato da un PDF.
- **Inizio e fine riga**: aggiungi o togli un testo all’inizio e alla fine, racchiudi tra apici, metti una virgola fra le righe, numera o togli la numerazione, crea righe da un modello come `Dim {testo} As String` oppure una sequenza come `RM_MOTOR_{n:000}_STATUS` da 1 a 64.
- **SQL e tabelle**: l’elenco `IN ('A', 'B')` per SQL Server con gli apostrofi raddoppiati, senza vuoti e con i codici come `001` che restano testo; le righe copiate da Excel o SSMS in `INSERT … VALUES`; il risultato di SSMS (griglia o testo) o un CSV in una tabella Markdown; scegli e riordina le colonne (`3, 1`), allinea il testo su `=` o `:`.
- **Maiuscole e nomi**: MAIUSCOLO, minuscolo, Iniziali o come una frase; nomi per il codice in `PascalCase`, `camelCase`, `snake_case`, `CONSTANT_CASE`, `kebab-case`.
- **Spazi e numeri**: togli gli spazi in più, converti tabulazioni e spazi, esadecimale, decimale e binario (`16#1F`, `0x1F`, `1Fh`), barre dei percorsi.

L’anteprima mostra il testo e il risultato, uno accanto all’altro: le righe tolte sono barrate in rosso, quelle nuove o cambiate segnate in verde, e in alto si legge quante sono. **Invio** applica e un solo `Ctrl/⌘ + Z` torna indietro. Ordinare, invertire e togliere righe spostano le righe vere, quindi grassetto, collegamenti e caselle restano. In **Lettura** il documento non cambia: il risultato si copia oppure va in una bozza al volo. Le ultime tre operazioni usate stanno in cima, con le scelte di allora.

## Cestino di Itaca

Documenti, file e cartelle eliminati da Itaca vanno nella cartella nascosta `.itaca-trash` e si recuperano per **30 giorni** (icona del cestino nella barra in basso, che mostra dei fogli quando dentro c’è qualcosa, o **Impostazioni › File › Cestino di Itaca**): **Ripristina** li rimette al loro posto (con un nome nuovo se nel frattempo lì c’è un altro file). Con il cestino basta una conferma per eliminare. Anche gli **allegati che nessun documento usa più** (tolti da un documento, o di un documento eliminato) vanno nel cestino, nella scheda **Allegati non usati**, e tornano da soli appena un documento li cita di nuovo. Prima di salvare, Itaca controlla anche che nessuno abbia cambiato il file nel frattempo.

## Modifiche non salvate

Se cambi documento, ricarichi o apri un’altra cartella con modifiche non salvate, Itaca chiede **Salvare le modifiche?**: **Salva** (o `Invio`) salva e prosegue, **Non salvare** scarta le modifiche, **Annulla** (o `Esc`) resta sul documento.

## Più documenti aperti

In **Impostazioni › Documenti › Più documenti aperti** scegli come lavorare con più documenti insieme:

- **Uno** (all'inizio): un documento alla volta, con la sua scheda in alto (nome e **×** per chiuderlo).
- **Schede**: in alto a sinistra, accanto ai comandi del documento, compare una scheda per ogni documento aperto (nelle finestre strette le schede scendono su una riga propria). Un clic su una scheda la mostra; la **×**, un clic con la rotella o `Alt + W` (`⌥W` sul Mac) la chiude; le frecce **← →** passano da una scheda all'altra. Da tastiera, con il focus su una scheda, `Canc` (`⌫` sul Mac) la chiude.
- **Affiancati**: i documenti stanno uno accanto all'altro, come le pagine di un libro aperto, e si sfogliano scorrendo in orizzontale (trackpad, `Maiusc` + rotella o la barra di scorrimento), con il puntatore in qualunque punto, anche sopra un documento. Una tabella o un blocco di codice più larghi della colonna scorrono prima da soli. `Alt + W` (`⌥W` sul Mac) chiude la colonna attiva, come la **×** sul dorso. Scorrendo, le colonne si fermano una sull'altra lasciando visibile il **dorso** con il titolo in verticale. Un clic su un documento lo rende **attivo**: è quello che puoi modificare e salvare, con il dorso colorato; gli altri restano in lettura. Un clic su un collegamento in un documento non attivo lo attiva e apre il collegamento.

Come si aprono i documenti con le schede o affiancati:

- Un documento scelto nell'**elenco dei file**, nella **ricerca** o nel **grafo** si apre in una scheda nuova (o in una colonna nuova, a destra del documento attivo); se è già aperto viene solo mostrato.
- Un **collegamento** con **Affiancati** apre il documento nella colonna a destra; con **Schede** lo apre nella stessa scheda (`Ctrl/⌘ + clic` in Lettura o clic con la rotella: in una scheda nuova).
- Un **nuovo documento** si apre in una scheda nuova.
- Passando da un documento all'altro le **modifiche non salvate restano**: la scheda o il dorso hanno un pallino; si salvano tornando su quel documento. Chiudendo una scheda con modifiche, o cambiando cartella, Itaca chiede se salvarle. Con il **salvataggio automatico** il documento viene salvato quando lo lasci.
- **Cambiare l'ordine**: trascina una scheda, o il dorso di una colonna, nel punto in cui la vuoi; una linea colorata indica dove andrà (`Esc` annulla). In alternativa **⋯ › Sposta a sinistra / Sposta a destra** sposta il documento attivo di un posto. L'ordine viene ricordato con le schede aperte.
- Ogni documento ricorda il punto in cui eri e il modo (Lettura, Modifica, Markdown).
- Le schede aperte restano per la cartella: alla riapertura di Itaca tornano com'erano.
- Anche l’ultima scheda o colonna si può chiudere: non resta aperto nessun documento. `Alt + Maiusc + W` (`⌥⇧W` sul Mac) o **⋯ › Chiudi tutti** chiude tutto in una volta, chiedendo prima di salvare le modifiche.

**Indice, Citato da e grafo** seguono sempre il documento attivo. Con **Schede** restano dove li hai messi; con **Affiancati** vanno nella barra laterale (gli angoli del documento servono alle colonne) e tornano al loro posto scegliendo un'altra modalità.

## Barra del documento

In alto a destra, da sinistra a destra:

- **Lettura · Modifica · Markdown**: come vedi il documento. In **Lettura** non si può modificare; **Modifica** apre l’editor visuale con la barra di formattazione; **Markdown** modifica il sorgente e compare solo quando sei in **Modifica**. Nelle finestre strette restano solo le icone. `Ctrl/⌘ + E` passa da **Lettura** a **Modifica** e viceversa (dal **Markdown** torna a **Modifica**).
- **Cerca** (`Ctrl/⌘ + F`; il pulsante della barra apre anche la sostituzione): trova e sostituisci nel documento. La stessa scorciatoia la chiude (se intanto hai selezionato un altro testo nel documento, cerca quello). Se la parola sta in una tabella lunga, in una riga nascosta dal filtro della tabella o in una sezione chiusa, Itaca la porta in vista; lo stesso vale aprendo un risultato della ricerca nella barra laterale.
- **⋯ Altre azioni**: **Esporta PDF…** (anche con `Ctrl/⌘ + P`: si stampa solo il documento; nel PDF i collegamenti a Internet e alla posta si aprono con un clic, quelli a file e cartelle di rete sono link `file://` con il percorso scritto accanto, da copiare, e quelli a una sezione dello stesso documento portano a quel titolo (quelli ad altri documenti restano testo); su Windows scegli **Salva come PDF**, perché «Microsoft Print to PDF» toglie i collegamenti), **Esporta in Word…** (vedi [Esportare in Word](#esportare-in-word)), **Presenta** (`Ctrl/⌘ + Invio`, vedi [Presentazione](#presentazione)), se la cartella è un repository git **Versioni e confronto…** e **Chi ha modificato questo punto…** (vedi [Versioni e confronto con git](#versioni-e-confronto-con-git)), **Chiudi documento** (`Alt + W`, `⌥W` sul Mac) e, con più documenti aperti, **Chiudi tutti** (`Alt + Maiusc + W`, `⌥⇧W` sul Mac). Chiuso l’ultimo documento resta la schermata della cartella: scegline un altro dalla barra laterale.
- **Salva** (`Ctrl/⌘ + S`): compare quando modifichi o quando ci sono modifiche non salvate.

Nella barra in basso il percorso del documento è modificabile: un clic sul **nome del documento** o su una delle sue **cartelle** lo trasforma in una casella (con un percorso lungo ogni cartella si accorcia ma resta cliccabile; il nome completo è nel suggerimento); **Invio** rinomina e aggiorna i collegamenti (come indicato in **Impostazioni › File › Aggiorna i collegamenti**), **Esc** o un clic altrove annullano. L’estensione `.md` resta da sola.

A destra della barra in basso ci sono il timer, il conto alla rovescia e il tema; **radio**, **cestino di Itaca**, **segnalazioni**, **glossario** e **impostazioni** stanno dietro la freccia **‹**, che si apre passandoci sopra. Le icone si **spostano trascinandole**, come nell’area di notifica di Windows: tra di loro, da fuori dentro la freccia (che si apre da sola mentre trascini) e da dentro verso la barra. L’ordine resta salvato in questo browser; **Impostazioni › Ripristina** lo rimette com’era.

## Panoramica della cartella

In **Spazio usato** puoi esplorare le sottocartelle, ordinare i file per dimensione e confrontare i tipi di file. Il totale comprende i file elencati da Itaca, escluse le modifiche non salvate, gli elementi nascosti e `node_modules`. Se un file è illeggibile, Itaca indica che il totale è parziale. Le dimensioni restano in memoria per dieci minuti. Premi **Aggiorna** per rileggerle subito.

Il riquadro **Controllo della documentazione** mostra i risultati dell’ultimo controllo. Scegli una delle sei categorie per esaminare le segnalazioni.

Quando nessun documento è aperto (oppure all’apertura, se in **Impostazioni › Documenti › Apertura** scegli **Panoramica**), Itaca mostra una griglia di riquadri: **Stati e scadenze** (le scadenze in ordine di data e quanti documenti ha ogni stato, anche quelli creati da te: un clic su uno stato mostra quali), **Calendario** (settimane, feste italiane e santo patrono, ponti, scadenze, eventi e cose da fare), **Da fare**, **Note** (un foglio per un interno, un percorso o un link: fai clic e scrivi, si salva da solo; lo aggiungi da **Personalizza**), **Timer e pomodoro**, **Orologio** (digitale, analogico o i quadranti Cifra, Orbita, Duna, Paletta e Atlante), **Preferiti** (documenti e qualsiasi altro file, anche fuori dalla cartella, con le icone dell’elenco), **Siti**, **Recenti**, **Al lavoro adesso**, **Radio**, **Fusi orari**, **Alba e tramonto**, **Tag**. I riquadri si spostano trascinandone l’intestazione, si allargano dal bordo destro e si nascondono dal menu ⋯; **Personalizza** mostra la disposizione in miniatura e i riquadri da aggiungere. Un clic sul **logo** (o `Alt/⌥ + P`) mostra la panoramica **sopra i documenti aperti**, che restano come li hai lasciati (modifiche non salvate, annulla, cursore): **Torna al documento**, `Alt/⌥ + P`, `Ctrl/⌘ + E` o aprire un documento li riportano in primo piano. Il riquadro **Cartelle di lavoro** mostra le cartelle salvate e le bozze: un clic apre la cartella, si riordinano trascinandole, si rinominano con la matita e si tolgono con la ×. Riquadri, cose da fare, note e preferiti restano in questo browser; **Impostazioni › Su un altro PC** li porta su un altro computer, insieme a tema e impostazioni.

## Presentazione

**⋯ › Presenta** (o `Ctrl/⌘ + Invio`) mostra il documento a schermo intero, una diapositiva alla volta, partendo dalla sezione che stai leggendo (dall’inizio, se sei in cima). Ogni sezione (titoli 1 e 2) è una diapositiva; se il documento ha delle righe `---`, le diapositive sono i pezzi tra una riga e l’altra. Il titolo del documento con poco testo sotto diventa la copertina.

Una sezione che non sta nello schermo prima si rimpicciolisce un poco, poi si divide ai sottotitoli (il titolo della sezione resta in alto, piccolo) e poi tra i paragrafi, con l’etichetta **segue**; elenchi e tabelle lunghi proseguono nella diapositiva dopo (le tabelle ripetono l’intestazione). Immagini, codice colorato, tabelle e caselle restano come nel documento.

Avanti con **→**, **Spazio**, **PagGiù** o un clic; indietro con **←**, **Maiusc + Spazio**, **PagSu** o un clic sul bordo sinistro. **Home** e **Fine** vanno alla prima e all’ultima, **G** mostra tutte le diapositive in miniatura, **F** entra o esce dallo schermo intero, **B** rende lo schermo nero (un tasto qualsiasi per tornare). La barra in basso (numero, sezione, tempo trascorso) sparisce quando il mouse sta fermo. **Esc** esce e il documento torna alla sezione dell’ultima diapositiva mostrata.

## Caricamento

Se un’operazione richiede un momento, sul documento compare **Apertura di «Nome»…** con una barra che scorre in alto. Succede quando apri un documento molto grande, passi tra Lettura e Modifica in un documento grande, o apri una cartella con molti file. Le aperture veloci non mostrano nulla.

## Confronto tra immagini

Per mostrare com’era e com’è (due schermate di un programma, una procedura cambiata, una foto prima e dopo) metti le due immagini in un **confronto**: in **Modifica** selezionale e scegli **Blocchi › Confronto tra immagini** (senza selezione il blocco nasce vuoto: incolla o trascina dentro le due immagini). La prima immagine è «prima», la seconda «dopo»; le etichette sono i loro testi alternativi. Il confronto è sempre tra due immagini: se nel blocco ce ne sono di più, Itaca lo segnala e usa le prime due.

- **Cursore**: una linea divide le due immagini; trascinala (o usa le frecce della tastiera) per scoprire l’una o l’altra.
- **Sovrapposte**: la seconda immagine sopra la prima, con l’opacità da regolare tra «Prima» e «Dopo».
- **Affiancate**: una accanto all’altra, con la seconda a destra, sotto, a sinistra o sopra.

In **Modifica** il modo scelto resta nel documento (lo vede così anche chi lo apre dopo); **Immagini** mostra le due immagini per cambiarle. In **Lettura** si può guardare in un altro modo senza cambiare il documento. Nel file è un blocco `<div class="confronto-immagini" data-modo="cursore" markdown>` con le due immagini Markdown dentro: MkDocs le mostra una sotto l’altra, il PDF e Word affiancate con la didascalia, la documentazione portatile con lo stesso confronto di Itaca.

## Immagini allineate

Seleziona un’immagine in **Modifica** e usa il comando di allineamento della barra:

- **A sinistra** / **A destra**: l’immagine si affianca al testo, che le scorre intorno.
- **Al centro**: l’immagine sta da sola al centro della colonna.
- **Senza testo a lato**: l’immagine torna a sinistra, senza testo intorno.

Anche le immagini ridimensionate (salvate come `<img … width="…">`) si possono centrare e allineare. Ciò che è centrato, le linee orizzontali e i titoli principali non restano accanto a un’immagine affiancata: vanno sotto di lei.

## Loki, barchetta o slitta

In fondo al documento può comparire una piccola animazione in pixel art, a scelta in **Impostazioni › Aspetto › Animazione**: **Loki**, **Barchetta**, **Slitta** oppure **Nessuna** (predefinita). Con **Dimensione dell’animazione › Doppia ×2** l’animazione scelta diventa grande il doppio.

- **Loki**: un gatto bianco e nero che fa quello che vuole: cammina, si ferma, si siede, si lecca una zampa, si sdraia a dormire, ogni tanto esce dallo schermo e poi torna.
- **Barchetta**: una nave a remi che attraversa lentamente un mare largo quanto il documento, poi sparisce per un po’ e riparte da sinistra.
- **Slitta**: Babbo Natale sulla sua slitta, tirata da due renne (la prima ha il naso rosso), corre sulla neve da sinistra a destra, poi sparisce e ritorna. Scegliendo il tema **Natale** parte da sola; lasciando il tema torna l’animazione di prima (se nel frattempo non l’hai cambiata a mano).

L’animazione non intralcia: non si può cliccare, passa sotto i pannelli, si nasconde in **Modifica** (dove c’è la barra di formattazione) e non compare nel PDF. Si ferma quando la scheda non è visibile e, se nel sistema è attiva la riduzione del movimento, resta ferma (il gatto dorme, la barca è in mezzo al mare).

## Anteprima immagine

Un clic su un’immagine in **Lettura** (o nell’elenco dei file) apre l’anteprima, con lo stesso zoom dell’editor immagini: all’apertura l’immagine è adattata alla finestra e la percentuale indica la grandezza reale (100% = un pixel dell’immagine per pixel dello schermo, fino all’800%).

- `Ctrl/⌘` + rotella o pinch sul trackpad ingrandisce sotto il puntatore; la rotella da sola sposta l’immagine ingrandita, come il trascinamento.
- Usa − e + oppure fai clic sulla percentuale per scegliere lo zoom, anche nell’editor. Con `Ctrl/⌘ + 0` adatti l’immagine alla finestra e con `Ctrl/⌘ + 1` torni al 100%.
- **Doppio clic** sull’immagine: 100% sul punto cliccato, o di nuovo adattata.
- `←` e `→`, o le frecce in basso, passano alle altre immagini del documento; se hai aperto un file dall’elenco, a quelle della sua cartella. Con l’immagine ingrandita le frecce della tastiera la spostano.
- **Larghezza** (`L`) compare con le immagini molto alte: riempie la finestra in larghezza e si scorre.
- In alto ci sono **Copia** e **Modifica** (`E`), in basso le misure e il peso del file. I quadretti sotto l’immagine indicano le parti trasparenti.

## Modifica immagine

Per annotare un’immagine PNG, JPEG o WebP statica, aprila e scegli **Modifica immagine**, oppure, in **Modifica**, fai **doppio clic** sull’immagine nel documento. Un clic solo la seleziona: compaiono la maniglia per ridimensionarla e il pulsante **Modifica**. Con l’immagine selezionata, `Ctrl/⌘ + C` la **copia** (si incolla come immagine anche in Word, Paint, nella posta o nelle chat; incollata in Itaca diventa un riferimento allo stesso file, senza doppioni, e nel sorgente Markdown il suo `![…](…)`), `Ctrl/⌘ + X` la **taglia**, `Canc` o `Backspace` la **eliminano** (`Ctrl/⌘ + Z` la rimette) ed `Esc` toglie la selezione. Anche dall’anteprima (un clic sull’immagine in Lettura) l’immagine si copia con il pulsante **Copia** o `Ctrl/⌘ + C`.

- **Strumenti**, a sinistra: **Indica** (freccia `A`, rettangolo `R`, numero `N`, testo `T`, lente `Z`, riflettore `S`), **Disegna** (penna `P`, evidenziatore `H`, linea `L`, ellisse `O`) e **Togli** (oscura `X`, gomma `E`). In alto ci sono **Ritaglia** (`C`) e la rotazione, che valgono per tutta l’immagine. In una finestra stretta gli strumenti stanno in una riga che scorre. La prima volta che scegli Numero, Lente, Riflettore o Oscura, una piccola figura mostra cosa fa.
- **Seleziona** (`V`): fai clic su qualcosa che hai disegnato per **spostarlo**, allungarlo dai pallini, cambiargli **colore** o **spessore**, **duplicarlo** (`Ctrl/⌘ + D`) o **eliminarlo** (`Canc`). Le frecce lo spostano di 1 pixel, con **Maiusc** di 10. **Doppio clic** su un testo per riscriverlo. Con **Maiusc + clic** scegli più oggetti e con `Ctrl/⌘ + A` tutti: si spostano, si colorano, si duplicano e si eliminano insieme. Mentre sposti, una linea rosa segnala l’allineamento con un altro oggetto o con il centro dell’immagine (con `Alt/⌥` non si allinea). Quello che hai appena disegnato è già selezionato (tranne penna, evidenziatore e gomma). I tratti della gomma non si selezionano: si tolgono con Annulla. Dopo il salvataggio i segni fanno parte dell’immagine.
- **Organizza gli oggetti**. Con **Seleziona** trascina un riquadro attorno a più annotazioni. Dal menu **⋯** della selezione puoi allinearle o, se sono almeno tre, distribuirle a distanze uguali. **Raggruppa** (`Ctrl/⌘ + G`) le mantiene insieme. **Separa gruppo** (`Ctrl/⌘ + Maiusc + G`) le rende di nuovo indipendenti. **Porta avanti** e **Porta indietro** cambiano l’ordine di sovrapposizione senza oltrepassare ritagli, rotazioni o passaggi della gomma.
- **Colori recenti e stili preferiti**. Nel menu **⋯** accanto a **Salva** trovi gli ultimi cinque colori usati e puoi salvare fino a otto stili. Per riusare o rimuovere uno stile scegli lo stesso strumento. Nelle finestre strette qui trovi anche l’elenco degli strumenti.
- **Stile**: compaiono solo le opzioni che servono: colori rapidi o un colore a scelta, forma piena (`F`), tre spessori pronti e il cursore per quelli intermedi (`[` e `]`). Quando usi Seleziona o lavori in una finestra stretta, premi il pulsante con il colore per vedere la palette e gli spessori. Gli spessori si adattano alla grandezza dell’immagine.
- Tieni premuto **Maiusc** per tracciare linee e frecce orizzontali, verticali o a 45°, quadrati e cerchi.
- **Ritaglio**: trascina per scegliere l’area, poi spostala o allargala dagli angoli. Premi **Invio** per applicarlo ed **Esc** per annullarlo.
- **Rotazione** di 90° a sinistra o a destra, **Annulla** (`Ctrl+Z`) e **Ripeti** (`Ctrl+Y`), anche per spostamenti e correzioni.
- **Guide** (per documentare le schermate): **Numero** (`N`: un clic mette il passaggio dopo, trascinando una linea porta al punto da indicare; se ne elimini uno, gli altri si rinumerano), **Riflettore** (`S`: le zone scelte restano in luce, il resto si scurisce), **Lente d’ingrandimento** (`Z`: premi sul dettaglio e trascina dove mettere la lente; 2×, 3× o 4× con il pulsante **Ingrandimento**) e **Oscura** (`X`).
- **Oscura** copre di nero, con un filo chiaro che si vede anche sugli sfondi scuri, ed è definitivo: salvando, i pixel coperti vengono **cancellati dal file** (anche una lente su quella zona mostra nero) e Itaca ricontrolla il file prima di scriverlo. Il file salvato non ha i metadati dell’originale e Itaca non ne tiene la copia in `.itaca-backup`, quindi **Ripristina originale** non è più possibile. Con **Solo qui** l’originale resta in chiaro anche nelle altre copie dello stesso documento. Le copie fatte fuori da Itaca (altre cartelle, git, backup del computer) non vengono toccate.
- **Testo**: fai clic sull’immagine e scrivi direttamente lì. Colore e dimensione si possono cambiare mentre scrivi; `Esc` o un clic fuori confermano.
- **Zoom**: `Ctrl` + rotella o pinch sul trackpad, i pulsanti − e + in basso, `Ctrl+0` per adattare alla finestra e `Ctrl+1` per il 100%. Per spostarti tieni premuto **Spazio** e trascina, oppure usa la rotella.
- **Nome del file**: fai clic sul nome in alto per rinominare l’immagine (l’estensione resta invariata). Al salvataggio Itaca aggiorna tutti i documenti che la usano e sposta con lei la copia originale. `Invio` salva, `Esc` ripristina il nome.
- **Immagine usata più volte** nello stesso documento o in documenti diversi. Con **Solo qui**, la scelta predefinita, solo l’immagine selezionata cambia. Itaca crea una copia in `_allegati` al salvataggio della modifica, per esempio «foto (2).png». Se la modifichi ancora e compare una sola volta, Itaca aggiorna la stessa copia. Con **Ovunque** la modifica vale per tutte le immagini che usano quel file.
- **Salva una copia**. Nel menu **⋯** accanto a **Salva** puoi creare un file numerato nella stessa cartella, lasciando invariati l’originale e i riferimenti nei documenti. Se usi **Oscura**, ricorda che le informazioni nell’originale restano leggibili.
- **Salva** (`Ctrl+S`) sostituisce il file ed è attivo solo dopo una modifica. Il primo salvataggio conserva l’originale in `.itaca-backup`, nella cartella dell’immagine: **Ripristina originale** lo recupera ed è attivo solo se il file è diverso dall’originale. Se chiudi con modifiche aperte, puoi salvarle o scartarle.

## Diagrammi (draw.io)

Itaca usa l’editor ufficiale di **draw.io** (diagrams.net) per disegnare schemi, flussi, organigrammi e altri diagrammi. L’editor non è dentro Itaca: si carica da `embed.diagrams.net` solo quando apri un diagramma e si chiude con la finestra. Serve quindi la connessione a Internet. I diagrammi restano nella tua cartella.

- **Nuovo diagramma**: in **Modifica**, il pulsante **Diagramma** della barra di formattazione apre l’editor. Il nome si scrive in alto. Al primo salvataggio il diagramma viene inserito sotto il paragrafo del cursore, come immagine: `![Flusso](_allegati/Flusso.drawio.svg)`. Il file viene scritto in `_allegati` quando salvi il documento, come le immagini incollate.
- **Riaprire un diagramma**: in **Modifica** fai **doppio clic** sul diagramma, oppure selezionalo e scegli **Modifica diagramma**. In **Lettura** o dall’elenco dei file, aprilo e premi **Modifica diagramma** nell’anteprima. **Salva** scrive subito il file, **Salva ed esci** chiude anche l’editor, e le immagini nel documento si aggiornano. Se intanto il file è cambiato sul disco, per esempio perché l’ha modificato un collega, Itaca chiede prima di sostituirlo.
- **Formato**: un file `.drawio.svg` è un’immagine vettoriale che contiene anche il diagramma modificabile. Si vede come immagine ovunque, anche in MkDocs e in Word, e draw.io lo riapre così com’è. Itaca riconosce anche i **PNG modificabili** (`.drawio.png`, o un PNG esportato da draw.io con «Includi una copia del diagramma»), che restano PNG. Il diagramma si salva con l’aspetto che vedi nell’editor, chiaro o scuro, sfondo compreso; quelli nuovi nascono con lo sfondo bianco. I diagrammi salvati con versioni di Itaca precedenti alla 2.2.0 col tema scuro stanno su un foglio bianco, come i PDF.
- **Finestra**: il pulsante a destra la porta a **schermo intero**. La **×** o `Esc` chiudono l’editor; se ci sono modifiche non salvate draw.io chiede conferma.
- **Esportare** in PNG, JPEG, SVG, PDF, HTML, XML e negli altri formati di draw.io: menu **⋯ › Esporta come** nell’editor.
- **Librerie di forme**: sono quelle di draw.io. Con **⋯ › Nuova libreria › Browser** ne crei una: trascinaci le forme e salvala. Resta in questo browser e si riapre da sola a ogni diagramma. Con la matita della libreria la **importi** o la **esporti** come file `.xml`, per conservarla o darla a un collega. **⋯ › Apri libreria da › Dispositivo** apre quella di un altro.
- **Aspetto**: in **Impostazioni › Diagrammi** scegli il tema dell’editor: Semplice (all’inizio), Minimale, Schizzo, Classico, Atlas, oppure **Come scelto in draw.io**. Chiaro o scuro segue sempre il tema di Itaca.
- **Configurazione JSON**: sempre in **Impostazioni › Diagrammi** c’è tutta la configurazione dell’editor in un unico JSON. Contiene l’indirizzo, i parametri, il tempo massimo di attesa, le opzioni del salvataggio e la `config` di draw.io: colori, caratteri, stili, librerie mostrate. La parte `config` si modifica anche dall’editor, con **⋯ › Impostazioni › Configurazione**. Itaca conserva solo ciò che hai cambiato rispetto alla configurazione predefinita. **Ripristina** la riporta all’originale.
- Se draw.io non risponde entro 30 secondi, per esempio senza rete o per un blocco del firewall, la finestra lo dice e propone **Riprova**.

## Impostazioni

Al primo avvio: nessuna animazione, tema automatico, barra laterale a sinistra, documenti aperti in lettura, pannelli come descritto in **Spostare i pannelli**.

La casella **Cerca…** in alto a sinistra (o `Ctrl/⌘ + F` con le Impostazioni aperte) trova un’impostazione in tutte le schede insieme; la cambi direttamente nel risultato.

**Ripristina predefinite**, in basso a sinistra nella finestra, riporta tutte le impostazioni (aspetto, pannelli, documenti, file, PDF, diagrammi) a quelle del primo avvio, dopo una conferma. Restano la cartella di lavoro, le cartelle salvate, i percorsi delle cartelle, il tuo nome e i documenti.

Apri **Impostazioni** dall’icona in basso a destra, accanto al pulsante del tema, oppure con `Ctrl+,` (`Cmd+,` su Mac). Si chiude con **Esc**, con la **×** o con un clic fuori dalla finestra. Le sezioni sono a sinistra; ogni riga ha a destra il suo comando (interruttore, scelta o menu) e le opzioni compaiono solo quando servono, per esempio l’angolo solo se il riquadro sta nel documento. Le scelte restano salvate nel browser.

- **Aspetto**: tema (Laguna, Salvia, Terracotta, Indaco, Oceano, Ambra, Prugna, Rosa antico, Ardesia ognuno chiaro e scuro, e lo speciale **Natale**, sempre scuro: verde abete, rosso e la neve che cade nella barra laterale e si accumula in fondo, fino a un certo punto; il cumulo riparte da zero a ogni avvio o quando si torna al tema), modalità automatica/chiara/scura, dimensione del testo (80–140%: le parole dell’esempio scivolano al nuovo posto mentre sposti il cursore, e sotto vedi quante schermate occupa il documento aperto), carattere del documento (con grazie, senza grazie, monospaziato), larghezza della colonna (stretta, media, larga, piena), **animazione** in fondo al documento (Loki, barchetta, slitta di Babbo Natale o nessuna, normale o doppia), **barra laterale** a sinistra o a destra (`Ctrl+Maiusc+B`, `Cmd+Maiusc+B` su Mac, la mostra o la nasconde) e **Marchio**: dimensione del logo (normale, grande, più grande; solo il logo oppure logo e titolo) e posizione della versione (accanto al nome, sotto il nome, in basso nella barra di stato, oppure nascosta).
- **Pannelli**: **Indice del documento**, **Citato da** e **Grafo dei collegamenti** si accendono e spengono uno per uno; indice e citazioni si mettono insieme nella barra laterale o in un angolo del documento, il grafo nella barra laterale o nel documento (nello stesso angolo di indice e citazioni se anche loro sono nel documento). **Ordine** decide chi sta sopra. Si possono anche trascinare, vedi **Spostare i pannelli**. L’indice evidenzia la sezione che stai leggendo. **Documenti simili** (acceso all’inizio) mostra in fondo al documento quelli con tag in comune (vedi **Tag**).
- **Documenti**: come si apre un documento (lettura, modifica o sorgente Markdown), **Più documenti aperti** (uno, schede o affiancati: vedi **Più documenti aperti**), **Markdown mentre scrivi** (acceso all’inizio) e **Chiudi automaticamente** (spento all'inizio), vedi **Scrivere in Markdown**, e salvataggio automatico dopo una pausa di 2 s, 5 s, 15 s o 1 minuto. Il salvataggio automatico vale per i documenti già presenti sul disco. I documenti nuovi, quelli con immagini incollate non ancora salvate e quelli con sintassi avanzata si salvano ancora con **Salva**.
- **Assistente**: **Assistente AI**, **Leggi il testo nelle immagini** e **Ricerca per significato** (vedi le loro sezioni).
- **File**: conferma dell’eliminazione (conferma e nome digitato, oppure solo conferma), preselezione di «Aggiorna i collegamenti» quando rinomini o sposti (vale anche per gli spostamenti trascinando), **Documento iniziale** (vedi **Avvio**), **Documenti mostrati con** il nome del file o il titolo (vedi sopra), **Inserimento rapido** (il varco con il **+** tra due voci dell’elenco, spento all’inizio), **Bozze personali** (vedi **Cartelle salvate › Bozze personali**), il tuo nome, mostrato agli altri quando stai modificando un documento (se non l’hai mai scritto, Itaca lo ricava dall’utente del computer quando lo trova nel percorso della cartella; altrimenti resta vuoto), e **Icona di Itaca** (vedi sotto).
- **PDF**: intestazione, piè di pagina, **Tag sotto il titolo** (vale anche per Word, spento all’inizio) e se mostrare le opzioni a ogni esportazione. Il PDF usa sempre i colori chiari della tavolozza scelta, anche quando lavori con il tema scuro.
- **Diagrammi**: tema dell’editor draw.io e configurazione JSON (vedi **Diagrammi (draw.io)**).
- **Aggiornamenti**: la versione che usi, **Controlla ora**, le novità dell’ultima versione e se cercare gli aggiornamenti **all’avvio** (all’inizio) o **solo a mano** (vedi **Aggiornamenti**).

I menu a tendina (stile del paragrafo, Blocchi, Stili, scelte nelle finestre) usano la grafica di Itaca nei colori del tema invece del menu di sistema; sui dispositivi touch resta il selettore di sistema.

La versione di Itaca compare in una piccola etichetta accanto al nome, in alto nella barra laterale (oppure sotto il nome, in basso nella barra di stato o da nessuna parte, a scelta in **Impostazioni › Aspetto › Logo**), e nella finestra Impostazioni. Il logo è la galea di Itaca, con i suoi colori (uguali con ogni tavolozza, notturni con il tema scuro); nella scheda del browser l’icona è la stessa nave.

## Glossario

L’icona del libro in basso a destra, accanto a **Impostazioni**, apre il **Glossario** (anche con `Ctrl+/`, `Cmd+/` su Mac). Si chiude con **Esc**, con la **×** o con un clic fuori.

- **Scorciatoie**: tutte le scorciatoie da tastiera.
- **Markdown**: come scrivere titoli, enfasi, elenchi, liste di controllo, citazioni, collegamenti (anche wiki), immagini, allegati, tabelle e codice.
- **Material per MkDocs**: le estensioni che Itaca mostra e conserva, come ammonimenti, riquadri espandibili, schede, griglie, didascalie, opzioni dei blocchi di codice, diagrammi Mermaid, formule, evidenziato e tasti, icone ed emoji, CriticMarkup, note a piè di pagina, annotazioni, abbreviazioni, elenchi di definizioni e attributi.

Ogni voce ha un esempio da copiare con un clic. La casella **Cerca…** (o `Ctrl/⌘ + F`) cerca in tutte le schede del Glossario insieme.

## Finestre di conferma

Nelle finestre con un campo da compilare (rinomina, nuovo documento, collegamento…) **Invio** conferma come il pulsante principale.

## Icona di Itaca

Il logo di Itaca è una galea (disegno di Erevs26), che nella barra laterale ondeggia sul mare (si ferma in **Impostazioni › Aspetto › Logo**). In **Impostazioni › File › Icona di Itaca** puoi scaricarla per dare un’icona al file `Itaca Lite.html`; dopo il download compaiono le istruzioni.

- **Mac · PNG**: seleziona `Itaca Lite.html` nel Finder e premi `Cmd+I`; apri l’immagine scaricata, copiala (`Cmd+A`, `Cmd+C`), clicca l’icona piccola in alto nella finestra Informazioni e incolla (`Cmd+V`).
- **Windows · ICO**: Windows non permette di dare un’icona a un singolo file `.html`, quindi si usa un collegamento: tasto destro su `Itaca Lite.html` › *Mostra altre opzioni* › *Crea collegamento*, poi tasto destro sul collegamento › *Proprietà* › *Cambia icona…* › *Sfoglia* e scegli il file `.ico`.

L’icona va rimessa ogni volta che sostituisci il file con una nuova versione, anche quando Itaca si aggiorna da sola.

## Aggiornamenti

Le nuove versioni di Itaca sono pubblicate su GitHub, nelle [Release di eleamsi/itaca-lite](https://github.com/eleamsi/itaca-lite/releases).

- **Controllo**: all’apertura Itaca chiede a GitHub, una volta e in background, qual è l’ultima versione. In **Impostazioni › Aggiornamenti** puoi controllare quando vuoi con **Controlla ora** e scegliere **Solo a mano**: allora all’avvio Itaca non contatta GitHub.
- **Se c’è una versione nuova**: la pillola della versione diventa colorata con una freccia (clic = dettagli), sull’icona delle **Impostazioni** e sulla scheda **Aggiornamenti** compare un pallino, e in basso a destra un avviso con **Aggiorna** e **Novità** resta finché non lo chiudi con la **×** (per quella versione non torna; pillola e pallino restano). In **Impostazioni › Aggiornamenti** ci sono le novità della versione.
- **Aggiorna** (Chrome, Edge): Itaca chiede di salvare i documenti modificati, scarica il nuovo file da GitHub, controlla che sia completo e della versione giusta, lo scrive al posto del proprio file e si ricarica. Impostazioni, cartelle e schede restano. Se la cartella aperta è quella che contiene Itaca non chiede altro; altrimenti la prima volta ti chiede di scegliere il file `Itaca Lite.html` che stai usando (e se puoi modificarlo), poi se lo ricorda. Mentre lavora mostra a quale dei quattro passaggi è arrivato (controllo del file, download, copia di riserva, scrittura). Ogni passaggio ha un tempo massimo: se uno non risponde (cartella di rete lenta, dati del browser rovinati, GitHub irraggiungibile) Itaca dice dove si è fermata e perché, se il file è rimasto com’era, e propone **Aggiorna a mano**. Se qualcosa va storto il file non cambia.
- **Torna alla versione precedente**: la versione sostituita resta salvata nel browser; in **Impostazioni › Aggiornamenti** c’è **Torna alla X.Y.Z** Se il browser non riesce a salvarla, Itaca lo chiede prima di aggiornare (**Aggiorna senza copia** o **Annulla**); la versione precedente resta comunque scaricabile da GitHub.
- **Novità delle versioni**: le note di ogni versione sono dentro il file di Itaca, quindi si leggono anche senza connessione e senza andare su GitHub. Si aprono con un clic sulla pillola della versione accanto al nome (o in basso), oppure da **Impostazioni › Aggiornamenti › Novità delle versioni**: a sinistra le versioni raggruppate per **serie** (1.36, 1.35…) e per mese, ognuna con il titolo della novità principale; a destra una serie alla volta, con **Precedente** e **Successiva** in fondo. La casella **Cerca nelle note** trova una parola o una frase in tutte le versioni ed evidenzia i risultati. Dopo un aggiornamento un avviso in basso a destra propone le novità: la voce **Da quando hai aggiornato** le mostra tutte insieme, e le versioni che non avevi ancora visto hanno un pallino.
- **Safari e Firefox** (e Itaca aperta da un server web): il browser non può modificare file sul disco, quindi **Aggiorna** scarica il nuovo `Itaca Lite.html` nella cartella Download e spiega come metterlo al posto di quello che usi.

## Segnalazioni

Il pulsante con il fumetto nella barra in basso apre **Segnalazioni**: un problema, un’idea per una nuova funzionalità o una domanda su Itaca.

- **Nuova**: scegli il tipo (**Problema**, **Funzionalità**, **Altro**), scrivi un titolo e una descrizione e premi **Invia** (o `Ctrl/⌘ + Invio` nella descrizione). Si apre su GitHub la segnalazione già compilata: premi **Create** per inviarla (serve un account GitHub gratuito). Con **Includi versione e browser** il testo riporta anche versione di Itaca, browser e sistema operativo; non vengono mai inviati nomi di cartelle, documenti o percorsi.
- **Le mie**: tutte le segnalazioni inviate da questo browser, con la versione di Itaca da cui le hai mandate e lo **stato** ben visibile: *Da confermare su GitHub* (non hai ancora premuto Create), *Ricevuta*, *In lavorazione*, *Risolta nella X.Y.Z*, *Non prevista* o *Doppione*, più il numero di risposte e il collegamento alla discussione. Se una segnalazione è risolta in una versione più nuova della tua, c’è il collegamento agli **Aggiornamenti**.
- Lo stato si aggiorna aprendo **Le mie**, con **Aggiorna stato** e, se cerchi gli aggiornamenti all’avvio, anche all’apertura di Itaca. Quando cambia, il pulsante delle segnalazioni ha un pallino e la segnalazione è segnata come **Novità**.

## Documentazione portatile (Esporta in HTML)

**Esporta in HTML** (pulsante sopra l’elenco dei file, o **⋯ › Esporta in HTML…** su un documento, una cartella o una selezione) prepara una documentazione da mandare a chi non ha l’archivio: un collega in trasferta, un tecnico esterno.

- **Documenti**: tutta la cartella oppure **Solo alcuni**, scelti con le caselle (una cartella = tutti i suoi documenti) e un filtro. **Aggiungi i documenti collegati** aggiunge quelli citati dai documenti scelti. I collegamenti a documenti non esportati restano testo, con un suggerimento «non incluso».
- **Documentazione portatile**: **un unico file HTML** che si apre con un doppio clic in qualsiasi browser, anche senza rete, in sola lettura. Con **Allegati dentro il file** i PDF si vedono nella pagina (con **Apri** e **Scarica**) e gli altri allegati si scaricano con un clic; spento, restano solo le immagini. Gli allegati oltre 25 MB restano fuori; Itaca avvisa se il file supera i 20 MB. Se il browser di chi legge è impostato per scaricare i PDF invece di mostrarli, la pagina lo dice e resta **Scarica**.
- **Prima di salvare** mostra cosa entra nel file (con il peso stimato) e cosa resta fuori, con il motivo: documenti citati ma non scelti (con **Aggiungi**), allegati troppo grandi, file mancanti.
- **Cartella di pagine**: un file HTML per documento, con gli allegati accanto (il vecchio sito statico).
- **Copertina** con titolo e **nota per chi legge**; **Oscura le password**.
- Nel risultato: **ricerca** in tutti i documenti (`Ctrl/⌘ + K`, Invio apre il primo), **indice** laterale che si nasconde (`Ctrl + \`), **Precedente**/**Successivo**, tabelle come in Itaca. Un clic su un **percorso di rete** lo copia per incollarlo in Esplora file o nel Finder.

## Esportare in Word

**⋯ › Esporta in Word…** salva il documento come file **.docx**, da mandare a chi non usa Itaca o a chi chiede «il Word». Si sceglie dove salvarlo (in Safari e Firefox finisce nella cartella Download). Esporta quello che vedi, anche le modifiche non ancora salvate.

Il file usa gli stili veri di Word, quindi resta comodo da modificare: i titoli sono **Titolo 1–6** (compaiono nel riquadro di spostamento e in un sommario), gli elenchi sono elenchi puntati e numerati di Word, le tabelle hanno l’intestazione che si ripete su ogni pagina e i collegamenti a una sezione del documento portano a quel titolo. Le **note a piè di pagina** diventano note di Word, le **caselle** ☐/☒, le **immagini** sono incorporate (alla larghezza scelta, mai oltre la pagina) e i diagrammi Mermaid diventano immagini. Riquadri (avvisi, note, suggerimenti), citazioni e blocchi di codice stanno in un riquadro colorato; il codice mantiene i colori della sintassi. Le schede (`===`) diventano titoletti seguiti dal loro contenuto e le sezioni espandibili sono aperte. Pagina A4 con margini di 2 cm e numero di pagina in basso. I **tag** del documento diventano le **parole chiave** del file: le vedi in Word (File › Informazioni) e la ricerca di Windows le trova; con **Tag sotto il titolo** acceso nelle opzioni PDF compaiono anche come riga sotto il titolo.

PDF e file incorporati diventano una riga con il loro nome (un link se sono su Internet); i collegamenti ad altri documenti della cartella restano testo, perché chi riceve il file non ha la cartella. Pages e l’anteprima del Mac mostrano riquadri e tabelle più stretti di come li disegna Word.

## Versioni precedenti

Quando salvi un documento della cartella, Itaca può conservare una copia della versione che stai sostituendo, nella cartella nascosta `.itaca-versions`. Le copie sono di tutti quelli che lavorano sulla cartella e le regole sono uguali per tutti:

- **Nessuna copia** se il documento non è cambiato o se quella versione è già tra le copie.
- **Al massimo una ogni 15 minuti**, ma **subito** se il salvataggio accorcia il documento di almeno un quinto (una cancellazione per sbaglio) o se l’ultima versione l’aveva scritta un’altra persona.
- **Restano** sempre le ultime 20; delle più vecchie una all’ora per due giorni, una al giorno per un mese e una al mese per un anno. Lo sfoltimento lo fa chi salva, solo per quel documento.
- Esempio: apri un documento alle 9:00 e salvi alle 9:05, alle 9:12, alle 9:18 e alle 9:24. Restano la versione di quando l’hai aperto e quella delle 9:18. Se alle 9:31 cancelli per sbaglio metà del testo e salvi, la versione intera viene copiata subito.

**⋯ › Versioni precedenti…** (`Alt/⌥ + Maiusc + V`, anche dal menu ⋯ del file nell’elenco) mostra le copie divise per giorno, con l’ora e chi aveva fatto quella versione: **Confronto** con il testo di adesso o con la copia precedente, **Markdown** e **Anteprima**. **Ripristina questa versione** (o **Invio**) la mette nell’editor come modifica da salvare, annullabile con un solo `Ctrl/⌘ + Z`; la versione di adesso resta tra le copie. Le copie si eliminano a mano con la **×** (o `Canc`) e con **Elimina tutte le copie…**, sempre con una conferma. Rinominando o spostando un documento le copie lo seguono. Si spengono in **Impostazioni › File › Copie di sicurezza**; una copia non riuscita non ferma mai il salvataggio. Non portano le copie: l’invio **In un’altra cartella** e le modifiche fatte con altri programmi; le copie dei documenti eliminati restano.

Per riprendere solo un pezzo di una versione vecchia: **Copia blocco** (o **Tutto il punto**) nel **Confronto** e nell’**Anteprima**, **Copia** accanto a ogni punto nella vista **Markdown**. Si copia il Markdown originale, pronto da incollare (vale anche nello storico git).

## Bozza di emergenza

Se salvando la cartella non risponde (rete caduta, server spento, VPN scollegata), le modifiche non si perdono: Itaca le conserva in una **bozza solo su questo PC**, che resta anche chiudendo il browser. In basso un avviso dice chiaramente che non sono ancora nella cartella e che i colleghi non le vedono; mentre continui a scrivere, la bozza si aggiorna.

- **Quando la cartella torna raggiungibile** Itaca porta la bozza nel documento da sola (riprova quando torna la rete, quando torni sulla finestra e ogni tanto finché ci sono bozze). **Riprova** lo fa subito.
- **Se un collega ha cambiato il documento** nel frattempo, Itaca non lo sovrascrive. **Confronta** mette la versione nella cartella accanto alla tua bozza; da **Dettagli** puoi **aprire la bozza** per unire a mano le modifiche (Salva chiede prima di sovrascrivere), **salvarla come copia** accanto all’originale, **scaricarla** come file `.md` o **scartarla**. Lo stesso se il documento è stato tolto o rinominato.
- **Cambiare documento**: uscendo da un documento che non si è potuto salvare, **Lascia nella bozza** fa proseguire senza perdere niente.
- Una bozza di un’altra cartella si vede comunque nell’avviso e si può scaricare; arriva nella sua cartella quando la apri.

Le **Versioni precedenti** aiutano dopo un salvataggio riuscito; la bozza di emergenza tiene il lavoro che nella cartella non è mai arrivato.

## Versioni e confronto con git

Se la cartella aperta è un repository git (contiene la cartella `.git`), Itaca legge la cronologia da sola, senza programmi esterni: serve quando una procedura cambia e bisogna capire cosa è stato modificato, da chi e quando.

- **⋯ › Versioni e confronto…** apre le versioni del documento. A sinistra c’è la **linea del tempo a nodi**: ogni punto è un commit che ha cambiato il documento, dal più recente; le linee colorate mostrano i rami (un ramo laterale che si riunisce è una modifica fatta in parallelo), i punti cerchiati le unioni, le etichette i rami e i tag. In cima, con il punto tratteggiato, le **modifiche non ancora registrate** (nell’editor o sul disco).
- **Confronto**: il documento disegnato com’è, con il testo **aggiunto in verde** e quello **tolto in rosso barrato**; una barretta a sinistra segna ogni punto cambiato (grigia se è cambiata solo la formattazione). **↑ ↓** saltano da una modifica all’altra, **Solo le modifiche** nasconde le parti uguali lasciando i titoli. Si confronta la versione scelta con quella da cui deriva (cioè: cosa ha cambiato quel commit); per **confrontare due versioni qualsiasi** scegli la prima nell’elenco e premi il pulsante **Confronta** (l’icona che compare a destra della seconda passandoci sopra): quella versione prende il bordo rosso «confronto» e il testo va dalla più vecchia (rosso) alla più nuova (verde). Premendolo di nuovo si torna alla precedente. Lo stesso si fa dal menu **con** (anche con il testo di adesso) o con **Maiusc + clic** sulla versione.
- **Markdown**: le righe del file cambiate, con i numeri di riga e le parole modificate evidenziate; «mostra» apre le righe uguali nascoste.
- **Autori** (*chi ha cambiato questa riga*): ogni riga con chi l’ha scritta o cambiata per ultimo, la data e il messaggio del commit; il colore è più pieno per le modifiche recenti. Le righe arrivate da un ramo unito sono attribuite a chi le ha scritte nel ramo. Un clic sull’autore mostra il confronto di quella modifica. **⋯ › Chi ha modificato questo punto…** apre direttamente gli Autori con evidenziata la riga dove si trova il cursore.
- **Anteprima**: la versione com’era. **Ripristina nell’editor** la mette nell’editor (il file cambia solo premendo Salva).
- **Tutta la cartella** (anche da **Cartelle e file › Storico git della cartella…**): il grafo di tutti i commit del repository con rami, unioni ed etichette. Un clic su un commit mostra messaggio, autore, data e i **file cambiati** (nuovi, modificati, eliminati): aprendo un file si vede il confronto (per i documenti come nel Confronto, per gli altri file di testo riga per riga, per le immagini prima e dopo affiancate). **Versioni** passa alla cronologia di quel documento, **Apri** lo apre.

Itaca legge il repository e non lo modifica: commit, rami e push si fanno con git o con il programma che usi di solito.

## Modifica condivisa

Quando passi a **Modifica** o **Markdown** su un documento della cartella, Itaca lo segnala con un piccolo file in `.itaca-locks`, rinnovato ogni 30 secondi e rimosso quando smetti di modificare o chiudi la pagina. Chi apre lo stesso documento da un’altra scheda o da un altro computer che usa la stessa cartella (per esempio una cartella di rete o sincronizzata) lo vede in sola lettura, con l’indicazione **In modifica: nome**.

- Il documento resta leggibile; la modifica si sblocca da sola quando l’altro utente ha finito.
- **Il documento si aggiorna da solo.** Ogni volta che l’altro utente salva (anche con il salvataggio automatico), chi legge vede la versione nuova entro una decina di secondi, senza perdere il punto in cui si trova. Lo stesso vale per un documento aperto in Lettura e cambiato da un altro programma.
- Se Itaca si è chiusa senza rilasciare il documento, il blocco scade dopo circa 2 minuti e mezzo. Puoi anche premere **In modifica: nome** e scegliere **Modifica comunque**: la finestra dice quando l’altro ha salvato l’ultima volta e Itaca parte sempre dal testo più recente. L’altro utente passa in sola lettura; se ha modifiche non salvate riceve un avviso e il suo salvataggio automatico si ferma, così non sovrascrive il tuo lavoro: per salvare dovrà usare **Salva** e scegliere.
- Con le cartelle sincronizzate nel cloud il blocco arriva agli altri con il ritardo della sincronizzazione.

## Versioni

La prima versione è **1.0.0**, contrassegnata dal tag Git `v1.0.0`. Le versioni successive seguiranno lo schema `MAJOR.MINOR.PATCH`.

La versione corrente è indicata nel file HTML, nel tag `<meta name="version">`: aggiornala a ogni rilascio insieme al tag Git. Ogni versione ha anche una **Release** su GitHub con le novità e il file `Itaca-Lite-X.Y.Z.zip`, che contiene `Itaca Lite.html`: è da lì che Itaca legge gli aggiornamenti. Il file è dentro uno ZIP perché GitHub non accetta spazi nei nomi degli allegati e scaricato direttamente diventerebbe `Itaca.Lite.html`.
