<h1 align="center">Tool Roll</h1>

<p align="center"><em>A Svelte component library for dense, keyboard-first tool UIs.</em></p>

<p align="center">
  <a href="https://svelte.dev"><img src="https://img.shields.io/badge/Svelte-5-FF3E00?logo=svelte&logoColor=white" alt="Svelte 5"></a>
  <a href="https://www.typescriptlang.org"><img src="https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white" alt="TypeScript 7"></a>
  <a href="https://vite.dev"><img src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white" alt="Vite 8"></a>
  <a href="https://shiki.style"><img src="https://img.shields.io/badge/Shiki-4-1e1e1e" alt="Shiki 4"></a>
  <a href="https://pnpm.io"><img src="https://img.shields.io/badge/pnpm-11-F69220?logo=pnpm&logoColor=white" alt="pnpm 11"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MPL--2.0-blue" alt="MPL-2.0"></a>
  <a href="https://thefranconiancoder.github.io/tool-roll/"><img src="https://img.shields.io/badge/demo-GitHub%20Pages-fb923c" alt="Demo"></a>
</p>

Tool Roll is a **Svelte 5 component library for dense, keyboard-first tool UIs**. It distills the
shared interface layer of Thought Keeper, Tachograph, Crowsnest, Roughcast and the studio design
system into reusable design tokens, accessible primitives and composition patterns for desktop, web
and Android shells.

It is the Foundation below the applications, not an application of its own. Tool Roll knows nothing
about routines, logs, Git or vaults. It owns the visual and interaction vocabulary those tools share:
warm paper surfaces in light mode, deep graphite in dark mode, one functional signal-orange accent,
compact controls and monospaced system data.

> **Status:** **v0.1.0 — foundational layer.** 60 components, a typed set of 69 icons, light / dark /
> auto theme tokens, a runnable demo catalog, a framed `AppLayout` with a custom title bar and a
> Shiki-powered `CodeBlock`. Svelte is the only peer dependency; the library imports no Wails,
> Capacitor, Syncraft or application-specific runtime.

**Demo:** [thefranconiancoder.github.io/tool-roll](https://thefranconiancoder.github.io/tool-roll/)

---

## Why Tool Roll

The studio applications solve the same interface problems in different repositories. Tool Roll
gives those solutions one home:

- **Shared foundation.** Applications compose their domain views from Tool Roll primitives. Toolkit,
  Syncraft and the apps stay independent of each other; Tool Roll may use Toolkit, never the reverse.
- **Dense by default.** Compact controls, fixed-height single-line rows, keyboard-first overlays and
  toolbars made for real tools rather than marketing pages.
- **Tokens, not per-app themes.** One palette drives light, dark and system-following themes through
  `--tr-*` custom properties.
- **Self-contained styles.** Component styles are scoped Svelte CSS with the `tr-` class prefix. A host
  gets the complete visual language by importing `tool-roll/style.css`.
- **Real overlays.** Dropdowns, comboboxes, pickers, tooltips and action menus use fixed layers that
  flip and clamp to the viewport, including inside dialogs and drawers.
- **A proper application shell.** `AppLayout` provides a sidebar, a custom top bar and a rounded main
  surface, and acts as the draggable OS title bar when a PWA uses Window Controls Overlay.
- **Typed helpers, not application logic.** Icons, syntax highlighting, floating geometry, toasts and
  theme handling are exported as small framework-neutral pieces around the Svelte components.

---

## Repository

```text
tool-roll/
├── src/lib/   Svelte 5 library: components, tokens, icons, helpers
└── demo/      Runnable Vite catalog showing every exported component
```

The demo imports the library directly from source through a Vite alias. Consumers import the package
and its token stylesheet from `tool-roll`.

---

## Quick start

Requirements: **Node 26.9+** and **pnpm 11+** (or run `mise install` to use the pinned
Node 26.13.0 / pnpm 11.13.1 versions).

```bash
pnpm install
pnpm dev
```

Open the URL Vite prints, normally `http://localhost:5173`. The demo is an interactive catalog:
groups live in the sidebar, the group overview appears when nothing is selected, and every group is
also reachable through a URL anchor such as `/#layouts`, `/#forms` or `/#lists`. The latest build is
deployed to GitHub Pages at [thefranconiancoder.github.io/tool-roll](https://thefranconiancoder.github.io/tool-roll/).

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start the demo app with Vite |
| `pnpm check` | Run `svelte-check` for the library and the demo |
| `pnpm build` | Build the library package with `svelte-package` and the demo with Vite |
| `pnpm build:lib` | Build `dist/` locally with `svelte-package` (ignored, not published) |
| `pnpm preview` | Serve the production demo build |

---

## Use the library

Install Tool Roll directly from GitHub into an existing Svelte 5 + Vite project, without cloning the
repository or publishing to npm. Pin a release tag so installs stay reproducible:

```bash
pnpm add github:TheFranconianCoder/tool-roll#v0.1.0
```

The same specifier works with `npm install`, `yarn add` and `bun add`; any Git ref works (tag, branch
or commit). The package exports its TypeScript and Svelte sources directly from `src/lib`, so Vite
compiles Tool Roll as part of your app build — there is no separate build or install step, and no
build-script permission is required.

```svelte
<script lang="ts">
  import 'tool-roll/style.css';
  import { Button, ToastHost, toast } from 'tool-roll';
</script>

<div class="demo">
  <Button variant="primary" onclick={() => toast('Saved', 'success')}>
    Save changes
  </Button>
  <ToastHost />
</div>
```

The package has `svelte` as its only peer dependency. `shiki` is the one runtime dependency, used by
`CodeBlock` for grammar-based syntax highlighting. No application runtime is imported.

### Theme and window helpers

```ts
import { applyTheme, trackWindowControls } from 'tool-roll';

applyTheme('auto'); // light | dark | auto on document.documentElement
trackWindowControls(); // enable the custom title bar when window-controls-overlay is active
```

`applyTheme` sets `data-theme` on the document root. `AppLayout` also tracks window controls on
mount, but calling `trackWindowControls()` before mounting gives the top bar its titlebar geometry on
the first paint.

---

## Components

- **Layout & navigation:** `AppLayout`, `PageHeader`, `Breadcrumb`, `Toolbar`, `SidebarNav`, `Tabs`,
  `Accordion`, `Pagination`, `Separator`
- **Actions & indicators:** `Button`, `IconButton`, `Toggle`, `Tooltip`, `Shortcut`, `Kbd`, `Spinner`,
  `Lamp`, `Badge`, `Chip`, `Icon`
- **Forms:** `FormField`, `Fieldset`, `Input`, `Textarea`, `SearchInput`, `Select`, `SelectMenu`,
  `Combobox`, `MultiSelect`, `Checkbox`, `Switch`, `Segmented`, `RadioGroup`, `RangeSlider`, `Calendar`,
  `DatePicker`
- **Containers & data:** `Card`, `Stat`, `ProgressBar`, `Table`, `ListRow`, `KeyValueList`, `SectionList`,
  `VirtualList`, `Timeline`, `Avatar`, `CodeBlock`, `DiffView`, `LogLine`
- **Overlays & feedback:** `Popover`, `ActionMenu`, `Dialog`, `ConfirmDialog`, `Drawer`, `CommandPalette`,
  `ToastHost`, `Alert`, `EmptyState`, `Skeleton`, `LoadingBlock`, plus the `toast`, `toasts`,
  `dismissToast` and `clearToasts` helpers

Some components carry behavior worth knowing:

- `AppLayout` takes `sidebar` and `topbar` snippets around the rounded main surface. Its top bar
  becomes the draggable OS title bar under `window-controls-overlay`, reserving `env(titlebar-area-*)`
  and marking buttons and fields as `no-drag`.
- Anchored surfaces (`Popover`, `SelectMenu`, `Combobox`, `MultiSelect`, `DatePicker`, `ActionMenu`)
  share `computeLayerPosition` from `floating.ts`, so they flip above or below the anchor and escape
  overflow clipping inside dialogs and drawers.
- `Tooltip` is a fixed viewport-aware layer with an arrow corner (`--tr-tooltip-arrow-x`). It never
  uses native browser `title` attributes.
- `SectionList` renders generated sections with sticky headings and an item-count badge; rows are
  supplied with the generic `row` snippet. `VirtualList` renders windowed fixed-height rows for long
  collections.
- `CodeBlock` highlights with Shiki and a CSS-variable theme mapped to the Tool Roll syntax tokens.
  `highlightCode` is exported as an async helper; every token is HTML-escaped and `+` / `-` operators
  keep `geometricPrecision` spans.

All components are exported from `tool-roll` alongside their TypeScript prop types. `icons` and
`IconName` are exported from the typed inline icon set.

---

## Design tokens and themes

Tokens live in `src/lib/styles/tool-roll.css` and use the `--tr-` prefix to avoid
collisions when embedded in host applications. Light mode is the default, dark mode is selected with
`data-theme="dark"` on the root element, and `data-theme="auto"` follows `prefers-color-scheme`.

The key values derive from the studio palette:

- Warm paper light surfaces (`#f7f5f1` / sidebar `#f2efe9`) and deep graphite dark surfaces
  (`#0c0f13` / sidebar `#0f1318`)
- One functional signal-orange accent (`#c2410c` light / `#fb923c` dark)
- Semantic success, warning, danger and info colors
- Compact radii (6 / 9 / 12 / 16 px) and restrained shadows
- **Inter** for interface text and **Fira Code** for system data
- `AppLayout` surfaces: sidebar and shell use `--tr-bg-sidebar`, the rounded main panel uses
  `--tr-bg`, and cards use `--tr-bg-elevated`

`tool-roll.css` applies `--tr-font-sans` to `body` and theme containers, so hosts get the library font
family when they import the stylesheet. Syntax highlighting uses the `--tr-syn-*` token family.

---

## Development

The library is built with Svelte 5 runes and TypeScript. Every component lives in
`src/lib/components/*.svelte` and is re-exported from
`src/lib/index.ts`; shared public types live in `src/lib/types.ts`.

Working agreements are in [`AGENTS.md`](AGENTS.md). The short version:

- Named exports only; explicit types; no application-specific dependencies.
- Every new or changed component is represented in the demo catalog (`demo/src/App.svelte`).
- Styles are scoped Svelte CSS using `tr-` classes and `--tr-*` tokens; global CSS is limited to
  tokens and utility classes in `styles/tool-roll.css`.
- Compact single-line controls center with flex/grid, fixed heights or symmetric padding and
  `line-height: 1`; label text is not wrapped; icons use `geometricPrecision` rendering and keep the
  default `1.8` stroke width.
- Overlays use shared fixed positioning; tooltips are custom surfaces, never native `title` hints.

---

## License

MPL-2.0. See [`LICENSE`](LICENSE).
