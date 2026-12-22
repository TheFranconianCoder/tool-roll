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
        filterable?: boolean;
        filterPlaceholder?: string;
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
        filterable = false,
        filterPlaceholder = 'Filter…',
        disabled = false,
        compact = false,
        invalid = false,
        ariaLabel = '',
        onchange,
    }: Props = $props();

    let open = $state(false);
    let query = $state('');
    let active = $state(0);
    let wrapper: HTMLDivElement | undefined = $state();
    let trigger: HTMLButtonElement | undefined = $state();
    let filterEl: HTMLInputElement | undefined = $state();
    let popoverPosition = $state({
        left: 0,
        width: 0,
        placement: 'bottom' as 'bottom' | 'top',
        offset: 0,
        maxHeight: 280,
    });

    const selected = $derived(options.find(option => option.value === value));
    const label = $derived(selected?.label ?? (value || placeholder));
    const filtered = $derived.by(() => {
        const needle = query.trim().toLowerCase();
        if (!needle) return options;
        return options.filter(option =>
            `${option.label} ${option.meta ?? ''}`.toLowerCase().includes(needle)
        );
    });

    onMount(() => {
        const outside = (event: PointerEvent): void => {
            if (!open) return;
            if (wrapper && event.target instanceof Node && wrapper.contains(event.target)) return;
            close();
        };
        document.addEventListener('pointerdown', outside);
        return () => document.removeEventListener('pointerdown', outside);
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
        query = '';
        active = 0;
        void tick().then(() => {
            updatePosition();
            filterEl?.focus();
        });
    }

    function close(): void {
        open = false;
        query = '';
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
            active = Math.min(filtered.length - 1, active + 1);
            return;
        }
        if (event.key === 'ArrowUp') {
            event.preventDefault();
            active = Math.max(0, active - 1);
            return;
        }
        if (event.key === 'Enter') {
            event.preventDefault();
            const option = filtered[active] ?? filtered[0];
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
            class="tr-select-menu__popover"
            role="listbox"
            aria-label={ariaLabel || placeholder}
            style:left={`${popoverPosition.left}px`}
            style:width={`${popoverPosition.width}px`}
            style:max-height={`${popoverPosition.maxHeight}px`}
            style:top={popoverPosition.placement === 'bottom' ? `${popoverPosition.offset}px` : 'auto'}
            style:bottom={popoverPosition.placement === 'top' ? `${popoverPosition.offset}px` : 'auto'}
>
            {#if filterable}
                <div class="tr-select-menu__search">
                    <Icon name="search" size={13} />
                    <input
                        bind:this={filterEl}
                        bind:value={query}
                        placeholder={filterPlaceholder}
                        spellcheck="false"
                        aria-label={filterPlaceholder}
                        onkeydown={keydown}
                        oninput={() => (active = 0)}
                    />
                </div>
            {/if}
            <div class="tr-select-menu__list">
                {#each filtered as option, index (option.value)}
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
                {#if filtered.length === 0}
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

    .tr-select-menu__trigger:hover:not(:disabled) {
        border-color: var(--tr-faint);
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
        border: 1px solid var(--tr-line);
        border-radius: var(--tr-radius-sm);
        background: var(--tr-bg-elevated);
        box-shadow: var(--tr-shadow-2);
    }

    .tr-select-menu__search {
        display: flex;
        align-items: center;
        gap: 7px;
        padding: 7px 9px;
        border-bottom: 1px solid var(--tr-line);
        color: var(--tr-muted);
    }

    .tr-select-menu__search input {
        flex: 1;
        min-width: 0;
        border: 0;
        outline: none;
        background: transparent;
        color: var(--tr-ink);
        font-family: inherit;
        font-size: 12.5px;
    }

    .tr-select-menu__search input::placeholder {
        color: var(--tr-faint);
    }

    .tr-select-menu__list {
        min-height: 0;
        overflow-y: auto;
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
</style>
