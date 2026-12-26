# Development

## Local checks

Python 3.12 and Node 22 or later are sufficient. The viewer vendors [Three.js r184](vendor/THREE-LICENSE.txt) and needs no JavaScript package installation.

```sh
python -m venv .venv
```

Activate with `.venv\\Scripts\\Activate.ps1` in PowerShell or `source .venv/bin/activate` in a POSIX shell. VS Code Insiders launch profiles support the offline case and the API.

```sh
python -m pip install -r requirements.txt
python -m pytest -q
python -m tradeops verified --graph
python -m uvicorn tradeops.api:app --reload
```

Compare `/replay/break` with `/replay/break?parallel=false`. The read-only API serves fictional cases. The public site only serves static files.

## Architecture viewer

Run `python -m http.server 8080 --bind 127.0.0.1 --directory docs` and open [the viewer](http://127.0.0.1:8080/). The left and right arrow keys change chapters. Space toggles playback. **Depth** toggles perspective motion. **Inspect** opens the relevant section at reading size. **Full diagram** shows the entire original. Reduced-motion mode starts paused.

[flow.mjs](flow.mjs) stores the PNG coordinates at half resolution, timings and Three.js paths. [scene.mjs](scene.mjs) maps the source pixels to independent meshes. The viewer uses a static stage detail if WebGL 2 is unavailable. [player.mjs](player.mjs) controls the six-stage replay. The guided demo illustrates the design and does not call a server.

GitHub embeds a script-free SVG on desktop and a two-column edit on mobile. The export samples Three.js paths, embeds the original PNG and adds animated highlights. The GitHub profile references the same exports. After changing the source or motion, rebuild and check both.

```sh
node tools/export.mjs
node tools/export.mjs --check
node --test tools/scene.test.mjs
```

The [Three.js MIT notice](vendor/THREE-LICENSE.txt) accompanies the local modules. Keep both modules at the same revision.
