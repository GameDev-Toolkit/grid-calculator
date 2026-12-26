'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const engineScript = html.match(/<script id="grid-engine">([\s\S]*?)<\/script>/);
assert.ok(engineScript, 'The standalone HTML contains the grid engine.');
const engine = vm.runInNewContext(`${engineScript[1]}\nGridMath;`, { URLSearchParams });

function grid(overrides = {}) { return engine.calculate({ ...engine.DEFAULTS, ...overrides }); }

function expectGrid(result) {
  assert.ok(result.actual >= 1 && result.actual <= 4096);
  assert.ok(result.cellSize >= 1);
  assert.equal(result.actual, result.cells * result.cellSize + result.lineSlots * result.thickness);
  assert.equal(result.actual, result.cellPixels + result.linePixels);
  assert.equal(result.lineCount, result.cells - 1);
  assert.equal(result.lineSlots, result.cells - 1 + (result.border ? 2 : 0));
  assert.equal(result.totalCells, result.cells * result.cells);
  assert.equal(result.positions.length, result.lineCount);
  for (const position of result.positions) {
    assert.ok(position >= result.offset);
    assert.ok(position + result.thickness <= result.actual - result.offset);
  }
}

test('the original 100 px example preserves its one-pixel adjustment', () => {
  const result = grid();
  assert.equal(result.actual, 99);
  assert.equal(result.cellSize, 9);
  assert.equal(result.lineCount, 9);
  assert.equal(result.linePixels, 9);
  assert.equal(result.cellPixels, 90);
  assert.equal(result.totalCells, 100);
  assert.equal(result.delta, -1);
  assert.deepEqual(Array.from(result.positions), [9, 19, 29, 39, 49, 59, 69, 79, 89]);
  expectGrid(result);
});

test('rounds equally sized cells and reports size adjustments in either direction', () => {
  const smaller = grid({ size: 101 });
  assert.equal(smaller.cellSize, 9);
  assert.equal(smaller.actual, 99);
  assert.equal(smaller.delta, -2);
  const larger = grid({ size: 105 });
  assert.equal(larger.cellSize, 10);
  assert.equal(larger.actual, 109);
  assert.equal(larger.delta, 4);
  expectGrid(smaller);
  expectGrid(larger);
});

test('handles a single cell with and without an outer border', () => {
  const plain = grid({ size: 10, cells: 1, thickness: 64 });
  assert.equal(plain.actual, 10);
  assert.equal(plain.cellSize, 10);
  assert.equal(plain.lineCount, 0);
  assert.equal(plain.linePixels, 0);
  assert.deepEqual(Array.from(plain.positions), []);
  const bordered = grid({ size: 10, cells: 1, thickness: 2, border: true });
  assert.equal(bordered.actual, 10);
  assert.equal(bordered.cellSize, 6);
  assert.equal(bordered.linePixels, 4);
  assert.equal(bordered.offset, 2);
  expectGrid(plain);
  expectGrid(bordered);
});

test('includes optional outer borders in the canvas dimensions', () => {
  const result = grid({ border: true });
  assert.equal(result.cellSize, 9);
  assert.equal(result.actual, 101);
  assert.equal(result.lineSlots, 11);
  assert.equal(result.linePixels, 11);
  assert.equal(result.offset, 1);
  assert.deepEqual(Array.from(result.positions), [10, 20, 30, 40, 50, 60, 70, 80, 90]);
  expectGrid(result);
});

test('caps extreme thickness and rounded results to keep canvas memory bounded', () => {
  const result = grid({ size: 4096, cells: 128, thickness: 64, border: true });
  assert.equal(result.thickness, 30);
  assert.equal(result.actual, 3998);
  assert.equal(result.cellSize, 1);
  const rounded = grid({ size: 4096, cells: 100, thickness: 1 });
  assert.equal(rounded.actual, 3999);
  expectGrid(result);
  expectGrid(rounded);
});

test('validates and normalizes numeric, color, and boolean inputs', () => {
  const result = engine.normalize({ size: '', cells: '1.8', thickness: 0, cellColor: '#AABBCC', lineColor: 'not-a-color', transparent: '1', border: 'false' });
  assert.deepEqual({ ...result }, { size: 100, cells: 2, thickness: 1, cellColor: '#aabbcc', lineColor: '#000000', transparent: true, border: false });
  assert.equal(engine.normalize({ size: -200, cells: 500 }).size, 10);
  assert.equal(engine.normalize({ size: -200, cells: 500 }).cells, 128);
  assert.equal(engine.color('FF00AA', '#000000'), '#ff00aa');
  assert.equal(engine.integer(Infinity, 1, 10, 5), 5);
});

test('presets are valid and the classic preset preserves its one-pixel adjustment', () => {
  for (const [name, preset] of Object.entries(engine.PRESETS)) {
    const result = grid(preset);
    assert.equal(result.delta, name === 'classic' ? -1 : 0);
    expectGrid(result);
  }
});

test('share URLs round-trip settings and ignore invalid values', () => {
  const original = { size: 300, cells: 8, thickness: 4, cellColor: '#abcdef', lineColor: '#123456', transparent: true, border: true };
  const hash = engine.toHash(original);
  assert.ok(!hash.startsWith('#'));
  assert.deepEqual({ ...engine.fromHash(`#${hash}`) }, { ...engine.normalize(original) });
  assert.deepEqual({ ...engine.fromHash('#size=not-a-number&cell=invalid&border=maybe') }, { ...engine.DEFAULTS });
  assert.deepEqual({ ...engine.fromHash('#main') }, { ...engine.DEFAULTS });
});

test('SVG uses the exact grid, supports transparency and borders, and sanitizes colors', () => {
  const plain = engine.svg({ size: 20, cells: 2, thickness: 2 });
  assert.match(plain, /width="20" height="20" viewBox="0 0 20 20"/);
  assert.match(plain, /fill="#ffffff"/);
  assert.match(plain, /M9 0h2v20h-2zM0 9h20v2H0z/);
  const transparent = engine.svg({ size: 20, cells: 2, thickness: 2, transparent: true, border: true, lineColor: '#123456' });
  assert.doesNotMatch(transparent, /fill="#ffffff"/);
  assert.match(transparent, /fill="#123456"/);
  assert.match(transparent, /M0 0h/);
  assert.doesNotMatch(engine.svg({ lineColor: '"><script>' }), /<script>/);
});

test('CSS matches canvas dimensions and includes optional transparency and borders', () => {
  const plain = engine.css({ size: 20, cells: 2, thickness: 2 });
  assert.match(plain, /width: 20px;/);
  assert.match(plain, /height: 20px;/);
  assert.match(plain, /background-color: #ffffff;/);
  assert.match(plain, /background-size: 11px 11px;/);
  assert.match(plain, /background-position: 0px 0px;/);
  const bordered = engine.css({ size: 20, cells: 2, thickness: 2, transparent: true, border: true });
  assert.match(bordered, /background-color: transparent;/);
  assert.match(bordered, /background-position: 2px 2px;/);
  assert.doesNotMatch(engine.css({ size: 10, cells: 1 }), /background-image/);
});

test('filenames retain the original naming and mark optional borders', () => {
  assert.equal(engine.filename(grid(), 'png'), 'grid_99x99_cells_10_thickness_1px.png');
  assert.equal(engine.filename(grid({ border: true }), 'svg'), 'grid_101x101_cells_10_thickness_1px_border.svg');
});

test('the static entry is English and has no external runtime dependencies', () => {
  assert.match(html, /<html lang="en">/);
  assert.doesNotMatch(html, /[\u0400-\u04ff]/u);
  assert.doesNotMatch(html, /<script[^>]+src=/i);
  assert.doesNotMatch(html, /<link[^>]+rel="stylesheet"[^>]+href="https?:/i);
  assert.match(html, /<title>Pixel-Perfect Grid Calculator/);
});

test('the legacy header branding is absent and the renamed calculator title remains', () => {
  assert.doesNotMatch(html, /gridcalc\.|v2\.0|class="brand"|class="version"/i);
  assert.match(html, /<h1 id="pageTitle">Pixel-Perfect Grid Calculator<\/h1>/);
  assert.match(html, /<p>Pixel-Perfect Grid Calculator creates square canvases/);
  assert.match(html, /id="nextJoke"/);
});

test('project metadata and documentation use the renamed repository and Pages URL', () => {
  const packageInfo = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'));
  const readme = fs.readFileSync(path.join(__dirname, '..', 'README.md'), 'utf8');
  const conduct = fs.readFileSync(path.join(__dirname, '..', 'CODE_OF_CONDUCT.md'), 'utf8');
  const repository = 'https://github.com/GameDev-Toolkit/pixel-perfect-grid-calculator';
  const pages = 'https://gamedev-toolkit.github.io/pixel-perfect-grid-calculator/';
  assert.equal(packageInfo.name, 'pixel-perfect-grid-calculator');
  assert.ok(html.includes(`href="${repository}"`));
  assert.ok(readme.includes(`# Pixel-Perfect Grid Calculator`));
  assert.ok(readme.includes('(#pixel-perfect-grid-calculator)'));
  assert.ok(readme.includes(`${repository}/actions/workflows/pages.yml/badge.svg`));
  assert.ok(readme.includes(`${repository}/actions/workflows/pages.yml`));
  assert.ok(readme.includes(`${repository}/issues`));
  assert.ok(readme.includes(`git clone ${repository}.git`));
  assert.ok(readme.includes('cd pixel-perfect-grid-calculator'));
  assert.ok(readme.includes(`](${pages})`));
  assert.ok(readme.includes(`${pages}#size=300`));
  assert.ok(conduct.includes('Pixel-Perfect Grid Calculator maintainers'));
  for (const content of [html, readme]) {
    assert.doesNotMatch(content, /https:\/\/(?:github\.com\/GameDev-Toolkit|gamedev-toolkit\.github\.io)\/grid-calculator(?=[/\s.#)"']|$)/i);
  }
});

test('randomized inputs preserve formulas and stay inside safe canvas limits', () => {
  let seed = 12345;
  const random = max => { seed = (seed * 16807) % 2147483647; return seed % max; };
  for (let i = 0; i < 1000; i++) {
    const result = grid({ size: 10 + random(4087), cells: 1 + random(128), thickness: 1 + random(64), border: Boolean(random(2)) });
    expectGrid(result);
  }
});
