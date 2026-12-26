import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
const read = (path) => readFileSync(path, "utf8");
const { items } = JSON.parse(read("registry.json"));
const names = items.map((item) => item.name);
assert.deepEqual(
  readdirSync("public/r").sort(),
  names.map((n) => n + ".json").sort(),
);
const paths = new Set();
for (const item of items) {
  assert.match(item.name, /^[a-z0-9-]+$/);
  const entry = JSON.parse(read("public/r/" + item.name + ".json"));
  const files = entry.files.map(({ content, ...file }) => {
    const p = file.path;
    assert.match(p, /^(ui|skills\/uileap)\/[a-zA-Z0-9_./-]+$/);
    assert.equal(resolve(p), process.cwd() + "/" + p);
    const prefix =
      item.name === "uileap-skill-claude" ? "~/.claude/" : "~/.agents/";
    assert.equal(
      file.target,
      p.startsWith("ui/") ? "@components/uileap/" + p.slice(3) : prefix + p,
    );
    assert(content === read(p), "Registry differs from " + p);
    paths.add(p);
    return file;
  });
  assert.deepEqual({ ...entry, files }, item);
  if (item.type === "registry:component") assert.equal(item.meta.tier, "free");
}
for (const dir of ["ui", "skills"])
  for (const p of readdirSync(dir, { recursive: true, withFileTypes: true })) {
    if (p.isFile())
      assert(paths.has(p.parentPath + "/" + p.name), "Unregistered " + p.name);
  }
assert.equal(read("LICENSE"), read("ui/LICENSE.txt"));
console.log(
  names.length,
  "registry entries verified,",
  paths.size,
  "source files",
);
