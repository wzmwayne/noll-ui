# noll-ui

Docs and demo: **<https://wzml.us.ci/noll-ui/>**

A fork of [modest-ui](https://github.com/thisismodest/modest-ui): the same
classless-first CSS library, reworked around eight rules — dark by default,
one colour scheme, almost no lines, fewer components, small, reusable,
responsive, and boring in the good way.

- **26 components**, 50.7 kB minified, **8.3 kB gzipped**
- **One colour scheme**, dark, neutral, near-greyscale. No light mode, no
  `light-dark()`, no media-query branching.
- **Structure from value, not from lines.** Page → surface → subtle is the
  whole hierarchy; a border is drawn only where it carries meaning.
- **Class API on any element.** Nothing depends on a particular tag: every
  component is a class, so React, Vue, Svelte, a template engine, or plain
  HTML all use the same markup.
- **Optional behaviour layer**, 1.2 kB gzipped, data attributes only.

## Quick start

One file, no build step, no JavaScript required.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/noll-ui/dist/noll-ui.min.css" />
<body class="mdst-ui">
  <h1>Hello</h1>
  <p>Bare elements are styled. Add a class for a variant.</p>
  <button>Default</button>
  <button class="mdst-button--solid">Primary</button>
</body>
```

Optional interactions:

```html
<script src="https://cdn.jsdelivr.net/npm/noll-ui/dist/noll.js"></script>
```

## Design tokens

One neutral ramp does the work that borders used to do:

| Token | Value | Used for |
| --- | --- | --- |
| `--mdst-color-bg` | `#0e0e0e` | Page |
| `--mdst-color-surface` | `#181818` | Cards, dialogs, popovers, drawers |
| `--mdst-color-subtle` | `#232323` | Fields, code, tracks, tab and table-header bands |
| `--mdst-color-control` | `#2b2b2b` | Buttons: a step above subtle so they read on a card too |
| `--mdst-color-border` | `#2f2f2f` | The few lines that stay: `<hr>`, a bordered table |
| `--mdst-color-fg` | `#e6e6e6` | Text |
| `--mdst-color-muted` | `#8c8c8c` | Secondary text, small-control edges |
| `--mdst-color-danger` | `#cf6b6b` | Status |
| `--mdst-color-warning` | `#c9a34a` | Status |
| `--mdst-color-success` | `#6fbf8f` | Status |

Plus `--mdst-radius` (0), `--mdst-border-width`, spacing, type, and motion
tokens. Every value is a plain colour, so there is no `color-mix()` or
`light-dark()` to fall back from.

Changing the whole look is one override:

```css
:root {
  --mdst-color-subtle: #1f1f1f; /* a quieter band */
  --mdst-radius: 4px;
}
```

## Components

Layout: `layout` (container, stack, cluster, grid, bar), `card`, `details`, `tabs`, `popover`, `tooltip`, `dialog`, `drawer`

Forms: `form`, `input`, `dropdown`, `checkbox`, `radio`, `range`, `file-input`, `button`

Data: `table`, `tag`, `banner`, `progress`, `spinner`, `tone`

Text: `typography`, `code`, `pre`

Utilities: `utilities` (`.mdst-sr-only`, `.mdst-truncate`, `.mdst-muted`, `.mdst-mono`)

Not included, on purpose: avatars, badges, toasts, steppers, skeletons,
breadcrumbs, toolbars, OTP inputs, password wrappers, colour and date pickers,
and meters. Each is either a duplicate of something above (badge → tag,
toast → banner) or a handful of your own lines (avatar → an `<img>` with a
border radius). Removing them is most of the size saving.

## Optional behaviour

`dist/noll.js` is one delegated listener with no init call, so it works with
server-rendered markup, with any framework, and with DOM that arrives later.
The CSS works without it — every state is a data attribute you can set
yourself.

```html
<button data-open="dlg">Open</button>
<dialog id="dlg" class="mdst-dialog">
  <button data-close>Close</button>
</dialog>

<div class="mdst-tabs">
  <div class="mdst-tabs__list" role="tablist">
    <button class="mdst-tabs__tab" role="tab">One</button>
    <button class="mdst-tabs__tab" role="tab">Two</button>
  </div>
  <div class="mdst-tabs__panel">…</div>
  <div class="mdst-tabs__panel">…</div>
</div>

<div class="mdst-banner"><button data-dismiss>Dismiss</button></div>
```

## Artifacts

| File | What it is |
| --- | --- |
| `dist/noll-ui.min.css` | Everything, layered (`@layer`), for modern browsers |
| `dist/noll-ui.legacy.min.css` | Same rules with the layers flattened, downlevelled to Safari 14 / Chrome 88 |
| `dist/noll.js` | Optional behaviour layer |
| `dist/tokens.json` | Every token as data, for a Tailwind config, a design tool, or an app |
| `llms.txt` | One file an AI model can read to write correct markup |

Cherry-picking works the same way: import `base/tokens.css` first, then any
`components/<name>/<name>.css`.

## Browser support

Modern build: Chrome 99+, Safari 15.4+, Firefox 97+ (cascade layers).
Legacy build: Chrome 88+, Safari 14+, Firefox 78+ (layers flattened; your own
unlayered CSS no longer outranks the library, which is the trade).

## Theming

Override `--mdst-*` on `:root` or on any element. The whole library reads
from those variables, so a container can carry its own palette:

```css
.inverted {
  --mdst-color-bg: #e6e6e6;
  --mdst-color-fg: #0e0e0e;
  --mdst-color-surface: #f2f2f2;
  --mdst-color-subtle: #d4d4d4;
  --mdst-color-border: #bdbdbd;
}
```

## Working on it

```sh
npm install
npm run build   # bundles, legacy build, tokens.json, llms.txt, and the docs site
npm run size    # fails if the gzipped bundle grows past the budget
```

`index.css` is the component list. Delete a line, delete a component; the
build scripts, the docs site, and `llms.txt` all discover components from the
folders, so there is no second place to update.

## Licence

MIT, as upstream. noll-ui is by Marcus Michaels.
