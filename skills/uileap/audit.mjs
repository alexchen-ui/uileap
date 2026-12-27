// Read-only. AST mode loads parsers from the trusted host project.
import { createRequire } from "node:module";
import { createHash } from "node:crypto";
const host = createRequire(process.cwd() + "/package.json");
import { lstatSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve, relative } from "node:path";
const args = process.argv.slice(2);
const json = args.includes("--json");
const strict = args.includes("--strict");
const roots = args.filter((a) => !a.startsWith("--"));
if (
  !roots.length ||
  args.some(
    (a) => a.startsWith("--") && !["--json", "--strict", "--ast"].includes(a),
  )
) {
  console.error(
    "Usage: node audit.mjs [--ast] [--json] [--strict] <file or directory> ...",
  );
  process.exit(2);
}
const seen = new Set(),
  findings = [],
  errors = [];
const skip =
  /^(node_modules|dist|build|coverage|vendor|Pods|android|ios|out|target|__snapshots__)$/;
const rules = [
  [
    "color",
    /(?:^|[\s:,("'=])(?:#(?:[a-f\d]{3,4}|[a-f\d]{6}|[a-f\d]{8})\b|(?:rgba?|hsla?|oklch)\()/i,
    "Map literals to a semantic role. Review theme declarations and official brand marks separately.",
  ],
  [
    "palette",
    /\b(?:bg|text|border|ring|fill|stroke)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}\b/,
    "Use the host semantic utility for this state.",
  ],
  [
    "gradient",
    /(?:linear|radial|conic)-gradient\(|\bLinearGradient\b|\bbg-gradient-/i,
    "Check that this is deliberate artwork or a functional data scale.",
  ],
  [
    "copy",
    /\b(?:eyebrow|kicker|overline|uppercase)\b/i,
    "Remove redundant heading captions and preserve natural casing.",
  ],
  [
    "type",
    /\b(?:fontSize|font-size)\s*:\s*['"]?\d|\btext-\[\d/i,
    "Use a named type role or the native text scale.",
  ],
  [
    "focus",
    /\boutline\s*:\s*(?:none|0\b)|\boutline-none\b/i,
    "Verify visible keyboard focus on every background before removing a default outline.",
  ],
  [
    "width",
    /\b100vw\b|\bwidth\s*:\s*['"]?\d{3,}(?:px|\b)/i,
    "Check container reflow at 320 and 390. Use available width for panels.",
  ],
  [
    "motion",
    /\b(?:duration|stiffness|damping)\s*:\s*\d|\b(?:transition|animation)(?:-duration)?\s*:[^;]*\d(?:ms|s)\b/i,
    "Reuse a preset and test interruption and reduced motion.",
  ],
  [
    "pointer",
    /<(?:div|span|View)\b[^>]*\b(?:onClick|onPress)\s*=/,
    "Prefer a button or Pressable. Test activation and accessible name.",
  ],
  [
    "native",
    /<Pressable\b[^>]*>/g,
    "Confirm role, accessible name and disabled state on device.",
  ],
  [
    "image",
    /<img\b[^>]*>/g,
    "Add informative alt text or empty alt for decoration.",
  ],
];
function analyze(file, source) {
  function add(rule, line, anchor, fix) {
    findings.push({
      file,
      line,
      rule,
      anchor: createHash("sha256").update(anchor).digest("hex").slice(0, 16),
      fix: fix || rules.find((r) => r[0] === rule)[2],
    });
  }
  function style(prop, value, line) {
    // A formatted media timestamp cannot be an animation duration.
    if (prop === "duration" && /^(?:\d+:)?\d+:[0-5]\d$/.test(value)) return;
    const key = prop.replace(/-([a-z])/g, (_, l) => l.toUpperCase());
    for (const [rule, re] of rules.slice(0, 8)) {
      if (re.test(prop + ":" + value)) add(rule, line, key + value);
    }
  }
  if (/\.html?$/i.test(file)) {
    let html;
    try { html = host("node-html-parser"); }
    catch { html = host("next/dist/compiled/node-html-parser"); }
    const root = html.parse(source, { lowerCaseTagName: true });
    const css = host("postcss");
    let offset = 0, line = 1;
    for (const item of root.querySelectorAll("*")) {
      const [start] = item.range;
      while (offset < start) if (source[offset++] === "\n") line++;
      const tag = item.rawTagName.toLowerCase();
      const attrs = Object.fromEntries(Object.entries(item.rawAttributes).map(([k,v]) => [k.toLowerCase(), v]));
      if (tag === "img" && !Object.hasOwn(attrs, "alt")) add("image", line, tag + attrs.src);
      if (["div","span"].includes(tag) && Object.hasOwn(attrs, "onclick")) add("pointer", line, tag + attrs.onclick);
      if (attrs.style) css.parse("x{" + attrs.style + "}").walkDecls(d => style(d.prop, d.value, line));
      if (tag === "style") {
        const header = source.slice(start,source.indexOf(">",start)+1);
        const base = line + header.split("\n").length - 2;
        css.parse(item.rawText, {from:file}).walkDecls(d => style(d.prop,d.value,base+d.source.start.line));
      }
    }
    return;
  }
  if (/\.s?css$/i.test(file)) {
    const parser = host(file.endsWith(".scss") ? "postcss-scss" : "postcss");
    const tree = parser.parse(source, { from: file });
    tree.walkDecls((d) => style(d.prop, d.value, d.source.start.line));
    tree.walkRules((r) => {
      if (/\.(eyebrow|overline|kicker)\b/i.test(r.selector))
        add("copy", r.source.start.line, r.selector);
    });
    return;
  }
  const ts = host("typescript");
  const kind = /\.(?:ts|mts|cts)$/i.test(file)
    ? ts.ScriptKind.TS
    : ts.ScriptKind.TSX;
  const tree = ts.createSourceFile(
    file,
    source,
    ts.ScriptTarget.Latest,
    true,
    kind,
  );
  if (tree.parseDiagnostics.length) {
    const d = tree.parseDiagnostics[0];
    throw Error(
      "Parse failure at line " +
        (tree.getLineAndCharacterOfPosition(d.start || 0).line + 1) +
        ". " +
        ts.flattenDiagnosticMessageText(d.messageText, " "),
    );
  }
  function walk(n) {
    const line = () =>
      tree.getLineAndCharacterOfPosition(n.getStart(tree)).line + 1;
    if (ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n)) {
      const tag = n.tagName.getText(tree),
        props = new Map();
      let spread = false;
      for (const a of n.attributes.properties) {
        if (ts.isJsxSpreadAttribute(a)) {
          spread = true;
          continue;
        }
        const key = a.name.getText(tree),
          val = a.initializer;
        props.set(key, val);
        if (
          val &&
          ["className", "class", "color", "fill", "stroke", "bg"].includes(key)
        ) {
          const literal = ts.isJsxExpression(val) ? val.expression : val;
          if (literal && ts.isStringLiteralLike(literal))
            style(key, literal.text, line());
        }
      }
      const mark = (rule, fix) =>
        add(rule, line(), tag + ":" + [...props.keys()].sort().join(","), fix);
      if (
        ["div", "span", "View"].includes(tag) &&
        (props.has("onClick") || props.has("onPress"))
      )
        mark("pointer");
      if (
        !spread &&
        ["Pressable", "TouchableOpacity"].includes(tag) &&
        !props.has("accessibilityRole") &&
        !props.has("role")
      )
        mark("native");
      if (!spread && tag === "img" && !props.has("alt")) mark("image");
      if (
        !spread &&
        tag === "button" &&
        !props.has("aria-label") &&
        !props.has("aria-labelledby") &&
        (ts.isJsxSelfClosingElement(n) ||
          n.parent.children.every((c) =>
            ts.isJsxText(c)
              ? !c.text.trim()
              : ts.isJsxSelfClosingElement(c) &&
                /Icon$/.test(c.tagName.getText(tree)),
          ))
      )
        mark(
          "name",
          "Provide a visible action or accessible name for the icon button.",
        );
      if (
        tag === "TextInput" &&
        !spread &&
        !props.has("accessibilityLabel") &&
        !props.has("accessibilityLabelledBy")
      )
        mark("name", "Connect the native field to its accessible label.");
    }
    if (ts.isPropertyAssignment(n)) {
      const key = n.name.getText(tree).replace(/["']/g, "");
      if (
        /^(?:color|tintColor|backgroundColor|borderColor|background|fontSize|outline|width|duration|damping|stiffness|animation|transition|textTransform)$/.test(
          key,
        )
      ) {
        if (
          ts.isStringLiteralLike(n.initializer) ||
          ts.isNumericLiteral(n.initializer)
        )
          style(key, n.initializer.text, line());
      }
    }
    ts.forEachChild(n, walk);
  }
  walk(tree);
}

function scan(path) {
  const stat = lstatSync(path);
  if (stat.isSymbolicLink()) return;
  if (stat.isDirectory()) {
    for (const name of readdirSync(path).sort()) {
      if (!name.startsWith(".") && !skip.test(name)) visit(join(path, name));
    }
    return;
  }
  if (
    !stat.isFile() ||
    seen.has(path) ||
    !/\.(?:[cm]?[jt]sx?|css|scss|html?)$/i.test(path) ||
    /\.(?:min\.js|d\.ts)$/.test(path)
  )
    return;
  if (stat.size > 2000000) throw Error("File exceeds 2 MB");
  const file = relative(process.cwd(), path);
  const source = readFileSync(path, "utf8");
  seen.add(path);
  if (args.includes("--ast")) return analyze(file, source);
  const lines = source
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "))
    .split(/\r?\n/);
  lines.forEach((line, i) => {
    if (/^\s*\/\//.test(line)) return;
    for (const [rule, pattern, fix] of rules) {
      const matches = line.match(pattern);
      if (!matches) continue;
      if (
        rule === "native" &&
        matches.every((tag) => /\b(?:accessibilityRole|role)\s*=/.test(tag))
      )
        continue;
      if (rule === "image" && matches.every((tag) => /\balt\s*=/.test(tag)))
        continue;
      findings.push({ file, line: i + 1, rule, fix });
    }
  });
}
function visit(path) {
  try {
    scan(path);
  } catch (e) {
    errors.push({ path, error: e.code || e.message });
  }
}
for (const root of roots) visit(resolve(root));
if (!seen.size) errors.push({ error: "No supported UI files found" });
if (json)
  console.log(
    JSON.stringify(
      {
        files: seen.size,
        inventory: args.includes("--ast")
          ? [...seen].map((f) => relative(process.cwd(), f)).sort()
          : undefined,
        findings,
        errors,
      },
      null,
      2,
    ),
  );
else {
  for (const f of findings)
    console.log(f.file + ":" + f.line + " [" + f.rule + "] " + f.fix);
  for (const e of errors) console.error(e.path || "", e.error);
  console.log(
    seen.size +
      " files, " +
      findings.length +
      " review items. Verify runtime behavior separately.",
  );
}
process.exitCode = errors.length ? 2 : strict && findings.length ? 1 : 0;
