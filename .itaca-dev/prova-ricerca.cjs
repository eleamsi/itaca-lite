// node .itaca-dev/prova-ricerca.cjs [cartella dei cinque file E5] [HTML di confronto]
// Chrome offline, profilo isolato e cartella temporanea privata del browser.
const { chromium } = require('playwright');
const path = require('node:path');
const fs = require('node:fs');

async function verifica() {
  const check = (ok, name) => { if (!ok) throw Error(name); };
  for (const value of ['Non rilevata', 'Sensore guasto', 'N/D', null, 0]) {
    const book = XLSX.utils.book_new();
    const sheet = XLSX.utils.aoa_to_sheet([['Pompa acqua', value], ['Valvola vapore', 8],
      ['Serbatoio olio', 12], ['Compressore aria', 10]]);
    XLSX.utils.book_append_sheet(book, sheet, 'Misure');
    const file = new File([XLSX.write(book, { type: 'array', bookType: 'xlsx' })], 'dati.xlsx');
    const text = await qaSheetText(file);
    check(text.includes('A1: Pompa acqua' + (value === null ? '' : ' · B1: ' + value) +
      '\nA2: Valvola vapore · B2: 8\nA3: Serbatoio olio · B3: 12\nA4: Compressore aria · B4: 10'), text);
  }
  let folder = await (await navigator.storage.getDirectory()).getDirectoryHandle('Prova', { create: true });
  async function write(name, data) {
    const stream = await (await folder.getFileHandle(name, { create: true })).createWritable();
    await stream.write(data);
    await stream.close();
  }
  const zip = new JSZip();
  zip.file('word/document.xml', '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>KAPPA-713</w:t></w:r></w:p></w:body></w:document>');
  await write('codice.docx', await zip.generateAsync({ type: 'blob' }));
  await write('Indice.md', '# Indice');
  await showFolder(folder, () => true, 'Indice.md');
  settings.assistant = settings.assistantFiles = true;
  await qaAttachSync();
  const ask = async (q, only = '') => (await qaSources(q, () => true, only)).sources;
  for (const only of ['', 'codice.docx']) {
    check((await ask('KAPPA-713', only))[0]?.text === 'KAPPA-713', 'Codice esatto ' + only);
    for (const q of ['KAPPA-714', 'KAPPA 714', 'KAPPA-713/A'])
      check(!(await ask(q, only)).length, q + ' ' + only);
  }
  settings.assistant = settings.assistantFiles = false;
  folder = await (await navigator.storage.getDirectory()).getDirectoryHandle('Documenti', { create: true });
  await write('Pompa.md', '# Pompa\nLa pressione della pompa KAPPA-713 deve essere 8 bar, salvo durante lo spurgo.');
  await write('Mobile.md', '# Telefonia\nPer elencare le SIM eseguire listsims.exe dal terminale.');
  await write('Test.md', '# Prova\n' + 'Procedura per il collaudo delle valvole pneumatiche. '.repeat(80));
  // Domande e criteri fissati prima di confrontare le due versioni. Per le procedure
  // contano anche l'eccezione e il comando nell'estratto effettivo.
  const docs = {
    'Copie.md': '---\ntags: [reparto]\nstatus: da-finire\nscadenza: 2020-01-01\n---\n# Sicurezza\n## Backup\nPer posticipare il backup pianificato selezionare Domani nel calendario delle copie di sicurezza.',
    'Manuale.md': '# Introduzione\nProcedura per il collaudo delle valvole pneumatiche.\n## Copie\nPer posticipare il salvataggio dei dati scegliere venerdì.',
    'Rete.md': '# Gateway\nLa macchina invia i dati al gateway. Il server riceve i messaggi, non li invia.',
    'Errore.md': '# ReportServer\nUna causa possibile del blocco di ReportServer è il disco pieno. Verificare lo spazio disponibile.',
    'Linea.md': '# Infrastruttura\n## Reparto Est\n### Ripristino\nRiavviare il terminale con il pulsante verde.\n## Reparto Ovest\n### Ripristino\nRiavviare il terminale con il pulsante blu.',
    'Controlli.md': '# Verifiche\n## Manutenzione\n' + 'Verificare il registro delle operazioni. '.repeat(13) +
      '\n\n1. Fermare il motore.\n2. Sbloccare il selettore di emergenza.\n3. Premere il tasto giallo.\n\n> Attenzione: non agire durante lo scarico.\n\n' +
      'Aggiornare il registro del turno. '.repeat(40),
    // Un riferimento lungo con le stesse parole sparse non deve battere la guida giusta.
    'Riferimento.md': '# Riferimento\n## Tabella\n' + Array.from({length: 60}, (_, i) =>
      ['Il registro del nastro è libero.', 'La velocità è in metri al minuto.', 'Il trasportatore è spento.', 'Il limite dipende dal modello.'][i % 4] + ' Voce descrittiva senza altro contenuto utile, ripetuta per occupare spazio nella pagina. '.repeat(4)).join('\n\n'),
    'nastro-trasportatore.md': '# Regolare il nastro trasportatore\n## Limiti\nVelocità limite: 12 metri al minuto.',
    'Archivio.md': '# Archivio\n## Diagnosi\n' + Array.from({length: 50}, (_, i) =>
      (i + 1) + '. ' + (i === 45 ? 'Per ricostruire il catalogo eseguire rebuild.exe, salvo durante la replica.' : 'Verificare lo stato di avanzamento della fase corrente.')).join('\n')
  };
  for (const [name, body] of Object.entries(docs)) await write(name, body);
  await showFolder(folder, () => true, 'Mobile.md');
  queueTagIndex();
  async function until(fn) {
    for (let i = 0; i < 300; i++) {
      if (fn()) return;
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    throw Error('Tempo scaduto ' + fn);
  }
  await until(() => searchIndex.entries.get('Pompa.md')?.content);
  await until(() => Object.keys(docs).every(name => searchIndex.entries.get(name)?.content));
  settings.assistant = true;
  const [speed] = await ask('Qual è il limite di velocità del nastro trasportatore?');
  check(speed?.path === 'nastro-trasportatore.md' && speed.text.includes('12 metri'), 'Guida breve prima del riferimento lungo');
  check((await ask('Il valore 3 della velocità del nastro trasportatore?')).length, 'Una parola con una cifra non è una sigla');
  settings.assistant = false;
  const items = [];
  cmdkFindDocuments('"8 bar"', items);
  check(items.some(item => item.path === 'Pompa.md'), 'Frase esatta senza modelli');
  const filters = () => {
    for (const [q, expected] of [['SIM #reparto', false], ['backup #reparto stato:da-finire scadenza:scadute', true], ['"disco libero"', false], ['"disco pieno"', true]]) {
      const results = [];
      cmdkFindDocuments(q, results);
      check(results.some(x => x.kind === 'doc') === expected, q);
    }
  };
  filters();
  const indexed = indexMarkdown('# Prova\n\nPrima riga.\n\n1. Primo passo\n2. Secondo passo\n\n> Attenzione: fermarsi.\n\n\x60\x60\x60\ncomando\n\x60\x60\x60');
  if (indexed.breaks) {
    const starts = indexed.breaks.map(at => indexed.text.slice(at, at + 5));
    check(starts.join('/') === 'Prima/Primo/Atten/coman', 'Confini dei blocchi ' + starts);
    const secret = indexMarkdown('# Prova\n## Chiave `ABCXYZ`{.password}\n### Dettagli\nEsempio riservato.');
    check(!JSON.stringify(e5Doc('segreto.md', secret)).includes('ABCXYZ'), 'Password nel percorso dei titoli');
    check(!e5Doc('Copie.md', getSearchContent('Copie.md')).text.includes('scadenza:'), 'Metadati nel passaggio');
  }
  if (typeof qaEvidence === 'function') {
    const sources = qaDocSources('Test.md', Array.from({ length: 10 }, (_, i) =>
      '## Verifica\n' + (i === 9 ? 'Controllo finale della valvola' : 'Fase ' + i)).join('\n'), 3600, qaTerms('valvola'));
    check(sources.at(-1)?.nth === 9 && sources.at(-1).text.includes('valvola'), 'Ultima sezione omonima');
    const cited = new Set();
    const answer = qaFormat('**Fase [2]** e `[3]` e [99]', sources, cited);
    check(cited.size === 1 && cited.has(2) && answer.querySelectorAll('.asst-cite').length === 1, 'Citazioni valide');
    const panel = qaEvidence({sources}, cited, 'cmdk');
    check(panel.querySelectorAll('.asst-source').length === 1, 'Solo la fonte citata');
    const expanded = qaEvidence({sources, showSources:true}, cited, 'side');
    check(expanded.querySelectorAll('.asst-excerpt').length === sources.length, 'Passaggi consultabili');
    check(qaQuestion('Cosa devo fare?', true) && !qaQuestion('test #tag', true), 'Domanda nel documento');
    for (const q of ['Che programma si usa per vedere le SIM installate?', 'Quale comando mostra le schede SIM?'])
      check((await ask(q))[0]?.text.includes('listsims.exe'), 'Eseguibile e sigla senza E5');
  }
  if (!document.getElementById('e5FilesTest')) return 'Excel, Word e ricerca senza modelli OK';
  settings.semanticSearch = true;
  await e5Install([...document.getElementById('e5FilesTest').files]);
  await e5Sync();
  await until(() => e5Ready() && e5.status?.ready && e5.status.ready === e5.status.total);
  filters();
  const q = 'pressione della pompa KAPPA-714';
  e5Results(q);
  await until(() => e5.results.get(foldSearch(q))?.hits?.length);
  check(!e5Matches(q).length && !(await ask(q)).length, 'Codice simile con E5');
  const hits = (await e5Call('query', { text: 'collaudo', only: 'Test.md' })).hits;
  check(hits.length === 1 && hits[0].path === 'Test.md', 'Una sola sezione nel documento richiesto');
  check((await ask('come elenco le SIM'))[0]?.text.includes('listsims.exe'), 'Fonte SIM');
  check(!(await ask('temperatura di Marte')).length, 'Fonte estranea');
  const cases = [
    ['rinviare la copia automatica', 'Copie.md', /Domani/],
    ['come rimandare il backup automatico', 'Copie.md', /Domani/],
    ['come posticipare la copia di sicurezza', 'Copie.md', /Domani/],
    ['pressione della pompa KAPPA-713', 'Pompa.md', /8 bar.*spurgo/],
    ['come elenco le SIM', 'Mobile.md', /listsims.exe/],
    ['perché ReportServer si blocca', 'Errore.md', /possibile.*disco pieno/],
    ['chi invia i dati al gateway', 'Rete.md', /macchina invia.*non li invia/],
    ['ripristino terminale reparto Ovest', 'Linea.md', /blu/],
    ['ripristino terminale reparto Est', 'Linea.md', /verde/],
    ['come sbloccare il selettore di emergenza', 'Controlli.md', /Sbloccare.*non agire/s],
    ['come ricostruire il catalogo', 'Archivio.md', /rebuild.exe.*replica/],
    ['pressione della pompa KAPPA-714'], ['ricetta torta di mele'], ['temperatura di Marte'],
    ['orari del traghetto'], ['quale backup del telescopio lunare'],
    // Seconda serie di controllo, separata dai casi usati per regolare i pesi.
    ['chi riceve i messaggi dalla macchina', 'Rete.md', /server riceve/],
    ['il disco pieno può bloccare ReportServer', 'Errore.md', /possibile.*disco pieno/],
    ['quale comando mostra le schede SIM', 'Mobile.md', /listsims.exe/],
    ['come differire il salvataggio programmato', 'Copie.md', /Domani/],
    ['quando non devo sbloccare il selettore', 'Controlli.md', /non agire/],
    ['quale tasto serve per il ripristino a Ovest', 'Linea.md', /blu/],
    ['costo della scheda SIM'], ['chi ha scritto il manuale del gateway']
  ];
  const rows = [];
  for (const [question, path, evidence] of cases) {
    const reply = await e5Call('query', { text: question });
    e5.results.set(foldSearch(question), reply);
    const results = [];
    cmdkFindDocuments(question, results);
    const list = results.filter(x => x.kind === 'doc');
    const sources = await ask(question);
    rows.push({ question, first: list[0]?.path || '-', expected: path || '-',
      rank: path ? sources.findIndex(x => x.path === path && evidence.test(x.text)) + 1 : null,
      sources: sources.map(x => x.path || x.doc).join(', ') || '-' });
  }
  if (indexed.breaks) {
    check(rows.slice(0, 11).every(r => r.rank === 1 && r.first === r.expected), 'Passaggio principale');
    check(rows.filter(r => r.rank === null).every(r => r.sources === '-'), 'Domanda senza risposta');
    check(rows[7].sources === 'Linea.md' && rows[8].sources === 'Linea.md', 'Reparti confusi');
  }
  return rows;
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ offline: true });
    // Origine isolata per la cartella privata OPFS, senza server né richieste esterne.
    await page.route('https://itaca.test/', route => route.fulfill({
      path: process.argv[3] || path.resolve(__dirname, '../Itaca Lite.html'), contentType: 'text/html'
    }));
    await page.goto('https://itaca.test/');
    const dir = process.argv[2];
    if (dir) {
      await page.evaluate(() => document.body.append(Object.assign(document.createElement('input'),
        { type: 'file', multiple: true, id: 'e5FilesTest' })));
      await page.locator('#e5FilesTest').setInputFiles(fs.readdirSync(dir)
        .filter(name => /\.(onnx|mjs|wasm|json)$/i.test(name)).map(name => path.resolve(dir, name)));
    }
    const timer = setTimeout(() => browser.close(), 60000);
    try { console.table(await page.evaluate(verifica)); } finally { clearTimeout(timer); }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
