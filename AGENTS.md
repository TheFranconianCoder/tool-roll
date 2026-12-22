# AGENTS.md: Tool Roll

## Stack

- **Library**: Svelte 5 (runes) + TypeScript, packaged with `svelte-package`
- **Demo**: Svelte 5 + Vite 8 in `demo`
- **Workspace**: pnpm workspace; the repository root is the published `tool-roll` package and `demo` is a private workspace package
- **Checks**: `svelte-check` (`pnpm check`), `svelte-package` + `vite build` (`pnpm build`)
- **TypeScript 7**: `svelte-check` needs `contentMappers` (`@sveltejs/ts-content-mapper`) in the root and `demo/tsconfig.json`; keep `svelte-check` >= 4.8.2 and `@sveltejs/package` >= 4.0.1 for TypeScript 7 support

## Commands

| Command       | Purpose                                          |
| ------------- | ------------------------------------------------ |
| `pnpm install`| Install workspace dependencies                   |
| `pnpm dev`    | Start the demo app with Vite                    |
| `pnpm check`  | Run svelte-check for library and demo            |
| `pnpm build`  | Build the library package and the demo app       |
| `pnpm build:lib` | Build `dist/` locally with `svelte-package` (ignored, not published) |
| `pnpm preview`| Serve the production demo build                  |

## Release

- Releases are source-only GitHub Releases cut from `main` with the repo-local release skill:
  `.opencode/skills/release/scripts/release.sh X.Y.Z [--prerelease]`. The tag (`vX.Y.Z`) is the
  installable version for `pnpm add github:TheFranconianCoder/tool-roll#vX.Y.Z` and must match
  `package.json`; mark `0.x` releases `--prerelease`.
- Pending notes live in ignored `.release/title.txt` and `.release/notes.md`; never commit or push
  from the release script, and never move or recreate an existing tag. See
  `.opencode/skills/release/SKILL.md`.

## Conventions

- Components live in `src/lib/components/*.svelte`
- Shared public types live in `src/lib/types.ts`
- Relative imports in library source use extensionless specifiers (`../icons`, `../toast.svelte`); `.svelte` component imports keep their `.svelte` extension (`./Icon.svelte`). `svelte-package` copies the specifiers unchanged into `dist/`; verify `npm pack --dry-run` at the repository root
- The repository root is the package root; `README.md` and `LICENSE` live there directly (no mirror copies)
- Tool Roll is consumed directly from GitHub, not npm: `files` is `["src"]` and package exports point to `src/lib/index.ts` and `src/lib/styles/tool-roll.css` so Vite compiles the Svelte/TS sources in consumers without a build step. Keep `dist/` ignored (local `svelte-package` output only) and do not add `prepare`/`prepack` scripts because pnpm blocks git-dependency build scripts unless consumers allow them
- Every component is re-exported from `src/lib/index.ts`
- Every new or changed component must be represented in the demo catalog (`demo/src/App.svelte`)
- Demo cards use `DemoCard`, not `Card`, so each card gets the source button; keep card titles unique because `demo/src/demoSources.ts` extracts each `DemoCard` body from `App.svelte?raw` by title
- Styles use scoped Svelte CSS and `--tr-*` tokens; global CSS is limited to tokens in `styles/tool-roll.css`
- No app-specific dependencies (no Wails, Capacitor, Syncraft, or Go runtime imports)
- Use Svelte 5 runes (`$props`, `$state`, `$derived`, `$effect`, `$bindable`, snippets) and explicit types
- Prefer class template strings or arrays over deprecated `class:` directives
- Keep interactive primitives accessible: labels, focus-visible styles, Escape handling, focus restore
- `CodeBlock` highlights through Shiki in `src/lib/syntax.ts` (same library as Studio Page); keep token output HTML-escaped and preserve `+`/`-` precision spans
- `AppLayout` is the framed application shell: optional `sidebar` and `topbar` snippets around a rounded inset main surface using `--tr-radius-xl`. The shell and sidebar use `--tr-bg-sidebar`, the main panel uses `--tr-bg` (Thought Keeper's main background). The topbar sits on the outer shell above the main panel and acts as the draggable custom title bar under `window-controls-overlay` (`data-wco="1"`, `trackWindowControls()`). It defaults to `100dvh`; pass `height` for embedded previews or non-viewport containers. The Tool Roll demo itself is rendered inside `AppLayout`.
- Anchored overlays use `Popover` and `computeLayerPosition` in `src/lib/floating.ts` so fixed layers flip and escape overflow clipping
- Tooltips are custom `Tooltip` surfaces with an arrow corner positioned through `--tr-tooltip-arrow-x`; never use native browser `title` hints, and do not wrap every control in `Tooltip` by default
- Mono `+` and `-` glyphs use `text-rendering: geometricPrecision` via dedicated spans (`tr-diff__operator`, `tr-diff__sign`, `tr-syn-precision`) so the rest of the monospace text keeps default hinting; DiffView markers are text, not SVGs
- Demo aliases `tool-roll` and `tool-roll/style.css` to library source in `demo/vite.config.ts`; keep the tsconfig paths in sync
- GitHub Pages deploys `demo/dist` via `.github/workflows/pages.yml` on pushes to `main`; `demo/vite.config.ts` reads `BASE_PATH` (workflow sets `/tool-roll/`, local default is `/`) and the README links the deployed catalog
- Compact single-line controls and rows (`Badge`, `Chip`, `Kbd`, `Button`, `Toggle`, tabs, segmented items, calendar days, menu rows, pickers, `SidebarNav` items) use explicit leading (`line-height: 1`) and normal flex/grid centering; `DiffView` rows align cells on a shared baseline with symmetric vertical padding so smaller line numbers keep the text baseline; `Badge`/`Chip` labels and text `Kbd` keys trim their cap box while single-glyph numeric badges trim the digit so small text stays visually centered without fixed pixel leading or rasterization offsets; icon-only `Kbd` keys center their icon with flex. `inline-flex` or `grid` with `align-items: center`, fixed control heights or symmetric padding, and `gap` for spacing.
- Inline icon/text pairs use `inline-flex`/`flex` with `align-items: center` and `Icon` as a block flex item; inline-flex controls that sit in prose use `vertical-align: middle` on the control, never magic `em` offsets on the icon. `tool-roll.css` applies `--tr-font-sans` on `body` and theme containers, so hosts get the library font family when they import the stylesheet.
- Single-line labels center with flex/grid `align-items: center`; do not add wrapper spans around label text or rely on cap-height trimming utilities. Icons beside multi-line content (Alert, Toast) align to the first line with a wrapper whose height equals the line-height and an `align-items: center` icon; both use a `20px` first-line box. Checkbox, Radio and Switch all center their leading control relative to the whole label block with `align-items: center`; single-line labels therefore align to the line and multi-line labels center the control across both lines. Their label text uses `line-height: 1` on the text wrapper (matching shadcn-svelte `leading-none`) so the control height defines a single-line row, while descriptions carry their own `line-height: 1.4`. Tabs use one constant font weight for active and inactive states so switching tabs never changes their width. In the demo, palette light and dark hex values render on separate lines, and the catalog shows a group overview when no sidebar group is selected.
