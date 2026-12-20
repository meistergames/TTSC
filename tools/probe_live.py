"""One-off check: what is in TTSC's match tickers on fussball.de? Counts only, no names."""
import re, sys, collections
sys.path.insert(0, 'tools')
from fussball_import import games, get
out = []
ms = sorted([g for g in games() if g['result']], key=lambda g: g['date'])[-4:]
for g in ms:
    mid = g['fb_id']
    h = get(f'https://www.fussball.de/ajax.liveticker/-/spiel/{mid}').decode('utf-8', 'replace')
    cls = collections.Counter(c for cs in re.findall(r'class="([^"]+)"', h) for c in cs.split())
    out.append(f"== {g['date']} {len(h)}B")
    out.append('classes: ' + ', '.join(f'{k}:{v}' for k, v in cls.most_common(40)))
    # visible words around the ticker (German UI words only, digits masked, capitalised words that may be names dropped)
    txt = re.sub(r'<script.*?</script>|<style.*?</style>', ' ', h, flags=re.S)
    txt = re.sub(r'<[^>]+>', ' ', txt)
    words = collections.Counter(w for w in re.findall(r'[A-Za-zÄÖÜäöüß\-]{3,}', txt) if w.lower() in {
        'liveticker','ticker','tor','gelbe','rote','karte','wechsel','anpfiff','abpfiff','halbzeit','spielbeginn','spielende','minute','eckball','ecke','elfmeter','getickert','tickern','kommentar','torschuss','foul','abseits','live','noch','kein','keine','vorhanden','verfügbar'})
    out.append('words: ' + ', '.join(f'{k}:{v}' for k, v in words.most_common()))
    mins = re.findall(r'(\d{1,3})\s*(?:\'|&#39;|’)', txt)
    out.append(f'minute marks: {len(mins)}')
open('probe.txt', 'w').write('\n'.join(out) + '\n')
