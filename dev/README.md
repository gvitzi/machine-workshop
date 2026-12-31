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

Alpha v0.31 also moves the scene selector, title, mission, status and hints into an optional left pane, toggled by Scene / Hint (Hint on narrow screens), for a taller editor. The Parts header collapses the right pane and any point on its collapsed strip expands it. The two panes avoid covering each other on narrow touch layouts. The Saves action uses a floppy-disk icon.

Alpha v0.32 updates the motor wheel artwork to use the same toothed SVG sprocket as gears, without changing its collision radius, physics or rotation behavior.

Alpha v0.32 also keeps the scene's puzzle hint visible alongside a contextual usage hint for the selected inventory or board item. The item hint clears when the selection clears; transient build instructions remain separate.

The winch now has a separate side cog wheel linked by a shaft to its cable drum. Drive chains snap to the offset sprocket and ropes remain attached to the drum; the original transmission radius, winding speed and saved part IDs are retained.

The fan now has an open front with exposed rotating SVG blades and no grille. Airflow, collision geometry and audio are unchanged.

Run the current Alpha tests with `for t in tests/*v032.cjs; do node "$t" || exit; done`.

Alpha v0.33 automatically checks its own release channel when the Version settings tab opens. The Upgrade button appears only for a confirmed newer version; offline or failed checks are silent. Explicit upgrades reuse the existing confirmation, download and offline-cache update flow.

Run the update checks with `node tests/version-upgrade-v033.cjs`.

Alpha v0.34 adds offline synthesized trampoline, spring and bumper impacts, routed through the existing FX volume and mute settings. Impacts are speed-gated and deduplicated per contact pair. The Pinball playground puzzle includes two pipes, three bumpers, a trampoline, a spring, and a target; add a spring to complete the path.

Domino cascade is a second v0.34 puzzle: a falling marble starts a 16-domino chain with two missing pieces; completing both gaps lets the last domino activate a wired lamp.

Alpha v0.35 hides both Install app buttons unless an unused browser-native installation prompt is available and the app is not already installed. Manual installation instructions and offline preparation remain accessible under Offline status.

The generator now has a compact rectangular housing directly below its drive cog, with the output socket mounted in that housing. The cog anchor follows the artwork, including when rotated; connected cables and belts retain their part IDs.

Toy rockets now have a fuse attachment at their tail. A burning fuse endpoint attached to the rocket launches it when the spark arrives, from either direction. Unlit or cut fuses do not launch rockets.

Pinball playground now uses nine joined spring/trampoline surfaces across the bottom: five springs and four trampolines form a symmetric bowl with steep inward-angled sides and a flat center. The objective is now the high central target, reached by adding a bumper to the existing pinball course.

Alpha v0.36 moves the upper-right pinball bumper above and away from the curved pipe opening so a marble can pass through. The puzzle is still solvable with its existing solution.
