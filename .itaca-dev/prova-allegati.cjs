// node .itaca-dev/prova-allegati.cjs — Chrome offline, dati sintetici, nessun modello.
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

async function verifica() {
  const check = (ok, name) => { if (!ok) throw Error(name); };
  const page = (texts, text, terms) => qaPdfFind(texts.map((value, i) => ({ page: i + 1, text: value })), { text, terms });
  const intro = 'La stessa frase a inizio pagina';
  check(page([intro, intro], intro) === 0, 'Frase ambigua');
  check(page([intro, intro + ' pressione'], intro + ' pressione') === 2, 'Frase ripetuta');
  check(page(['ALM-103-A', 'ALM-103'], 'ALM-103') === 2, 'Codice breve');
  check(page(['ALM-103', 'ALM-103'], 'ALM-103') === 0, 'Codice ambiguo');
  const long = 'Controllo della pressione. '.repeat(60);
  check(page([long, 'Valvola nuova'], long + 'Valvola nuova', ['valvol']) === 2, 'Estratto su due pagine');
  check(qaTextStale({path:'test.pdf',text:'vecchio'}), 'PDF senza versione');
  check(ocrReadable('压力控制系统 ABC', .96), 'Riga bilingue');
  check(!qaReadable('archivio.zip'), 'Formato non supportato');
  for (const ext of ['.doc', '.docx', '.xlsx', '.xlsm', '.xls', '.pptx', '.pdf', '.png']) {
    check(qaNameFile('Titolo' + ext.toUpperCase() + ext, {ext, sep:' '}) === 'Titolo' + ext, ext);
  }

  const zip = new JSZip();
  const links = (...targets) => '<Relationships>' + targets.map((target, i) =>
    '<Relationship Id="r' + i + '" Target="' + target + '" Type="test/notesSlide"/>').join('') + '</Relationships>';
  zip.file('ppt/presentation.xml', '<presentation xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sldId r:id="r0"/><sldId r:id="r1"/></presentation>');
  zip.file('ppt/_rels/presentation.xml.rels', links('slides/s1.xml', 'slides/s2.xml'));
  zip.file('ppt/slides/s1.xml', '<sld/>');
  const slides = () => zip.generateAsync({ type: 'blob' });
  check(!(await qaPptxText(await slides())), 'Diapositiva vuota');
  zip.file('ppt/slides/s2.xml', '<sld><sp><ph type="title"/><p><t>Prova</t></p></sp><tr><tc><p><t>V-7</t></p></tc><tc/><tc><p><t>8 bar</t></p></tc></tr></sld>');
  zip.file('ppt/slides/_rels/s2.xml.rels', links('../notesSlides/n.xml'));
  zip.file('ppt/notesSlides/n.xml', '<notes><sp><ph type="body"/><p><t>Nota del relatore</t></p></sp></notes>');
  const text = await qaPptxText(await slides());
  check(text.includes('Diapositiva 2') && text.includes('V-7 |  | 8 bar') && text.includes('Nota del relatore'), text);
  check(qaTextOutdated({path:'test.pptx',text}), 'Migrazione PowerPoint');
  check(!qaTextOutdated({path:'test.pptx',text,slides:qaSlidesReader}), 'Cache aggiornata');

  // Risultato OCR simulato per verificare le correzioni, senza installare PaddleOCR.
  settings.ocr = true;
  settings.assistant = true;
  const name = 'Prova.png';
  const lines = [{text:'Valvola', low:false}, {text:'V-7', low:true}];
  ocrResult = { lines, region:null, src:'' };
  ocrPanelFill();
  ocrArea.value = '';
  ocrArea.dispatchEvent(new Event('input'));
  check($('ocrCopy').disabled && $('ocrAsk').disabled, 'Testo cancellato');
  ocrArea.value = 'Valvola V-8';
  ocrArea.dispatchEvent(new Event('input'));
  ocrPanelFill();
  const {sources} = await qaSources('Quale valvola?', () => true, name, ocrArea.value);
  check(sources[0]?.text === 'Valvola V-8', 'Correzione nella domanda');
  check(!qaState().engine, 'Modello inatteso');
}

(async () => {
  const browser = await chromium.launch({channel:'chrome'});
  try {
    const page = await browser.newPage({offline:true});
    await page.goto(pathToFileURL(path.resolve(__dirname, '../Itaca Lite.html')).href);
    await page.evaluate(verifica);
    console.log('OK pagine PDF, testo OCR, nomi, PowerPoint e passaggi corretti');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
