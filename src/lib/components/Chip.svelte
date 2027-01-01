<script lang="ts">
    import type { Snippet } from 'svelte';

    import type { ChipTone } from '../types';

    interface Props {
        tone?: ChipTone;
        mono?: boolean;
        count?: number;
        dot?: boolean;
        selected?: boolean;
        title?: string;
        onclick?: (event: MouseEvent) => void;
        children: Snippet;
    }

    let {
        tone = 'neutral',
        mono = false,
        count,
        dot = false,
        selected = false,
        title,
        onclick,
        children,
    }: Props = $props();
</script>

{#snippet content()}{#if dot}<span class="tr-chip__dot"></span>{/if}{@render children()}{#if count !== undefined}<span class="tr-chip__count">{count}</span>{/if}{/snippet}

{#if onclick}
    <button
        type="button"
        class={`tr-chip tr-chip--${tone} ${mono ? 'tr-chip--mono' : ''} ${selected ? 'is-selected' : ''}`}
        aria-pressed={selected}
        {title}
        {onclick}
    >{@render content()}</button>
{:else}
    <span class={`tr-chip tr-chip--${tone} ${mono ? 'tr-chip--mono' : ''}`} {title}>{@render content()}</span>
{/if}

<style>
    .tr-chip {
        box-sizing: border-box;
        display: inline-block;
        max-width: 100%;
        height: 22px;
        padding: 0 8px;
        vertical-align: middle;
        border: 1px solid var(--tr-line);
        border-radius: var(--tr-radius-pill);
        background: var(--tr-bg-muted);
        color: var(--tr-muted);
        font-family: inherit;
        font-size: 11.5px;
        font-weight: inherit;
        line-height: 1;
        text-align: center;
        white-space: nowrap;
        align-content: center;
        text-box-trim: trim-both;
        text-box-edge: cap alphabetic;
        text-rendering: geometricPrecision;
        transition:
            background 0.14s var(--tr-ease),
            color 0.14s var(--tr-ease),
            border-color 0.14s var(--tr-ease);
    }

    button.tr-chip {
        cursor: pointer;
    }

    @media (hover: hover) {
        button.tr-chip:hover {
            border-color: var(--tr-line-strong);
            background: var(--tr-bg-hover);
            color: var(--tr-ink);
        }
    }

    button.tr-chip:focus-visible {
        outline: 2px solid var(--tr-accent);
        outline-offset: 2px;
    }

    .tr-chip.is-selected {
        border-color: var(--tr-accent);
        background: var(--tr-accent-soft);
        color: var(--tr-accent);
    }

    .tr-chip--accent {
        border-color: transparent;
        background: var(--tr-accent-soft);
        color: var(--tr-accent);
    }

    .tr-chip--success {
        border-color: transparent;
        background: var(--tr-success-soft);
        color: var(--tr-success);
    }

    .tr-chip--warning {
        border-color: transparent;
        background: var(--tr-warning-soft);
        color: var(--tr-warning);
    }

    .tr-chip--danger {
        border-color: transparent;
        background: var(--tr-danger-soft);
        color: var(--tr-danger);
    }

    .tr-chip--info {
        border-color: transparent;
        background: var(--tr-info-soft);
        color: var(--tr-info);
    }

    .tr-chip--mono {
        font-family: var(--tr-font-mono);
        font-size: 10.5px;
    }

    .tr-chip__dot {
        display: inline-block;
        width: 6px;
        height: 6px;
        margin-right: 5px;
        vertical-align: calc(1cap / 2 - 3px);
        border-radius: 50%;
        background: currentColor;
    }

    .tr-chip__count {
        display: inline-block;
        margin-left: 5px;
        color: inherit;
        font-size: 10.5px;
        font-variant-numeric: tabular-nums;
        opacity: 0.65;
    }

    :global(html[data-tr-input='touch']) .tr-chip {
        height: 26px;
        padding: 0 10px;
        font-size: 12.5px;
    }

    :global(html[data-tr-input='touch']) .tr-chip--mono {
        font-size: 11.5px;
    }

    :global(html[data-tr-input='touch']) button.tr-chip {
        min-height: 44px;
        height: auto;
        padding: 0 14px;
        font-size: 14px;
    }

    :global(html[data-tr-input='touch']) button.tr-chip.tr-chip--mono {
        font-size: 13px;
    }

</style>
