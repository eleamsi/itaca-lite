// Prove da file locale con dati generati in memoria e appunti simulati.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');

async function verify(p) {
  const errors=[];
  p.on('pageerror',err=>errors.push(String(err)));
  p.setDefaultTimeout(4000);
  await p.goto(pathToFileURL(path.resolve(__dirname,'..','Itaca Lite.html')).href);
  const parse=(text,ext='csv',options)=>p.evaluate(args=>delimitedData(...args),[text,ext,options]);
  assert.deepEqual((await parse('A;B\n"a,b,c";"riga\n""due"""\n;')).rows,[['A','B'],['a,b,c','riga\n"due"'],['','']]);
  assert.deepEqual((await parse('a\tb\r1\t2','tsv')).rows,[['a','b'],['1','2']]);
  assert.deepEqual((await parse('sep=|\n1|2\n3|4')).rows,[['1','2'],['3','4']]);
  assert.deepEqual((await parse('""')).rows,[['']]);
  assert((await parse('a,b\n"c,d')).unclosed);
  assert.deepEqual((await parse('a,b\n"c\nd', 'csv',{partial:true})).rows,[['a','b']]);
  assert((await parse('a,b\n1,2,3','csv',{cols:2})).cut);
  async function load(text,name='dati.csv',alone=false) {
    await p.evaluate(async ({text,name,alone})=>{
      document.querySelectorAll('dialog[open]').forEach(n=>n.close());
      const old=document.querySelector('#testCsv');
      if (old) { URL.revokeObjectURL(old.src); old.remove(); }
      const file=new File([Array.isArray(text)?new Uint8Array(text):text],name);
      const page=await textPreviewPage(file,name,'Dati',alone?name:'');
      const f=document.createElement('iframe');
      f.id='testCsv';
      f.style='border:0;width:650px;height:520px;position:fixed;top:0;left:0;z-index:999999';
      f.src=page.url;
      document.body.append(f);
    },{text,name,alone});
    const frame=await (await p.$('#testCsv')).contentFrame();
    await frame.waitForFunction(()=>document.querySelector('#csvSize')?.textContent);
    return frame;
  }
  const bytes=await p.evaluate(async()=>{
    const samples=[
      [255,254,65,0,9,0,232,0,13,0,10,0],
      [254,255,0,65,0,9,0,232,0,13,0,10],
      [239,187,191,65,9,195,168,13,10],
      [65,9,232,13,10]
    ];
    for (const list of samples) {
      const file=new Blob([Uint8Array.from(list)]);
      const version=await readTextFile(file);
      if (version.text!=='A\tè\n') throw Error(version.encoding);
      const saved=await textVersionBytes(version).arrayBuffer();
      if (String(new Uint8Array(saved))!==String(list)) throw Error('Salvataggio '+version.encoding);
      const changed=await readTextFile(textVersionBytes({...version,text:version.text+'123'}));
      if (changed.text!=='A\tè\n123' || changed.encoding!==version.encoding) throw Error('Modifica '+version.encoding);
    }
    const md=delimitedMarkdown(parseDelimited('sep=;\nNome;Codice\nAda;0012','csv'),true);
    if (!md.includes('0012') || md.includes('sep=')) throw Error('Tabella Markdown');
    return samples[0];
  });
  const utf16=await load(bytes,'test.tsv');
  assert.equal(await utf16.locator('[data-pos="0,1"]').textContent(),'è');
  const input='\ufeffCodice;Importo;Note\r\n0012;12,50;"caffè; tè"\r\n0004;2,5;"su\ndue righe"\r\n0005;10;=1+2\r\n0006;0;</script><img src=x>';
  const f=await load(input);
  const cell=(r,c)=>f.locator('[data-pos="'+r+','+c+'"]');
  assert(await f.isChecked('#csvHeader'));
  assert.equal(await cell(1,0).textContent(),'0012');
  assert.equal(await cell(2,2).textContent(),'su\ndue righe');
  assert.equal(await cell(3,2).textContent(),'=1+2');
  assert.equal(await f.locator('img').count(),0);
  assert.equal(await cell(4,2).textContent(),'</script><img src=x>');
  await f.fill('#address','A2:B3'); await f.press('#address','Enter');
  assert.match(await f.innerText('#detail'),/Somma 15 /);
  await f.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.copied=text}}));
  await f.click('#copy');
  assert.equal(await f.evaluate(()=>window.copied),'0012\t12,50\n0004\t2,5');
  await f.click('#filter');await f.selectOption('#column','1');await f.selectOption('#order','asc');
  await f.click('#filterForm button[type=submit]');
  assert.deepEqual(await f.locator('[data-pos$=",1"]').allTextContents(),['Importo','0','2,5','10','12,50']);
  await f.click('#resetView');
  await f.selectOption('#separator','pipe');
  assert.equal(await f.locator('[data-pos="0,1"]').count(),0);
  await f.selectOption('#separator','semi');
  await f.uncheck('#csvHeader');
  assert.equal(await f.locator('.csvTitle').count(),0);
  await p.evaluate(()=>{const f=document.querySelector('#testCsv');f.style.width='326px';f.contentWindow.postMessage({itacaTheme:'dark'},'*');});
  await f.waitForFunction(()=>document.documentElement.dataset.theme==='dark');
  assert(await f.evaluate(()=>document.documentElement.scrollWidth<=innerWidth && document.getElementById('grid').clientHeight>150));
  await p.waitForFunction(()=>officeViews().some(v=>v.separator==='semi' && v.header===false));
  const reopened=await load(input);
  assert.equal(await reopened.inputValue('#separator'),'semi');
  assert(!await reopened.isChecked('#csvHeader'));
  const large=await load('ID|Testo\n'+Array.from({length:25000},(_,i)=>i+'|riga '+i).join('\n'),'dati.csv',true);
  assert(await large.isVisible('.itaca-download'));
  await large.fill('#query','riga 24999');await large.press('#query','Enter');
  assert.equal(await large.inputValue('#address'),'B25001');
  assert(await large.locator('[data-pos]').count()<150);
  await large.waitForSelector('[data-pos="25000,1"]');
  assert.equal(await large.locator('[data-pos="25000,1"]').textContent(),'riga 24999');
  const t=await load([49,9,99,97,102,102,232,10,50,9,120],'dati.tsv');
  assert.equal(await t.locator('[data-pos="0,1"]').textContent(),'caffè');
  assert(!await t.isChecked('#csvHeader'));
  const empty=await load('');
  assert.match(await empty.innerText('#detail'),/vuoto/);
  const cut=await load('x;y\n1;2\n3;"'+'a'.repeat(410000)+'"');
  assert(await cut.isVisible('#cut'));
  assert.equal(await cut.locator('[data-pos]').count(),4);
  assert.deepEqual(errors,[]);
  console.log('OK CSV e TSV, separatori, campi, codifiche, copia, ordinamento, ricerca, tema e limiti');
}

(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try { await verify(await browser.newPage()); }
  finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
