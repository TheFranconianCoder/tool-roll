<script lang="ts">
    import Icon from './Icon.svelte';

    interface Props {
        page?: number;
        pageCount: number;
        ariaLabel?: string;
        class?: string;
        onchange?: (page: number) => void;
    }

    let {
        page = $bindable(1),
        pageCount,
        ariaLabel = 'Pagination',
        class: className = '',
        onchange,
    }: Props = $props();

    type PageToken = number | 'start-ellipsis' | 'end-ellipsis';

    const total = $derived(Math.max(1, Math.floor(pageCount)));
    const current = $derived(Math.min(total, Math.max(1, Math.floor(page))));

    const tokens = $derived.by((): PageToken[] => {
        if (total <= 7) {
            return Array.from({ length: total }, (_, index) => index + 1);
        }
        const result: PageToken[] = [1];
        const start = Math.max(2, current - 1);
        const end = Math.min(total - 1, current + 1);
        if (start > 2) result.push('start-ellipsis');
        for (let value = start; value <= end; value += 1) result.push(value);
        if (end < total - 1) result.push('end-ellipsis');
        result.push(total);
        return result;
    });

    function go(next: number): void {
        const target = Math.min(total, Math.max(1, next));
        if (target === current) return;
        page = target;
        onchange?.(target);
    }
</script>

<nav class={`tr-pagination ${className}`} aria-label={ariaLabel}>
    <button
        type="button"
        class="tr-pagination__btn"
        aria-label="Previous page"
        disabled={current <= 1}
        onclick={() => go(current - 1)}
    >
        <Icon name="chevron-left" size={14} />
    </button>
    {#each tokens as token (token)}
        {#if typeof token === 'number'}
            <button
                type="button"
                class={`tr-pagination__btn ${token === current ? 'is-active' : ''}`}
                aria-label={`Page ${token}`}
                aria-current={token === current ? 'page' : undefined}
                onclick={() => go(token)}
            >
                {token}
            </button>
        {:else}
            <span class="tr-pagination__ellipsis" aria-hidden="true">…</span>
        {/if}
    {/each}
    <button
        type="button"
        class="tr-pagination__btn"
        aria-label="Next page"
        disabled={current >= total}
        onclick={() => go(current + 1)}
    >
        <Icon name="chevron-right" size={14} />
    </button>
</nav>

<style>
    .tr-pagination {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        vertical-align: middle;
    }

    .tr-pagination__btn {
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 28px;
        height: 28px;
        padding: 0 6px;
        border: 1px solid transparent;
        border-radius: var(--tr-radius-sm);
        background: transparent;
        color: var(--tr-muted);
        font-family: inherit;
        font-size: 12px;
        font-weight: 550;
        font-variant-numeric: tabular-nums;
        line-height: 1;
        text-align: center;
        cursor: pointer;
        transition:
            background 0.14s var(--tr-ease),
            border-color 0.14s var(--tr-ease),
            color 0.14s var(--tr-ease);
    }

    @media (hover: hover) {
        .tr-pagination__btn:hover:not(:disabled):not(.is-active) {
            background: var(--tr-bg-hover);
            color: var(--tr-ink);
        }
    }

    .tr-pagination__btn.is-active {
        border-color: color-mix(in srgb, var(--tr-accent) 35%, var(--tr-line));
        background: var(--tr-accent-soft);
        color: var(--tr-accent);
    }

    .tr-pagination__btn:focus-visible {
        outline: 2px solid var(--tr-accent);
        outline-offset: 2px;
    }

    .tr-pagination__btn:disabled {
        opacity: 0.35;
        cursor: not-allowed;
    }

    .tr-pagination__ellipsis {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 20px;
        height: 28px;
        color: var(--tr-faint);
        font-size: 12px;
        line-height: 1;
        user-select: none;
    }

    :global(html[data-tr-input='touch']) .tr-pagination {
        gap: 4px;
    }

    :global(html[data-tr-input='touch']) .tr-pagination__btn {
        min-width: 44px;
        height: 44px;
        padding: 0 8px;
        border-radius: var(--tr-radius);
        font-size: 14px;
    }

    :global(html[data-tr-input='touch']) .tr-pagination__ellipsis {
        min-width: 24px;
        height: 44px;
        font-size: 14px;
    }

</style>
