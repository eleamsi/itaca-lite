#!/usr/bin/env python3
"""Mette in «Itaca Lite.html» il worker della ricerca per significato (E5).

Il worker = bundle di onnxruntime-web 1.31.1 + tokenizers.js (minificato, dal prototipo
«Itaca Lite - Qwen WebGPU - Estratti») + worker-core.js (scritto per Itaca) + licenze.
Nell'HTML sta compresso (gzip + Base64) in <script type="application/gzip" id="itacaE5Worker">.

    python3 build.py                  # sostituisce worker-core.js nel worker già incorporato
    python3 build.py --lib worker.js  # prima volta: libreria dal worker del prototipo già decodificato
    python3 build.py estrai           # scrive worker-completo.js (per leggerlo o provarlo)

Si ferma con un errore se qualcosa non torna (nessun file scritto a metà).
"""
import base64
import gzip
import hashlib
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).resolve().parent
HTML = HERE.parent.parent / 'Itaca Lite.html'
MARK = '/*ITACA-E5-CORE*/'
TAG = re.compile(r'<script type="application/gzip" id="itacaE5Worker">([A-Za-z0-9+/=]*)</script>')
ANCHOR = '<script type="application/gzip" id="zrimoNotices">'


def fail(message):
    sys.exit('ERRORE: ' + message)


def embedded(html):
    found = TAG.search(html)
    return gzip.decompress(base64.b64decode(found.group(1))).decode('utf-8') if found else None


def library(html, lib_path):
    if lib_path:
        code = pathlib.Path(lib_path).read_text(encoding='utf-8')
        cut = code.find('async function Ds(')
        if not code.startswith('(()=>{') or cut < 0:
            fail('il worker del prototipo non ha la forma attesa')
        return code[:cut]
    code = embedded(html)
    if not code or MARK not in code:
        fail('nessun worker E5 nell\'HTML: la prima volta serve --lib')
    return code[:code.index(MARK)]


def build(prefix):
    core = (HERE / 'worker-core.js').read_text(encoding='utf-8')
    licenses = (HERE / 'LICENZE.txt').read_text(encoding='utf-8').replace('*/', '* /')
    return prefix + MARK + '\n' + core + '\n})();\n/*! Licenze del motore incorporato\n\n' + licenses + '\n*/\n'


def main():
    args = sys.argv[1:]
    html = HTML.read_bytes().decode('utf-8')
    if args[:1] == ['estrai']:
        code = embedded(html)
        if not code:
            fail('nessun worker E5 nell\'HTML')
        (HERE / 'worker-completo.js').write_text(code, encoding='utf-8')
        print('scritto worker-completo.js,', len(code), 'caratteri')
        return
    lib_path = args[args.index('--lib') + 1] if '--lib' in args else None
    code = build(library(html, lib_path))
    packed = base64.b64encode(gzip.compress(code.encode('utf-8'), 9, mtime=0)).decode('ascii')
    tag = '<script type="application/gzip" id="itacaE5Worker">' + packed + '</script>'
    note = ('<!-- Ricerca per significato (E5): worker con onnxruntime-web 1.31.1 (MIT) e tokenizers.js '
            '(Apache 2.0), licenze dentro il worker. Sorgente di Itaca in .itaca-dev/e5. sha256 del worker: '
            + hashlib.sha256(code.encode('utf-8')).hexdigest() + ' -->')
    if TAG.search(html):
        start = html.rfind('<!-- Ricerca per significato (E5)', 0, TAG.search(html).start())
        found = TAG.search(html)
        if start < 0 or html[start:found.start()].count('\n') > 1:
            fail('commento del worker E5 non trovato')
        html = html[:start] + note + '\n' + tag + html[found.end():]
    else:
        at = html.find(ANCHOR)
        end = html.find('</script>', at)
        if at < 0 or end < 0:
            fail('punto d\'inserimento non trovato')
        end += len('</script>')
        html = html[:end] + '\n' + note + '\n' + tag + html[end:]
    if html.count('id="itacaE5Worker"') != 1:
        fail('il worker E5 compare più di una volta')
    HTML.write_bytes(html.encode('utf-8'))
    print('worker E5:', len(code), 'caratteri,', len(packed), 'in Base64')


if __name__ == '__main__':
    main()
