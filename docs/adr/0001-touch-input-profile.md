# ADR 0001: Touch input profile separate from window width

## Status

Accepted (2027-01-01)

## Context

Tool Roll is consumed by pointer-driven Wails desktop apps, narrow desktop
windows and touch PWAs. A narrow window is not a phone: a PC with a small window
has a fine hovering pointer, while a phone in landscape is wide and still touch
primary. Device form factor ("phone" or "tablet") cannot be detected reliably
from window width, and user-agent data is only a hint for touch-primary phones. Touch must also drive hit targets, hover
fallbacks and overlay presentation independently of layout breakpoints.

## Rules & Solutions

- **Separate input axes ->** `src/lib/input.svelte.ts` publishes `primary`
  (`touch` when the primary pointer is coarse and cannot hover, else `pointer`),
  `touch` (any coarse pointer or touch points), `hover`, `formFactor` (`phone`,
  `tablet`, `desktop` from primary input and the shortest screen side below
  600 CSS px, never from window width) and `size` (`compact`, `medium`,
  `expanded` from viewport width).
- **Root data attributes are the contract ->** Tracking writes
  `data-tr-input`, `data-tr-touch`, `data-tr-hover`, `data-tr-form` and
  `data-tr-size` on `documentElement`. CSS uses these attributes for touch
  sizing and form-factor presentation; `MediaQueryList` changes, resize,
  orientation, pageshow and visibility changes re-apply the profile, and
  `AppLayout` re-applies it on mount plus the next timeout/frame so a mobile
  shell never needs a manual refresh. Android copies this contract, not the
  browser detection.
- **Overrides are explicit ->** `setInputProfileOverride()` merges a partial
  profile for demos, tests and embedded previews and `null` restores automatic
  detection. Overrides forcing `touch` must also pass `hover: false` and a
  `formFactor` so states stay coherent.
- **Width and touch are independent ->** `AppLayout` uses width breakpoints
  only for pointer layouts. Touch-primary phones use the bottom navigation shell
  in landscape as well, and touch-primary tablets keep the expanded sidebar
  instead of the hover-flyout rail. A pointer device with a narrow window keeps
  the compact desktop controls even though the responsive layout narrows.
- **Touch sizes are tokens ->** `--tr-touch-target` (48px),
  `--tr-touch-button-height` (42px), `--tr-touch-button-height-sm` (40px),
  `--tr-touch-button-height-lg` (44px), `--tr-touch-icon-button-size` (44px),
  `--tr-touch-control-height` (48px), `--tr-touch-row-height` (48px),
  `--tr-touch-input-font-size` (16px), `--tr-touch-bottom-nav-height` (60px)
  and `--tr-touch-sheet-radius` live in `styles/tool-roll.css`; component
  scoped styles opt in through `html[data-tr-input='touch']` selectors.
  Buttons and icon buttons stay visually compact and expand their target to
  48px with a transparent `::after` area.
- **Range handles cannot cross ->** Two-handle `RangeSlider` clamps the edited
  handle against its partner in state and writes the clamped value back to the
  native input element; otherwise the browser keeps the pointer value when the
  clamped state equals the previous value and the thumb visually crosses its
  partner.
- **Hover styles are capability-gated ->** Component `:hover` rules live in
  `@media (hover: hover)` so touch taps do not leave sticky hover states.
  `Tooltip` opens on a 450ms touch long-press and only reacts to hover when
  `inputProfile.hover` is true; keyboard `:focus-visible` remains active.
- **Phones use sheets, tablets keep dialogs ->** CSS keyed on
  `data-tr-form='phone'` turns `Dialog`, `Drawer`, `Popover`, `SelectMenu` and
  `CommandPalette` into bottom sheets or full-screen surfaces with safe-area
  padding. Touch tablets keep centered dialogs and anchored layers with larger
  targets. Safe-area insets handle topbar, sidebar, main, bottom navigation and
  toasts.
- **Demo and tests force the profile ->** The demo settings selector sets the
  override to Touch phone, Touch tablet or Pointer desktop, so layout and touch
  behavior stay testable on a desktop browser without changing window width.
