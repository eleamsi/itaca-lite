// Chrome offline. Argomento facoltativo: cartella dei cinque file E5. Nessun modello generativo.
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const fs = require('node:fs');

async function verifica() {
  const check = (ok, name) => { if (!ok) throw Error(name); };
  const wait = async fn => {
    for (let i=0; i<100; i++) {
      if (fn()) return;
      await new Promise(resolve => setTimeout(resolve, 25));
    }
    throw Error('Attesa scaduta ' + fn);
  };
  const sel = s => document.querySelector(s);
  document.querySelectorAll('dialog[open]').forEach(x=>x.close());
  const md = '# Test\n\n~~~js\nconst limite = 8;\nconsole.log(limite);\n~~~\n\n~~~js\nconst limite = 9;\nconsole.log(limite);\n~~~';
  resetDoc(md, 'Test.md');
  check(!e5On() && !qaOn() && !settings.assistantFiles && !ocrOn() && !e5State().worker && !qaState().engine && !ocrState().worker, 'Primo avvio senza modelli');
  check(!sel('.editor .code-ask').offsetWidth && !sel('#assistantTextRow'), 'Interfaccia spenta');
  settings.assistant = true;
  document.documentElement.classList.add('asst-on');
  const state = qaState();
  qaEnsureEngine = async () => { throw Error('Avvio inatteso'); };
  Object.assign(state, {support:'', info:{model:null,engine:null,kept:[]}});
  qaBrowserFree = async () => 3000000000;
  const setup = qaDownload();
  await wait(()=>sel('#dialog input[name=model]'));
  const radio = id => sel('#dialog [value="'+id+'"]');
  radio('9b').click();
  check(radio('browser').disabled && radio('folder').checked, 'Spazio insufficiente per 9B');
  radio('4b').click();
  check(radio('browser').checked && !radio('browser').disabled, 'Ricalcolo dello spazio');
  radio('folder').click();
  radio('2b').click();
  check(radio('folder').checked, 'Scelta cartella esplicita');
  $('dialog').close('cancel');
  await setup;
  check(!state.engine, 'Nessun avvio');
  const record = model => ({model:model.id,size:model.size,browser:true});
  state.info = {model:record(qaModels[1]),engine:true,kept:[record(qaModels[2])]};
  qaChanged(true);
  check(!$('assistantManage').hidden && !$('assistantSwitch').hidden, 'Gestione modelli');
  const change = qaDownload(true);
  await wait(()=>sel('#dialog input[name=model]'));
  check(radio('2b').checked && sel('.asst-fresh').hidden && $('dialogOK').textContent === 'Usa questo', 'Riuso profilo');
  $('dialog').close('cancel');
  await change;
  const q = 'È possibile filtrare i dati?';
  const text = ('È possibile aprire i dati. '.repeat(33)+'\n\n').repeat(6) + '## Address Space Filter\nPer configurare il filtro usa le opzioni dei dati.';
  const passages = qaFileSources('test.pdf', text, qaTerms(q));
  check(passages.some(p=>p.text.includes('filtro')) && new Set(passages.map(p=>p.text)).size === passages.length, 'Passaggi pertinenti e distinti');
  localStorage.setItem(qaStyleKey, qaOldStyles[0]);
  check(qaStyle() === qaDefaultStyle, 'Migrazione stile');
  const custom = 'In italiano. Se devi fare X, apri Y [n].';
  localStorage.setItem(qaStyleKey, custom);
  check(!qaPrompt(q, passages).includes('apri Y') && qaStyle() === custom, 'Preferenze personalizzate');
  const line = 'Puoi configurare il filtro dal pannello [1].';
  check(qaRepeatedAt(line.repeat(2)) === -1, 'Due frasi');
  check(qaRepeatedAt('Apri la porta numero 4. Apri la porta numero 5. Apri la porta numero 6.') === -1, 'Valori diversi');
  const pair = line+' Verifica le opzioni del menu. ';
  check(qaRepeatedAt(pair.repeat(3)) === pair.trimEnd().length, 'Ciclo di due frasi');
  check(qaRepeatedAt('Il limite massimo vale 1.5 bar. Il limite massimo vale 2.5 bar. Il limite massimo vale 3.5 bar.') === -1, 'Decimali diversi');
  let prompt, sent = 0;
  state.engine = {
    async tokenize(){return [1];},
    async createCompletion(request) {
      prompt = request.prompt;
      for (let i=0;i<8;i++) {
        request.abortSignal.throwIfAborted();
        sent++;
        request.onData({choices:[{text:line+' '}]});
      }
    }
  };
  qaSources = async () => ({sources:passages,dropped:0});
  qaChatOpen();
  const turn = () => qaChat.turns.at(-1);
  const firstAsk = qaChatAsk(q, {scope:'folder'});
  check(qaInUse(), 'Modello occupato');
  await firstAsk;
  check(!qaInUse() && sel('#asstLog').textContent.includes('ripete'), 'Avviso di ripetizione');
  check(turn().phase === 'done' && turn().repeated && turn().text === line && sent === 3 && !state.running, 'Interruzione ciclo');
  state.engine.createCompletion = async request => {
    prompt = request.prompt;
    request.onData({choices:[{text:'Il valore è 8.'}]});
  };
  await qaChatAsk(q, {scope:'folder'});
  check(turn().text === 'Il valore è 8.' && !turn().repeated, 'Domanda successiva');
  const before = getMarkdown();
  sel('.editor .code-ask').click();
  check(qaChat.quote.text.includes('limite = 8') && !qaChat.quote.text.includes('limite = 9'), 'Blocco corrente');
  sel('#asstIdeas button').click();
  await wait(()=>turn().scope === 'text' && turn().phase === 'done');
  check(prompt.includes('limite = 8') && prompt.includes('Cosa fa') && !prompt.includes('limite = 9') && before === getMarkdown(), 'Domanda di sola lettura');
  sel('#asstQuoteDrop').click();
  check(!qaChat.quote && qaChatScope() !== 'text', 'Testo tolto');
  qaChatOpen(false);
  await openCompare('b:0','b:1');
  sel('.cmp-ask').click();
  sel('.aw-code-ideas button').click();
  await qaWriteRun(qaWriteState);
  check(prompt.includes('SINISTRA') && prompt.includes('limite = 8') && prompt.includes('DESTRA') && prompt.includes('limite = 9'), 'Entrambi i blocchi');
  qaWriteDialog.close();
  await wait(()=>!qaWriteState);
  check(compareDialog.open && before === getMarkdown(), 'Confronto intatto');
  compareState.left = {...compareState.left, text:'comune\n'.repeat(500)+'vecchio'};
  compareState.right = {...compareState.right, text:'comune\n'.repeat(500)+'nuovo'};
  renderCompare();   // come fa Itaca dopo ogni modifica ai testi
  qaCompareBlocks();
  check(qaWriteState.text === '- vecchio\n+ nuovo', 'Confronto lungo');
  qaWriteDialog.close();
  await wait(()=>!qaWriteState);
  compareDialog.close();
  await setDocumentMode('edit');
  const field = sel('.editor .code-editor');
  field.focus();
  field.setSelectionRange(6,12);
  sel('.editor .code-ask').click();
  check(qaChat.quote.text === 'limite', 'Selezione codice');
  qaChatOpen(false);
  const el = document.createElement('div');
  el.textContent = 'testo';
  qaFade({},el);
  check(!el.querySelector('.asst-fade'), 'Movimento ridotto');
}

async function download(real) {
  const check = (ok, name) => { if (!ok) throw Error(name); };
  settings.semanticSearch = true;
  await e5Start();
  let folder = 0;
  window.showDirectoryPicker = async () => {
    folder++;
    throw new DOMException('annullato','AbortError');
  };
  const first = e5Download();
  document.querySelector('#dialog [name=copy]').click();
  $('dialogOK').click();
  await first;
  check(folder === 1, 'Cartella facoltativa');
  window.fetch = async () => new Response('file errato');
  const second = e5Download();
  $('dialogOK').click();
  await second;
  check(folder === 1 && e5State().message.includes('atteso'), 'Controllo integrità');
  window.fetch = (_, {signal}) => new Promise((resolve,reject) => signal.addEventListener('abort',()=>reject(signal.reason)));
  const stop = e5Download();
  $('dialogOK').click();
  for(let i=0; i<100 && !e5State().download; i++) await new Promise(resolve=>setTimeout(resolve,15));
  $('semanticModelCancel').click();
  await stop;
  check(!e5State().busy && e5State().message.includes('annullato'), 'Annullamento');
  if (!real) return;
  const list = [...$('testFiles').files];
  window.fetch = async url => new Response(list.find(file=>url.endsWith('/'+file.name)));
  const third = e5Download();
  $('dialogOK').click();
  await third;
  check(folder === 1 && e5State().state === 'ready', 'Installazione E5 '+e5State().message+' '+e5State().detail);
  e5Stop();
  check(await e5Start(), 'Riapertura E5 offline');
  let files = 0;
  window.showDirectoryPicker = async () => ({name:e5SaveFolder, async getFileHandle(name){
    files++;
    return {getFile: async()=>list.find(x=>x.name===name)};
  }});
  window.fetch = async () => { throw Error('Download duplicato'); };
  const again = e5Download();
  document.querySelector('#dialog [name=copy]').click();
  $('dialogOK').click();
  await again;
  check(files === 5 && e5State().state === 'ready' && !e5State().message, 'Riuso dalla cartella');
}
(async()=>{
  const b = await chromium.launch({channel:'chrome'});
  try {
    const page = await b.newPage({offline:true,reducedMotion:'reduce'});
    const errors = [];
    page.on('pageerror',e=>errors.push(e));
    const app = pathToFileURL(path.resolve(__dirname,'../Itaca Lite.html')).href;
    await page.goto(app);
    await page.evaluate(verifica);
    await page.emulateMedia({reducedMotion:'no-preference'});
    if (!await page.evaluate(()=>qaFadeOn())) throw Error('Dissolvenza');
    await page.reload();
    await page.evaluate(()=>{
      document.querySelectorAll('dialog[open]').forEach(x=>x.close());
      document.body.append(Object.assign(document.createElement('input'),{id:'testFiles',type:'file',multiple:true}));
    });
    const dir=process.argv[2];
    if(dir) await page.locator('#testFiles').setInputFiles(fs.readdirSync(dir).filter(x=>!x.startsWith('.')).map(x=>path.resolve(dir,x)));
    await page.evaluate(download,Boolean(dir));
    await page.evaluate(() => {
      Object.assign(settings, {assistant:true, assistantFiles:true, ocr:true});
      Object.assign(qaState(), {support:'simulata', info:{model:null,engine:null,kept:[]}});
      document.documentElement.classList.add('asst-on');
      storeSettings();
      openSettings('assistant');
      $('settingsReset').click();
    });
    await page.locator('#dialogOK').click();
    await page.waitForFunction(() => !settings.assistant, null, {timeout:3000});
    const off = () => !e5On() && !qaOn() && !settings.assistantFiles && !ocrOn() &&
      !e5State().worker && !qaState().engine && !ocrState().worker && !document.documentElement.matches('.asst-on,.ocr-on');
    if (!await page.evaluate(off)) throw Error('Ripristino senza riavvio');
    await page.reload();
    if (!await page.evaluate(off)) throw Error('Ripristino dopo riavvio');
    await page.evaluate(async real => {
      settings.semanticSearch = true;
      const opening = e5Start();
      settings.semanticSearch = false;
      e5SettingChanged();
      await opening;
      if (e5State().worker) throw Error('Spegnimento durante avvio E5');
      if (real) {
        settings.semanticSearch = true;
        if (!await e5Start()) throw Error('Modello E5 perso nel ripristino');
        e5Stop();
      }
    }, Boolean(dir));
    if(errors.length)throw errors[0];
    console.log('OK configurazione, ciclo, istruzioni, codice, confronto, movimento, E5'+(dir?' con file reali':' simulato'));
  } finally {await b.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
