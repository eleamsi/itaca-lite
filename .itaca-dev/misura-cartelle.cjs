// node .itaca-dev/misura-cartelle.cjs <cartella>
// Chrome offline. Legge solo Markdown, salta file nascosti e link simbolici.
// Nessun percorso, titolo o contenuto dei documenti nel rapporto.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

function readDocs(base, sub = '', docs = []) {
  for (const entry of fs.readdirSync(path.join(base, sub), { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.isSymbolicLink()) continue;
    const name = path.posix.join(sub, entry.name);
    if (entry.isDirectory()) readDocs(base, name, docs);
    else if (entry.isFile() && /\.(md|markdown)$/i.test(name))
      docs.push([name, fs.readFileSync(path.join(base, name), 'utf8')]);
  }
  return docs;
}

async function measure(docs) {
  files.clear();
  searchIndex.entries.clear();
  for (const [name, text] of docs) {
    files.set(name, {});
    searchIndex.entries.set(name, { content: indexMarkdown(text) });
  }
  searchIndexRevision++;
  const valid = docs.map(([name]) => name).filter(name => !/(^|\/)(index|readme)\.(md|markdown)$/i.test(name));
  const sizes = new Map();
  for (const name of valid) sizes.set(parent(name), (sizes.get(parent(name)) || 0) + 1);
  const samples = valid.filter(name => sizes.get(parent(name)) > 1).sort();
  // Partizione ripetibile, indipendente dall'ordine di lettura del disco.
  let seed = 7123;
  for (let i = samples.length - 1; i > 0; i--) {
    seed = seed * 16807 % 2147483647;
    const j = seed % (i + 1);
    [samples[i], samples[j]] = [samples[j], samples[i]];
  }
  const split = Math.floor(samples.length * 2 / 3);
  const totals = {};
  const times = [];
  let tagged = 0;
  for (const [i, name] of samples.entries()) {
    const home = parent(name), content = getSearchContent(name);
    const skip = new Set([name]), firstTag = (content.tags || []).slice(0, 1);
    if (firstTag.length) tagged++;
    const score = (key, list) => {
      const row = totals[key] ||= { casi: 0, proposte: 0, prima: 0, fraTre: 0, verifica: 0, primaVerifica: 0 };
      row.casi++;
      if (list.length) row.proposte++;
      const correct = list[0]?.folder === home;
      if (correct) row.prima++;
      if (list.some(item => item.folder === home)) row.fraTre++;
      if (i >= split) {
        row.verifica++;
        if (correct) row.primaVerifica++;
      }
    };
    const suggest = async (words, tags) => {
      const t = performance.now();
      const a = await adviseFolders({ words, tags, byName: true, skip });
      const result = folderAdviceSummary(a, { byName:true, tags });
      times.push(performance.now() - t);
      return result;
    };
    const title = name.split('/').pop().replace(/\.[^.]+$/, '');
    const heading = content.headings?.find(h => h[2] === 1)?.[1];
    for (const [mode, text] of [['Nome', title], ['H1', heading]]) {
      if (!text) continue;
      const words = folderWordCount(text);
      const {choices:list, clear:strong, tags:ideas} = await suggest(words, []);
      const first = list[0];
      const taggedList = firstTag.length ? (await suggest(words, firstTag)).choices : list;
      // Confronta solo dopo la previsione. Non fornire al motore i tag del documento escluso.
      const match = ideas.find(tag => content.tags?.some(own => foldSearch(own) === foldSearch(tag)));
      if (ideas.length) score(mode + ' con suggerimenti di tag', list);
      if (match) score(mode + ' tag riconosciuto', list);
      score(mode + ' aggiungendo solo tag riconosciuti', match ? (await suggest(words,[match])).choices : list);
      score(mode, list);
      score(mode + (!first ? ' senza proposte' : strong ? ' netto' : ' incerto'), list);
      score(mode + ' con primo tag disponibile', taggedList);
      score(mode + ' con tag solo se incerto o assente', strong ? list : taggedList);
    }
  }
  times.sort((a, b) => a - b);
  return { letti: docs.length, valutabili: samples.length, conTag: tagged, p95ms: times[Math.floor(times.length * .95)], totals };
}

(async () => {
  if (!process.argv[2]) throw Error('Specifica la cartella da misurare.');
  const docs = readDocs(path.resolve(process.argv[2]));
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ offline: true, serviceWorkers: 'block' });
    await page.goto(pathToFileURL(path.resolve(__dirname, '..', 'Itaca Lite.html')).href);
    await page.waitForFunction(() => !document.documentElement.classList.contains('booting'));
    const { totals, ...summary } = await page.evaluate(measure, docs);
    console.log(summary);
    console.table(totals);
  } finally { await browser.close(); }
})().catch(error => { console.error(error.name, 'Misura non completata. Verifica la cartella e Chrome.'); process.exitCode = 1; });
