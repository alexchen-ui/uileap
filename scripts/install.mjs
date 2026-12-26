import { build } from "esbuild";
import { createServer } from "node:http";
import {
  readFileSync,
  mkdtempSync,
  writeFileSync,
  mkdirSync,
  rmSync,
  existsSync,
} from "node:fs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { resolve } from "node:path";
import assert from "node:assert/strict";
const run = promisify(execFile);
const items = JSON.parse(readFileSync("registry.json")).items.filter(
  (x) => x.type === "registry:component",
);
const routes = new Map(
  items.map((x) => [
    "/" + x.name + ".json",
    readFileSync("public/r/" + x.name + ".json"),
  ]),
);
const server = createServer((req, res) => {
  if (!routes.has(req.url)) return res.writeHead(404).end();
  res
    .writeHead(200, { "Content-Type": "application/json" })
    .end(routes.get(req.url));
});
const cwd = mkdtempSync(resolve(".install-"));
const json = (path, data) =>
  writeFileSync(cwd + "/" + path, JSON.stringify(data));
try {
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  mkdirSync(cwd + "/src");
  writeFileSync(cwd + "/src/css.d.ts", readFileSync("examples/css.d.ts"));
  writeFileSync(cwd + "/src/styles.css", '@import "tailwindcss";');
  json("package.json", {
    name: "installation-test",
    private: true,
    dependencies: JSON.parse(readFileSync("package.json")).dependencies,
  });
  json("components.json", {
    $schema: "https://ui.shadcn.com/schema.json",
    style: "new-york",
    rsc: false,
    tsx: true,
    tailwind: {
      config: "",
      css: "src/styles.css",
      baseColor: "neutral",
      cssVariables: true,
    },
    aliases: {
      components: "@/components",
      utils: "@/lib/utils",
      ui: "@/components/ui",
      lib: "@/lib",
      hooks: "@/hooks",
    },
  });
  json("tsconfig.json", {
    extends: "../tsconfig.json",
    compilerOptions: { paths: { "@/*": ["./src/*"] } },
    include: ["src"],
  });
  // Check one item at a time so a different item cannot mask a missing file.
  for (const item of items) {
    const dir = cwd + "/isolated/" + item.name;
    const entry = JSON.parse(routes.get("/" + item.name + ".json"));
    for (const file of entry.files) {
      const path = dir + "/" + file.path;
      mkdirSync(resolve(path, ".."), { recursive: true });
      writeFileSync(path, file.content);
    }
    const result = await build({
      entryPoints: [dir + "/ui/free/" + item.name + "/" + item.name + ".tsx"],
      outdir: dir + "/dist",
      bundle: true,
      write: false,
      metafile: true,
      packages: "external",
    });
    for (const output of Object.values(result.metafile.outputs))
      for (const dep of output.imports) {
        if (dep.external)
          assert(
            ["react", "react-dom", ...(item.dependencies || [])].some(
              (n) => dep.path === n || dep.path.startsWith(n + "/"),
            ),
            item.name + " undeclared " + dep.path,
          );
      }
  }
  const urls = [...routes.keys()].map(
    (p) => "http://127.0.0.1:" + server.address().port + p,
  );
  mkdirSync(cwd + "/home");
  const env = {
    ...process.env,
    HOME: cwd + "/home",
    NO_PROXY: "localhost,127.0.0.1",
    npm_config_ignore_scripts: "true",
    npm_config_audit: "false",
    npm_config_fund: "false",
    SHADCN_DISABLE_TELEMETRY: "1",
  };
  await run(resolve("node_modules/.bin/shadcn"), ["add", "-y", ...urls], {
    cwd,
    env,
    timeout: 180000,
  });
  for (const item of items)
    for (const file of item.files) {
      const path =
        cwd + "/" + file.target.replace("@components", "src/components");
      assert(existsSync(path), file.path);
      assert(readFileSync(path, "utf8").trim().length > 0);
    }
  await build({
    entryPoints: items.map(
      (i) =>
        cwd +
        "/" +
        i.files
          .find((f) => f.path.endsWith(".tsx"))
          .target.replace("@components", "src/components"),
    ),
    outdir: cwd + "/bundle",
    bundle: true,
    write: false,
  });
  await run(resolve("node_modules/.bin/tsc"), ["--noEmit"], { cwd });
  console.log(items.length, "components installed and typechecked");
  for (const name of ["uileap-skill", "uileap-skill-claude"]) {
    const path = "/" + name + ".json";
    const body = readFileSync("public/r" + path);
    routes.set(path, body);
    const url = "http://127.0.0.1:" + server.address().port + path;
    await run(resolve("node_modules/.bin/shadcn"), ["add", "-y", url], {
      cwd, env, timeout: 60000,
    });
    const dir = name.endsWith("-claude") ? ".claude" : ".agents";
    for (const file of JSON.parse(body).files) {
      const installed = readFileSync(resolve(cwd, dir, file.path), "utf8");
      assert(installed === file.content, name + " mismatch in " + file.path);
    }
    console.log(name, "installed and verified");
  }
} catch (error) {
  console.error(error.stdout, error.stderr);
  throw error;
} finally {
  server.close();
  rmSync(cwd, { recursive: true, force: true });
}
