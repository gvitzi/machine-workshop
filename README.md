# Machine Workshop

[![Play Machine Workshop](play-game.svg)](https://gvitzi.github.io/machine-workshop/)

**[Play the game in your browser](https://gvitzi.github.io/machine-workshop/)** — no download or account required.

Machine Workshop is an original physics sandbox and puzzle game for curious builders. Connect motors, gears, pulleys, cables, switches, lights and other parts to invent chain reactions and solve challenges.

## Getting started

1. Open the game and choose **Free Build** or a puzzle.
2. Add parts from the inventory. Drag them to move, rotate, or resize supported objects.
3. Connect electrical plugs, mechanical drive belts and cables.
4. Press Play to see your machine in action.

Save and load machines on the same device, or share them with a link. In Settings, you can enable uppercase text for early readers and adjust music and sound effects independently.

### Play offline

Open Settings → Offline status. Once the green Ready checkmark appears, the game is cached for offline play. Use Settings → Install app to install it in a supported browser. If no native prompt is available, the button opens platform-specific instructions. To check for an update, use **Reload latest version** in the offline status dialog while online.

## Development

The versioned HTML file contains the game UI and physics simulation. `index.html` is an identical copy of the current release (including its canonical version link), so the PWA start URL serves the game without redirecting. For each release, update both HTML files and `sw.js`, which manages offline assets.

Run the automated tests with Node.js:

```sh
node tests/workshop-v029.cjs
node tests/pwa-v029.cjs
```

### SVG item visuals

Every item has an authoring module in `items/<type>.js`. Use shared theme tokens and SVG layers, and keep the item's animation in its module's update callback. Coordinates are the existing physics units. The inventory, ghost and placed item all use the same visual renderer. Dynamic cords and interactive connectors remain separate from the item body.

After changing modules, run `python3 tools/bundle-visuals.py` to embed them into both current HTML entry points. There are no runtime SVG requests, so offline play and historical version links remain self-contained. Layer updates do not rebuild SVG markup unless the item's dimensions change.

Additional visual regression checks:

```sh
node tests/visuals-v029.cjs
```

The optional browser integration test is `python3 tests/svg-browser.py` (requires Playwright, Chromium and a local server on port 8768 serving the repository as `/machine-workshop/`).

### Release channels

Settings → Release channel lets users explicitly open Stable or Alpha/testing. Alpha is served under `/dev/`, has a separate PWA identity, cache namespace and local storage keys, and never replaces the Stable offline app. Users may export/import a saved build to transfer it. Switching requires an online availability check; the current channel remains playable if the target has not been deployed.

Generate the Alpha web package with `python3 tools/build-dev-preview.py` after bundling visuals. Deploy only the `dev/` subtree when releasing an Alpha preview; promote the verified development branch separately when releasing Stable.
