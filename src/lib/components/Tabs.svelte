<script lang="ts">
    import type { TabItem } from '../types';

    interface Props {
        items: TabItem[];
        value?: string;
        ariaLabel?: string;
        onchange?: (id: string) => void;
    }

    let { items, value = $bindable(''), ariaLabel = 'Tabs', onchange }: Props = $props();

    function select(id: string): void {
        value = id;
        onchange?.(id);
    }
</script>

<div class="tr-tabs" role="tablist" aria-label={ariaLabel}>
    {#each items as item (item.id)}
        <button
            type="button"
            role="tab"
            class={`tr-tab ${value === item.id ? 'is-active' : ''}`}
            aria-selected={value === item.id}
            tabindex={value === item.id ? 0 : -1}
            onclick={() => select(item.id)}
        >{item.label}{#if item.count !== undefined}<span class="tr-tab__count">{item.count}</span>{/if}</button>
    {/each}
</div>

<style>
    .tr-tabs {
        display: flex;
        align-items: center;
        gap: 2px;
        border-bottom: 1px solid var(--tr-line);
    }

    .tr-tab {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        height: 36px;
        padding: 0 12px;
        border: 0;
        background: transparent;
        color: var(--tr-muted);
        font-family: inherit;
        font-size: 13px;
        font-weight: 550;
        line-height: 1;
        text-align: center;
        white-space: nowrap;
        cursor: pointer;
    }

    .tr-tab:hover {
        color: var(--tr-ink);
    }

    .tr-tab.is-active {
        color: var(--tr-ink);
    }

    .tr-tab.is-active::after {
        content: '';
        position: absolute;
        right: 8px;
        bottom: -1px;
        left: 8px;
        height: 2px;
        border-radius: 2px;
        background: var(--tr-accent);
    }

    .tr-tab:focus-visible {
        outline: 2px solid var(--tr-accent);
        outline-offset: -2px;
    }

    .tr-tab__count {
        color: var(--tr-faint);
        font-size: 11px;
        font-weight: 450;
        font-variant-numeric: tabular-nums;
    }
</style>
