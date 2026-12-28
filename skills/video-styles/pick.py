#!/usr/bin/env python3
"""pick.py <topic> [recent ids...] : the three styles that fit best, skipping ones used lately. No topic: list them all."""
import json, os, sys
d = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'styles.json')))
if len(sys.argv) < 2 or sys.argv[1] not in d['topics']:
    print('topics:', *[f'  {k}: {v}' for k, v in d['topics'].items()], sep='\n'); sys.exit(0 if len(sys.argv) < 2 else 1)
topic, recent = sys.argv[1], set(sys.argv[2:])
if bad := recent - {s['id'] for s in d['styles']}: sys.exit(f"no such style: {', '.join(bad)}. Styles: {', '.join(s['id'] for s in d['styles'])}")
fit = sorted((s for s in d['styles'] if topic in s['fits'] and s['build'] != 'none' and s['id'] not in recent), key=lambda s: s['fits'].index(topic))
top, seen = [], set()                       # best fit first, but not three looks of the same kind
for s in fit:
    if s['build'] not in seen or len(fit) - fit.index(s) <= 3 - len(top): top.append(s); seen.add(s['build'])
    if len(top) == 3: break
for s in fit:
    if len(top) < 3 and s not in top: top.append(s)
for s in top: print(f"{s['id']}: {s['name']}. {s['line']} Story: {s['story']} Not for: {s['avoid']}.")
