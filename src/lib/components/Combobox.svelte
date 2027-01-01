<script lang="ts">
    import { onMount, tick } from 'svelte';

    import Icon from './Icon.svelte';
    import Popover from './Popover.svelte';
    import { inputProfile } from '../input.svelte';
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
    let mobileTrigger: HTMLButtonElement | undefined = $state();
    let sheetSearch: HTMLInputElement | undefined = $state();
    let list: HTMLDivElement | undefined = $state();

    const touchMode = $derived(inputProfile.primary === 'touch');
    const selected = $derived(options.find(option => option.value === value));
    const displayLabel = $derived(selected?.label ?? (value || placeholder));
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
        // Desktop autosuggest keeps the live filter in the field and focuses
        // it directly. The touch sheet opens unfocused so the list is visible
        // without raising the keyboard; tapping the sheet search starts
        // filtering.
        if (!touchMode) void tick().then(() => input?.focus());
    }

    function close(): void {
        open = false;
        query = selected?.label ?? value;
    }

    function toggleMenu(): void {
        if (disabled) return;
        if (open) close();
        else openMenu();
    }

    function choose(option: SelectMenuOption): void {
        if (option.disabled) return;
        value = option.value;
        query = option.label;
        onchange?.(option.value);
        open = false;
        void tick().then(() => {
            if (touchMode) mobileTrigger?.focus();
            else input?.focus();
        });
    }

    function commitCustom(): void {
        const text = query.trim();
        if (!allowCustom || !text) return;
        value = text;
        onchange?.(text);
        open = false;
        void tick().then(() => {
            if (touchMode) mobileTrigger?.focus();
            else input?.focus();
        });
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
    {#if touchMode}
        <button
            bind:this={mobileTrigger}
            type="button"
            class="tr-combobox__trigger"
            aria-label={ariaLabel ?? placeholder}
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-controls={listboxId}
            {disabled}
            onclick={toggleMenu}
        >
            <span class={`tr-combobox__trigger-label ${selected || value ? '' : 'is-placeholder'}`}>
                {displayLabel}
            </span>
            <span class={`tr-combobox__trigger-chevron ${open ? 'is-open' : ''}`}>
                <Icon name="chevron-down" size={13} />
            </span>
        </button>
    {:else}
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
            <button
                type="button"
                class="tr-combobox__chevron"
                aria-label={open ? 'Close options' : 'Open options'}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={listboxId}
                {disabled}
                onclick={toggleMenu}
            >
                <Icon name="chevron-down" size={13} />
            </button>
        </div>
    {/if}
    <Popover
        id={listboxId}
        {open}
        anchor={touchMode ? mobileTrigger : field}
        matchWidth
        minWidth={200}
        maxHeight={260}
        role="listbox"
        ariaLabel={ariaLabel ?? placeholder}
    >
        {#if touchMode}
            <div class="tr-combobox__sheet-search">
                <Icon name="search" size={14} />
                <input
                    bind:this={sheetSearch}
                    class="tr-combobox__sheet-input"
                    type="text"
                    value={query}
                    {placeholder}
                    autocomplete="off"
                    spellcheck="false"
                    aria-label={ariaLabel ?? placeholder}
                    oninput={event => {
                        query = event.currentTarget.value;
                        active = 0;
                    }}
                    onkeydown={onKeydown}
                />
            </div>
        {/if}
        <div class="tr-combobox__list" bind:this={list}>
            {#if allowCustom && query.trim() && !filtered.some(option => option.label === query.trim())}
                <button
                    type="button"
                    role="option"
                    aria-selected="false"
                    class="tr-combobox__option tr-combobox__option--custom"
                    onclick={commitCustom}
                >
                    Use “{query.trim()}”
                </button>
            {/if}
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
            {#if filtered.length === 0 && !allowCustom}
                <p class="tr-combobox__empty">No matching options</p>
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
        width: 24px;
        height: 24px;
        padding: 0;
        border: 0;
        border-radius: 4px;
        background: transparent;
        color: inherit;
        cursor: pointer;
    }

    .tr-combobox__chevron:focus-visible {
        outline: 2px solid var(--tr-accent);
        outline-offset: 1px;
    }

    .tr-combobox__chevron:disabled {
        opacity: 0.55;
        cursor: not-allowed;
    }

    @media (hover: hover) {
        .tr-combobox__chevron:hover:not(:disabled) {
            background: var(--tr-bg-hover);
            color: var(--tr-ink);
        }
    }

    .tr-combobox__list {
        display: flex;
        flex-direction: column;
        gap: 1px;
        overflow-y: auto;
        overscroll-behavior: contain;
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

    .tr-combobox__trigger {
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

    .tr-combobox__trigger:focus-visible {
        outline: none;
        border-color: var(--tr-accent);
        box-shadow: 0 0 0 3px var(--tr-accent-soft);
    }

    .tr-combobox__trigger:disabled {
        opacity: 0.55;
        cursor: not-allowed;
    }

    .tr-combobox__trigger-label {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .tr-combobox__trigger-label.is-placeholder {
        color: var(--tr-faint);
    }

    .tr-combobox__trigger-chevron {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        color: var(--tr-muted);
        transition: transform 0.14s var(--tr-ease);
    }

    .tr-combobox__trigger-chevron.is-open {
        transform: rotate(180deg);
    }

    .tr-combobox__sheet-search {
        display: flex;
        align-items: center;
        gap: 8px;
        flex: none;
        padding: 7px 10px;
        border-bottom: 1px solid var(--tr-line);
        color: var(--tr-muted);
    }

    .tr-combobox__sheet-input {
        flex: 1;
        min-width: 0;
        height: 32px;
        padding: 0;
        border: 0;
        outline: none;
        background: transparent;
        color: var(--tr-ink);
        font-family: inherit;
        font-size: 13px;
    }

    .tr-combobox__sheet-input::placeholder {
        color: var(--tr-faint);
    }

    .tr-combobox__option--custom {
        color: var(--tr-accent);
    }

    :global(html[data-tr-input='touch']) .tr-combobox__trigger {
        height: var(--tr-touch-control-height);
        padding: 0 12px;
        font-size: 15px;
    }

    :global(html[data-tr-input='touch']) .tr-combobox__sheet-search {
        gap: 9px;
        padding: 6px 12px;
    }

    :global(html[data-tr-input='touch']) .tr-combobox__sheet-input {
        min-height: 40px;
        font-size: var(--tr-touch-input-font-size);
    }

    :global(html[data-tr-input='touch']) .tr-combobox__field {
        gap: 8px;
        height: var(--tr-touch-control-height);
        padding: 0 4px 0 12px;
    }

    :global(html[data-tr-input='touch']) .tr-combobox__chevron {
        width: 44px;
        height: 44px;
        border-radius: var(--tr-radius-sm);
    }

    :global(html[data-tr-input='touch']) .tr-combobox__input {
        font-size: var(--tr-touch-input-font-size);
    }

    :global(html[data-tr-input='touch']) .tr-combobox__list {
        gap: 2px;
        padding: 6px 6px calc(6px + env(safe-area-inset-bottom, 0px));
    }

    :global(html[data-tr-input='touch']) .tr-combobox__option {
        grid-template-columns: minmax(0, 1fr) max-content 18px;
        column-gap: 10px;
        min-height: var(--tr-touch-row-height);
        padding: 10px 12px;
        border-radius: var(--tr-radius-sm);
        font-size: 15px;
    }

    :global(html[data-tr-input='touch']) .tr-combobox__meta {
        font-size: 12px;
    }

    :global(html[data-tr-input='touch']) .tr-combobox__check {
        width: 18px;
        height: 18px;
    }

    :global(html[data-tr-input='touch']) .tr-combobox__empty {
        padding: 16px 12px;
        font-size: 14px;
    }

</style>
