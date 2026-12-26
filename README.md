# Pixel-Perfect Grid Calculator

A dependency-free browser tool for calculating, previewing, and exporting pixel-perfect square grids.

[![GitHub Pages workflow](https://github.com/GameDev-Toolkit/pixel-perfect-grid-calculator/actions/workflows/pages.yml/badge.svg)](https://github.com/GameDev-Toolkit/pixel-perfect-grid-calculator/actions/workflows/pages.yml)
[![Version](https://img.shields.io/badge/version-2.0.0-e7a76a?style=for-the-badge)](package.json)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache--2.0-blue?style=for-the-badge)](LICENSE)

Pixel-Perfect Grid Calculator is a static web application for game maps, pixel art, design systems, and layout planning. It keeps every cell square and equal, explains when the requested canvas size must change, and exports the result without uploading data to a server.

[Open the live demo](https://gamedev-toolkit.github.io/pixel-perfect-grid-calculator/) · [View the source](index.html) · [Report an issue](https://github.com/GameDev-Toolkit/pixel-perfect-grid-calculator/issues)

> [!NOTE]
> The entire application is contained in `index.html`. There is no framework, build step, runtime dependency, external asset, analytics code, or backend service.

## Table of Contents

- [Title and Description](#pixel-perfect-grid-calculator)
- [Features](#features)
- [Tech Stack & Architecture](#tech-stack--architecture)
  - [Project Structure](#project-structure)
  - [Key Design Decisions](#key-design-decisions)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
- [Testing](#testing)
- [Deployment](#deployment)
- [Usage](#usage)
  - [Basic Usage](#basic-usage)
- [Configuration](#configuration)
- [License](#license)
- [Contacts & Community Support](#support-the-project)

## Features

- **Equal square cells:** The calculator rounds each cell to a whole pixel and keeps all cells the same size.
- **Automatic size adjustment:** The requested canvas size and actual output size are shown separately, with a visible explanation when they differ.
- **Live canvas preview:** Changes render immediately without a page reload.
- **Pixel rulers:** Optional horizontal and vertical rulers show canvas coordinates; they are preview-only and never exported.
- **Zoom and fit-to-view:** Zoom from 5% to 1600%, or fit the grid to the available preview area.
- **Four presets:** Classic, Pixel art, Game board, and Design grid. Presets change numeric settings and preserve the current appearance settings.
- **Custom colors:** Choose separate six-digit hexadecimal colors for cells and grid lines.
- **Transparent cells:** Export only the grid lines and optional border with transparent cell backgrounds.
- **Optional outer border:** The border uses the selected line thickness and is included in the canvas dimensions.
- **PNG export:** Downloads a raster image at the actual canvas size using the Canvas API.
- **SVG export:** Downloads a scalable, dependency-free SVG with crisp edges and the same geometry as the preview.
- **Copy-ready CSS:** Generates a `.grid` class with repeated linear gradients that reproduce the grid geometry.
- **Shareable URLs:** Encodes grid settings in the URL fragment so a link can restore the same grid without a server.
- **Keyboard shortcuts:** `R` resets, `F` fits the preview, and `E` exports PNG. Shortcuts are ignored while editing fields or when the help dialog is open.
- **Responsive interface:** The controls and preview adapt to desktop, tablet, and mobile widths.
- **Accessible controls:** Labeled inputs, visible focus states, live status messages, reduced-motion support, and a native help dialog with a fallback.
- **Local-only operation:** No uploads, accounts, tracking, cookies, or persistent browser storage are used.
- **Optional grid jokes:** A small footer control cycles through English grid and pixel jokes.

## Tech Stack & Architecture

| Layer | Technology | Purpose |
| --- | --- | --- |
| Application | HTML5, CSS3, vanilla JavaScript | Self-contained interface and application logic |
| Rendering | Canvas 2D API | Pixel-accurate preview and PNG export |
| Vector export | SVG generated as a string | Scalable output with `shape-rendering="crispEdges"` |
| CSS export | Repeating linear gradients | Reproduces grid geometry in a host stylesheet |
| Browser APIs | `Blob`, `URL`, `URLSearchParams`, Clipboard API, `ResizeObserver`, `requestAnimationFrame` | Downloads, sharing, responsive preview, and batched updates |
| Tests | Node.js built-in `node:test`, `assert/strict`, `vm` | Dependency-free tests for the inline calculation engine |
| CI/CD | GitHub Actions and GitHub Pages | Tests pull requests and publishes `index.html` from `main` |

### Project Structure

<details>
<summary>Repository layout</summary>

```text
 pixel-perfect-grid-calculator/
 ├── .github/
 │   └── workflows/
 │       └── pages.yml       # Test and deploy workflow
 ├── .gitignore              # Ignores _site/, node_modules/, coverage/, .arena/
 ├── LICENSE                 # Apache License 2.0
 ├── README.md               # Project documentation
 ├── index.html              # Complete application: markup, styles, and scripts
 ├── package.json            # Metadata and the npm test script; no dependencies
 └── tests/
     └── grid.test.js        # Node.js tests for the inline GridMath engine
```

The `index.html` file contains two classic scripts:

1. `<script id="grid-engine">` defines the pure `GridMath` calculation and serialization helpers.
2. The application script binds controls, renders the canvas, manages preview state, and handles exports and clipboard operations.

</details>

### Key Design Decisions

- **Single-file distribution:** GitHub Pages can serve `index.html` directly from the repository root. The favicon is embedded as a data URI, and all icons are inline SVG symbols.
- **No package installation at runtime:** There is no framework, bundler, CDN dependency, font download, or external stylesheet. The application also works when opened directly from disk.
- **Pure calculation core:** `GridMath` normalizes input and returns deterministic results without reading or mutating the DOM. Tests execute the inline script in a Node.js VM.
- **Integer geometry:** Cell sizes and line thicknesses are whole pixels. The calculator never stretches the canvas to hide a rounding difference.
- **Bounded canvas size:** The actual canvas is capped at 4096 × 4096 pixels. Thickness and rounded cell size are capped when necessary to stay within that limit.
- **Preview-only transforms:** Zoom and rulers affect the on-screen workspace only. PNG, SVG, and CSS use the actual grid dimensions.
- **Batched UI updates:** Input events are scheduled with `requestAnimationFrame`; preview resizing uses `ResizeObserver` where available.
- **URL-based sharing:** Share links encode settings in the fragment, not in a request to a server. The fragment is not sent to the web server.
- **Explicit accessibility:** Inputs have labels and descriptions, buttons have accessible names, and status changes are announced through live regions.

<details>
<summary>Data flow and rendering pipeline</summary>

```mermaid
flowchart TD
    A[Controls, presets, or URL fragment] --> B[GridMath.normalize]
    B --> C[GridMath.calculate]
    C --> D[Canvas preview]
    C --> E[Metrics and status messages]
    C --> F[PNG export]
    C --> G[SVG generator]
    C --> H[CSS generator]
    B --> I[GridMath.toHash]
    I --> J[Shareable URL]
```

The UI keeps preview-only state such as zoom and ruler visibility separate from the grid settings that are exported or shared.

</details>

## Getting Started

### Prerequisites

| Requirement | Required for | Notes |
| --- | --- | --- |
| Current desktop or mobile browser | Running the calculator | Canvas 2D and modern JavaScript are required; no browser extension is needed |
| Git | Cloning the repository | Optional if you download the source archive instead |
| Node.js 18 or newer | Running tests | The project uses the built-in Node.js test runner |
| npm | Running the documented test script | Included with standard Node.js installations; no packages are installed |
| Python 3 | Optional local static server | Any static server can be used instead |

> [!TIP]
> To use the application, open `index.html` directly. Node.js and npm are only needed for the test workflow, not for running the calculator.

### Installation

1. Clone the repository:

   ```sh
   git clone https://github.com/GameDev-Toolkit/pixel-perfect-grid-calculator.git
   cd pixel-perfect-grid-calculator
   ```

2. Open `index.html` in a browser, or start a local static server:

   ```sh
   python3 -m http.server 4173
   ```

3. Visit the local application:

   ```text
   http://localhost:4173/
   ```

4. Run the test suite when developing or validating changes:

   ```sh
   npm test
   ```

There are no runtime or development packages to install. `package.json` is used for project metadata and the test script; it does not declare dependencies.

<details>
<summary>Alternative installation and troubleshooting</summary>

**Open the file directly**

```sh
# macOS
open index.html

# Linux with a desktop environment
xdg-open index.html

# Windows PowerShell
Start-Process .\index.html
```

**Use a different local port**

```sh
python3 -m http.server 4174
```

**Use Python's alternate command name**

```sh
python -m http.server 4173
```

**Allow access from another device or preview environment**

```sh
python3 -m http.server 4173 --bind 0.0.0.0
```

**If an npm installation step is mandatory in your environment**

```sh
npm install --ignore-scripts
```

This is optional because the project has no dependencies. npm may create a lockfile; it is not required by the application.

**If clipboard actions fail**

- Prefer HTTPS or `http://localhost` so the Clipboard API is available.
- The application falls back to `document.execCommand('copy')` when possible.
- Browser permissions or embedded preview policies may still block clipboard access; the UI reports a failure instead of silently succeeding.

</details>

## Testing

The test suite uses Node.js built-in modules only. It extracts the inline `GridMath` script from `index.html` and evaluates it in a VM, so no build or browser automation dependency is required.

```sh
# Run the complete test suite
npm test

# Equivalent direct command
node --test

# Run only the grid test file
node --test tests/grid.test.js
```

The current suite contains 14 tests covering:

- Default geometry and the original 100 px to 99 px adjustment.
- Rounding in both directions and equal-cell invariants.
- Single-cell grids with and without an outer border.
- Border inclusion in canvas dimensions.
- Thickness and canvas-size limits.
- Numeric, color, and boolean normalization.
- Preset validity and exact-fit behavior.
- Share URL serialization and malformed input handling.
- SVG geometry, transparency, borders, and color sanitization.
- CSS geometry and transparency.
- Export filenames.
- English HTML, external dependency checks, and legacy branding removal.
- 1,000 deterministic randomized grid configurations.

> [!NOTE]
> There is no separate integration-test, lint, or coverage script in `package.json`. The commands above run the complete configured test suite; browser interaction checks are manual.

<details>
<summary>Manual browser integration checklist</summary>

1. Start the local server and open `http://localhost:4173/`.
2. Change canvas size, cells per side, and line thickness; verify that metrics update immediately.
3. Select each preset and confirm that appearance settings remain unchanged.
4. Change cell and line colors, then toggle transparency and the outer border.
5. Download PNG and SVG files; verify dimensions and filenames.
6. Copy CSS and share a grid link; open the link in a new tab and confirm that settings are restored.
7. Toggle rulers, zoom in and out, and use fit-to-view.
8. Press `R`, `F`, and `E` outside form fields; verify that shortcuts do not fire while editing an input.
9. Open and close the help dialog, including with `Escape`.
10. Check narrow mobile widths for horizontal overflow and confirm that all controls remain usable.

Optional syntax and whitespace checks:

```sh
node --check tests/grid.test.js
git diff --check
```

</details>

## Deployment

The project is designed for static hosting. No application build is required: publish `index.html` at the site root.

### GitHub Pages

1. Open the repository's **Settings → Pages → Build and deployment**.
2. Select **GitHub Actions** as the source.
3. Merge changes into `main`, or run **Deploy to GitHub Pages** manually from the Actions tab.
4. The workflow tests the project, copies `index.html` into `_site/`, uploads the artifact, and deploys it.

The project site is available at:

```text
https://gamedev-toolkit.github.io/pixel-perfect-grid-calculator/
```

> [!IMPORTANT]
> The deploy job is skipped for pull requests. Pull requests run tests only; publishing occurs on pushes to `main` or a manual workflow dispatch.

### CI/CD behavior

| Trigger | Test job | Deploy job |
| --- | --- | --- |
| Push to `main` | Runs `npm test` on Node.js 22 | Runs after tests pass |
| Pull request | Runs `npm test` on Node.js 22 | Skipped |
| Manual workflow dispatch | Runs `npm test` on Node.js 22 | Runs after tests pass |

The workflow uses `actions/checkout@v4`, `actions/setup-node@v4`, `actions/configure-pages@v5`, `actions/upload-pages-artifact@v3`, and `actions/deploy-pages@v4`. The deploy job requests `pages: write` and `id-token: write` permissions.

<details>
<summary>Manual artifact preparation and alternative static hosting</summary>

To reproduce the deployment artifact locally:

```sh
mkdir -p _site
cp index.html _site/index.html
python3 -m http.server 4173 --directory _site
```

`_site/` is ignored by Git and should not be committed.

For another static host, upload only `index.html` and configure the host to serve it as the default document. No backend, environment variables, package installation, or container is required.

If you prefer branch-based GitHub Pages deployment, select **Deploy from a branch**, choose `main`, and use the repository root (`/`). Do not configure both deployment methods for the same site.

</details>

> [!CAUTION]
> Do not replace `index.html` with a framework build output or move it into a subdirectory unless you also update the Pages workflow and all relative links.

## Usage

### Basic Usage

1. Open the live demo or `index.html` locally.
2. Set **Canvas size**, **Cells per side**, and **Line thickness**.
3. Optionally select a preset, change colors, enable transparent cells, or add an outer border.
4. Review **Actual canvas**, **Cell size**, and the adjustment message.
5. Use **Download PNG**, **SVG**, **Copy CSS**, or **Share grid**.

The default configuration is:

```js
// Default grid settings
const settings = {
  size: 100,
  cells: 10,
  thickness: 1,
  cellColor: '#ffffff',
  lineColor: '#000000',
  transparent: false,
  border: false
};
```

The default target is 100 × 100 px. Because 10 cells and 9 internal dividers cannot fit exactly at that target, the actual output is 99 × 99 px with 9 × 9 px cells. This behavior preserves the original calculator's rounding logic.

> [!WARNING]
> Exports always use the **actual** canvas size, not the requested target. Rulers and zoom never change export dimensions.

<details>
<summary>Advanced usage: browser-side helpers and export formats</summary>

`GridMath` is an inline browser helper, not a published npm package or a stable import API. The following examples can be run in the browser console after opening the application.

```js
// Calculate a grid without changing the page state.
const result = GridMath.calculate({
  size: 300,
  cells: 8,
  thickness: 4,
  cellColor: '#abcdef',
  lineColor: '#123456',
  transparent: true,
  border: true
});

console.log(result.actual);     // 300
console.log(result.cellSize);   // 33
console.log(result.lineSlots);  // 9
console.log(result.positions);  // Internal divider coordinates

// Generate export content directly.
const svg = GridMath.svg(result);
const css = GridMath.css(result);
const filename = GridMath.filename(result, 'svg');

// Serialize and restore settings through the URL fragment.
const hash = GridMath.toHash(result); // No leading #
const restored = GridMath.fromHash(`#${hash}`);
```

| Result field | Meaning |
| --- | --- |
| `actual` | Final canvas width and height in pixels |
| `cellSize` | Width and height of each cell in pixels |
| `lineCount` | Internal dividers per side (`cells - 1`) |
| `lineSlots` | Internal dividers plus two border slots when enabled |
| `linePixels` | Total line thickness per axis |
| `cellPixels` | Total cell width per axis (`cells * cellSize`) |
| `totalCells` | Total number of cells (`cells * cells`) |
| `offset` | Starting offset when an outer border is enabled |
| `positions` | Internal divider coordinates along either axis |
| `delta` | `actual - size`; zero means an exact fit |

The application also exposes these browser compatibility helpers:

```js
// Change a numeric field by a delta.
window.changeValue('target_size', 10);

// Recalculate from the current UI state.
window.calculateGrid();

// Trigger a PNG download.
window.exportGridPNG();
```

PNG and SVG filenames follow this pattern:

```text
grid_<actual>x<actual>_cells_<cells>_thickness_<thickness>px[_border].<png|svg>
```

For example, the default PNG filename is `grid_99x99_cells_10_thickness_1px.png`.

</details>

<details>
<summary>Edge cases and rounding behavior</summary>

The calculator uses this geometry:

```text
line slots = cells - 1 + (outer border ? 2 : 0)
cell size  = max(1, round((target size - line slots * thickness) / cells))
actual     = cells * cell size + line slots * thickness
```

The rounded cell size is also capped so the actual canvas never exceeds 4096 px per side.

| Case | Behavior |
| --- | --- |
| Target 100, cells 10, thickness 1 | Actual 99 × 99; cells are 9 × 9 px |
| Target 105, cells 10, thickness 1 | Actual 109 × 109; cells are 10 × 10 px |
| One cell, no border | No internal dividers; the canvas is a single cell |
| One cell with a border | Two line slots are reserved, one for each opposite edge |
| Very small target with many cells or thick lines | The actual canvas may exceed the target to preserve at least one pixel per cell |
| Maximum canvas with extreme settings | Thickness and rounded cell size are capped to keep output within 4096 px |
| Transparent cells, one cell, no border | PNG and SVG can be fully transparent; CSS has no grid gradient |
| Identical cell and line colors | The geometry remains correct, but the lines are visually indistinguishable |

</details>

## Configuration

There is no `.env` file, application configuration file, or startup flag. Configure the grid through the UI or a shareable URL fragment.

| Setting | UI control | Default | Accepted values |
| --- | --- | --- | --- |
| `size` | Canvas size | `100` | Integer from 10 to 4096 px |
| `cells` | Cells per side | `10` | Integer from 1 to 128 |
| `thickness` | Line thickness | `1` | Integer from 1 to 64 px; dynamically capped for safe canvas size |
| `cellColor` | Cells color picker | `#ffffff` | Six-digit hexadecimal color |
| `lineColor` | Lines color picker | `#000000` | Six-digit hexadecimal color |
| `transparent` | Transparent cells | `false` | Boolean |
| `border` | Outer border | `false` | Boolean |

The canvas size and cell count steppers use increments of 10 and 1 respectively. Line thickness changes by 1. Invalid or empty numeric values fall back to defaults; values outside the supported range are clamped.

### Presets

| Preset | Target size | Cells per side | Line thickness | Actual size without border |
| --- | ---: | ---: | ---: | ---: |
| Classic | 100 px | 10 | 1 px | 99 px |
| Pixel art | 63 px | 8 | 1 px | 63 px |
| Game board | 300 px | 8 | 4 px | 300 px |
| Design grid | 512 px | 12 | 4 px | 512 px |

Presets change only the numeric settings. They preserve custom colors, transparency, and border state; enabling a border can therefore change the calculated result for a preset.

<details>
<summary>Complete configuration and URL fragment reference</summary>

```js
// Complete default state
const defaults = {
  size: 100,
  cells: 10,
  thickness: 1,
  cellColor: '#ffffff',
  lineColor: '#000000',
  transparent: false,
  border: false
};
```

| URL key | Maps to | Format | Notes |
| --- | --- | --- | --- |
| `size` | Canvas size | Integer | Clamped to 10–4096 |
| `cells` | Cells per side | Integer | Clamped to 1–128 |
| `thickness` | Line thickness | Integer | Clamped to 1–64 and the dynamic safety limit |
| `cell` | Cell color | Six hexadecimal digits | The `#` is omitted in generated links |
| `line` | Line color | Six hexadecimal digits | The `#` is omitted in generated links |
| `transparent` | Transparent cells | `1` or `true` | `0` and `false` are also accepted; omitted when false |
| `border` | Outer border | `1` or `true` | `0` and `false` are also accepted; omitted when false |

Example share URL:

```text
https://gamedev-toolkit.github.io/pixel-perfect-grid-calculator/#size=300&cells=8&thickness=4&cell=abcdef&line=123456&transparent=1&border=1
```

The fragment is parsed with `URLSearchParams`. Invalid colors fall back to defaults, and unknown keys are ignored. The `#main` navigation anchor is not treated as grid configuration. Ruler visibility and zoom are preview-only and are not serialized. Fit mode caps automatic zoom at 800%; manual zoom can reach 1600%.

The dynamic thickness limit is:

```text
line slots = cells - 1 + (outer border ? 2 : 0)
max thickness = min(64, floor((4096 - cells) / line slots))
```

When there are no line slots, the thickness limit remains 64. The rounded cell size is then capped separately so the actual canvas never exceeds 4096 px.

</details>

### Keyboard Shortcuts

| Shortcut | Action | Notes |
| --- | --- | --- |
| `R` | Reset all grid settings | Also restores rulers and fit-to-view |
| `F` | Fit the grid to the preview | Does not change export dimensions |
| `E` | Download PNG | Uses the actual canvas size |

Shortcuts are ignored while an input, textarea, select, or editable element is focused; when a modifier key is held; when the help dialog is open; and for repeated keydown events.

## License

This project is distributed under the **Apache License, Version 2.0**. See [LICENSE](LICENSE) for the full terms and conditions.

## Support the Project

  [![DevsInExile-Studio](https://img.shields.io/badge/Devs_In_Exile-Studio-181717?style=flat-square)](https://devs-in-exile.pages.dev/)
  [![Patreon](https://img.shields.io/badge/Patreon-OstinFCT-f96854?style=flat-square&logo=patreon)](https://www.patreon.com/OstinFCT)
  [![Ko-fi](https://img.shields.io/badge/Ko--fi-fctostin-29abe0?style=flat-square&logo=ko-fi)](https://ko-fi.com/fctostin)
  [![Boosty](https://img.shields.io/badge/Boosty-Support-f15f2c?style=flat-square)](https://boosty.to/ostinfct)
  [![YouTube](https://img.shields.io/badge/YouTube-FCT--Ostin-red?style=flat-square&logo=youtube)](https://www.youtube.com/@FCT-Ostin)
  [![Telegram](https://img.shields.io/badge/Telegram-FCTostin-2ca5e0?style=flat-square&logo=telegram)](https://t.me/FCTostin)

If you find this tool useful, consider leaving a star on GitHub or supporting the author directly.
