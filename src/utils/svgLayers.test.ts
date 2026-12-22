import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSvgFileName,
  extractPaletteColors,
  looksLikeSvg,
  moveItem,
  replaceSvgColor,
} from './svgLayers';

test('extractPaletteColors counts and sorts unique hex colors', () => {
  const svg = `<svg><rect fill="#2481cc"/><circle fill="#2481CC"/><path stroke="#EFFDDE"/></svg>`;
  const colors = extractPaletteColors(svg);
  assert.deepEqual(colors, [
    { hex: '#2481CC', count: 2 },
    { hex: '#EFFDDE', count: 1 },
  ]);
});

test('replaceSvgColor replaces matching hex values case-insensitively', () => {
  const svg = `<svg><rect fill="#2481cc"/><circle fill="#2481CC"/></svg>`;
  assert.equal(
    replaceSvgColor(svg, '#2481cc', '#0ea5e9'),
    `<svg><rect fill="#0EA5E9"/><circle fill="#0EA5E9"/></svg>`
  );
});

test('moveItem reorders safely and respects boundaries', () => {
  assert.deepEqual(moveItem(['a', 'b', 'c'], 1, -1), ['b', 'a', 'c']);
  assert.deepEqual(moveItem(['a', 'b', 'c'], 0, -1), ['a', 'b', 'c']);
  assert.deepEqual(moveItem(['a', 'b', 'c'], 2, 1), ['a', 'b', 'c']);
});

test('looksLikeSvg and buildSvgFileName validate and sanitize properly', () => {
  assert.equal(looksLikeSvg('<svg viewBox="0 0 100 100"></svg>'), true);
  assert.equal(looksLikeSvg('hello world'), false);
  assert.equal(buildSvgFileName('بطاقة ترحيب!'), 'بطاقة-ترحيب.svg');
});
