// Itaca Lite · ricerca per significato (E5), parte del worker scritta per Itaca.
// Gira in coda al bundle di onnxruntime-web 1.31.1 e tokenizers.js (preso dal prototipo
// «Itaca Lite - Qwen WebGPU - Estratti»): nel bundle G = env di ONNX Runtime, Lt = InferenceSession,
// ee = Tensor, Ms = Tokenizer. build.py mette questo file dopo il segnaposto ITACA-E5-CORE.
//
// Tutto resta nel browser: modello e vettori in IndexedDB «itaca-e5» (store «model» e «vectors»).
// Ogni passaggio ha come chiave l'impronta (SHA-256) di modello + testo del passaggio: un passaggio
// già calcolato, in qualsiasi cartella o versione del documento, non si ricalcola più.
var ItacaE5Lib = { env: G, InferenceSession: Lt, Tensor: ee, Tokenizer: Ms };
(function (lib) {
  'use strict';
  // Identità del calcolo dei vettori. Titoli e tagli entrano già nell'impronta del testo:
  // a parità di modello e testo riusiamo il vettore anche dopo un cambio dei confini.
  const RECIPE = 'itaca-e5|1|query-passage|max224|mean|l2|split600';
  const MAX_TOKENS = 224, BATCH = 8, PIECE = 600, MAX_PER_DOC = 400, MAX_CHUNKS = 40000;
  const IDLE_MS = 10 * 60 * 1000, CACHE_MAX = 40000, MEMORY_MAX = 60000;
  const DB_NAME = 'itaca-e5';
  const NEEDED = ['onnx', 'tokenizer', 'config', 'mjs', 'wasm'];

  let model = null;              // { id, files }
  let engine = null, engineLoading = null, idleTimer = 0;
  const collection = new Map();  // percorso → { chunks: [{ h, s, at, p }] }
  const vectors = new Map();     // impronta → Float32Array
  const pending = new Map();     // impronta → testo del passaggio da calcolare
  let live = new Set(), liveDirty = true;
  let working = false, failure = '', rev = 0, lastPost = 0, total = 0;
  let dbPromise = null, writes = [], writeTimer = 0, writtenSincePrune = 0;
  let queue = Promise.resolve();
  let ownCode = '';               // il codice di questo worker, per gli aiutanti
  const encoder = new TextEncoder();

  const post = message => self.postMessage(message);
  function liveSet() {
    if (!liveDirty) return live;
    live = new Set();
    total = 0;
    for (const doc of collection.values()) for (const chunk of doc.chunks) { live.add(chunk.h); total++; }
    liveDirty = false;
    return live;
  }
  function status() {
    const set = liveSet();
    let ready = 0;
    for (const hash of set) if (vectors.has(hash)) ready++;
    return { event: 'status', docs: collection.size, chunks: total, total: set.size, ready, working,
      loaded: Boolean(engine), loading: Boolean(engineLoading), failure, rev, model: model?.id || '' };
  }
  function report(force = false) {
    const now = Date.now();
    if (!force && now - lastPost < 400) return;
    lastPost = now;
    post(status());
  }

  async function sha(data, size = 32) {
    const digest = await crypto.subtle.digest('SHA-256', typeof data === 'string' ? encoder.encode(data) : data);
    let hex = '';
    for (const byte of new Uint8Array(digest)) hex += byte.toString(16).padStart(2, '0');
    return hex.slice(0, size);
  }

  // ── IndexedDB ──
  function db() {
    return dbPromise ||= new Promise(resolve => {
      let done = false;
      const finish = value => { if (!done) { done = true; resolve(value); } else value?.close?.(); };
      setTimeout(() => finish(null), 4000);
      try {
        const request = indexedDB.open(DB_NAME, 1);
        request.onupgradeneeded = () => {
          request.result.createObjectStore('vectors').createIndex('at', 'at');
          request.result.createObjectStore('model');
        };
        request.onsuccess = () => {
          const base = request.result;
          // «Rimuovi» in Impostazioni cancella il database: si chiude e si riapre la prossima volta.
          base.onversionchange = () => { base.close(); dbPromise = null; };
          finish(base);
        };
        request.onerror = request.onblocked = () => finish(null);
      } catch { finish(null); }
    }).then(base => { if (!base) dbPromise = null; return base; });
  }
  function request(storeName, mode, work) {
    return db().then(base => base && new Promise(resolve => {
      try {
        const transaction = base.transaction(storeName, mode);
        const result = work(transaction.objectStore(storeName));
        transaction.oncomplete = () => resolve(result?.result ?? result ?? true);
        transaction.onerror = transaction.onabort = () => resolve(null);
      } catch { resolve(null); }
    }));
  }
  async function lookup(hashes) {
    if (!hashes.length) return;
    await request('vectors', 'readonly', store => {
      for (const hash of hashes) {
        const get = store.get(hash);
        get.onsuccess = () => { const value = get.result?.v; if (value instanceof Float32Array && value.length) vectors.set(hash, value); };
      }
    });
  }
  function remember(hash, vector) {
    writes.push([hash, vector]);
    if (writes.length >= 64) flushWrites();
    else if (!writeTimer) writeTimer = setTimeout(flushWrites, 2000);
  }
  function flushWrites() {
    clearTimeout(writeTimer);
    writeTimer = 0;
    if (!writes.length) return;
    const batch = writes;
    writes = [];
    const at = Date.now();
    writtenSincePrune += batch.length;
    request('vectors', 'readwrite', store => { for (const [hash, v] of batch) store.put({ v, at }, hash); });
    if (writtenSincePrune > 1000) { writtenSincePrune = 0; prune(); }
  }
  // Al massimo CACHE_MAX passaggi ricordati: escono i più vecchi.
  function prune() {
    request('vectors', 'readwrite', store => {
      const count = store.count();
      count.onsuccess = () => {
        let extra = count.result - CACHE_MAX;
        if (extra <= 0) return;
        const cursor = store.index('at').openKeyCursor();
        cursor.onsuccess = () => {
          const item = cursor.result;
          if (!item || extra <= 0) return;
          store.delete(item.primaryKey);
          extra--;
          item.continue();
        };
      };
    });
  }

  // ── Modello ──
  function pickFiles(list) {
    const files = {};
    const named = name => list.find(file => file.name.toLowerCase() === name);
    files.onnx = named('model_quantized.onnx') || list.find(file => /\.onnx$/i.test(file.name));
    files.tokenizer = named('tokenizer.json');
    files.config = named('tokenizer_config.json');
    files.mjs = named('ort-wasm-simd-threaded.mjs');
    files.wasm = named('ort-wasm-simd-threaded.wasm');
    return files;
  }
  async function identity(files) {
    const parts = [RECIPE];
    for (const key of ['onnx', 'tokenizer', 'config']) parts.push(await sha(await files[key].arrayBuffer(), 64));
    return 'e5-' + await sha(parts.join('|'), 24);
  }
  async function loadEngine(files) {
    const urls = [
      URL.createObjectURL(files.mjs.slice(0, files.mjs.size, 'text/javascript')),
      URL.createObjectURL(files.wasm.slice(0, files.wasm.size, 'application/wasm')),
    ];
    lib.env.wasm.numThreads = 1;
    lib.env.wasm.proxy = false;
    lib.env.wasm.wasmPaths = { mjs: urls[0], wasm: urls[1] };
    try {
      const tokenizer = new lib.Tokenizer(JSON.parse(await files.tokenizer.text()), JSON.parse(await files.config.text()));
      const session = await lib.InferenceSession.create(new Uint8Array(await files.onnx.arrayBuffer()), { executionProviders: ['wasm'] });
      return { tokenizer, session };
    } finally {
      urls.forEach(url => URL.revokeObjectURL(url));
    }
  }
  async function ensureEngine() {
    clearTimeout(idleTimer);
    if (engine) return engine;
    if (!model) throw new Error('Modello E5 non scelto');
    if (!engineLoading) {
      engineLoading = loadEngine(model.files);
      report(true);
    }
    try { engine = await engineLoading; } finally { engineLoading = null; report(true); }
    return engine;
  }
  // Dopo un po' senza ricerche il modello esce dalla memoria (i vettori restano).
  function rest() {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      if (working || !engine) return rest();
      exclusive(async () => {
        const old = engine;
        engine = null;
        try { await old.session.release(); } catch {}
        report(true);
      });
    }, IDLE_MS);
  }
  function exclusive(task) {
    const run = queue.then(task, task);
    queue = run.catch(() => {});
    return run;
  }
  async function embed(texts, ready = null) {
    const { tokenizer, session } = ready || await ensureEngine();
    const ids = texts.map(text => {
      const list = tokenizer.encode(text, { add_special_tokens: true }).ids;
      return list.length > MAX_TOKENS ? [...list.slice(0, MAX_TOKENS - 1), list.at(-1)] : list;
    });
    const width = Math.max(...ids.map(list => list.length)), shape = [ids.length, width];
    const input = new BigInt64Array(ids.length * width).fill(1n), mask = new BigInt64Array(ids.length * width);
    ids.forEach((list, row) => list.forEach((id, column) => { input[row * width + column] = BigInt(id); mask[row * width + column] = 1n; }));
    const feeds = { input_ids: new lib.Tensor('int64', input, shape), attention_mask: new lib.Tensor('int64', mask, shape) };
    if (session.inputNames.includes('token_type_ids')) feeds.token_type_ids = new lib.Tensor('int64', new BigInt64Array(input.length), shape);
    const output = await session.run(feeds);
    const hidden = output.last_hidden_state ?? Object.values(output)[0], size = hidden.dims[2];
    if (hidden.dims.length !== 3 || !size) throw new Error('Modello E5 non riconosciuto');
    rest();
    // Media dei token veri (non del riempimento), poi lunghezza 1: il prodotto scalare è il coseno.
    return ids.map((list, row) => {
      const vector = new Float32Array(size);
      for (let token = 0; token < list.length; token++) {
        const base = (row * width + token) * size;
        for (let i = 0; i < size; i++) vector[i] += hidden.data[base + i];
      }
      let norm = 0;
      for (let i = 0; i < size; i++) norm += vector[i] * vector[i];
      norm = Math.sqrt(norm) || 1;
      for (let i = 0; i < size; i++) vector[i] /= norm;
      return vector;
    });
  }

  // ── Passaggi ──
  // Preferire un nuovo paragrafo o l'inizio di una procedura. Se un blocco
  // non entra, riprendere anche la coda del pezzo prima, vicino al confine.
  function pieces(text, from, to, breaks) {
    const out = [];
    let start = from, cursor = 0, high = breaks.length;
    while (cursor < high) {
      const mid = (cursor + high) >>> 1;
      if (breaks[mid] <= from) cursor = mid + 1;
      else high = mid;
    }
    while (start < to && /\s/.test(text[start])) start++;
    while (start < to && out.length < MAX_PER_DOC) {
      let end = Math.min(to, start + PIECE), next = end;
      if (end < to) {
        while (cursor < breaks.length && breaks[cursor] <= start) cursor++;
        let boundary = 0;
        for (let i = cursor; i < breaks.length && breaks[i] <= end; i++) {
          const at = breaks[i];
          if (at < start + PIECE * .35) continue;
          if (/^(?:attenzione|nota|avvertenza|importante|eccezione|cautela|non\s|salvo\s)/i.test(text.slice(at, at + 24))) continue;
          boundary = at;
        }
        if (boundary) end = next = boundary;
        else {
          const block = text.slice(start, end);
          const sentences = [...block.matchAll(/[.!?;](?=\s)/g)].map(m => m.index + 1);
          const cut = sentences.at(-1) || 0;
          const space = block.lastIndexOf(' ');
          end = start + (cut > PIECE * .65 ? cut : space > PIECE * .65 ? space : PIECE);
          const previous = sentences.find(at => at >= end - start - 140 && at < end - start - 40);
          const resume = previous || block.lastIndexOf(' ', end - start - 96);
          next = resume > PIECE * .35 ? start + resume : end;
        }
      }
      if (text.slice(start, end).trim()) out.push([start, end]);
      start = next;
      while (start < to && /\s/.test(text[start])) start++;
    }
    return out;
  }
  function chunkDoc(doc) {
    const text = String(doc.text || ''), heads = Array.isArray(doc.heads) ? doc.heads : [], title = String(doc.title || '');
    const sections = [{ s: -1, title: '', from: 0, to: heads.length ? heads[0][0] : text.length }];
    heads.forEach(([at, name, trail], index) => {
      let from = Math.min(text.length, at + String(name || '').length);
      // Gli attributi del titolo («{ #copia }») restano nel testo dell'indice: non fanno parte del passaggio.
      const attrs = /^\s*\{\s*[#.:][^{}]{0,160}\}/.exec(text.slice(from, from + 200));
      if (attrs) from += attrs[0].length;
      sections.push({ s: index, title: trail || String(name || ''), from, to: index + 1 < heads.length ? heads[index + 1][0] : text.length });
    });
    const chunks = [];
    for (const section of sections) {
      const parts = pieces(text, section.from, Math.max(section.from, section.to), doc.breaks || []);
      // Una sezione con il solo titolo conta lo stesso: il titolo spesso dice già tutto.
      if (!parts.length && section.title) parts.push([section.from, section.from]);
      const head = section.title && section.title !== title ? (title ? title + ' › ' : '') + section.title : title;
      for (const [start, end] of parts) {
        if (chunks.length >= MAX_PER_DOC) return chunks;
        chunks.push({ s: section.s, at: start, end, p: 'passage: ' + (head ? head + '\n' : '') + text.slice(start, end).trim() });
      }
    }
    return chunks;
  }

  function takeBatch() {
    const set = liveSet(), batch = [];
    for (const [hash, passage] of pending) {
      pending.delete(hash);
      if (set.has(hash) && !vectors.has(hash)) batch.push([hash, passage]);
      if (batch.length === BATCH) break;
    }
    return batch;
  }
  // Una «corsia»: prende un gruppo di passaggi alla volta finché ce ne sono.
  async function lane(run) {
    while (pending.size && !failure) {
      const batch = takeBatch();
      if (!batch.length) continue;
      let out;
      try {
        out = await run(batch.map(item => item[1]));
      } catch (error) {
        for (const [hash, passage] of batch) pending.set(hash, passage);
        throw error;
      }
      batch.forEach(([hash], index) => { vectors.set(hash, out[index]); remember(hash, out[index]); });
      rev++;
      report();
      // Lascia passare le ricerche e i documenti nuovi tra un gruppo e l'altro.
      await new Promise(resolve => setTimeout(resolve, 0));
    }
  }
  // Aiutanti: per la prima preparazione di molti passaggi, altri worker con il loro modello
  // lavorano insieme a questo (senza SharedArrayBuffer, da file://, ORT usa un solo thread).
  // Solo con abbastanza processori e memoria; si chiudono appena la coda è vuota.
  function helperCount() {
    const cores = navigator.hardwareConcurrency || 2, memory = navigator.deviceMemory || 4;
    return ownCode && pending.size >= 64 ? Math.max(0, Math.min(2, Math.floor(cores / 2) - 1, memory >= 8 ? 2 : memory >= 4 ? 1 : 0)) : 0;
  }
  function helper(files) {
    const url = URL.createObjectURL(new Blob([ownCode], { type: 'text/javascript' }));
    const worker = new Worker(url, { name: 'Itaca E5 (aiutante)' });
    URL.revokeObjectURL(url);
    const calls = new Map();
    let seq = 0;
    worker.onmessage = ({ data }) => {
      const call = calls.get(data?.id);
      if (!call) return;
      calls.delete(data.id);
      data.error !== undefined ? call.reject(new Error(data.error)) : call.resolve(data.res);
    };
    worker.onerror = event => { event.preventDefault?.(); for (const call of calls.values()) call.reject(new Error('aiutante fermo')); calls.clear(); };
    return {
      run: texts => new Promise((resolve, reject) => { const id = ++seq; calls.set(id, { resolve, reject }); worker.postMessage({ id, op: 'embed', args: { texts, files } }); }),
      close: () => worker.terminate(),
    };
  }
  async function kick() {
    if (working || failure || !model || !pending.size) return;
    working = true;
    report(true);
    const helpers = [];
    try {
      for (let count = helperCount(); helpers.length < count;) helpers.push(helper(model.files));
      // Un aiutante che si ferma (memoria) rimette i suoi passaggi in coda e lascia lavorare gli altri.
      await Promise.all([
        lane(texts => exclusive(() => embed(texts))),
        ...helpers.map(item => lane(item.run).catch(() => {})),
      ]);
    } catch (error) {
      failure = error?.message || String(error);
    } finally {
      helpers.forEach(item => item.close());
      working = false;
      flushWrites();
      report(true);
      if (pending.size && !failure) kick();
    }
  }
  function trimMemory() {
    if (vectors.size <= MEMORY_MAX) return;
    const set = liveSet();
    for (const hash of vectors.keys()) if (!set.has(hash)) vectors.delete(hash);
  }

  const ops = {
    // Il codice del worker, per avviare gli aiutanti.
    async code({ text }) {
      ownCode = String(text || '');
      return true;
    },
    // Aiutante: calcola i vettori dei testi ricevuti con i file del modello ricevuti.
    async embed({ texts, files }) {
      if (!model && files) model = { id: '', files };
      return exclusive(() => embed(texts || []));
    },
    // Modello già installato in questo browser (null se manca).
    async open() {
      const record = await request('model', 'readonly', store => store.get('e5'));
      if (!record?.files || NEEDED.some(key => !(record.files[key] instanceof Blob))) return null;
      model = { id: record.id, files: record.files };
      return { id: record.id, bytes: record.bytes, names: record.names, saved: record.saved };
    },
    // File scelti dall'utente: si controlla che ci siano tutti e che il modello funzioni davvero,
    // con un passaggio di prova in un worker nuovo (qui ONNX Runtime può essere già avviato con
    // altri file); solo allora se ne conserva una copia nel browser. Poi Itaca riavvia il motore.
    async install({ list }) {
      const files = pickFiles(list || []);
      const missing = NEEDED.filter(key => !files[key]);
      if (missing.length) return { missing };
      if (!ownCode) return { error: 'motore non pronto' };
      const probe = helper(files);
      try {
        await Promise.race([
          probe.run(['query: prova']),
          new Promise((_, reject) => setTimeout(() => reject(new Error('la prova non finisce')), 120000)),
        ]);
      } catch (error) {
        return { error: error?.message || String(error) };
      } finally {
        probe.close();
      }
      const id = await identity(files);
      const bytes = NEEDED.reduce((sum, key) => sum + files[key].size, 0);
      const names = Object.fromEntries(NEEDED.map(key => [key, files[key].name]));
      const saved = await request('model', 'readwrite', store => store.put({ id, files, bytes, names, saved: Date.now() }, 'e5'));
      if (!saved) return { error: 'il browser non ha spazio per conservare il modello' };
      return { id, bytes, names };
    },
    async reset() {
      collection.clear();
      pending.clear();
      liveDirty = true;
      trimMemory();
      rev++;
      report(true);
      return true;
    },
    async docs({ upsert = [], remove = [] }) {
      if (!model) throw new Error('Modello E5 non scelto');
      for (const path of remove) collection.delete(path);
      const fresh = [];
      for (const doc of upsert) {
        const chunks = chunkDoc(doc);
        const hashes = await Promise.all(chunks.map(chunk => sha(model.id + '\n' + chunk.p)));
        chunks.forEach((chunk, index) => { chunk.h = hashes[index]; });
        collection.set(doc.path, { chunks });
        for (const chunk of chunks) if (!vectors.has(chunk.h)) fresh.push(chunk);
      }
      liveDirty = true;
      if (liveSet().size > MAX_CHUNKS) failure = 'Troppi passaggi in questa cartella (più di ' + MAX_CHUNKS + ')';
      await lookup([...new Set(fresh.map(chunk => chunk.h))]);
      for (const chunk of fresh) if (!vectors.has(chunk.h)) pending.set(chunk.h, chunk.p);
      rev++;
      report(true);
      kick();
      return true;
    },
    // Riprova dopo un errore (per esempio memoria piena): i passaggi mancanti tornano in coda.
    async retry() {
      failure = '';
      for (const doc of collection.values()) for (const chunk of doc.chunks) if (!vectors.has(chunk.h)) pending.set(chunk.h, chunk.p);
      kick();
      return true;
    },
    async query({ text, limit = 80, only = '' }) {
      const [wanted] = await exclusive(() => embed(['query: ' + String(text || '').slice(0, 500)]));
      const hits = [];
      for (const [path, doc] of collection) {
        if (only && path !== only) continue;
        for (const chunk of doc.chunks) {
          const vector = vectors.get(chunk.h);
          if (!vector || vector.length !== wanted.length) continue;
          let score = 0;
          for (let i = 0; i < vector.length; i++) score += vector[i] * wanted[i];
          hits.push({ path, s: chunk.s, at: chunk.at, end: chunk.end, score });
        }
      }
      hits.sort((a, b) => b.score - a.score);
      // Una sezione vota una volta sola nella fusione con le parole. Teniamo il suo passaggio migliore.
      const perDoc = new Map(), out = [];
      for (const hit of hits) {
        const sections = perDoc.get(hit.path) || new Set();
        if (sections.size >= (only ? 4 : 3) || sections.has(hit.s)) continue;
        sections.add(hit.s);
        perDoc.set(hit.path, sections);
        out.push(hit);
        if (out.length >= limit) break;
      }
      const state = status();
      return { hits: out, ready: state.ready, total: state.total, rev };
    },
  };

  self.onmessage = async ({ data }) => {
    const { id, op, args } = data || {};
    try {
      if (!ops[op]) throw new Error('Comando sconosciuto');
      const res = await ops[op](args || {});
      post({ id, res });
    } catch (error) {
      post({ id, error: error?.message || String(error) });
    }
  };
  post({ event: 'ready' });
})(ItacaE5Lib);
