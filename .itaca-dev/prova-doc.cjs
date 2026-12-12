// Prova offline. Passare la cartella locale con simple-table.doc, testPictures.doc,
// Word6.doc e PasswordProtected.doc da https://github.com/apache/poi/tree/trunk/test-data/document
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');

async function fixtures(input) {
  const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  const read=s=>XLSX.CFB.read(bytes(s),{type:'array'});
  // Combina due campioni pubblici in memoria. Sostituisce un carattere iniziale
  // della prima frase con il primo JPEG del secondo file, prima della tabella.
  const table=read(input.table), pictures=read(input.images);
  const entry=XLSX.CFB.find(table,'/WordDocument');
  const word=Uint8Array.from(entry.content), view=new DataView(word.buffer);
  const source=XLSX.CFB.find(pictures,'/WordDocument').content;
  if (view.getUint32(24,true)!==1024 || view.getUint32(28,true)!==1264 || source[3010]!==29)
    throw Error('Campioni di prova diversi da quelli previsti');
  const page=word.subarray(1536,2048), runs=new DataView(page.buffer,page.byteOffset,512);
  word[1024]=1;
  page.fill(0);
  [1024,1025,1264].forEach((fc,i)=>runs.setUint32(4*i,fc,true));
  page[12]=225;
  page[511]=2;
  page.set(source.slice(3010,3040),450);
  entry.content=word;
  XLSX.CFB.utils.cfb_add(table,'/Data',Uint8Array.from(XLSX.CFB.find(pictures,'/Data').content.slice(0,0x116f0)));
  const combined=Uint8Array.from(XLSX.CFB.write(table,{type:'array'}));
  const filesToTest={'Archivio.DOC':combined,'Antico.doc':bytes(input.old),'Protetto.doc':bytes(input.password),'Controllo.docx':bytes(input.control)};
  for(const [name,data] of Object.entries(filesToTest)) files.set(name,{getFile:async()=>new File([data],name)});
  document.querySelectorAll('dialog[open]').forEach(n=>n.close());
  const host=document.createElement('div');
  host.id='testDOC';
  host.style='position:fixed;inset:0;overflow:auto;background:white;z-index:999999';
  document.body.append(host);
  window.tryEmbed=async name=>{
    host.replaceChildren(...renderedPdfEmbed('![Prova]('+name+')'));
    decoratePdfEmbeds(host,true);
    await loadPdfEmbeds(host,'test.md',[]);
    const box=host.querySelector('[data-ext="pdf"]');
    const frame=box.querySelector('iframe');
    frame.style='display:block;width:326px;height:560px';
    return [box.dataset.pdfState,box.querySelector('.pdf-status').textContent,
      box.querySelector('[data-pdf-action="inline"]').hidden,box.querySelector('[data-pdf-action="download"]').hidden];
  };
  return (await readAsDataUrl(await files.get('Archivio.DOC').getFile())).split(',')[1];
}

async function verify(browser,dir) {
  const context=await browser.newContext({offline:true,acceptDownloads:true});
  const p=await context.newPage(), requests=[],errors=[];
  context.setDefaultTimeout(10000);
  context.on('request',req=>{if (/^https?:/.test(req.url())) requests.push(req.url())});
  context.on('weberror',e=>errors.push(String(e.error())));
  let workers=0;
  p.on('worker',worker=>{if(worker.url().startsWith('blob:'))workers++});
  // Escludi il controllo facoltativo di nuove versioni, estraneo all’anteprima.
  await p.addInitScript(()=>{
    if (location.protocol==='file:') localStorage.setItem('itaca-settings',JSON.stringify({updateCheck:'manual'}));
  });
  await p.goto(pathToFileURL(path.resolve(__dirname,'..','Itaca Lite.html')).href);
  const load=(name,root=dir)=>fs.readFileSync(path.join(root,name),'base64');
  const original=await p.evaluate(fixtures,{table:load('simple-table.doc'),images:load('testPictures.doc'),
    old:load('Word6.doc'),password:load('PasswordProtected.doc'),control:load('prova.docx',__dirname)});
  const embed=name=>p.evaluate(name=>tryEmbed(name),name);
  const frame=async()=> (await p.locator('#testDOC iframe').elementHandle()).contentFrame();
  const action=action=>p.evaluate(action=>runPdfAction(document.querySelector('#testDOC [data-ext="pdf"]'),action),action);
  async function checkDoc(view) {
    await view.waitForSelector('#paper article table');
    assert.equal(await view.locator('#paper article table td').count(),6);
    assert.match(await view.innerText('#paper article table'),/Cell 2,3/);
    const img=view.locator('#paper article img').first();
    assert(await img.evaluate(async n=>{await n.decode();return n.naturalWidth>0}));
    await view.click('#pages');
    await view.click('#read');
  }
  async function download(view,click,expected,name) {
    const [item]=await Promise.all([view.waitForEvent('download'),click()]);
    assert.equal(item.suggestedFilename(),name);
    assert.equal(fs.readFileSync(await item.path(),'base64')===expected,true,'Scarica deve conservare i byte originali');
  }
  const control=await embed('Controllo.docx');
  assert.equal(control[0],'ready',control[1]);
  assert.equal(control[2],false);
  await (await frame()).waitForSelector('#paper article p');
  assert.equal(workers,0);
  const result=await embed('Archivio.DOC');
  assert.equal(result[0],'ready',result[1]);
  assert.deepEqual(result.slice(2),[true,false]);
  const inline=await frame();
  await inline.waitForSelector('#paper article table');
  await p.evaluate(()=>document.querySelector('#testDOC iframe').contentWindow.postMessage({itacaTheme:'dark'},'*'));
  await inline.waitForFunction(()=>document.documentElement.dataset.theme==='dark');
  await checkDoc(inline);
  await download(p,()=>action('download'),original,'Archivio.DOC');
  const [tab]=await Promise.all([p.waitForEvent('popup'),action('open')]);
  await checkDoc(tab);
  await download(tab,()=>tab.click('a[download]'),original,'Archivio.DOC');
  await tab.close();
  assert.equal(workers,1);
  for(const [name,pattern,expected] of [['Antico.doc',/non supportato/,load('Word6.doc')],['Protetto.doc',/password/,load('PasswordProtected.doc')]]) {
    const [state,message,inline,hidden]=await embed(name);
    assert.equal(state,'missing');
    assert.match(message,pattern);
    assert(inline && !hidden);
    const [failed]=await Promise.all([p.waitForEvent('popup'),action('open')]);
    await failed.waitForSelector('a[download]');
    assert.match(await failed.innerText('body'),pattern);
    await download(failed,()=>failed.click('a[download]'),expected,name);
    await failed.close();
  }
  assert.equal((await embed('Archivio.DOC'))[0],'ready');
  assert.equal(await p.evaluate(()=>convertBinaryWord({size:64*1024*1024+1}).catch(e=>e)),'large');
  // Worker sospeso per riprodurre sia la chiusura sia il tempo massimo.
  assert.deepEqual(await p.evaluate(async()=>{
    stopBinaryWord();
    const Native=window.Worker;
    let stopped=0;
    window.Worker=class {
      postMessage() {}
      terminate() {stopped++}
    };
    try {
      let cancel=false;
      const task=convertBinaryWord(new Blob(),()=>cancel);
      setTimeout(()=>{cancel=true},50);
      const first=await task.catch(e=>e);
      const second=await convertBinaryWord(new Blob()).catch(e=>e);
      return [first,second,stopped];
    } finally { window.Worker=Native; }
  }),['cancelled','timeout',2]);
  assert.equal((await embed('Archivio.DOC'))[0],'ready');
  assert.deepEqual(requests,[]);
  assert.deepEqual(errors,[]);
  console.log('OK file:// offline, DOCX, DOC con tabella e JPEG, riuso, download originali, Word 6, password, limite, annullamento, timeout e ripresa');
}

(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try { await verify(browser,process.argv[2]); }
  finally {await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
