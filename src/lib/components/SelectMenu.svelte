<script lang="ts">
    import { onMount, tick } from 'svelte';

    import Icon from './Icon.svelte';
    import { computeLayerPosition } from '../floating';

    import type { SelectMenuOption } from '../types';

    interface Props {
        id?: string;
        value?: string;
        options: SelectMenuOption[];
        placeholder?: string;
        disabled?: boolean;
        compact?: boolean;
        invalid?: boolean;
        ariaLabel?: string;
        onchange?: (value: string) => void;
    }

    let {
        id,
        value = $bindable(''),
        options,
        placeholder = 'Select…',
        disabled = false,
        compact = false,
        invalid = false,
        ariaLabel = '',
        onchange,
    }: Props = $props();

    let open = $state(false);
    let active = $state(0);
    let wrapper: HTMLDivElement | undefined = $state();
    let trigger: HTMLButtonElement | undefined = $state();
    let popoverEl: HTMLDivElement | undefined = $state();
    let popoverPosition = $state({
        left: 0,
        width: 0,
        placement: 'bottom' as 'bottom' | 'top',
        offset: 0,
        maxHeight: 280,
    });

    const selected = $derived(options.find(option => option.value === value));
    const label = $derived(selected?.label ?? (value || placeholder));

    onMount(() => {
        const outside = (event: PointerEvent): void => {
            if (!open) return;
            const target = event.target;
            if (target instanceof Node) {
                if (wrapper?.contains(target)) return;
                if (popoverEl?.contains(target)) return;
            }
            close();
        };
        document.addEventListener('pointerdown', outside);
        return () => document.removeEventListener('pointerdown', outside);
    });

    // Portal the fixed listbox to <body> so it is not clipped by the shell.
    $effect(() => {
        const element = popoverEl;
        if (!element) return;
        document.body.appendChild(element);
        return () => {
            element.remove();
        };
    });

    $effect(() => {
        if (!open) return;
        const update = (): void => updatePosition();
        window.addEventListener('resize', update);
        window.addEventListener('scroll', update, true);
        return () => {
            window.removeEventListener('resize', update);
            window.removeEventListener('scroll', update, true);
        };
    });

    function updatePosition(): void {
        if (!trigger) return;
        const next = computeLayerPosition(trigger.getBoundingClientRect(), {
            matchWidth: true,
            minWidth: 190,
            maxHeight: 280,
            gap: 4,
        });
        popoverPosition = {
            left: next.left,
            width: next.width ?? trigger.getBoundingClientRect().width,
            placement: next.placement,
            offset: next.offset,
            maxHeight: next.maxHeight,
        };
    }

    function toggle(): void {
        if (disabled) return;
        if (open) {
            close();
            return;
        }
        open = true;
        active = 0;
        void tick().then(() => updatePosition());
    }

    function close(): void {
        open = false;
        active = 0;
    }

    function choose(option: SelectMenuOption): void {
        if (option.disabled) return;
        value = option.value;
        onchange?.(option.value);
        close();
    }

    function keydown(event: KeyboardEvent): void {
        if (!open) {
            if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                toggle();
            }
            return;
        }
        if (event.key === 'Escape') {
            event.preventDefault();
            close();
            return;
        }
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            active = Math.min(options.length - 1, active + 1);
            return;
        }
        if (event.key === 'ArrowUp') {
            event.preventDefault();
            active = Math.max(0, active - 1);
            return;
        }
        if (event.key === 'Enter') {
            event.preventDefault();
            const option = options[active] ?? options[0];
            if (option) choose(option);
        }
    }
</script>

<div class={`tr-select-menu ${compact ? 'is-compact' : ''}`} bind:this={wrapper}>
    <button
        {id}
        bind:this={trigger}

        type="button"
        class={`tr-select-menu__trigger ${open ? 'is-open' : ''} ${invalid ? 'is-invalid' : ''}`}
        {disabled}
        aria-label={ariaLabel || placeholder}
        aria-haspopup="listbox"
        aria-expanded={open}
        onclick={toggle}
        onkeydown={keydown}
>
        {label}
        <span class={`tr-select-menu__chevron ${open ? 'is-open' : ''}`}>
            <Icon name="chevron-down" size={13} />
        </span>
    </button>

    {#if open}
        <div
            bind:this={popoverEl}
            class="tr-select-menu__popover"
            role="listbox"
            tabindex="-1"
            aria-label={ariaLabel || placeholder}
            style:left={`${popoverPosition.left}px`}
            style:width={`${popoverPosition.width}px`}
            style:max-height={`${popoverPosition.maxHeight}px`}
            style:top={popoverPosition.placement === 'bottom' ? `${popoverPosition.offset}px` : 'auto'}
            style:bottom={popoverPosition.placement === 'top' ? `${popoverPosition.offset}px` : 'auto'}
>
            <div class="tr-select-menu__list">
                {#each options as option, index (option.value)}
                    <button
                        type="button"
                        role="option"
                        aria-selected={option.value === value}
                        class={`tr-select-menu__option ${index === active ? 'is-active' : ''} ${option.value === value ? 'is-selected' : ''}`}
                        disabled={option.disabled}
                        onmouseenter={() => (active = index)}
                        onclick={() => choose(option)}
>
                        {option.label}
                        <span class="tr-select-menu__meta">{option.meta ?? ''}</span>
                        <span
                            class={`tr-select-menu__check ${option.value === value ? 'is-selected' : ''}`}
                            aria-hidden="true"
>
                            {#if option.value === value}<Icon name="check" size={13} />{/if}
                        </span>
                    </button>
                {/each}
                {#if options.length === 0}
                    <p class="tr-select-menu__empty">No options</p>
                {/if}
            </div>
        </div>
    {/if}
</div>

<style>
    .tr-select-menu {
        position: relative;
        min-width: 0;
    }

    .tr-select-menu__trigger {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        width: 100%;
        height: 34px;
        padding: 0 9px 0 10px;
        border: 1px solid var(--tr-line-strong);
        border-radius: var(--tr-radius-sm);
        background: var(--tr-bg-input);
        color: var(--tr-ink);
        font-family: inherit;
        font-size: 13px;
        line-height: 1;
        text-align: left;
        cursor: pointer;
    }

    .tr-select-menu.is-compact .tr-select-menu__trigger {
        height: 28px;
        font-size: 12px;
    }

    @media (hover: hover) {
        .tr-select-menu__trigger:hover:not(:disabled) {
            border-color: var(--tr-faint);
        }
    }

    .tr-select-menu__trigger.is-open,
    .tr-select-menu__trigger:focus-visible {
        outline: none;
        border-color: var(--tr-accent);
        box-shadow: 0 0 0 3px var(--tr-accent-soft);
    }

    .tr-select-menu__trigger.is-invalid {
        border-color: var(--tr-danger);
    }

    .tr-select-menu__trigger:disabled {
        opacity: 0.55;
        cursor: not-allowed;
    }

    .tr-select-menu__chevron {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        color: var(--tr-muted);
        transition: transform 0.14s var(--tr-ease);
    }

    .tr-select-menu__chevron.is-open {
        transform: rotate(180deg);
    }

    .tr-select-menu__popover {
        position: fixed;
        z-index: 120;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        overscroll-behavior: contain;
        border: 1px solid var(--tr-line);
        border-radius: var(--tr-radius-sm);
        background: var(--tr-bg-elevated);
        box-shadow: var(--tr-shadow-2);
    }

    .tr-select-menu__list {
        min-height: 0;
        overflow-y: auto;
        overscroll-behavior: contain;
        padding: 4px;
    }

    .tr-select-menu__option {
        display: grid;
        grid-template-columns: minmax(0, 1fr) max-content 14px;
        align-items: center;
        column-gap: 8px;
        width: 100%;
        min-height: 29px;
        padding: 5px 7px;
        border: 0;
        border-radius: 5px;
        background: transparent;
        color: var(--tr-ink-2);
        font-family: inherit;
        font-size: 12.5px;
        line-height: 1;
        text-align: left;
        white-space: nowrap;
        cursor: pointer;
    }

    .tr-select-menu__option.is-active {
        background: var(--tr-bg-hover);
        color: var(--tr-ink);
    }

    .tr-select-menu__option.is-selected {
        color: var(--tr-ink);
        font-weight: 550;
    }

    .tr-select-menu__option:disabled {
        opacity: 0.45;
        cursor: not-allowed;
    }

    .tr-select-menu__meta {
        color: var(--tr-faint);
        font-family: var(--tr-font-mono);
        font-size: 10.5px;
        text-align: right;
        white-space: nowrap;
    }

    .tr-select-menu__check {
        display: inline-flex;
        align-items: center;
        justify-content: flex-end;
        width: 14px;
        height: 14px;
        color: var(--tr-accent);
    }

    .tr-select-menu__empty {
        margin: 0;
        padding: 10px;
        color: var(--tr-muted);
        font-size: 12px;
        text-align: center;
    }

    @keyframes tr-select-menu-sheet-in {
        from {
            opacity: 0;
            transform: translateY(18px);
        }
    }

    :global(html[data-tr-input='touch']) .tr-select-menu__trigger {
        height: var(--tr-touch-control-height);
        padding: 0 12px;
        font-size: 15px;
    }

    :global(html[data-tr-input='touch']) .tr-select-menu.is-compact .tr-select-menu__trigger {
        height: 44px;
        font-size: 14px;
    }

    :global(html[data-tr-input='touch']) .tr-select-menu__list {
        padding: 6px 6px calc(6px + env(safe-area-inset-bottom, 0px));
    }

    :global(html[data-tr-input='touch']) .tr-select-menu__option {
        grid-template-columns: minmax(0, 1fr) max-content 18px;
        column-gap: 10px;
        min-height: var(--tr-touch-row-height);
        padding: 10px 12px;
        border-radius: var(--tr-radius-sm);
        font-size: 15px;
    }

    :global(html[data-tr-input='touch']) .tr-select-menu__meta {
        font-size: 12px;
    }

    :global(html[data-tr-input='touch']) .tr-select-menu__check {
        width: 18px;
        height: 18px;
    }

    :global(html[data-tr-input='touch']) .tr-select-menu__empty {
        padding: 16px 12px;
        font-size: 14px;
    }

    :global(html[data-tr-form='phone']) .tr-select-menu__popover {
        right: 0 !important;
        bottom: var(--tr-keyboard-inset, 0px) !important;
        left: 0 !important;
        top: auto !important;
        width: 100% !important;
        max-height: min(
            72dvh,
            calc(100dvh - var(--tr-keyboard-inset, 0px) - var(--tr-window-chrome-height, 0px) - 24px)
        ) !important;
        border-right: 0;
        border-bottom: 0;
        border-left: 0;
        border-radius: var(--tr-touch-sheet-radius) var(--tr-touch-sheet-radius) 0 0;
        box-shadow: var(--tr-shadow-pop);
        animation: tr-select-menu-sheet-in 0.2s var(--tr-ease);
    }

    @media (prefers-reduced-motion: reduce) {
        :global(html[data-tr-form='phone']) .tr-select-menu__popover {
            animation: none;
        }
    }
</style>
