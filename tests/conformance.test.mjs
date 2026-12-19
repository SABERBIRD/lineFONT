import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import test from "node:test";
import { layout, parseFont } from "../dist/index.js";

const root = new URL("../examples/conformance/", import.meta.url);
const { cases, geometryTolerance } = JSON.parse(
  await readFile(new URL("cases.json", root), "utf8"),
);

function close(actual, expected) {
  assert.equal(actual.length, expected.length);
  actual.forEach((value, index) => {
    assert.ok(
      Math.abs(value - expected[index]) <= geometryTolerance,
      `${value} ≠ ${expected[index]}`,
    );
  });
}

for (const fixture of cases) {
  test(fixture.name, async () => {
    const fonts = await Promise.all(
      fixture.fonts.map(async (name) =>
        parseFont(await readFile(new URL(name, root), "utf8")),
      ),
    );
    const actual = layout(fonts, fixture.request);
    for (const key of ["bounds", "width", "height", "lines", "overflowLines"]) {
      if (key in fixture.expected) compare(actual[key], fixture.expected[key]);
    }
    for (const [name, exe] of [["C", process.env.LINEFONT_C], ["Rust", process.env.LINEFONT_RUST]]) {
      if (!exe) continue;
      const input = [{ op: "fonts", fonts }, { op: "layout", ...fixture.request }]
        .map(value => JSON.stringify(value)).join("\n") + "\n";
      const output = execFileSync(exe, { input, encoding: "utf8" }).trim().split("\n");
      const result = JSON.parse(output.at(-1));
      compare(name === "C" ? result.ok : result, actual);
    }
    assert.deepEqual(actual.missing, fixture.expected.missing);
    close(
      actual.carets.map(({ x }) => x),
      fixture.expected.caretsX,
    );
    assert.equal(actual.glyphs.length, fixture.expected.glyphs.length);
    actual.glyphs.forEach((glyph, index) => {
      const expected = fixture.expected.glyphs[index];
      assert.deepEqual([glyph.start, glyph.end], expected.range);
      assert.equal(glyph.fontIndex, expected.fontIndex);
      close([glyph.advance], [expected.advance]);
      assert.equal(glyph.commands.length, expected.commands.length);
      glyph.commands.forEach(({ code, values }, commandIndex) => {
        const [expectedCode, ...coordinates] = expected.commands[commandIndex];
        assert.equal(code, expectedCode);
        close(values, coordinates);
      });
    });
  });
}

// Compare all returned geometry, including Y positions and logical bounds.
function compare(actual, expected) {
  if (typeof expected === "number") return close([actual], [expected]);
  if (expected === null || typeof expected !== "object") return assert.equal(actual, expected);
  assert.deepEqual(Object.keys(actual).sort(), Object.keys(expected).sort());
  for (const key of Object.keys(expected)) compare(actual[key], expected[key]);
}
