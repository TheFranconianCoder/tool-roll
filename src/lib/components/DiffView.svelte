<script lang="ts">
    import type { DiffLine } from '../types';

    interface Props {
        lines: DiffLine[];
        showLineNumbers?: boolean;
    }

    let { lines, showLineNumbers = true }: Props = $props();

    function contentSegments(content: string): Array<{ text: string; operator: boolean }> {
        const segments: Array<{ text: string; operator: boolean }> = [];
        let buffer = '';
        let operator = false;

        const flush = (): void => {
            if (!buffer) return;
            segments.push({ text: buffer, operator });
            buffer = '';
        };

        for (const char of content) {
            const isOperator = char === '+' || char === '-';
            if (buffer && isOperator !== operator) flush();
            operator = isOperator;
            buffer += char;
        }
        flush();
        return segments;
    }
</script>

<div class="tr-diff tr-mono tr-selectable" role="region" aria-label="Diff">
    {#each lines as line, index (index)}
        <div class={`tr-diff__line is-${line.kind}`}>
            {#if showLineNumbers}
                <span class="tr-diff__no" aria-hidden="true">{line.oldNo ?? ''}</span>
                <span class="tr-diff__no" aria-hidden="true">{line.newNo ?? ''}</span>
            {/if}
            <span class="tr-diff__marker" aria-hidden="true">
                {#if line.kind === 'add'}
                    <span class="tr-diff__sign">+</span>
                {:else if line.kind === 'remove'}
                    <span class="tr-diff__sign">-</span>
                {:else if line.kind === 'meta'}@
                {/if}
            </span>
            <span class="tr-diff__content">{#each contentSegments(line.content || ' ') as segment}{#if segment.operator}<span class="tr-diff__operator">{segment.text}</span>{:else}{segment.text}{/if}{/each}</span>
        </div>
    {/each}
</div>

<style>
    .tr-diff {
        min-width: 0;
        overflow-x: auto;
        border: 1px solid var(--tr-line);
        border-radius: var(--tr-radius);
        background: var(--tr-bg-elevated);
        font-size: 12px;
        line-height: 1;
    }

    .tr-diff__line {
        box-sizing: border-box;
        display: flex;
        align-items: baseline;
        height: 24px;
        min-width: max-content;
        padding: 6px 0;
    }

    .tr-diff__line.is-add {
        background: var(--tr-success-soft);
    }

    .tr-diff__line.is-remove {
        background: var(--tr-danger-soft);
    }

    .tr-diff__line.is-meta {
        background: var(--tr-bg-muted);
        color: var(--tr-muted);
    }

    .tr-diff__no {
        flex: none;
        width: 38px;
        padding: 0 6px;
        color: var(--tr-faint);
        font-size: 10.5px;
        text-align: right;
        user-select: none;
    }

    .tr-diff__marker {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        width: 21px;
        padding: 0;
        color: var(--tr-faint);
        text-align: center;
        user-select: none;
    }

    .tr-diff__sign {
        text-rendering: geometricPrecision;
    }

    .tr-diff__line.is-add .tr-diff__marker {
        color: var(--tr-success);
    }

    .tr-diff__line.is-remove .tr-diff__marker {
        color: var(--tr-danger);
    }

    .tr-diff__content {
        padding: 0 12px 0 2px;
        color: var(--tr-ink-2);
        white-space: pre;
    }

    .tr-diff__operator {
        text-rendering: geometricPrecision;
    }

    :global(html[data-tr-input='touch']) .tr-diff {
        border-radius: var(--tr-radius-lg);
        font-size: 13px;
        -webkit-overflow-scrolling: touch;
    }

    :global(html[data-tr-input='touch']) .tr-diff__line {
        height: 30px;
        padding: 8px 0;
    }

    :global(html[data-tr-input='touch']) .tr-diff__no {
        width: 42px;
        padding: 0 8px;
        font-size: 11.5px;
    }

    :global(html[data-tr-input='touch']) .tr-diff__marker {
        width: 24px;
    }

    :global(html[data-tr-input='touch']) .tr-diff__content {
        padding: 0 14px 0 2px;
    }

</style>
