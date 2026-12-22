export type ThemeMode = 'light' | 'dark' | 'auto';

/** Apply a Tool Roll colour mode to the document root (or a custom element). */
export function applyTheme(mode: ThemeMode, root: HTMLElement = document.documentElement): void {
    root.dataset.theme = mode;
}
