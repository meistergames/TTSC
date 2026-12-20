"""One-off check: do TTSC's past matches on fussball.de have a live ticker?
Writes counts only (no names) to probe.txt."""
import re, sys, urllib.request
sys.path.insert(0, 'tools')
from fussball_import import games, get
out = []
ms = sorted([g for g in games() if g['result']], key=lambda g: g['date'])[-8:]
for g in ms:
    mid = g['fb_id']
    line = [g['date']]
    for name, url in [('page', f'https://www.fussball.de/spiel/-/spiel/{mid}'),
                      ('ticker', f'https://www.fussball.de/ajax.liveticker/-/spiel/{mid}'),
                      ('next', f'https://next.fussball.de/spiel/-/{mid}/liveticker')]:
        try:
            h = get(url).decode('utf-8', 'replace')
            line.append(f"{name}: {len(h)}B ticker-words={len(re.findall(r'(?i)liveticker', h))} minutes={len(re.findall(r'(?i)class=\"[^\"]*(minute|time)[^\"]*\"', h))} live-flag={int(bool(re.search(r'(?i)\\blive\\b', h)))}")
        except Exception as e:
            line.append(f'{name}: error {type(e).__name__} {getattr(e, "code", "")}')
    out.append(' | '.join(line))
open('probe.txt', 'w').write('\n'.join(out) + '\n')
print('\n'.join(out))
