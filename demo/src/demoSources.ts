import appSource from './App.svelte?raw';

interface DemoCardBlock {
    title: string;
    contentStart: number;
}

function tagEnd(source: string, start: number): number {
    let quote = '';
    let braceDepth = 0;
    for (let index = start; index < source.length; index += 1) {
        const char = source[index];
        if (quote) {
            if (char === quote) quote = '';
            continue;
        }
        if (char === '"' || char === "'" || char === '`') {
            quote = char;
            continue;
        }
        if (char === '{') braceDepth += 1;
        else if (char === '}') braceDepth -= 1;
        else if (char === '>' && braceDepth === 0) return index;
    }
    return -1;
}

function dedent(value: string): string {
    const lines = value.replace(/^\n/, '').replace(/\s+$/, '').split('\n');
    const indents = lines
        .filter(line => line.trim().length > 0)
        .map(line => (line.match(/^\s*/) ?? [''])[0].length);
    const indentSize = indents.length > 0 ? Math.min(...indents) : 0;
    return lines
        .map(line => line.slice(Math.min(indentSize, (line.match(/^\s*/) ?? [''])[0].length)))
        .join('\n')
        .trim();
}

function extractDemoSources(source: string): Record<string, string> {
    const sources: Record<string, string> = {};
    const stack: DemoCardBlock[] = [];
    const tagPattern = /<(\/?)DemoCard\b/g;
    let match: RegExpExecArray | null;

    while ((match = tagPattern.exec(source)) !== null) {
        if (match[1] === '/') {
            const block = stack.pop();
            if (!block) continue;
            const content = source.slice(block.contentStart, match.index);
            if (!block.title) continue;
            sources[block.title] = dedent(content)
                .replace(/<\/DemoCard>/g, '</Card>')
                .replace(/<DemoCard\b/g, '<Card');
            continue;
        }

        const end = tagEnd(source, tagPattern.lastIndex);
        if (end === -1) continue;
        const opening = source.slice(match.index, end + 1);
        if (opening.endsWith('/>')) continue;
        const title = opening.match(/\btitle="([^"]*)"/)?.[1] ?? '';
        stack.push({ title, contentStart: end + 1 });
    }

    return sources;
}

export const demoSources = extractDemoSources(appSource);
