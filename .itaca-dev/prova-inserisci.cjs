// «Inserisci» della chat: codice intatto, celle di tabella intere, annulla. Documenti sintetici, Chrome offline.
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const b = await chromium.launch({channel:'chrome'});
  const p = await b.newPage({offline:true, reducedMotion:'reduce'});
  const errs=[]; p.on('pageerror', e=>errs.push(e.message));
  await p.goto(pathToFileURL(path.resolve(__dirname, '../Itaca Lite.html')).href);
  const out = await p.evaluate(async () => {
    document.querySelectorAll('dialog[open]').forEach(x=>x.close());
    const sleep = ms => new Promise(r=>setTimeout(r,ms)), res=[];
    const src1=[{n:1,doc:'d',text:'',path:'x'}];
    const T=(text,sources=[])=>({id:1,text,sources,phase:'done',question:'q'});
    const row='| ABCDEF | Side |', tab='| H1 | H2 |\n|---|---|\n'+row+'\n| x | y |';
    const F='```', B='`';
    // Codice: [nome, linguaggio, blocco con ‸, risposta, blocco atteso]
    const PY='    for n in x:\n        print(n)\n    print("fine")', IN='def f():\n    pass', FLAT='for n in x:\n    print(n)\nprint("fine")';
    const codeCases=[
      ['rientro già presente','py',IN+'‸',PY,IN+'\n'+PY],
      ['rientro già presente, delimitato','py',IN+'‸',F+'py\n'+PY+'\n'+F,IN+'\n'+PY],
      ['senza rientro','py',IN+'‸',FLAT,IN+'\n'+PY],
      ['rientro in cima al file','py','x = [1]‸',PY,'x = [1]\n'+FLAT],
      ['dopo i due punti','py','def f():‸',PY,'def f():\n'+PY],
      ['riga vuota rientrata','py','def f():\n    ‸\n    pass',PY,'def f():\n'+PY+'\n    pass'],
      ['riga vuota in una funzione','py',IN+'\n‸\n    y = 1',PY,IN+'\n'+PY+'\n    y = 1'],
      ['tabulazioni','py','def f():\n\tpass‸','\tif a:\n\t\tb\n\tc','def f():\n\tpass\n\tif a:\n\t\tb\n\tc'],
      ['maggiore nel codice','sh','> uscita.txt‸','echo a\necho b','> uscita.txt\necho a\necho b'],
    ];
    // [nome, documento con ‸ = cursore, turno, atteso]
    const srcCases=[
      ['js fence, testo', F+'js\nlet z;‸\n'+F, T('let a = v[1];',src1), d=>d.includes('let a = v[1];')],
      ['js fence, tilde', F+'js\nlet z;‸\n'+F, T('Ecco [1]:\n\n~~~js\nlet a = v[1];\n~~~',src1), d=>d.includes('let a = v[1];')&&!d.includes('Ecco')&&!d.includes('~~~')],
      ['prosa, citazioni via', 'Ciao‸', T('Uno [1]. Due '+B+'v[1]'+B+' [1, 1].\n\n~~~js\nv[1]\n~~~',src1), d=>d.includes('Uno. Due '+B+'v[1]'+B+'.')&&d.includes('\nv[1]\n')],
      ['libera senza fonti', 'Ciao‸', T('let a = v[1];'), d=>d.includes('v[1]')],
      ['cella a metà', tab.replace('ABC','ABC‸'), T('parola'), d=>d===tab.replace('ABCDEF','ABC parola DEF')],
      ['cella, grassetto', tab.replace('ABC','ABC‸'), T('**parola** [1]',src1), d=>d===tab.replace('ABCDEF','ABC parola DEF')],
      ['cella, barra', tab.replace('Side','Side‸'), T('a|b'), d=>d===tab.replace('Side','Side a\\|b')],
      ['cella vuota', tab.replace('| x |','|‸  |'), T('parola'), d=>/\| x? ?parola +\|/.test(d)&&d.split('\n').length===4],
      ['prima della riga', tab.replace('| ABC','‸| ABC'), T('parola'), d=>d===tab.replace('ABCDEF','parola ABCDEF')],
      ['dopo la riga', tab.replace('Side |','Side |‸'), T('parola'), d=>d===tab.replace('Side','Side parola')],
      ['intestazione', tab.replace('H1','H1‸'), T('parola'), d=>d===tab.replace('H1','H1 parola')],
      ['righe separatrici', tab.replace('|---|---|','|--‸-|---|'), T('parola'), d=>d===tab+'\n\nparola'],
      ['elenco sotto', tab.replace('ABC','ABC‸')+'\n\nFine', T('- a\n- b'), d=>d===tab+'\n\n- a\n- b\n\nFine'],
      ['due paragrafi', tab.replace('ABC','ABC‸'), T('a\n\nb'), d=>d===tab+'\n\na\n\nb'],
      ['senza barre esterne', 'A | B\n--- | ---\nABC‸DEF | y', T('parola'), d=>d==='A | B\n--- | ---\nABC parola DEF | y'],
      ['in citazione', tab.replace('ABC','ABC‸').replace(/^/gm,'> '), T('- a\n- b'), d=>d===tab.replace(/^/gm,'> ')+'\n>\n> - a\n> - b'],
      ['in nota', '!!! note\n'+tab.replace('ABC','ABC‸').replace(/^/gm,'    '), T('parola'), d=>d.includes('    | ABC parola DEF | Side |')],
      ['barra protetta', tab.replace('ABCDEF','AB\\‸|CD'), T('parola'), d=>d===tab.replace('ABCDEF','AB\\| parola CD')],
      ['tabella HTML', '<table>\n<tr><td>AB‸C</td></tr>\n</table>\n\nFine', T('parola'), d=>d==='<table>\n<tr><td>ABC</td></tr>\n</table>\n\nparola\n\nFine'],
      ['testo con barra, non tabella', 'uno | due‸', T('parola'), d=>d==='uno | due\n\nparola'],
      ['elenco normale', '- uno‸\n- due', T('- tre'), d=>d==='- uno\n- tre\n- due'],
      ['nota normale', '!!! note\n    uno‸', T('tre'), d=>d==='!!! note\n    uno\n\n    tre'],
      ...codeCases.map(([name,lang,code,answer,want])=>[name,F+lang+'\n'+code+'\n'+F,T(answer,src1),d=>d===F+lang+'\n'+want+'\n'+F]),
      ['codice in citazione','> '+F+'py\n>     pass‸\n> '+F,T(F+'py\nif a:\n    b\n\nc\n'+F),d=>d==='> '+F+'py\n>     pass\n>     if a:\n>         b\n>\n>     c\n> '+F],
      ['codice in nota','!!! note\n    '+F+'py\n        pass‸\n    '+F,T(PY),d=>d==='!!! note\n    '+F+'py\n        pass\n        for n in x:\n            print(n)\n        print("fine")\n    '+F],
    ];
    for (const [name,doc,turn,ok] of srcCases) {
      resetDoc(doc.replace('‸',''),'prova.md'); current='prova.md';
      await setDocumentMode('source'); await sleep(30);
      const before=src.value, off=before.length-doc.replace('‸','').trimEnd().length;
      const at=before.indexOf(doc.replace('‸','').slice(0,10))+doc.indexOf('‸');
      src.focus(); src.setSelectionRange(at,at);
      await qaChatInsert(turn);
      const after=src.value.trimEnd(); src.focus(); document.execCommand('undo');
      res.push([ok(after)&&src.value===before,'MD '+name, ok(after)?(src.value===before?'':'annulla'):after]);
    }
    const vis=async(name,doc,find,at,turn,ok)=>{
      resetDoc(doc,'prova.md'); current='prova.md'; await setDocumentMode('edit'); await sleep(60);
      if(find==='code'){ const c=ed.querySelector('.code-editor')||(ed.querySelector('pre').click(),await sleep(100),ed.querySelector('.code-editor')); c.hidden=false;c.focus(); c.setSelectionRange(at,at); }
      else { const w=document.createTreeWalker(ed,4); let n; while((n=w.nextNode())&&!n.data.includes(find)); ed.focus(); getSelection().collapse(n,n.data.indexOf(find)+at); await sleep(40); }
      const before=getMarkdown(); await qaChatInsert(turn); await sleep(40);
      const d=getMarkdown().trimEnd(); res.push([ok(d),'VIS '+name,ok(d)?'':d]);
      if(find!=='code'){ undoEdit?.(); await sleep(60); if(getMarkdown()!==before) res.push([false,'VIS annulla '+name,getMarkdown()]); }
    };
    window.undoEdit ??= () => { const e=new KeyboardEvent('keydown',{key:'z',code:'KeyZ',metaKey:true,ctrlKey:false,bubbles:true,cancelable:true}); ed.dispatchEvent(e); };
    await vis('grassetto in cella',tab,'ABCDEF',3,T('**parola** e '+B+'v[1]'+B),d=>d.includes('| ABC parola e v[1] DEF |')||d.includes('| ABC parola e v\\[1\\] DEF |'));
    await vis('elenco in cella',tab,'ABCDEF',3,T('- a\n- b'),d=>d.includes('| ABCDEF | Side |')&&/\n\n- a\n- b$/.test(d));
    for (const [name,lang,code,answer,want] of codeCases) await vis(name,F+lang+'\n'+code.replace('‸','')+'\n'+F,'code',code.indexOf('‸'),T(answer,src1),d=>d===F+lang+'\n'+want+'\n'+F);
    // Selezione dall'inizio della riga, rientro compreso.
    resetDoc(F+'py\n'+IN+'\n'+F,'prova.md'); current='prova.md'; await setDocumentMode('edit'); await sleep(60);
    const box1=ed.querySelector('.code-editor'); box1.hidden=false; box1.focus(); box1.setSelectionRange(9,17); await qaChatInsert(T(PY));
    res.push([getMarkdown().trim()===F+'py\ndef f():\n'+PY+'\n'+F,'VIS selezione',getMarkdown()]);
    await vis('codice testo',F+'js\nlet z;\n'+F,'code',6,T('let a = v[1];',src1),d=>d.includes('let z;\nlet a = v[1];'));
    await vis('codice tilde',F+'js\nlet z;\n'+F,'code',6,T('Ecco [1]\n\n~~~js\nlet a = v[1];\n~~~',src1),d=>d.includes('let z;\nlet a = v[1];\n'+F));
    await vis('paragrafo',"Ciao mondo",'Ciao',4,T('**x** [1].',src1),d=>d==='Ciao mondo\n\n**x**.');
    // chat: tilde come codice, senza finte citazioni
    const cited=new Set(), box=document.createElement('div'); box.append(qaChatFormat(T('Vedi [1].\n\n~~~js\nv[1]\n~~~',src1),cited));
    res.push([box.querySelector('.ac-code code')?.textContent==='v[1]'&&box.querySelectorAll('.asst-cite').length===1,'CHAT tilde',box.innerHTML.slice(0,200)]);
    // Dal modello al documento: il rientro della prima riga arriva fin qui, in chat e in «Scrivi con l’assistente».
    settings.assistant=true; document.documentElement.classList.add('asst-on');
    qaState().engine={ async tokenize(){return [1];}, async createCompletion(r){ await sleep(20); for(const t of ['\n   ',' for n in x:\n','        print(n)\n','    print("fine")']) r.onData({choices:[{text:t}]}); } };
    const openCode=async()=>{ resetDoc(F+'py\n'+IN+'\n'+F,'prova.md'); current='prova.md'; await setDocumentMode('edit'); await sleep(60); const c=ed.querySelector('.code-editor'); c.hidden=false; c.focus(); c.setSelectionRange(17,17); };
    const done=F+'py\n'+IN+'\n'+PY+'\n'+F, until=async fn=>{ for(let i=0;i<150&&!fn();i++) await sleep(40); };
    await openCode(); const spot=answerCodeSpot();
    await qaChatAsk('Scrivi un ciclo',{scope:'free'}); answerCode=spot;
    await qaChatInsert(qaChat.turns.at(-1));
    res.push([getMarkdown().trim()===done,'FLUSSO chat',getMarkdown()+qaChat.turns.at(-1).error]);
    await openCode(); qaMakeOpen('free'); const make=qaWriteState; make.instruction='Un ciclo'; await qaWriteRun(make);
    qaWriteApply(make,true); await sleep(40);
    res.push([getMarkdown().trim()===done,'FLUSSO scrivi',getMarkdown()+make.error]);
    const code=T('Vedi [1].\n\n'+F+'js\nv[0]\n'+F,src1);
    res.push([qaProse(code.text).includes('[1]')&&!qaProse(code.text).includes('[0]'),'CHAT citazioni contate senza codice','']);
    return res;
  });
  for (const [ok,n,x] of out) console.log(ok?'ok ':'NO ',n,x?JSON.stringify(x):'');
  await b.close();
  if (errs.length || out.some(([ok]) => !ok)) { console.error(errs); process.exitCode = 1; }
})();
