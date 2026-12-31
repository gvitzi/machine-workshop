#!/usr/bin/env python3
"""Embed standalone authoring modules in the current HTML release (no runtime requests)."""
from pathlib import Path
import re
root=Path(__file__).resolve().parents[1]
html=root/'index.html'
s=html.read_text()
items=root/'items'
files=[items/'_shared.js',*sorted(p for p in items.glob('*.js') if not p.name.startswith('_')),items/'_runtime.js']
start='// BEGIN GENERATED ITEM VISUALS'
end='// END GENERATED ITEM VISUALS'
block=start+'\n'+ '\n'.join('// items/'+p.name+'\n'+p.read_text() for p in files)+end
assert s.count(start)==s.count(end)==1
s=s[:s.index(start)]+block+s[s.index(end)+len(end):]
version=re.search(r'<title>Machine Workshop (?:ALPHA )?(v[\d.]+)</title>',s).group(1)
html.write_text(s)
(root/f'machine-workshop-{version}.html').write_text(s)
