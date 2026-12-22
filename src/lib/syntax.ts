import { createHighlighterCore, type HighlighterCore } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import css from 'shiki/langs/css.mjs';
import go from 'shiki/langs/go.mjs';
import html from 'shiki/langs/html.mjs';
import javascript from 'shiki/langs/javascript.mjs';
import json from 'shiki/langs/json.mjs';
import shellscript from 'shiki/langs/shellscript.mjs';
import svelte from 'shiki/langs/svelte.mjs';
import typescript from 'shiki/langs/typescript.mjs';
import type { ThemeRegistration, ThemedToken } from 'shiki/types';

export type SyntaxLanguage =
    | 'svelte'
    | 'html'
    | 'ts'
    | 'js'
    | 'json'
    | 'css'
    | 'bash'
    | 'go'
    | 'text'
    | (string & {});

const THEME_NAME = 'tool-roll';
const LANGUAGE_ALIASES: Record<string, string> = {
    svelte: 'svelte',
    html: 'html',
    xml: 'html',
    ts: 'typescript',
    typescript: 'typescript',
    tsx: 'typescript',
    js: 'javascript',
    javascript: 'javascript',
    jsx: 'javascript',
    json: 'json',
    css: 'css',
    scss: 'css',
    bash: 'shellscript',
    sh: 'shellscript',
    shell: 'shellscript',
    shellscript: 'shellscript',
    go: 'go',
    golang: 'go',
    text: 'text',
};

const TOOL_ROLL_THEME: ThemeRegistration = {
    name: THEME_NAME,
    type: 'light',
    colors: {
        'editor.foreground': 'var(--tr-ink-2)',
        'editor.background': 'transparent',
    },
    tokenColors: [
        {
            scope: ['comment', 'punctuation.definition.comment'],
            settings: { foreground: 'var(--tr-syn-comment)', fontStyle: 'italic' },
        },
        {
            scope: [
                'keyword',
                'storage.type',
                'storage.modifier',
                'keyword.control',
                'keyword.operator.new',
                'constant.language',
            ],
            settings: { foreground: 'var(--tr-syn-keyword)' },
        },
        {
            scope: [
                'entity.name.type',
                'entity.name.class',
                'entity.name.namespace',
                'support.type',
                'support.class',
                'support.type.primitive',
                'variable.other.class',
                'variable.other.type',
            ],
            settings: { foreground: 'var(--tr-syn-type)' },
        },
        {
            scope: ['entity.name.tag', 'support.class.component', 'punctuation.definition.tag'],
            settings: { foreground: 'var(--tr-syn-tag)' },
        },
        {
            scope: ['entity.other.attribute-name'],
            settings: { foreground: 'var(--tr-syn-attr)' },
        },
        {
            scope: [
                'string',
                'string.quoted',
                'string.template',
                'string.regexp',
                'punctuation.definition.string',
            ],
            settings: { foreground: 'var(--tr-syn-string)' },
        },
        {
            scope: [
                'constant.numeric',
                'constant.character',
                'constant.other',
                'constant.language',
            ],
            settings: { foreground: 'var(--tr-syn-number)' },
        },
        {
            scope: ['entity.name.function', 'support.function', 'meta.function-call', 'variable.function'],
            settings: { foreground: 'var(--tr-syn-function)' },
        },
        {
            scope: [
                'keyword.operator',
                'keyword.operator.assignment',
                'keyword.operator.logical',
                'keyword.operator.arithmetic',
                'keyword.operator.comparison',
            ],
            settings: { foreground: 'var(--tr-syn-operator)' },
        },
        {
            scope: [
                'punctuation',
                'meta.brace',
                'punctuation.separator',
                'punctuation.terminator',
                'punctuation.definition.parameters',
                'punctuation.definition.block',
            ],
            settings: { foreground: 'var(--tr-syn-punct)' },
        },
        {
            scope: ['meta.property-name', 'variable.other.property', 'variable.other.object.property'],
            settings: { foreground: 'var(--tr-syn-attr)' },
        },
    ],
};

let highlighterPromise: Promise<HighlighterCore> | undefined;

function getHighlighter(): Promise<HighlighterCore> {
    if (!highlighterPromise) {
        highlighterPromise = createHighlighterCore({
            themes: [TOOL_ROLL_THEME],
            langs: [svelte, html, css, typescript, javascript, json, shellscript, go],
            engine: createJavaScriptRegexEngine(),
        });
    }
    return highlighterPromise;
}

function escapeHtml(value: string): string {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function renderTokenContent(content: string): string {
    return content
        .split(/([+-])/)
        .map(part =>
            part === '+' || part === '-'
                ? `<span class="tr-syn-precision">${part}</span>`
                : escapeHtml(part)
        )
        .join('');
}

function tokenStyle(token: ThemedToken): string {
    const styles: string[] = [];
    if (token.color) styles.push(`color:${token.color}`);
    if (token.fontStyle) {
        if (token.fontStyle & 1) styles.push('font-style:italic');
        if (token.fontStyle & 2) styles.push('font-weight:600');
        if (token.fontStyle & 4) styles.push('text-decoration:underline');
    }
    return styles.join(';');
}

function renderToken(token: ThemedToken): string {
    const content = renderTokenContent(token.content);
    const style = tokenStyle(token);
    return style ? `<span style="${style}">${content}</span>` : content;
}

/**
 * Shiki-based syntax highlighter for the languages used in the studio tools.
 * Every token is HTML-escaped before rendering, and `+`/`-` glyphs keep
 * geometricPrecision spans for crisp rendering on 1x displays.
 */
export async function highlightCode(code: string, language = 'text'): Promise<string> {
    const highlighter = await getHighlighter();
    const lang = LANGUAGE_ALIASES[language.toLowerCase()] ?? 'text';
    const { tokens } = highlighter.codeToTokens(code, { lang, theme: THEME_NAME });
    return tokens.map(line => line.map(renderToken).join('')).join('\n');
}
