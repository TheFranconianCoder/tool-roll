<h1 align="center">Tool Roll</h1>

<p align="center"><em>A Svelte component library for compact, keyboard-first tool UIs.</em></p>

<p align="center">
  <a href="https://svelte.dev"><img src="https://img.shields.io/badge/Svelte-5-FF3E00?logo=svelte&logoColor=white" alt="Svelte 5"></a>
  <a href="https://www.typescriptlang.org"><img src="https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white" alt="TypeScript 7"></a>
  <a href="https://vite.dev"><img src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white" alt="Vite 8"></a>
  <a href="https://shiki.style"><img src="https://img.shields.io/badge/Shiki-4-1e1e1e" alt="Shiki 4"></a>
  <a href="https://pnpm.io"><img src="https://img.shields.io/badge/pnpm-12-F69220?logo=pnpm&logoColor=white" alt="pnpm 12"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MPL--2.0-blue" alt="MPL-2.0"></a>
  <a href="https://thefranconiancoder.github.io/tool-roll/"><img src="https://img.shields.io/badge/demo-GitHub%20Pages-fb923c" alt="Demo"></a>
</p>

Tool Roll is a **Svelte 5 component library for compact, keyboard-first tool UIs**. It extracts the
shared interface layer of Thought Keeper, Tachograph, Crowsnest, Roughcast and the studio design
system into reusable design tokens, accessible primitives and composition patterns for desktop, web
and Android shells.

It is the foundation layer below the applications rather than an application itself. Tool Roll is
independent of routines, logs, Git and vaults. It provides the visual and interaction vocabulary those tools share:
warm paper backgrounds in light mode, deep graphite in dark mode, one functional signal-orange accent,
compact controls and monospaced system data.

> **Status:** **v0.9.0 (touch and mobile foundations).** 63 components, a typed set of 77 icons,
> light / dark / auto theme tokens, an input profile with touch-ready sizing and keyboard-aware
> mobile shells, a runnable demo catalog, a framed `AppLayout` with a custom title bar and a
> Shiki-powered `CodeBlock`. Svelte is the only peer dependency; the library imports no Wails,
> Capacitor, Syncraft or application-specific runtime.

**Demo:** [thefranconiancoder.github.io/tool-roll](https://thefranconiancoder.github.io/tool-roll/)

---

## Design goals

The studio applications solve the same interface problems in different repositories. Tool Roll
gives those solutions one home:

- **Shared foundation:** Applications compose their domain views from Tool Roll primitives. Toolkit,
  Syncraft and the apps stay independent of each other; Tool Roll may use Toolkit, and Toolkit does
  not depend on Tool Roll.
- **Compact defaults:** Compact controls, fixed-height single-line rows, keyboard-first overlays and
  toolbars for application interfaces.
- **Shared theme tokens:** One palette drives light, dark and system-following themes through
  `--tr-*` custom properties.
- **Self-contained styles:** Component styles are scoped Svelte CSS with the `tr-` class prefix. A host
  gets the complete visual language by importing `tool-roll/style.css`.
- **Viewport-aware overlays:** Dropdowns, comboboxes, pickers, tooltips and action menus use fixed layers
  that flip and clamp to the viewport, including inside dialogs and drawers.
- **Application shell:** `AppLayout` provides a sidebar, a custom top bar and a rounded main panel,
  and acts as the draggable OS title bar when a PWA uses Window Controls Overlay.
- **Typed helpers:** Icons, syntax highlighting, floating geometry, toasts and theme handling are
  exported as small framework-neutral pieces around the Svelte components. The library contains no
  application logic.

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

Requirements: **Node 26.9+** and **pnpm 12+** (or run `mise install` to use the pinned
Node 26.13.0 / pnpm 12.31.0 versions).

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
| `pnpm lint` | Lint Svelte, TypeScript and accessibility diagnostics for the library and the demo; fails on warnings |
| `pnpm check` | Alias for `pnpm lint` |
| `pnpm build` | Build the library package with `svelte-package` and the demo with Vite |
| `pnpm build:lib` | Build `dist/` locally with `svelte-package` (ignored, not published) |
| `pnpm preview` | Serve the production demo build |

---

## Use the library

Install Tool Roll directly from GitHub into an existing Svelte 5 + Vite project, without cloning the
repository or publishing to npm. Pin a release tag so installs stay reproducible:

```bash
pnpm add github:TheFranconianCoder/tool-roll#v0.9.0
```

The same specifier works with `npm install`, `yarn add` and `bun add`; any Git ref works (tag, branch
or commit). The package exports its TypeScript and Svelte sources directly from `src/lib`, so Vite
compiles Tool Roll as part of your app build. There is no separate build or install step, and no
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

### Input profile and touch layout

Touch is an input capability, not a window width. Tool Roll tracks pointer, hover, screen and
viewport facts and publishes them on the document root; importing the package starts tracking
automatically and `trackInputProfile()` is safe to call again.

```ts
import { inputProfile, setInputProfileOverride } from 'tool-roll';

inputProfile.primary;     // 'touch' | 'pointer'
inputProfile.touch;       // any coarse pointer or touch digitizer
inputProfile.hover;       // primary input hovers with a fine pointer
inputProfile.formFactor;  // 'phone' | 'tablet' | 'desktop', from input + shortest screen side
inputProfile.size;        // 'compact' | 'medium' | 'expanded', from viewport width
```

The profile is written as `data-tr-input`, `data-tr-touch`, `data-tr-hover`, `data-tr-form` and
`data-tr-size` on `document.documentElement`. `primary` is `touch` when the primary pointer is coarse
and cannot hover; a PC with a small window stays `pointer`/`desktop`, while a touch tablet keeps
`tablet` independently of its viewport width. A phone is a touch-primary device whose shortest screen
side is under 600 CSS px or whose user agent reports a phone (`userAgentData.mobile` or a mobile
Android/iPhone UA), which protects against WebViews that report physical screen pixels. The profile
is re-applied on mount, focus return and the next animation frame so mobile browsers that settle
viewport metrics late still render the shell without a manual refresh. `setInputProfileOverride({
primary: 'touch', touch: true, hover: false, formFactor: 'phone' })` forces the profile for tests,
demos and embedded previews; pass `null` to restore detection.

Touch profiles use 48px hit targets (`--tr-touch-target`, `--tr-touch-control-height`,
`--tr-touch-row-height`), compact 42px buttons with 40/44px small/large variants and 44px icon
buttons whose transparent `::after` expansion preserves the 48px hit area, 16px form text, safe-area
padding and `@media (hover: hover)` only hover effects. `AppLayout` uses the bottom navigation for
touch phones in any orientation, keeps the expanded sidebar for touch tablets, and renders phone
frames edge to edge. On touch phones
`Dialog`, `Drawer`, `Popover`, `SelectMenu` and `CommandPalette` open as bottom sheets or full-screen
surfaces; `Tooltip` opens on a long press instead of hover. `AppLayout` is a normal-flow CSS grid sized with `100vh`/`100dvh`; the footer is a regular grid row and the main area scrolls internally. Only while the soft keyboard is open (`innerHeight - visualViewport.height > 120`) the standalone shell temporarily anchors to the visible rectangle (`position: fixed; top: visualViewport.offsetTop; height: visualViewport.height`) and returns to normal CSS when the keyboard closes. Keep the plain viewport meta without `interactive-widget` (`width=device-width, initial-scale=1, user-scalable=no`); `interactive-widget=resizes-content` made Android Chrome report the large viewport behind its bottom toolbar on first load. Edge-to-edge hosts can add `viewport-fit=cover` and handle the safe-area insets.

---

## Components

- **Layout & navigation:** `AppLayout`, `BottomNav`, `PageHeader`, `Breadcrumb`, `Toolbar`, `SidebarNav`, `Tabs`,
  `Accordion`, `Pagination`, `Separator`
- **Actions & indicators:** `Button`, `IconButton`, `Toggle`, `Tooltip`, `Shortcut`, `Kbd`, `Spinner`,
  `Lamp`, `Badge`, `Chip`, `Icon`
- **Forms:** `FormField`, `Fieldset`, `Input`, `Textarea`, `SearchInput`, `Select`, `SelectMenu`,
  `Combobox`, `MultiSelect`, `Checkbox`, `Switch`, `Segmented`, `RadioGroup`, `RangeSlider`, `Calendar`,
  `DatePicker`
- **Containers & data:** `Card`, `Stat`, `StatGrid`, `StatusTile`, `ProgressBar`, `Table`, `ListRow`, `KeyValueList`, `SectionList`,
  `VirtualList`, `Timeline`, `Avatar`, `CodeBlock`, `DiffView`, `LogLine`
- **Overlays & feedback:** `Popover`, `ActionMenu`, `Dialog`, `ConfirmDialog`, `Drawer`, `CommandPalette`,
  `ToastHost`, `Alert`, `EmptyState`, `Skeleton`, `LoadingBlock`, plus the `toast`, `toasts`,
  `dismissToast` and `clearToasts` helpers

Some components have specific behavior:

- Theme presets: `applyThemePreset('studio' | 'windows' | 'macos' | 'linux' | 'fjord' | 'moss' | 'sakura' | 'ultraviolet' | 'citron')` sets `data-theme-preset` on the root (or a custom container) and `themePresets` lists names and descriptions. `studio` is the default warm-paper/graphite/signal-orange theme; `windows`, `macos` and `linux` cover familiar native-desktop neutrals, and the remaining presets add additional color variants; every preset ships light and dark tokens and works inside nested previews. The demo `Themes` section shows all variants and lets you select one live.
- App text is not selectable by default (`user-select: none` on the root body) so desktop-like UIs do not highlight labels during drags. Inputs, textareas, selects, `contenteditable` regions, `.tr-selectable`, plus `CodeBlock`, `DiffView` and `LogLine` explicitly opt back into text selection. Add the `tr-selectable` class to any copyable region.
- `Button` and `IconButton` keep their exact layout while `loading`: the label and icon stay in flow (visually hidden) and three centered pulsing activity dots overlay them, so size and position never shift. Callers must not swap the label for a busy string (for example "Syncing…"); keep the normal label stable and let the overlay show progress.
- `IconButton` accepts `marker` for a small accent dot in its top-right corner, for example an available update. Its opaque ring follows the current button surface and state: `--tr-bg-elevated` by default, `--tr-bg-hover` on hover, and a layered tint for active or danger hover. Containers can set `--tr-icon-btn-marker-surface`; `AppLayout` does so for the topbar and sidebar and exposes `settingsMarker` for its built-in Settings button.
- All form controls (Input, Textarea, SearchInput, Select, Combobox, MultiSelect, DatePicker) use the same `13px` base text size, matching buttons and tabs; `mono` on Input/Textarea only switches the font family to Fira Code without shrinking it. Compact selects remain `12px`. Fira Code's x-height matches Inter at the same px (caps are about 4% lower), so inputs stay `13px`; only mono `Badge` text sits at `10.5px` against `10px` sans uppercase to optically equalize cap/digit height. `.tr-mono` inherits context size, so small annotations should use their metadata size rather than body text.
- `PageHeader` is the standard main-area header: compact title, optional orange eyebrow, meta and actions; title and actions stay fixed at their final top position while content scrolls underneath. `description` is exposed through an info button left of the actions instead of visible prose. Local page actions stay inside its `actions` snippet. The `.tr-sticky-fade` utility masks the sticky background upward from its bottom edge only while `.is-stuck` is active; `stickyFade` toggles it only while the element is pinned at its sticky line, so the fade disappears as soon as the header is pushed away by following content (`PageHeader`, `SectionList`, `SidebarNav` titles).

- `AppLayout` takes `sidebar` and `topbar` snippets around the rounded main panel. The top bar is
  one full-width row above both the sidebar and the panel, and is mandatory. It becomes the draggable
  OS title bar under `window-controls-overlay` (reserving `env(titlebar-area-*)` and marking buttons
  and fields as `no-drag`), and always shows the brand at left plus right-aligned Sidebar, Settings
  and Theme icon buttons, followed by an optional `profile` snippet at the far right of app actions
  (before Wails window controls). Sidebar switches between the outlined and filled panel icon without
  accent color; Settings calls `onsettings` and shows its accent update marker when `settingsMarker`
  is true; Theme cycles `auto → light → dark` with Thought Keeper's
  half-circle auto glyph and defaults to system `auto`. The brand is configured with `brandIcon`,
  `brandName` and `brandSubline`; its 30px icon starts at `x=12` and its text at `x=52` in every
  layout, including expanded, collapsed, mobile and no-sidebar layouts. The brand never moves with
  the sidebar, and the topbar double-click maximizes when `onmaximize` is wired. The brand text is
  hidden when the measured space left by the topbar action elements, profile, window controls and
  fixed topbar snippet content is too small; the icon stays visible. The collapsed rail
  (`collapsible`, bindable `collapsed`, optional `persistKey` for `localStorage` persistence, default
  width `50px` plus the 4px frame gap) sits below the topbar and centers its navigation icons.
  `SidebarNav` stays usable while collapsed by rendering each entry as its icon or a first-letter
  placeholder; hovering or focusing an entry shows its label as a flyout to the right. A positive
  count becomes a small accent marker dot on the icon in collapsed mode, while the flyout keeps the
  numeric value. The same marker appears on `BottomNav` items; its opaque ring follows the item's
  default, hover or active surface so it always matches the tile behind the icon. Any layout instance
  measures its own box with `ResizeObserver`, so embedded previews respond too. Between
  `mobileBreakpoint` (`640px`) and `narrowBreakpoint` (`960px`) the sidebar is
  forced into its fixed collapsed rail; at or below `mobileBreakpoint`, with `navItems` / `activeNav` /
  `onnavselect` supplied, the sidebar is hidden and `BottomNav` sits outside the rounded frame on the
  outer shell without a separator and with up to 8 icon-only items. More than 8 items show 7 plus an
  overflow context menu that adopts the active hidden item's icon and highlighting; clicking it opens
  the remaining labeled items above the bar. Without `navItems`, narrow layouts keep the collapsed
  rail fallback. The input profile overlays this: touch-primary phones use the bottom navigation in
  landscape too and get labels when at most five destinations exist, while touch-primary tablets
  keep the expanded sidebar and hide the sidebar collapse toggle. Touch topbars are 48px, touch
  frames and bottom navigation carry safe-area padding, and phone frames are edge to edge.
  For Wails apps, the topbar also acts as a custom frameless titlebar: pass `windowControls`,
  `maximized`, `onminimize`, `onmaximize` and `onclose`; the topbar sets `--wails-draggable: drag`
  while buttons opt out with `no-drag`. The top-level shell publishes the topbar height as
  `--tr-window-chrome-height` on the document root. `Dialog`, `Drawer` and `CommandPalette` start
  their overlays below that height so the titlebar stays draggable while a modal is open; while any
  `[aria-modal='true']` element is present, all topbar controls (including topbar snippet and
  profile content) are dimmed and disabled while the OS window controls keep working. Linux
  frameless windows keep 16px rounded corners (matching the main panel) with a 1px border when
  normal and toggle to square without border via `.wails-frameless-maximised` when maximized or fullscreen. The demo
  catalog uses matching sidebar icons, with a `grid` icon for Overview. `AppLayout` renders the scroll-to-top FAB
  once the main panel scrolls past 160px (disable with `scrollToTop={false}`).
- `Combobox` is the single searchable selection field: a pure autosuggest on desktop (the input field is the live filter, opening focuses it directly, the anchored list contains only options) and a trigger plus unfocused bottom sheet on touch-primary devices with the filter input above the options; tapping it raises the keyboard. `SelectMenu` is a plain select without an integrated filter. `allowCustom` offers an explicit `Use “…”` option and Enter commits free text.
- Never use native browser alerts or dialogs (`window.alert`, `window.confirm`, `window.prompt`); use `ConfirmDialog`, `Dialog`, `Alert` or `toast` from Tool Roll.
- Closing `Dialog`, `ConfirmDialog` or `Drawer` releases focus with the unmounted panel instead of refocusing the trigger. `Tooltip` shows on keyboard focus only for `:focus-visible` and hides on pointerdown, click, Escape and overlay open/close; closing a modal therefore leaves neither a focused trigger nor a stale trigger tooltip.
- `Stat` is an outlined elevated tile by default; inside a `Card` it becomes a borderless muted-background tile (`--tr-bg-muted`) filling its grid cell. The Card body sets these shared tile tokens and `AppLayout` resets them at the app level so embedded app previews inside a demo card keep the default `Stat` styling. `Stat` supports `labelPosition="below"` for value-first metric tiles. Put `Stat` or `StatusTile` elements in `StatGrid` (for example `columns={4}` or `columns={3}`) to span the full width of a `Card`; 4-column grids collapse to two columns on narrow viewports and 3-column grids collapse to one below 560px. `StatusTile` renders an inline tone dot, count and uppercase label.
- Anchored overlays (`Popover`, `SelectMenu`, `Combobox`, `MultiSelect`, `DatePicker`, `ActionMenu`)
  share `computeLayerPosition` from `floating.ts`, so they flip above or below the anchor and escape
  overflow clipping inside dialogs and drawers. They measure the rendered content height (capped by `maxHeight`), stay below whenever that actual height fits, and otherwise choose the side with more viewport space.
- `RangeSlider` supports both one handle (`bind:value`) and a two-handle min/max range by also binding
  `end` (`bind:value={start} bind:end={finish}`). Handles clamp to the bounds and cannot cross.
- `Tooltip` is a compact, arrowless fixed viewport-aware layer with a subtle shadow. It never uses
  native browser `title` attributes.
- `SectionList` renders generated sections with sticky headings and an item-count badge; rows are
  supplied with the generic `row` snippet. `VirtualList` renders windowed fixed-height rows for long
  collections.
- `CodeBlock` highlights with Shiki and a CSS-variable theme mapped to the Tool Roll syntax tokens.
  `highlightCode` is exported as an async helper; every token is HTML-escaped and `+` / `-` operators
  keep `geometricPrecision` spans.

### Badge and Chip semantics

`Badge` and `Chip` are read-only metadata indicators; `Chip` additionally supports interactive filtering
(`onclick`, `selected`) and counts. Reserve badges for state or classification attached to an entity
(a row, card, header, or footer value). For raw values that read better as `tr-mono` text, use that
text instead of a badge.

Each tone has a fixed meaning:

| Tone | Meaning | Examples |
| --- | --- | --- |
| `neutral` | Plain classification or optional absence without judgment | mode, active, local config, not installed (optional) |
| `info` | Managed or provided by an integration | mise managed, Portier, `mise:<tool>` |
| `success` | Verified healthy, complete, or available | running, installed, up to date |
| `warning` | Degraded or incomplete, but not failing | daemon not reachable, requested tool missing, file not created yet |
| `danger` | Error, failure, or missing required prerequisite | failed, parse error, mise missing |
| `accent` | Pending user action, unsaved change, or transition | update available, unsaved changes, new manifest, starting/stopping |

Typography: human-readable status and classification labels use the default sans face (uppercase).
Set `mono` only for literal machine data such as versions, identifiers, or tool references (`v0.9.0`,
`mise:node`); mono badges preserve case and must not be used for prose. Keep versions and status
separate: render a status badge (`Running`, `Installed`) plus the version as `tr-mono` text instead
of mixing both in a single badge. When an entity has both, ownership/integration badges (`info`) come
before its status badge.

All components are exported from `tool-roll` alongside their TypeScript prop types. `icons` and
`IconName` are exported from the typed inline icon set.

---

## Design tokens and themes

Tokens live in `src/lib/styles/tool-roll.css` and use the `--tr-` prefix to avoid
collisions when embedded in host applications. Light mode is the default, dark mode is selected with
`data-theme="dark"` on the root element, and `data-theme="auto"` follows `prefers-color-scheme`.

The key values derive from the studio palette:

- Warm paper light backgrounds (`#f7f5f1` / sidebar `#f2efe9`) and deep graphite dark backgrounds
  (`#0c0f13` / sidebar `#0f1318`)
- One functional signal-orange accent (`#c2410c` light / `#fb923c` dark)
- Semantic success, warning, danger and info colors
- Compact radii (6 / 9 / 12 / 16 px) and restrained shadows
- **Inter** for interface text and **Fira Code** for system data
- `AppLayout` background tokens: sidebar and shell use `--tr-bg-sidebar`, the rounded main panel uses
  `--tr-bg`, and cards use `--tr-bg-elevated`
- Touch tokens: `--tr-touch-target`, `--tr-touch-target-sm`, `--tr-touch-button-height`,
  `--tr-touch-button-height-sm`, `--tr-touch-button-height-lg`, `--tr-touch-icon-button-size`,
  `--tr-touch-control-height`, `--tr-touch-row-height`, `--tr-touch-gap`, `--tr-touch-font-size`,
  `--tr-touch-input-font-size`, `--tr-touch-bottom-nav-height` and `--tr-touch-sheet-radius`

`tool-roll.css` loads Inter Variable and Fira Code (latin 400 and 600) from its bundled
`@fontsource` dependencies and applies `--tr-font-sans` to `body` and theme containers, so hosts
get the complete typography stack by importing the stylesheet without separate font packages or
imports. Syntax highlighting uses the `--tr-syn-*` token family.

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
- Overlays use shared fixed positioning; tooltips use custom fixed layers instead of native `title` hints.

---

## License

MPL-2.0. See [`LICENSE`](LICENSE). Bundled Inter and Fira Code fonts remain under SIL OFL 1.1 via
their `@fontsource` packages.
