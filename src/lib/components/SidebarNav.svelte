<script lang="ts">
    import Icon from './Icon.svelte';
    import type { NavItem } from '../types';

    interface Props {
        items: NavItem[];
        active?: string;
        title?: string;
        ariaLabel?: string;
        onselect?: (item: NavItem) => void;
    }

    let { items, active, title, ariaLabel = 'Navigation', onselect }: Props = $props();
</script>

<nav class="tr-sidebar-nav" aria-label={ariaLabel}>
    {#if title}<div class="tr-sidebar-nav__title">{title}</div>{/if}
    <div class="tr-sidebar-nav__list">
        {#each items as item (item.id)}
            {#if item.href && !onselect}
                <a
                    class={`tr-sidebar-nav__item ${active === item.id ? 'is-active' : ''} ${item.disabled ? 'is-disabled' : ''}`}
                    href={item.href}
                    aria-current={active === item.id ? 'page' : undefined}
                    aria-disabled={item.disabled || undefined}
>
                    {#if item.icon}<span class="tr-sidebar-nav__icon"><Icon name={item.icon} size={15} /></span>{/if}
                    {item.label}
                    {#if item.count !== undefined}<span class="tr-sidebar-nav__count">{item.count}</span>{/if}
                </a>
            {:else}
                <button
                    type="button"
                    class={`tr-sidebar-nav__item ${active === item.id ? 'is-active' : ''}`}
                    disabled={item.disabled}
                    aria-current={active === item.id ? 'page' : undefined}
                    onclick={() => onselect?.(item)}
>
                    {#if item.icon}<span class="tr-sidebar-nav__icon"><Icon name={item.icon} size={15} /></span>{/if}
                    {item.label}
                    {#if item.count !== undefined}<span class="tr-sidebar-nav__count">{item.count}</span>{/if}
                </button>
            {/if}
        {/each}
    </div>
</nav>

<style>
    .tr-sidebar-nav {
        min-width: 0;
    }

    .tr-sidebar-nav__title {
        padding: 0 9px 6px;
        color: var(--tr-faint);
        font-size: 10px;
        font-weight: 650;
        letter-spacing: 0.09em;
        text-transform: uppercase;
    }

    .tr-sidebar-nav__list {
        display: flex;
        flex-direction: column;
        gap: 2px;
    }

    .tr-sidebar-nav__item {
        display: flex;
        align-items: center;
        gap: 9px;
        width: 100%;
        min-height: 32px;
        padding: 5px 9px;
        border: 0;
        border-radius: var(--tr-radius-sm);
        background: transparent;
        color: var(--tr-ink-2);
        font-family: inherit;
        font-size: 13px;
        line-height: 1;
        text-align: left;
        text-decoration: none;
        white-space: nowrap;
        cursor: pointer;
        transition:
            background 0.14s var(--tr-ease),
            color 0.14s var(--tr-ease);
    }

    .tr-sidebar-nav__item:hover:not(:disabled):not(.is-disabled) {
        background: var(--tr-bg-hover);
        color: var(--tr-ink);
    }

    .tr-sidebar-nav__item.is-active {
        background: var(--tr-bg-active);
        color: var(--tr-ink);
        font-weight: 550;
    }

    .tr-sidebar-nav__item.is-active .tr-sidebar-nav__icon {
        color: var(--tr-accent);
    }

    .tr-sidebar-nav__item:focus-visible {
        outline: 2px solid var(--tr-accent);
        outline-offset: 1px;
    }

    .tr-sidebar-nav__item:disabled,
    .tr-sidebar-nav__item.is-disabled {
        opacity: 0.45;
        pointer-events: none;
        cursor: not-allowed;
    }

    .tr-sidebar-nav__icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        color: var(--tr-muted);
    }

    .tr-sidebar-nav__count {
        flex: none;
        margin-left: auto;
        color: var(--tr-faint);
        font-size: 11px;
        line-height: 1;
        font-variant-numeric: tabular-nums;
    }
</style>
