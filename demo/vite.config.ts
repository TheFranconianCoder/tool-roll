import process from 'node:process';
import { fileURLToPath } from 'node:url';

import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

const libraryEntry = fileURLToPath(new URL('../src/lib/index.ts', import.meta.url));
const libraryStyles = fileURLToPath(new URL('../src/lib/styles/tool-roll.css', import.meta.url));

const base = process.env.BASE_PATH ?? '/';

export default defineConfig({
    base,
    plugins: [svelte()],
    resolve: {
        alias: {
            'tool-roll/style.css': libraryStyles,
            'tool-roll': libraryEntry,
        },
        dedupe: ['svelte'],
    },
    server: {
        fs: {
            allow: [fileURLToPath(new URL('..', import.meta.url))],
        },
    },
});
