// Inspect a trusted local fixture in isolated contexts. No arbitrary JS in plans.
import { createRequire } from "node:module";
import { join } from "node:path";
import { writeFileSync } from "node:fs";
const check = (ok, msg) => {
  if (!ok) throw Error(msg);
};
function inspect() {
  const out = [],
    items = [],
    root = document.documentElement;
  const review = [];
  let uncertain = 0;
  function path(el) {
    const parts = [];
    while (el && el !== document.body) {
      if (el.id) {
        parts.unshift("#" + CSS.escape(el.id));
        break;
      }
      parts.unshift(
        el.localName +
          ":nth-child(" +
          (Array.from(el.parentElement.children).indexOf(el) + 1) +
          ")",
      );
      el = el.parentElement;
    }
    return parts.join(" > ") || "body";
  }
  // Resolve opaque CSS Color 4 tokens through the browser's sRGB conversion.
  // Blended colors, layers and images still need composited inspection.
  const cache = new Map();
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext("2d", {willReadFrequently:true});
  function rgb(s) {
    if (cache.has(s)) return cache.get(s);
    let value = s.match(/^rgb\((\d+), (\d+), (\d+)\)$/)?.slice(1).map(Number);
    if (!value && ctx && /^(?:oklch|oklab|lab|lch|color)\(/.test(s) &&
        !s.includes("/") && CSS.supports("color",s)) {
      ctx.clearRect(0,0,1,1);
      ctx.fillStyle="transparent";
      ctx.fillStyle=s;
      ctx.fillRect(0,0,1,1);
      const [r,g,b,a]=ctx.getImageData(0,0,1,1).data;
      if (a===255) value=[r,g,b];
    }
    cache.set(s,value);
    return value;
  }
  function light(a) {
    return a
      .map((n) => n / 255)
      .reduce(
        (sum, n, i) =>
          sum +
          [0.2126, 0.7152, 0.0722][i] *
            (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4),
        0,
      );
  }
  function contrast(el, s) {
    const fg = rgb(s.color);
    if (!fg || s.textShadow !== "none") return;
    let bg;
    for (let p = el; p; p = p.parentElement) {
      const b = getComputedStyle(p);
      if (
        +b.opacity !== 1 ||
        b.mixBlendMode !== "normal" ||
        b.filter !== "none"
      )
        return;
      if (!bg) {
        if (b.backgroundImage !== "none") return;
        bg = rgb(b.backgroundColor);
        if (!bg && b.backgroundColor !== "rgba(0, 0, 0, 0)") return;
      }
    }
    if (!bg) return;
    const a = light(fg),
      b = light(bg);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  }
  const overflow = root.scrollWidth - root.clientWidth;
  if (overflow > 1)
    out.push({
      rule: "overflow",
      selector: "html",
      observed: overflow,
      fix: "Find the first overflowing container. Reflow it without hiding the page scrollbar.",
    });
  // Closed disclosures may retain geometry for children outside the rendered summary.
  function collapsed(el) {
    for (let p = el.parentElement; p; p = p.parentElement) {
      if (
        p.matches("details:not([open])") &&
        !p.querySelector(":scope > summary")?.contains(el)
      )
        return true;
    }
    return false;
  }
  for (const el of document.querySelectorAll("body *")) {
    if (
      collapsed(el) ||
      (el.checkVisibility &&
        !el.checkVisibility({
          opacityProperty: true,
          visibilityProperty: true,
        }))
    )
      continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || el.closest("[hidden],[inert]")) continue;
    const s = getComputedStyle(el);
    if (s.visibility !== "visible" || +s.opacity === 0) continue;
    const control = el.matches(
      "button,a[href],input,select,textarea,[role=button],[role=tab]",
    );
    const text = Array.from(el.childNodes).some(
      (n) => n.nodeType === 3 && n.textContent.trim(),
    );
    if (!control && !text && !el.matches("img,svg")) continue;
    const selector = path(el);
    if (
      control &&
      el.matches("button,[role=button],a[href]") &&
      !el.innerText?.trim() &&
      !el.getAttribute("aria-label")?.trim() &&
      !el.getAttribute("aria-labelledby") &&
      !el.title &&
      !el.querySelector("img[alt],svg title")
    )
      out.push({
        rule: "name",
        selector,
        fix: "Verify the accessibility tree and supply an action name.",
      });
    // Count visible clipping, but not a semantic 1px alternative for a visual counter.
    const srText = text && !control && el.tabIndex < 0 && !el.isContentEditable &&
      !el.querySelector("a,button,input,textarea,select,[tabindex]") &&
      s.position === "absolute" && r.width <= 1 && r.height <= 1 &&
      s.clipPath === "inset(50%)" && s.whiteSpace === "nowrap";
    if (
      !srText && (control || text) &&
      !el.matches("input,textarea") &&
      el.clientWidth &&
      ((el.scrollWidth > el.clientWidth + 2 &&
        /hidden|clip/.test(s.overflowX)) ||
        (el.scrollHeight > el.clientHeight + 2 &&
          /hidden|clip/.test(s.overflowY)))
    )
      out.push({
        rule: "clip",
        selector,
        fix: "Allow the label to wrap or increase its available space.",
      });
    if (control && r.width < 24 && r.height < 24)
      review.push({
        selector,
        reason:
          "Check target spacing or an equivalent accessible action under WCAG 2.5.8.",
      });
    if (text && !srText && !el.matches(":disabled")) {
      const ratio = contrast(el, s);
      const threshold =
        parseFloat(s.fontSize) >= (+s.fontWeight >= 700 ? 18.67 : 24) ? 3 : 4.5;
      if (!ratio) {
        uncertain++;
        review.push({
          selector,
          reason:
            "Contrast unmeasured. Sample the composited background and foreground.",
          threshold,
        });
      } else if (ratio < threshold)
        out.push({
          rule: "contrast",
          selector,
          observed: +ratio.toFixed(2),
          threshold,
          fix: "Verify the composited surface and adjust the foreground role.",
        });
    }
    if (items.length < 250 && (control || el.matches("h1,h2,h3")))
      items.push({
        selector,
        width: Math.round(r.width),
        height: Math.round(r.height),
        font: s.fontSize,
        weight: s.fontWeight,
        color: s.color,
        background: s.backgroundColor,
      });
  }
  const headings = Array.from(
    document.querySelectorAll("h1,h2,h3,h4,h5,h6"),
  ).filter((h) => h.getClientRects().length && !collapsed(h));
  for (const [i, h] of headings.entries()) {
    if (
      h.tagName === "H1" &&
      headings.slice(0, i).some((e) => e.tagName === "H1")
    )
      review.push({
        selector: path(h),
        reason:
          "Multiple visible top headings. Verify the primary task is unambiguous.",
      });
    if (i && +h.tagName[1] > +headings[i - 1].tagName[1] + 1)
      review.push({
        selector: path(h),
        reason: "Heading level skipped. Check reading order.",
      });
  }
  const nav = performance.getEntriesByType("navigation")[0];
  const resources = performance.getEntriesByType("resource");
  return {
    out,
    items,
    uncertain,
    review,
    metrics: {
      nodes: document.getElementsByTagName("*").length,
      requests: resources.length + 1,
      bytes: resources.reduce(
        (n, r) => n + r.transferSize,
        nav?.transferSize || 0,
      ),
      loadMs: Math.round(nav?.loadEventEnd || 0),
    },
  };
}
async function act(page, a, i, record, report) {
  const { op, selector, value, property } = a;
  const el = page.locator(selector);
  const fail = (fix) =>
    report.findings.push({
      case: record.case,
      step: i,
      selector,
      rule: "assert",
      fix,
    });
  if (op === "wait") {
    await page.waitForTimeout(value);
    return;
  }
  if (op === "press") {
    await page.keyboard.press(value);
    return;
  }
  if (op === "hidden") {
    if (!(await el.isHidden())) fail("Expected a hidden or removed element.");
    return;
  }
  if ((await el.count()) !== 1) {
    fail(
      "Expected one matching element for " +
        op +
        ". Check the trigger and previous state.",
    );
    return;
  }
  if (op === "click" || op === "focus" || op === "hover") {
    await el[op]();
    return;
  }
  if (op === "fill") {
    await el.fill(value);
    return;
  }
  if (op === "sample") {
    const frames = await el.evaluate(
      async (e, { property, value }) => {
        const rows = [],
          start = performance.now();
        do {
          const s = getComputedStyle(e);
          rows.push([
            Math.round(performance.now() - start),
            s.getPropertyValue(property),
          ]);
          await new Promise((done) => requestAnimationFrame(() => done()));
        } while (performance.now() - start < value && rows.length < 240);
        return rows;
      },
      { property, value },
    );
    const distinct = new Set(frames.map(([, v]) => v)).size;
    record.traces.push({ step: i, selector, property, frames });
    if (!frames[0][1] || distinct < a.min || distinct > a.max)
      fail("Check the sampled motion range and reduced-motion policy.");
    return;
  }
  const actual = await el.evaluate(
    (e, { op, property }) => {
      if (op === "attribute") return e.getAttribute(property);
      if (op === "css") return getComputedStyle(e).getPropertyValue(property);
      if (op === "focused") return document.activeElement === e;
      if (op === "text") return e.textContent.trim();
      if (op === "value")
        return e.matches("input,textarea,select") ? e.value : null;
    },
    { op, property },
  );
  if (op === "visible" ? !(await el.isVisible()) : actual !== value)
    fail(
      "Expected " +
        op +
        " " +
        (property || "") +
        " to match the case. Review the preceding action.",
    );
}
export async function render(config, dir, report) {
  const {
    url,
    widths = [320, 390, 768, 1024, 1440],
    themes = ["light", "dark"],
    modes = ["no-preference", "reduce"],
    steps = [],
    budgets = {},
    requireMotionEvidence = false,
    largeText = false,
    height = 900,
    firstView = [],
    ready = "body",
  } = config;
  const target = new URL(url);
  check(
    target.protocol === "http:" &&
      ["localhost", "127.0.0.1", "[::1]"].includes(target.hostname) &&
      !target.username &&
      !target.password,
    "Use a trusted HTTP loopback URL",
  );
  check(
    Object.keys(config).every((k) =>
      [
        "url",
        "widths",
        "themes",
        "modes",
        "steps",
        "budgets",
        "requireMotionEvidence",
        "largeText",
        "height",
        "firstView",
        "ready",
      ].includes(k),
    ),
    "Unknown browser option",
  );
  check(
    Number.isInteger(height) && height >= 320 && height <= 2560,
    "Invalid viewport height",
  );
  check(
    Array.isArray(firstView) &&
      firstView.length <= 20 &&
      firstView.every(
        (s) => typeof s === "string" && s.trim() && s.length <= 256,
      ) &&
      new Set(firstView).size === firstView.length,
    "Invalid firstView selectors",
  );
  for (const [values, ok] of [
    [widths, (n) => Number.isInteger(n) && n >= 280 && n <= 2560],
    [themes, (s) => ["light", "dark"].includes(s)],
    [modes, (s) => ["no-preference", "reduce"].includes(s)],
  ]) {
    check(
      Array.isArray(values) &&
        values.length &&
        new Set(values).size === values.length &&
        values.every(ok),
      "Invalid browser matrix",
    );
  }
  check(
    widths.length * themes.length * modes.length <= 48 &&
      Array.isArray(steps) &&
      steps.length <= 100 &&
      typeof largeText === "boolean",
    "Invalid case count",
  );
  check(typeof requireMotionEvidence === "boolean", "Invalid motion evidence flag");
  if (requireMotionEvidence) {
    const samples = steps.filter(a => a.op === "sample");
    const animated = samples.filter(a => a.mode === "no-preference");
    check(animated.every(a=>a.min>=3), "Motion evidence needs an intermediate frame beyond the two endpoints");
    check(modes.length === 2 && animated.length > 0 && animated.every(a =>
      samples.some(b => b.mode === "reduce" && b.selector === a.selector &&
        b.property === a.property && b.max === 1)),
      "Pair normal motion samples with a static reduced sample for each selector and property");
  }
  for (const [key, v] of Object.entries(budgets))
    check(
      ["nodes", "requests", "bytes", "loadMs"].includes(key) &&
        Number.isFinite(v) &&
        v >= 0,
      "Invalid budget",
    );
  for (const a of steps) {
    check(
      [
        "click",
        "focus",
        "hover",
        "press",
        "fill",
        "wait",
        "visible",
        "hidden",
        "attribute",
        "css",
        "focused",
        "text",
        "value",
        "sample",
        "capture",
      ].includes(a.op),
      "Unknown step",
    );
    if (!["press", "wait", "capture"].includes(a.op))
      check(typeof a.selector === "string" && a.selector, "Missing selector");
    if (a.op === "focused")
      check(typeof a.value === "boolean", "Expected boolean for focus");
    if (["fill", "press", "css", "text", "value"].includes(a.op))
      check(typeof a.value === "string", "Expected string for action");
    if (a.op === "attribute")
      check(
        a.value === null || typeof a.value === "string",
        "Expected attribute string or null",
      );
    if (a.mode) check(modes.includes(a.mode), "Step mode outside matrix");
    if (["css", "sample", "attribute"].includes(a.op))
      check(typeof a.property === "string" && a.property, "Missing property");
    if (["wait", "sample"].includes(a.op))
      check(
        Number.isInteger(a.value) && a.value > 0 && a.value <= 3000,
        "Invalid duration",
      );
    if (a.op === "sample")
      check(
        Number.isInteger(a.min) &&
          Number.isInteger(a.max) &&
          a.min >= 1 &&
          a.max >= a.min,
        "Define motion sample min/max",
      );
  }
  const browser = await launch();
  report.browser = browser.version();
  try {
    for (const width of widths)
      for (const theme of themes)
        for (const mode of modes) {
          const id = [width, theme, mode].join("-");
          const context = await browser.newContext({
            viewport: { width, height },
            colorScheme: theme,
            reducedMotion: mode,
            serviceWorkers: "block",
            acceptDownloads: false,
          });
          try {
            const record = {
              case: id,
              screenshots: [],
              traces: [],
              states: [],
              actions: 0,
              steps: [],
              blocked: 0,
            };
            report.checks.push(record);
            await context.route("**/*", (route) => {
              const req = route.request();
              if (
                new URL(req.url()).origin === target.origin &&
                ["GET", "HEAD"].includes(req.method())
              )
                return route.continue();
              record.blocked++;
              return route.abort();
            });
            await context.routeWebSocket("**/*", (socket) => socket.close());
            const page = await context.newPage();
            page.setDefaultTimeout(4000);
            page.on("pageerror", () =>
              report.findings.push({
                rule: "runtime",
                case: id,
                selector: "document",
                fix: "Reproduce the uncaught exception in the local browser console.",
              }),
            );
            page.on("response", (res) => {
              if (res.status() >= 400)
                report.findings.push({
                  rule: "runtime",
                  case: id,
                  selector: "response-" + res.status(),
                  fix: "Review failed resource delivery in the fixture.",
                });
            });
            const response = await page.goto(target.href, { timeout: 15000 });
            check(response?.ok(), "Local page failed to load");
            await page.locator(ready).waitFor({ state: "visible" });
            if (largeText && width === 320)
              await page.addStyleTag({
                content: "html{font-size:125%!important}",
              });
            await page.evaluate(() => document.fonts.ready);
            async function shot(state) {
              const file = id + "-" + state + ".png";
              const { out, ...details } = await page.evaluate(inspect);
              if (state === "initial" && firstView.length) {
                details.firstView = await page.evaluate(
                  (selectors) =>
                    selectors.map((selector) => {
                      const matches = document.querySelectorAll(selector);
                      if (matches.length !== 1)
                        return {
                          selector,
                          reason: matches.length ? "ambiguous" : "missing",
                        };
                      const el = matches[0];
                      const { x, y, width, height } =
                        el.getBoundingClientRect();
                      const rect = { x, y, width, height };
                      let reason = null;
                      if (
                        !width ||
                        !height ||
                        !el.checkVisibility({
                          opacityProperty: true,
                          visibilityProperty: true,
                        })
                      )
                        reason = "hidden";
                      else if (
                        el.matches(":disabled,[aria-disabled=true]") ||
                        el.closest("[inert]")
                      )
                        reason = "disabled";
                      else if (
                        x < -0.5 ||
                        y < -0.5 ||
                        x + width > innerWidth + 0.5 ||
                        y + height > innerHeight + 0.5
                      )
                        reason = "outside";
                      else if (
                        !el.contains(
                          document.elementFromPoint(
                            x + width / 2,
                            y + height / 2,
                          ),
                        )
                      )
                        reason = "covered";
                      return { selector, rect, reason };
                    }),
                  firstView,
                );
                for (const item of details.firstView)
                  if (item.reason)
                    out.push({
                      rule: "firstView",
                      selector: item.selector,
                      observed: item.reason,
                      fix:
                        "Check the declared primary action before scrolling (" +
                        item.reason +
                        "). Preserve hit size and reduce preceding content.",
                    });
              }
              record.states.push({ state, ...details });
              report.findings.push(
                ...out.map((f) => ({ ...f, case: id, step: state })),
              );
              for (const [k, v] of Object.entries(budgets))
                if (details.metrics[k] > v)
                  report.findings.push({
                    rule: "budget",
                    case: id,
                    step: state,
                    selector: k,
                    observed: details.metrics[k],
                    threshold: v,
                    fix: "Compare the measured cost to the project budget under the same conditions.",
                  });
              writeFileSync(
                join(dir, file),
                await page.screenshot({
                  mask: [
                    page.locator(
                      "input,textarea,[data-private],[contenteditable=true]",
                    ),
                  ],
                }),
                { flag: "wx" },
              );
              record.screenshots.push(file);
            }
            await shot("initial");
            for (const [i, a] of steps.entries()) {
              if (a.mode && a.mode !== mode) continue;
              const count = report.findings.length;
              const start = performance.now();
              const step = {
                index: i,
                op: a.op,
                selector: a.selector,
                status: "incomplete",
              };
              record.steps.push(step);
              if (a.op === "capture") await shot("step-" + i);
              else await act(page, a, i, record, report);
              step.elapsedMs = Math.round(performance.now() - start);
              step.status = report.findings
                .slice(count)
                .some((f) => f.rule === "assert")
                ? "failed"
                : "completed";
              record.actions++;
            }
            if (steps.length) await shot("final");
            if (record.blocked)
              report.findings.push({
                rule: "runtime",
                case: id,
                selector: "network",
                fix: "Blocked resources or requests. Use a self-contained fixture before trusting this run.",
              });
          } finally {
            await context.close();
          }
        }
  } finally {
    await browser.close();
  }
}

// Compare trusted, already redacted screenshots on an isolated blank page.
export async function compareImages(paths, output, tolerance) {
  const { readFileSync, existsSync } = await import("node:fs");
  check(
    Number.isInteger(tolerance) && tolerance >= 0 && tolerance <= 255,
    "Invalid channel tolerance",
  );
  check(
    output?.endsWith(".png") && !existsSync(output),
    "Use a fresh .png destination",
  );
  const images = paths.map((path) => {
    const bytes = readFileSync(path);
    check(
      bytes.length <= 32000000 &&
        bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a" &&
        bytes.readUInt32BE(16) * bytes.readUInt32BE(20) <= 16000000,
      "Use PNG files up to 16 megapixels",
    );
    return bytes.toString("base64");
  });
  const browser = await launch();
  try {
    const page = await browser.newPage({ offline: true });
    const { png, ...result } = await page.evaluate(
      async ({ images, tolerance }) => {
        const [a, b] = await Promise.all(
          images.map(async (data) => {
            const img = new Image();
            img.src = "data:image/png;base64," + data;
            await img.decode();
            return img;
          }),
        );
        const { width, height } = a;
        if (width !== b.width || height !== b.height)
          throw Error("Capture both views at identical dimensions");
        const c = document.createElement("canvas");
        c.width = width;
        c.height = height;
        const ctx = c.getContext("2d", { willReadFrequently: true });
        const [base, next] = [a, b].map((img) => {
          ctx.clearRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0);
          return ctx.getImageData(0, 0, width, height).data;
        });
        const mask = ctx.createImageData(width, height);
        let changed = 0,
          left = width,
          right = -1,
          top = height,
          bottom = -1;
        for (let i = 0; i < base.length; i += 4) {
          let delta = 0;
          for (let k = 0; k < 4; k++)
            delta = Math.max(delta, Math.abs(base[i + k] - next[i + k]));
          if (delta <= tolerance) continue;
          const x = (i / 4) % width,
            y = Math.floor(i / 4 / width);
          changed++;
          left = Math.min(left, x);
          right = Math.max(right, x);
          top = Math.min(top, y);
          bottom = y;
          mask.data[i] = 255;
          mask.data[i + 2] = 80;
          mask.data[i + 3] = 255;
        }
        ctx.putImageData(mask, 0, 0);
        return {
          png: c.toDataURL().split(",")[1],
          width,
          height,
          changed,
          fraction: changed / (width * height),
          bounds: changed ? { left, top, right, bottom } : null,
          tolerance,
        };
      },
      { images, tolerance },
    );
    writeFileSync(output, Buffer.from(png, "base64"), {
      flag: "wx",
      mode: 0o600,
    });
    return result;
  } finally {
    await browser.close();
  }
}

function launch() {
  const host = createRequire(process.cwd() + "/package.json");
  let pw;
  try {
    pw = host("playwright");
  } catch {
    pw = host("playwright-core");
  }
  return pw.chromium.launch({
    executablePath: process.env.UILEAP_CHROMIUM || undefined,
  });
}
