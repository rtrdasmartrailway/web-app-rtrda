// Temporary bridge: domutils 4 removed isTag. Remove once Cheerio supports v4.
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import assert from "node:assert/strict";
const req = createRequire(import.meta.url);
const entry = req.resolve("cheerio-select");
const selector = createRequire(entry).resolve("css-select");
const read = (path) => readFileSync(path, "utf8");
const changes = [];
for (const [file, expected] of [
  [entry, "2.1.0"],
  [selector, "5.2.2"],
]) {
  const lib = dirname(file);
  assert.equal(JSON.parse(read(join(lib, "../package.json"))).version, expected);
  const local = createRequire(file);
  assert.equal(
    JSON.parse(read(join(dirname(local.resolve("domutils")), "../package.json"))).version,
    "4.1.2",
  );
  assert.equal(typeof local("domhandler").isTag, "function");
  for (const [name, before, after] of [
    [
      "esm/index.js",
      'import * as DomUtils from "domutils";',
      'import * as utils4 from "domutils";\nimport { isTag as tagCheck } from "domhandler";\nconst DomUtils = { ...utils4, isTag: tagCheck };',
    ],
    [
      "index.js",
      'var DomUtils = __importStar(require("domutils"));',
      'var DomUtils = { ...require("domutils"), isTag: require("domhandler").isTag };',
    ],
  ]) {
    const path = join(lib, name);
    const source = read(path);
    if (source.includes(after)) continue;
    assert.equal(source.split(before).length, 2, `Unexpected selector source: ${path}`);
    changes.push([path, source.replace(before, after)]);
  }
}
for (const [path, text] of changes) writeFileSync(path, text);
for (const { load } of [req("cheerio"), await import("cheerio")]) {
  const $ = load("<table><tr><td>A</td><td>B</td></tr></table>");
  assert.equal($("table").find("tr td:first + td").text(), "B");
  assert.equal($("td").first().html(), "A");
}
