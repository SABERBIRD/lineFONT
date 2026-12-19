import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = path => readFileSync(path, "utf8");
const pkg = JSON.parse(read("package.json"));
const version = pkg.version;
const tag = "v" + version;
const archive = "saberbird-linefont-" + version + ".tgz";
const wheel = "linefont-" + version + "-py3-none-linux_x86_64.whl";
assert.equal(read("core/Cargo.toml").match(/^version = "(.+)"/m)[1], version);
assert.equal(JSON.parse(read("package-lock.json")).version, version);
assert(read("README.md").includes("releases/tag/" + tag + ")"));
assert(read("README.md").includes("releases/download/" + tag + "/" + archive));
assert(read("RELEASE_NOTES.md").includes("## " + version + "\n"));
const guide = read("docs/integration.md");
for (const file of [archive, wheel, "linefont-linux-x86_64.tar.gz"]) {
  assert(guide.includes(file), file);
  const path = file === archive ? file : "native-packages/" + file;
  assert(readFileSync(path).length > 0, path);
}
assert(guide.includes("--tag " + tag));
assert(!("linefont-import" in pkg.bin));
