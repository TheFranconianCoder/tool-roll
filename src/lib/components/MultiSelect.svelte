<script lang="ts">
    import { onMount, tick } from 'svelte';

    import Icon from './Icon.svelte';
    import Popover from './Popover.svelte';
    import type { SelectMenuOption } from '../types';

    interface Props {
        id?: string;
        value?: string[];
        options: SelectMenuOption[];
        placeholder?: string;
        disabled?: boolean;
        ariaLabel?: string;
        onchange?: (value: string[]) => void;
    }

    let {
        id,
        value = $bindable([]),
        options,
        placeholder = 'Select options…',
        disabled = false,
        ariaLabel,
        onchange,
    }: Props = $props();

    let open = $state(false);
    let wrapper: HTMLDivElement | undefined = $state();
    let trigger: HTMLButtonElement | undefined = $state();

    const selectedLabels = $derived(
        options.filter(option => value.includes(option.value)).map(option => option.label)
    );
    const summary = $derived.by(() => {
        if (selectedLabels.length === 0) return placeholder;
        if (selectedLabels.length <= 2) return selectedLabels.join(', ');
        return `${selectedLabels.length} selected`;
    });

    onMount(() => {
        const outside = (event: PointerEvent): void => {
            if (!open) return;
            if (wrapper && event.target instanceof Node && wrapper.contains(event.target)) return;
            open = false;
        };
        document.addEventListener('pointerdown', outside);
        return () => document.removeEventListener('pointerdown', outside);
    });

    function toggle(): void {
        if (disabled) return;
        open = !open;
    }

    function toggleValue(option: SelectMenuOption): void {
        if (option.disabled) return;
        const next = value.includes(option.value)
            ? value.filter(item => item !== option.value)
            : [...value, option.value];
        value = next;
        onchange?.(next);
    }

    function onKeydown(event: KeyboardEvent): void {
        if (event.key === 'Escape' && open) {
            event.preventDefault();
            open = false;
            void tick().then(() => trigger?.focus());
        } else if ((event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') && !open) {
            event.preventDefault();
            open = true;
        }
    }
</script>

<div class="tr-multiselect" bind:this={wrapper}>
    <button
        {id}
        bind:this={trigger}

        type="button"
        class={`tr-multiselect__trigger ${open ? 'is-open' : ''}`}
        {disabled}
        aria-label={ariaLabel ?? placeholder}
        aria-haspopup="listbox"
        aria-expanded={open}
        onclick={toggle}
        onkeydown={onKeydown}
>
        <span class={`tr-multiselect__summary ${selectedLabels.length === 0 ? 'is-placeholder' : ''}`}>
            {summary}
        </span>
        {#if value.length > 0}<span class="tr-multiselect__count"><span class="tr-multiselect__count-value">{value.length}</span></span>{/if}
        <span class={`tr-multiselect__chevron ${open ? 'is-open' : ''}`}>
            <Icon name="chevron-down" size={13} />
        </span>
    </button>
    <Popover
        {open}
        anchor={trigger}
        matchWidth
        minWidth={200}
        maxHeight={260}
        role="listbox"
        ariaLabel={ariaLabel ?? placeholder}
>
        <div class="tr-multiselect__list">
            {#each options as option (option.value)}
                <button
                    type="button"
                    role="option"
                    aria-selected={value.includes(option.value)}
                    class={`tr-multiselect__option ${value.includes(option.value) ? 'is-selected' : ''}`}
                    disabled={option.disabled}
                    onclick={() => toggleValue(option)}
>
                    <span class="tr-multiselect__check" aria-hidden="true">
                        {#if value.includes(option.value)}<Icon name="check" size={12} />{/if}
                    </span>
                    {option.label}
                    {#if option.meta}<span class="tr-multiselect__meta">{option.meta}</span>{/if}
                </button>
            {/each}
        </div>
    </Popover>
</div>

<style>
    .tr-multiselect {
        position: relative;
        min-width: 0;
    }

    .tr-multiselect__trigger {
        display: flex;
        align-items: center;
        gap: 7px;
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

    @media (hover: hover) {
        .tr-multiselect__trigger:hover:not(:disabled) {
            border-color: var(--tr-faint);
        }
    }

    .tr-multiselect__trigger.is-open,
    .tr-multiselect__trigger:focus-visible {
        outline: none;
        border-color: var(--tr-accent);
        box-shadow: 0 0 0 3px var(--tr-accent-soft);
    }

    .tr-multiselect__trigger:disabled {
        opacity: 0.55;
        cursor: not-allowed;
    }

    .tr-multiselect__summary {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
    }

    .tr-multiselect__summary.is-placeholder {
        color: var(--tr-faint);
    }

    .tr-multiselect__count {
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        min-width: 17px;
        height: 17px;
        padding: 0 5px;
        border-radius: var(--tr-radius-pill);
        background: var(--tr-accent-soft);
        color: var(--tr-accent);
        font-size: 10.5px;
        font-weight: 650;
        line-height: 1;
        text-align: center;
        font-variant-numeric: tabular-nums;
    }

    .tr-multiselect__count-value {
        text-box-trim: trim-both;
        text-box-edge: cap alphabetic;
        text-rendering: geometricPrecision;
    }

    .tr-multiselect__chevron {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        color: var(--tr-muted);
        transition: transform 0.14s var(--tr-ease);
    }

    .tr-multiselect__chevron.is-open {
        transform: rotate(180deg);
    }

    .tr-multiselect__list {
        display: flex;
        flex-direction: column;
        gap: 1px;
        overflow-y: auto;
        overscroll-behavior: contain;
        padding: 4px;
    }

    .tr-multiselect__option {
        display: flex;
        align-items: center;
        gap: 8px;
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

    .tr-multiselect__option:focus-visible {
        outline: none;
        background: var(--tr-bg-hover);
        color: var(--tr-ink);
    }

    @media (hover: hover) {
        .tr-multiselect__option:hover {
            outline: none;
            background: var(--tr-bg-hover);
            color: var(--tr-ink);
        }
    }

    .tr-multiselect__option.is-selected {
        color: var(--tr-ink);
    }

    .tr-multiselect__option:disabled {
        opacity: 0.45;
        cursor: not-allowed;
    }

    .tr-multiselect__check {
        display: inline-grid;
        flex: none;
        width: 14px;
        height: 14px;
        place-items: center;
        border: 1px solid var(--tr-line-strong);
        border-radius: 3px;
        color: var(--tr-accent-ink);
    }

    .tr-multiselect__option.is-selected .tr-multiselect__check {
        border-color: var(--tr-accent);
        background: var(--tr-accent);
    }

    .tr-multiselect__meta {
        margin-left: auto;
        color: var(--tr-faint);
        font-family: var(--tr-font-mono);
        font-size: 10.5px;
    }

    :global(html[data-tr-input='touch']) .tr-multiselect__trigger {
        gap: 9px;
        height: var(--tr-touch-control-height);
        padding: 0 12px;
        font-size: 15px;
    }

    :global(html[data-tr-input='touch']) .tr-multiselect__count {
        min-width: 22px;
        height: 22px;
        padding: 0 6px;
        font-size: 12px;
    }

    :global(html[data-tr-input='touch']) .tr-multiselect__list {
        gap: 2px;
        padding: 6px 6px calc(6px + env(safe-area-inset-bottom, 0px));
    }

    :global(html[data-tr-input='touch']) .tr-multiselect__option {
        gap: 12px;
        min-height: var(--tr-touch-row-height);
        padding: 10px 12px;
        border-radius: var(--tr-radius-sm);
        font-size: 15px;
    }

    :global(html[data-tr-input='touch']) .tr-multiselect__check {
        width: 22px;
        height: 22px;
        border-radius: 5px;
    }

    :global(html[data-tr-input='touch']) .tr-multiselect__meta {
        font-size: 12px;
    }

</style>
