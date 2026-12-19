// Read data only. Never build or execute code from a historical checkout.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { layout, parseFont } from "../dist/index.js";

function git(...args) {
  return execFileSync("git", args, { encoding: "utf8", maxBuffer: 16_000_000 });
}

const pins = {
  "v0.0.1": "468fa15f6ef9869e8e34cc9c0ac951846b89532e",
  "v0.0.2": "76a12feb192ab29e0a0879d5594207851636715e",
  "v0.0.3": "cd63e563b80fd9fce3b71b5eaa6918985dd6398f",
};
const tags = git("tag", "--list", "v*", "--sort=version:refname")
  .split("\n").filter(tag => /^v\d+\.\d+\.\d+$/.test(tag));
for (const [tag, commit] of Object.entries(pins)) {
  assert(tags.includes(tag), "Missing release tag " + tag + ". Fetch tags before testing.");
  assert.equal(git("rev-parse", "refs/tags/" + tag + "^{commit}").trim(), commit,
    "Published tag moved: " + tag);
}

function checkFont(source) {
  const font = parseFont(source);
  const stack = [font];
  const height = font.metrics.capHeight;
  let draws = false;
  // Separate requests prevent adjacent combining marks from forming a cluster.
  for (const key of Object.keys(font.glyphs)) {
    const text = String.fromCodePoint(parseInt(key, 16));
    const result = layout(stack, { text, height, lineHeight: height * 2, top: 0 });
    assert.deepEqual(result.missing, [], key);
    if (text === "\r" || text === "\n") {
      assert.equal(result.lines, 2, key);
      assert.equal(result.glyphs.length, 0, key);
      continue;
    }
    assert.equal(result.glyphs.length, 1, key);
    const [glyph] = result.glyphs;
    assert.equal(glyph.fontIndex, 0, key);
    assert(Number.isFinite(glyph.advance), key);
    for (const command of glyph.commands) {
      assert(command.values.every(Number.isFinite), key);
      if (command.code !== "M") draws = true;
    }
  }
  assert(draws, "No strokes in " + font.name);
}

// Unchanged files across releases share a Git blob and need just one layout pass.
const checked = new Set();
for (const tag of tags) {
  const entries = git("ls-tree", "-rz", "refs/tags/" + tag).split("\0")
    .filter(entry => entry.endsWith(".lint"));
  assert(entries.length, "No fonts in " + tag);
  for (const entry of entries) {
    const [, type, hash] = entry.split("\t", 1)[0].split(" ");
    assert.equal(type, "blob");
    if (checked.has(hash)) continue;
    console.log(tag, entry.slice(entry.indexOf("\t") + 1));
    checkFont(git("cat-file", "blob", hash));
    checked.add(hash);
  }
  console.log(tag, entries.length, "files checked including shared copies");
}
