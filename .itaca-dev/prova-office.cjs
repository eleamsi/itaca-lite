// Prova locale in un profilo temporaneo di Chrome. Nessun accesso alla cartella di lavoro di Itaca.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

async function previews(doc) {
  // Word con rientri, interlinea, tabella fissa, intestazione e bordi interni distinti.
  const zip=await JSZip.loadAsync(doc,{base64:true});
  const para=(text,props='')=>`<w:p><w:pPr>${props}</w:pPr><w:r><w:rPr><w:rFonts w:ascii="Calibri"/><w:sz w:val="22"/></w:rPr><w:t>${text}</w:t></w:r></w:p>`;
  const cell=(t,head)=>`<w:tc><w:tcPr><w:tcW w:w="4000" w:type="dxa"/><w:vAlign w:val="center"/>${head?'<w:shd w:fill="CBE4FF"/>':''}</w:tcPr>${para(t)}</w:tc>`;
  const row=(a,b,h=false)=>`<w:tr><w:trPr><w:trHeight w:val="560"/><w:cantSplit/>${h?'<w:tblHeader/>':''}</w:trPr>${cell(a,h)}${cell(b,h)}</w:tr>`;
  const tbl=`<w:tbl><w:tblPr><w:tblW w:type="dxa" w:w="8000"/><w:tblBorders>${['left','right','top','bottom','insideH','insideV'].map(k=>'<w:'+k+' w:val="single" w:sz="8" w:color="'+(k.startsWith('inside')?'AABBCC':'123456')+'"/>').join('')}</w:tblBorders><w:tblCellMar><w:start w:w="180" w:type="dxa"/><w:end w:w="180" w:type="dxa"/></w:tblCellMar><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid><w:gridCol w:w="4000"/><w:gridCol w:w="4000"/></w:tblGrid>${row('Voce','Lettura',true)}${row('Temperatura','18 °C')}${row('Umidità','55%')}</w:tbl>`;
  const xml=await zip.file('word/document.xml').async('string');
  zip.file('word/document.xml',xml.replace('<w:body>','<w:body>'+para('Relazione strumenti','<w:pStyle w:val="Heading1"/>')+para('Misure della settimana con interlinea automatica e rientro. Questa riga è abbastanza lunga da andare a capo.','<w:spacing w:before="120" w:after="240" w:line="360"/><w:ind w:left="240" w:firstLine="180"/>')+tbl));
  const f=await zip.generateAsync({type:'blob'});
  const word=await wordPreviewUrl(f,'Word');

  // Excel con formati distinti, tabella e una formula senza cache accanto allo zero.
  const b=XLSX.utils.book_new();
  const s=XLSX.utils.aoa_to_sheet([['Grandezza','Valore','Unità'],['Pressione',123456.78,'Pa'],['Data',45292,''],['Costo',2500.5,'€'],['Umidità',0.525,''],['Codice',45,''],['Durata',1.25,'']]);
  ['#,##0.00','m/d/yy','"€" #,##0.00','0.00%','000000','[h]:mm:ss'].forEach((z,i)=>s['B'+(2+i)].z=z);
  s['!cols']=[{wch:22},{wch:23},{wch:11}];s['!rows']=[{hpt:32}];
  XLSX.utils.book_append_sheet(b,s,'Dati');
  const second=XLSX.utils.aoa_to_sheet([[1,0,7]]);
  second.D1800={t:'s',v:'Cerca qui'};
  second['!ref']='A1:Z1800';
  XLSX.utils.book_append_sheet(b,second,'Formule');
  const z=await JSZip.loadAsync(XLSX.write(b,{type:'array',bookType:'xlsx'}));
  const mod=async(path,f)=>z.file(path,f(await z.file(path).async('string')));
  await mod('xl/worksheets/sheet2.xml',xml=>xml
    .replace(/<sheetViews>[\s\S]*?<\/sheetViews>/,'')
    .replace('<sheetData>','<sheetViews><sheetView workbookViewId="0"><pane state="frozen" xSplit="1" ySplit="1"/></sheetView></sheetViews><sheetData>')
    .replace('<v>1</v>','<f>1+2</f><v/>')
    .replace('<v>0</v>','<f>1-1</f><v>0</v>'));
  let styleNum;
  await mod('xl/styles.xml',s=>{
    const i=+s.match(/<cellXfs count="(\d+)"/)[1];
    styleNum=i;
    return s
    .replace('</fonts>','<font><name val="Cambria"/><sz val="14"/><b/><i/><u/><strike/><color rgb="FFFFFFFF"/></font></fonts>')
    .replace('</fills>','<fill><patternFill patternType="solid"><fgColor rgb="FF154677"/></patternFill></fill></fills>')
    .replace('</cellXfs>','<xf fontId="1" fillId="2" borderId="0" numFmtId="0"><alignment horizontal="center" vertical="center"/></xf></cellXfs>');
  });
  await mod('xl/worksheets/sheet1.xml',s=>s.replace(/<c r="([ABC]1)"/g,'<c r="$1" s="'+styleNum+'"')
    .replace('</worksheet>','<conditionalFormatting sqref="B2:B4"><cfRule type="cellIs" priority="1" operator="greaterThan"><formula>2000</formula></cfRule></conditionalFormatting></worksheet>'));
  await mod('xl/worksheets/sheet1.xml',s=>s
    .replace('</worksheet>','<tableParts count="1"><tablePart r:id="rId1"/></tableParts></worksheet>'));
  z.file('xl/worksheets/_rels/sheet1.xml.rels','<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/table" Target="../tables/table1.xml"/></Relationships>');
  z.file('xl/tables/table1.xml','<table xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" id="1" name="Misure" displayName="Misure" ref="A1:C7"><tableStyleInfo name="TableStyleMedium2" showRowStripes="1"/></table>');
  const file=await z.generateAsync({type:'blob'});
  const excel=await sheetPreviewPage(file,'Test');
  document.querySelectorAll('dialog[open]').forEach(n=>n.close());
  for (const url of [excel.url,word]) {
    const frame=document.createElement('iframe');
    frame.id=url===word?'testWord':'testExcel';
    frame.src=url;
    frame.style='border:0;width:590px;height:690px;position:fixed;z-index:999999;top:0;left:'+(url===word?600:0)+'px';
    document.body.append(frame);
  }
}

async function verify(p) {
  const errors = [];
  p.on('pageerror', err => errors.push(String(err)));
  p.setDefaultTimeout(5000);
  await p.goto(pathToFileURL(path.resolve(__dirname,'..','Itaca Lite.html')).href);
  await p.evaluate(previews,fs.readFileSync(path.join(__dirname,'prova.docx'),'base64'));
  const excel = p.frameLocator('#testExcel'), word = p.frameLocator('#testWord');
  await excel.locator('[data-pos]').first().waitFor();
  await word.locator('article p').first().waitFor();
  const ef = await p.locator('#testExcel').elementHandle(), wf = await p.locator('#testWord').elementHandle();
  const e = await ef.contentFrame(), w = await wf.contentFrame();
  const cell=()=>e.evaluate(()=>Array.from(canvas.querySelectorAll('[data-pos]'),n=>n.textContent));
  assert.deepEqual(await p.evaluate(()=>[
    excelItalian({t:'n',v:0,z:'m/d/yy'},true),
    excelItalian({t:'n',v:45292.5,z:'m/d/yy h:mm'},false),
    excelItalian({t:'n',v:1,z:'"Art."000',w:'Art.001'},false),
    excelItalian({t:'n',v:-12.25,z:'"€" #,##0.00;("€" #,##0.00)',w:'(€ 12.25)'},false)
  ]),['01/01/1904','01/01/2024 12:00','Art.001','(€ 12,25)']);
  assert.deepEqual((await cell()).filter((v,i)=>i%3===1),['Valore','123.456,78','01/01/2024','€ 2.500,50','52,50%','000045','30:00:00']);
  assert.deepEqual(await e.evaluate(()=>{
    const a=canvas.querySelector('[data-pos="0,0"]').style;
    return [a.textAlign,a.justifyContent,a.fontStyle,a.fontSize,a.textDecorationLine,a.backgroundColor,canvas.querySelector('[data-pos="1,0"]').style.backgroundColor!==canvas.querySelector('[data-pos="2,0"]').style.backgroundColor]
  }),['center','safe center','italic','14pt','underline line-through','rgb(21, 70, 119)',true]);
  const wordData=await w.evaluate(()=>{
    const t=document.querySelector('article table'),c=t.rows[0].cells[0].style,pr=document.querySelectorAll('article p')[1].style;
    return [t.style.tableLayout,c.paddingLeft,c.borderLeftColor,c.borderRightColor,pr.lineHeight,pr.marginBottom,pr.textIndent,t.tHead.rows.length];
  });
  assert.deepEqual(wordData,['fixed','9pt','rgb(18, 52, 86)','rgb(170, 187, 204)','1.5','12pt','9pt',1]);
  console.log('OK formati, stili, bande, interlinea, margini, bordi e intestazione');
  for(const frame of [e,w]){
    await frame.evaluate(()=>document.querySelector('#canvas [data-pos], #paper article p span').style.fontFamily='ItacaProvaMancante');
    await frame.click('.reportButton',{timeout:1500});
    assert(await frame.isVisible('#officeReport'));
    await frame.waitForFunction(()=>document.getElementById('fontNotice').textContent.includes('ItacaProvaMancante'));
    await frame.press('.reportButton','Escape');
  }
  // Dalla 2.10.1 il Word si apre in Pagine; l'adattamento delle tabelle si prova in Lettura.
  assert.equal(await w.getAttribute('#pages','aria-pressed'),'true');
  await w.click('#read');
  await p.evaluate(()=>{for(const f of document.querySelectorAll('iframe')){f.style.width='326px';f.contentWindow.postMessage({itacaTheme:'dark'},'*')}});
  await e.click('#colors');
  await w.waitForFunction(()=>document.querySelector('article table').classList.contains('wide'));
  assert.deepEqual(await e.evaluate(()=>[getComputedStyle(grid).backgroundColor,document.documentElement.dataset.theme]),['rgb(255, 255, 255)','dark']);
  const widths=await w.evaluate(()=>{const t=document.querySelector('article table');return [t.offsetWidth,t.parentNode.clientWidth,t.parentNode.scrollWidth,paper.scrollWidth,paper.clientWidth]});
  assert(widths[0]<=widths[1]+1 && widths[2]<=widths[1]+1 && widths[3]===widths[4]);
  // Zoom in basso a destra (dalla 2.10.1): nel riquadro stretto il cursore è nascosto,
  // la percentuale passa da «adatta» al 100%.
  await w.click('#pages');await w.click('#zoomValue');
  assert.equal(await w.innerText('#zoomValue'),'100%');
  assert(await w.evaluate(()=>document.querySelector('article table').offsetWidth>=530));
  await e.click('#tabs button:last-child');
  await e.fill('#address','A1:C1');
  await e.press('#address','Enter');
  assert.match(await e.innerText('#detail'),/Conteggio 3 .*Somma 7 .*Media 3,5/);
  const copied = await e.evaluate(() => {
    const data = new DataTransfer();
    document.getElementById('grid').dispatchEvent(new ClipboardEvent('copy',{clipboardData:data,cancelable:true}));
    return data.getData('text/plain');
  });
  assert.equal(copied,'Non calcolato =1+2\t0\t7');
  // Il browser deve mantenere ferme le intestazioni prima del prossimo frame JS.
  const positions=await e.evaluate(()=>{
    const rect=selector=>document.querySelector(selector).getBoundingClientRect();
    const snapshot=()=>[rect('#canvas .corner').top,rect('#canvas .corner').left,
      rect('#canvas .pin-y:not(.pin-x) .head').top,rect('#canvas .pin-x:not(.pin-y) .head').left,rect('[data-pos="0,0"]').left,rect('[data-pos="0,0"]').top,
      rect('[data-pos="0,1"]').top,rect('[data-pos="1,0"]').left];
    grid.scrollTo(0,0);
    const before=snapshot();
    grid.scrollTo(69,147);
    return [before,snapshot(),grid.scrollLeft,grid.scrollTop];
  });
  assert(positions[2]>0 && positions[3]>0);
  assert.deepEqual(positions[0],positions[1]);
  // Nei blob locali il comando senza selezione può riuscire senza aggiornare gli appunti.
  await e.evaluate(()=>{
    Object.defineProperty(navigator,'clipboard',{value:undefined});
    window.copied='prima';
    document.execCommand=cmd=>{
      if (cmd!=='copy') return false;
      const field=document.activeElement;
      if (field.tagName!=='TEXTAREA' || field.selectionEnd!==field.value.length || field.selectionStart!==0) return true;
      const data=new DataTransfer();
      document.body.dispatchEvent(new ClipboardEvent('copy',{clipboardData:data,cancelable:true}));
      window.copied=data.getData('text/plain');
      return true;
    };
  });
  await e.click('#copy');
  assert.equal(await e.evaluate(()=>window.copied),copied);
  await e.evaluate(()=>document.execCommand=()=>true);
  await e.click('#copy');
  assert.match(await e.innerText('#detail'),/non riuscita/);
  await e.fill('#query','Cerca qui');
  await e.press('#query','Enter');
  assert.equal(await e.inputValue('#address'),'D1800');
  assert(await e.locator('[data-pos]').count()<500);
  assert.deepEqual(errors,[]);
  console.log('OK formule, copia, selezione, ricerca, tema scuro, riquadro stretto e zoom');
}

(async () => {
  const browser = await chromium.launch({channel:'chrome',headless:true});
  try { await verify(await browser.newPage({viewport:{width:1250,height:740}})); }
  finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode=1; });
