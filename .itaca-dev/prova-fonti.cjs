// Domande sull'insieme, seconda ricerca con altre parole, «Cerca in tutta la cartella» e avvisi (motore finto).
// node .itaca-dev/prova-fonti.cjs   (FOTO=cartella salva le schermate)
const { chromium } = require('playwright'), path = require('path'), { pathToFileURL } = require('url'), assert = require('assert');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 850 } }), errors = [];
    page.setDefaultTimeout(6000);
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(pathToFileURL(path.join(__dirname, '..', 'Itaca Lite.html')).href);
    await page.evaluate(async () => {
      document.querySelectorAll('dialog[open]').forEach(item => item.close());
      const same = { async queryPermission() { return 'granted'; }, async isSameEntry(other) { return other === this; } };
      const file = (name, text) => ({ ...same, kind: 'file', name, async getFile() { return new File([text], name, { lastModified: 1 }); } });
      const top = { ...same, kind: 'directory', name: 'Prova', kids: new Map(), async *entries() { yield* this.kids; }, async getDirectoryHandle() { throw new DOMException('', 'NotFoundError'); },
        async getFileHandle(name) { if (this.kids.has(name)) return this.kids.get(name); throw new DOMException('', 'NotFoundError'); } };
      const long = '# Guida pompa\n\n' + Array.from({ length: 14 }, (_, i) => '## Sezione ' + (i + 1) + '\n\n' + ('La pompa numero ' + (i + 1) + ' va controllata prima del turno e registrata nel quaderno. ').repeat(16)
        + (i % 5 === 3 ? '\n\nATTENZIONE: non aprire la valvola ' + (i + 1) + '.' : '')).join('\n\n');
      for (const [name, text] of [['pompa.md', long], ['licenza.md', '# Licenza software\n\nPer rinnovare la licenza software apri il programma di gestione e premi Rinnova.'], ['enorme.md', long.repeat(12)], ['a.docx', 'x'], ['b.pdf', 'x']]) top.kids.set(name, file(name, text));
      settings.assistant = true;
      document.documentElement.classList.add('asst-on');
      await showFolder(top, () => true, 'pompa.md');
      await new Promise(resolve => setTimeout(resolve, 1500));
      window.log = [];
      const state = qaState();
      state.info = { model: { name: 'Qwen3.5-9B', size: 1, browser: true }, engine: true };
      state.label = 'Prova';
      state.engine = { async tokenize(text) { return Array(Math.ceil(text.length / 3.3)); }, async createCompletion({ prompt, onData, abortSignal }) {
        log.push(prompt);
        const asked = prompt.split('DOMANDA: ').pop();
        const out = /3 ricerche brevi/.test(prompt) ? '1. rinnovo licenza software\n- software license renewal'
          : /scrivi soltanto NIENTE/.test(prompt) ? (/ATTENZIONE/.test(prompt) ? '- Non aprire la valvola ' + prompt.match(/valvola (\d+)/)[1] : 'NIENTE')
          : /Scrivi gli appunti/.test(prompt) ? '- La pompa va controllata prima del turno.'
          : /ossido/.test(asked) || /gettone/.test(asked) && !/premi Rinnova/.test(prompt) ? 'Nei documenti non trovo questa informazione.' : 'Segui la guida e controlla prima del turno [1].';
        await new Promise(resolve => setTimeout(resolve, window.slow || 20));
        if (abortSignal?.aborted) throw new DOMException('', 'AbortError');
        onData({ choices: [{ text: out, finish_reason: 'stop' }] });
      } };
      qaChatOpen();
    });
    const shot = name => process.env.FOTO && page.screenshot({ path: path.join(process.env.FOTO, name + '.png') });
    const ask = (question, options = {}, keep = false) => page.evaluate(async ([question, options, keep]) => {
      if (!keep) qaChatClear();
      const before = log.length;
      await qaChatAsk(question, options);
      const turn = qaChat.turns.at(-1), node = document.querySelector('.ac-turn:last-child');
      return { phase: turn.phase, whole: turn.whole, tooLong: turn.tooLong, noAnswer: turn.noAnswer, sources: turn.sources.map(source => source.doc + '#' + source.section), notes: turn.sources.map(source => source.note), others: turn.others, asked: log.length - before, text: node.innerText, error: turn.error };
    }, [question, options, keep]);

    // Le domande sull'insieme leggono tutto; quelle con un argomento no.
    assert.deepEqual(await page.evaluate(() => ['Di cosa parla?', 'Quali sono i passaggi principali?', 'Ci sono avvertenze o divieti?', 'Che rischi ci sono?', 'A cosa serve la valvola?', 'Ci sono avvertenze sulla licenza?', 'Cosa dice KAPPA-714?'].map(qaChatAbout)),
      ['all', 'some', 'some', 'some', '', '', '']);
    let r = await ask('Ci sono avvertenze o divieti?');
    assert(r.whole === 4 && r.asked === 5 && r.notes.join().match(/valvola 4.*valvola 9.*valvola 14/) && /Letto tutto il documento, in 4 parti/.test(r.text), JSON.stringify(r));
    await shot('tutto');
    r = await ask('Ci sono avvertenze o divieti?');
    assert(r.whole === 4 && r.asked === 1, 'Gli appunti restano in memoria');
    r = await ask('Di cosa parla?', { scope: 'doc', path: 'enorme.md' });
    assert(r.tooLong && !r.whole && r.phase === 'done' && /troppo lungo da leggere tutto/.test(r.text), JSON.stringify(r));
    r = await ask('Quando registro la pompa 7?');
    assert(!r.whole && r.asked === 1, JSON.stringify(r));
    r = await ask('Quando registro la pompa 7?', { all: true });
    assert(r.whole === 4, 'Leggi tutto e rispondi');

    // Non è nel documento: un pulsante chiede a tutta la cartella.
    r = await ask('Come elimino ossido rosso ferro?');
    assert(r.noAnswer && !r.others && /Cerca in tutta la cartella/.test(r.text), JSON.stringify(r));
    await shot('documento');
    await page.click('[data-asst-focus=wider]');
    await page.waitForFunction(() => !qaChatJob() && qaChat.turns.length === 2);
    const wide = await page.evaluate(() => ({ scope: qaChatScope(), question: qaChat.turns[1].question, others: qaChat.turns[1].others, text: document.querySelector('.ac-turn:last-child').innerText, old: document.querySelectorAll('.ac-turn:first-child .ac-next').length }));
    assert(wide.scope === 'folder' && wide.question === 'Come elimino ossido rosso ferro?' && wide.others?.length === 2 && !wide.old, JSON.stringify(wide));
    // Anche la seconda ricerca non trova: gli avvisi dicono che cosa non è stato guardato.
    assert(/2 file Word, PDF, PowerPoint ed Excel non vengono letti/.test(wide.text) && /ricerca per significato è spenta/.test(wide.text) && !/Cerca in tutta la cartella/.test(wide.text), wide.text);
    await shot('cartella');

    // Con altre parole la trova; una domanda che va bene subito non fa la seconda ricerca.
    r = await ask('Come attivo gettone azzurro?', { scope: 'folder' });
    assert(!r.noAnswer && r.others?.length === 2 && r.sources[0].startsWith('licenza') && /Ho cercato anche/.test(r.text), JSON.stringify(r));
    r = await ask('Come rinnovo la licenza software?', { scope: 'folder' });
    assert(!r.others && r.asked === 1, JSON.stringify(r));

    // Fermarsi a metà lettura; le parti già lette restano.
    await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; qaNotesCache.clear(); qaChatClear(); window.slow = 500; Object.assign(qaChat, { scope: 'doc' }); qaChatAsk('Quali sono i passaggi principali?'); });
    await page.waitForFunction(() => qaChat.turns[0]?.part?.n === 2);
    assert(/parte 2 di 4/.test(await page.innerText('.ac-turn')) && await page.locator('.ac-turn progress').count() === 1);
    await shot('lettura');
    await page.evaluate(() => { qaChatStop(); window.slow = 0; });
    await page.waitForFunction(() => !qaState().running);
    assert(await page.evaluate(() => qaChat.turns[0].phase === 'stopped' && qaNotesCache.size >= 1 && !document.querySelector('.ac-turn progress')));

    // Finestra stretta, e «Includili» dalla schermata iniziale.
    await page.setViewportSize({ width: 420, height: 800 });
    await page.evaluate(() => { qaChatClear(); Object.assign(qaChat, { scope: 'folder' }); qaChatRender(); qaChatSync(); });
    await shot('stretta');
    assert(await page.evaluate(() => $('asstLog').scrollWidth <= $('asstLog').clientWidth));
    await page.click('.ac-note button');
    assert(await page.evaluate(() => settings.assistantFiles && settingsForm.assistantFiles.checked && !document.querySelector('.ac-note')));

    // Impostazioni: «Attiva» accende la ricerca per significato e chiede prima di scaricare.
    await page.setViewportSize({ width: 1280, height: 850 });
    await page.evaluate(() => { settings.assistant = true; settingsForm.assistant.checked = true; openSettings('assistant'); });
    await page.click('#assistantMeaning');
    await page.waitForFunction(() => $('dialog').open && /Ricerca per significato/.test($('dialog').innerText));
    assert(await page.evaluate(() => settings.semanticSearch && $('assistantMeaningRow').hidden));
    await shot('attiva');
    assert.deepEqual(errors, []);
    console.log('OK domande sull’insieme, seconda ricerca, cartella, avvisi e Impostazioni');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
