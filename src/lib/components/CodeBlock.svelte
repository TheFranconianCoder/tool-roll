<script lang="ts">
    import { onDestroy } from 'svelte';

    import Icon from './Icon.svelte';
    import { highlightCode } from '../syntax';

    interface Props {
        code: string;
        title?: string;
        language?: string;
        highlight?: boolean;
    }

    let { code, title, language, highlight = true }: Props = $props();
    let copied = $state(false);
    let timer: ReturnType<typeof setTimeout> | undefined;
    let rendered = $state('');

    $effect(() => {
        const value = code;
        const lang = language;
        if (!highlight) {
            rendered = '';
            return;
        }
        let cancelled = false;
        rendered = '';
        void highlightCode(value, lang).then(html => {
            if (!cancelled) rendered = html;
        });
        return () => {
            cancelled = true;
        };
    });

    async function copy(): Promise<void> {
        try {
            await navigator.clipboard.writeText(code);
            copied = true;
            if (timer) clearTimeout(timer);
            timer = setTimeout(() => (copied = false), 1600);
        } catch {
            copied = false;
        }
    }

    onDestroy(() => {
        if (timer) clearTimeout(timer);
    });
</script>

<div class="tr-code">
    {#if title || language}
        <div class="tr-code__head">
            <span class="tr-code__title">{title ?? language}</span>
            {#if title && language}<span class="tr-code__language">{language}</span>{/if}
            <button type="button" class="tr-code__copy" aria-label="Copy code" onclick={copy}>
                <Icon name={copied ? 'check' : 'copy'} size={13} />
                {copied ? 'Copied' : 'Copy'}
            </button>
        </div>
    {/if}
    <pre class="tr-code__pre tr-selectable"><code class="tr-mono">{#if highlight && rendered}{@html rendered}{:else}{code}{/if}</code></pre>
</div>

<style>
    .tr-code {
        box-sizing: border-box;
        width: 100%;
        min-width: 0;
        max-width: 100%;
        overflow: hidden;
        border: 1px solid var(--tr-line);
        border-radius: var(--tr-radius);
        background: var(--tr-bg-muted);
    }

    .tr-code__head {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 6px 8px 6px 11px;
        border-bottom: 1px solid var(--tr-line);
    }

    .tr-code__title {
        color: var(--tr-ink-2);
        font-size: 11.5px;
        font-weight: 600;
    }

    .tr-code__language {
        color: var(--tr-faint);
        font-family: var(--tr-font-mono);
        font-size: 10.5px;
    }

    .tr-code__copy {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        height: 24px;
        margin-left: auto;
        padding: 0 6px;
        border: 0;
        border-radius: 4px;
        background: transparent;
        color: var(--tr-muted);
        font-family: inherit;
        font-size: 11px;
        line-height: 1;
        cursor: pointer;
    }

    @media (hover: hover) {
        .tr-code__copy:hover {
            background: var(--tr-bg-hover);
            color: var(--tr-ink);
        }
    }

    .tr-code__copy:focus-visible {
        outline: 2px solid var(--tr-accent);
        outline-offset: 1px;
    }

    .tr-code__pre {
        box-sizing: border-box;
        max-width: 100%;
        margin: 0;
        padding: 11px 12px;
        overflow-x: auto;
        color: var(--tr-ink-2);
        font-family: var(--tr-font-mono);
        font-size: 12px;
        line-height: 1.6;
        tab-size: 2;
    }

    .tr-code__pre :global(.tr-syn-precision) {
        text-rendering: geometricPrecision;
    }

    :global(html[data-tr-input='touch']) .tr-code {
        border-radius: var(--tr-radius-lg);
    }

    :global(html[data-tr-input='touch']) .tr-code__head {
        gap: 8px;
        padding: 6px 8px 6px 14px;
    }

    :global(html[data-tr-input='touch']) .tr-code__title {
        font-size: 13px;
    }

    :global(html[data-tr-input='touch']) .tr-code__language {
        font-size: 12px;
    }

    :global(html[data-tr-input='touch']) .tr-code__copy {
        gap: 6px;
        height: 44px;
        padding: 0 12px;
        border-radius: var(--tr-radius-sm);
        font-size: 13px;
    }

    :global(html[data-tr-input='touch']) .tr-code__pre {
        padding: 12px 14px;
        font-size: 13.5px;
        line-height: 1.65;
        -webkit-overflow-scrolling: touch;
    }

</style>
