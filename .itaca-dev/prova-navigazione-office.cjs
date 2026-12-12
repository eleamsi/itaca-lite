// Anteprime autonome in un profilo temporaneo di Chrome. I documenti sono generati in memoria.
const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');

async function previews(doc) {
  const zip=await JSZip.loadAsync(doc,{base64:true});
  const xml=await zip.file('word/document.xml').async('string');
  const pages=Array.from({length:12},(_,i)=>
    '<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="36"/></w:rPr><w:t>Sezione '+(i+1)+'</w:t></w:r></w:p>'+
    '<w:p><w:r><w:t>Valvola e sensore. Pressione della valvola. Elettrovalvola.</w:t></w:r></w:p>'+
    '<w:p><w:r><w:t>Pressione di eser</w:t></w:r><w:r><w:rPr><w:b/></w:rPr><w:t>cizio (Pa).</w:t></w:r></w:p>'+
    '<w:p><w:r><w:t>'+('Controllare la portata prima di ripetere la misura. '.repeat(24))+'</w:t></w:r></w:p>'+
    '<w:p><w:r><w:br w:type="page"/></w:r></w:p>').join('');
  zip.file('word/document.xml',xml.replace('<w:body>','<w:body>'+pages));
  const word=await wordPreviewUrl(await zip.generateAsync({type:'blob'}),'Manuale');
  const book=XLSX.utils.book_new();
  const sheet=XLSX.utils.aoa_to_sheet([['Voce','Pressione','Zona'],['Pompa A',2,'Sud'],['Filtro',10,'Nord'],['Pompa B',3,'Nord'],['Pompa C',0,'Nord'],['Pompa D',1,'Sud']]);
  sheet.B4.f='1+2';
  sheet['!cols']=[{wch:20},{wch:18},{wch:18}];
  XLSX.utils.book_append_sheet(book,sheet,'Parametri');
  XLSX.utils.book_append_sheet(book,XLSX.utils.aoa_to_sheet([['Altro']]),'Note');
  const file=new Blob([XLSX.write(book,{type:'array',bookType:'xlsx'})]);
  const excel=await sheetPreviewPage(file,'Misure');
  document.querySelectorAll('dialog[open]').forEach(n=>n.close());
  for(const [id,url] of [['testSheet',excel.url],['testWord',word]]) {
    const f=document.createElement('iframe');
    f.id=id; f.src=url;
    f.style='border:0;width:'+(id==='testSheet'?530:880)+'px;height:680px;position:fixed;top:0;left:'+(id==='testSheet'?0:540)+'px;z-index:999999';
    document.body.append(f);
  }
}

async function verify(p) {
  const errors=[];
  p.on('pageerror',err=>{errors.push(String(err));console.log(err)});
  p.setDefaultTimeout(3500);
  await p.goto(pathToFileURL(path.resolve(__dirname,'..','Itaca Lite.html')).href);
  await p.evaluate(previews,fs.readFileSync(path.join(__dirname,'prova.docx'),'base64'));
  await p.frameLocator('#testSheet').locator('[data-pos]').first().waitFor();
  const e=await (await p.locator('#testSheet').elementHandle()).contentFrame();
  const w=await (await p.locator('#testWord').elementHandle()).contentFrame();
  const go=async ref=>{await e.fill('#address',ref);await e.press('#address','Enter')};
  const search=async(f,text)=>{await f.fill('#query',text);await f.press('#query','Enter')};
  const filter=async(col,op,value,sort='keep')=>{
    await e.click('#filter');
    await e.selectOption('#column',col);
    await e.selectOption('#condition',op);
    if(value) await e.fill('#criterion',value);
    await e.selectOption('#order',sort);
    await e.click('#filterForm button[type=submit]');
  };
  const names=()=>e.locator('[data-pos$=",0"]').allTextContents();
  await go('B4');
  assert.equal(await e.inputValue('#formula'),'=1+2');
  await e.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.copied=text}}));
  await e.click('#copyFormula');
  assert.equal(await e.evaluate(()=>window.copied),'=1+2');
  await e.click('#expand');await e.click('#expand');
  await filter('1','all','','desc');
  assert.deepEqual(await names(),['Voce','Filtro','Pompa B','Pompa A','Pompa D','Pompa C']);
  await go('A4:B2');
  await e.click('#copy');
  assert.equal(await e.evaluate(()=>window.copied),'Pompa B\t3\nPompa A\t2');
  await filter('2','equal','Nord');
  await filter('1','min','2,5');
  assert.deepEqual(await names(),['Voce','Filtro','Pompa B']);
  await go('A3:B4');
  await e.click('#copy');
  assert.equal(await e.evaluate(()=>window.copied),'Filtro\t10\nPompa B\t3');
  await search(e,'Pompa');
  assert.equal(await e.inputValue('#address'),'A4');
  assert.equal(await e.innerText('#count'),'1/1');
  await e.click('#tabs button:last-child');await e.click('#tabs button:first-child');
  assert.deepEqual(await names(),['Voce','Filtro','Pompa B']);
  await w.click('[data-pane="thumbnails"]');
  await w.waitForSelector('#thumbnails section');
  assert(await w.locator('#thumbnails section').count()<10);
  await w.locator('#thumbnails button').nth(3).click();
  assert.equal(await w.inputValue('#pageNumber'),'4');
  await w.click('#spread');
  await w.waitForSelector('#paper.spread');
  assert(await w.evaluate(()=>{
    const [a,b]=Array.from(paper.querySelectorAll('section.docx'),page=>page.getBoundingClientRect());
    return b.left>a.left && Math.abs(a.top-b.top)<1 && paper.scrollWidth<=paper.clientWidth+1;
  }));
  await w.fill('#pageNumber','8');await w.press('#pageNumber','Enter');
  assert.equal(await w.inputValue('#pageNumber'),'8');
  await w.click('#read');
  await search(w,'valvola');
  assert.equal(await w.innerText('#count'),'1/36');
  await w.click('#findSettings'); await w.check('#whole');await w.check('#caseMatch');
  await w.press('#caseMatch','Escape');
  assert.equal(await w.innerText('#count'),'1/12');
  await w.locator('#results [data-hit="5"]').click();
  assert.equal(await w.innerText('#count'),'6/12');
  await w.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  assert.equal(await w.inputValue('#pageNumber'),'6');
  await w.click('#findSettings');await w.uncheck('#whole');await w.press('#whole','Escape');
  await search(w,'esercizio (Pa).');
  assert.equal(await w.evaluate(()=>CSS.highlights.get('found').values().next().value.toString()),'esercizio (Pa).');
  await filter('0','contains','inesistente');
  assert(await e.isVisible('#resetView'));
  assert.equal(await e.locator('[data-pos$=",0"]').count(),1);
  await e.click('#resetView');
  assert.deepEqual(await names(),['Voce','Pompa A','Filtro','Pompa B','Pompa C','Pompa D']);
  await p.evaluate(()=>{for(const f of document.querySelectorAll('#testSheet,#testWord')){
    f.style.width='326px'; f.style.height='410px';f.contentWindow.postMessage({itacaTheme:'dark'},'*');
  }});
  await w.waitForFunction(()=>document.documentElement.dataset.theme==='dark');
  await search(w,'esercizio');
  await w.click('#showTitles');
  await w.click('[data-pane="thumbnails"]');
  await w.waitForSelector('#thumbnails section');
  await e.click('#filter');
  await e.click('#cancelFilter');
  await search(e,'pompa');
  assert.equal(await e.innerText('#count'),'1/4');
  await e.click('#findSettings');
  await e.check('#caseMatch');
  await e.press('#caseMatch','Escape');
  assert.equal(await e.innerText('#count'),'0 risultati');
  await w.locator('#thumbnails button').nth(1).click();
  assert(!(await w.isVisible('#titles')));
  for(const frame of [e,w]) assert(await frame.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.deepEqual(errors,[]);
  console.log('OK formule, filtri, ordinamento, copia, miniature, pagine affiancate e ricerca');
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try {await verify(await browser.newPage({viewport:{width:1420,height:680}}));}
  finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
