<script lang="ts">
    import { onMount, tick } from 'svelte';

    import Icon from './Icon.svelte';
    import Popover from './Popover.svelte';
    import type { NavItem } from '../types';

    interface Props {
        items: NavItem[];
        active?: string;
        ariaLabel?: string;
        maxItems?: number;
        showLabels?: boolean;
        onselect?: (item: NavItem) => void;
    }

    let {
        items,
        active,
        ariaLabel = 'Navigation',
        maxItems = 8,
        showLabels = true,
        onselect,
    }: Props = $props();
    const uid = $props.id();

    const limit = $derived(Math.max(2, maxItems));
    const hasOverflow = $derived(items.length > limit);
    const visibleItems = $derived(hasOverflow ? items.slice(0, limit - 1) : items);
    const overflowItems = $derived(hasOverflow ? items.slice(limit - 1) : []);
    const activeOverflow = $derived(overflowItems.find(item => item.id === active) ?? null);
    const overflowHasCount = $derived(
        overflowItems.some(item => item.count !== undefined && item.count > 0)
    );

    let open = $state(false);
    let wrapper: HTMLElement | undefined = $state();
    let trigger: HTMLButtonElement | undefined = $state();
    let menuList: HTMLDivElement | undefined = $state();

    function initial(label: string): string {
        return label.trim().charAt(0).toUpperCase() || '•';
    }

    function itemLabel(item: NavItem): string {
        return item.count !== undefined ? `${item.label}, ${item.count}` : item.label;
    }

    function choose(item: NavItem, restoreFocus = false): void {
        if (item.disabled) return;
        open = false;
        onselect?.(item);
        if (restoreFocus) void tick().then(() => trigger?.focus());
    }

    function close(restoreFocus = false): void {
        open = false;
        if (restoreFocus) void tick().then(() => trigger?.focus());
    }

    function toggleOverflow(): void {
        open = !open;
    }

    function menuActions(): HTMLElement[] {
        return [
            ...(menuList?.querySelectorAll<HTMLElement>('button:not(:disabled), a[href]') ?? []),
        ];
    }

    function moveMenu(direction: 1 | -1): void {
        const actions = menuActions();
        if (actions.length === 0) return;
        const current = actions.indexOf(document.activeElement as HTMLElement);
        const next = (current + direction + actions.length) % actions.length;
        actions[next]?.focus();
    }

    function onMenuKeydown(event: KeyboardEvent): void {
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            moveMenu(1);
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            moveMenu(-1);
        } else if (event.key === 'Home') {
            event.preventDefault();
            menuActions()[0]?.focus();
        } else if (event.key === 'End') {
            event.preventDefault();
            menuActions().at(-1)?.focus();
        } else if (event.key === 'Escape') {
            event.preventDefault();
            close(true);
        } else if (event.key === 'Tab') {
            close();
        }
    }

    onMount(() => {
        const outside = (event: PointerEvent): void => {
            if (!open) return;
            if (wrapper && event.target instanceof Node && wrapper.contains(event.target)) return;
            close();
        };
        const onKey = (event: KeyboardEvent): void => {
            if (open && event.key === 'Escape') {
                event.preventDefault();
                close(true);
            }
        };
        document.addEventListener('pointerdown', outside);
        window.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('pointerdown', outside);
            window.removeEventListener('keydown', onKey);
        };
    });

    $effect(() => {
        if (!open) return;
        void tick().then(() => menuActions()[0]?.focus());
    });
</script>

{#snippet navIcon(item: NavItem)}
    <span class="tr-bottom-nav__icon">
        {#if item.icon}
            <Icon name={item.icon} size={19} />
        {:else}
            <span class="tr-bottom-nav__placeholder" aria-hidden="true">{initial(item.label)}</span>
        {/if}
        {#if item.count !== undefined && item.count > 0}
            <span class="tr-bottom-nav__marker" aria-hidden="true"></span>
        {/if}
    </span>
{/snippet}

{#snippet overflowIcon()}
    <span class="tr-bottom-nav__icon">
        {#if activeOverflow}
            {#if activeOverflow.icon}
                <Icon name={activeOverflow.icon} size={19} />
            {:else}
                <span class="tr-bottom-nav__placeholder" aria-hidden="true">
                    {initial(activeOverflow.label)}
                </span>
            {/if}
        {:else}
            <Icon name="more" size={19} />
        {/if}
        {#if (activeOverflow && activeOverflow.count !== undefined && activeOverflow.count > 0) ||
            (!activeOverflow && overflowHasCount)}
            <span class="tr-bottom-nav__marker" aria-hidden="true"></span>
        {/if}
    </span>
{/snippet}

{#snippet menuItemBody(item: NavItem)}
    <span class="tr-bottom-nav__menu-icon">
        {#if item.icon}
            <Icon name={item.icon} size={15} />
        {:else}
            <span class="tr-bottom-nav__placeholder" aria-hidden="true">{initial(item.label)}</span>
        {/if}
    </span>
    <span class="tr-bottom-nav__menu-label">{item.label}</span>
    {#if item.count !== undefined}<span class="tr-bottom-nav__menu-count">{item.count}</span>{/if}
    {#if active === item.id}
        <span class="tr-bottom-nav__menu-check" aria-hidden="true">
            <Icon name="check" size={13} />
        </span>
    {/if}
{/snippet}

<nav class={`tr-bottom-nav ${showLabels ? '' : 'tr-bottom-nav--icons'}`} aria-label={ariaLabel} bind:this={wrapper}>
    <ul class="tr-bottom-nav__list">
        {#each visibleItems as item (item.id)}
            <li class="tr-bottom-nav__slot">
                {#if item.href && !onselect}
                    <a
                        class={`tr-bottom-nav__item ${active === item.id ? 'is-active' : ''} ${item.disabled ? 'is-disabled' : ''}`}
                        href={item.href}
                        aria-label={itemLabel(item)}
                        aria-current={active === item.id ? 'page' : undefined}
                        aria-disabled={item.disabled || undefined}
                        onclick={() => (open = false)}
                    >
                        {@render navIcon(item)}
                        {#if showLabels}<span class="tr-bottom-nav__label">{item.label}</span>{/if}
                    </a>
                {:else}
                    <button
                        type="button"
                        class={`tr-bottom-nav__item ${active === item.id ? 'is-active' : ''}`}
                        disabled={item.disabled}
                        aria-label={itemLabel(item)}
                        aria-current={active === item.id ? 'page' : undefined}
                        onclick={() => choose(item)}
                    >
                        {@render navIcon(item)}
                        {#if showLabels}<span class="tr-bottom-nav__label">{item.label}</span>{/if}
                    </button>
                {/if}
            </li>
        {/each}
        {#if hasOverflow}
            <li class="tr-bottom-nav__slot">
                <button
                    bind:this={trigger}
                    type="button"
                    class={`tr-bottom-nav__item tr-bottom-nav__overflow ${activeOverflow ? 'is-active' : ''} ${open ? 'is-open' : ''}`}
                    aria-label={activeOverflow ? itemLabel(activeOverflow) : 'More navigation'}
                    aria-haspopup="menu"
                    aria-expanded={open}
                    aria-controls={`${uid}-menu`}
                    aria-current={activeOverflow ? 'page' : undefined}
                    onclick={toggleOverflow}
                >
                    {@render overflowIcon()}
                    {#if showLabels}
                        <span class="tr-bottom-nav__label">
                            {activeOverflow ? activeOverflow.label : 'More'}
                        </span>
                    {/if}
                </button>
            </li>
        {/if}
    </ul>
    {#if hasOverflow}
        <Popover
            id={`${uid}-menu`}
            {open}
            anchor={trigger}
            align="end"
            width={228}
            maxHeight={320}
            role="menu"
            ariaLabel="More navigation"
        >
            <div
                class="tr-bottom-nav__menu"
                role="presentation"
                tabindex="-1"
                bind:this={menuList}
                onkeydown={onMenuKeydown}
            >
                {#each overflowItems as item (item.id)}
                    {#if item.href && !onselect}
                        <a
                            class={`tr-bottom-nav__menu-item ${active === item.id ? 'is-active' : ''} ${item.disabled ? 'is-disabled' : ''}`}
                            role="menuitem"
                            href={item.href}
                            aria-label={itemLabel(item)}
                            aria-current={active === item.id ? 'page' : undefined}
                            aria-disabled={item.disabled || undefined}
                            onclick={() => (open = false)}
                        >
                            {@render menuItemBody(item)}
                        </a>
                    {:else}
                        <button
                            type="button"
                            role="menuitem"
                            class={`tr-bottom-nav__menu-item ${active === item.id ? 'is-active' : ''}`}
                            disabled={item.disabled}
                            aria-label={itemLabel(item)}
                            aria-current={active === item.id ? 'page' : undefined}
                            onclick={() => choose(item, true)}
                        >
                            {@render menuItemBody(item)}
                        </button>
                    {/if}
                {/each}
            </div>
        </Popover>
    {/if}
</nav>

<style>
    .tr-bottom-nav {
        box-sizing: border-box;
        position: relative;
        flex: none;
        min-width: 0;
        height: calc(var(--tr-app-topbar-height, 38px) + 10px + env(safe-area-inset-bottom, 0px));
        padding: 0 6px env(safe-area-inset-bottom, 0px);
        background: var(--tr-bg-sidebar);
    }

    .tr-bottom-nav--icons {
        padding-top: 4px;
        padding-bottom: calc(4px + env(safe-area-inset-bottom, 0px));
    }

    .tr-bottom-nav__list {
        display: flex;
        align-items: stretch;
        gap: 2px;
        height: 100%;
        min-width: 0;
        margin: 0;
        padding: 0;
        list-style: none;
    }

    .tr-bottom-nav__slot {
        display: flex;
        flex: 1 1 0;
        min-width: 0;
    }

    .tr-bottom-nav__item {
        position: relative;
        display: flex;
        flex: 1 1 auto;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 2px;
        width: 100%;
        height: 100%;
        min-width: 0;
        min-height: 0;
        padding: 0 2px;
        border: 0;
        border-radius: var(--tr-radius-sm);
        background: transparent;
        --tr-bottom-nav-marker-ring: 0 0 0 2px var(--tr-bg-sidebar);
        color: var(--tr-muted);
        font-family: inherit;
        font-size: 10px;
        line-height: 1.2;
        text-align: center;
        text-decoration: none;
        white-space: nowrap;
        cursor: pointer;
        transition:
            background 0.12s var(--tr-ease),
            color 0.12s var(--tr-ease);
    }

    .tr-bottom-nav__overflow.is-open {
        background: var(--tr-bg-hover);
        --tr-bottom-nav-marker-ring: 0 0 0 2px var(--tr-bg-hover);
        color: var(--tr-ink);
    }

    @media (hover: hover) {
        .tr-bottom-nav__item:hover:not(:disabled):not(.is-disabled) {
            background: var(--tr-bg-hover);
            --tr-bottom-nav-marker-ring: 0 0 0 2px var(--tr-bg-hover);
            color: var(--tr-ink);
        }
    }

    .tr-bottom-nav__item.is-active {
        background: var(--tr-accent-soft);
        --tr-bottom-nav-marker-ring:
            0 0 0 2px var(--tr-accent-soft),
            0 0 0 2px var(--tr-bg-sidebar);
        color: var(--tr-accent);
    }

    .tr-bottom-nav__item.is-active:hover:not(:disabled):not(.is-disabled) {
        background: var(--tr-accent-soft);
        --tr-bottom-nav-marker-ring:
            0 0 0 2px var(--tr-accent-soft),
            0 0 0 2px var(--tr-bg-sidebar);
        color: var(--tr-accent);
    }

    .tr-bottom-nav__item:focus-visible {
        outline: 2px solid var(--tr-accent);
        outline-offset: 1px;
    }

    .tr-bottom-nav__item:disabled,
    .tr-bottom-nav__item.is-disabled {
        opacity: 0.45;
        pointer-events: none;
        cursor: not-allowed;
    }

    .tr-bottom-nav__icon {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 20px;
        height: 20px;
        flex: none;
    }

    .tr-bottom-nav__placeholder {
        display: grid;
        width: 19px;
        height: 19px;
        place-items: center;
        padding: 0 0 1px;
        border: 1px solid var(--tr-line-strong);
        border-radius: 4px;
        color: var(--tr-muted);
        font-size: 9px;
        font-weight: 650;
        line-height: 1;
    }

    .tr-bottom-nav__label {
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .tr-bottom-nav__marker {
        position: absolute;
        top: -1px;
        right: -2px;
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: var(--tr-accent);
        box-shadow: var(--tr-bottom-nav-marker-ring);
        pointer-events: none;
    }

    .tr-bottom-nav__menu {
        display: flex;
        flex-direction: column;
        gap: 1px;
        padding: 4px;
        overflow-y: auto;
        overscroll-behavior: contain;
    }

    .tr-bottom-nav__menu-item {
        display: flex;
        align-items: center;
        gap: 8px;
        min-height: 32px;
        padding: 5px 8px;
        border: 0;
        border-radius: var(--tr-radius-sm);
        background: transparent;
        color: var(--tr-ink-2);
        font-family: inherit;
        font-size: 12.5px;
        line-height: 1;
        text-align: left;
        text-decoration: none;
        white-space: nowrap;
        cursor: pointer;
    }

    @media (hover: hover) {
        .tr-bottom-nav__menu-item:hover:not(:disabled):not(.is-disabled) {
            background: var(--tr-bg-hover);
            color: var(--tr-ink);
        }
    }

    .tr-bottom-nav__menu-item.is-active {
        background: var(--tr-accent-soft);
        color: var(--tr-accent);
        font-weight: 550;
    }

    .tr-bottom-nav__menu-item:focus-visible {
        outline: 2px solid var(--tr-accent);
        outline-offset: -1px;
    }

    .tr-bottom-nav__menu-item:disabled,
    .tr-bottom-nav__menu-item.is-disabled {
        opacity: 0.45;
        pointer-events: none;
        cursor: not-allowed;
    }

    .tr-bottom-nav__menu-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 16px;
        height: 16px;
        flex: none;
    }

    .tr-bottom-nav__menu-icon .tr-bottom-nav__placeholder {
        width: 16px;
        height: 16px;
        font-size: 8px;
    }

    .tr-bottom-nav__menu-label {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .tr-bottom-nav__menu-count {
        flex: none;
        color: var(--tr-faint);
        font-family: var(--tr-font-mono);
        font-size: 10.5px;
        font-variant-numeric: tabular-nums;
    }

    .tr-bottom-nav__menu-check {
        display: inline-flex;
        flex: none;
        color: var(--tr-accent);
    }

    :global(html[data-tr-input='touch']) .tr-bottom-nav {
        height: calc(var(--tr-touch-bottom-nav-height, 60px) + env(safe-area-inset-bottom, 0px));
        padding-right: max(8px, env(safe-area-inset-right, 0px));
        padding-bottom: env(safe-area-inset-bottom, 0px);
        padding-left: max(8px, env(safe-area-inset-left, 0px));
    }

    :global(html[data-tr-input='touch']) .tr-bottom-nav--icons {
        padding-top: 4px;
        padding-bottom: calc(4px + env(safe-area-inset-bottom, 0px));
    }

    :global(html[data-tr-input='touch']) .tr-bottom-nav__list {
        gap: 4px;
    }

    :global(html[data-tr-input='touch']) .tr-bottom-nav__item {
        gap: 3px;
        min-height: var(--tr-touch-target);
        padding: 4px 4px;
        border-radius: var(--tr-radius);
        font-size: 11px;
        line-height: 1.1;
    }

    :global(html[data-tr-input='touch']) .tr-bottom-nav__icon,
    :global(html[data-tr-input='touch']) .tr-bottom-nav__placeholder {
        width: 22px;
        height: 22px;
    }

    :global(html[data-tr-input='touch']) .tr-bottom-nav__icon :global(svg) {
        width: 22px;
        height: 22px;
    }

    :global(html[data-tr-input='touch']) .tr-bottom-nav__label {
        font-size: 11px;
    }

    :global(html[data-tr-input='touch']) .tr-bottom-nav__menu {
        gap: 2px;
        padding: 8px 8px calc(8px + env(safe-area-inset-bottom, 0px));
    }

    :global(html[data-tr-input='touch']) .tr-bottom-nav__menu-item {
        gap: 12px;
        min-height: var(--tr-touch-row-height);
        padding: 8px 12px;
        border-radius: var(--tr-radius-sm);
        font-size: 15px;
    }

    :global(html[data-tr-input='touch']) .tr-bottom-nav__menu-icon {
        width: 20px;
        height: 20px;
    }

    :global(html[data-tr-input='touch']) .tr-bottom-nav__menu-count {
        font-size: 12px;
    }

    @media (prefers-reduced-motion: reduce) {
        .tr-bottom-nav__item {
            transition: none;
        }
    }
</style>
