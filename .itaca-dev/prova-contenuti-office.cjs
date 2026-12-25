// Seconda serie di prove per i contenuti Office. Crea i pacchetti OOXML in memoria.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const {pathToFileURL}=require('node:url');

async function fixtures(doc) {
  const office='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const ns='http://schemas.openxmlformats.org/drawingml/2006';
  const w='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const rel=(id,kind,target)=>`<Relationship Id="${id}" Type="${office}/${kind}" Target="${target}"/>`;
  const links=items=>`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${items}</Relationships>`;
  const modify=async(zip,key,fn)=>zip.file(key,fn(await zip.file(key).async('string')));
  const chart=(type,values)=>{
    const pts=vs=>vs.map((v,i)=>v==null?'':`<c:pt idx="${i}"><c:v>${v}</c:v></c:pt>`).join('');
    const data=values ? `<c:numLit>${pts(values)}</c:numLit>` : '<c:numRef><c:f>Dati!$A$1:$A$3</c:f></c:numRef>';
    return `<c:chartSpace xmlns:c="${ns}/chart"><c:chart><c:plotArea><c:${type}><c:ser>
      <c:tx><c:v>Temperature &amp; misure</c:v></c:tx>
      <c:cat><c:strLit>${pts(['Lun','Mar','Mer'])}</c:strLit></c:cat><c:val>${data}</c:val>
      </c:ser></c:${type}></c:plotArea></c:chart></c:chartSpace>`;
  };
  for (const [mode,points] of [['zero',3],['span',2]]) {
    const xml=new DOMParser().parseFromString(chart('lineChart',[10,null,20]).replace('</c:chart>','<c:dispBlanksAs val="'+mode+'"/></c:chart>'),'application/xml');
    const result=officeChart(xml.documentElement,{theme:{colors:{}}});
    const svg=decodeURIComponent(result.url);
    if ((svg.match(/<circle /g)||[]).length!==points || !svg.includes(' L')) throw Error('Celle vuote: '+mode);
  }
  const zip=await JSZip.loadAsync(doc,{base64:true});
  const image=await zip.file('word/media/img.png').async('uint8array');
  const list=(level,t)=>`<w:p><w:pPr><w:numPr><w:ilvl w:val="${level}"/><w:numId w:val="6"/></w:numPr></w:pPr><w:r><w:t>${t}</w:t></w:r></w:p>`;
  const graphic=content=>`<w:p><w:r><w:drawing><wp:inline><wp:extent cx="2857500" cy="1428750"/><a:graphic><a:graphicData>${content}</a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;
  const box=graphic(`<wps:wsp xmlns:wps="http://schemas.microsoft.com/office/word/2010/wordprocessingShape">
    <wps:spPr><a:prstGeom prst="roundRect"/><a:solidFill><a:srgbClr val="DDEEFF"/></a:solidFill></wps:spPr>
    <wps:txbx><w:txbxContent><w:p><w:r><w:t>Nota tecnica</w:t></w:r></w:p></w:txbxContent></wps:txbx></wps:wsp>`);
  zip.file('word/numbering.xml',`<w:numbering xmlns:w="${w}"><w:abstractNum w:abstractNumId="1">
    <w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="upperRoman"/><w:lvlText w:val="%1."/></w:lvl>
    <w:lvl w:ilvl="1"><w:start w:val="1"/><w:numFmt w:val="lowerLetter"/><w:lvlText w:val="%1.%2)"/></w:lvl>
    </w:abstractNum><w:num w:numId="6"><w:abstractNumId w:val="1"/><w:lvlOverride w:ilvl="0">
    <w:startOverride w:val="3"/></w:lvlOverride></w:num></w:numbering>`);
  zip.file('word/footer1.xml',`<w:ftr xmlns:w="${w}"><w:p>
    <w:r><w:t>Pagina </w:t></w:r><w:r><w:fldChar w:fldCharType="begin"/></w:r>
    <w:r><w:instrText>PAGE</w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r>
    <w:r><w:t>99</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>
    <w:r><w:t> di </w:t></w:r><w:fldSimple w:instr="NUMPAGES"><w:r><w:t>99</w:t></w:r></w:fldSimple>
    </w:p></w:ftr>`);
  zip.file('word/charts/chart1.xml',chart('pieChart',[1,2,3]));
  await modify(zip,'word/_rels/document.xml.rels',s=>s.replace('</Relationships>',
    rel('n','numbering','numbering.xml')+rel('f','footer','footer1.xml')+rel('g','chart','charts/chart1.xml')+'</Relationships>'));
  await modify(zip,'word/document.xml',s=>s.replace('<w:body>','<w:body>'+list(0,'Capitolo')+list(1,'Voce')+list(0,'Altro')+list(1,'Voce')+box+
    graphic(`<c:chart xmlns:c="${ns}/chart" r:id="g"/>`)).replace('<w:sectPr>','<w:sectPr><w:footerReference w:type="default" r:id="f"/>'));
  await modify(zip,'word/document.xml',s=>s.replace('<w:body>','<w:body><w:p><w:pPr><w:outlineLvl w:val="1"/></w:pPr><w:bookmarkStart w:id="7" w:name="Inizio"/><w:r><w:t>Primo</w:t></w:r><w:bookmarkEnd w:id="7"/></w:p>')
    .replace('<w:sectPr>','<w:p><w:fldSimple w:instr="PAGEREF Inizio"><w:r><w:t>99</w:t></w:r></w:fldSimple></w:p><w:sectPr>'));
  await modify(zip,'word/numbering.xml',s=>s.replace('<w:lvl w:ilvl="1">','<w:lvl w:ilvl="1"><w:lvlRestart w:val="0"/>')
    .replace('</w:numbering>','<w:num w:numId="7"><w:abstractNumId w:val="1"/><w:lvlOverride w:ilvl="1"><w:lvl w:ilvl="1"><w:lvlRestart w:val="1"/></w:lvl></w:lvlOverride></w:num></w:numbering>'));
  const other=(list(0,'Titolo')+list(1,'Voce')+list(0,'Gruppo')+list(1,'Voce')).replaceAll('w:numId w:val="6"','w:numId w:val="7"');
  await modify(zip,'word/document.xml',s=>s.replace('<w:sectPr>',other+'<w:sectPr>'));
  const file=await zip.generateAsync({type:'blob'});
  const word=await wordPreviewUrl(file,'Documento');
  const converted=await docxToMarkdown(file,{from:'prova.md',imageDir:'_allegati/prova'});
  if (!converted.markdown.includes('Nota tecnica') || converted.images.length!==1) throw Error('Conversione Word in Markdown');
  const book=XLSX.utils.book_new();
  const data=XLSX.utils.aoa_to_sheet([[1,1,1,1,'X'],[3,3,3,3,'Y'],[5,5,5,5,'X']]);
  XLSX.utils.book_append_sheet(book,data,'Dati');
  const x=await JSZip.loadAsync(XLSX.write(book,{type:'array',bookType:'xlsx'}));
  const cf=(col,priority,rule)=>`<conditionalFormatting sqref="${col}1:${col}3"><cfRule priority="${priority}" ${rule}</cfRule></conditionalFormatting>`;
  const limits='<cfvo type="min"/><cfvo type="max"/>';
  await modify(x,'xl/styles.xml',s=>s.replace(/<dxfs[^>]*\/>|<dxfs[^>]*>[\s\S]*?<\/dxfs>/,'')
    .replace('</styleSheet>','<dxfs count="1"><dxf><fill><patternFill><bgColor rgb="FFFF4455"/></patternFill></fill></dxf></dxfs></styleSheet>'));
  await modify(x,'xl/worksheets/sheet1.xml',s=>s.replace('</worksheet>',
    cf('A',1,'type="cellIs" dxfId="0" operator="greaterThan"><formula>3</formula>')+
    cf('B',2,'type="dataBar"><dataBar showValue="0">'+limits+'<color rgb="FF2345CC"/></dataBar>')+
    cf('C',3,'type="colorScale"><colorScale>'+limits+'<color rgb="FF00FF00"/><color rgb="FFFF0000"/></colorScale>')+
    cf('D',4,'type="iconSet"><iconSet showValue="false"><cfvo type="percent" val="0"/><cfvo type="percent" val="33"/><cfvo type="percent" val="67"/></iconSet>')+
    cf('E',5,'type="duplicateValues" dxfId="0">')+cf('A',6,'type="expression"><formula>$A1=1</formula>')+
    '<drawing r:id="d"/></worksheet>'));
  x.file('xl/worksheets/_rels/sheet1.xml.rels',links(rel('d','drawing','../drawings/drawing1.xml')));
  x.file('xl/drawings/_rels/drawing1.xml.rels',links(rel('pic','image','../media/a.png')+rel('a','chart','../charts/a.xml')+rel('b','chart','../charts/b.xml')));
  x.file('xl/media/a.png',image);
  x.file('xl/charts/a.xml',chart('barChart'));
  x.file('xl/charts/b.xml',chart('lineChart',[1,null,3]));
  const anchor=(col,row,content)=>`<oneCellAnchor><from><col>${col}</col><row>${row}</row></from><ext cx="2857500" cy="1600200"/>${content}</oneCellAnchor>`;
  const graph=id=>`<graphicFrame><a:graphic><a:graphicData><c:chart r:id="${id}"/></a:graphicData></a:graphic></graphicFrame>`;
  x.file('xl/drawings/drawing1.xml',`<wsDr xmlns="${ns}/spreadsheetDrawing" xmlns:c="${ns}/chart" xmlns:a="${ns}/main" xmlns:r="${office}">
    ${anchor(0,4,graph('a'))}${anchor(0,12,graph('b'))}${anchor(0,20,'<pic><blipFill><a:blip r:embed="pic"/></blipFill></pic>')}</wsDr>`);
  const excel=await sheetPreviewPage(await x.generateAsync({type:'blob'}),'Dati');
  document.querySelectorAll('dialog[open]').forEach(n=>n.close());
  for(const [id,url] of [['testSheet',excel.url],['testWord',word]]) {
    const f=document.createElement('iframe');
    f.id=id; f.src=url;
    f.style='width:570px;height:690px;position:fixed;top:0;left:'+(id==='testSheet'?0:580)+'px;z-index:999999';
    const host=document.createElement('div'), box=document.createElement('div');
    host.dataset.embedKind=id==='testSheet'?'sheet':'word';
    box.className='pdf-frame';
    document.body.append(host);
    host.append(box);
    box.append(f);
  }
}

async function verify(p) {
  const errors=[];
  p.on('pageerror',err=>errors.push(String(err)));
  p.setDefaultTimeout(4000);
  await p.goto(pathToFileURL(path.resolve(__dirname,'..','Itaca Lite.html')).href);
  await p.evaluate(fixtures,fs.readFileSync(path.join(__dirname,'prova.docx'),'base64'));
  await p.frameLocator('#testSheet').locator('[data-pos]').first().waitFor();
  const e=await (await p.locator('#testSheet').elementHandle()).contentFrame();
  const w=await (await p.locator('#testWord').elementHandle()).contentFrame();
  await e.waitForFunction(()=>document.querySelectorAll('#objects img').length===3 &&
    [...document.querySelectorAll('#objects img')].every(img=>img.complete));
  await w.waitForFunction(()=>document.querySelector('img[data-chart]')?.complete);
  const excel=await e.evaluate(()=>{
    const at=(r,c)=>document.querySelector('[data-pos="'+r+','+c+'"]');
    return [at(2,0).style.backgroundColor,at(1,1).querySelector('i')?.style.width,at(2,2).style.backgroundColor,
      at(2,3).querySelector('span').dataset.mark,at(0,4).style.backgroundColor,at(1,4).style.backgroundColor,
      ...Array.from(document.querySelectorAll('#objects img'),img=>img.naturalWidth)];
  });
  const doc=await w.evaluate(()=>[...Array.from(document.querySelectorAll('[data-list-label]'),n=>n.dataset.listLabel.trim()),
    ...Array.from(document.querySelectorAll('footer'),n=>n.textContent.trim()),document.querySelector('.wordShape')?.textContent,
    document.querySelector('[data-chart]')?.naturalWidth,document.querySelectorAll('article img').length]);
  await w.waitForSelector('#headingList button',{state:'attached'});
  assert((await w.locator('#headingList').textContent()).includes('Primo'));
  assert.deepEqual(await e.locator('[data-pos="1,1"],[data-pos="2,3"]').allTextContents(),['','']);
  await e.fill('#address','B2');
  await e.press('#address','Enter');
  assert.equal(await e.inputValue('#formula'),'3');
  const report=await e.locator('#officeReport').textContent();
  assert.match(report,/applicate: 5/);
  assert.match(report,/incompleti: 1/);
  assert.equal(await w.locator('a[href="#Inizio"]').textContent(),'1');
  const svg=await e.evaluate(()=>Array.from(document.querySelectorAll('#objects img'),img=>decodeURIComponent(img.src.split(',')[1])));
  assert.equal((svg[0].match(/<rect /g)||[]).length,4);
  assert.equal((svg[1].match(/<circle /g)||[]).length,2);
  assert(!svg[1].includes(' L'));
  assert.equal(excel[0],'rgb(255, 68, 85)');
  assert.equal(excel[1],'60%');
  assert.match(excel[2],/color-mix/);
  assert.equal(excel[3],'●');
  assert.equal(excel[4],excel[0]);
  assert.equal(excel[5],'');
  assert.deepEqual(excel.slice(6,8),[640,640]);
  assert(excel[8]>0);
  assert.deepEqual(doc,['III.','III.a)','IV.','IV.b)','I.','I.a)','II.','II.a)','Pagina 1 di 2','Pagina 2 di 2','Nota tecnica',640,2]);
  function mockClipboard(){
    window.copies=[];
    document.execCommand=command=>{
      if (command!=='copy') return false;
      const clipboardData=new DataTransfer();
      document.dispatchEvent(new ClipboardEvent('copy',{clipboardData,cancelable:true}));
      window.fallback=clipboardData.getData('text/html');
      return !!window.fallback;
    };
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{async write([item]){
      const png=await createImageBitmap(await item.getType('image/png'));
      const html=await (await item.getType('text/html')).text();
      copies.push([png.width,html.startsWith('<img src="data:image/png'),html.includes('data-itaca-')]);
      png.close();
    }}});
  }
  await p.evaluate(mockClipboard);
  for(const frame of [w,e]){
    const target=frame.locator('img[data-chart],#objects img').first();
    if (frame===w) await target.press('Enter');
    else await target.click();
    await p.waitForSelector('#imagePreview[open]');
    assert(!await p.isVisible('#editPreviewImage'));
    await p.click('#zoomIn');
    await p.click('#copyPreviewImage');
    await p.keyboard.press('Escape');
    await p.waitForSelector('#imagePreview[open]',{state:'hidden'});
    await p.waitForFunction(id=>document.activeElement.id===id,frame===w?'testWord':'testSheet');
    await frame.waitForFunction(()=>document.activeElement.matches('img'));
    await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
  }
  await p.waitForFunction(()=>copies.length===2);
  assert.deepEqual(await p.evaluate(()=>copies),[[1280,true,false],[1280,true,false]]);
  await e.locator('#objects img').last().click();
  await p.waitForSelector('#imagePreview[open]');
  await p.keyboard.press('Control+c');
  await p.waitForFunction(()=>copies.length===3);
  assert.deepEqual(await p.evaluate(()=>copies[2]),[excel[8],true,false]);
  await p.click('#closeImagePreview');
  await e.waitForFunction(()=>document.activeElement.matches('#objects img'));
  // L'avviso «Immagine copiata.» può coprire i comandi del riquadro ristretto qui sotto.
  await p.addStyleTag({content:'#toast{pointer-events:none!important}'});
  await p.evaluate(()=>{for(const f of document.querySelectorAll('#testSheet,#testWord')){
    f.parentElement.className=''; // visualizzatore autonomo
    f.style.width='338px';
    f.contentWindow.postMessage({itacaTheme:'dark'},'*');
  }});
  for (const frame of [e,w]) {
    await frame.waitForFunction(()=>document.documentElement.dataset.theme==='dark');
    await frame.locator('img[data-chart],#objects img').first().focus();
    await frame.locator('img[data-chart],#objects img').first().press('Enter');
    await frame.evaluate(mockClipboard);
    const zoom=frame.locator('dialog.magnify button').nth(1);
    await frame.waitForFunction(()=>document.querySelector('.magnify img').style.width!=='');
    await zoom.click();
    assert.equal(await zoom.textContent(),'100%');
    await zoom.press('=');
    assert.equal(await zoom.textContent(),'125%');
    await frame.locator('.magnify img').dispatchEvent('wheel',{ctrlKey:true,deltaY:-90});
    assert(parseInt(await zoom.textContent())>125);
    await zoom.press('Control+c');
    await frame.waitForFunction(()=>copies.length===1 || window.fallback);
    if (await frame.evaluate(()=>!!window.fallback)) {
      assert.match(await frame.evaluate(()=>window.fallback),/^<img src="data:image\/png;base64,/);
    } else assert.deepEqual(await frame.evaluate(()=>copies[0]),[1280,true,false]);
    await frame.locator('.magnify img').dblclick();
    assert(parseInt(await zoom.textContent())<100);
    assert(await frame.evaluate(()=>document.querySelector('.magnify .tools').scrollWidth<=document.querySelector('.magnify').clientWidth));
    await frame.locator('dialog.magnify button').last().click();
  }
  // Dopo la copia da Office le immagini dell’editor mantengono il proprio Markdown.
  const source=await e.locator('#objects img').last().getAttribute('src');
  await p.evaluate(async src=>{
    const img=new Image();
    img.src=src;
    await img.decode();
    showImagePreview(img,'prova.png');
  },source);
  await p.click('#copyPreviewImage');
  await p.waitForFunction(()=>copies.length===4);
  assert.deepEqual(await p.evaluate(()=>copies[3]),[excel[8],true,true]);
  await p.click('#closeImagePreview');
  assert.deepEqual(errors,[]);
  console.log('OK regole, grafici, immagini, campi, elenchi, forme, ingrandimento e conversione Word');
}
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try { await verify(await browser.newPage()); }
  finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
