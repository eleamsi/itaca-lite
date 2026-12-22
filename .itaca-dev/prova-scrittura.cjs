// Chrome offline, profilo temporaneo. Documenti sintetici nella memoria privata del browser.
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

async function verifica() {
  const check = (ok, name) => { if (!ok) throw Error(name); };
  const wait = async fn => {
    for (let i = 0; i < 250; i++) {
      if (fn()) return;
      await new Promise(resolve => setTimeout(resolve, 40));
    }
    throw Error('Attesa scaduta ' + fn);
  };
  const click = selector => {
    const node = document.querySelector(selector);
    check(node?.offsetWidth && !node.disabled, selector);
    node.click();
  };
  const select = (selector, start = 0, end) => {
    const node = ed.querySelector(selector).firstChild, range = new Range();
    range.setStart(node, start);
    range.setEnd(node, end ?? node.length);
    return range;
  };

  const first = 'Procedura.md', other = 'Altro.md';
  const para = 'Prima di iniziare, non superare 8 bar e usare check.exe per verificare la pressione.';
  const md = '# Controllo pressione\n\n' + para + '\n\n- Accendere il pannello di controllo\n- Controllare i dati sul display\n\n|Parte|Istruzioni|\n|---|---|\n|A|Non aprire la valvola di sicurezza|\n|B|Controllare il pannello di comando|\n\n' +
    Array.from({length:10}, (_,i) => '## Verifica ' + i + '\n\n' + (para + ' ').repeat(9)).join('\n\n');
  const docs = new Map([[first, md], [other, '# Altro\n\n' + para.repeat(5)]]);
  const folder = {
    kind:'directory', name:'Prove',
    async queryPermission() { return 'granted'; },
    async isSameEntry(entry) { return entry === this; },
    async *entries() { for (const name of docs.keys()) yield [name, await this.getFileHandle(name)]; },
    async getDirectoryHandle() { throw new DOMException('', 'NotFoundError'); },
    async getFileHandle(name) {
      if (!docs.has(name)) throw new DOMException('', 'NotFoundError');
      return { kind:'file', name, async getFile() { return new File([docs.get(name)], name); },
        async queryPermission() { return 'granted'; }, async isSameEntry(other) { return other?.name === name; } };
    }
  };
  document.querySelectorAll('dialog[open]').forEach(x => x.close());
  settings.openDocs = 'tabs';
  await showFolder(folder, () => true, first);
  await setDocumentMode('edit');
  check(canEditVisual() && !qaState().engine, 'Apertura senza modello');
  settings.assistant = true;
  document.documentElement.classList.add('asst-on');
  const reply = 'Non superare 8 bar. Verifica la pressione con check.exe.';
  let answer = reply, copied, calls = 0, prompt;
  Object.defineProperty(navigator, 'clipboard', {value:{async writeText(text){copied = text;}}});
  qaState().engine = {
    async tokenize() { return [1]; },
    async createCompletion(request) {
      calls++;
      prompt = request.prompt;
      await new Promise(resolve => setTimeout(resolve, 80));
      if (!request.abortSignal.aborted) request.onData({choices:[{text:answer}]});
    }
  };
  const before = getMarkdown();
  const partial = select('li', 6);
  partial.setEnd(ed.querySelector('li + li').firstChild, 17);
  const clipped = qaWriteCapture(partial);
  check(!qaWriteEditable(clipped) && !clipped.text.includes('Accendere') && !clipped.text.includes('display'), 'Elenco parziale');
  await setDocumentMode('source');
  src.focus();
  const start = src.value.indexOf('non superare');
  const end = src.value.indexOf('Accendere') + 9;
  src.setSelectionRange(start, end);
  check(qaWriteCapture().text === src.value.slice(start, end), 'Selezione Markdown');
  await setDocumentMode('edit');
  const undo = label => check(liveUndoSnapshot() && getMarkdown() === before, 'Annulla ' + label);
  for (const range of [() => select('p', 19, 57), () => select('li'), () => select('td:nth-child(2)')]) {
    qaPopOpen(range());
    const state = qaWriteState;
    state.action = 'clear';
    await qaWriteRun(state);
    check(state.phase === 'done' && getMarkdown() === before, 'Anteprima');
    if (state.source.kind === 'read') check(state.text === 'Non aprire la valvola di sicurezza' && qaPop.querySelector('.ap-accept').hidden, 'Tabella');
    click('.ap-clip');
    check(copied === reply, 'Copia');
    click('.ap-below');
    check(getMarkdown().includes(reply) && getMarkdown().includes(para) && ed.querySelectorAll('li').length === 2, 'Inserisci sotto');
    undo(state.source.kind);
  }
  qaPopOpen(select('li'));
  click('.ap-chip[data-action="clear"]');
  qaPopToWindow();
  await wait(() => qaWriteState.phase === 'done');
  check(prompt.includes('Accendere') && !!qaWriteDialog.querySelector('del'), 'Passaggio mentre scrive');
  click('.aw-accept');
  await wait(() => !qaWriteState);
  check(ed.querySelector('li').textContent === reply, 'Sostituzione in elenco');
  undo('elenco');
  qaWriteOpen('clear', select('p'));
  click('.aw-modes [data-mode="translate"]');
  check(qaWriteState.action === 'to-en' && !qaLooksItalian('You can open the box with the key'), 'Lingue');
  click('.aw-modes [data-mode="rewrite"]');
  await qaWriteRun(qaWriteState);
  check(prompt.includes(para), 'Numeri, negazione e comando');
  click('.aw-chip[data-action="short"]');
  check(qaWriteDialog.querySelector('.aw-accept').hidden, 'Proposta precedente');
  click('.aw-reject');
  await wait(() => !qaWriteState);
  check(getMarkdown() === before, 'Rifiuto');
  answer = 'Prova valvole\nProva valvole.md\nAltro\nVerifica pressione';
  const names = await qaNameIdeas(first, new AbortController().signal, ['Verifica pressione'], () => {});
  check(names.length === 1 && names[0] === 'Prova valvole', 'Nomi distinti');
  answer = 'pressione\nvalvole\nmanutenzione';
  await qaTagSuggest();
  check(qaTagRuns.get(first)?.ideas.length === 1 && !tagsFromFront(front).length, 'Un solo tag nuovo, da confermare');
  // Riassunto intero: uno scambio del pannello Assistente, che continua anche a pannello chiuso.
  const turn = () => qaChat.turns.at(-1), act = label => {
    const button = [...document.querySelectorAll('#asstLog .ac-turn:last-child button')].find(b => b.textContent.trim() === label);
    check(button, 'Manca «' + label + '»');
    button.click();
  };
  answer = '';
  await qaDocOpen();
  const parts = turn().job.parts;
  check(parts >= 2, 'Documento lungo');
  check(turn().phase === 'error' && !qaNotesCache.size, 'Appunti vuoti');
  answer = reply;
  calls = 0;
  qaDocOpen();
  await wait(() => qaNotesCache.size);
  act('Ferma');
  check(turn().phase === 'stopped' && !turn().job.part && !qaBg, 'Stop');
  qaDocOpen();
  qaChatOpen(false);
  check(!$('asstChip').hidden, 'Pulsante in basso');
  await openPath(other, false, '', null, 'new');
  check(current === other && docTabs.length >= 2, 'Nuova scheda');
  await wait(() => qaBg?.phase === 'done');
  check(calls === parts + 1 && prompt.includes(reply), 'Riuso delle parti');
  click('#asstChip .ac-open');
  check(!qaBg && $('asstChip').hidden && turn().path === first && !$('asstLog').textContent.includes('Inserisci in cima'), 'Scheda diversa');
  click('#asstLog .ac-turn:last-child [data-asst-focus^="copy"]');
  await wait(() => copied === reply);
  await openPath(first);
  await setDocumentMode('edit');
  await qaDocOpen('points');
  check(turn().job.action === 'points' && turn().text === reply, 'Altro formato');
  act('Inserisci in cima');
  await wait(() => ed.querySelector('h1').nextElementSibling.textContent === reply);
  undo('riassunto');
  const summary = qaDocOpen();
  ed.querySelector('p').append(' Aggiornamento');
  ed.dispatchEvent(new Event('input',{bubbles:true}));
  await summary;
  const changed = getMarkdown();
  act('Inserisci in cima');
  await new Promise(resolve => setTimeout(resolve, 300));
  check(getMarkdown() === changed, 'Testo cambiato');
  click('.tag-ai-chip');
  check(tagsFromFront(front).includes('pressione'), 'Tag scelto');
  await qaDocOpen();
  await openPath(other);
  // Simula soltanto la cartella di destinazione, senza scrivere sul disco.
  draftsFolder = draftsRoot = root;
  // Il menu ⋯ della risposta: le azioni meno usate, con Esc che chiude solo il menu.
  click('#asstLog .ac-turn:last-child [data-asst-focus="menu"]');
  check($('asstMenu').matches(':popover-open') && $('asstMenu').contains(document.activeElement), 'Menu della risposta');
  document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key:'Escape', bubbles:true, cancelable:true }));
  check(!$('asstMenu').matches(':popover-open') && !$('asstPanel').hidden, 'Esc chiude solo il menu');
  // Il passaggio di una fonte: senza segni di Markdown e con la parte citata in evidenza.
  const passage = document.createElement('div');
  passage.append(qaPassage({ n:1, doc:'Pompa', section:'Avvio', text:'## Avvio\n\nPrima si controlla il **livello** dell’olio.\n\n| Valvola | Pressione |\n|---|---|\n| V-7 | 8 bar |\n\n- Aprire la valvola V-7\n  - lentamente' }, 'Aprire la valvola V-7 [1].'));
  check(!/[#|*]/.test(passage.textContent) && !passage.textContent.includes('Avvio') && passage.textContent.includes('V-7 · 8 bar'), 'Passaggio leggibile');
  check(passage.querySelector('li li')?.textContent === 'lentamente' && passage.querySelectorAll('.asst-hit').length === 1, 'Punto citato in evidenza');
  click('#asstLog .ac-turn:last-child [data-asst-focus="menu"]');
  [...$('asstMenu').children].find(b => b.textContent === 'Salva come bozza').click();
  await wait(() => quickDraftHere());
  check(front.includes('Procedura') && !front.includes('Altro') && getMarkdown().includes(reply), 'Origine bozza');
  return parts;
}
(async () => {
  const browser = await chromium.launch({channel:'chrome'});
  try {
    const page = await browser.newPage({offline:true, reducedMotion:'reduce'});
    const errors = [];
    page.on('pageerror', error => errors.push(error));
    await page.goto(pathToFileURL(path.resolve(__dirname, '../Itaca Lite.html')).href);
    const parts = await page.evaluate(verifica);
    if (errors.length) throw errors[0];
    console.log('OK selezioni, elenco, tabella, annulla, nomi, tag e riassunto in ' + parts + ' parti');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
