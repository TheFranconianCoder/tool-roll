<script lang="ts">
    import { onMount, tick } from 'svelte';

    import Icon from './Icon.svelte';
    import Popover from './Popover.svelte';
    import type { SelectMenuOption } from '../types';

    interface Props {
        id?: string;
        value?: string;
        options: SelectMenuOption[];
        placeholder?: string;
        disabled?: boolean;
        ariaLabel?: string;
        allowCustom?: boolean;
        onchange?: (value: string) => void;
    }

    let {
        id,
        value = $bindable(''),
        options,
        placeholder = 'Search…',
        disabled = false,
        ariaLabel,
        allowCustom = false,
        onchange,
    }: Props = $props();

    const listboxId = $props.id();
    let open = $state(false);
    let query = $state('');
    let active = $state(0);
    let wrapper: HTMLDivElement | undefined = $state();
    let field: HTMLDivElement | undefined = $state();
    let input: HTMLInputElement | undefined = $state();
    let list: HTMLDivElement | undefined = $state();

    const selected = $derived(options.find(option => option.value === value));
    const filtered = $derived.by(() => {
        const needle = query.trim().toLowerCase();
        if (!needle) return options;
        return options.filter(option =>
            `${option.label} ${option.meta ?? ''}`.toLowerCase().includes(needle)
        );
    });

    $effect(() => {
        if (!open) query = selected?.label ?? value;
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

    function openMenu(): void {
        if (disabled) return;
        open = true;
        query = '';
        active = 0;
        void tick().then(() => input?.focus());
    }

    function close(): void {
        open = false;
        query = selected?.label ?? value;
    }

    function choose(option: SelectMenuOption): void {
        if (option.disabled) return;
        value = option.value;
        query = option.label;
        onchange?.(option.value);
        open = false;
        void tick().then(() => input?.focus());
    }

    function commitCustom(): void {
        const text = query.trim();
        if (!allowCustom || !text) return;
        value = text;
        onchange?.(text);
        open = false;
    }

    function onKeydown(event: KeyboardEvent): void {
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            if (!open) {
                openMenu();
                return;
            }
            active = Math.min(filtered.length - 1, active + 1);
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            active = Math.max(0, active - 1);
        } else if (event.key === 'Enter') {
            event.preventDefault();
            if (open) {
                const option = filtered[active] ?? filtered[0];
                if (option) choose(option);
                else commitCustom();
            } else {
                openMenu();
            }
        } else if (event.key === 'Escape') {
            if (open) {
                event.preventDefault();
                close();
            }
        }
    }

    function revealActive(): void {
        void tick().then(() => {
            const item = list?.querySelector<HTMLElement>('.tr-combobox__option.is-active');
            item?.scrollIntoView({ block: 'nearest' });
        });
    }
</script>

<div class="tr-combobox" bind:this={wrapper}>
    <div class="tr-combobox__field" bind:this={field}>
        <Icon name="search" size={14} />
        <input
            {id}
            class="tr-combobox__input"
            type="text"
            value={query}
            {placeholder}
            {disabled}
            role="combobox"
            aria-autocomplete="list"
            aria-controls={listboxId}
            aria-expanded={open}
            aria-label={ariaLabel ?? placeholder}
            autocomplete="off"
            spellcheck="false"
            onfocus={() => {
                if (!open) openMenu();
            }}
            oninput={event => {
                query = event.currentTarget.value;
                open = true;
                active = 0;
            }}
            onkeydown={onKeydown}
        />
        <span class="tr-combobox__chevron"><Icon name="chevron-down" size={13} /></span>
    </div>
    <Popover
        id={listboxId}
        {open}
        anchor={field}
        matchWidth
        minWidth={200}
        maxHeight={260}
        role="listbox"
        ariaLabel={ariaLabel ?? placeholder}
>
        <div class="tr-combobox__list" bind:this={list}>
            {#each filtered as option, index (option.value)}
                <button
                    type="button"
                    role="option"
                    aria-selected={option.value === value}
                    class={`tr-combobox__option ${index === active ? 'is-active' : ''} ${option.value === value ? 'is-selected' : ''}`}
                    disabled={option.disabled}
                    onmouseenter={() => (active = index)}
                    onclick={() => choose(option)}
>
                    {option.label}
                    <span class="tr-combobox__meta">{option.meta ?? ''}</span>
                    <span class="tr-combobox__check" aria-hidden="true">
                        {#if option.value === value}<Icon name="check" size={13} />{/if}
                    </span>
                </button>
            {/each}
            {#if filtered.length === 0}
                <p class="tr-combobox__empty">
                    {allowCustom ? 'Press Enter to use this value' : 'No matching options'}
                </p>
            {/if}
        </div>
    </Popover>
</div>

<style>
    .tr-combobox {
        position: relative;
        min-width: 0;
    }

    .tr-combobox__field {
        display: flex;
        align-items: center;
        gap: 7px;
        height: 34px;
        padding: 0 9px 0 10px;
        border: 1px solid var(--tr-line-strong);
        border-radius: var(--tr-radius-sm);
        background: var(--tr-bg-input);
        color: var(--tr-muted);
        transition:
            border-color 0.14s var(--tr-ease),
            box-shadow 0.14s var(--tr-ease);
    }

    .tr-combobox__field:focus-within {
        border-color: var(--tr-accent);
        box-shadow: 0 0 0 3px var(--tr-accent-soft);
    }

    .tr-combobox__input {
        flex: 1;
        min-width: 0;
        height: 100%;
        padding: 0;
        border: 0;
        outline: none;
        background: transparent;
        color: var(--tr-ink);
        font-family: inherit;
        font-size: 13px;
        line-height: 1;
    }

    .tr-combobox__input::placeholder {
        color: var(--tr-faint);
    }

    .tr-combobox__chevron {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
    }

    .tr-combobox__list {
        display: flex;
        flex-direction: column;
        gap: 1px;
        overflow-y: auto;
        padding: 4px;
    }

    .tr-combobox__option {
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

    .tr-combobox__option.is-active {
        background: var(--tr-bg-hover);
        color: var(--tr-ink);
    }

    .tr-combobox__option.is-selected {
        color: var(--tr-ink);
        font-weight: 550;
    }

    .tr-combobox__option:disabled {
        opacity: 0.45;
        cursor: not-allowed;
    }

    .tr-combobox__meta {
        color: var(--tr-faint);
        font-family: var(--tr-font-mono);
        font-size: 10.5px;
        text-align: right;
        white-space: nowrap;
    }

    .tr-combobox__check {
        display: inline-flex;
        align-items: center;
        justify-content: flex-end;
        width: 14px;
        height: 14px;
        color: var(--tr-accent);
    }

    .tr-combobox__empty {
        margin: 0;
        padding: 10px;
        color: var(--tr-muted);
        font-size: 12px;
        text-align: center;
    }
</style>
