#!/usr/bin/env node

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { copyFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { transform } from "lightningcss";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const INDEX_CSS = join(ROOT, "index.css");
const DIST_DIR = join(ROOT, "dist");
const BUNDLE_OUTPUT = join(DIST_DIR, "noll-ui.css");
const BUNDLE_MIN_OUTPUT = join(DIST_DIR, "noll-ui.min.css");
const BUNDLE_LEGACY_OUTPUT = join(DIST_DIR, "noll-ui.legacy.min.css");
const TOKENS_JSON_OUTPUT = join(DIST_DIR, "tokens.json");

/**
 * Resolve @import statements recursively
 */
async function resolveImports(filePath, processedFiles = new Set()) {
  // Prevent circular imports
  if (processedFiles.has(filePath)) {
    console.warn(`Warning: Circular import detected for ${filePath}`);
    return "";
  }
  processedFiles.add(filePath);

  const content = await readFile(filePath, "utf-8");
  const lines = content.split("\n");
  const resolvedLines = [];

  for (const line of lines) {
    // Only a line that is an @import statement, so a commented-out import
    // (or one mentioned in a comment) is left alone
    const importMatch = line.match(/^\s*@import\s+(?:url\()?["']([^"']+)["']\)?;?/);

    if (importMatch) {
      const importPath = importMatch[1];
      // Resolve relative path
      const absolutePath = join(dirname(filePath), importPath);

      // A missing file is an error: shipping a bundle with an unresolved
      // @import would silently drop a component
      const importedContent = await resolveImports(absolutePath, processedFiles);
      resolvedLines.push(importedContent);
    } else {
      resolvedLines.push(line);
    }
  }

  return resolvedLines.join("\n");
}

async function buildBundle() {
  try {
    console.log("Building CSS bundle...");

    // Create dist directory if it doesn't exist
    await mkdir(DIST_DIR, { recursive: true });

    // Resolve all imports starting from index.css
    const bundledContent = await resolveImports(INDEX_CSS);

    // Add header comment
    const header = `/* noll-ui - Bundled CSS
 * Generated from index.css and all component styles
 * This file contains all styles in a single file for easy distribution
 */

`;

    const finalContent = header + bundledContent;

    // Write the unminified bundle
    await writeFile(BUNDLE_OUTPUT, finalContent);

    const size = (finalContent.length / 1024).toFixed(2);
    console.log(`✓ Bundle created: ${BUNDLE_OUTPUT}`);
    console.log(`  Size: ${size} KB`);

    // Minify with Lightning CSS
    const { code } = transform({
      filename: "noll-ui.css",
      code: Buffer.from(finalContent),
      minify: true
    });

    await writeFile(BUNDLE_MIN_OUTPUT, code);

    const minSize = (code.length / 1024).toFixed(2);
    console.log(`✓ Minified bundle created: ${BUNDLE_MIN_OUTPUT}`);
    console.log(`  Size: ${minSize} KB`);

    // A build for browsers older than the layers era: the same rules without
    // the @layer wrappers, then downleveled for Safari 14 / Chrome 88 era
    // engines. Larger, because nesting is flattened back into full selectors.
    const legacy = transform({
      filename: "noll-ui.legacy.css",
      code: Buffer.from(stripLayers(finalContent)),
      minify: true,
      targets: { safari: 14 << 16, chrome: 88 << 16, firefox: 78 << 16 }
    });
    await writeFile(BUNDLE_LEGACY_OUTPUT, legacy.code);
    console.log(`✓ Legacy bundle created: ${BUNDLE_LEGACY_OUTPUT}`);
    console.log(`  Size: ${(legacy.code.length / 1024).toFixed(2)} KB`);

    // The design tokens as data, for anything that isn't a stylesheet: a
    // Tailwind config, a design tool, a native app.
    await writeFile(TOKENS_JSON_OUTPUT, JSON.stringify(extractTokens(finalContent), null, 2) + "\n");
    console.log(`✓ Tokens exported: ${TOKENS_JSON_OUTPUT}`);

    // The optional behaviour layer, copied as-is: it is small enough that
    // minifying it would only make it harder to read.
    await copyFile(join(ROOT, "js", "noll.js"), join(DIST_DIR, "noll.js"));
    console.log("✓ Behaviours copied: dist/noll.js");
  } catch (err) {
    console.error("Error building bundle:", err.message);
    process.exit(1);
  }
}

/**
 * Pull every --mdst-* declaration from the :root block into a flat object.
 */
/**
 * Remove cascade layers, keeping what is inside them.
 *
 * @layer is supported from Chrome 99, Safari 15.4, and Firefox 97, and a
 * browser that doesn't know the at-rule drops the whole block, so the layer
 * build is unusable on anything older. Flattening it gives up the "your CSS
 * always wins" guarantee but keeps every rule.
 */
function stripLayers(css) {
  // The order statement carries no rules
  css = css.replace(/@layer[\s\w.,-]+;/g, "");

  let out = "";
  let i = 0;
  while (i < css.length) {
    const at = css.indexOf("@layer", i);
    if (at === -1) {
      out += css.slice(i);
      break;
    }
    out += css.slice(i, at);
    const open = css.indexOf("{", at);
    if (open === -1) {
      out += css.slice(at);
      break;
    }
    // Walk the block, skipping comments and strings so a brace in prose or a
    // data URI doesn't end it early
    let depth = 1;
    let j = open + 1;
    while (j < css.length && depth > 0) {
      const ch = css[j];
      if (ch === "/" && css[j + 1] === "*") {
        const end = css.indexOf("*/", j + 2);
        j = end === -1 ? css.length : end + 2;
        continue;
      }
      if (ch === '"' || ch === "'") {
        let k = j + 1;
        while (k < css.length && css[k] !== ch) k += css[k] === "\\" ? 2 : 1;
        j = k + 1;
        continue;
      }
      if (ch === "{") depth++;
      else if (ch === "}") depth--;
      j++;
    }
    out += css.slice(open + 1, j - 1);
    i = j;
  }
  return out;
}

function extractTokens(css) {
  const start = css.indexOf(":root {");
  const body = css.slice(start, css.indexOf("\n  }", start));
  const tokens = {};
  for (const [, name, value] of body.matchAll(/^\s*(--mdst-[\w-]+):\s*(.+?);\s*$/gm)) {
    tokens[name] = value;
  }
  return tokens;
}

buildBundle();
