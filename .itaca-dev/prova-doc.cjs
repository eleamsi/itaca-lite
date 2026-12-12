// Prova offline. Passare la cartella locale test-data/document di Apache POI.
// https://github.com/apache/poi/tree/trunk/test-data/document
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
  // Verifica separatamente il pacchetto prodotto e il documento reso.
  for (const [name,text,count] of [
    ['test-fields.doc','Some annotation linking',0],
    ['test.doc','My name is Ryan',0],
    ['testCroppedPictures.doc','Winter:',2],
    ['hyperlink.doc','Hyperlink text',0],
    ['header_image.doc','Интерфакс',0],
    ['PngPicture.doc','The quick brown fox',1],
  ]) {
    const data=load(name);
    const intermediate=await p.evaluate(async({name,data})=>{
      const file=new File([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],name);
      files.set(name,{getFile:async()=>file});
      const zip=await JSZip.loadAsync(await convertBinaryWord(file));
      const parse=async path=>new DOMParser().parseFromString(await zip.file(path).async('string'),'application/xml');
      const doc=await parse('word/document.xml'), rels=await parse('word/_rels/document.xml.rels');
      const targets=new Map(wordAll(rels,'Relationship').map(n=>[n.getAttribute('Id'),n.getAttribute('Target')]));
      const links=wordAll(doc,'hyperlink').map(n=>[wordAll(n,'t').map(t=>t.textContent).join(''),targets.get(wordRelAttr(n,'id'))]);
      const images=[];
      for (const blip of wordAll(doc,'blip')) {
        const image=zip.file('word/'+targets.get(wordRelAttr(blip,'embed')));
        const hash=await crypto.subtle.digest('SHA-256',await image.async('arraybuffer'));
        images.push([...new Uint8Array(hash)].map(x=>x.toString(16).padStart(2,'0')).join(''));
      }
      return {text:wordAll(doc,'t').map(t=>t.textContent).join(''),images,links};
    },{name,data});
    assert(intermediate.text.includes(text),name);
    assert.equal(intermediate.images.length,count,name);
    if (name==='PngPicture.doc') assert.equal(intermediate.images[0],'c7ed7eaee12184fbae328aec72e7448b65c46296dbb04eae90e0bac9e0de9f32');
    if (name==='hyperlink.doc') assert.deepEqual(intermediate.links,[['Hyperlink text','http://testuri.org/']]);
    if (name==='header_image.doc') assert.deepEqual(intermediate.links.map(l=>l[1]),['http://interfax.ru/','http://unian.net/']);
    const state=await embed(name);
    assert.equal(state[0],'ready',name+' '+state[1]);
    const view=await frame();
    await view.waitForSelector('#paper article');
    assert((await view.innerText('#paper')).includes(text),name);
    for (const [label,url] of intermediate.links) {
      const link=view.locator('#paper article a').filter({hasText:label}).first();
      assert.equal(await link.getAttribute('href'),url);
      assert.equal(await link.getAttribute('target'),'_blank');
      await link.click({trial:true}); // controlla la cliccabilità senza visitare il sito
    }
    const sizes=await view.locator('#paper article img').evaluateAll(nodes=>Promise.all(nodes.map(async n=>{
      await n.decode();
      return [n.naturalWidth,n.naturalHeight];
    })));
    assert.equal(sizes.length,count);
    if (name==='PngPicture.doc') assert.deepEqual(sizes,[[189,55]]);
    await download(p,()=>action('download'),data,name);
    console.log('OK intermedio, anteprima e originale',name);
  }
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
  // Nome con «#» (è parte del nome, non un frammento) e campo HYPERLINK con sottoindirizzo \l.
  // Il campo di hyperlink.doc viene riscritto con la stessa lunghezza in UTF-16.
  const field=s=>Buffer.from(s,'utf16le');
  const linked=fs.readFileSync(path.join(dir,'hyperlink.doc'));
  const at=linked.indexOf(field('HYPERLINK "http://testuri.org/"'));
  assert(at>0 && linked.indexOf(field('HYPERLINK "http://testuri.org/"'),at+1)<0);
  field('HYPERLINK "http://x.it/" \\l "a"').copy(linked,at);
  const named=await p.evaluate(async data=>{
    const file=new File([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],'Verbale #2.doc');
    files.set('Verbale #2.doc',{getFile:async()=>file});
    const calls=[], preview=window.openPreviewTab;
    window.openPreviewTab=(f,name)=>calls.push(name);
    try { await openAttachment('Verbale #2.doc'); } finally { window.openPreviewTab=preview; }
    return calls;
  },linked.toString('base64'));
  assert.deepEqual(named,['Verbale #2.doc']);
  const anchored=await embed('Verbale%20%232.doc');
  assert.equal(anchored[0],'ready',anchored[1]);
  const view=await frame();
  await view.waitForSelector('#paper article a');
  assert.equal(await view.locator('#paper article a').filter({hasText:'Hyperlink text'}).first().getAttribute('href'),'http://x.it/#a');
  console.log('OK nome con # e sottoindirizzo \\l');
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
