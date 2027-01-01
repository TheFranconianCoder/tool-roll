<script lang="ts">
    import Icon from './Icon.svelte';
    import type { NavItem } from '../types';
    import { stickyFade } from '../sticky';

    interface Props {
        items: NavItem[];
        active?: string;
        title?: string;
        ariaLabel?: string;
        onselect?: (item: NavItem) => void;
    }

    let { items, active, title, ariaLabel = 'Navigation', onselect }: Props = $props();

    function initial(label: string): string {
        return label.trim().charAt(0).toUpperCase() || '•';
    }

    function itemLabel(item: NavItem): string {
        return item.count !== undefined ? `${item.label}, ${item.count}` : item.label;
    }

    function handleLinkClick(event: MouseEvent, item: NavItem): void {
        if (!onselect) return;
        if (
            event.defaultPrevented ||
            event.button !== 0 ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey
        ) {
            return;
        }
        event.preventDefault();
        onselect(item);
    }
</script>

{#snippet itemBody(item: NavItem)}
    {#if item.icon}
        <span class="tr-sidebar-nav__icon"><Icon name={item.icon} size={15} /></span>
    {:else}
        <span class="tr-sidebar-nav__placeholder" aria-hidden="true">{initial(item.label)}</span>
    {/if}
    <span class="tr-sidebar-nav__label">{item.label}</span>
    {#if item.count !== undefined}<span class="tr-sidebar-nav__count">{item.count}</span>{/if}
    {#if item.count !== undefined && item.count > 0}
        <span class="tr-sidebar-nav__marker" aria-hidden="true"></span>
    {/if}
    <span class="tr-sidebar-nav__flyout" aria-hidden="true">
        <span>{item.label}</span>
        {#if item.count !== undefined}<span class="tr-sidebar-nav__flyout-count">{item.count}</span>{/if}
    </span>
{/snippet}

<nav class="tr-sidebar-nav" aria-label={ariaLabel}>
    {#if title}<div class="tr-sidebar-nav__title tr-sticky-fade" {@attach stickyFade}>{title}</div>{/if}
    <ul class="tr-sidebar-nav__list">
        {#each items as item (item.id)}
            <li class="tr-sidebar-nav__item-wrap">
                {#if item.href}
                    <a
                        class={`tr-sidebar-nav__item ${active === item.id ? 'is-active' : ''} ${item.disabled ? 'is-disabled' : ''}`}
                        href={item.href}
                        aria-label={itemLabel(item)}
                        aria-current={active === item.id ? 'page' : undefined}
                        aria-disabled={item.disabled || undefined}
                        onclick={event => handleLinkClick(event, item)}
                    >
                        {@render itemBody(item)}
                    </a>
                {:else}
                    <button
                        type="button"
                        class={`tr-sidebar-nav__item ${active === item.id ? 'is-active' : ''}`}
                        disabled={item.disabled}
                        aria-label={itemLabel(item)}
                        aria-current={active === item.id ? 'page' : undefined}
                        onclick={() => onselect?.(item)}
                    >
                        {@render itemBody(item)}
                    </button>
                {/if}
            </li>
        {/each}
    </ul>
</nav>

<style>
    .tr-sidebar-nav {
        min-width: 0;
    }

    .tr-sidebar-nav__title {
        position: sticky;
        top: 0;
        z-index: 2;
        padding: 2px 9px 6px;
        background: transparent;
        --tr-sticky-bg: var(--tr-bg-sidebar);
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
        margin: 0;
        padding: 0;
        list-style: none;
    }

    .tr-sidebar-nav__item-wrap {
        display: flex;
        min-width: 0;
    }

    .tr-sidebar-nav__item {
        position: relative;
        display: flex;
        align-items: center;
        gap: 9px;
        width: 100%;
        min-height: 32px;
        padding: 5px 9px;
        border: 0;
        border-radius: var(--tr-radius-sm);
        background: transparent;
        --tr-sidebar-nav-item-bg: var(--tr-bg-sidebar);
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

    @media (hover: hover) {
        .tr-sidebar-nav__item:hover:not(:disabled):not(.is-disabled) {
            background: var(--tr-bg-hover);
            --tr-sidebar-nav-item-bg: var(--tr-bg-hover);
            color: var(--tr-ink);
        }
    }

    .tr-sidebar-nav__item.is-active {
        background: var(--tr-bg-active);
        --tr-sidebar-nav-item-bg: var(--tr-bg-active);
        color: var(--tr-ink);
        font-weight: 550;
    }

    .tr-sidebar-nav__item.is-active .tr-sidebar-nav__icon {
        color: var(--tr-accent);
    }

    .tr-sidebar-nav__item:focus-visible {
        outline: 2px solid var(--tr-accent);
        outline-offset: -2px;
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

    .tr-sidebar-nav__label {
        min-width: 0;
        white-space: nowrap;
    }

    .tr-sidebar-nav__count {
        flex: none;
        margin-left: auto;
        color: var(--tr-faint);
        font-size: 11px;
        line-height: 1;
        font-variant-numeric: tabular-nums;
    }

    .tr-sidebar-nav__marker {
        display: none;
    }

    .tr-sidebar-nav__placeholder {
        display: none;
        width: 20px;
        height: 20px;
        flex: none;
        place-items: center;
        padding: 0 0 1px;
        border: 1px solid var(--tr-line-strong);
        border-radius: 4px;
        color: var(--tr-muted);
        font-size: 10px;
        font-weight: 650;
        line-height: 1;
    }

    .tr-sidebar-nav__flyout {
        position: absolute;
        top: 50%;
        left: calc(100% + 10px);
        z-index: 40;
        display: none;
        align-items: center;
        gap: 8px;
        height: 30px;
        padding: 0 10px;
        border: 1px solid var(--tr-line);
        border-radius: var(--tr-radius-sm);
        background: var(--tr-bg-elevated);
        box-shadow: var(--tr-shadow-2);
        color: var(--tr-ink-2);
        font-size: 12.5px;
        font-weight: 500;
        line-height: 1;
        white-space: nowrap;
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
        transform: translate(-2px, -50%);
        transition:
            opacity 0.12s var(--tr-ease),
            transform 0.12s var(--tr-ease),
            visibility 0.12s;
    }

    .tr-sidebar-nav__flyout-count {
        color: var(--tr-faint);
        font-size: 11px;
        font-variant-numeric: tabular-nums;
    }

    :global(.tr-app-layout__sidebar--collapsed) .tr-sidebar-nav__title {
        display: none;
    }

    :global(.tr-app-layout__sidebar--collapsed) .tr-sidebar-nav__list {
        align-items: center;
        gap: 4px;
    }

    :global(.tr-app-layout__sidebar--collapsed) .tr-sidebar-nav__item-wrap {
        flex: none;
    }

    :global(.tr-app-layout__sidebar--collapsed) .tr-sidebar-nav__item {
        justify-content: center;
        gap: 0;
        width: 30px;
        height: 30px;
        min-height: 30px;
        padding: 0;
    }

    :global(.tr-app-layout__sidebar--collapsed) .tr-sidebar-nav__placeholder {
        display: grid;
    }

    :global(.tr-app-layout__sidebar--collapsed) .tr-sidebar-nav__label,
    :global(.tr-app-layout__sidebar--collapsed) .tr-sidebar-nav__count {
        display: none;
    }

    :global(.tr-app-layout__sidebar--collapsed) .tr-sidebar-nav__marker {
        position: absolute;
        top: 4px;
        right: 4px;
        display: block;
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: var(--tr-accent);
        box-shadow: 0 0 0 2px var(--tr-sidebar-nav-item-bg);
        pointer-events: none;
    }

    :global(.tr-app-layout__sidebar--collapsed) .tr-sidebar-nav__item.is-active .tr-sidebar-nav__placeholder {
        border-color: var(--tr-accent);
        color: var(--tr-accent);
    }

    :global(.tr-app-layout__sidebar--collapsed) .tr-sidebar-nav__flyout {
        display: inline-flex;
    }

    :global(.tr-app-layout__sidebar--collapsed) .tr-sidebar-nav__item:focus-visible .tr-sidebar-nav__flyout {
        opacity: 1;
        visibility: visible;
        pointer-events: auto;
        transform: translate(0, -50%);
    }

    @media (hover: hover) {
        :global(.tr-app-layout__sidebar--collapsed) .tr-sidebar-nav__item:hover .tr-sidebar-nav__flyout {
            opacity: 1;
            visibility: visible;
            pointer-events: auto;
            transform: translate(0, -50%);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .tr-sidebar-nav__flyout {
            transition: none;
        }
    }

    :global(html[data-tr-input='touch']) .tr-sidebar-nav__title {
        padding: 6px 10px 8px;
        font-size: 11.5px;
    }

    :global(html[data-tr-input='touch']) .tr-sidebar-nav__list {
        gap: 2px;
    }

    :global(html[data-tr-input='touch']) .tr-sidebar-nav__item {
        gap: 12px;
        min-height: var(--tr-touch-row-height);
        padding: 10px 10px;
        border-radius: var(--tr-radius);
        font-size: 15px;
    }

    :global(html[data-tr-input='touch']) .tr-sidebar-nav__icon :global(svg) {
        width: 20px;
        height: 20px;
    }

    :global(html[data-tr-input='touch']) .tr-sidebar-nav__count {
        font-size: 12px;
    }

    :global(html[data-tr-input='touch']) .tr-sidebar-nav__placeholder {
        width: 24px;
        height: 24px;
        font-size: 12px;
    }

</style>
