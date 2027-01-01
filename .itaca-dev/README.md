# .itaca-dev

Strumenti per sviluppare Itaca Lite. Non servono per usarla: l'app è solo `Itaca Lite.html`.

## changelog/

Note della finestra «Novità». La fonte è il blocco
`<script type="application/json" id="itacaChangelog">` dentro `Itaca Lite.html`.

- `X.Y.Z.md` = testo della Release su GitHub senza «Come aggiornare»
- `dates.txt` = una riga «X.Y.Z AAAA-MM-GG» per versione

```
python3 build.py estrai      # ricrea X.Y.Z.md e dates.txt dall'HTML
python3 build.py             # rimette nell'HTML le note nuove o cambiate
python3 build.py controlla   # riscrivere deve lasciare l'HTML identico byte per byte
```

Prima del commit di una versione: scrivere `X.Y.Z.md`, aggiungere la data in `dates.txt`, lanciare `build.py`.

## assistente/

Assistente AI (Qwen). Si incorporano nell'HTML la libreria e il manuale; il motore (wasm) e il modello
si scaricano da Itaca.

```
python3 build.py               # libreria wllama → script #itacaQwenLib
python3 manuale.py             # README.md fino a «## Versioni» → script #itacaManual (la «Guida di Itaca»)
python3 manuale.py controlla   # errore se il manuale nell'HTML non corrisponde al README
```

A ogni rilascio, dopo aver aggiornato il README: `manuale.py`.

## critters/

Animazioni in pixel art (Loki, barchetta, slitta). Si versionano solo i sorgenti:
i PNG, `sprites.json`, `out.css`, `out.html` e `preview.html` vengono rigenerati.

```
python3 gen.py     # fotogrammi (griglie ASCII) → PNG + sprites.json
python3 build.py   # → out.css, out.html, preview.html (?m=cat|boat|sleigh)
```

Dopo una modifica bisogna ricopiare `out.css`, `out.html` e `critters.js` in `Itaca Lite.html`.
`scene.py` crea una scena ingrandita per controllare la linea di galleggiamento.

## itaca-icon.svg / itaca-icon.png

Icona di Finder per `Itaca Lite.html`: la galea del logo (dalla 2.0.0), sfondo trasparente.
L'SVG è l'uscita di `itacaIconSvg(1024)` (in console): il disegno vive solo nella testata (`#itacaLogo`).
Il PNG 1024 px si ottiene dall'SVG con Chrome headless (`--default-background-color=00000000 --screenshot`).

## File di prova

- `node .itaca-dev/prova-office.cjs` controlla le anteprime in un profilo temporaneo di Chrome. Per la sola prova servono Node, Playwright e Chrome. Crea i documenti in memoria usando le librerie già presenti in Itaca e il DOCX di prova.
- `node .itaca-dev/prova-contenuti-office.cjs` usa lo stesso ambiente e controlla regole condizionali, zoom e copia di immagini e grafici con appunti simulati, numerazione, forme, campi pagina e conversione Word in Markdown.
- `node .itaca-dev/prova-navigazione-office.cjs` controlla filtri e ordinamento su più colonne, copia, miniature, pagine affiancate e ricerca nelle due anteprime, anche in un riquadro stretto.
- `node .itaca-dev/prova-confronti.cjs` controlla più confronti aperti in schede: stato separato, riduci e riapri, file lenti, chiusura con modifiche, righe da un lato solo nascoste. Con una cartella come argomento salva le schermate.
- `node .itaca-dev/prova-scheda-confronto.cjs` controlla la scheda che apre un confronto da un documento (inserimento, modifica, annulla, file mancanti, esportazioni) e il riquadro Note della Panoramica.
- `node .itaca-dev/prova-fonti.cjs` controlla, con un modello finto, le domande su tutto il documento, la seconda ricerca con altre parole, «Cerca in tutta la cartella» e gli avvisi.
- `node .itaca-dev/prova-csv.cjs` verifica CSV e TSV locali, codifiche, separatori, intestazioni, copia, filtri e anteprime parziali nello stesso ambiente.
- `prova.docx`, `rotto.docx`: documenti Word incorporati (valido e rovinato)
- `testo/`: file di testo incorporati (txt, csv, json, html, svg, codice, un log da 5000 righe, un file vuoto)

## .gitignore

Esclude i file di sistema (`.DS_Store`, `Thumbs.db`) e i file generati delle animazioni,
così le regole valgono uguali su ogni PC.
