// Più confronti aperti in schede: stato separato, riduci e riapri, chiusura con modifiche. Chrome offline.
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const fs = require('node:fs');
const shots = process.argv[2]; // cartella per le schermate (facoltativa)
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  const p = await b.newPage({ offline: true, reducedMotion: 'reduce', viewport: { width: 1280, height: 800 } });
  p.setDefaultTimeout(5000);
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(pathToFileURL(path.resolve(__dirname, '../Itaca Lite.html')).href);
  // Il benvenuto si apre poco dopo il caricamento: si aspetta, poi si chiude.
  await p.waitForFunction(() => document.getElementById('welcome')?.open, null, { timeout: 4000 }).catch(() => {});
  let bad = 0;
  const ok = (name, value) => { if (!value) bad++; console.log((value ? 'ok   ' : 'NO   ') + name); };
  const ev = (f, a) => p.evaluate(f, a);
  const wait = ms => p.waitForTimeout(ms);
  await ev(() => {
    document.querySelectorAll('dialog[open]').forEach(x => x.close());
    const big = n => Array.from({ length: 400 }, (_, i) => 'riga ' + i + (i % 50 === 7 ? ' ' + n : '')).join('\n');
    const table = v => 'Tag\tValore\n' + Array.from({ length: 60 }, (_, i) => 'T' + i + '\t' + (i % 9 ? i : i * v)).join('\n');
    window.testFiles = { 'a/uno.sql': big('x'), 'b/uno.sql': big('y'), 'due.txt': 'alfa\nbeta\ngamma', 'tre.txt': 'alfa\nBETA\ngamma', 't1.txt': table(2), 't2.txt': table(3) };
    window.testDelay = {};
    for (const [name, text] of Object.entries(testFiles)) files.set(name, { kind: 'file', name: name.split('/').pop(), async getFile() {
      if (testDelay[name]) await new Promise(r => setTimeout(r, testDelay[name]));
      return new File([text], name.split('/').pop()); } });
  });
  const tabs = () => ev(() => compareTabs.map(t => compareTabName(t)));
  const state = () => ev(() => ({ open: compareDialog.open, n: compareTabs.length, at: compareTabs.indexOf(compareTab), left: compareState.left?.key, right: compareState.right?.key,
    mode: compareState.mode, rows: document.querySelectorAll('.cmp-view .cmp-row, .cmp-view tr').length, top: qCompare('.cmp-view').scrollTop, hunk: compareState.hunk, writing: compareState.writing,
    strip: !qCompare('.cmp-tabs').hidden, chip: $('compareChip').hidden ? '' : $('compareChip').innerText.replace(/\s+/g, ' ') }));

  await ev(() => openCompare('f:a/uno.sql', 'f:b/uno.sql'));
  let s = await state();
  ok('un confronto: niente schede', s.open && s.n === 1 && !s.strip && s.rows > 0);
  await ev(() => { goToCompareHunk(4); setCompareZoom(120); });
  await wait(50);
  const before = await state();
  await p.click('.cmp-new');
  s = await state();
  ok('+ apre una scheda vuota', s.n === 2 && s.at === 1 && s.writing && !s.left && s.strip);
  await p.fill('.cmp-writing [name=left]', 'prima bozza\nseconda');
  await p.fill('.cmp-writing [name=right]', 'altra');
  await p.click('.cmp-tab-open >> nth=0');
  s = await state();
  ok('ritorno: stessi testi e differenza', s.left === 'f:a/uno.sql' && s.hunk === 4 && !s.writing);
  ok('ritorno: stessa posizione (' + before.top + ' → ' + s.top + ')', before.top > 1000 && Math.abs(before.top - s.top) < 2);
  await p.click('.cmp-tab-open >> nth=1');
  ok('testo in scrittura conservato', await ev(() => compareField('left').value === 'prima bozza\nseconda' && compareField('right').value === 'altra'));
  ok('scheda in scrittura: segnata da conservare', await ev(() => compareTab.element.classList.contains('unsaved')));
  await p.click('.cmp-run');
  s = await state();
  ok('Confronta nella seconda scheda', s.rows > 0 && s.left === 'paste');

  // Modalità, chiave e filtri restano di ogni scheda.
  await ev(() => compareNewTab());
  await ev(async () => { await setCompareSide('left', 'f:t1.txt'); await setCompareSide('right', 'f:t2.txt'); });
  await p.click('[data-mode=keys]');
  await ev(() => { compareState.excluded.add(1); renderCompare(); });
  await ev(() => compareSwitchTab(compareTabs[0]));
  s = await state();
  ok('modalità separata', s.mode === 'lines' && await ev(() => compareState.excluded.size === 0));
  await ev(() => compareSwitchTab(compareTabs[2]));
  ok('tabella con le sue colonne', (await state()).mode === 'keys' && await ev(() => compareState.excluded.has(1)));
  await ev(() => { compareState.excluded.clear(); renderCompare(); });
  if (shots) await p.screenshot({ path: shots + '/tre.png' });

  // Modifica in riga, annulla dopo un giro tra le schede.
  await ev(() => compareSwitchTab(compareTabs[0]));
  await ev(() => compareTransfer('right'));
  ok('copiare un blocco segna la scheda', await ev(() => compareState.right.edited && compareTab.element.classList.contains('unsaved')));
  await p.keyboard.press('Alt+PageDown');
  ok('Alt + Pag↓', (await state()).at === 1);
  await p.keyboard.press('Alt+PageUp');
  ok('pallino anche fuori vista e annulla al ritorno', await ev(() => { const was = compareState.history.length; compareStep(false); return was === 1 && !compareState.right.edited; }));
  // Modifica scritta e non ancora aggiornata.
  await ev(() => compareNewTab());
  await ev(async () => { await setCompareSide('left', 'f:due.txt'); await setCompareSide('right', 'f:tre.txt'); });
  await p.click('.cmp-view .cmp-text[data-side=left] >> nth=1');
  await p.keyboard.press('End');
  await p.keyboard.type('!!');
  await p.keyboard.press('Alt+PageUp');
  await p.keyboard.press('Alt+PageDown');
  ok('scrittura in riga conservata', await ev(() => compareState.left.text === 'alfa\nbeta!!\ngamma'));
  // Verifica delle righe.
  await ev(() => { const row = compareState.window.rows.find(r => r.type !== 'same'); compareState.checkedRows.set(compareReviewID(row), compareReviewValue(row)); compareRepaint(); });
  await ev(() => { compareMoveTab(1); compareMoveTab(-1); });
  ok('righe verificate conservate', await ev(() => compareState.checkedRows.size === 1 && !!document.querySelector('.cmp-done')));

  // Riduci e riapri.
  await p.click('.cmp-hide');
  await wait(80);
  s = await state();
  ok('ridotta: «' + s.chip + '»', !s.open && s.n === 4 && s.chip === '4 confronti' && !s.left);
  if (shots) await p.screenshot({ path: shots + '/ridotta.png' });
  await p.click('#compareChip');
  await wait(50);
  s = await state();
  ok('riaperta dov’era', s.open && s.at === 3 && s.left === 'f:due.txt' && !s.chip && await ev(() => compareState.left.text.includes('!!')));
  await p.click('.cmp-hide');
  await wait(50);
  await ev(() => openCompare('f:tre.txt', 'f:due.txt'));
  s = await state();
  ok('aprire da fuori aggiunge una scheda', s.open && s.n === 5 && s.at === 4 && s.left === 'f:tre.txt' && s.rows === 3);
  // Lettura lenta: si cambia scheda prima che arrivi il file.
  await ev(() => { compareNewTab(); testDelay['due.txt'] = 300; testDelay['tre.txt'] = 300; window.slow = setCompareSide('left', 'f:due.txt'); compareSwitchTab(compareTabs[0]); });
  await ev(() => slow);
  s = await state();
  ok('file lento: non finisce nella scheda sbagliata', s.at === 0 && s.left === 'f:a/uno.sql' && await ev(() => compareTabs[5].state.left.key === 'f:due.txt'));
  await ev(() => compareSwitchTab(compareTabs[5]));
  ok('file lento: nella sua scheda', await ev(() => compareState.writing && compareField('left').value === 'alfa\nbeta\ngamma'));
  // Due aperture insieme da fuori.
  await p.click('.cmp-hide'); await wait(50);
  await ev(() => Promise.all([openCompare('f:due.txt', 'f:tre.txt'), openCompare('f:t1.txt', 'f:t2.txt')]));
  s = await state();
  ok('due aperture insieme: nessuna persa', s.open && s.n === 8 && s.left === 'f:t1.txt' && await ev(() => compareTabs[6].state.left?.key === 'f:due.txt' && compareTabs[6].state.right?.key === 'f:tre.txt'));
  await ev(() => { testDelay = {}; });
  await ev(() => compareSwitchTab(compareTabs[6]));
  ok('la prima si vede', (await state()).rows === 3);

  // Chiusura.
  for (const i of [7, 5, 4]) await ev(i => compareCloseTab(compareTabs[i]), i);
  s = await state();
  ok('chiudere le altre non cambia quella in vista', s.n === 5 && s.left === 'f:due.txt');
  await p.keyboard.press('Alt+w');
  ok('Alt + W chiude', (await state()).n === 4);
  await ev(() => { compareCloseTab(compareTabs[3]); });
  await wait(50);
  ok('con modifiche chiede', await ev(() => $('dialog').open));
  await p.keyboard.press('Escape');
  await wait(50);
  ok('annulla: resta aperta', (await state()).n === 4);
  await p.focus('.cmp-tab.active .cmp-tab-open');
  await p.keyboard.press('Home');
  await p.keyboard.press('ArrowRight');
  ok('frecce tra le schede', (await state()).at === 1 && await ev(() => document.activeElement === compareTab.element.firstElementChild));
  await ev(() => qCompare('.cmp-view').focus());
  await p.keyboard.press('Escape');
  await wait(50);
  ok('Esc con più schede chiede', await ev(() => $('dialog').open && compareDialog.open));
  if (shots) await p.screenshot({ path: shots + '/chiudi.png' });
  await p.click('#dialogOK');
  await wait(80);
  s = await state();
  ok('chiuse tutte', !s.open && s.n === 0 && !s.chip && !s.left);

  // Un solo confronto: come prima.
  await ev(() => openCompare('f:due.txt', 'f:tre.txt'));
  ok('nuovo confronto pulito', await ev(() => compareTabs.length === 1 && !compareState.checkedRows.size && !compareState.history.length && compareState.left.text === 'alfa\nbeta\ngamma'));
  await p.keyboard.press('Escape'); await wait(80);
  ok('Esc chiude senza domande', !(await state()).open && !(await state()).chip);
  await ev(() => openCompare()); await p.click('.cmp-hide'); await wait(50);
  ok('ridurre un confronto vuoto lo chiude', !(await state()).chip && (await state()).n === 0);
  await ev(() => openCompare(null, 'paste', { text: 'mia bozza', label: 'La tua bozza (solo su questo PC)' }));
  ok('bozza di emergenza a destra', await ev(() => compareName('right').startsWith('La tua bozza') && compareState.right.text === 'mia bozza'));
  await ev(() => compareDialog.close()); await wait(50);

  // Orfani: righe da un lato solo, nascoste insieme o un lato alla volta.
  await ev(() => {
    const A = [], B = [];
    for (let i = 0; i < 60; i++) {
      const same = 'riga comune ' + i;
      A.push(i % 20 === 5 ? 'valore alfa ' + i : same); B.push(i % 20 === 5 ? 'valore beta ' + i : same);
      if (i % 20 === 10) A.push('tolta qui numero ' + i);
      if (i % 20 === 15) B.push('nuova riga aggiunta ' + i);
    }
    const key = (v, skip) => 'Tag\tValore\n' + Array.from({ length: 12 }, (_, i) => i === skip ? '' : 'T' + i + '\t' + (i === 3 ? v : i)).filter(Boolean).join('\n');
    for (const [name, text] of Object.entries({ 'oa.txt': A.join('\n'), 'ob.txt': B.join('\n'), 'ta.txt': key('x', 8), 'tb.txt': key('y', 5), 'soli.txt': 'a\nb', 'soli2.txt': 'a\nb\nc' }))
      files.set(name, { kind: 'file', name, async getFile() { return new File([text], name); } });
  });
  const seen = () => ev(() => { const n = { change: 0, del: 0, add: 0, same: 0 }; for (const r of compareState.window ? compareState.window.rows : Array.from({ length: compareState.tableCount }, (_, i) => { const e = compareState.tableRow(i); return { type: e.diff ? 'change' : e.a ? 'del' : 'add' }; })) if (r.type) n[r.type]++; return [n.change, n.del, n.add, n.same].join(); });
  const chip = '.cmp-orphans';
  await ev(() => openCompare('f:oa.txt', 'f:ob.txt'));
  ok('orfani visibili all’inizio', await seen() === '3,3,3,57' && await p.getAttribute(chip, 'aria-pressed') === 'false');
  await p.click(chip);
  ok('nascosti da entrambi i lati', await seen() === '3,0,0,57' && await p.getAttribute(chip, 'aria-pressed') === 'true' && await p.locator('.cmp-off').count() === 2);
  ok('si naviga solo tra le cambiate', await ev(() => compareState.hunks.length === 3) && await ev(() => document.activeElement.classList.contains('cmp-orphans')));
  if (shots) await p.screenshot({ path: shots + '/orfani.png' });
  await p.click('.cmp-stats button.add');
  ok('un lato torna', await seen() === '3,0,3,57');
  await p.click('.cmp-stats button.add');
  ok('filtro su un lato con l’altro nascosto', await seen() === '0,0,3,0');
  await p.click('.cmp-stats button.add');
  await p.click('.cmp-swap');
  ok('scambio: il lato nascosto segue il testo', await seen() === '3,3,0,57');
  await p.click('.cmp-swap');
  await p.click(chip);
  await p.click('[data-option=onlyDiff]');
  ok('con Solo differenze: contesto solo attorno alle cambiate', await seen() === '3,0,0,18');
  ok('copia e bozza comprendono tutto', await ev(() => /tolta qui numero 10/.test(compareResultText()) && /nuova riga aggiunta 15/.test(compareResultText())));
  await ev(() => { goToCompareHunk(0); compareTransfer('right'); });
  ok('copiare un blocco non tocca le righe nascoste', await seen() === '2,0,0,12' && await ev(() => compareState.right.text.includes('nuova riga aggiunta 15') && compareState.right.text.includes('valore alfa 5') && !compareState.right.text.includes('tolta qui')));
  await p.click('.cmp-view .cmp-row.change .cmp-text[data-side=left] >> nth=0');
  await p.keyboard.press('End'); await p.keyboard.type(' più');
  await p.click(chip);
  ok('scrittura in sospeso conservata premendo il pulsante', await ev(() => { compareCommit(false); return compareState.left.text.includes('valore alfa 25 più'); }));
  await p.click('[data-option=onlyDiff]');
  await ev(() => { compareState.hideLeft = compareState.hideRight = true; compareRepaint(); compareNewTab(); });
  ok('scheda nuova: niente nascosto', await ev(() => !compareState.hideLeft && !compareState.hideRight));
  await ev(async () => { await setCompareSide('left', 'f:soli.txt'); await setCompareSide('right', 'f:soli2.txt'); });
  await p.click(chip);
  ok('solo orfani: resta un avviso', await seen() === '0,0,0,2' && await p.locator('.cmp-off').count() === 1);
  await p.click('[data-option=onlyDiff]');
  ok('avviso visibile', /ora nascoste/.test(await p.innerText('.cmp-view')));
  await p.click('[data-option=onlyDiff]');
  await ev(async () => { await setCompareSide('left', 'f:ta.txt'); await setCompareSide('right', 'f:tb.txt'); });
  ok('altro testo: si riparte da tutto visibile', await ev(() => !compareState.hideLeft && !compareState.hideRight));
  await p.click('[data-mode=keys]');
  ok('Tabelle: tutto', await seen() === '1,1,1,0');
  await p.click(chip);
  ok('Tabelle: solo cambiate', await seen() === '1,0,0,0');
  if (shots) await p.screenshot({ path: shots + '/orfani-tabelle.png' });
  await p.click('.cmp-stats button.del');
  ok('Tabelle: un lato torna', await seen() === '1,1,0,0');
  await p.click('[data-mode=sets]');
  ok('Elenchi: nessun pulsante', await p.locator(chip).count() === 0);
  await p.click('[data-mode=lines]');
  await ev(() => compareSwitchTab(compareTabs[0]));
  ok('ogni scheda ricorda i suoi', await ev(() => compareState.hideLeft && compareState.hideRight));
  if (shots) {
    await ev(() => { document.documentElement.dataset.theme = 'dark'; });
    await p.screenshot({ path: shots + '/orfani-scuro.png' });
    await p.setViewportSize({ width: 420, height: 760 }); await wait(100);
    await p.screenshot({ path: shots + '/orfani-stretta.png' });
    await p.setViewportSize({ width: 1280, height: 800 });
    await ev(() => { delete document.documentElement.dataset.theme; });
  }
  await ev(() => { compareState.history = []; compareDialog.close(); compareTabs.length = 0; }); await wait(50);

  if (shots) {
    await ev(async () => { await openCompare('f:a/uno.sql', 'f:b/uno.sql'); compareNewTab(); await setCompareSide('left', 'f:due.txt'); await setCompareSide('right', 'f:tre.txt'); compareNewTab(); await setCompareSide('left', 'f:t1.txt'); await setCompareSide('right', 'f:t2.txt'); compareMoveTab(-1); compareTransfer('right'); });
    await p.screenshot({ path: shots + '/chiaro.png' });
    await ev(() => { document.documentElement.dataset.theme = 'dark'; });
    await p.screenshot({ path: shots + '/scuro.png' });
    await p.setViewportSize({ width: 420, height: 760 }); await wait(100);
    await p.screenshot({ path: shots + '/stretta.png' });
    await p.click('.cmp-hide'); await wait(80);
    await p.screenshot({ path: shots + '/stretta-ridotta.png' });
  }
  ok('nessun errore in pagina ' + errs.join(' | '), !errs.length);
  console.log(bad ? bad + ' prove non riuscite' : 'Tutto a posto');
  await b.close();
  process.exit(bad ? 1 : 0);
})();
