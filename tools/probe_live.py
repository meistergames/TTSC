"""One-off: how fussball.de shows the venue of an upcoming match (no names)."""
import re, sys
sys.path.insert(0, 'tools')
from fussball_import import games, get
g = sorted([g for g in games() if not g['result']], key=lambda g: g['date'])[:2]
out = []
for x in g:
    h = get(f'https://www.fussball.de/spiel/-/spiel/{x["fb_id"]}').decode('utf-8', 'replace')
    for m in re.finditer(r'(?i)(location|spielst|sportplatz|venue)', h):
        out.append(f"{x['date']} @{m.start()}: " + re.sub(r'\s+', ' ', h[max(0, m.start() - 150): m.start() + 250]))
        if len(out) > 12: break
open('probe.txt', 'w').write('\n'.join(out) + '\n')
