<script lang="ts">
    import { tick } from 'svelte';

    import Icon from './Icon.svelte';
    import IconButton from './IconButton.svelte';
    import Kbd from './Kbd.svelte';
    import Shortcut from './Shortcut.svelte';
    import type { CommandItem } from '../types';

    interface Props {
        open: boolean;
        items: CommandItem[];
        placeholder?: string;
        emptyText?: string;
        onselect: (item: CommandItem) => void;
        onClose: () => void;
    }

    let {
        open,
        items,
        placeholder = 'Search commands…',
        emptyText = 'No matching commands',
        onselect,
        onClose,
    }: Props = $props();

    let query = $state('');
    let active = $state(0);
    let input: HTMLInputElement | undefined = $state();
    let list: HTMLDivElement | undefined = $state();

    const filtered = $derived.by(() => {
        const needle = query.trim().toLowerCase();
        if (!needle) return items;
        return items.filter(item =>
            [item.label, item.description, item.group, ...(item.keywords ?? [])]
                .filter(Boolean)
                .join(' ')
                .toLowerCase()
                .includes(needle)
        );
    });

    $effect(() => {
        if (!open) return;
        query = '';
        active = 0;
        void tick().then(() => input?.focus());
    });

    async function revealActive(): Promise<void> {
        await tick();
        const container = list;
        const item = container?.querySelector<HTMLElement>('.tr-palette__item.is-active');
        if (!container || !item) return;
        const pad = 4;
        const view = container.getBoundingClientRect();
        const box = item.getBoundingClientRect();
        if (box.top < view.top + pad) container.scrollTop -= view.top + pad - box.top;
        else if (box.bottom > view.bottom - pad) container.scrollTop += box.bottom - (view.bottom - pad);
    }

    function pick(index = active): void {
        const item = filtered[index];
        if (!item) return;
        onselect(item);
        onClose();
    }

    async function onKeydown(event: KeyboardEvent): Promise<void> {
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            active = Math.min(filtered.length - 1, active + 1);
            await revealActive();
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            active = Math.max(0, active - 1);
            await revealActive();
        } else if (event.key === 'Enter') {
            event.preventDefault();
            pick();
        } else if (event.key === 'Escape') {
            event.preventDefault();
            onClose();
        }
    }

    function onWindowKeydown(event: KeyboardEvent): void {
        if (open && event.key === 'Escape') {
            event.preventDefault();
            onClose();
        }
    }
</script>

<svelte:window onkeydown={onWindowKeydown} />

{#if open}
    <div class="tr-palette-overlay">
        <button class="tr-palette__bg" type="button" aria-label="Close command palette" onclick={onClose}></button>
        <div class="tr-palette" role="dialog" aria-modal="true" aria-label="Command palette">
            <div class="tr-palette__search">
                <Icon name="search" size={16} />
                <input
                    bind:this={input}
                    value={query}
                    {placeholder}
                    autocomplete="off"
                    spellcheck="false"
                    aria-label={placeholder}
                    oninput={event => {
                        query = event.currentTarget.value;
                        active = 0;
                        if (list) list.scrollTop = 0;
                    }}
                    onkeydown={onKeydown}
                />
                <Kbd>Esc</Kbd>
                <span class="tr-palette__close">
                    <IconButton icon="close" label="Close command palette" size="sm" onclick={onClose} />
                </span>
            </div>

            <div class="tr-palette__list" bind:this={list}>
                {#if filtered.length === 0}
                    <p class="tr-palette__note">{emptyText}</p>
                {:else}
                    {#each filtered as item, index (item.id)}
                        <button
                            type="button"
                            class={`tr-palette__item ${index === active ? 'is-active' : ''}`}
                            aria-selected={index === active}
                            role="option"
                            onmouseenter={() => (active = index)}
                            onclick={() => pick(index)}
>
                            {#if item.icon}
                                <span class="tr-palette__icon"><Icon name={item.icon} size={15} /></span>
                            {/if}
                            <span class="tr-palette__text">
                                <span class="tr-palette__label">{item.label}</span>
                                {#if item.description}
                                    <span class="tr-palette__description">{item.description}</span>
                                {/if}
                            </span>
                            {#if item.group}<span class="tr-palette__group">{item.group}</span>{/if}
                            {#if item.hint}<Shortcut keys={item.hint} />{/if}
                        </button>
                    {/each}
                {/if}
            </div>
        </div>
    </div>
{/if}

<style>
    .tr-palette-overlay {
        position: fixed;
        z-index: 70;
        inset: var(--tr-window-chrome-height, 0px) 0 0 0;
        display: flex;
        justify-content: center;
        align-items: flex-start;
        padding: max(10vh, 20px) 16px 20px;
    }

    .tr-palette__bg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        border: 0;
        background: rgb(0 0 0 / 38%);
        backdrop-filter: blur(3px);
    }

    .tr-palette {
        position: relative;
        z-index: 1;
        display: flex;
        flex-direction: column;
        width: min(560px, 100%);
        max-height: min(480px, calc(100dvh - var(--tr-window-chrome-height, 0px) - 80px));
        overflow: hidden;
        border: 1px solid var(--tr-line);
        border-radius: var(--tr-radius);
        background: var(--tr-bg-elevated);
        box-shadow: var(--tr-shadow-pop);
        animation: tr-palette-in 0.15s var(--tr-ease);
    }

    .tr-palette__search {
        display: flex;
        flex: none;
        align-items: center;
        gap: 9px;
        padding: 11px 13px;
        border-bottom: 1px solid var(--tr-line);
        color: var(--tr-muted);
    }

    .tr-palette__search input {
        flex: 1;
        min-width: 0;
        border: 0;
        outline: none;
        background: transparent;
        color: var(--tr-ink);
        font-family: inherit;
        font-size: 14px;
    }

    .tr-palette__search input::placeholder {
        color: var(--tr-faint);
    }

    .tr-palette__list {
        min-height: 0;
        overflow-y: auto;
        padding: 5px;
    }

    .tr-palette__note {
        margin: 0;
        padding: 22px 12px;
        color: var(--tr-muted);
        font-size: 12.5px;
        text-align: center;
    }

    .tr-palette__item {
        display: flex;
        align-items: center;
        gap: 9px;
        width: 100%;
        padding: 8px 9px;
        border: 0;
        border-radius: var(--tr-radius-sm);
        background: transparent;
        color: var(--tr-ink-2);
        font-family: inherit;
        font-size: 13px;
        text-align: left;
        cursor: pointer;
    }

    .tr-palette__item.is-active {
        background: var(--tr-bg-active);
        color: var(--tr-ink);
    }

    .tr-palette__item:focus-visible {
        outline: 2px solid var(--tr-accent);
        outline-offset: -2px;
    }

    .tr-palette__icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        color: var(--tr-accent);
    }

    .tr-palette__text {
        display: flex;
        flex: 1;
        flex-direction: column;
        gap: 1px;
        min-width: 0;
    }

    .tr-palette__label {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .tr-palette__description {
        overflow: hidden;
        color: var(--tr-muted);
        font-size: 11.5px;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .tr-palette__group {
        flex: none;
        color: var(--tr-faint);
        font-size: 11px;
    }

    .tr-palette__close {
        display: none;
        flex: none;
    }

    @keyframes tr-palette-in {
        from {
            opacity: 0;
        }
    }

    @keyframes tr-palette-sheet-in {
        from {
            opacity: 0;
            transform: translateY(18px);
        }
    }

    :global(html[data-tr-input='touch']) .tr-palette__search {
        gap: 8px;
        padding: 8px 8px 8px 14px;
    }

    :global(html[data-tr-input='touch']) .tr-palette__search > :global(.tr-kbd) {
        display: none;
    }

    :global(html[data-tr-input='touch']) .tr-palette__close {
        display: inline-flex;
    }

    :global(html[data-tr-input='touch']) .tr-palette__search input {
        min-height: var(--tr-touch-control-height);
        font-size: var(--tr-touch-input-font-size);
    }

    :global(html[data-tr-input='touch']) .tr-palette__list {
        padding: 6px 6px calc(6px + env(safe-area-inset-bottom, 0px));
    }

    :global(html[data-tr-input='touch']) .tr-palette__note {
        padding: 28px 14px;
        font-size: 14px;
    }

    :global(html[data-tr-input='touch']) .tr-palette__item {
        gap: 12px;
        min-height: 56px;
        padding: 10px 12px;
        border-radius: var(--tr-radius);
        font-size: 15px;
    }

    :global(html[data-tr-input='touch']) .tr-palette__description {
        font-size: 13px;
    }

    :global(html[data-tr-input='touch']) .tr-palette__group {
        font-size: 12px;
    }

    :global(html[data-tr-input='touch']) .tr-palette__icon :global(svg) {
        width: 18px;
        height: 18px;
    }

    :global(html[data-tr-form='phone']) .tr-palette-overlay {
        align-items: stretch;
        bottom: var(--tr-keyboard-inset, 0px);
        padding: 0;
    }

    :global(html[data-tr-form='phone']) .tr-palette {
        width: 100%;
        max-width: none;
        height: 100%;
        max-height: none;
        border: 0;
        border-radius: 0;
        animation: tr-palette-sheet-in 0.2s var(--tr-ease);
    }

    @media (prefers-reduced-motion: reduce) {
        .tr-palette,
        :global(html[data-tr-form='phone']) .tr-palette {
            animation: none;
        }
    }

    :global(html[data-tr-input='touch']) .tr-palette__item :global(.tr-shortcut) {
        display: none;
    }
</style>
