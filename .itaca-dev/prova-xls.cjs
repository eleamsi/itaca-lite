// Prova BIFF8 in Chrome con un file sintetico, senza cartelle o appunti reali.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');

async function preview() {
  const name='Archivio.XLS', book=XLSX.utils.book_new();
  const data=XLSX.utils.aoa_to_sheet([['Città'],[45292,1234.5,42],['Forlì']]);
  data['!merges']=[XLSX.utils.decode_range('A1:C1')];
  data.A2.z='m/d/yy';
  data.B2.z='#,##0.00';
  data.C2.z='000000';
  XLSX.utils.book_append_sheet(book,data,'Dati');
  const formulas=XLSX.utils.aoa_to_sheet([[1,0,7]]);
  // Token BIFF8 di 1+2 senza valore e 1-1 con zero numerico salvato.
  formulas.A1.bf=[7,0,30,1,0,30,2,0,3];
  delete formulas.A1.v;
  formulas.B1.bf=[7,0,30,1,0,30,1,0,4];
  XLSX.utils.book_append_sheet(book,formulas,'Formule');
  XLSX.utils.book_append_sheet(book,XLSX.utils.aoa_to_sheet([['Riservato']]),'Nascosto');
  XLSX.utils.book_set_sheet_visibility(book,2,1);
  const bytes=XLSX.write(book,{type:'array',bookType:'biff8'});
  const file=new Blob([bytes]);
  document.querySelectorAll('dialog[open]').forEach(n=>n.close());
  for (const download of ['',name]) {
    const frame=document.createElement('iframe');
    frame.id=download?'alone':'embed';
    frame.src=(await officePreviewPage(embedKind(name),file,'Archivio',download)).url;
    frame.style='position:fixed;top:0;z-index:999999;height:630px;border:0;'+(download?'left:600px;width:326px':'left:0;width:580px');
    document.body.append(frame);
  }
  return [pdfDestination(name),embedKind(name),btoa(String.fromCharCode(...new Uint8Array(bytes)))];
}

// Record BIFF8 minimi per controllare anche senza file esterni palette,
// riempimento, a capo e soglie numeriche.
async function testStyles() {
  const word=n=>[n&255,n>>8&255];
  const record=(id,bytes)=>[...word(id),...word(bytes.length),...bytes];
  const bof=kind=>record(0x809,[...word(0x600),...word(kind)]);
  const end=record(10,[]);
  const font=[...word(240),2,0,9,0,...word(700),0,0,1,0,0,0,5,0,...new TextEncoder().encode('Arial')];
  const format=Array(20).fill(0);
  format[6]=0x1a;
  format[17]=4;
  format[18]=8;
  const global=[...bof(5),...record(0x31,font),...record(0xe0,format),...record(0x92,[1,0,17,34,51,0])];
  const header=record(0x1b0,[1,0,0,0,...Array(8).fill(0),1,0,0,0,1,0,0,0,0,0]);
  const rule=record(0x1b1,[1,5,3,0,0,0,255,255,56,32,0,0,0,4,10,0,30,3,0]);
  const bytes=Uint8Array.from([...global,...record(0x85,[...word(global.length+12),0,0]),...end,...bof(16),
    ...record(0x203,Array(14).fill(0)),...header,...rule,...end]);
  const cfb=XLSX.CFB.utils.cfb_new();
  XLSX.CFB.utils.cfb_add(cfb,'/Workbook',bytes);
  const parts=xlsParts({cfb,SheetNames:['Test']},2000,120,80000);
  const sheet={cells:{0:{number:4},16384:{number:3}},cols:[[0]],rows:[[0],[1]]};
  parts.read('Test',{s:{r:0,c:0},e:{r:1,c:0}},sheet);
  const css=parts.styles[sheet.cells[0].style];
  return [css.backgroundColor,css.color,css.fontWeight,css.fontStyle,css.textAlign,css.whiteSpace,
    sheet.cells[0].effect.backgroundColor,!!sheet.cells[16384].effect];
}

// Prove aggiuntive con i file di https://github.com/apache/poi/tree/trunk/test-data/spreadsheet
// Passare la cartella locale come primo argomento. Nessun download durante la prova.
async function graphics(page,dir) {
  async function open(name,tab=0,dark=false) {
    console.log('Prova',name);
    const data=require('node:fs').readFileSync(path.join(dir,name+'.xls'),'base64');
    await page.evaluate(async({data,dark})=>{
      const file=new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))]);
      document.querySelectorAll('iframe').forEach(n=>n.remove());
      const frame=document.createElement('iframe');
      frame.id='example';
      frame.style='position:fixed;inset:0;z-index:999999;height:660px;width:'+(dark?326:820)+'px';
      frame.src=(await sheetPreviewPage(file,'Esempio')).url;
      document.body.append(frame);
    },{data,dark});
    const frame=await (await page.locator('#example').elementHandle()).contentFrame();
    await frame.waitForSelector('#tabs button');
    if (tab) await frame.locator('#tabs button').nth(tab).click();
    if (dark) {
      await page.evaluate(()=>document.querySelector('#example').contentWindow.postMessage({itacaTheme:'dark'},'*'));
      await frame.waitForFunction(()=>document.documentElement.dataset.theme==='dark');
    }
    return frame;
  }
  async function pictures(frame) {
    return frame.locator('#objects img').evaluateAll(async images=>Promise.all(images.map(async img=>{
      // Anche in un riquadro stretto verifica gli oggetti fuori schermo.
      img.loading='eager';
      await Promise.race([img.decode(),new Promise((_,fail)=>setTimeout(()=>fail(Error('Decodifica scaduta')),3000))]);
      if (!img.naturalWidth || img.width<20 || img.height<20) throw Error('Oggetto non visibile');
      return img.src.startsWith('data:image/svg') ? decodeURIComponent(img.src.split(',')[1]) : img.src.split(';')[0];
    })));
  }
  const images=await open('SimpleWithImages',0,true);
  assert.deepEqual(await pictures(images),['data:image/jpeg','data:image/png']);
  await images.click('.reportButton');
  assert.match(await images.innerText('#officeReport'),/non sono riprodotti/);
  const columns=await pictures(await open('SimpleChart'));
  assert.match(columns[0],/01\/01\/2000/);
  assert.equal((columns[0].match(/<rect /g)||[]).length,16);
  const charts=await pictures(await open('WithThreeCharts',1,true));
  assert.match(charts[0],/1st Column/);
  assert.match(charts[0],/2nd Column/);
  assert.match(charts[1],/Pie Chart Title Thingy/);
  assert.match(charts[1],/ A130 130 /);
  const separate=await pictures(await open('44010-TwoCharts',2));
  assert.match(separate[0],/>TEST</);
  const borders=await open('55341_CellStyleBorder');
  assert.deepEqual(await borders.evaluate(()=>['0,0','1,1','2,2'].map(pos=>
    getComputedStyle(document.querySelector('[data-pos="'+pos+'"]')).borderLeftStyle)),['solid','dotted','dashed']);
  const cf=await open('WithConditionalFormatting',0,true);
  assert.deepEqual(await cf.evaluate(()=>['2,0','3,0','5,0'].map(pos=>{
    const n=document.querySelector('[data-pos="'+pos+'"]');
    return [n.style.color,n.style.fontWeight];
  })),[['rgb(0, 128, 0)','bold'],['rgb(255, 0, 0)','bold'],['','']]);
  console.log('OK XLS Apache POI, immagini, grafici incorporati e su scheda, bordi e regole condizionali');
}

(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try {
    const page=await browser.newPage({colorScheme:'light'});
    page.setDefaultTimeout(5000);
    const errors=[];
    page.on('pageerror',err=>errors.push(String(err)));
    await page.goto(pathToFileURL(path.resolve(__dirname,'..','Itaca Lite.html')).href);
    assert.deepEqual(await page.evaluate(testStyles),['#112233','#FFFFFF','bold','italic','center','pre-wrap','#FF0000',false]);
    const [embed,kind,original]=await page.evaluate(preview);
    assert.deepEqual([embed,kind],[true,'sheet']);
    for (const id of ['embed','alone']) {
      const frame=await (await page.locator('#'+id).elementHandle()).contentFrame();
      await frame.waitForSelector('[data-pos]');
      assert.deepEqual(await frame.locator('#tabs button').allTextContents(),['Dati','Formule']);
      if (id==='alone') {
        await page.evaluate(()=>document.querySelector('#alone').contentWindow.postMessage({itacaTheme:'dark'},'*'));
        await frame.waitForFunction(()=>document.documentElement.dataset.theme==='dark');
        assert.equal(await frame.getAttribute('a[download]','href'),'data:application/vnd.ms-excel;base64,'+original);
      }
      assert.deepEqual((await frame.locator('[data-pos]').allTextContents()).slice(0,5),['Città','01/01/2024','1.234,50','000042','Forlì']);
      await frame.fill('#query','Forlì');
      await frame.press('#query','Enter');
      assert.equal(await frame.inputValue('#address'),'A3');
      await frame.locator('#tabs button:last-child').press('Enter');
      await frame.waitForSelector('#tabs button:last-child[aria-pressed=true]');
      await frame.fill('#address','A1:C1');
      await frame.press('#address','Enter');
      assert.equal(await frame.inputValue('#formula'),'=1+2');
      assert.match(await frame.innerText('#detail'),/Somma 7 .*Media 3,5/);
      assert.equal(await frame.evaluate(()=>{
        const data=new DataTransfer();
        document.getElementById('grid').dispatchEvent(new ClipboardEvent('copy',{clipboardData:data,cancelable:true}));
        return data.getData('text/plain');
      }),'\t0\t7');
      await frame.click('.reportButton');
      assert.match(await frame.innerText('#officeReport'),/risultato vuoto o non disponibile: 1/);
    }
    await page.evaluate(async()=>{
      const book=XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(book,XLSX.utils.aoa_to_sheet([[{t:'n',v:0,f:'1-1'}]]),'Calcoli');
      const file=new Blob([XLSX.write(book,{type:'array',bookType:'xlsm'})]);
      const name='Prova.xlsm';
      const frame=document.createElement('iframe');
      frame.id='macro';
      frame.src=(await officePreviewPage(embedKind(name),file,'Prova',name)).url;
      document.body.append(frame);
    });
    const macro=page.frameLocator('#macro');
    assert.equal(await macro.locator('[data-pos]').first().textContent(),'0');
    assert.match(await macro.locator('a[download]').getAttribute('href'),/^data:application\/vnd\.ms-excel\.sheet\.macroenabled\.12;/);
    if (process.argv[2]) await graphics(page,process.argv[2]);
    assert.deepEqual(errors,[]);
    console.log('OK XLS, formati, unioni, ricerca, formule, media, copia e originale nei due temi');
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
