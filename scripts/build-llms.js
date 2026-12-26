#!/usr/bin/env node

// Generates llms.txt: a single-file reference an AI model (or a person) can
// read to write correct noll-ui markup. Tokens come from base/tokens.css,
// classes from each component's CSS, and examples from each preview.html.

import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import siteConfig from "../site.config.js";
import { COMPONENTS_DIR, ROOT, getComponents } from "./components.js";

const TOKENS_PATH = join(ROOT, "base", "tokens.css");
const OUTPUT_PATH = join(ROOT, "llms.txt");
const MAJOR = siteConfig.version.split(".")[0];

// ---------------------------------------------------------------------------
// Tokens
// ---------------------------------------------------------------------------

/**
 * Read the tokens declared in the main :root block of tokens.css, grouped by
 * the comment above them. The dark-mode and reduced-motion blocks that follow
 * are described in the header instead of listed here.
 */
function parseTokens(css) {
  const start = css.indexOf(":root {");
  const body = css.slice(start + ":root {".length, css.indexOf("\n  }", start));
  const groups = [];
  let current = null;
  let inComment = false;

  for (const raw of body.split("\n")) {
    const line = raw.trim();

    if (inComment) {
      if (line.includes("*/")) inComment = false;
      continue;
    }

    if (line.startsWith("/*")) {
      // Group name: the comment's first words, up to a colon or full stop
      const text = line.replace(/^\/\*\s*/, "").replace(/\s*\*\/$/, "");
      if (!text.startsWith("--")) {
        current = { name: text.split(/[:.—]/)[0].trim(), tokens: [] };
        groups.push(current);
      }
      if (!line.includes("*/")) inComment = true;
      continue;
    }

    const token = line.match(/^(--mdst[\w-]+):\s*(.+?);$/);
    if (token && current) current.tokens.push({ name: token[1], value: token[2] });
  }

  return groups.filter((group) => group.tokens.length);
}

function formatTokens(groups) {
  const lines = ["## Design Tokens", "", "Override these custom properties on `:root` (or any element) to theme noll-ui."];

  for (const group of groups) {
    const nameWidth = Math.max(5, ...group.tokens.map((t) => t.name.length));
    const valueWidth = Math.max(5, ...group.tokens.map((t) => t.value.length));
    lines.push("", `### ${group.name}`, "");
    lines.push(`| ${"Token".padEnd(nameWidth)} | ${"Value".padEnd(valueWidth)} |`);
    lines.push(`| ${"-".repeat(nameWidth)} | ${"-".repeat(valueWidth)} |`);
    for (const t of group.tokens) lines.push(`| ${t.name.padEnd(nameWidth)} | ${t.value.padEnd(valueWidth)} |`);
  }

  lines.push(
    "",
    "### Optional tokens",
    "",
    "Not set by default; set them to change behaviour everywhere.",
    "",
    "| Token | Effect |",
    "| --- | --- |",
    "| `--mdst-focus-ring` | Replaces the keyboard focus ring, e.g. `3px dashed hotpink`, or `none` |",
    "| `--mdst-color-info` | Colour for `.mdst-info` (defaults to the text colour) |",
    "| `--mdst-tone` | A custom status colour, set on one element (what `.mdst-danger` and the other tone classes set). Doesn't pass to the elements inside |",
    "| `--mdst-button-hover-shadow` | Button hover (default: an inset ring in the text colour), or `none` |",
    "",
    "### Button variables",
    "",
    "Set on a button, a class, or a container to make your own variant:",
    "",
    "| Variable | Default |",
    "| --- | --- |",
    "| `--mdst-button-tone` | `--mdst-color-fg` (text, and the fill of solid buttons) |",
    "| `--mdst-button-bg` | `--mdst-color-bg` |",
    "| `--mdst-button-fg` | the tone |",
    "| `--mdst-button-border` | `--mdst-color-border` |"
  );

  return lines.join("\n");
}

// ---------------------------------------------------------------------------
// Classes
// ---------------------------------------------------------------------------

/**
 * Every class a component's CSS defines, except ones that belong to another
 * component (e.g. .mdst-code referenced inside pre.css). A class belongs to
 * a component when its block is that component's className (.mdst-input and
 * .mdst-input--pill in checkbox.css), or failing that to the longest matching
 * slug, so .mdst-tag--sm belongs to tag, not to anything else. Classes with no
 * matching slug (.mdst-fieldset in form.css) belong to the file that defines
 * them. Classes only named in comments, and classes the component's config
 * lists as deprecated, are left out, so tools only learn the current API.
 */
function extractClasses(css, slug, className, allSlugs, deprecated = []) {
  const owner = (cls) => {
    const matches = allSlugs.filter((s) => cls === `mdst-${s}` || cls.startsWith(`mdst-${s}-`) || cls.startsWith(`mdst-${s}_`));
    return matches.sort((a, b) => b.length - a.length)[0];
  };
  const block = (cls) => cls.split(/__|--/)[0];
  const classes = new Set();
  const code = css.replace(/\/\*[\s\S]*?\*\//g, "");
  for (const [, cls] of code.matchAll(/\.(mdst-[\w-]+)/g)) {
    if (cls === "mdst-ui" || deprecated.includes(`.${cls}`)) continue;
    if (`.${block(cls)}` !== className) {
      const own = owner(cls);
      if (own && own !== slug) continue;
    }
    classes.add(`.${cls}`);
  }
  return [...classes].sort();
}

function groupClasses(classes) {
  const elements = classes.filter((c) => c.includes("__") && !c.includes("--"));
  const modifiers = classes.filter((c) => c.includes("--"));
  const blocks = classes.filter((c) => !elements.includes(c) && !modifiers.includes(c));
  return { blocks, elements, modifiers };
}

function extractUsage(html) {
  const match = html.match(/<div\s+class="code-section"[\s\S]*?<code>([\s\S]*?)<\/code>/i);
  if (!match) return null;
  return match[1]
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .trim();
}

function formatComponent(component, classes, usage) {
  const { blocks, elements, modifiers } = groupClasses(classes);
  const lines = [`### ${component.title} \`${component.className}\``, ""];
  if (component.description) lines.push(component.description, "");
  lines.push("Classes:");
  for (const cls of [...blocks, ...elements, ...modifiers]) lines.push(`- \`${cls}\``);
  if (usage) lines.push("", "```html", usage, "```");
  return lines.join("\n");
}

function formatQuickReference(data) {
  const lines = ["## Quick Class Reference", ""];
  for (const { component, classes } of data) {
    const { blocks, elements, modifiers } = groupClasses(classes);
    const parts = [blocks.join("  ")];
    if (elements.length) parts.push(`+ ${elements.map((e) => e.slice(e.indexOf("__"))).join("  ")}`);
    if (modifiers.length) parts.push(`| ${modifiers.map((m) => m.slice(m.indexOf("--"))).join("  ")}`);
    lines.push(`${(`${component.title}:`).padEnd(16)}${parts.join("  ")}`);
  }
  return lines.join("\n");
}

// ---------------------------------------------------------------------------
// Header
// ---------------------------------------------------------------------------

function header() {
  return `# ${siteConfig.name}

> ${siteConfig.tagline}

One dark neutral colour scheme, structure from surface steps instead of
borders, 25 components, no JavaScript required.

- Version: ${siteConfig.version}
- Package: ${siteConfig.name} (the class and token prefix stays \`mdst-\`)
- Docs: ${siteConfig.url}
- GitHub: https://github.com/wzmwayne/noll-ui
- License: MIT

## Installation

CDN (pin the major version so markup and CSS match):
  <link rel="stylesheet" href="${siteConfig.cdnUrl}" />

npm:
  npm install noll-ui

Import (bundled):
  @import "noll-ui/dist/noll-ui.css";

Cherry-pick (tokens first):
  @import "noll-ui/base/tokens.css";
  @import "noll-ui/components/button/button.css";

Optional behaviour (data attributes, no init call):
  <script src="https://cdn.jsdelivr.net/npm/noll-ui@${MAJOR}/dist/noll.js"></script>

The stylesheet is CSS only. The behaviour layer is optional: without it every
state is a data attribute your own code can set.

## Rules for writing noll-ui markup

1. Put \`class="mdst-ui"\` on \`<body>\` (or a wrapper) and write semantic HTML.
   Bare elements inside it are styled with no classes.
2. Add a modifier class only for a variant: \`<button class="mdst-button--solid">\`.
   Modifiers work on bare elements without the base class.
3. Use the base class (\`.mdst-button\`, \`.mdst-input\`) outside \`.mdst-ui\`, or for
   components that have no native element (card, tag, tabs, banner…).
4. Drive runtime state with data attributes (\`data-state="active"\`, \`"visible"\`),
   and ARIA where it exists (\`aria-pressed\`, \`aria-invalid\`, \`aria-selected\`,
   \`aria-disabled\`). Never use data attributes for colour or size. Optional
   \`dist/noll.js\` wires tabs, \`data-open\`/\`data-close\`, and \`data-dismiss\`.
5. Theme with \`--mdst-*\` tokens. Don't restyle components to change colours.
6. Put your own layout CSS outside any cascade layer; it always wins.
7. Every \`<input>\` takes the same class, \`.mdst-input\`, and is styled by its
   \`type\`: text, email, number, date, checkbox, radio, range, file, color.
   A checkbox with \`role="switch"\` is drawn as a toggle. Labels need no
   class. No wrapper is needed for a field to be styled: one element, one
   class.

## Naming

BEM with the \`mdst-\` prefix:
- Block: \`.mdst-card\`
- Element: \`.mdst-card__header\`, \`.mdst-tabs__panel\`
- Modifier: \`.mdst-card--sm\`, \`.mdst-card__header--borderless\`

Status colour is one class for every component, not a modifier:
\`.mdst-danger\`, \`.mdst-success\`, \`.mdst-warning\`, \`.mdst-info\`
(\`<button class="mdst-danger">\`, \`<span class="mdst-tag mdst-success">\`).
Don't write \`.mdst-button--danger\`, \`.mdst-tag--success\`, and so on; those
are deprecated and removed in 3.0.

Shared modifier vocabulary:
- Muted (tag): \`--muted\`
- Fill and edge: \`--solid\`, \`--subtle\`, \`--borderless\`
- Size: \`--sm\`, \`--lg\`
- Direction: \`--start\`, \`--end\` (never left/right)

## Classless elements

Styled automatically inside \`.mdst-ui\`: button, input (every type, as with
\`.mdst-input\`), input[type="checkbox"][role="switch"] (a toggle), textarea,
select, form, fieldset, legend, label, details, dialog, [popover], table, progress,
code, pre, h1–h6, p, a, strong, em, small, mark, kbd, abbr[title], del,
ins, s, cite, samp, var, sub, sup, blockquote, hr, ul, ol, menu, li, dl, dt,
dd, figure, figcaption, hgroup, address, caption, tfoot, optgroup, output,
media (img, video, audio, iframe, embed, object, canvas, svg), and the current
link in a nav (\`nav a[aria-current]\`).

Class-only components: banner, card, drawer, layout, popover, radio cards,
spinner, tabs, tag, tone, tooltip, utilities.

Not shipped, on purpose: avatar, badge, breadcrumbs, meter, otp-input,
password-input, skeleton, stepper, toast, toolbar, color-picker, date-input.
Use a tag for a badge, a banner for a toast, progress for a meter, and plain
elements for the rest.

## Behaviour to know

- Cascade layer: everything is in \`@layer mdst-ui\`. Any CSS outside a layer
  beats it. To order against other layers: \`@layer reset, mdst-ui, utilities;\`
- Flow spacing: children of plain containers inside \`.mdst-ui\` (the root and
  unclassed main, section, article, div, form, fieldset, popover, …) are
  spaced by \`--mdst-flow-space\`. Give a container a class or an inline style
  to lay it out yourself. A \`<dialog>\` with no class and no
  \`.mdst-dialog__\` parts is padded and spaced the same way.
- One colour scheme: dark, neutral. There is no light mode and no
  \`light-dark()\` branch. Theme by overriding the \`--mdst-*\` tokens; the
  hierarchy is page (\`bg\`) → surface → subtle, with a border only where a
  line carries meaning.
- Form errors: a \`<small>\` straight after an invalid field (\`aria-invalid="true"\`
  or \`:user-invalid\`) turns the error colour. Use it for the error message.
- Motion: dialogs, popovers, tooltips, details, and banners appear and
  disappear instantly. Only the drawer slides. There are no animation classes;
  any other motion is for your own CSS.
- Focus: one keyboard ring for everything (\`--mdst-focus-ring\`,
  \`--mdst-focus-offset\`).
- Right-to-left: components use logical properties and mirror in \`dir="rtl"\`.
- The reset only applies inside \`.mdst-ui\`.`;
}

function theming() {
  return `## Theming Example

\`\`\`css
:root {
  --mdst-color-subtle: #1f1f1f;   /* a quieter band */
  --mdst-radius: 4px;
  --mdst-font-text: Charter, Georgia, serif;
}
\`\`\`

Every token is a plain value: no \`color-mix()\`, no \`light-dark()\`, no
media-query branching. Override them on \`:root\` or on any element — a
container can carry its own palette.

\`--mdst-color-surface\` is the card/dialog tone and \`--mdst-color-subtle\` is
one step above it (fields, code, tracks, header bands). \`--mdst-color-border\`
is only for the few lines that stay: \`<hr>\`, a bordered table, an edge on a
control too small to read by value alone.`;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  console.log("Generating llms.txt…\n");

  const tokenGroups = parseTokens(await readFile(TOKENS_PATH, "utf-8"));
  const components = await getComponents();
  const slugs = components.map((c) => c.slug);
  const data = [];

  for (const component of components) {
    const css = await readFile(join(COMPONENTS_DIR, component.slug, `${component.slug}.css`), "utf-8");
    const preview = await readFile(join(COMPONENTS_DIR, component.slug, "preview.html"), "utf-8");
    const classes = extractClasses(css, component.slug, component.className, slugs, component.deprecated);
    data.push({ component, classes, usage: extractUsage(preview) });
    console.log(`  ✓ ${component.title} (${classes.length} classes)`);
  }

  const sections = [
    header(),
    formatTokens(tokenGroups),
    "## Components",
    ...data.map(({ component, classes, usage }) => formatComponent(component, classes, usage)),
    theming(),
    formatQuickReference(data)
  ];

  const output = `${sections.join("\n\n---\n\n")}\n`;
  await writeFile(OUTPUT_PATH, output);
  console.log(`\n✓ llms.txt written (${(output.length / 1024).toFixed(1)} KB)`);
}

main().catch((err) => {
  console.error("Error generating llms.txt:", err.message);
  process.exit(1);
});
