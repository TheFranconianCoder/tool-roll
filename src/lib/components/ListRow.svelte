<script lang="ts">
    import type { Snippet } from 'svelte';

    interface Props {
        title: string;
        description?: string;
        meta?: string;
        leading?: Snippet;
        trailing?: Snippet;
        active?: boolean;
        dense?: boolean;
        onclick?: (event: MouseEvent) => void;
    }

    let {
        title,
        description,
        meta,
        leading,
        trailing,
        active = false,
        dense = false,
        onclick,
    }: Props = $props();
</script>

{#snippet content()}
    {#if leading}<span class="tr-list-row__leading">{@render leading()}</span>{/if}
    <span class="tr-list-row__main">
        <span class="tr-list-row__title">{title}</span>
        {#if description}<span class="tr-list-row__description">{description}</span>{/if}
        {#if meta}<span class="tr-list-row__meta">{meta}</span>{/if}
    </span>
    {#if trailing}<span class="tr-list-row__trailing">{@render trailing()}</span>{/if}
{/snippet}

{#if onclick}
    <button
        type="button"
        class={`tr-list-row tr-list-row--button ${active ? 'is-active' : ''} ${dense ? 'is-dense' : ''}`}
        {onclick}
>
        {@render content()}
    </button>
{:else}
    <div class={`tr-list-row ${active ? 'is-active' : ''} ${dense ? 'is-dense' : ''}`}>
        {@render content()}
    </div>
{/if}

<style>
    .tr-list-row {
        box-sizing: border-box;
        display: flex;
        align-items: center;
        gap: 10px;
        width: 100%;
        min-height: 44px;
        padding: 8px 10px;
        border: 0;
        border-radius: var(--tr-radius-sm);
        background: transparent;
        color: var(--tr-ink-2);
        font-family: inherit;
        font-size: 13px;
        line-height: 1.35;
        text-align: left;
    }

    .tr-list-row.is-dense {
        min-height: 36px;
        padding: 5px 9px;
    }

    .tr-list-row--button {
        cursor: pointer;
        transition: background 0.14s var(--tr-ease);
    }

    @media (hover: hover) {
        .tr-list-row--button:hover {
            background: var(--tr-bg-hover);
        }
    }

    .tr-list-row--button:focus-visible {
        outline: 2px solid var(--tr-accent);
        outline-offset: -2px;
    }

    .tr-list-row.is-active {
        background: var(--tr-bg-active);
    }

    .tr-list-row__leading {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        color: var(--tr-muted);
    }

    .tr-list-row__main {
        display: flex;
        flex: 1;
        flex-direction: column;
        gap: 1px;
        min-width: 0;
    }

    .tr-list-row__title {
        overflow: hidden;
        color: var(--tr-ink);
        font-weight: 550;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .tr-list-row__description {
        color: var(--tr-muted);
        font-size: 12px;
    }

    .tr-list-row__meta {
        color: var(--tr-faint);
        font-family: var(--tr-font-mono);
        font-size: 10.5px;
    }

    .tr-list-row__trailing {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        flex: none;
        color: var(--tr-muted);
    }

    :global(html[data-tr-input='touch']) .tr-list-row {
        gap: 12px;
        min-height: 56px;
        padding: 12px 14px;
        border-radius: var(--tr-radius);
        font-size: 15px;
        line-height: 1.35;
    }

    :global(html[data-tr-input='touch']) .tr-list-row.is-dense {
        min-height: var(--tr-touch-row-height);
        padding: 8px 12px;
        font-size: 14px;
    }

    :global(html[data-tr-input='touch']) .tr-list-row__description {
        font-size: 13px;
    }

    :global(html[data-tr-input='touch']) .tr-list-row__meta {
        font-size: 12px;
    }

</style>
