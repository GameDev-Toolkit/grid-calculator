# Grid Calculator

A dependency-free, pixel-perfect square grid calculator. The entire app lives in **`index.html`**: open it directly in a browser or serve it from any static host, including GitHub Pages. No build step, external assets, tracking, or network requests are required.

## Features

- Live canvas preview with pixel rulers, zoom, and fit-to-view.
- Equal square cells with automatic whole-pixel size adjustment and a clear explanation when the target cannot fit exactly.
- Four presets, custom cell and line colors, transparent cells, and an optional outer border. Presets change only the numeric settings; the classic preset preserves the original 100 px target and its one-pixel adjustment to 99 px.
- PNG and SVG downloads at the actual canvas size; copy-ready CSS and shareable grid links.
- Keyboard shortcuts: **R** resets, **F** fits the preview, and **E** exports PNG. Shortcuts are ignored while editing fields.
- Responsive, keyboard-accessible controls and a rotating supply of extremely important pixel jokes.

## The math

The target is a square canvas size in pixels. The calculator uses `cells - 1` internal dividers per axis, plus two extra line slots when an outer border is enabled. It rounds each cell to the nearest whole pixel (at least one pixel) and calculates the actual canvas size from that value. The result is never silently stretched to meet the target.

```text
line slots = cells - 1 + (outer border ? 2 : 0)
cell size  = max(1, round((target size - line slots * thickness) / cells))
actual     = cells * cell size + line slots * thickness
```

Limits are 10–4096 pixels for the target, 1–128 cells per side, and 1–64 pixels for lines. The line thickness and rounded cell size are capped when necessary to keep the actual canvas within 4096 pixels. Rulers and zoom never affect exports.

## Run locally

Open `index.html` directly, or run:

```sh
python3 -m http.server 4173
```

Then visit `http://localhost:4173/`.

## GitHub Pages

The included GitHub Actions workflow tests the project and publishes only `index.html` from `main`. In the repository’s **Settings → Pages → Build and deployment**, select **GitHub Actions** as the source, then merge to `main` or run **Deploy to GitHub Pages** manually. The workflow also runs tests on pull requests without publishing them.

Alternatively, select **Deploy from a branch**, choose `main`, and use the repository root (`/`). GitHub Pages serves `index.html` automatically; no build command is needed.

## Tests

With Node.js 18 or newer:

```sh
npm test
```

The tests use Node’s built-in test runner and have no dependencies.
