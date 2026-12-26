// Chrome offline, archivio simulato nell’indice. Nessun accesso alle cartelle di lavoro.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ offline: true });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.setDefaultTimeout(5000);
    await page.goto(pathToFileURL(path.resolve(__dirname, '..', 'Itaca Lite.html')).href);
    await page.waitForTimeout(600);
    await page.evaluate(() => {
      for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
      settings.assistant = false;
      root = { name:'Prova' };
      const add = (name, value) => {
        files.set(name, {});
        searchIndex.entries.set(name, { content:indexMarkdown(value) });
      };
      for (const folder of ['Archivio','Motori','Valvole','Ricambi','Ordini']) {
        folderHandles.set(folder, {});
        add(folder + '/Manuale.md', 'Manutenzione periodica controllo impianto');
      }
      add('Motori/Collaudo.md', frontWithTags('', ['elettrico','comune','bobina']) + 'Collaudo banco');
      add('Valvole/Collaudo.md', frontWithTags('', ['idraulico','comune','pressione']) + 'Collaudo banco');
      add('Motori/Rotore.md', 'Motori elettrici e rotore');
      add('Archivio/Primo.md', 'Rotore elettrico motori');
      add('Archivio/Secondo.md', 'Verifica motori rotore');
      add('Ordini/index.md', 'Motori elettrici e rotore');
      searchIndexRevision++;
      window.moveTrial = paths => {
        const opts = [...folderHandles.keys()].filter(f => f !== 'Archivio').map(f => '<option>' + f + '</option>').join('');
        moveAdviceHook(paths, modal('Sposta', '<select name="folder">' + opts + '</select>', 'Sposta'));
      };
    });
    const dismiss = async () => {
      await page.evaluate(() => { window.closedTrial = new Promise(resolve => $('dialog').addEventListener('close', () => resolve(true), { once:true })); });
      await page.keyboard.press('Escape');
      await page.evaluate(() => closedTrial);
    };
    const hint = page.locator('#dialogBody .folder-hint'), choices = hint.locator('.folder-hint-choice'), tags = hint.locator('button[data-tag]');
    for (const [width, theme] of [[1200,'light'],[360,'dark']]) {
      await page.setViewportSize({ width, height:730 });
      await page.evaluate(theme => { document.documentElement.dataset.theme = theme; newDoc(''); }, theme);
      const input = page.locator('#dialogBody input[name=name]');
      await input.fill('Motori rotore');
      await choices.first().waitFor();
      assert.equal(await choices.first().getAttribute('data-folder'), 'Motori');
      assert.match(await choices.first().innerText(), /Nome simile/);
      assert.equal(await page.inputValue('#dialogBody select[name=folder]'), '');
      await choices.first().click();
      assert.equal(await page.inputValue('#dialogBody select[name=folder]'), 'Motori');
      assert.equal(await input.inputValue(), 'Motori rotore');
      assert(await hint.evaluate(el => el.scrollWidth <= el.clientWidth));
      if (process.argv[2]) await page.screenshot({path:path.join(process.argv[2], 'consigli-' + theme + '.png')});
      await input.fill('Collaudo');
      await hint.getByText('Cartelle possibili', {exact:true}).waitFor();
      assert.equal(await choices.count(), 2);
      assert.equal(await tags.count(), 3);
      assert.equal(await hint.locator('[data-tag=comune]').count(), 0);
      assert(await hint.evaluate(el => el.scrollWidth <= el.clientWidth));
      if (process.argv[2]) await page.screenshot({path:path.join(process.argv[2], 'consigli-tag-' + theme + '.png')});
      await hint.locator('[data-tag=idraulico]').click();
      await hint.locator('.recommended[data-folder=Valvole]').waitFor();
      assert.match(await choices.first().innerText(), /Tag in comune #idraulico/);
      assert.equal(await tags.count(), 0);
      assert.equal(await page.inputValue('#dialogBody select[name=folder]'), 'Motori');
      await page.locator('#dialogBody .tag-remove').click();
      await tags.first().waitFor();
      await input.fill('Zzzqqq');
      await hint.getByText(/Aggiungi un dettaglio/).waitFor();
      assert.equal(await choices.count(), 0);
      await input.fill('');
      await hint.waitFor({state:'hidden'});
      await dismiss();
    }
    for (const docs of [['Archivio/Primo.md'],['Archivio/Primo.md','Archivio/Secondo.md']]) {
      await page.evaluate(paths => moveTrial(paths), docs);
      await choices.first().waitFor();
      assert.equal(await choices.first().getAttribute('data-folder'), 'Motori');
      assert.equal(await choices.count(), 1);
      assert.equal(await tags.count(), 0);
      await dismiss();
    }
    await page.evaluate(() => moveTrial(['Archivio/Manuale.md']));
    await choices.first().waitFor();
    assert.equal(await choices.count(), 3);
    await dismiss();
    await page.evaluate(() => {
      searchIndex.entries.set('Archivio/Secondo.md', {content:undefined});
      moveTrial(['Archivio/Primo.md','Archivio/Secondo.md']);
    });
    await page.getByText('Leggo i documenti selezionati…').waitFor();
    assert.equal(await choices.count(), 0);
    await page.evaluate(() => {
      searchIndex.entries.set('Archivio/Secondo.md', {content:indexMarkdown('Verifica motori rotore')});
      searchIndexRevision++;
      tagIndexChanged();
    });
    await choices.first().waitFor();
    await dismiss();
    await page.evaluate(() => moveTrial(['Archivio/Immagine.png']));
    assert.equal(await hint.count(), 0);
    await dismiss();
    assert.deepEqual(errors, []);
    console.log('OK suggerimenti in Nuovo documento, Sposta singolo e multiplo, esclusioni, soglia e scelta manuale');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
