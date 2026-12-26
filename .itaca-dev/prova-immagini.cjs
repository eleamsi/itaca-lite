// Editor delle immagini: gesti, Seleziona, annulla, ritaglio e rotazione, oscuramento, salvataggio, tastiera, misure.
// NODE_PATH=<cartella con playwright>/node_modules node .itaca-dev/prova-immagini.cjs [cartella per le schermate]
// Solo alcune parti: PARTI=oggetti,oscura
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'Itaca Lite.html'));
const shots = process.argv[2];
let failed = 0, passed = 0;
const check = (name, ok, extra = '') => { ok ? passed++ : failed++; if (!ok) console.log('NO  ' + name + ' ' + extra); };

// Cartella finta in memoria, con i file come Blob.
function mock() {
  const file = (name, blob) => {
    const h = { kind: 'file', name, blob, mod: Date.now(),
      getFile: async () => new File([h.blob], name, { type: h.blob.type, lastModified: h.mod }),
      createWritable: async () => { const parts = []; return { write: async d => { parts.push(d?.data ?? d); }, close: async () => { h.blob = new Blob(parts, { type: h.blob.type }); h.mod++; }, truncate: async () => {}, abort: async () => {} }; },
      isSameEntry: async o => o === h, queryPermission: async () => 'granted', requestPermission: async () => 'granted' };
    return h;
  };
  const dir = (name, kids = {}) => {
    const map = new Map(Object.entries(kids));
    const none = () => new DOMException('non c’è', 'NotFoundError');
    const d = { kind: 'directory', name, map,
      async *entries() { yield* [...map]; }, async *values() { yield* [...map.values()]; }, async *keys() { yield* [...map.keys()]; },
      [Symbol.asyncIterator]() { return this.entries(); },
      getFileHandle: async (n, o) => { if (!map.has(n)) { if (!o?.create) throw none(); map.set(n, file(n, new Blob([]))); } return map.get(n); },
      getDirectoryHandle: async (n, o) => { if (!map.has(n)) { if (!o?.create) throw none(); map.set(n, dir(n)); } return map.get(n); },
      removeEntry: async n => { map.delete(n); }, isSameEntry: async o => o === d,
      queryPermission: async () => 'granted', requestPermission: async () => 'granted' };
    return d;
  };
  window.start = async (type = 'png', copies = 1, size = 1) => {
    const c = document.createElement('canvas'); c.width = 1440 * size; c.height = 900 * size;
    const x = c.getContext('2d'); x.scale(size, size);
    x.fillStyle = '#f4f6fa'; x.fillRect(0, 0, 1440, 900); x.fillStyle = '#1d2b45'; x.fillRect(0, 0, 240, 900);
    x.fillStyle = '#fff'; x.font = '600 24px system-ui'; x.fillText('Gestionale', 32, 52);
    x.fillStyle = '#1b2536'; x.font = '600 30px system-ui'; x.fillText('Ordini di dicembre', 290, 70);
    x.fillStyle = '#fff'; x.fillRect(290, 120, 1100, 700);
    x.font = '17px system-ui';
    for (let i = 0; i < 11; i++) { x.fillStyle = '#e3e8f0'; x.fillRect(290, 180 + i * 58, 1100, 1); x.fillStyle = '#33415a'; ['#' + (1040 + i), 'Cliente ' + i, 'cliente' + i + '@esempio.it', 120 + i * 37 + ',00 €'].forEach((t, k) => x.fillText(t, [320, 460, 680, 1010][k], 157 + i * 58)); }
    const blob = await new Promise(r => c.toBlob(r, type === 'jpg' ? 'image/jpeg' : 'image/png'));
    const name = 'ordini.' + type, text = '# Prova\n' + `\n![Ordini](_allegati/${name})\n`.repeat(copies);
    window.shot = file(name, blob);
    window.mockRoot = dir('Prova', { 'doc.md': file('doc.md', new Blob([text])), _allegati: dir('_allegati', { [name]: window.shot }) });
    document.querySelectorAll('dialog[open]').forEach(d => d.close());
    await showFolder(mockRoot, () => true, 'doc.md');
    await openImagePaint('_allegati/' + name, copies > 1 ? ed.querySelector('img[data-src]') : null);
  };
}

// Pagina propria per ogni parte: non dipendono una dall'altra e girano insieme.
async function tab(browser, port) {
  const page = await browser.newPage({ viewport: { width: 1366, height: 820 } });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const open = async (type, copies, size) => {
    await page.goto(`http://127.0.0.1:${port}/`);
    await page.evaluate(mock);
    await page.waitForFunction(() => typeof showFolder === "function" && typeof imagePaintState !== "undefined", null, {timeout: 20000});
    await page.waitForTimeout(600);
    await page.evaluate(a => start(...a), [type, copies, size]);
    await page.waitForFunction(() => imagePaintState?.usage?.ready && !imagePaintState.busy);
  };
  const at = (x, y) => page.evaluate(([x, y]) => { const b = paintSurface.getBoundingClientRect(); return [b.left + x * b.width / paintCanvas.width, b.top + y * b.height / paintCanvas.height]; }, [x, y]);
  const drag = async (a, b, mod) => {
    const [x1, y1] = await at(...a), [x2, y2] = await at(...b);
    await page.mouse.move(x1, y1); if (mod) await page.keyboard.down(mod);
    await page.mouse.down(); await page.mouse.move((x1 + x2) / 2, (y1 + y2) / 2, { steps: 3 }); await page.mouse.move(x2, y2, { steps: 3 }); await page.mouse.up();
    if (mod) await page.keyboard.up(mod);
  };
  const click = async (x, y, n = 1) => { const p = await at(x, y); await page.mouse.click(...p, { clickCount: n }); };
  const tool = t => page.click(`[data-paint-tool=${t}]`);
  const live = () => page.evaluate(() => paintLive(imagePaintState).map(o => ({ ...o })));
  const pixel = (x, y) => page.evaluate(([x, y]) => [...paintContext.getImageData(x, y, 1, 1).data], [x, y]);
  const key = k => page.keyboard.press(k);
  const near = (a, b, by = 3) => Math.abs(a - b) <= by;
  const box = async i => page.evaluate(i => { const o = paintLive(imagePaintState).at(i); return paintBounds(o); }, i);
  const shoot = async name => { if (shots) { await page.waitForTimeout(250); await page.screenshot({ path: path.join(shots, name + '.png') }); } };
  const theme = t => page.evaluate(t => { document.documentElement.dataset.theme = t; }, t);
  return { page, errors, open, at, drag, click, tool, live, pixel, key, near, box, shoot, theme };
}

const parts = {
  fotoChat: async ({page, open, shoot, theme, key}) => {
    await open(); await page.click('#paintClose');
    await page.emulateMedia({ reducedMotion:'reduce' });
    await page.evaluate(() => {
      settings.assistant = true;
      document.documentElement.classList.add('asst-on');
      qaChatPlace();
      const model = qaModels.find(m => m.id === '4b');
      qaState().info = {engine:true, model:{size:model.size, name:model.file}, sees:[]};
    });
    await page.click('#editor img >> nth=0');
    await page.click('#zoomReset');
    await page.locator('#imagePreview .picture-menu button').filter({ hasText:'150%' }).click();
    check('zoom in anteprima', await page.evaluate(() => previewZoom === 1.5));
    await page.setViewportSize({width:360,height:720});
    await shoot('anteprima-con-chat');
    await page.click('#askPreviewImage');
    await page.waitForSelector('#asstPictureHelp button');
    await shoot('foto-chat');
    check('file aggiuntivo spiegato', (await page.innerText('#asstPictureHelp')).includes('computer'));
    await page.click('#asstPictureHelp button'); await page.waitForSelector('#dialog[open]');
    check('conferma prima di scaricare', (await page.innerText('#dialog')).includes('Scarica'));
    await key('Escape');
    await page.evaluate(() => { qaState().info.sees = [{model:'4b'}]; qaChatSync(); });
    check('modalità immagini disponibile', await page.isHidden('#asstPictureHelp') && await page.isEnabled('#asstInput') && (await page.innerText('#asstLog')).includes('schema'));
    await page.click('#asstBases [data-scope=free]');
    check('chat libera ancora disponibile', await page.isEnabled('#asstInput'));
  },
  copiaOscurata: async ({page, open, tool, drag, key}) => {
    await open(); await tool('redact'); await drag([550,200],[810,315]);
    await page.click('#paintMore'); await page.locator('.picture-menu button').filter({hasText:'Salva una copia'}).click();
    await page.waitForSelector('#dialog[open]');
    check('avviso sulla copia oscurata', (await page.innerText('#dialog')).includes('rimarranno leggibili'));
    await key('Escape'); await page.waitForFunction(() => !imagePaintState.busy);
    check('annullare non crea il file', await page.evaluate(() => !files.has('_allegati/ordini (2).png')));
    await page.click('#paintMore'); await page.locator('.picture-menu button').filter({hasText:'Salva una copia'}).click();
    await page.click('#dialogOK'); await page.waitForFunction(() => !imagePaint.open);
    check('pixel oscurati solo nella copia', await page.evaluate(async () => {
      const sample = async file => {
        const bitmap = await createImageBitmap(file), canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
        ctx.drawImage(bitmap,-600,-230); bitmap.close(); return ctx.getImageData(0,0,1,1).data[0];
      };
      return await sample(await files.get('_allegati/ordini (2).png').getFile()) === 0 && await sample(shot.blob) > 0;
    }));
  },
  organizza: async ({ page, open, drag, click, tool, key, box, live, shoot }) => {
    await open();
    const picked = () => page.evaluate(() => imagePaintState.picked.length);
    const menu = async (label, id = 'paintArrange') => {
      await page.click('#' + id);
      await page.locator('.picture-menu:popover-open button').filter({ hasText: label }).first().click();
    };
    await tool('rectangle');
    await drag([200,150],[300,250]); await drag([460,200],[560,300]); await drag([1000,250],[1100,350]);
    await key('v'); await drag([1300,520],[130,120]);
    check('riquadro da destra', await picked() === 3);
    await page.click('#paintArrange'); await shoot('organizza'); await key('Escape');
    await menu('In alto');
    check('allinea in alto', (await box(0)).y === (await box(2)).y);
    await menu('Distribuisci in orizzontale');
    check('distribuisce in orizzontale', Math.abs((await box(1)).x - 600) < 3);
    await key('Control+z'); check('annulla distribuzione', (await box(1)).x < 480);
    await key('Control+y');
    await click(1200,700); await drag([150,90],[750,300]);
    check('riquadro parziale', await picked() === 2);
    await menu('Raggruppa'); await click(1200,700); await click(200,190);
    check('gruppo con un clic', await picked() === 2);
    await key('Control+d');
    check('gruppi indipendenti', new Set((await live()).map(o => o.group).filter(Boolean)).size === 2);
    await key('Delete'); await click(200,190); await key('Control+Shift+g');
    check('separa gruppo', !(await live()).some(o => o.group));
    await click(200,190);
    await menu('Porta avanti');
    check('porta avanti', (await live())[1].id === 1);
    await menu('Porta indietro');
    check('porta indietro', (await live())[0].id === 1);
    await key('Control+z'); check('annulla ordine', (await live())[1].id === 1);
    await page.setViewportSize({width:360,height:720});
    await page.waitForFunction(() => paintNarrow.matches);
    await page.click('#paintMore'); await shoot('tutti-strumenti');
    await page.locator('.picture-menu:popover-open button').filter({ hasText:'Ellisse' }).click();
    check('strumento fuori vista scelto dal menu', await page.evaluate(() => imagePaintState.tool === 'ellipse'));
    await menu('Dimensioni reali', 'paintZoomValue');
    check('zoom al 100%', await page.evaluate(() => imagePaintState.zoom === 1));
  },
  stiliCopia: async ({page, open, drag, tool, shoot}) => {
    await open();
    await tool('rectangle');
    const more = async text => {
      await page.click('#paintMore');
      await page.locator('.picture-menu:popover-open button').filter({hasText:text}).first().click();
    };
    await page.click('[data-paint-color="#1f6fd1"]');
    await page.click('[data-paint-preset="2"]');
    await more('Aggiungi stile');
    await page.click('[data-paint-color="#2a9d50"]');
    await page.click('[data-paint-preset="0"]');
    await more('18 px');
    check('stile preferito e colore recente', await page.evaluate(() => imagePaintState.color === '#1f6fd1' && imagePaintState.sizes.stroke === 18 && paintStyles().colors[0] === '#1f6fd1'));
    await drag([250,150],[390,300]);
    await page.click('#paintMore'); await shoot('stili');
    await page.getByText('Salva una copia', {exact:true}).filter({visible:true}).first().click();
    await page.waitForFunction(() => !imagePaint.open);
    check('copia senza modificare il file o i riferimenti', await page.evaluate(async () => {
      const file = files.get('_allegati/ordini (2).png');
      return file && (await file.getFile()).size !== shot.blob.size && files.get('_allegati/ordini.png') === shot && !(await (await files.get('doc.md').getFile()).text()).includes('(2)');
    }));
  },
  letturaChat: async ({page, open, shoot, theme, key}) => {
    await open(); await page.click('#paintClose');
    await page.evaluate(() => {
      settings.assistant = true;
      document.documentElement.classList.add('asst-on');
      qaChatPlace(); qaChatOpen();
    });
    await shoot('inizio-chat');
    await page.evaluate(() => {
      qaChat.turns.push({ id:1, scope:'doc', path:current, root, question:'Come si controllano gli ordini?', phase:'done', sources:[],
        text:'**Verifica degli ordini**\n\n' + Array.from({length:18}, (_, i) => (i+1) + '. Controlla la riga ' + (i+1) + ' e confronta il totale con la fattura.').join('\n') + '\n\n```js\nconst totale = 35;\n```' });
      qaChatRender();
    });
    await page.click('[data-asst-focus=expand]'); await shoot('lettura');
    check('vista estesa larga su desktop', await page.evaluate(() => $('answerReader').offsetWidth >= 800));
    check('vista estesa con codice e avviso', await page.evaluate(() => $('answerReader').open && $('readerText').querySelector('pre') && $('readerText').innerText.includes('Nessuna fonte')));
    await page.click('#readerTitle');
    check('clic interno conserva la lettura', await page.isVisible('#answerReader'));
    await page.mouse.click(6, 6);
    await page.waitForSelector('#answerReader', { state:'hidden' });
    check('clic esterno torna alla risposta', await page.evaluate(() => qaChat.turns.length === 1 && qaChatShown()));
    await page.click('[data-asst-focus=expand]');
    await theme('dark'); await page.setViewportSize({width:390,height:700}); await shoot('lettura-stretta');
    check('lettura senza debordare', await page.evaluate(() => $('readerText').scrollWidth <= $('readerText').clientWidth));
    await key('Escape');
    check('Esc conserva la conversazione', await page.evaluate(() => !$('answerReader').open && qaChat.turns.length === 1));
    await page.setViewportSize({width:1366,height:820});
    await page.evaluate(() => {
      qaChat.turns.push({ id:2, scope:'doc', path:current, root, question:'Quali ordini?', phase:'done',
        sources:[{n:1, doc:'Ordini', path:current, text:'Il cliente ha inviato la conferma.'}],
        text:'| Ordine | Stato |\n| --- | --- |\n| Dicembre | Confermato [1] |' });
      qaChatRender();
    });
    check('azioni presenti nelle due risposte', await page.locator('#asstLog [data-asst-focus=expand]').count() === 2);
    await shoot('azioni-chat');
    check('i comandi non coprono gli avvisi', await page.evaluate(() => {
      const first = $('asstLog').querySelector('article');
      return first.querySelector('.ac-actions').getBoundingClientRect().bottom <= first.querySelector('.ac-check').getBoundingClientRect().top;
    }));
    await page.locator('#asstLog [data-asst-focus=expand]').last().click();
    check('tabella e riferimento in vista estesa', await page.isVisible('#readerText table .asst-cite'));
    await page.click('#readerText .asst-more');
    check('fonti espanse solo nel lettore', await page.isVisible('#readerText .asst-excerpt') && !await page.isVisible('#asstLog .asst-excerpt'));
    await shoot('tabella-chat'); await page.click('#readerClose');
    check('la X conserva entrambe le risposte', await page.evaluate(() => !$('answerReader').open && qaChat.turns.length === 2));
    await page.click('#sideFiles'); await page.click('#sideChat');
    check('ritorno in chat', await page.locator('#asstLog article').count() === 2);
    for (const place of ['float','right','sidebar']) {
      await page.evaluate(place => qaChatSetPlace(place), place);
      check('posizione ' + place, await page.isVisible('#asstPanel') && await page.locator('#asstLog article').count() === 2);
    }
    await page.evaluate(() => { qaChatOpen(false); resetDoc('# Ordini\n\nVerifiche', 'doc.md', null, true); });
    await page.waitForTimeout(500);
    await page.click('#insertMenuButton'); await shoot('inserisci');
    await page.click('#insertMenu [data-make]');
    check('scrivi da Inserisci', await page.isVisible('.ap-chips'));
    await key('Escape');
    await page.evaluate(() => { settings.assistant=false; });
    await page.click('#insertMenuButton');
    check('voce nascosta ad assistente spento', !await page.locator('#insertMenu [data-make]').count());
  },
  oggetti: async t => {
    const { page, open, at, drag, click, tool, live, pixel, key, near, box, shoot, theme } = t;
    await open();
    await shoot('01-apertura');
    // Disegno e selezione automatica
    await tool('rectangle'); await drag([660, 250], [900, 310]);
    check('appena disegnato resta scelto', await page.evaluate(() => selectedPaintObject(imagePaintState)?.tool === 'rectangle'));
    await tool('arrow'); await drag([1000, 100], [1200, 60]);
    await drag([1200, 60], [1200, 200]); // maniglia della punta
    let ops = await live();
    check('la maniglia allunga, non disegna', ops.length === 2 && near(ops[1].points[1].y, 200), JSON.stringify(ops.map(o => o.points)));
    await drag([500, 500], [600, 600]);
    check('fuori dall’oggetto si disegna ancora', (await live()).length === 3);
    await key('Delete');
    check('Canc toglie quello appena disegnato', (await live()).length === 2);

    // Seleziona: sposta, ridimensiona, colore, spessore
    await key('v');
    await click(660, 280);
    check('clic sul bordo sceglie', await page.evaluate(() => selectedPaintObject(imagePaintState)?.tool === 'rectangle'));
    check('barretta accanto all’oggetto', await page.isVisible('#paintFloat #paintDelete'));
    await shoot('02-seleziona');
    let before = await box(0);
    await drag([720, 250], [760, 310]);
    let after = await box(0);
    check('spostato', near(after.x - before.x, 40) && near(after.y - before.y, 60) && after.width === before.width, JSON.stringify([before, after]));
    await drag([after.x + after.width, after.y + after.height], [after.x + after.width + 50, after.y + after.height + 30]);
    let bigger = await box(0);
    check('ridimensionato dall’angolo', near(bigger.width - after.width, 50) && near(bigger.height - after.height, 30) && bigger.x === after.x);
    await page.click('#paintStyleToggle');
    await page.click('#paintSwatches [data-paint-color="#1f6fd1"]');
    check('colore cambiato', (await live())[0].color === '#1f6fd1');
    check('il colore dei prossimi resta', await page.evaluate(() => imagePaintState.color === '#d62839'));
    await page.click('[data-paint-preset="2"]');
    check('spessore pronto', (await live())[0].width === 18, (await live())[0].width);
    for (let i = 0; i < 4; i++) await key('Control+z');
    check('quattro annulla riportano all’inizio', JSON.stringify(await box(0)) === JSON.stringify(before) && (await live())[0].color === '#d62839');
    for (let i = 0; i < 4; i++) await key('Control+y');
    check('quattro ripeti', (await live())[0].width === 18 && (await box(0)).width === bigger.width);
    // Frecce della tastiera: un solo passo
    await click(bigger.x, bigger.y + 40);
    let steps = await page.evaluate(() => imagePaintState.historyIndex);
    await key('ArrowRight'); await key('ArrowRight'); await key('Shift+ArrowDown');
    check('frecce spostano', (await box(0)).x === bigger.x + 2 && (await box(0)).y === bigger.y + 10, JSON.stringify([bigger, await box(0)]));
    check('un passo solo', await page.evaluate(() => imagePaintState.historyIndex) === steps + 1);
    await key('Control+d');
    check('duplicato e scelto', (await live()).length === 3 && await page.evaluate(() => selectedPaintObject(imagePaintState).id === imagePaintState.lastId));
    await key('Backspace');
    check('eliminato', (await live()).length === 2);
    await click(bigger.x + 2, bigger.y + 45); await key('Escape');
    check('Esc toglie solo la scelta', await page.evaluate(() => !imagePaintState.selected && !$('dialog').open));

  },
  testo: async t => {
    const { page, open, at, drag, click, tool, live, pixel, key, near, box, shoot, theme } = t;
    await open();
    // Testo: scrivere, riscrivere, stesso posto
    await tool('text'); await click(500, 780); await page.keyboard.type('Controlla qui');
    const typed = await page.evaluate(() => { const r = paintTextInput.getBoundingClientRect(), b = paintSurface.getBoundingClientRect(), s = b.width / paintCanvas.width; return { x: (r.left - b.left) / s, width: r.width / s, y: (r.top - b.top) / s, height: r.height / s }; });
    await shoot('03-testo');
    await page.click('#paintSwatches [data-paint-color="#2a9d50"]');
    await key('Escape');
    const drawn = await box(-1);
    check('il testo non si sposta', near(typed.x, drawn.x, 1.5) && near(typed.width, drawn.width, 4) && near(typed.y, drawn.y, 1.5) && near(typed.height, drawn.height, 2), JSON.stringify([typed, drawn]));
    check('testo verde', (await live()).at(-1).color === '#2a9d50');
    await key('v'); const mid = await at(drawn.x + 40, drawn.y + drawn.height / 2); await page.mouse.dblclick(...mid);
    check('doppio clic riscrive', await page.isVisible('#paintTextInput') && await page.inputValue('#paintTextInput') === 'Controlla qui');
    await page.keyboard.type('Guarda'); await key('Escape');
    check('testo riscritto', (await live()).at(-1).text === 'Guarda');
    await key('Enter'); await key('Backspace'); await key('Escape');
    check('testo vuoto = eliminato', !(await live()).some(o => o.tool === 'text'));
    await key('Control+z');
    check('annulla lo rimette', (await live()).at(-1).text === 'Guarda');

  },
  guide: async t => {
    const { page, open, at, drag, click, tool, live, pixel, key, near, box, shoot, theme } = t;
    await open();
    // Passaggi: si rinumerano
    await tool('step'); await click(400, 400); await click(400, 500); await click(400, 600);
    check('1 2 3', (await live()).filter(o => o.tool === 'step').map(o => o.number).join() === '1,2,3');
    await key('v'); await click(400, 400); await key('Delete');
    check('senza il primo: 1 2', (await live()).filter(o => o.tool === 'step').map(o => o.number).join() === '1,2');
    await click(400, 500); await key('Control+d');
    check('il doppione è l’ultimo', (await live()).at(-1).number === 3 && (await live()).at(-1).tool === 'step');

    // Lente, riflettore
    await tool('magnifier'); await drag([700, 450], [1100, 600]);
    await key('v'); await drag([1100, 600], [1000, 650]);
    let lens = (await live()).at(-1);
    check('la lente si sposta, il dettaglio no', near(lens.points[1].x, 1000) && near(lens.points[0].x, 700));
    await drag([700, 450], [760, 400]);
    lens = (await live()).at(-1);
    check('il dettaglio si sposta con la sua maniglia', near(lens.points[0].x, 760) && near(lens.points[1].x, 1000), JSON.stringify(lens.points));
    await shoot('04-guide');

  },
  ritaglio: async t => {
    const { page, open, at, drag, click, tool, live, pixel, key, near, box, shoot, theme } = t;
    await open();
    await tool('rectangle'); await drag([660, 250], [900, 310]);
    await tool('select');
    // Rotazione e ritaglio: l'oggetto segue la mano
    await page.click('#paintRotateRight');
    check('dopo la rotazione niente è scelto', await page.evaluate(() => !imagePaintState.selected));
    const rotated = await page.evaluate(() => { const o = paintLive(imagePaintState)[0], b = paintBounds(o), f = paintFrame(imagePaintState, o.id); const a = f.forward({ x: b.x, y: b.y }), c = f.forward({ x: b.x + b.width, y: b.y + b.height }); return { x: Math.min(a.x, c.x), y: Math.min(a.y, c.y), width: Math.abs(a.x - c.x), height: Math.abs(a.y - c.y) }; });
    await drag([rotated.x, rotated.y + 60], [rotated.x + 30, rotated.y + 110]);
    const moved = await page.evaluate(() => { const o = paintLive(imagePaintState)[0], b = paintBounds(o), f = paintFrame(imagePaintState, o.id); const a = f.forward({ x: b.x, y: b.y }), c = f.forward({ x: b.x + b.width, y: b.y + b.height }); return { x: Math.min(a.x, c.x), y: Math.min(a.y, c.y) }; });
    check('ruotato: si sposta dove va il mouse', near(moved.x - rotated.x, 30) && near(moved.y - rotated.y, 50), JSON.stringify([rotated, moved]));
    await shoot('05-ruotato');
    await key('Control+z'); await key('Control+z');
    await tool('crop'); await drag([300, 100], [1300, 860]);
    check('Applica ritaglio al posto di Salva', await page.isVisible('#paintApplyCrop') && !await page.isVisible('#paintSave'));
    await shoot('06-ritaglio');
    await key('Enter');
    check('ritagliata', await page.evaluate(() => Math.abs(paintCanvas.width - 1000) < 5));
    check('torna allo strumento di prima', await page.evaluate(() => imagePaintState.tool === 'select'));
    const cropBox = await box(0);
    const cut = await page.evaluate(() => paintLive(imagePaintState).find(o => o.tool === 'crop').rect);
    await drag([cropBox.x - cut.x, cropBox.y - cut.y + 40], [cropBox.x - cut.x + 25, cropBox.y - cut.y + 60], 'Alt');
    check('dopo il ritaglio si sposta giusto', near((await box(0)).x - cropBox.x, 25) && near((await box(0)).y - cropBox.y, 20), JSON.stringify([cropBox, await box(0)]));

    // Chiusura: Salva, Scarta, Annulla
    await key('Escape'); await page.click('#paintClose');
    await page.waitForSelector('#dialog[open]');
    await shoot('07-chiusura');
    const names = await page.$$eval('#dialog .dialog-actions button', list => list.map(b => b.textContent));
    check('tre scelte', names.join('|') === 'Annulla|Scarta modifiche|Salva', names.join('|'));
    await page.click('#dialog .dialog-actions button >> text=Annulla');
    await page.waitForFunction(() => !imagePaintState.prompting);
    check('Annulla lascia aperto', await page.isVisible('#imagePaint') && await page.$$eval('#dialog .dialog-actions button', l => l.length) === 2);
    await page.click('#paintClose'); await page.click('#dialog .dialog-actions button >> text="Salva"');
    await page.waitForFunction(() => !imagePaint.open);
    check('salvata', await page.evaluate(async () => { const b = await createImageBitmap(shot.blob); return Math.abs(b.width - 1000) < 5; }));

  },
  oscura: async t => {
    const { page, open, at, drag, click, tool, live, pixel, key, near, box, shoot, theme } = t;
    // Oscuramento: spostato, ruotato, ritagliato, e i pixel devono sparire davvero
    await open();
    await tool('redact'); await drag([670, 200], [860, 230]);
    await drag([700, 210], [900, 260]);
    check('partendo da una zona oscurata se ne fa un’altra', (await live()).filter(o => o.tool === 'redact').length === 2);
    await key('Control+z');
    await key('v'); await drag([760, 215], [760, 389]);
    check('la zona vecchia torna visibile', (await pixel(700, 192))[0] > 200);
    check('la nuova è nera', (await pixel(760, 389)).slice(0, 3).join() === '0,0,0');
    await page.click('#paintRotateLeft'); await page.click('#paintRotateLeft');
    await key('Control+s'); await page.waitForSelector('#dialog[open]'); await page.click('#dialogOK');
    await page.waitForFunction(() => !imagePaint.open, null, { timeout: 8000 }).catch(() => {});
    check('oscurata e salvata', await page.evaluate(() => !imagePaint.open), await page.textContent('#paintStatus').catch(() => ''));
    check('nel file la zona è nera', await page.evaluate(async () => { const b = await createImageBitmap(shot.blob), c = new OffscreenCanvas(b.width, b.height), x = c.getContext('2d'); x.drawImage(b, 0, 0); const d = x.getImageData(1440 - 850, 900 - 398, 170, 20).data; return d.every((v, i) => i % 4 === 3 ? v === 255 : v === 0); }));
    check('niente copia in chiaro', await page.evaluate(() => !mockRoot.map.get('_allegati').map.get('.itaca-backup')?.map.size));

  },
  contrasto: async t => {
    const { page, open, drag, tool, key, pixel, at, shoot, theme } = t;
    // Bordo di Oscura contro lo sfondo: almeno 3:1 ovunque (minimo WCAG per gli elementi grafici)
    const light = c => { const [r, g, b] = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
    const ratio = (a, b) => { const [x, y] = [light(a), light(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
    for (const [name, color] of [['bianco', '#ffffff'], ['nero', '#000000'], ['blu notte', '#1d2b45'], ['grigio', '#777777'], ['rosso', '#d62839'], ['giallo', '#f5d400']]) {
      await open();
      await page.evaluate(async color => { const c = document.createElement('canvas'); c.width = 1440; c.height = 900; const x = c.getContext('2d'); x.fillStyle = color; x.fillRect(0, 0, 1440, 900); const i = new Image(); i.src = c.toDataURL(); await i.decode(); imagePaintState.image = i; replayPaint(imagePaintState); }, color);
      await tool('redact'); await drag([400, 300], [700, 360]);
      const back = (await pixel(300, 330)).slice(0, 3), line = [];
      for (let x = 398; x < 412; x++) line.push((await pixel(x, 330)).slice(0, 3));
      const best = Math.max(...line.map(c => ratio(c, back)));
      console.log(`Oscura su ${name}: ${best.toFixed(1)}:1`);
      check('Oscura si distingue su ' + name, best >= 3, best);
      check('dentro è nera su ' + name, (await pixel(550, 330)).slice(0, 3).join() === '0,0,0');
    }
    await open(); await tool('redact');
    await drag([670, 195], [900, 225]); await drag([850, 210], [1100, 260]);
    let seam = 0; for (let x = 880; x < 895; x++) seam = Math.max(seam, (await pixel(x, 217))[0]);
    check('due zone sovrapposte ne fanno una', seam === 0, seam);
    await drag([20, 25], [180, 65]); await drag([700, 430], [708, 436]);
    check('zona minuscola tutta nera', (await pixel(704, 433))[0] === 0 && (await pixel(701, 431))[0] === 0);
    await shoot('contrasto-oscura');
    const [x, y] = await at(300, 500), [x2, y2] = await at(1200, 620);
    await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x2, y2, { steps: 4 });
    await shoot('contrasto-trascino'); await page.mouse.up();
    await theme('dark'); await key('v'); await shoot('contrasto-scuro'); await theme('light');
    // Riflettore: la zona scelta deve restare identica, il resto scurirsi
    await open(); const before = await pixel(1200, 230);
    await tool('spotlight'); await drag([660, 180], [1300, 330]);
    check('Riflettore: zona scelta in piena luce', (await pixel(1200, 230)).join() === before.join(), await pixel(1200, 230));
    check('Riflettore: il resto è scuro', (await pixel(1200, 600))[0] < 130);
    await shoot('contrasto-riflettore');
  },
  vuoto: async t => {
    const { page, open, at, drag, click, tool, live, pixel, key, near, box, shoot, theme } = t;
    // Niente da salvare se si toglie tutto
    await open('jpg');
    await tool('ellipse'); await drag([400, 300], [700, 500]); await key('Delete');
    check('tolto tutto: Salva spento', await page.isDisabled('#paintSave'));
    await page.click('#paintClose'); check('e si chiude senza domande', !await page.isVisible('#imagePaint'));

  },
  tastiera: async t => {
    const { page, open, at, drag, click, tool, live, pixel, key, near, box, shoot, theme } = t;
    // Tastiera: una fermata per gli strumenti, frecce, Invio
    await open();
    await page.focus('[data-paint-tool=pen]'); await key('ArrowUp'); await key('Enter');
    check('frecce e Invio scelgono lo strumento', await page.evaluate(() => imagePaintState.tool === 'magnifier'), await page.evaluate(() => imagePaintState.tool));
    check('una sola fermata di Tab', await page.$$eval('.paint-tool', l => l.filter(b => b.tabIndex === 0).length) === 1);
    await tool('pen'); await drag([500, 300], [800, 320]);
    check('la penna non resta scelta', await page.evaluate(() => !imagePaintState.selected));
    await key('v'); await page.focus('#paintOverlay'); await key('Tab');
    check('Tab sceglie gli oggetti', await page.evaluate(() => selectedPaintObject(imagePaintState)?.tool === 'pen'));
    check('Penna: spostata', await (async () => { const b = await box(0); await key('ArrowDown'); return (await box(0)).y === b.y + 1; })());

  },
  ambito: async t => {
    const { page, open, drag, tool, key, shoot } = t;
    await open('png', 2);
    await tool('arrow'); await drag([400, 300], [600, 400]);
    check('Solo qui / Ovunque accanto a Salva', await page.evaluate(() => !$('paintScope').hidden && $('paintScope').parentNode === $('paintHeader')));
    for (const [w, h] of [[1366, 768], [900, 640], [761, 600], [400, 760]]) {
      await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(100);
      const over = await page.evaluate(() => ['paintHeader', 'paintFooter'].map(id => $(id).scrollWidth - $(id).clientWidth).concat($('paintName').offsetWidth));
      check(`${w}: ci sta tutto con la scelta`, over[0] <= 0 && over[1] <= 0 && over[2] >= 30, JSON.stringify(over));
      check(`${w}: il consiglio si legge`, await page.evaluate(() => $('paintStatus').offsetWidth > 120));
      await shoot('ambito-' + w);
    }
    await page.click('[data-paint-scope=here]'); await key('Control+s');
    await page.waitForFunction(() => !imagePaint.open);
    check('Solo qui crea la copia', await page.evaluate(() => mockRoot.map.get('_allegati').map.has('ordini (2).png')));
  },
  ripristino: async t => {
    const { page, open, drag, tool, key } = t;
    await open();
    await tool('eraser'); await drag([100, 300], [200, 300]);
    check('la gomma cancella', (await t.pixel(150, 300))[3] === 0);
    await tool('marker'); await drag([400, 300], [600, 300]);
    await page.fill('#paintName', 'nuovo-nome'); await key('Enter');
    await page.waitForFunction(() => !imagePaint.open);
    check('salvata con il nome nuovo', await page.evaluate(() => mockRoot.map.get('_allegati').map.has('nuovo-nome.png') && !mockRoot.map.get('_allegati').map.has('ordini.png')));
    await page.evaluate(() => openImagePaint('_allegati/nuovo-nome.png'));
    await page.waitForFunction(() => imagePaintState?.usage?.ready && !imagePaintState.busy);
    check('Ripristina attivo', await page.isEnabled('#paintRestore'));
    await page.click('#paintRestore'); await page.click('#dialogOK');
    await page.waitForFunction(() => !imagePaint.open);
    check('originale ripristinato', await page.evaluate(async () => { const b = await createImageBitmap([...mockRoot.map.get('_allegati').map.values()].find(f => f.name === 'nuovo-nome.png').blob), c = new OffscreenCanvas(9, 9).getContext('2d'); c.drawImage(b, -150, -300); return c.getImageData(0, 0, 1, 1).data[3] === 255; }));
  },
  stretta: async t => {
    const { page, open, at, drag, click, tool, live, key, near, box, shoot } = t;
    await page.setViewportSize({ width: 400, height: 760 });
    await open();
    await tool('text'); await click(500, 500); await page.keyboard.type('Ruotato'); await key('Escape');
    await page.click('#paintRotateRight');
    await key('v');
    const spot = await page.evaluate(() => { const o = paintLive(imagePaintState)[0], b = paintBounds(o); return paintFrame(imagePaintState, o.id).forward({ x: b.x + b.width / 2, y: b.y + b.height / 2 }); });
    await page.mouse.dblclick(...await at(spot.x, spot.y));
    const [field, drawn] = await page.evaluate(() => {
      const r = paintTextInput.getBoundingClientRect(), s = paintSurface.getBoundingClientRect(), k = s.width / paintCanvas.width, e = imagePaintState.textEdit;
      const b = paintBounds(e.operation), a = e.frame.forward({ x: b.x, y: b.y }), c = e.frame.forward({ x: b.x + b.width, y: b.y + b.height });
      return [[(r.left - s.left) / k, (r.top - s.top) / k], [Math.min(a.x, c.x), Math.min(a.y, c.y)]];
    });
    check('il campo segue il testo ruotato', near(field[0], drawn[0], 5) && near(field[1], drawn[1], 5), JSON.stringify([field, drawn]));
    await shoot('stretta-testo-ruotato');
    await page.keyboard.type('Girato'); await key('Escape');
    check('testo ruotato riscritto', (await live())[0].text === 'Girato');
    await tool('crop'); await drag([200, 300], [700, 1200]);
    check('comandi del ritaglio in basso', await page.evaluate(() => $('paintCropActions').parentNode === $('paintFooter')) && await page.isVisible('#paintApplyCrop'));
    await shoot('stretta-ritaglio');
    await page.click('#paintApplyCrop');
    check('ritagliata anche qui', await page.evaluate(() => Math.abs(paintCanvas.width - 500) < 6));
    check('la riga degli strumenti segue lo strumento scelto', await page.evaluate(() => { const b = document.querySelector('.paint-tool[aria-pressed=true]').getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth; }));
  },
  zoom: async t => {
    const { page, open, drag, tool, live, key, near, box, shoot } = t;
    await open('png', 1, 3);
    check('foto da 12 megapixel', await page.evaluate(() => paintCanvas.width * paintCanvas.height > 11e6));
    await tool('rectangle'); await drag([1900, 1200], [2500, 1500]);
    await tool('spotlight'); await drag([1000, 1000], [3000, 2000]);
    await tool('magnifier'); await drag([1500, 1100], [3200, 1800]);
    const ms = await page.evaluate(() => { const n = performance.now(); for (let i = 0; i < 10; i++) { renderPaint(imagePaintState); paintContext.getImageData(0, 0, 1, 1); } return (performance.now() - n) / 10; });
    console.log('ridisegno di 12 megapixel: ' + ms.toFixed(1) + ' ms');
    await key('Control+1'); await key('v');
    await page.evaluate(() => { paintStage.scrollTo(1700, 1000); });
    await page.waitForTimeout(100);
    await drag([2050, 1200], [2150, 1260]);
    const b = (await live())[0].points.map(p => Math.round(p.x));
    check('ingrandita: si sposta giusto', near(Math.min(...b), 2000, 4), JSON.stringify(b));
    const place = await page.evaluate(() => { const f = $('paintFloat').getBoundingClientRect(), v = $('paintViewport').getBoundingClientRect(); return f.left >= v.left && f.right <= v.right && f.top >= v.top && f.bottom <= v.bottom; });
    check('la barretta resta nella finestra', place);
    await shoot('zoom');
    await page.evaluate(() => paintStage.scrollTo(0, 0)); await page.waitForTimeout(100);
    check('anche scorrendo lontano', await page.evaluate(() => { const f = $('paintFloat').getBoundingClientRect(), v = $('paintViewport').getBoundingClientRect(); return f.right <= v.right && f.bottom <= v.bottom; }));
  },
  aiuti: async t => {
    const { page, open } = t;
    await open();
    // Riaperto nello stesso istante in cui si chiude
    await page.evaluate(() => { imagePaint.close(); return openImagePaint('_allegati/ordini.png'); });
    check('riaperto subito dopo la chiusura', await page.evaluate(() => imagePaint.open && Boolean(imagePaintState?.image)));
    // La finestra dei diagrammi usa alcune classi dell'editor immagini
    for (const width of [1366, 400]) {
      await page.setViewportSize({ width, height: 800 });
      const top = await page.evaluate(() => { const d = $('diagramEditor'); d.showModal(); const a = d.getBoundingClientRect(), b = d.querySelector('.diagram-header').getBoundingClientRect(); d.close(); return [b.top - a.top, a.width - b.width]; });
      check(`testata dei diagrammi in alto a ${width}`, top.every(v => v <= 2), JSON.stringify(top));
    }
    const plan = await page.evaluate(() => ({ v: APP_VERSION, extras: JSON.stringify(tourPlan('3.3.0', '3.2.1')), groups: shortcutGroups.find(g => g[0] === 'Modifica immagine')[1].length }));
    check('tour con l’etichetta nuova', plan.extras.includes('Immagini: sposta'), plan.extras.slice(0, 300));
    check('versione', plan.v === '3.3.0');
  },
  gruppo: async t => {
    const { page, open, at, drag, click, tool, live, pixel, key, near, box, shoot } = t;
    await open();
    await tool('rectangle'); await drag([400, 300], [600, 400]);
    await tool('ellipse'); await drag([700, 500], [900, 600]);
    await tool('redact'); await drag([1000, 200], [1150, 240]);
    await key('v');
    await click(400, 350);
    await page.keyboard.down('Shift'); await click(700, 550); await click(1070, 220); await page.keyboard.up('Shift');
    check('Maiusc + clic ne sceglie tre', await page.evaluate(() => imagePaintState.picked.length) === 3);
    check('il consiglio lo dice', (await page.textContent('#paintStatus')).startsWith('3 oggetti'));
    await shoot('gruppo');
    const all = async () => [await box(0), await box(1), await box(2)];
    const a = await all(), steps = await page.evaluate(() => imagePaintState.historyIndex);
    await drag([400, 350], [437, 391], 'Alt');
    const b = await all();
    check('si spostano insieme', b.every((o, i) => near(o.x - a[i].x, 37, 2) && near(o.y - a[i].y, 41, 2) && o.x - a[i].x === b[0].x - a[0].x), JSON.stringify([a, b]));
    check('in un passo solo', await page.evaluate(() => imagePaintState.historyIndex) === steps + 1);
    await page.click('#paintStyleToggle');
    await page.click('#paintSwatches [data-paint-color="#1f6fd1"]');
    check('colore a tutti, tranne Oscura', (await live()).map(o => o.color === '#1f6fd1').join() === 'true,true,false');
    await key('ArrowRight');
    check('frecce su tutti', (await all()).every((o, i) => o.x === b[i].x + 1));
    await key('Control+z'); await key('Control+z'); await key('Control+z');
    check('annulla riporta tutto', JSON.stringify(await all()) === JSON.stringify(a) && (await live())[0].color === '#d62839');
    check('dopo Annulla restano scelti', await page.evaluate(() => imagePaintState.picked.length) === 3);
    await drag([400, 350], [2, 350], 'Alt');
    const edge = await all();
    check('contro il bordo non si deforma', edge.every((o, i) => o.x - a[i].x === edge[0].x - a[0].x), JSON.stringify(edge));
    await key('Control+z');
    await key('Control+d');
    check('duplicati insieme', (await live()).length === 6 && await page.evaluate(() => imagePaintState.picked.length) === 3);
    await key('Delete');
    check('eliminati insieme', (await live()).length === 3 && await page.evaluate(() => imagePaintState.picked.length) === 0);
    await key('Control+z'); check('e tornano insieme', (await live()).length === 6); await key('Control+z');
    await key('Control+a'); check('Ctrl+A li sceglie tutti', await page.evaluate(() => imagePaintState.picked.length) === 3);
    await page.keyboard.down('Shift'); await click(700, 550); await page.keyboard.up('Shift');
    check('Maiusc + clic toglie', await page.evaluate(() => imagePaintState.picked.length) === 2);
    await click(400, 350); check('un clic senza Maiusc ne tiene uno', await page.evaluate(() => imagePaintState.picked.length) === 1);
    await key('Control+a'); await key('Escape');
    check('Esc toglie la scelta e non chiude', await page.evaluate(() => !imagePaintState.picked.length && imagePaint.open));
    // Oscuramento spostato in gruppo e ruotato: i pixel devono sparire davvero
    await page.click('#paintRotateRight'); await key('Control+a'); await drag([700, 1070], [660, 1070], 'Alt').catch(() => {});
    await key('ArrowDown'); await key('ArrowDown');
    const zone = await page.evaluate(() => paintRedactions(imagePaintState).final[0]);
    await key('Control+s'); await page.waitForSelector('#dialog[open]'); await page.click('#dialogOK');
    await page.waitForFunction(() => !imagePaint.open);
    check('gruppo ruotato: zona nera nel file', await page.evaluate(async z => { const b = await createImageBitmap(shot.blob), x = new OffscreenCanvas(b.width, b.height).getContext('2d'); x.drawImage(b, 0, 0); return x.getImageData(z.x + 4, z.y + 4, z.width - 8, z.height - 8).data.every((v, i) => i % 4 === 3 ? v === 255 : v === 0); }, zone), JSON.stringify(zone));
  },
  guideAllineamento: async t => {
    const { page, open, at, drag, click, tool, live, key, near, box, shoot } = t;
    await open();
    await tool('rectangle'); await drag([400, 300], [600, 400]); await drag([700, 500], [860, 580]);
    await key('v'); await click(700, 520);
    const target = await box(0), from = await box(1), dy = target.y - from.y;
    const [x, y] = await at(700, 520), [x2, y2] = await at(730, 520 + dy + 4);
    await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x2, y2, { steps: 5 }); await page.waitForTimeout(80);
    check('mostra la guida', await page.evaluate(() => imagePaintState.snap?.some(s => s.at === 'y')));
    await shoot('guide-allineamento'); await page.mouse.up();
    check('allineato al bordo dell’altro', near((await box(1)).y, target.y, 1), JSON.stringify([target, await box(1)]));
    check('la guida sparisce', await page.evaluate(() => !imagePaintState.snap));
    const n = await page.evaluate(() => imagePaintState.historyIndex), now = await box(1);
    await drag([now.x, now.y + 20], [now.x, now.y + 15]); // torna dov'era
    check('agganciato allo stesso posto: nessun passo in più', await page.evaluate(() => imagePaintState.historyIndex) === n, JSON.stringify([now, await box(1), target]));
  },
  piccoli: async t => {
    const { page, open, drag, click, tool, live, key, near, box, shoot } = t;
    await open();
    const handles = () => page.evaluate(() => paintHandles(selectedPaintObject(imagePaintState)).length);
    await tool('rectangle'); await drag([500, 300], [512, 310]);
    check('minuscolo: un solo pallino', await handles() === 1);
    const s = await page.evaluate(() => 10 / paintDisplayScale()), b = await box(0);
    await key('v'); await shoot('piccoli');
    await drag([b.x + b.width + s, b.y + b.height + s], [b.x + b.width + s + 60, b.y + b.height + s + 60]);
    const c = await box(0);
    check('si allarga senza salti', near(c.width - b.width, 60) && near(c.height - b.height, 60) && c.x === b.x, JSON.stringify([b, c]));
    check('più grande: otto pallini', await handles() === 8, await handles());
    await tool('redact'); await drag([700, 300], [900, 312]); check('sottile: due pallini', await handles() === 2);
    await tool('arrow'); await drag([500, 600], [508, 604]); check('freccia corta: un pallino', await handles() === 1);
    await key('v'); const d = await box(2); await drag([504, 602], [604, 602], 'Alt');
    check('l’oggetto minuscolo si sposta', near((await box(2)).x - d.x, 100), JSON.stringify([d, await box(2)]));
  },
  barraFerma: async t => {
    const { page, open, at, drag, tool, key, shoot } = t;
    await open();
    await tool('arrow'); await drag([400, 300], [600, 400]);
    const look = () => page.evaluate(() => [...document.querySelectorAll('#paintRail button, #paintHeader button')].filter(b => b.offsetParent && b.id !== 'paintClose').map(b => { const c = getComputedStyle(b); return [b.id || b.dataset.paintTool || b.title, c.opacity, c.backgroundColor, b.getBoundingClientRect().top].join(); }));
    await page.mouse.move(...await at(700, 500)); await page.waitForTimeout(300);
    const before = await look();
    await page.mouse.down(); await page.mouse.move(...await at(800, 560), { steps: 3 }); await page.waitForTimeout(300);
    const during = await look();
    check('la barra resta uguale mentre si disegna', JSON.stringify(before) === JSON.stringify(during), during.filter((v, i) => v !== before[i]).join(' | '));
    check('ma i comandi sono fermi', await page.isDisabled('#paintSave') && await page.isDisabled('#paintUndo'));
    await key('Control+s'); check('Ctrl+S a metà gesto non salva', await page.evaluate(() => imagePaint.open && !imagePaintState.busy));
    await page.mouse.up();
    check('poi tornano attivi', await page.isEnabled('#paintSave') && await page.isEnabled('#paintUndo') && await page.isDisabled('#paintRedo'));
  },
  anteprime: async t => {
    const { page, open, drag, tool, key, shoot, live, theme } = t;
    await open();
    for (const name of ['step', 'magnifier', 'spotlight', 'redact']) {
      await tool(name); check('prima volta con ' + name, await page.isVisible('#paintIntro'));
      await page.waitForTimeout(1000); await shoot('anteprima-' + name);
    }
    await theme('dark'); await shoot('anteprima-scuro'); await theme('light');
    await drag([350, 780], [500, 840]);
    check('non ferma il puntatore e sparisce disegnando', (await live()).length === 1 && !await page.isVisible('#paintIntro'));
    await tool('step'); check('la seconda volta non compare', !await page.isVisible('#paintIntro'));
    await tool('arrow'); check('la freccia non ne ha', !await page.isVisible('#paintIntro'));
  },
  stileStretto: async t => {
    const { page, open, drag, click, tool, live, key, shoot, theme } = t;
    await page.setViewportSize({ width: 400, height: 760 }); await open();
    await tool('rectangle');
    check('un pulsante solo', await page.isVisible('#paintStyleToggle') && !await page.isVisible('#paintSwatches'));
    check('niente da scorrere', await page.evaluate(() => $('paintOptions').scrollWidth <= $('paintOptions').clientWidth), await page.evaluate(() => $('paintOptions').scrollWidth));
    await page.click('#paintStyleToggle');
    const fits = await page.evaluate(() => { const v = $('paintViewport').getBoundingClientRect(); return [...$('paintStyle').querySelectorAll('button, input, output')].every(e => { const b = e.getBoundingClientRect(); return b.width && b.left >= v.left && b.right <= v.right && b.bottom <= v.bottom; }); });
    check('nel riquadro si vede tutto', fits); await shoot('stile-stretto');
    await page.click('#paintSwatches [data-paint-color="#1f6fd1"]'); await page.click('[data-paint-preset="2"]');
    check('resta aperto per scegliere anche lo spessore', await page.isVisible('#paintSwatches'));
    await key('Escape'); await page.waitForSelector('#paintStyle', {state:'hidden'}); check('Esc chiude solo il riquadro', !await page.isVisible('#paintSwatches') && await page.evaluate(() => imagePaint.open));
    await page.click('#paintStyleToggle'); await drag([400, 500], [900, 700]);
    await page.waitForSelector('#paintStyle', {state:'hidden'});
    const [o] = await live(); check('disegnando si chiude e usa lo stile scelto', !await page.isVisible('#paintSwatches') && o?.color === '#1f6fd1' && o.width === 18, JSON.stringify(o));
    await theme('dark'); await page.click('#paintStyleToggle'); await shoot('stile-stretto-scuro'); await theme('light');
    await page.setViewportSize({ width: 1100, height: 760 }); await page.waitForTimeout(100);
    check('allargando torna nella colonna', await page.evaluate(() => $('paintOptions').contains($('paintStyle')) && $('paintSwatches').offsetParent && !$('paintStyleToggle').offsetParent));
    await page.setViewportSize({ width: 360, height: 600 }); await tool('text'); await click(500, 400); await page.keyboard.type('Ciao');
    await page.click('#paintStyleToggle'); await page.click('#paintSwatches [data-paint-color="#2a9d50"]'); await page.keyboard.type('!'); await key('Escape');
    const last = (await live()).at(-1); check('colore mentre si scrive', last.text === 'Ciao!' && last.color === '#2a9d50', JSON.stringify(last));
  },
  anteprima: async t => {
    const { page, open, theme, key, shoot, near } = t;
    await open('png', 3); await page.click('#paintClose');
    // Una cartella con un'altra immagine alta e trasparente e una piccola
    await page.evaluate(async () => {
      window.make = async (name, w, h, type = 'image/png') => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); if (type !== 'image/png') { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); } x.fillStyle = '#2a9d50'; x.fillRect(w * .1, h * .1, w * .8, h * .8); const blob = await new Promise(r => c.toBlob(r, type)); const dir = mockRoot.map.get('_allegati'); const f = await dir.getFileHandle(name, { create: true }); f.blob = blob; files.set('_allegati/' + name, f); };
      await make('alta.png', 1000, 4200); await make('piccola.jpg', 60, 60, 'image/jpeg');
    });
    const state = () => page.evaluate(() => ({ open: imagePreview.open, path: previewPath, count: $('previewCount').textContent, steps: !$('previewSteps').hidden, details: $('previewDetails').textContent, scale: previewSize && previewScale(), clear: previewSurface.hasAttribute('data-clear'), width: !$('zoomWidth').hidden }));
    await page.click('#editor img >> nth=0'); await page.waitForTimeout(250);
    let s = await state();
    check('un clic apre l’anteprima', s.open && s.path === '_allegati/ordini.png', JSON.stringify(s));
    check('misure e peso', /^1440 × 900 px · \d+/.test(s.details), s.details);
    check('una di tre', s.count === '1 di 3' && await page.isDisabled('#previewBefore'), s.count);
    check('niente quadretti su un’immagine piena', !s.clear && !s.width);
    check('niente contorno all’apertura', await page.evaluate(() => getComputedStyle(previewViewport).boxShadow === 'none'));
    await shoot('anteprima-1');
    await key('ArrowRight'); await key('ArrowRight'); check('frecce: alla terza', (await state()).count === '3 di 3' && await page.isDisabled('#previewAfter'));
    await page.click('#previewBefore'); check('pulsante: alla seconda', (await state()).count === '2 di 3');
    check('l’immagine da modificare è quella mostrata', await page.evaluate(() => previewSourceImage === ed.querySelectorAll('img')[1]));
    await page.click('#zoomIn'); await page.click('#zoomIn'); await page.focus('#previewViewport'); await page.evaluate(() => { previewViewport.scrollLeft = 0; });
    await key('ArrowRight'); await page.waitForTimeout(250);
    check('ingrandita: le frecce spostano', (await state()).count === '2 di 3' && await page.evaluate(() => previewViewport.scrollLeft > 0));
    await key('0'); await page.dblclick('#previewSurface', { position: { x: 100, y: 100 } }); check('doppio clic: 100%', (await state()).scale === 1);
    // Modifica e ritorno
    await key('e'); await page.waitForFunction(() => imagePaintState?.usage?.ready && !imagePaintState.busy);
    await page.click('[data-paint-scope=all]'); await page.click('#paintRotateRight'); await key('Control+s'); await page.waitForFunction(() => !imagePaint.open);
    s = await state(); check('dopo la modifica resta aperta e aggiornata', s.open && s.details.startsWith('900 × 1440 px') && s.count === '2 di 3', JSON.stringify(s));
    await key('Escape'); check('Esc chiude', !(await state()).open);
    // Dalla cartella
    await page.evaluate(() => openLinkedImage('_allegati/ordini.png')); await page.waitForTimeout(150);
    s = await state(); check('dalla cartella: tutte le sue immagini', s.count === '2 di 3', s.count);
    await key('ArrowLeft'); await page.waitForFunction(() => previewPath.endsWith('alta.png')); await page.waitForTimeout(150);
    s = await state(); check('trasparente: quadretti', s.clear); check('alta: compare Larghezza', s.width);
    await key('l'); s = await state(); check('Larghezza la riempie', s.scale > .9 && await page.evaluate(() => previewSurface.offsetWidth > 900 && previewViewport.scrollTop === 0), s.scale);
    await shoot('anteprima-larghezza'); await key('l'); check('di nuovo L: tutta visibile', (await state()).scale < .2);
    await key('ArrowRight'); await page.waitForFunction(() => previewPath.endsWith('ordini.png')); await key('ArrowRight'); await page.waitForFunction(() => previewPath.endsWith('piccola.jpg')); await page.waitForTimeout(150);
    s = await state(); check('JPEG piccola: 100%, niente quadretti', s.scale === 1 && !s.clear, JSON.stringify(s));
    await key('Escape');
    // Un'immagine senza file (dai documenti Office): niente Modifica né frecce
    await page.evaluate(async () => { const c = document.createElement('canvas'); c.width = 300; c.height = 200; const i = new Image(); i.src = c.toDataURL(); await i.decode(); showImagePreview(i, '', true); });
    s = await state(); check('da Office: solo guardare e copiare', !s.steps && !await page.isVisible('#editPreviewImage') && await page.isVisible('#copyPreviewImage') && await page.textContent('#previewCaption') === 'Immagine', JSON.stringify(s));
    await key('Escape');
    // Larghezze, anche con il pannello del testo
    await page.evaluate(() => { settings.ocr = true; document.documentElement.classList.add('ocr-on'); return openLinkedImage('_allegati/alta.png'); });
    for (const [w, h] of [[1366, 768], [900, 640], [761, 600], [760, 760], [400, 760], [360, 600]]) for (const text of [false, true]) {
      await page.setViewportSize({ width: w, height: h });
      await page.evaluate(text => { if (ocrPanel.hidden === text) ocrPanelShow(text); }, text); await page.waitForTimeout(150);
      const r = await page.evaluate(() => { const d = imagePreview.getBoundingClientRect(), out = []; for (const e of imagePreview.querySelectorAll('button, .preview-details, .preview-caption, .ocr-panel, .preview-viewport')) { if (!e.offsetParent) continue; const b = e.getBoundingClientRect(); if (b.right > d.right + 1 || b.left < d.left - 1 || b.top < d.top - 1 || (b.bottom > d.bottom + 1 && !e.closest('.ocr-panel'))) out.push(e.id || e.className); } const foot = document.querySelector('.preview-foot'), top = document.querySelector('.preview-top'); return { out, over: [foot.scrollWidth - foot.clientWidth, top.scrollWidth - top.clientWidth], view: [previewViewport.clientWidth, previewViewport.clientHeight], name: $('previewCaption').offsetWidth }; });
      check(`anteprima ${w}×${h}${text ? ' col testo' : ''}`, !r.out.length && r.over.every(v => v <= 0) && r.name > 40 && r.view[1] > 90, JSON.stringify(r));
      await shoot(`anteprima-${w}${text ? '-testo' : ''}`);
    }
    await page.setViewportSize({ width: 1366, height: 820 });
    const small = await page.$$eval('#imagePreview button', l => l.filter(b => b.offsetParent && (b.offsetWidth < 24 || b.offsetHeight < 24)).map(b => b.id)); check('anteprima: pulsanti di almeno 24 px', !small.length, small.join());
    await page.evaluate(() => ocrPanelShow(false)); await theme('dark'); await shoot('anteprima-scura'); await key('Escape');
    await theme('light');
    // Pannello del testo aperto (lettura finta e lenta): cambiando immagine legge quella nuova
    await page.evaluate(() => { window.reads = []; ocrReady = () => true; ocrImage = async (image, signal) => { const src = image.src; await new Promise(r => setTimeout(r, 150)); signal.throwIfAborted(); reads.push(src); return { lines: [], text: 'letto ' + reads.length }; }; return openLinkedImage('_allegati/alta.png'); });
    await page.evaluate(() => ocrPanelShow(true)); await page.focus('#previewViewport'); await key('ArrowRight');
    await page.waitForFunction(() => reads.length && !ocrJob);
    s = await page.evaluate(() => [previewPath, !ocrPanel.hidden, reads.length, reads[0] === previewImage.src, ocrResult?.src === previewImage.src]);
    check('testo: legge solo l’immagine nuova', s.join() === '_allegati/ordini.png,true,1,true,true', s.join());
    await key('Escape');
    // Diagrammi: niente quadretti, «Modifica diagramma»
    await page.evaluate(async () => { const f = await mockRoot.map.get('_allegati').getFileHandle('schema.drawio.svg', { create: true }); f.blob = new Blob(['<svg xmlns="http://www.w3.org/2000/svg" width="600" height="300"><rect x="40" y="60" width="200" height="90" fill="#dae8fc" stroke="#6c8ebf"/><path d="M240 105h120" stroke="#000"/><rect x="360" y="60" width="200" height="90" fill="none" stroke="#000"/></svg>'], { type: 'image/svg+xml' }); files.set('_allegati/schema.drawio.svg', f); await openLinkedImage('_allegati/schema.drawio.svg'); });
    await page.waitForTimeout(200);
    check('diagramma: niente quadretti', !(await state()).clear); check('Modifica diagramma', (await page.innerText('#editPreviewImage')).trim() === 'Modifica diagramma');
    check('diagramma su foglio bianco', await page.evaluate(() => getComputedStyle(previewImage).backgroundColor === 'rgb(255, 255, 255)' && getComputedStyle(previewViewport).borderRadius === '0px'), await page.evaluate(() => [previewImage.className, getComputedStyle(previewImage).backgroundColor, getComputedStyle(previewViewport).borderRadius].join(' | ')));
    await shoot('anteprima-diagramma'); await theme('dark'); await shoot('anteprima-diagramma-scuro'); await key('Escape');
  },
  // Passaggio tra le immagini: quelle lontane, dopo la rinomina, i file che non si aprono; bordi e testo.
  passaggi: async t => {
    const { page, open, theme, key, click, tool } = t;
    await open('png', 3); await page.click('#paintClose');
    const count = () => page.evaluate(() => $('previewCount').textContent + ' ' + (previewPath || '').split('/').pop());
    const to = text => page.waitForFunction(text => ($('previewCount').textContent + ' ' + (previewPath || '').split('/').pop()) === text, text).then(() => true, () => false);
    // Un file nuovo ogni volta: riscrivendo lo stesso si aprirebbe la vista delle modifiche.
    let docs = 0;
    const doc = text => page.evaluate(async ([text, name]) => { (await mockRoot.getFileHandle(name, { create: true })).blob = new Blob([text]); await showFolder(mockRoot, () => true, name); }, [text, 'guida' + ++docs + '.md']);
    const show = i => page.evaluate(async i => { const image = ed.querySelectorAll('img[data-src]')[i]; if (!image.naturalWidth) { image.scrollIntoView(); for (let n = 0; n < 60 && !image.naturalWidth; n++) await new Promise(r => setTimeout(r, 50)); } showImagePreview(image, findImagePath(image)); }, i);
    await page.evaluate(async () => {
      const dir = mockRoot.map.get('_allegati');
      for (const [name, color] of [['1.png', '#2a9d50'], ['2.png', ''], ['3.png', '#1f6fd1'], ['4.png', '']]) {
        const c = document.createElement('canvas'); c.width = 400; c.height = 200; const x = c.getContext('2d'); x.fillStyle = color; x.fillRect(0, 0, 400, 200);
        const f = await dir.getFileHandle(name, { create: true }); f.blob = color ? await new Promise(r => c.toBlob(r)) : new Blob(['non è un’immagine'], { type: 'image/png' });
      }
    });
    // Rinomina «Ovunque» dalla seconda di tre
    await show(1); check('rinomina: parte dalla seconda', await to('2 di 3 ordini.png'), await count());
    await key('e'); await page.waitForFunction(() => imagePaintState?.usage?.ready && !imagePaintState.busy);
    await page.click('[data-paint-scope=all]'); await page.fill('#paintName', 'elenco'); await key('Control+s'); await page.waitForFunction(() => !imagePaint.open);
    check('rinomina: nome nuovo, ancora la seconda', await to('2 di 3 elenco.png'), await count());
    await key('ArrowRight'); check('rinomina: si arriva alla terza', await to('3 di 3 elenco.png'), await count());
    await key('ArrowLeft'); await to('2 di 3 elenco.png'); await key('ArrowLeft'); check('rinomina: si torna alla prima', await to('1 di 3 elenco.png'), await count());
    check('rinomina: «Modifica» sull’immagine mostrata', await page.evaluate(() => previewSource() === ed.querySelectorAll('img[data-src]')[0]));
    await key('Escape');
    // Guida lunga: la seconda non è mai stata raggiunta; la variante dell'altro tema e il file che manca non contano
    await doc('# Guida\n\n![Prima](_allegati/1.png)\n\n![Scura](_allegati/3.png#only-dark)\n\n![Manca](_allegati/non-ce.png)\n\n' + 'Testo della guida.\n\n'.repeat(400) + '![Ultima](_allegati/3.png)\n');
    await show(0); check('lontana: già contata', await to('1 di 2 1.png'), await count());
    check('lontana: non ancora caricata', await page.evaluate(() => ![...ed.querySelectorAll('img[data-src]')].at(-1).naturalWidth));
    await key('ArrowRight'); check('lontana: la freccia la apre', await to('2 di 2 3.png'), await count());
    check('lontana: immagine, descrizione e misure', await page.evaluate(() => previewImage.naturalWidth === 400 && $('previewCaption').textContent.includes('Ultima') && $('previewDetails').textContent.startsWith('400 × 200')));
    check('lontana: «Modifica» è la sua', await page.evaluate(() => previewSource() === [...ed.querySelectorAll('img[data-src]')].at(-1)));
    await key('ArrowLeft'); check('lontana: si torna alla prima', await to('1 di 2 1.png'), await count()); await key('Escape');
    // Cartella con file rovinati in mezzo e in fondo
    await page.evaluate(() => { files.delete('_allegati/elenco.png'); return openLinkedImage('_allegati/1.png'); });
    check('rovinata: quattro nella cartella', await to('1 di 4 1.png'), await count());
    await key('ArrowRight'); check('rovinata: passa alla terza', await to('2 di 3 3.png'), await count());
    check('rovinata: avviso con il nome', await page.evaluate(() => document.body.innerText.includes('Impossibile aprire «2.png»')));
    await key('ArrowRight'); check('rovinata in fondo: resta e la freccia si spegne', await to('2 di 2 3.png') && await page.isDisabled('#previewAfter'), await count());
    await key('ArrowLeft'); check('rovinata: indietro la salta', await to('1 di 2 1.png'), await count());
    await key('Escape'); await page.evaluate(() => openLinkedImage('_allegati/1.png')); check('riaprendo si riprova', await to('1 di 4 1.png'), await count()); await key('Escape');
    // Letture lente: chiudere annulla il passaggio in sospeso, un ritardo si può ritentare
    await page.evaluate(() => {
      const f = files.get('_allegati/3.png'); files.delete('_allegati/4.png'); files.delete('_allegati/2.png');
      window.slow = []; const read = f.getFile; f.getFile = () => window.lag ? new Promise((ok, no) => slow.push(late => late ? no(Object.assign(new Error('lenta'), { name: 'TimeoutError' })) : ok(read()))) : read();
      window.lag = true; return openLinkedImage('_allegati/1.png');
    });
    await to('1 di 2 1.png'); await key('ArrowRight'); await page.waitForFunction(() => slow.length === 1); await key('Escape');
    await page.evaluate(() => openLinkedImage('_allegati/1.png')); await to('1 di 2 1.png');
    await page.evaluate(() => slow.shift()()); await page.waitForTimeout(200);
    check('lenta: chiudendo il passaggio si annulla', await count() === '1 di 2 1.png', await count());
    await key('ArrowRight'); await page.waitForFunction(() => slow.length === 1); await key('Escape');
    await page.evaluate(() => openLinkedImage('_allegati/1.png')); await to('1 di 2 1.png');
    await key('ArrowRight'); check('lenta: riaperta, le frecce non aspettano il passaggio di prima', await page.waitForFunction(() => slow.length === 2).then(() => true, () => false));
    await page.evaluate(() => slow.shift()()); await page.waitForTimeout(150); check('lenta: vale solo il passaggio nuovo', await count() === '1 di 2 1.png', await count());
    await page.evaluate(() => slow.shift()(true)); await page.waitForTimeout(150);
    check('ritardo: resta nel conteggio e la freccia è attiva', await count() === '1 di 2 1.png' && await page.isEnabled('#previewAfter'), await count());
    check('ritardo: avviso', await page.evaluate(() => document.body.innerText.includes('La cartella non risponde: «3.png»')));
    await page.evaluate(() => { lag = false; }); await key('ArrowRight'); check('ritardo: la freccia ritenta e la apre', await to('2 di 2 3.png'), await count()); await key('Escape');
    // Nel documento, con un file rovinato fra due buoni
    await doc('![a](_allegati/1.png)\n\n![b](_allegati/2.png)\n\n![c](_allegati/3.png)\n'); await show(0); await to('1 di 3 1.png');
    await key('ArrowRight'); check('rovinata nel documento: saltata', await to('2 di 2 3.png'), await count()); await key('Escape');
    // Passando alla finestra stretta niente esce dal bordo, nemmeno prima che i comandi si spostino
    await open('png', 3);
    await page.evaluate(() => { window.outs = []; addEventListener('resize', () => { for (const id of ['paintSave', 'paintClose', 'paintScope']) if ($(id).getBoundingClientRect().right > innerWidth + 1) outs.push(innerWidth + ' ' + id); }, true); });
    for (const w of [900, 400, 1366, 760, 1366, 360]) { await page.setViewportSize({ width: w, height: 760 }); await page.waitForTimeout(120); }
    check('restringendo: Salva e Chiudi sempre dentro', await page.evaluate(() => !outs.length && $('paintScope').offsetParent && $('paintScope').parentNode.id === 'paintFooter'), await page.evaluate(() => outs.join()));
    await page.setViewportSize({ width: 1366, height: 820 }); await page.waitForTimeout(120);
    // Il riquadro del testo non cambia misura alla conferma e il testo non scorre mentre si scrive
    for (const [zoom, text] of [[null, 'Ciao mondo'], [1, 'Vai a «Salva» f'], [2, 'WWW\nprova più lunga ']]) {
      await page.evaluate(zoom => setPaintZoom(zoom), zoom); await tool('text');
      const [x, y] = await page.evaluate(() => { const b = paintStage.getBoundingClientRect(); return [b.left + 200, b.top + 200]; });
      await page.mouse.click(x, y); await page.keyboard.type(text);
      const field = await page.evaluate(() => [paintTextInput.offsetWidth, paintTextInput.scrollLeft, paintTextInput.scrollWidth - paintTextInput.clientWidth, parseFloat(getComputedStyle(paintTextInput).height), paintTextInput.scrollTop]);
      if (process.env.CURSORE) await page.screenshot({ path: process.env.CURSORE + '-' + zoom + '.png', clip: { x: x - 40, y: y - 80, width: 700, height: 260 }, caret: 'initial' });
      const wide = await page.evaluate(() => paintTextBox({ text: paintTextInput.value, size: imagePaintState.textEdit.size, points: [{ x: 0, y: 0 }] }));
      await key('Escape');
      check('testo ' + (zoom || 'adatto') + ': riquadro della stessa misura', Math.abs(field[0] - wide.width) <= 1 && !field[1] && field[2] <= 0 && Math.abs(field[3] - wide.height) < .05 && !field[4], field.join() + ' ' + JSON.stringify(wide));
      await key('Control+z');
    }
  },
  misure: async t => {
    const { page, open, at, drag, click, tool, live, pixel, key, near, box, shoot, theme } = t;
    await open();
    // Misure dei pulsanti e larghezze
    const small = await page.$$eval('#imagePaint button, #imagePaint .paint-custom-color', l => l.filter(b => b.offsetParent).map(b => [b.id || b.className, b.offsetWidth, b.offsetHeight]).filter(b => b[1] < 24 || b[2] < 24));
    check('pulsanti di almeno 24 px', !small.length, JSON.stringify(small));
    await tool('rectangle'); await drag([660, 250], [900, 310]);
    for (const [w, h] of [[1366, 768], [1100, 700], [900, 640], [761, 600], [760, 760], [400, 760], [360, 600]]) {
      await page.setViewportSize({ width: w, height: h });
      for (const mode of ['rectangle', 'select']) {
        await tool(mode);
        if (mode === 'select') await click(660, 280);
        await page.waitForTimeout(120);
        const r = await page.evaluate(() => {
          const d = imagePaint.getBoundingClientRect(), out = [];
          for (const el of imagePaint.querySelectorAll('button, input, output, .paint-status')) {
            if (!el.offsetParent || el.closest('#paintToolbar, #paintOptions') && paintNarrow.matches) continue;
            const b = el.getBoundingClientRect();
            if (b.right > d.right + 1 || b.left < d.left - 1 || b.bottom > d.bottom + 1 && !el.closest('#paintRail')) out.push(el.id || el.className);
          }
          const v = $('paintViewport').getBoundingClientRect();
          return { out, view: [Math.round(v.width), Math.round(v.height)], head: $('paintHeader').offsetHeight, float: $('paintFloat').offsetHeight, rail: [$('paintRail').scrollHeight, $('paintRail').clientHeight], over: $('paintHeader').scrollWidth - $('paintHeader').clientWidth };
        });
        check(`${w}×${h} ${mode}: tutto dentro`, !r.out.length && r.over <= 0 && r.float < 60, JSON.stringify(r));
        if (process.env.MISURE) console.log(w, h, mode, JSON.stringify(r));
        await shoot(`larghezza-${w}-${mode}`);
      }
    }
    await page.setViewportSize({ width: 1366, height: 820 });
    await theme('dark'); await shoot('08-scuro-seleziona'); await tool('arrow'); await drag([1000, 300], [1200, 260]); await shoot('09-scuro-freccia');
  },
};

(async () => {
  const server = http.createServer((q, r) => { r.setHeader('content-type', 'text/html; charset=utf-8'); r.end(html); }).listen(0, '127.0.0.1');
  await new Promise(r => server.once('listening', r));
  const browser = await chromium.launch({ channel: 'chrome' });
  const only = (process.env.PARTI || '').split(',').filter(Boolean);
  const queue = Object.entries(parts).filter(([name]) => !only.length || only.includes(name));
  const work = async () => {
    for (let next; (next = queue.shift());) {
      const t = await tab(browser, server.address().port);
      await next[1](t).catch(e => check(next[0] + ' interrotta', false, e.message.split('\n')[0] + ' ' + (e.stack.match(/prova-immagini\.cjs:\d+/g) || []).join(' ')));
      check(next[0] + ': nessun errore in console', !t.errors.length, t.errors.join(' | '));
      await t.page.close();
    }
  };
  await Promise.all([1, 2, 3, 4, 5, 6].map(work));
  console.log(`${passed} prove riuscite, ${failed} no`);
  await browser.close(); server.close();
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
