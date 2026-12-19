import assert from 'node:assert/strict';
import test from 'node:test';
import font from '../bindings/js/bagling-font.mjs';
import { layout } from '../dist/index.js';
import { layoutInscription, inscriptionSvg, inscriptionPdf } from '../tools/preview-inscription.mjs';

const options = { height: 4, lineHeight: 7.2, top: 0 };

test('ШКІВ ТИП Т fits exactly until italic overhang requires a wrap', () => {
  const request = { ...options, text: 'ШКІВ ТИП Т', wrapWidth: 37 };
  const normal = layout([font], request);
  assert.equal(normal.lines, 1);
  const italic = layout([font], { ...request, style: 'italic' });
  assert.equal(italic.width, 37);
  assert.equal(italic.lines, 2);
  assert.deepEqual(italic.overflowLines, []);
  assert.equal(italic.height, normal.height * 2);
  assert.deepEqual(layout([font], request), normal);
});

test('two lines of mixed styles survive reopen and SVG and PDF placement', () => {
  const text = 'ШКІВА\nТИПТА';
  const request = { ...options, alignment: 'right', wrapWidth: 37,
    styleRuns: [{ start: 2, end: 8, style: 'italic' }] };
  const result = layout([font], { ...request, text });
  assert.equal(result.glyphs.length, 10);
  assert.equal(result.lines, 2);
  const saved = JSON.stringify({ fonts: [font], text, request, stroke: 0.2, margin: 2 });
  const doc = JSON.parse(saved);
  const reopened = layout(doc.fonts, { ...doc.request, text: doc.text });
  assert.deepEqual(reopened, result);
  const page = layoutInscription(doc.fonts, doc.text, { ...doc.request, stroke: doc.stroke, margin: doc.margin });
  assert.deepEqual(page.missing, []);
  const commands = result.glyphs.flatMap(g => g.commands);
  assert.deepEqual(page.commands, commands);
  const d = inscriptionSvg(page).match(/ d="([^"]+)"/)[1];
  const svg = [...d.matchAll(/([MLC])([^MLC]+)/g)].map(([, code, coords]) =>
    ({ code, values: coords.trim().split(' ').map(Number) }));
  assert.deepEqual(svg, commands);
  const pdf = inscriptionPdf(page);
  assert.doesNotMatch(pdf, /^h$/m);
  const rows = pdf.split('\n').filter(line => / [mlc]$/.test(line));
  assert.equal(rows.length, commands.length);
  rows.forEach((row, i) => {
    const parts = row.split(' ');
    assert.equal(parts.pop().toUpperCase(), commands[i].code);
    assert.equal(parts.length, commands[i].values.length);
    parts.forEach((v, j) => {
      const mm = Number(v) * 25.4 / 72;
      const local = j % 2 ? page.y + page.height - mm : page.x + mm;
      assert(Math.abs(local - commands[i].values[j]) < 1e-8);
    });
  });
});
