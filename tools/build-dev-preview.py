#!/usr/bin/env python3
"""Prepare a separate Alpha/testing GitHub Pages install under dev/."""
from pathlib import Path
import json, shutil, re
root=Path(__file__).resolve().parents[1]
out=root/'dev'
out.mkdir(exist_ok=True)
s=(root/'index.html').read_text()
version=re.search(r'<title>Machine Workshop (v[\d.]+)</title>',s).group(1)
s=(s.replace('data-channel="stable"','data-channel="alpha"',1)
    .replace(f'Machine Workshop {version}</title>',f'Machine Workshop ALPHA {version}</title>')
    .replace('<h1>Machine Workshop</h1>','<h1>Machine Workshop ALPHA</h1>')
    .replace('content="Workshop"','content="Workshop ALPHA"')
    .replace('Install Machine Workshop</h2>','Install Machine Workshop ALPHA</h2>')
    .replace(f'https://gvitzi.github.io/machine-workshop/machine-workshop-{version}.html',f'https://gvitzi.github.io/machine-workshop/dev/machine-workshop-{version}.html')
    .replace("'cw-","'cw-dev-")
    .replace("!navigator.serviceWorker.controller){if(offlineReady)", "!navigator.serviceWorker.controller||navigator.serviceWorker.controller.scriptURL!==new URL('./sw.js',location.href).href){if(offlineReady)"))
(out/'index.html').write_text(s)
(out/f'machine-workshop-{version}.html').write_text(s)
manifest=json.loads((root/'manifest.webmanifest').read_text())
manifest.update(name='Machine Workshop ALPHA',short_name='Workshop Alpha',description='Experimental builds of Machine Workshop.')
(out/'manifest.webmanifest').write_text(json.dumps(manifest,indent=2)+'\n')
(out/'sw.js').write_text((root/'sw.js').read_text().replace('machine-workshop-pwa-','machine-workshop-dev-pwa-'))
for p in root.glob('icon*.png'):shutil.copy2(p,out/p.name)
shutil.copytree(root/'audio',out/'audio',dirs_exist_ok=True)
