import type { IconName } from './icons';

export type ThemeMode = 'light' | 'dark' | 'auto';

export const themeOrder: ThemeMode[] = ['auto', 'light', 'dark'];

/** Apply a Tool Roll colour mode to the document root (or a custom element). */
export function applyTheme(mode: ThemeMode, root: HTMLElement = document.documentElement): void {
    root.dataset.theme = mode;
}

/** Cycle auto → light → dark → auto, matching Thought Keeper. */
export function nextTheme(mode: ThemeMode): ThemeMode {
    return themeOrder[(themeOrder.indexOf(mode) + 1) % themeOrder.length];
}

export function themeIcon(mode: ThemeMode): IconName {
    return mode === 'dark' ? 'moon' : mode === 'light' ? 'sun' : 'auto';
}

export function themeLabel(mode: ThemeMode): string {
    if (mode === 'auto') return 'Theme: follow the system';
    return mode === 'light' ? 'Theme: light' : 'Theme: dark';
}

export type ThemePreset =
    | 'studio'
    | 'windows'
    | 'macos'
    | 'linux'
    | 'fjord'
    | 'moss'
    | 'sakura'
    | 'ultraviolet'
    | 'citron';

export interface ThemePresetInfo {
    id: ThemePreset;
    name: string;
    description: string;
}

export const themePresets: ThemePresetInfo[] = [
    {
        id: 'studio',
        name: 'Studio',
        description: 'Warm paper, deep graphite and signal orange. The default studio theme.',
    },
    {
        id: 'windows',
        name: 'Windows',
        description: 'Fluent-style neutral surfaces with the familiar Windows blue accent.',
    },
    {
        id: 'macos',
        name: 'macOS',
        description: 'Aqua-inspired light greys and system blue, with restrained dark mode.',
    },
    {
        id: 'linux',
        name: 'Linux',
        description: 'Adwaita-inspired neutral greys and GNOME blue for a native Linux feel.',
    },
    {
        id: 'fjord',
        name: 'Fjord',
        description: 'Cool mist, deep slate and a crisp cyan accent.',
    },
    {
        id: 'moss',
        name: 'Moss',
        description: 'Sage-tinted paper, forest surfaces and an emerald accent.',
    },
    {
        id: 'sakura',
        name: 'Sakura',
        description: 'Blush paper, plum shadows and a vivid rose accent.',
    },
    {
        id: 'ultraviolet',
        name: 'Ultraviolet',
        description: 'Lavender light, midnight violet and a neon-violet accent.',
    },
    {
        id: 'citron',
        name: 'Citron',
        description: 'Parchment with olive ink and an electric citron accent.',
    },
];

/** Apply a colour preset to the document root (or a custom container). */
export function applyThemePreset(preset: ThemePreset, root: HTMLElement = document.documentElement): void {
    root.dataset.themePreset = preset;
}
