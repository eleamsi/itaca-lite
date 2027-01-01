// «Inserisci» in un blocco di codice: rientro, stringhe su più righe, riconoscimento dei blocchi in Markdown.
// Il codice salvato viene compilato da Python e bash veri. Documenti sintetici, Chrome offline.
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const F = '```', TQ = '"""', P = 'print("uno")', FN = 'def f():\n    pass';
// [nome, linguaggio, codice con ‸ (o «…» = selezione), risposta, codice atteso; null = documento intatto]
const code = [
  ['dopo if', 'py', 'if True:\n    if True:‸', P, 'if True:\n    if True:\n        ' + P],
  ['dopo if, commento', 'py', 'if True:  # nota: x‸', P, 'if True:  # nota: x\n    ' + P],
  ['dopo if, due righe', 'py', 'if True:‸', 'for n in [1]:\n    print(n)', 'if True:\n    for n in [1]:\n        print(n)'],
  ['dopo if con corpo da 2', 'py', 'if True:‸\n  pass', P, 'if True:\n  ' + P + '\n  pass'],
  ['dopo if con tabulazioni', 'py', 'def f():\n\tif True:‸\n\treturn', P, 'def f():\n\tif True:\n\t\t' + P + '\n\treturn'],
  ['fra pass e return', 'py', FN + '\n‸\n    return', P, FN + '\n    ' + P + '\n    return'],
  ['riga vuota dopo def', 'py', 'def f():\n‸\n    return', P, 'def f():\n    ' + P + '\n    return'],
  ['riga vuota fra due metodi', 'py', 'class A:\n    def f(self):\n        pass\n‸\n    def g(self):\n        pass', P, null],
  ['metodo già rientrato', 'py', 'class A:\n    def f(self):\n        pass\n‸\n    def g(self):\n        pass', '    def h(self):\n        pass', 'class A:\n    def f(self):\n        pass\n    def h(self):\n        pass\n    def g(self):\n        pass'],
  ['chiamata su più righe', 'py', 'x = max(1,\n        2)‸', P, 'x = max(1,\n        2)\n' + P],
  ['def su più righe', 'py', 'def f(a,\n      b):‸', P, 'def f(a,\n      b):\n    ' + P],
  ['fra if ed else', 'py', 'if True:\n    pass\n‸\nelse:\n    pass', P, 'if True:\n    pass\n    ' + P + '\nelse:\n    pass'],
  ['else al suo posto', 'py', 'if True:\n    pass‸', 'else:\n    pass', 'if True:\n    pass\nelse:\n    pass'],
  ['else senza if', 'py', FN + '‸', 'else:\n    pass', null],
  ['dopo un commento', 'py', FN + '\n    # nota‸\n    return', P, FN + '\n    # nota\n    ' + P + '\n    return'],
  ['senza linguaggio', '', 'if True:‸', P, 'if True:\n    ' + P],
  ['stringa su più righe da spostare', 'py', FN + '‸', 'x = ' + TQ + 'a\nb' + TQ, null],
  ['stringa su più righe al suo posto', 'py', FN + '‸', '    x = ' + TQ + 'a\nb' + TQ, FN + '\n    x = ' + TQ + 'a\nb' + TQ],
  ['stringa su più righe in cima', 'py', 'y = 1‸', 'x = ' + TQ + 'a\n  b' + TQ, 'y = 1\nx = ' + TQ + 'a\n  b' + TQ],
  ['docstring su una riga', 'py', 'class A:‸', 'def f(self):\n    ' + TQ + "L'uso." + TQ + '\n    return 1', 'class A:\n    def f(self):\n        ' + TQ + "L'uso." + TQ + '\n        return 1'],
  ['barra a fine stringa', 'py', FN + '‸', 'x = "a\\\n  b"', null],
  ['cursore dentro una stringa', 'py', 'x = ' + TQ + 'a\n    b‸\nc' + TQ, 'riga', 'x = ' + TQ + 'a\n    b\nriga\nc' + TQ],
  ['due blocchi', 'py', FN + '‸', F + 'py\nx = 1\n' + F + '\n\npoi\n\n' + F + 'py\n    y = 2\n' + F, null],
  ['selezione di righe', 'py', 'def f():\n«    a = 1\n    b = 2\n»    return', P, 'def f():\n    ' + P + '\n    return'],
  ['selezione di una parola', 'py', 'x = «1»', '2', 'x = 2'],
  ['EOF della shell', 'sh', 'if true; then\n  echo a‸\nfi', 'cat <<EOF\nciao\nEOF', 'if true; then\n  echo a\ncat <<EOF\nciao\nEOF\nfi'],
  ['virgolette su più righe', 'sh', 'if true; then\n  echo a‸\nfi', 'echo "a\nb"', 'if true; then\n  echo a\necho "a\nb"\nfi'],
  ['shell normale', 'sh', 'if true; then\n  echo a‸\nfi', 'echo b\necho c', 'if true; then\n  echo a\n  echo b\n  echo c\nfi'],
  ['cursore dentro EOF', 'sh', 'cat <<EOF\n  uno‸\nEOF', 'due', 'cat <<EOF\n  uno\ndue\nEOF'],
  ['modello JavaScript', 'js', 'function f() {‸\n  return 1;\n}', 'const a = `x\ny`;', 'function f() {\nconst a = `x\ny`;\n  return 1;\n}'],
  ['graffa JavaScript', 'js', 'function f() {‸\n  return 1;\n}', 'let a = v[1];', 'function f() {\n  let a = v[1];\n  return 1;\n}'],
  ['YAML sotto una chiave', 'yaml', 'a:\n  b: 1\nc:‸', 'd: 2', 'a:\n  b: 1\nc:\n  d: 2'],
  ['YAML nella voce', 'yaml', '- name: x‸\n- name: y', 'stato: ok', '- name: x\n  stato: ok\n- name: y'],
  ['YAML altra voce', 'yaml', '- name: x\n  stato: ok‸', '- name: z', '- name: x\n  stato: ok\n- name: z'],
  ['Makefile', 'makefile', 'all:‸', 'gcc a.c', 'all:\n\tgcc a.c'],
  ['blocco vuoto', 'py', '‸', '    x = 1\n    y = 2', '    x = 1\n    y = 2'],
];
const V = 'let a = v[1];';
// Vista Markdown: [nome, documento, risposta, documento atteso; null = intatto]
const md = [
  ['blocco sulla riga della voce', '1. ' + F + 'js\n   let z;‸\n   ' + F + '\n2. due', V, '1. ' + F + 'js\n   let z;\n   ' + V + '\n   ' + F + '\n2. due'],
  ['voce, riga vuota', '1. ' + F + 'js\n   let z;\n‸\n   let y;\n   ' + F, V, '1. ' + F + 'js\n   let z;\n   ' + V + '\n   let y;\n   ' + F],
  ['quattro spazi', 'Testo\n\n    let z;‸\n\nFine', V, 'Testo\n\n    let z;\n    ' + V + '\n\nFine'],
  ['quattro spazi, riga vuota in mezzo', 'Testo\n\n    let z;\n‸\n    let y;\n\nFine', V, 'Testo\n\n    let z;\n    ' + V + '\n    let y;\n\nFine'],
  ['quattro spazi in una voce', '1.     let z;‸', V, '1.     let z;\n       ' + V],
  ['finta chiusura', '~~~js\n~~~letterale\nlet z;‸\n~~~', V, '~~~js\n~~~letterale\nlet z;\n' + V + '\n~~~'],
  ['delimitatore nel codice', F + 'md\nuno‸\n' + F, F + F + '\n' + F + 'js\nx\n' + F + '\n' + F + F, null],
  ['riga che apre', F + 'js‸\nlet z;\n' + F, V, F + 'js\n' + V + '\nlet z;\n' + F],
  ['riga che apre, vuoto', F + 'py‸\n' + F, P, F + 'py\n' + P + '\n' + F],
  ['riga che chiude', F + 'js\nlet z;\n‸' + F + '\n\nFine', 'testo', F + 'js\nlet z;\n' + F + '\n\ntesto\n\nFine'],
  ['dopo il blocco', F + 'js\nlet z;\n' + F + '\n‸', 'testo [1]', F + 'js\nlet z;\n' + F + '\n\ntesto'],
  ['dopo quattro spazi', 'Testo\n\n    let z;\n\n‸', 'testo [1]', 'Testo\n\n    let z;\n\ntesto'],
  ['citazione', '> ' + F + 'sh\n> > a.txt‸\n> ' + F, 'echo a\n\necho b', '> ' + F + 'sh\n> > a.txt\n> echo a\n>\n> echo b\n> ' + F],
  ['Python in nota', '!!! note\n    ' + F + 'py\n    if True:‸\n    ' + F, P, '!!! note\n    ' + F + 'py\n    if True:\n        ' + P + '\n    ' + F],
  ['tabulazioni', F + 'py\ndef f():\n\tif True:‸\n' + F, P, F + 'py\ndef f():\n\tif True:\n\t\t' + P + '\n' + F],
  ['frontespizio', '---\ntitle: x\n---\n\n' + F + 'js\nlet z;‸\n' + F, V, '---\ntitle: x\n---\n\n' + F + 'js\nlet z;\n' + V + '\n' + F],
  ['selezione', F + 'js\nlet z = «1»;\n' + F, '2', F + 'js\nlet z = 2;\n' + F],
];
async function verifica({ code, md, F }) {
  const sleep = ms => new Promise(done => setTimeout(done, ms)), out = [];
  document.querySelectorAll('dialog[open]').forEach(dialog => dialog.close());
  const turn = text => ({ id: 1, text, sources: [{ n: 1, doc: 'd', text: '', path: 'x' }], phase: 'done', question: 'q' });
  const spots = text => { const one = text.search(/[‸«]/), two = text.indexOf('»'); return [text.replace(/[‸«»]/g, ''), one, two < 0 ? one : two - 1]; };
  let copied = '';
  Object.defineProperty(navigator, 'clipboard', { value: { async writeText(text) { copied = text; } } });
  const refused = () => $('toast').dataset.tone === 'warning' && $('toast').querySelector('.toast-text').textContent.startsWith('Non inserito');
  const open = async (text, mode) => { hideToast(); $('toast').dataset.tone = ''; resetDoc(text, 'prova.md'); current = 'prova.md'; await setDocumentMode(mode); await sleep(25); };
  const inSource = async (name, marked, answer, want) => {
    const [doc, from, to] = spots(marked);
    await open(doc, 'source');
    const shift = src.value.indexOf(doc);
    if (shift < 0) return out.push([false, 'MD ' + name, 'documento diverso: ' + src.value]);
    const before = src.value;
    src.focus(); src.setSelectionRange(from + shift, to + shift);
    await qaChatInsert(turn(answer));
    const after = src.value;
    let ok = want === null ? after === before && refused() : after.trimEnd() === want.trimEnd();
    if (want !== null) { document.execCommand('undo'); if (src.value !== before) ok = false; }
    out.push([ok, 'MD ' + name, after]);
  };
  for (const [name, lang, text, answer, want] of code) {
    const wrap = body => F + lang + '\n' + body + '\n' + F;
    await inSource(name, wrap(text), answer, want === null ? null : wrap(want));
    const [body, from, to] = spots(text);
    await open(wrap(body), 'edit');
    const input = ed.querySelector('.code-editor');
    input.hidden = false; input.focus(); input.setSelectionRange(from, to);
    const before = getMarkdown();
    await qaChatInsert(turn(answer));
    const saved = getMarkdown();
    await open(saved, 'edit');
    const again = codeBlockText(ed.querySelector('pre'));
    out.push([want === null ? saved === before : again === want && saved.trim() === wrap(want), 'VIS ' + name, saved, lang, want === null ? null : again]);
  }
  for (const [name, doc, answer, want] of md) await inSource(name, doc, answer, want);
  // Il pulsante dell'avviso copia il codice com'è nella risposta.
  await open(F + 'py\ndef f():\n    pass\n' + F, 'source');
  src.focus(); src.setSelectionRange(23, 23);
  await qaChatInsert(turn('x = """a\nb"""'));
  $('toast').querySelector('.toast-action')?.click(); await sleep(20);
  out.push([copied === 'x = """a\nb"""', 'Copia il codice', copied]);
  toast('Altro'); out.push([!$('toast').querySelector('.toast-action'), 'Il pulsante non resta', '']);
  return out;
}
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ offline: true, reducedMotion: 'reduce' }), errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(pathToFileURL(path.resolve(__dirname, '../Itaca Lite.html')).href);
    const out = await page.evaluate(verifica, { code, md, F });
    for (const [, name, , lang, text] of [...out]) if (text && (lang === 'py' || lang === 'sh')) {
      const run = lang === 'py' ? spawnSync('python3', ['-c', 'import sys;compile(sys.stdin.read(),"x","exec")'], { input: name.includes('blocco vuoto') ? 'if 1:\n' + text : text })
        : spawnSync('bash', ['-n'], { input: text });
      const problem = String(run.stderr).trim();
      if (run.status || problem) out.push([false, 'Non valido: ' + name, problem]);
    }
    const bad = out.filter(([ok]) => !ok);
    for (const [, name, text] of bad) console.log('NO ', name, JSON.stringify(text));
    console.log((bad.length ? 'ERRORI ' + bad.length : 'OK') + ' su ' + out.length, errors.join('\n'));
    if (bad.length || errors.length) process.exitCode = 1;
  } finally { await browser.close(); }
})();
