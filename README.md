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

Open Settings → Offline status. Once the green Ready checkmark appears, the game is cached for offline play. You can install it from your supported browser's menu. To check for an update, use **Reload latest version** in the offline status dialog while online.

## Development

The versioned HTML file contains the game UI and physics simulation. `index.html` opens the current release, and `sw.js` manages offline assets.

Run the automated tests with Node.js:

```sh
node tests/workshop-v022.cjs
```
