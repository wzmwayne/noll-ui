import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(readFileSync(join(__dirname, "package.json"), "utf-8"));

const version = pkg.version;

// GitHub Pages serves a project site from a subpath, so every absolute link in
// the built pages is prefixed with this. Set it to "" for a custom domain or a
// user site (https://<user>.github.io).
const base = process.env.SITE_BASE ?? "/noll-ui";

export default {
  base,
  url: `https://wzml.us.ci${base}`,
  version,
  // Pinned to the major version, so copied markup gets fixes but never a
  // breaking change
  cdnUrl: `https://cdn.jsdelivr.net/npm/${pkg.name}@${version.split(".")[0]}/dist/noll-ui.min.css`,
  name: "noll-ui",
  tagline: "A dark, borderless, small CSS component library.",

  pages: {
    intro: {
      title: "Introduction",
      description:
        "One dark neutral colour scheme, structure from surface steps instead of borders, 25 components, and no JavaScript required. Theme it with CSS variables."
    },
    examples: {
      title: "Examples",
      description: "Standalone pages built entirely with noll-ui components: landing pages, dashboards, blogs, and more."
    },
    theme: {
      title: "Theme Playground",
      description: "Interactive theme playground to customise design tokens and generate CSS variables."
    },
    // A working page: every HTML element, and whether noll-ui styles it.
    // Unlisted: no sidebar link, left out of the sitemap, and marked noindex.
    elements: {
      title: "HTML elements",
      description: "Every HTML element rendered inside .mdst-ui, marked with whether noll-ui styles it.",
      unlisted: true
    }
  }
};
