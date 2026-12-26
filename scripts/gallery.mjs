import { build } from "esbuild";
import { createServer } from "node:http";
import { strict as assert } from "node:assert";
const test = process.argv.includes("--test");
const { outputFiles } = await build({
  entryPoints: ["examples/main.tsx"],
  bundle: true,
  outdir: "dist",
  write: false,
});
const server = createServer((req, res) => {
  const file = outputFiles.find(
    (f) => req.url === "/" + f.path.split(/[\\/]/).pop(),
  );
  if (file)
    return res
      .writeHead(200, {
        "Content-Type": req.url.endsWith(".css")
          ? "text/css"
          : "text/javascript",
      })
      .end(file.contents);
  res
    .writeHead(200, { "Content-Type": "text/html" })
    .end(
      `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>UILeap · Preferences</title><link rel="stylesheet" href="/main.css"><div id="root"></div><script>document.documentElement.dataset.theme=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"</script><script src="/main.js"></script></html>`,
    );
});
await new Promise((resolve) =>
  server.listen(test ? 0 : 4173, "127.0.0.1", resolve),
);
const url = "http://127.0.0.1:" + server.address().port;
console.log(url);
if (test) {
  const { chromium } = await import("playwright-core");
  const browser = await chromium.launch({
    executablePath: process.env.CHROME || "/usr/bin/chromium",
  });
  try {
    for (const width of [1440, 390, 320]) {
      const page = await browser.newPage({
        viewport: { width, height: 850 },
        colorScheme: width === 320 ? "dark" : "light",
        reducedMotion: width === 390 ? "reduce" : "no-preference",
      });
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.setDefaultTimeout(4500);
      await page.goto(url);
      await page
        .getByRole("button", { name: "Follow", exact: true })
        .press("Space");
      await page.getByRole("button", { name: "Following" }).waitFor();
      await page.getByRole("switch").click();
      await page.getByText("Save preferences").click();
      await page
        .locator("output")
        .filter({ hasText: "Weekly digest off" })
        .waitFor();
      await page.getByText("What gets saved?").press("Enter");
      await page.getByText(/keeps your choices/).waitFor();
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      assert.deepEqual(errors, []);
      await page.close();
      console.log(width, "passed");
    }
  } finally {
    await browser.close();
    server.close();
  }
}
