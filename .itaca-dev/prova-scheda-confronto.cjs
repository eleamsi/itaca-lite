// Scheda di un confronto nel documento e riquadro Note. Cartella finta in memoria, Chrome offline.
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const shots = process.argv[2]; // cartella per le schermate (facoltativa)
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  const p = await b.newPage({ offline: true, reducedMotion: 'reduce', viewport: { width: 1280, height: 800 } });
  p.setDefaultTimeout(5000);
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(pathToFileURL(path.resolve(__dirname, '../Itaca Lite.html')).href);
  await p.waitForFunction(() => document.getElementById('welcome')?.open, null, { timeout: 4000 }).catch(() => {});
  let bad = 0;
  const ok = (name, value, more = '') => { if (!value) bad++; console.log((value ? 'ok   ' : 'NO   ') + name + (value ? '' : ' ' + more)); };
  const ev = (f, a) => p.evaluate(f, a), wait = ms => p.waitForTimeout(ms);
  const card = '[a b.sql](<script/a%20b.sql>) ↔ [nuovo.sql](script/nuovo.sql){ .confronto }';
  await ev(card => {
    document.querySelectorAll('dialog[open]').forEach(x => x.close());
    const mkFile = (name, text) => { const h = { kind: 'file', name, text, mod: Date.now(),
      async getFile() { return new File([h.text], name, { lastModified: h.mod }); },
      async createWritable() { let out = ''; return { async write(d) { out += typeof d === 'string' ? d : d instanceof Blob ? await d.text() : typeof d?.data === 'string' ? d.data : new TextDecoder().decode(d?.data ?? d); }, async close() { h.text = out; h.mod = Date.now(); } }; },
      async isSameEntry(o) { return o === h; }, async queryPermission() { return 'granted'; }, async requestPermission() { return 'granted'; } }; return h; };
    const mkDir = (name, tree) => { const kids = new Map(); const d = { kind: 'directory', name, kids,
      async *entries() { for (const e of [...kids]) yield e; }, async *values() { for (const v of [...kids.values()]) yield v; }, async *keys() { for (const k of [...kids.keys()]) yield k; }, [Symbol.asyncIterator]() { return this.entries(); },
      async getFileHandle(n, o) { let x = kids.get(n); if (!x) { if (!o?.create) throw new DOMException('no', 'NotFoundError'); kids.set(n, x = mkFile(n, '')); } if (x.kind !== 'file') throw new DOMException('t', 'TypeMismatchError'); return x; },
      async getDirectoryHandle(n, o) { let x = kids.get(n); if (!x) { if (!o?.create) throw new DOMException('no', 'NotFoundError'); kids.set(n, x = mkDir(n, {})); } if (x.kind !== 'directory') throw new DOMException('t', 'TypeMismatchError'); return x; },
      async removeEntry(n) { kids.delete(n); }, async resolve() { return null; }, async isSameEntry(o) { return o === d; }, async queryPermission() { return 'granted'; }, async requestPermission() { return 'granted'; } };
      for (const [k, v] of Object.entries(tree)) kids.set(k, typeof v === 'string' ? mkFile(k, v) : mkDir(k, v)); return d; };
    window.prova = mkDir('Prova', { 'doc.md': '# Procedura\n\nPrima.\n\n' + card + '\n\nDopo.\n', 'mancante.md': '# Manca\n\n[x.sql](x.sql) ↔ [nuovo.sql](script/nuovo.sql){ .confronto }\n',
      script: { 'a b.sql': 'select 1\nfrom t', 'nuovo.sql': 'select 2\nfrom t', 'terzo.sql': 'select 3' } });
    return showFolder(prova, () => true, 'doc.md');
  }, card);
  await ev(() => openPath('doc.md'));
  await p.waitForSelector('[data-embed-kind=compare][data-pdf-state]');
  const box = '[data-embed-kind=compare]';
  ok('scheda riconosciuta', await p.innerText(box + ' .pdf-title') === 'a b.sql ↔ nuovo.sql' && await p.innerText(box + ' .pdf-file') === 'script/a b.sql ↔ script/nuovo.sql', await p.innerText(box));
  ok('in Lettura solo «Confronta»', await p.locator(box + ' .pdf-action:visible').count() === 1);
  if (shots) await p.screenshot({ path: shots + '/scheda.png' });
  await p.click(box + ' .pdf-title'); await wait(80);
  ok('un clic apre il confronto', await ev(() => compareDialog?.open && compareState.left.key === 'f:script/a b.sql' && compareState.right.key === 'f:script/nuovo.sql'));
  ok('inserimento spento in Lettura', await ev(() => !qCompare('.cmp-insert').hidden && qCompare('.cmp-insert').disabled));
  await p.keyboard.press('Escape'); await wait(60);
  // Altre forme della riga.
  const kinds = await ev(() => ['[a](a.sql) -> [b](b.sql){ .confronto }', '[a](a.sql) → [b](b.sql){.confronto}', '[a](a.sql)↔[b](b.sql){ .confronto }', '[a](https://x.it/a.sql) ↔ [b](b.sql){ .confronto }', 'testo [a](a.sql) ↔ [b](b.sql){ .confronto }', '[a](a.sql) ↔ [b](b.sql)', '[z](z.zip){ .card }', '[w](https://x.it){ .card }']
    .map(t => renderedPdfEmbed(t)[0]?.dataset.embedKind || ''));
  ok('forme della riga', kinds.join() === ',compare,compare,,,,file,web', kinds.join());

  // Modifica: il Markdown non cambia, cambio dei file, annulla.
  await ev(() => setDocumentMode('edit')); await wait(150);
  ok('Modifica attiva', await ev(() => canEditVisual()));
  ok('Markdown intatto', await ev(c => getMarkdown().includes('\n' + c + '\n') && !dirty, card), await ev(() => getMarkdown()));
  await p.click(box + ' [data-pdf-action=edit]');
  ok('finestra con i file di ora', await p.inputValue('#dialog [name=left]') === 'script/a b.sql' && await p.inputValue('#dialog [name=right]') === 'script/nuovo.sql');
  await p.fill('#dialog [name=right]', 'script/a b.sql');
  ok('stesso file: non si applica', await p.isDisabled('#dialogOK') && /diversi/.test(await p.innerText('.cc-note')));
  await p.fill('#dialog [name=right]', 'boh'); await p.focus('#dialog [name=left]'); await wait(30);
  ok('file sconosciuto: lo dice', await p.isDisabled('#dialogOK') && /non si trova/.test(await p.innerText('.cc-note')));
  await p.fill('#dialog [name=right]', 'TERZO.sql');
  if (shots) await p.screenshot({ path: shots + '/scheda-scelta.png' });
  await p.click('#dialogOK'); await wait(80);
  ok('file cambiato', await ev(() => getMarkdown().includes('↔ [terzo.sql](script/terzo.sql){ .confronto }')), await ev(() => getMarkdown()));
  await p.keyboard.press('ControlOrMeta+z'); await wait(80);
  ok('annulla', await ev(() => getMarkdown().includes('[nuovo.sql](script/nuovo.sql){ .confronto }') && !getMarkdown().includes('terzo')));
  await p.click(box + ' [data-pdf-action=open]'); await wait(80);
  ok('«Confronta» anche in Modifica', await ev(() => compareDialog.open));
  // Dal confronto al documento.
  await ev(async () => { await setCompareSide('right', 'f:script/terzo.sql'); });
  await ev(() => qCompare('.cmp-insert').click()); await wait(100);
  ok('dal confronto: scheda inserita e confronto ridotto', await ev(() => !compareDialog.open && compareTabs.length === 1 && document.querySelectorAll('#editor [data-embed-kind=compare]').length === 2), await ev(() => getMarkdown()));
  ok('scheda inserita: file trovati', await ev(() => [...ed.querySelectorAll('[data-embed-kind=compare]')].every(x => x.dataset.pdfState === 'ready')));
  // Testi che non sono file: diventano allegati scritti con il documento.
  await p.click('#compareChip'); await ev(() => { compareState.pasted.right = 'incollato\ndue'; return setCompareSide('right', 'paste'); }); await wait(60);
  await ev(() => qCompare('.cmp-insert').click()); await wait(60);
  ok('testo incollato: chiede solo il suo nome', await p.locator('#dialog input').count() === 1 && await p.inputValue('#dialog [name=right]') === 'Confronto destra.txt');
  if (shots) await p.screenshot({ path: shots + '/scheda-copia.png' });
  await p.fill('#dialog [name=right]', '');
  ok('senza nome non si inserisce', await p.isDisabled('#dialogOK'));
  await p.fill('#dialog [name=right]', 'prova: uno'); await p.click('#dialogOK'); await wait(120);
  ok('copia in sospeso, scheda pronta', await ev(() => draftImages.size === 1 && [...draftImages.keys()][0].endsWith('_allegati/prova_ uno.txt') && [...ed.querySelectorAll('[data-embed-kind=compare]')].every(x => x.dataset.pdfState === 'ready')), await ev(() => JSON.stringify([[...draftImages.keys()], getMarkdown()])));
  await ev(() => { const x = [...ed.querySelectorAll('[data-embed-kind=compare]')].find(x => x.dataset.extSrc2.includes('prova')); return runPdfAction(x, 'open'); }); await wait(60);
  ok('si apre anche prima di salvare', await ev(() => compareDialog.open && compareState.right.text === 'incollato\ndue'));
  // File modificato nel confronto: copia o originale.
  await ev(() => { compareState.right = compareEdited(compareState.right, ['cambiato', 'due']); renderCompare(); qCompare('.cmp-insert').click(); }); await wait(60);
  ok('file modificato: nome proposto e scelta dell’originale', await p.inputValue('#dialog [name=right]') === 'prova_ uno-modificato.txt' && await p.locator('#dialog [name=rightOriginal]').count() === 1);
  await p.check('#dialog [name=rightOriginal]');
  ok('con l’originale il nome non serve', await p.isDisabled('#dialog [name=right]') && await p.isEnabled('#dialogOK'));
  await p.uncheck('#dialog [name=rightOriginal]');
  await p.click('#dialogOK'); await wait(120);
  ok('copia modificata', await ev(async () => draftImages.size === 2 && await [...draftImages.values()][1].text() === 'cambiato\ndue' && await [...draftImages.values()][0].text() === 'incollato\ndue'));
  await ev(async () => { await save(); }); await wait(300);
  ok('salvando si scrivono tutte e due', await ev(async () => { const dir = prova.kids.get('_allegati'); return draftImages.size === 0 && !dirty && dir?.kids.get('prova_ uno.txt')?.text instanceof Object === false && dir.kids.has('prova_ uno.txt') && dir.kids.has('prova_ uno-modificato.txt') && files.has('_allegati/prova_ uno-modificato.txt'); }), await ev(() => JSON.stringify([[...draftImages.keys()], dirty, [...prova.kids.keys()]])));
  await ev(() => { const x = [...ed.querySelectorAll('[data-embed-kind=compare]')].find(x => x.dataset.extSrc2.includes('modificato')); return runPdfAction(x, 'open'); }); await wait(60);
  ok('dopo il salvataggio si apre dal disco', await ev(() => compareDialog.open && compareState.right.text === 'cambiato\ndue'));
  await ev(() => { compareState.history = []; compareDialog.close(); compareTabs.length = 0; }); await wait(50);
  // Menu Inserisci e «/».
  ok('voce nel menu Inserisci e in «/»', await ev(() => { renderToolbarMenu($('insertMenu'), 'insert'); return !!$('insertMenu').querySelector('[data-compare-files]') && slashCatalog().some(x => x.id === 'compare-files'); }));
  await ev(() => { const line = [...ed.querySelectorAll('p')].at(-1); line.textContent = ''; line.append(document.createElement('br')); ed.focus(); placeCaret(line, 0); remember(); });
  await p.keyboard.type('/due file'); await wait(120);
  ok('«/» la trova', await ev(() => slash?.items[slash.active]?.id === 'compare-files'), await ev(() => JSON.stringify([slash?.query, slash?.items.map(x => x.label), document.activeElement.id])));
  await p.keyboard.press('Enter'); await wait(120);
  await p.fill('#dialog [name=left]', 'nuovo.sql'); await p.fill('#dialog [name=right]', 'terzo.sql'); await p.keyboard.press('Enter'); await wait(120);
  ok('«/» inserisce', await ev(() => /\n\[nuovo\.sql\]\(script\/nuovo\.sql\) ↔ \[terzo\.sql\]\(script\/terzo\.sql\)\{ \.confronto \}/.test(getMarkdown()) && !getMarkdown().includes('/due')), await ev(() => getMarkdown()));
  // Markdown.
  await ev(() => setDocumentMode('source')); await wait(150);
  ok('in Markdown', await ev(() => { if (!sourceMode) return false; src.setSelectionRange(src.value.length, src.value.length); putCompareCard(['script/terzo.sql', 'script/nuovo.sql']); return /\n\n\[terzo\.sql\]\(script\/terzo\.sql\) ↔ \[nuovo\.sql\]\(script\/nuovo\.sql\)\{ \.confronto \}\n$/.test(src.value); }), await ev(() => src.value));
  ok('il nome segue il file, un testo scelto resta', await ev(() => {
    const go = (text, from = 'doc.md') => rewriteMovedLinks(text, from, from, new Map([['a.sql', 'b [1].sql'], ['c.sql', 'd.sql']]), new Set(['a.sql', 'c.sql', 'doc.md']), new Set(['b [1].sql', 'd.sql', 'doc.md'])).text;
    const both = go('x\n\n> [a.sql](a.sql) ↔ [c.sql](c.sql){ .confronto }\r\n');
    const back = rewriteMovedLinks(both, 'doc.md', 'doc.md', new Map([['b [1].sql', 'a.sql'], ['d.sql', 'c.sql']]), new Set(['b [1].sql', 'd.sql', 'doc.md']), new Set(['a.sql', 'c.sql', 'doc.md'])).text;
    window.esito = [both, back, go('[Produzione](a.sql) ↔ [c.sql](c.sql){ .confronto }'), go('Vedi [a.sql](a.sql).')];
    return /^x\n\n> \[b \\\[1\\\]\.sql\]\(.+\) ↔ \[d\.sql\]\(d\.sql\)\{ \.confronto \}\r\n$/.test(both) && back.includes('[a.sql](a.sql) ↔ [c.sql](c.sql)') && /^\[Produzione\]\(.+\) ↔ \[d\.sql\]/.test(esito[2]) && esito[3].startsWith('Vedi [a.sql](');
  }), await ev(() => JSON.stringify(window.esito)));
  // Esportazioni: fuori da Itaca restano i nomi e i due file.
  ok('HTML: due collegamenti', await ev(async c => { const out = await renderExportPage('doc.md', c, { all: new Set(files.keys()), anchorId: (x, y) => y, asset: async (from, to) => 'allegati/' + to }); const h = document.createElement('div'); h.innerHTML = typeof out === 'string' ? out : out.html ?? out.outerHTML ?? ''; if (out instanceof Node) h.append(out); const f = h.querySelector('figure.pdf-embed'); return f?.querySelectorAll('a').length === 2 && f.textContent.includes('Confronto: a b.sql ↔ nuovo.sql') && !h.querySelector('iframe'); }, card));
  ok('Word: titolo', await ev(async c => { const h = document.createElement('div'); h.append(...renderedPdfEmbed(c)); const blob = await buildWordDocument(h, { title: 'x', path: 'doc.md', index: files }); const zip = await JSZip.loadAsync(blob); return (await zip.file('word/document.xml').async('string')).includes('Confronto: a b.sql ↔ nuovo.sql'); }, card));
  // Rinomina: la scheda segue i file.
  ok('spostamento dei file', await ev(c => { const before = new Set(files.keys()), moves = new Map([['script/a b.sql', 'old/a b.sql'], ['script/nuovo.sql', 'script/v2.sql']]); const after = new Set([...before].map(x => moves.get(x) || x)); const out = rewriteMovedLinks(c, 'doc.md', 'doc.md', moves, before, after); return out.count === 2 && renderedPdfEmbed(out.text)[0].dataset.extSrc2 === 'script/v2.sql' && compareCardPaths(renderedPdfEmbed(out.text)[0], 'doc.md')[0] === 'old/a b.sql'; }, card));
  await ev(() => { resetDoc('', ''); return openPath('mancante.md'); }); await wait(250);
  ok('file mancante detto nella scheda', /File non trovato: x\.sql/.test(await p.innerText(box + ' .pdf-file')), await p.innerText('#editor'));
  await p.setViewportSize({ width: 420, height: 760 }); await wait(100);
  ok('file mancante detto anche a finestra stretta', await p.isVisible(box + ' .pdf-file'));
  if (shots) await p.screenshot({ path: shots + '/mancante-stretta.png' });
  await p.setViewportSize({ width: 1280, height: 800 }); await wait(100);
  await p.click(box + ' .pdf-title'); await wait(50);
  ok('file mancante: il confronto non si apre', await ev(() => !compareDialog.open));

  // ── Note ──
  await ev(() => { const s = dashState(); window.notaAllInizio = s.hidden.includes('notes'); s.hidden = s.hidden.filter(x => x !== 'notes'); storeDashLayout(); return showDashboard(); }); await wait(300);
  ok('Note nascosto all’inizio', await ev(() => notaAllInizio));
  const nt = '[data-id=notes] .nt-field', nv = '[data-id=notes] .nt-view';
  await p.locator('.dw[data-id=notes]').scrollIntoViewIfNeeded();
  await p.click(nt);
  await p.keyboard.type('Interno 214\nvedi https://esempio.it/a(b), poi <b>no</b>');
  await ev(() => dashRefresh('notes'));
  ok('mentre scrivi non si tocca', await ev(() => document.activeElement.matches('.nt-field') && document.activeElement.value.startsWith('Interno 214')));
  await wait(500);
  ok('salvata da sola', await ev(() => JSON.parse(localStorage.getItem('itaca-notes')).text.startsWith('Interno 214')));
  await p.keyboard.press('Escape'); await wait(50);
  ok('link cliccabile, HTML come testo', await p.getAttribute(nv + ' a', 'href') === 'https://esempio.it/a(b)' && await p.locator(nv + ' b').count() === 0 && await ev(() => document.activeElement.matches('.nt-view')));
  if (shots) await p.screenshot({ path: shots + '/note.png' });
  await p.click(nv, { position: { x: 40, y: 20 } });
  ok('clic: cursore in quel punto', await ev(() => document.activeElement.matches('.nt-field') && document.activeElement.selectionStart > 0 && document.activeElement.selectionStart < 11));
  await p.keyboard.type('#'); await ev(() => renderDashboard());
  await ev(() => buildDashboard(false));
  ok('ridisegno: niente perso', await ev(() => readNotes().includes('#') && document.querySelector('.nt-view').textContent === readNotes()));
  await ev(() => { localStorage.setItem('itaca-notes', JSON.stringify({ text: 'da un’altra finestra' })); dispatchEvent(new StorageEvent('storage', { key: 'itaca-notes' })); });
  ok('altra finestra', await p.innerText(nv) === 'da un’altra finestra');
  ok('importare unisce', await ev(() => JSON.parse(settingsImportValue('itaca-notes', '{"text":"seconda"}')).text === 'da un’altra finestra\n\nseconda' && JSON.parse(settingsImportValue('itaca-notes', '{"text":"altra"}')).text === 'da un’altra finestra'));
  await p.click(nv); await p.keyboard.press('ControlOrMeta+a'); await p.keyboard.press('Delete'); await p.keyboard.press('Escape'); await wait(50);
  ok('svuotata', await ev(() => localStorage.getItem('itaca-notes') === null && !document.querySelector('.nt-field').hidden));
  if (shots) {
    await ev(() => { storeNotes('Assistenza: interno 214\n\\\\server\\condivisa\\manuali\nhttps://esempio.it/turni'); dashRefresh('notes'); document.documentElement.dataset.theme = 'dark'; });
    await p.screenshot({ path: shots + '/note-scuro.png' });
    await ev(() => openPath('doc.md')); await wait(200);
    await p.screenshot({ path: shots + '/scheda-scuro.png' });
    await p.setViewportSize({ width: 420, height: 760 }); await wait(150);
    await p.screenshot({ path: shots + '/scheda-stretta.png' });
  }
  ok('nessun errore in pagina ' + errs.join(' | '), !errs.length);
  console.log(bad ? bad + ' prove non riuscite' : 'Tutto a posto');
  await b.close();
  process.exit(bad ? 1 : 0);
})();
