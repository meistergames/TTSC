"""One-off check of fussball.de ticker JSON: keys, event types, minutes, timestamps. No names."""
import json, re, sys
sys.path.insert(0, 'tools')
from fussball_import import games, get
out = []
ms = sorted([g for g in games() if g['result']], key=lambda g: g['date'])[-3:]
def walk(o, path, keys):
    if isinstance(o, dict):
        for k, v in o.items(): keys.add(path + '.' + k); walk(v, path + '.' + k, keys)
    elif isinstance(o, list):
        for v in o[:50]: walk(v, path + '[]', keys)
for g in ms:
    h = get(f'https://www.fussball.de/ajax.liveticker/-/spiel/{g["fb_id"]}').decode('utf-8', 'replace')
    out.append(f"== {g['date']} {g['time']} result(us:them)={g['result']} start={h[:40]!r}")
    try: j = json.loads(h)
    except Exception as e:
        m = re.search(r'[\[{].*[\]}]', h, re.S); j = json.loads(m.group(0)) if m else None
    if j is None: out.append('not json'); continue
    keys = set(); walk(j, '', keys); out.append('keys: ' + ' '.join(sorted(keys))[:1500])
    # find the list of events and print safe fields
    def lists(o):
        if isinstance(o, list) and o and isinstance(o[0], dict): yield o
        if isinstance(o, dict):
            for v in o.values(): yield from lists(v)
        if isinstance(o, list):
            for v in o: yield from lists(v)
    for L in lists(j):
        if len(L) < 3: continue
        safe = []
        for e in L[:40]:
            safe.append({k: v for k, v in e.items() if isinstance(v, (int, float, bool)) or (isinstance(v, str) and (re.fullmatch(r'[\d:\-T\.+Z ]{4,}', v) or k.lower() in ('type','action','typ','eventtype','kind','icon','category')))})
        out.append(f'list({len(L)}): ' + json.dumps(safe)[:2500])
open('probe.txt', 'w').write('\n'.join(out) + '\n')
