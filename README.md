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

Open Settings → Version → Offline status. Once the green Ready checkmark appears, the game is cached for offline play. Use Settings → Version → Install app to install it in a supported browser. If no native prompt is available, the button opens platform-specific instructions. To check for an update, use **Reload latest version** in the offline status dialog while online.

## Development

The versioned HTML file contains the game UI and physics simulation. `index.html` is an identical copy of the current release (including its canonical version link), so the PWA start URL serves the game without redirecting. For each release, update both HTML files and `sw.js`, which manages offline assets.

Run the automated tests with Node.js:

```sh
node tests/workshop-v034.cjs
node tests/pwa-v034.cjs
```

### Release channels

In Settings → Version → Release channel, switch between Stable (recommended) and Alpha/testing. Alpha has a separate installation, offline cache and saved machines. Use the save export/import feature to transfer builds between channels. Switching requires an internet connection; if Alpha has not been deployed, the current Stable game stays open.

### SVG item artwork

Stable v0.30 promotes the 48 SVG item visual modules from Alpha v0.30. The Stable browser save keys and schema are unchanged. Edit the source modules in `items/<type>.js` and run `python3 tools/bundle-visuals.py` to regenerate both current HTML entry points. SVG is bundled into the game and does not introduce any offline network dependencies.

Run `node tests/visuals-v031.cjs` and `node tests/release-channels.cjs` for visual and channel checks.

### Stable v0.31

Promotes Alpha v0.31: wider Settings with Appearance, Audio and Version tabs; an optional left Scene / Hint pane; click-to-expand collapsed Parts pane; and a floppy-disk Saves icon. Existing stable saves, preferences, installation identity and offline support are retained.

Run `node tests/settings-tabs-v031.cjs` and `node tests/scene-panes-v031.cjs` for UI behavior checks.

### Stable v0.32

Promotes Alpha v0.32: toothed motor wheels, contextual item hints alongside scene hints, separate winch sprocket and cable drum, and open-front fans. Stable installation, saves and settings remain separate from Alpha.

Run the current Stable tests with `for t in tests/*v032.cjs; do node "$t" || exit; done`.

### Stable v0.33

Promotes Alpha v0.33: the Version settings tab silently checks for a newer Stable version and shows an Upgrade button only when one exists. Offline or failed checks leave it hidden. Upgrades retain the existing confirmation and offline caching behavior.

Run `node tests/version-upgrade-v033.cjs` for focused update checks.

### Stable v0.34

Adds offline synthesized impact sounds for trampoline, spring and bumper, with existing FX volume and mute controls. New puzzles: Pinball playground (complete a bouncing two-pipe course) and Domino cascade (fill two gaps in a 16-domino chain to switch on a lamp). Existing saves and preferences remain compatible.

Run `node tests/pinball-audio-v034.cjs` and `node tests/domino-cascade-v034.cjs` for focused checks.
