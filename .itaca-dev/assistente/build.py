#!/usr/bin/env python3
"""Incorpora in «Itaca Lite.html» la libreria wllama dell'assistente (Qwen).

Uso: python3 .itaca-dev/assistente/build.py [--lib percorso/index.js]

Prende esm/index.js di @wllama/wllama 4.1.0 (da jsDelivr, oppure il file indicato con --lib),
controlla che sia proprio quello pubblicato (impronta SHA-256), applica l'unica modifica che serve
(il worker interno diventa «classico»: da file:// Chrome non avvia i worker «module» da Blob),
lo comprime (gzip + Base64) e lo mette nello script #itacaQwenLib, subito dopo il worker di E5.
Rieseguirlo dà lo stesso file (gzip senza data). Il wasm del motore (wllama.wasm, ~10 MB) NON
entra nell'HTML: si scarica da Itaca con «Scarica…» (impronta fissata nel codice di Itaca).
Si ferma al primo errore senza toccare l'HTML.
"""
import base64, gzip, hashlib, io, re, sys, urllib.request
from pathlib import Path

VERSION = '4.1.0'
URL = f'https://cdn.jsdelivr.net/npm/@wllama/wllama@{VERSION}/esm/index.js'
SHA256 = '39fe66c525981b00933f01f2d974cca051fd408cac27cf00720f8daf0421ac39'
PATCH = ('return new Worker(workerURL, { type: "module" });', 'return new Worker(workerURL);')
HTML = Path(__file__).resolve().parents[2] / 'Itaca Lite.html'
ANCHOR = b'id="itacaE5Worker"'


def fail(message):
    sys.exit('ERRORE: ' + message)


def library():
    if '--lib' in sys.argv:
        data = Path(sys.argv[sys.argv.index('--lib') + 1]).read_bytes()
    else:
        with urllib.request.urlopen(URL, timeout=60) as response:
            data = response.read()
    if hashlib.sha256(data).hexdigest() != SHA256:
        fail('index.js non è quello pubblicato di wllama ' + VERSION)
    text = data.decode('utf-8')
    if text.count(PATCH[0]) != 1:
        fail('modifica del worker non applicabile')
    return text.replace(PATCH[0], PATCH[1]).encode('utf-8')


def main():
    code = library()
    buffer = io.BytesIO()
    with gzip.GzipFile(fileobj=buffer, mode='wb', compresslevel=9, mtime=0) as packed:
        packed.write(code)
    payload = base64.b64encode(buffer.getvalue())
    digest = hashlib.sha256(code).hexdigest()
    html = HTML.read_bytes()
    block = (b'<!-- Assistente (Qwen): libreria wllama ' + VERSION.encode() + b' (MIT), worker classico; '
             b'sorgente e costruzione in .itaca-dev/assistente; sha256 ' + digest.encode() + b' -->\n'
             b'<script type="application/gzip" id="itacaQwenLib">' + payload + b'</script>\n')
    old = re.search(rb'<!-- Assistente \(Qwen\)[^\n]*-->\n<script type="application/gzip" id="itacaQwenLib">[^<]*</script>\n', html)
    if old:
        html = html[:old.start()] + block + html[old.end():]
    else:
        at = html.find(ANCHOR)
        if at < 0:
            fail('worker di E5 non trovato: costruire prima .itaca-dev/e5/build.py')
        end = html.find(b'</script>\n', at)
        if end < 0:
            fail('fine dello script di E5 non trovata')
        end += len(b'</script>\n')
        html = html[:end] + block + html[end:]
    HTML.write_bytes(html)
    print(f'ok · libreria {len(code)} byte · incorporata {len(payload)} caratteri · sha256 {digest}')


main()
