"""One-off check of fussball.de ticker JSON (no names): team ids, scores, type ids, kickoff fields."""
import json, sys
sys.path.insert(0, 'tools')
from fussball_import import games, get
out = []
for g in sorted([g for g in games() if g['result']], key=lambda g: g['date'])[-4:]:
    j = json.loads(get(f'https://www.fussball.de/ajax.liveticker/-/spiel/{g["fb_id"]}').decode('utf-8', 'replace') or 'null')
    if not j: out.append(f"== {g['date']} empty"); continue
    ht, gt = (j.get('home_team') or {}).get('id'), (j.get('guest_team') or {}).get('id')
    out.append(f"== {g['date']} home={g['home']} result(us:them)={g['result']} top-level: " + json.dumps({k: v for k, v in j.items() if not isinstance(v, (dict, list)) and k not in ('copyright',)}))
    out.append('home_team keys: ' + ','.join(k for k in (j.get('home_team') or {}) if k != 'members') + ' | ' + json.dumps({k: v for k, v in (j.get('home_team') or {}).items() if k in ('id', 'club_id', 'goals', 'score')}))
    for e in j.get('events', []):
        out.append('  ' + json.dumps({'type': e.get('type_id'), 'sec': e.get('section_type_id'), 'min': e.get('minute'), 'add': e.get('minute_additional'), 'team': 'home' if e.get('team_id') == ht else 'guest' if e.get('team_id') == gt else e.get('team_id'), 'score': e.get('score'), 'has_desc': bool(e.get('description')), 'has_comment': bool(e.get('comment'))}))
open('probe.txt', 'w').write('\n'.join(out) + '\n')
