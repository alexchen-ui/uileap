// UILeap project tools. Node 20+. Commands operate relative to the host project.
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  existsSync,
  lstatSync,
  realpathSync,
} from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { render, compareImages } from "./browser.mjs";

const profiles = [
  [
    "editor",
    "editor canvas carousel slides design-tool 编辑 轮播 画布 幻灯片",
    "compact",
    "Persistent canvas, inspector beside selection, drawer on narrow screens",
    "ai-side-panel ai-inline-edit agent-plan agent-tasks",
    "Keep focus, selection and undo history during apply and cancel.",
  ],
  [
    "dashboard",
    "dashboard analytics admin logistics metrics 工作台 后台 数据 看板 物流",
    "compact",
    "Task summary above a filterable list with aligned totals",
    "tabs combobox progress dropdown-menu",
    "Preserve filters during refresh and distinguish no results from no records.",
  ],
  [
    "conversation",
    "chat assistant composer conversation 对话 助手 聊天",
    "balanced",
    "Reading column with a persistent composer",
    "ai-chat ai-composer ai-answer model-picker",
    "Keep drafts on error, stop streaming and label the reply actions.",
  ],
  [
    "marketing",
    "landing homepage marketing website 营销 官网 首页",
    "spacious",
    "Product claim followed by a working preview and one primary link",
    "button action-swap accordion",
    "Use brand artwork only where it explains the product.",
  ],
  [
    "pricing",
    "pricing checkout subscription billing 价格 定价 购买 会员",
    "balanced",
    "Billing terms next to the price and a single checkout action",
    "radio-group button dialog",
    "Pending payment cannot grant access.",
  ],
  [
    "settings",
    "settings form profile account preferences 设置 表单 资料 账户",
    "balanced",
    "One readable column, persistent labels and local recovery",
    "input textarea switch checkbox select",
    "Distinguish staged edits from immediate saves.",
  ],
  [
    "publishing",
    "publish social scheduling approvals 发布 社媒 排期 审批",
    "compact",
    "Preview, destination and final confirmation in reading order",
    "connector-setup agent-approvals agent-routines agent-run",
    "Reauthorize without publishing twice.",
  ],
  [
    "native",
    "native expo ios android mobile 移动 原生 手机",
    "balanced",
    "Safe-area shell with explicit alternatives to gestures",
    "app/bottom-sheet app/bottom-sheet-seat",
    "Preserve draft on rotation and test Back, VoiceOver and TalkBack.",
  ],
  [
    "auth",
    "login signup authentication password \u767b\u5f55 \u6ce8\u518c \u5bc6\u7801",
    "balanced",
    "Identity / credentials / recovery",
    "input button action-swap",
    "Never echo a secret in errors or screenshots.",
  ],
  [
    "commerce",
    "store cart checkout ecommerce \u8d2d\u7269 \u7535\u5546 \u7ed3\u7b97",
    "balanced",
    "Cart / delivery / final amount",
    "radio-group select button",
    "Keep tax, quantity and currency visible at confirmation.",
  ],
  [
    "finance",
    "finance banking invoice ledger \u91d1\u878d \u8d26\u5355 \u94f6\u884c",
    "compact",
    "Balance / activity / transfer review",
    "tabs combobox dialog",
    "Reconcile ambiguous transactions before retry.",
  ],
  [
    "health",
    "clinic medical health patient \u533b\u7597 \u9884\u7ea6 \u533b\u9662",
    "balanced",
    "Provider / available slot / confirmation",
    "select radio-group dialog",
    "Mask personal details even in failure states.",
  ],
  [
    "learning",
    "course education lesson \u6559\u80b2 \u8bfe\u7a0b \u5b66\u4e60",
    "balanced",
    "Syllabus / lesson / next activity",
    "accordion progress button",
    "Progress follows confirmed completion.",
  ],
  [
    "editorial",
    "article blog news journalism \u65b0\u95fb \u535a\u5ba2 \u9605\u8bfb",
    "spacious",
    "Byline / article / references",
    "accordion popover action-swap",
    "Avoid moving the reading column as images load.",
  ],
  [
    "support",
    "support helpdesk ticket \u5ba2\u670d \u5de5\u5355",
    "compact",
    "Inbox / thread / reply",
    "combobox textarea ai-answer",
    "Confirm the recipient before posting.",
  ],
  [
    "travel",
    "travel flight hotel trip \u65c5\u884c \u822a\u73ed \u9152\u5e97",
    "balanced",
    "Search / itinerary / fare",
    "combobox select bottom-sheet",
    "Preserve passengers on fare expiration.",
  ],
  [
    "developer",
    "developer api logs deployment \u5f00\u53d1 \u65e5\u5fd7 \u90e8\u7f72",
    "compact",
    "Environment / timeline / logs",
    "select agent-run agent-approvals",
    "Display environment and revision before approval.",
  ],
  [
    "media",
    "media gallery photo assets \u7d20\u6750 \u76f8\u518c \u56fe\u5e93",
    "balanced",
    "Collection / selection / details",
    "checkbox dialog slider",
    "Keep selected IDs across pagination.",
  ],
  [
    "calendar",
    "schedule calendar meeting \u65e5\u5386 \u4f1a\u8bae \u6392\u671f",
    "compact",
    "Timezone / date / agenda",
    "select tabs popover",
    "Resolve ambiguous daylight saving times before sending.",
  ],
  [
    "community",
    "social community feed \u793e\u533a \u52a8\u6001\u6d41",
    "balanced",
    "Author / post / responses",
    "action-swap textarea dropdown-menu",
    "Roll back a rejected reaction without losing drafts.",
  ],
  [
    "generic",
    "generic general 通用",
    "balanced",
    "Task heading, content and action in source order",
    "button input",
    "Keep host navigation and state ownership.",
  ],
];
// Per-profile layout constraints, intentionally separate from host token values.
const decisions = {
  auth: [
    "Identity / credentials / recovery",
    "Keep the submit action above the keyboard.",
    "Preserve email on failure and return focus to the invalid field.",
  ],
  commerce: [
    "Cart / delivery / final amount",
    "Stack line items before totals.",
    "Revalidate price after edits.",
  ],
  finance: [
    "Balance / activity / transfer review",
    "Keep signs and currency aligned.",
    "Show both parties before transfer.",
  ],
  health: [
    "Provider / available slot / confirmation",
    "Wrap provider names and announce slot loss.",
    "Preserve the date on retry.",
  ],
  learning: [
    "Syllabus / lesson / next activity",
    "Open the outline on demand.",
    "Save the last reading position.",
  ],
  editorial: [
    "Byline / article / references",
    "Keep citations reachable inline.",
    "Restore the precise paragraph after return.",
  ],
  support: [
    "Inbox / thread / reply",
    "Use a back link to the same inbox position.",
    "Keep drafts keyed by ticket.",
  ],
  travel: [
    "Search / itinerary / fare",
    "Stack outbound and return legs.",
    "Keep local time and date visible.",
  ],
  developer: [
    "Environment / timeline / logs",
    "Scroll code locally.",
    "Pause live updates when reading old entries.",
  ],
  media: [
    "Collection / selection / details",
    "Move details below selection.",
    "Preserve focal point when zooming.",
  ],
  calendar: [
    "Timezone / date / agenda",
    "Use an agenda at small widths.",
    "Preserve selected day across views.",
  ],
  community: [
    "Author / post / responses",
    "Place actions after content.",
    "Preserve scroll position on expansion.",
  ],
  editor: [
    "left tools / fluid canvas / inspector",
    "Preserve canvas size. Move inspector to a dismissible sheet.",
    "Selection and inline AI edits use a shared document revision.",
  ],
  dashboard: [
    "summary / filters / sortable results",
    "Wrap filters first. Keep totals aligned and stable.",
    "Use tabular numbers. Announce refresh without hiding existing rows.",
  ],
  conversation: [
    "history / reading column / composer",
    "Collapse history. Reserve the bottom inset for composing.",
    "Announce the final answer once. Avoid moving the reading position on each token.",
  ],
  marketing: [
    "claim / primary link / sample / evidence",
    "Stack sample below the claim and preserve its focal point.",
    "Keep one clear destination. Do not delay the primary action with a reveal.",
  ],
  pricing: [
    "options / total / terms / action",
    "Keep billing frequency beside each amount.",
    "Use tabular amounts. Avoid celebratory motion before payment confirmation.",
  ],
  settings: [
    "section heading / field group / status / save",
    "Let labels and hints wrap before fields shrink.",
    "Keep failed edits. Move focus only to a field that needs correction.",
  ],
  publishing: [
    "preview / destination / schedule / final review",
    "Show the account and timezone even in collapsed mode.",
    "Recheck permissions for each destination. Keep failed items retryable.",
  ],
  native: [
    "safe area / content / sheet / persistent action",
    "Respond to orientation, dynamic text and keyboard insets.",
    "Use host native theme roles. Preserve an alternative to dragging.",
  ],
  generic: [
    "heading / primary content / action",
    "Stack in reading order and keep controls labelled.",
    "Respect reduced motion and the current theme.",
  ],
};

const hash = (value) =>
  createHash("sha256").update(JSON.stringify(value)).digest("hex");
const read = (file) => JSON.parse(readFileSync(file, "utf8"));
const requireThat = (ok, reason) => {
  if (!ok) throw Error(reason);
};
const output = (obj) => console.log(JSON.stringify(obj, null, 2));
// Pair suggestions remain separate from the project's active tokens.
const families = {
  precision: [
    "navy",
    "system-ui",
    "ui-monospace",
    "Use tabular amounts and baseline-aligned units.",
  ],
  reading: [
    "forest",
    "ui-serif",
    "system-ui",
    "Use serif for long-form headings. Keep controls sans.",
  ],
  studio: [
    "indigo",
    "system-ui",
    "ui-monospace",
    "Reserve accent for selection. Keep exported work independent.",
  ],
  commerce: [
    "rust",
    "system-ui",
    "system-ui",
    "Separate prices from terms by weight. Keep renewals legible.",
  ],
  service: [
    "teal",
    "system-ui",
    "system-ui",
    "Use comfortable line height for long translations.",
  ],
};
const palettes = {
  navy: ["#163b72", "#b8d4ff"],
  forest: ["#235538", "#afe6bc"],
  indigo: ["#403090", "#cec5ff"],
  rust: ["#853610", "#ffc7a5"],
  teal: ["#005952", "#91e3dd"],
};
function recommend(id, query) {
  const family = ["finance", "dashboard", "developer", "calendar"].includes(id)
    ? "precision"
    : ["learning", "editorial"].includes(id)
      ? "reading"
      : ["editor", "media", "conversation"].includes(id)
        ? "studio"
        : ["pricing", "commerce", "marketing", "travel"].includes(id)
          ? "commerce"
          : "service";
  const [palette, heading, body, rationale] = families[family];
  const cjk = /[一-龥]/.test(query);
  const fallback = cjk ? ", 'PingFang SC', 'Microsoft YaHei', sans-serif" : "";
  return {
    family,
    palette,
    rationale,
    heading: heading + fallback,
    body: (body === "ui-monospace" ? "system-ui" : body) + fallback,
    data: body === "ui-monospace" ? body : "inherit",
    actionPairs: ["light", "dark"].map((theme, i) => ({
      theme,
      fill: palettes[palette][i],
      ink: i ? "#101010" : "#ffffff",
    })),
    policy:
      "Use existing brand roles first. Approve and measure pairs before assigning tokens.",
  };
}
function rank(query) {
  requireThat(query?.trim(), "Provide a task to search");
  const text = query.normalize("NFKC").toLowerCase();
  const queue = /(?:发布|导出|上传|审核|渲染)(?:任务)?队列|\b(?:publishing|publish|export|upload|review|render) queue\b/.test(text);
  const library = /(?:视频|素材|媒体|文件|图片)(?:资源)?(?:管理|库|中心)|\b(?:video|media|asset|file|photo) (?:management|manager|library|dashboard)\b/.test(text);
  const words = new Set([
    ...text.split(/[^a-z0-9-]+/),
    ...text.split(/[^a-z0-9]+/),
  ]);
  const rows = profiles.map(([id, terms, density, layout, slugs, guard]) => {
    const hits = terms
      .split(" ")
      .filter((w) => (/^[a-z]/.test(w) ? words.has(w) : text.includes(w)));
    if (queue && id === "dashboard") {
      hits.push("work queue");
      slugs = "input filter-toolbar action-button button alert empty-state";
      layout = "Status counts, searchable jobs and inline recovery";
      guard = "Keep rejected jobs visible and focusable. Deduplicate retry and restore the same job on undo.";
    } else if (!queue && library && id === "media") {
      hits.push("asset library");
      slugs = "filter-toolbar file-dropzone dialog copy-button animated-counter toast";
      guard = "Preserve the selection and versions. Track downloads independently of publication.";
    }
    const [regions, narrow, behavior] = decisions[id];
    return {
      id,
      recommendation: recommend(id, text),
      hits,
      score: hits.length + ((queue && id === "dashboard") || (!queue && library && id === "media") ? 4 : 0),
      density,
      layout,
      regions,
      narrow,
      behavior,
      components: slugs.split(" "),
      guard,
    };
  });
  const matches = rows.filter((r) => r.score).sort((a, b) => b.score - a.score);
  return matches.length ? matches : [rows.at(-1)];
}
const root = "design-system";
const pageName = (name) => {
  requireThat(
    /^[a-z][a-z0-9-]{0,62}$/.test(name || ""),
    "Use a lowercase page slug",
  );
  return "pages/" + name + ".json";
};
function local(file) {
  for (const part of [root, join(root, "pages"), join(root, file)]) {
    if (existsSync(part))
      requireThat(
        !lstatSync(part).isSymbolicLink(),
        "Refusing linked design data",
      );
  }
  return join(root, file);
}
const allowed = [
  "regions",
  "narrow",
  "behavior",
  "profile",
  "density",
  "layout",
  "guard",
  "tokens",
  "components",
  "intent",
];
function validate(obj) {
  requireThat(
    obj && Object.getPrototypeOf(obj) === Object.prototype,
    "Expected a JSON object",
  );
  for (const [key, val] of Object.entries(obj)) {
    requireThat(allowed.includes(key), "Unsupported design field " + key);
    if (key === "tokens") {
      requireThat(
        val && Object.getPrototypeOf(val) === Object.prototype,
        "Invalid token map",
      );
      for (const [role, v] of Object.entries(val))
        requireThat(
          /^[a-z][\w-]*$/.test(role) && typeof v === "string" && v.trim(),
          "Expected named token strings",
        );
    } else if (key === "components")
      requireThat(
        Array.isArray(val) && val.every((s) => typeof s === "string"),
        "Invalid component list",
      );
    else
      requireThat(
        typeof val === "string" && val.trim(),
        "Expected text for " + key,
      );
  }
  if (obj.density)
    requireThat(
      ["compact", "balanced", "spacious"].includes(obj.density),
      "Unknown density",
    );
  return obj;
}
function save(file, obj) {
  const path = local(file);
  mkdirSync(join(root, "pages"), { recursive: true });
  writeFileSync(path, JSON.stringify(validate(obj), null, 2) + "\n", {
    flag: "wx",
  });
  return path;
}
function memory(page) {
  const base = validate(read(local("MASTER.json")));
  const file = page && local(pageName(page));
  const overlay = file && existsSync(file) ? validate(read(file)) : {};
  return {
    page: page || null,
    overrides: Object.keys(overlay),
    effective: {
      ...base,
      ...overlay,
      tokens: { ...base.tokens, ...overlay.tokens },
    },
  };
}
const group = {
  color: "theme",
  palette: "theme",
  type: "theme",
  gradient: "theme",
  copy: "theme",
  focus: "accessibility",
  native: "accessibility",
  image: "accessibility",
  pointer: "accessibility",
  contrast: "accessibility",
  name: "accessibility",
  width: "responsive",
  overflow: "responsive",
  firstView: "responsive",
  clip: "responsive",
  motion: "performance",
  budget: "performance",
};
async function review(planPath, dir, previous) {
  requireThat(
    planPath && dir,
    "review requires PLAN.json and a fresh output directory",
  );
  const plan = read(planPath);
  const paths = plan.sources ?? [];
  requireThat(
    Array.isArray(paths) &&
      paths.every((p) => typeof p === "string" && p && !p.startsWith("-")),
    "Invalid source list",
  );
  requireThat(paths.length || plan.browser, "Choose sources or a browser case");
  requireThat(
    Object.keys(plan).every((k) => ["sources", "browser", "page"].includes(k)),
    "Unknown review option",
  );
  const design =
    plan.page || existsSync(local("MASTER.json")) ? memory(plan.page) : null;
  const scope = hash([
    realpathSync("."),
    plan,
    design,
    ...["studio.mjs", "audit.mjs", "browser.mjs"].map((f) =>
      readFileSync(new URL(f, import.meta.url), "utf8"),
    ),
  ]);
  const before = previous && read(join(previous, "report.json"));
  if (before)
    requireThat(
      scope === before.scope && before.complete,
      "Prior review incomplete or scope changed. Start a new baseline.",
    );
  mkdirSync(dir, { mode: 0o700 });
  const report = {
    version: 1,
    scope,
    designProfile: design?.effective.profile,
    started: new Date().toISOString(),
    complete: false,
    files: 0,
    checks: [],
    findings: [],
    errors: [],
  };
  try {
    if (paths.length) {
      const result = spawnSync(
        process.execPath,
        [
          fileURLToPath(new URL("audit.mjs", import.meta.url)),
          "--ast",
          "--json",
          ...paths,
        ],
        { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 },
      );
      requireThat(result.stdout, "Unable to run source audit");
      const data = JSON.parse(result.stdout);
      report.files = data.files;
      report.inventory = data.inventory;
      report.findings.push(...data.findings);
      report.errors.push(...data.errors);
      requireThat(result.status === 0, "Source scan incomplete");
    }
    if (plan.browser) await render(plan.browser, dir, report);
    if (before) {
      requireThat(
        Array.isArray(before.checks) &&
          Array.isArray(before.findings) &&
          before.checks.length === report.checks.length &&
          before.checks.every(
            (c, i) =>
              c.case === report.checks[i].case &&
              c.states.length === report.checks[i].states.length &&
              c.states.every(
                (state, n) =>
                  state.state === report.checks[i].states[n].state &&
                  Object.keys(report.checks[i].states[n].metrics).every((k) =>
                    Number.isFinite(state.metrics[k]),
                  ),
              ),
          ),
        "Previous evidence is missing or inconsistent.",
      );
      requireThat(
        before.browser === report.browser,
        "Browser version changed. Start a new baseline.",
      );
      requireThat(
        JSON.stringify(before.inventory) === JSON.stringify(report.inventory),
        "Source inventory changed. Start a new baseline.",
      );
    }
    report.complete = true;
  } catch (error) {
    report.errors.push({ error: error.message });
  }
  const counts = new Map();
  for (const f of report.findings) {
    f.area = group[f.rule] || "implementation";
    f.priority = ["assert", "overflow", "name", "runtime"].includes(f.rule)
      ? "high"
      : "review";
    const fingerprint = hash([
      f.rule,
      f.file,
      f.anchor,
      f.case,
      f.selector,
      f.step,
    ]);
    counts.set(fingerprint, (counts.get(fingerprint) || 0) + 1);
    f.id = fingerprint.slice(0, 18) + "-" + counts.get(fingerprint);
  }
  if (before && report.complete) {
    const old = new Set(before.findings.map((f) => f.id)),
      now = new Set(report.findings.map((f) => f.id));
    report.comparison = {
      baseline: before.started,
      metrics: report.checks.flatMap((record, index) =>
        record.states.map((state, n) => {
          const baseline = before.checks[index].states[n];
          const delta = Object.fromEntries(
            Object.entries(state.metrics).map(([name, value]) => [
              name,
              value - baseline.metrics[name],
            ]),
          );
          return { case: record.case, state: state.state, delta };
        }),
      ),
      cleared: [...old].filter((id) => !now.has(id)),
      remaining: [...now].filter((id) => old.has(id)),
      introduced: [...now].filter((id) => !old.has(id)),
    };
  }
  report.manual = report.checks.flatMap((c) =>
    c.states.flatMap((state, i) =>
      (state.review || []).map((item) => ({
        ...item,
        case: c.case,
        state: state.state,
        screenshot: c.screenshots[i],
      })),
    ),
  );
  report.verdict = !report.complete
    ? "incomplete"
    : report.findings.length
      ? "issues"
      : report.manual.length
        ? "manual-review"
        : "automated-checks-only";
  report.totals = Object.fromEntries(
    [
      "accessibility",
      "performance",
      "theme",
      "responsive",
      "implementation",
    ].map((k) => [k, report.findings.filter((f) => f.area === k).length]),
  );
  writeFileSync(
    join(dir, "report.json"),
    JSON.stringify(report, null, 2) + "\n",
    { flag: "wx" },
  );
  const lines = [
    "# UILeap review",
    report.started,
    report.complete
      ? "Checks completed"
      : "Incomplete. Rerun before comparing.",
    "Automated result · " + report.verdict,
    JSON.stringify(report.totals),
    ...report.manual.map(
      (m) =>
        "- Manual · " + m.reason + " · " + m.selector + " · " + m.screenshot,
    ),
    ...report.errors.map((e) => JSON.stringify(e)),
    ...report.findings.map(
      (f) =>
        "- " +
        f.priority +
        " · " +
        f.rule +
        " · " +
        (f.file ? f.file + ":" + f.line : f.case + " " + f.selector) +
        " · " +
        f.fix +
        " (" +
        f.id +
        ")",
    ),
    ...(report.comparison
      ? [
          "## Recheck",
          report.comparison.cleared.length +
            " cleared · " +
            report.comparison.remaining.length +
            " remaining · " +
            report.comparison.introduced.length +
            " introduced",
        ]
      : []),
    ...report.checks.map(
      (c) =>
        "### " +
        c.case +
        "\n\n" +
        c.screenshots
          .map((file, i) => "[" + c.states[i].state + "](" + file + ")")
          .join(" · "),
    ),
    "See report.json for individual findings, step results, frame samples and metric changes.",
    "Manual review remains required for hierarchy, artwork, dynamic backgrounds and assistive technology.",
  ];
  writeFileSync(join(dir, "report.md"), lines.join("\n\n"), { flag: "wx" });
  output({
    dir,
    verdict: report.verdict,
    manual: report.manual.length,
    complete: report.complete,
    totals: report.totals,
    errors: report.errors,
    comparison: report.comparison,
  });
  process.exitCode = report.complete ? (report.findings.length ? 1 : 0) : 2;
}
try {
  const [command, ...args] = process.argv.slice(2);
  if (command === "search") output(rank(args.join(" ")));
  else if (command === "diff")
    output(
      await compareImages(args.slice(0, 2), args[2], Number(args[3] ?? 0)),
    );
  else if (command === "init") {
    const intent = args.join(" "),
      { id, hits, score, recommendation, ...decisions } = rank(intent)[0];
    output({
      file: save("MASTER.json", {
        intent,
        profile: id,
        ...decisions,
        tokens:
          id === "native"
            ? {
                surface: "theme.surface",
                text: "theme.foreground",
                divider: "theme.border",
                body: "theme.body",
                action: "theme.primary",
              }
            : {
                surface: "--ms-surface",
                text: "--ms-foreground",
                divider: "--ms-border",
                body: "--ms-font-body",
                action: "--studio-fill",
              },
      }),
    });
  } else if (command === "override") {
    memory();
    output({ file: save(pageName(args[0]), read(args[1])) });
  } else if (command === "resolve") output(memory(args[0]));
  else if (command === "review") await review(...args);
  else
    throw Error(
      "Use diff A.png B.png MASK.png [TOLERANCE] | search TASK | init TASK | override PAGE patch.json | resolve [PAGE] | review PLAN.json OUTPUT [BASELINE]",
    );
} catch (e) {
  console.error(e.message);
  process.exitCode = 2;
}
