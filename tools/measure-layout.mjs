// Run after npm run build. Report medians in this process, without CI thresholds.
import { readFileSync, readdirSync } from 'node:fs';
import { coverage, layout, validateFonts } from '../dist/index.js';

const fonts = readdirSync('fonts').map(name =>
  JSON.parse(readFileSync('fonts/' + name + '/' + name + '.lint', 'utf8')));
function measure(label, run) {
  run();
  const samples = Array.from({ length: 5 }, () => {
    const t = performance.now();
    run();
    return performance.now() - t;
  });
  console.log(label, samples.sort((a, b) => a - b)[2].toFixed(2), 'ms');
}
const text = 'Ґвинт М3 · ⌀6 ±0,1 мм · 45° · αβ '.repeat(300);
measure('Register 32 fonts', () => validateFonts(Array(8).fill(fonts).flat()));
measure('Coverage', () => coverage(fonts, text));
measure('Layout with carets', () => layout(fonts, { text, height: 4, lineHeight: 7.2, top: 0, wrapWidth: 140 }));
