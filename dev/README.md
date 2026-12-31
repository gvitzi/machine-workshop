# Machine Workshop Alpha Channel

Alpha v0.30 is based on Stable v0.29 (release channel selector) and adds the SVG artwork migration, isolated to this directory. The root application remains the Stable release.

All artwork is authored in `items/<type>.js`. After editing, run `python3 tools/bundle-visuals.py` from this directory to embed those modules into the two Alpha HTML files. Offline caches and browser-local data are isolated from Stable.

Run from this directory:

```sh
node tests/workshop-v030.cjs
node tests/pwa-v030.cjs
node tests/visuals-v030.cjs
```

Alpha v0.31 adds a wider three-tab Settings dialog (Appearance, Audio, Version) without changing preference storage or installation behavior. The tabs support keyboard arrow, Home and End navigation.
