#!/usr/bin/env python3
"""Incorpora in «Itaca Lite.html» il manuale d'uso (README.md) che l'assistente legge come «Guida di Itaca».

Uso: python3 .itaca-dev/assistente/manuale.py            # aggiorna il blocco nell'HTML
     python3 .itaca-dev/assistente/manuale.py controlla  # esce con errore se il blocco non è aggiornato

Prende README.md fino a «## Versioni» (la storia delle versioni non serve per rispondere su come si usa
Itaca), lo comprime (gzip + Base64, senza data: rieseguirlo dà lo stesso file) e lo mette nello script
#itacaManual, subito dopo la libreria dell'assistente. Va rilanciato a ogni rilascio, dopo aver
aggiornato il README. Si ferma al primo errore senza toccare l'HTML.
"""
import base64, gzip, hashlib, io, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
HTML = ROOT / 'Itaca Lite.html'
README = ROOT / 'README.md'
ANCHOR = b'id="itacaQwenLib"'
PATTERN = rb'<!-- Manuale di Itaca[^\n]*-->\n<script type="application/gzip" id="itacaManual">[^<]*</script>\n'


def fail(message):
    sys.exit('ERRORE: ' + message)


def block():
    text = README.read_text(encoding='utf-8').replace('\r\n', '\n')
    end = text.find('\n## Versioni')
    if end < 0:
        fail('nel README manca «## Versioni»')
    manual = text[:end].rstrip() + '\n'
    if re.search(r'obsidian|panic', manual, re.I):
        fail('il README cita Obsidian o la modalità discreta')
    data = manual.encode('utf-8')
    buffer = io.BytesIO()
    with gzip.GzipFile(fileobj=buffer, mode='wb', compresslevel=9, mtime=0) as packed:
        packed.write(data)
    payload = base64.b64encode(buffer.getvalue())
    digest = hashlib.sha256(data).hexdigest()
    return (b'<!-- Manuale di Itaca per l\'assistente: README.md fino a Versioni; costruito da '
            b'.itaca-dev/assistente/manuale.py; sha256 ' + digest.encode() + b' -->\n'
            b'<script type="application/gzip" id="itacaManual">' + payload + b'</script>\n'), len(data), len(payload)


def main():
    new, size, packed = block()
    html = HTML.read_bytes()
    old = re.search(PATTERN, html)
    if sys.argv[1:] == ['controlla']:
        if not old or old.group(0) != new:
            fail('il manuale nell\'HTML non corrisponde al README: lancia manuale.py')
        print('ok · manuale aggiornato')
        return
    if old:
        html = html[:old.start()] + new + html[old.end():]
    else:
        at = html.find(ANCHOR)
        if at < 0:
            fail('libreria dell\'assistente non trovata: costruire prima build.py')
        end = html.find(b'</script>\n', at)
        if end < 0:
            fail('fine della libreria dell\'assistente non trovata')
        end += len(b'</script>\n')
        html = html[:end] + new + html[end:]
    HTML.write_bytes(html)
    print(f'ok · manuale {size} byte · incorporato {packed} caratteri')


main()
