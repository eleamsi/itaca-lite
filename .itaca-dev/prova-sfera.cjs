// Puntini dell'assistente (qaSoul) e volume a barrette (wakeSlider), con risposte simulate.
// NODE_PATH=<cartella con playwright>/node_modules node .itaca-dev/prova-sfera.cjs
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'Itaca Lite.html'));
let failed = 0, passed = 0;
const check = (name, ok, extra = '') => { ok ? passed++ : failed++; if (!ok) console.log('NO  ' + name, JSON.stringify(extra)); };
const soul = page => page.evaluate(() => ({ kind: qaSoul.kind, mood: qaSoul.mood, going: Boolean(qaSoul.frame || qaSoul.wait), views: document.querySelectorAll('.ac-soul > canvas').length, home: qaSoul.canvas?.parentElement?.classList.contains('home'), still: Boolean(document.querySelector('.brand .itaca-logo.is-moored')), dim: qaSoul.dim, wide: qaSoul.canvas?.getBoundingClientRect().width, inked: (() => { const c = qaSoul.canvas; if (!c?.width) return 0; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) n += d[i] > 40; return n; })() }));
const add = (page, phase, extra = {}) => page.evaluate(([phase, extra]) => {
  window.T = { id: ++qaChat.seq, scope: 'free', path: '', root: null, question: 'Prova', phase, sources: [], text: '', since: performance.now(), controller: new AbortController(), ...extra };
  qaChat.turns.push(T); qaChatRender();
}, [phase, extra]);
const turn = (page, change) => page.evaluate(change => { Object.assign(T, change); qaChatPaint(T); qaChatSync(); }, change);

const parts = {
  async ciclo(page) {
    let s = await soul(page); check('saluto', s.kind === 'hello' && s.mood === 'idle' && s.home, s);
    await page.click('#asstInput'); await page.keyboard.type('Ciao'); s = await soul(page); check('ascolta mentre scrivi', s.mood === 'draft', s);
    await page.evaluate(() => { $('asstInput').value = ''; });
    await add(page, 'sources'); await page.waitForTimeout(900); s = await soul(page); check('cerca, accanto alla frase di stato', s.kind === 'wait' && s.mood === 'search' && s.home, s);
    await turn(page, { phase: 'writing' }); s = await soul(page); check('pensa', s.mood === 'think', s);
    await turn(page, { text: 'Ecco la risposta, una parola alla volta.', flowAt: 20 }); await page.waitForTimeout(900); s = await soul(page); check('scrive dall’intestazione', s.kind === 'head' && s.mood === 'write' && s.home, s);
    check('il logo si ferma mentre si muove', s.still, s);
    await turn(page, { phase: 'done' }); await page.waitForFunction(() => !qaSoul.wait && !qaSoul.frame); s = await soul(page); check('torna a riposo e si ferma da sola', s.mood === 'idle' && !s.going && s.inked > 100, s); check('il logo riparte', !s.still, s);
    await add(page, 'writing'); await turn(page, { phase: 'error', error: 'No' }); s = await soul(page); check('sbiadita se non riesce', s.dim === .5, s); check('un solo disegno', s.views === 1 && s.home, s);
    await page.evaluate(() => qaChatClear()); s = await soul(page); check('nuova chat: di nuovo piena', s.kind === 'hello' && s.dim === 1, s);
    // Mai più grande del suo posto, nemmeno per un fotogramma e con la pagina occupata (era il difetto della prima versione).
    await page.evaluate(() => { window.wide = 0; const look = () => { for (const c of document.querySelectorAll('.asst-panel canvas')) wide = Math.max(wide, c.getBoundingClientRect().width); }; new MutationObserver(look).observe($('asstPanel'), { childList: true, subtree: true }); (function each() { look(); requestAnimationFrame(each); })(); });
    for (let k = 0; k < 3; k++) { await add(page, 'writing'); await page.waitForTimeout(250); await page.evaluate(() => { Object.assign(T, { text: 'Breve.', flowAt: 9, phase: 'done' }); qaChatPaint(T); qaChatSync(); const end = performance.now() + 40; while (performance.now() < end); }); await page.waitForTimeout(250); }
    check('mai ingigantita', await page.evaluate(() => wide > 0 && wide <= 160), await page.evaluate(() => wide));
    await page.waitForFunction(() => !qaSoul.wait && !qaSoul.frame); const ink = () => page.evaluate(() => qaSoul.colors.ink), was = await ink();
    await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; }); await page.waitForTimeout(100); check('il tema cambia i colori anche da ferma', await ink() !== was, was);
    await page.evaluate(() => { settings.assistantOrb = false; qaChatRender(); }); s = await soul(page); check('spenta', !s.views, s);
    await add(page, 'writing'); check('spenta: restano le righe di attesa', await page.evaluate(() => document.querySelectorAll('#asstLog .asst-line').length === 2 && !document.querySelector('.ac-wait')));
    await page.evaluate(() => { settings.assistantOrb = true; qaChatRender(); }); await page.evaluate(() => qaChatOpen(false)); await page.waitForTimeout(150); s = await soul(page); check('chat chiusa: si ferma', !s.going && !s.views, s);
  },
  async gesti(page) {
    const go = () => page.evaluate(() => ({ near: qaSoul.near, rings: qaSoul.rings.length, turn: qaSoul.turn, spin: qaSoul.spin, level: qaSoul.level, lookX: qaSoul.lookX }));
    const b = await page.locator('.ac-empty .ac-soul').boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2;
    await page.mouse.move(x - 5, y); await page.mouse.move(x + 8, y + 4, { steps: 4 }); await page.waitForTimeout(300);
    let g = await go(); check('si apre sotto il mouse', g.near > .6, g);
    if (process.argv[2]) await page.screenshot({ path: path.join(process.argv[2], 'gesti.png') });
    await page.mouse.down(); g = await go(); check('il tocco fa un cerchio', g.rings === 1, g);
    await page.mouse.move(x + 40, y, { steps: 4 }); await page.mouse.up(); g = await go(); check('trascinando gira', g.turn > 1 && g.spin > .3, g);
    await page.mouse.move(x, y + 260); await page.waitForTimeout(700); g = await go(); check('si richiude quando il mouse va via', g.near < .1, g);
    await page.waitForFunction(() => !qaSoul.wait && !qaSoul.frame, null, { timeout: 12000 }); check('col mouse fermo sulla chat smette di disegnare', true);
    await page.click('#asstInput'); await page.keyboard.type('Ciao'); g = await go(); check('sussulta a ogni lettera', g.level > .3, g);
  },
  async icona(page) {
    const at = () => page.evaluate(() => { const m = $('asstMini'), b = m.getBoundingClientRect(), p = $('asstPanel').getBoundingClientRect(); return { mini: !m.hidden, panel: !$('asstPanel').hidden, x: b.right, y: b.bottom, px: p.right, py: p.bottom, dot: m.dataset.dot || '', focus: document.activeElement.id, kept: localStorage.getItem('itaca-assistant-mini') }; });
    check('nella barra laterale non c’è «Riduci»', !await page.isVisible('#asstMinimize'));
    await page.evaluate(() => { qaChatSetPlace('float'); });
    const from = await at(); await page.click('#asstMinimize'); await page.waitForTimeout(400); let a = await at(), s = await soul(page);
    check('ridotta: icona viva al posto della chat', a.mini && !a.panel && s.kind === 'mini' && s.home && s.views === 1, [a, s]);
    check('nello stesso angolo', Math.abs(a.x - from.px) < 2 && Math.abs(a.y - from.py) < 2, [from, a]); check('il fuoco passa all’icona', a.focus === 'asstMini', a);
    await page.evaluate(() => { window.T = { id: ++qaChat.seq, scope: 'free', path: '', root: null, question: 'Prova', phase: 'writing', sources: [], text: '', since: performance.now(), controller: new AbortController(), job: true }; qaChat.turns.push(T); qaChatRender(); });
    await page.waitForTimeout(500); s = await soul(page); check('ridotta: mostra che sta pensando', s.kind === 'mini' && s.mood === 'think' && s.going, s);
    await page.waitForTimeout(300); if (process.argv[2]) await page.screenshot({ path: path.join(process.argv[2], 'icona.png') });
    await page.evaluate(() => { Object.assign(T, { phase: 'done', text: 'Fatto.', job: null }); qaChatPaint(T); qaChatRender(); });
    await page.waitForFunction(() => !qaSoul.wait && !qaSoul.frame, null, { timeout: 12000 }); s = await soul(page); check('finito: si ferma', s.mood === 'idle' && s.kind === 'mini', s);
    await page.mouse.move(a.x - 29, a.y - 29); await page.mouse.down(); await page.mouse.move(a.x - 229, a.y - 179, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(60);
    let b = await at(); check('trascinata si sposta e non si apre', b.mini && !b.panel && Math.abs(a.x - b.x - 200) < 3 && Math.abs(a.y - b.y - 150) < 3, [a, b]);
    check('scelta ricordata', b.kept === '1', b);
    await page.setViewportSize({ width: 700, height: 420 }); await page.waitForTimeout(200); b = await at(); check('sempre dentro la finestra', !b.mini || b.x <= 700 && b.y <= 420 && b.x > 58 && b.y > 58, b);
    await page.setViewportSize({ width: 1280, height: 800 }); await page.waitForTimeout(200); b = await at(); check('finestra di nuovo larga: icona ancora lì', b.mini, b);
    await page.focus('#asstMini'); await page.keyboard.press('Enter'); await page.waitForTimeout(250); let c = await at(); check('Invio la riapre, col fuoco sulla domanda', !c.mini && c.panel && c.focus === 'asstInput' && c.kept === null, c);
    await page.click('#asstMinimize'); await page.waitForTimeout(300); await page.click('#asstMini'); c = await at(); check('un clic la riapre', c.panel && !c.mini, c);
    await page.waitForTimeout(250); await page.click('#asstClose'); c = await at(); check('Chiudi non lascia l’icona', !c.mini && !c.panel, c);
    await page.evaluate(() => { qaChatOpen(); qaChatOpen(false, true, true); settings.assistantOrb = false; qaChatDot(); }); c = await at(); s = await soul(page); check('animazione spenta: icona con le stelline', c.mini && !s.views && await page.isVisible('#asstMini > .icon'), s);
    await page.evaluate(() => { settings.assistantOrb = true; qaChatSetPlace('sidebar'); }); c = await at(); check('cambiando posto l’icona sparisce', !c.mini, c);
    await page.evaluate(() => { qaChatSetPlace('float'); qaChatOpen(false, true, true); settings.assistant = true; storeSettings(); });
    await page.reload(); await page.waitForFunction(() => typeof qaSoul !== 'undefined' && typeof resetDoc === 'function'); await page.waitForTimeout(1500);
    c = await at(); s = await soul(page); check('riaprendo Itaca l’icona è ancora lì', c.mini && !c.panel && c.x > 58 && s.kind === 'mini' && s.views === 1, [c, s]);
  },
  async passaggio(page) {
    const now = () => page.evaluate(() => { const g = document.querySelector('.ac-flight')?.getBoundingClientRect(), p = $('asstPanel'), c = qaSoul.canvas.getBoundingClientRect(); return { flying: Boolean(qaMorph.on), ghosts: document.querySelectorAll('.ac-flight').length, g: g && [g.x, g.y, g.width], c: [c.x, c.y, c.width], panel: !p.hidden, mini: !$('asstMini').hidden, left: p.classList.contains('leaving') || p.inert || document.querySelectorAll('.kept').length > 0, moves: p.getAnimations({ subtree: true }).filter(a => a.playState === 'running' && !(a instanceof CSSTransition)).length, seen: qaSoul.canvas.style.opacity }; });
    const clean = s => !s.flying && !s.ghosts && !s.left && s.seen === '' && !s.moves;
    await page.evaluate(() => qaChatSetPlace('float')); await page.waitForTimeout(400);
    check('chat vuota: si legge dall’inizio', await page.evaluate(() => $('asstLog').scrollTop === 0));
    await page.click('#asstMinimize'); await page.waitForTimeout(60); let s = await now();
    check('riducendo il globo vola', s.flying && s.ghosts === 1 && s.mini && !s.panel && s.seen === '0', s);
    await page.waitForTimeout(500); s = await now(); check('arrivato: niente resta in giro', clean(s) && s.mini, s);
    await page.evaluate(() => { window.track = []; const old = qaSoul.canvas.getBoundingClientRect(); track.push([old.x, old.y, old.width]); const look = () => { const g = document.querySelector('.ac-flight')?.getBoundingClientRect(); if (g) track.push([g.x, g.y, g.width]); if (track.length < 200) requestAnimationFrame(look); }; requestAnimationFrame(look); });
    await page.click('#asstMini'); await page.keyboard.type('Ciao'); s = await now();
    check('si scrive già durante il passaggio', await page.evaluate(() => $('asstInput').value === 'Ciao'), s);
    await page.waitForTimeout(550); s = await now(); check('aperta: niente resta in giro', clean(s) && s.panel, s);
    const t = await page.evaluate(() => track), jump = Math.max(...t.slice(2).map((v, i) => Math.hypot(v[0] - t[i + 1][0], v[1] - t[i + 1][1]))), end = t.at(-1);
    check('parte dal globo e arriva al suo posto', t.length > 5 && Math.hypot(t[1][0] - t[0][0], t[1][1] - t[0][1]) < 150 && Math.hypot(end[0] - s.c[0], end[1] - s.c[1]) < 6, [t[0], t[1], end, s.c, jump]);
    check('durante il volo non si ingigantisce', Math.max(...t.map(v => v[2])) <= 160, t.map(v => v[2]));
    await page.click('#asstMinimize'); await page.waitForTimeout(110); const before = await now(); await page.evaluate(() => qaChatOpen()); s = await now();
    check('ripreso a metà: riparte da dov’era', before.g && s.g && Math.hypot(before.g[0] - s.g[0], before.g[1] - s.g[1]) < 90 && s.ghosts === 1, [before, s]);
    await page.waitForTimeout(550); s = await now(); check('dopo l’interruzione è tutto a posto', clean(s) && s.panel && !s.mini, s);
    await page.click('#asstMinimize'); await page.waitForTimeout(60); await page.evaluate(() => qaChatSetPlace('sidebar')); await page.waitForTimeout(500); s = await now(); check('cambiando posto a metà volo', clean(s) && !s.mini, s);
    await page.evaluate(() => { qaChatSetPlace('float'); qaChatOpen(); }); await page.waitForTimeout(400);
    await page.evaluate(() => { settings.assistantOrb = false; qaChatRender(); }); await page.click('#asstMinimize'); await page.waitForTimeout(60); check('senza animazione dell’assistente non vola nulla', await page.evaluate(() => !document.querySelector('.ac-flight'))); await page.waitForTimeout(450);
    await page.evaluate(() => { settings.assistantOrb = true; qaChatDot(); }); await page.emulateMedia({ reducedMotion: 'reduce' }); await page.waitForTimeout(350); await page.click('#asstMini'); s = await now(); check('movimento ridotto: si apre subito', clean(s) && s.panel, s);
  },
  async nuvoletta(page) {
    await page.evaluate(() => {
      qaChatOpen(false);
      const p = ed.querySelector('p'), range = document.createRange(); range.selectNodeContents(p);
      window.S = qaWriteNew({ text: 'Testo di prova', source: { kind: 'blocks', editable: true }, range }, 'pop', 'clear');
      S.phase = 'writing'; S.started = performance.now(); qaPopShow(S);
    });
    await page.waitForTimeout(500); let s = await soul(page); check('nella nuvoletta mentre pensa', s.kind === 'pop' && s.mood === 'think' && s.home, s);
    if (process.argv[2]) await page.screenshot({ path: path.join(process.argv[2], 'nuvoletta.png') });
    await page.evaluate(() => { S.out = 'Testo riscritto.'; S.flowAt = 99; qaPopPaint(); }); await page.waitForTimeout(250); s = await soul(page); check('la proposta la sostituisce', !s.views && !s.going, s);
  },
  async ridotto(page) {
    await page.emulateMedia({ reducedMotion: 'reduce' }); await page.waitForTimeout(200); await add(page, 'writing'); await page.waitForTimeout(150);
    const s = await soul(page); check('movimento ridotto: un disegno e basta', !s.going && s.kind === 'wait' && s.home && s.inked > 100, s);
  },
  async volume(page) {
    await page.evaluate(() => { qaChatOpen(false); audioDock.hidden = false; nowPlaying = { key: 'k', title: 'Radio', live: true, station: { uuid: 'u', name: 'Radio' } }; showVolumeRow(true); });
    const b = await page.locator('.ad-volume').boundingBox(), y = b.y + b.height / 2;
    const now = () => page.evaluate(() => ({ level: audioVolume.level, muted: audioVolume.muted, on: document.querySelectorAll('.audio-dock .wake i.on').length, up: [...document.querySelectorAll('.audio-dock .wake i')].filter(i => i.style.transform).length }));
    await page.mouse.move(b.x + b.width * .9, y); await page.mouse.down(); await page.mouse.move(b.x + b.width * .4, y, { steps: 3 });
    await page.waitForFunction(() => [...document.querySelectorAll('.audio-dock .wake i')].some(i => i.style.transform)); await page.mouse.up();
    let v = await now(); check('trascinare: livello sotto il mouse', Math.abs(v.level - 40) <= 2 && Math.abs(v.on - 10) <= 1, v);
    await page.waitForTimeout(1500); v = await now(); check('la scia si ferma', v.up === 0, v);
    const was = v.level; await page.focus('.ad-volume'); await page.keyboard.press('ArrowRight'); v = await now(); check('freccia: un passo', v.level === was + 1, v);
    await page.keyboard.press('m'); v = await now(); check('muto', v.muted && v.on === 0, v);
    await page.keyboard.press('m'); await page.mouse.wheel(0, -100); await page.waitForTimeout(100); v = await now(); check('rotella: +5', v.level === was + 6, v);
    await page.keyboard.press('Escape'); check('Esc chiude la riga', await page.evaluate(() => dockPart('.ad-volrow').hidden));
  },
};
(async () => {
  const server = http.createServer((q, r) => { r.setHeader('content-type', 'text/html; charset=utf-8'); r.end(html); }).listen(0, '127.0.0.1');
  await new Promise(r => server.once('listening', r));
  const browser = await chromium.launch({ channel: 'chrome' });
  await Promise.all(Object.entries(parts).map(async ([name, run]) => {
    const page = await browser.newPage({ viewport: { width: 1200, height: 760 } }), errors = [];
    page.setDefaultTimeout(6000); page.on('pageerror', e => errors.push(e.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    await page.waitForFunction(() => typeof qaSoul !== 'undefined' && typeof resetDoc === 'function', null, { timeout: 20000 }); await page.waitForTimeout(1200);
    await page.evaluate(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); resetDoc('# Prova\n\nTesto di prova.', 'prova.md'); settings.assistant = true; document.documentElement.classList.add('asst-on'); qaChatPlace(); qaChatOpen(); });
    await page.waitForTimeout(500);
    await run(page).catch(e => check(name + ' interrotta', false, e.message.split('\n')[0]));
    check(name + ': nessun errore', !errors.length, errors);
    await page.close();
  }));
  console.log(`${passed} prove riuscite, ${failed} no`);
  await browser.close(); server.close(); process.exit(failed ? 1 : 0);
})();
