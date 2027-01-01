<script lang="ts">
    import { onMount, tick } from 'svelte';

    import Icon from './Icon.svelte';
    import IconButton from './IconButton.svelte';
    import Shortcut from './Shortcut.svelte';
    import Popover from './Popover.svelte';
    import type { IconName } from '../icons';
    import type { MenuItem } from '../types';

    interface Props {
        items: MenuItem[];
        label?: string;
        icon?: IconName;
        variant?: 'ghost' | 'bordered';
        align?: 'start' | 'end';
        width?: number;
        disabled?: boolean;
        onselect: (item: MenuItem) => void;
    }

    let {
        items,
        label = 'Actions',
        icon = 'more',
        variant = 'ghost',
        align = 'end',
        width = 228,
        disabled = false,
        onselect,
    }: Props = $props();

    let open = $state(false);
    let wrapper: HTMLDivElement | undefined = $state();
    let anchor: HTMLSpanElement | undefined = $state();
    let list: HTMLDivElement | undefined = $state();

    function close(restoreFocus = false): void {
        open = false;
        if (restoreFocus) void tick().then(() => anchor?.querySelector<HTMLElement>('button')?.focus());
    }

    function toggle(): void {
        if (disabled) return;
        open = !open;
    }

    function pick(item: MenuItem): void {
        if (item.disabled) return;
        open = false;
        onselect(item);
        void tick().then(() => anchor?.querySelector<HTMLElement>('button')?.focus());
    }

    function move(direction: 1 | -1): void {
        const buttons = [...(list?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? [])];
        if (buttons.length === 0) return;
        const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
        const next = (current + direction + buttons.length) % buttons.length;
        buttons[next]?.focus();
    }

    function onListKeydown(event: KeyboardEvent): void {
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            move(1);
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            move(-1);
        } else if (event.key === 'Home') {
            event.preventDefault();
            list?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();
        } else if (event.key === 'End') {
            event.preventDefault();
            [...(list?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? [])].at(-1)?.focus();
        } else if (event.key === 'Escape') {
            event.preventDefault();
            close(true);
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
        void tick().then(() => {
            list?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();
        });
    });
</script>

<div class="tr-action-menu" bind:this={wrapper}>
    <span class="tr-action-menu__anchor" bind:this={anchor}>
        <IconButton
            {icon}
            {label}
            {variant}
            {disabled}
            active={open}
            onclick={toggle}
        />
    </span>
    <Popover
        {open}
        {anchor}
        {align}
        {width}
        maxHeight={320}
        role="presentation"
>
        <div
            class="tr-action-menu__list"
            role="menu"
            aria-label={label}
            tabindex="-1"
            bind:this={list}
            onkeydown={onListKeydown}
>
            {#each items as item (item.id)}
                {#if item.separatorBefore}<div class="tr-action-menu__sep" role="separator"></div>{/if}
                <button
                    type="button"
                    role="menuitem"
                    class={`tr-action-menu__item ${item.tone === 'danger' ? 'is-danger' : ''}`}
                    disabled={item.disabled}
                    onclick={() => pick(item)}
>
                    {#if item.icon}<span class="tr-action-menu__icon"><Icon name={item.icon} size={15} /></span>{/if}
                    <span class="tr-action-menu__text">
                        {item.label}
                        {#if item.description}
                            <span class="tr-action-menu__description">{item.description}</span>
                        {/if}
                    </span>
                    {#if item.shortcut}<Shortcut keys={item.shortcut} />{/if}
                </button>
            {/each}
        </div>
    </Popover>
</div>

<style>
    .tr-action-menu {
        display: inline-flex;
    }

    .tr-action-menu__anchor {
        display: inline-flex;
    }

    .tr-action-menu__list {
        display: flex;
        flex-direction: column;
        gap: 1px;
        overflow-y: auto;
        overscroll-behavior: contain;
        padding: 4px;
    }

    .tr-action-menu__sep {
        height: 1px;
        margin: 4px 3px;
        background: var(--tr-line);
    }

    .tr-action-menu__item {
        display: flex;
        align-items: center;
        gap: 8px;
        width: 100%;
        min-height: 30px;
        padding: 6px 8px;
        border: 0;
        border-radius: 5px;
        background: transparent;
        color: var(--tr-ink-2);
        font-family: inherit;
        font-size: 12.5px;
        line-height: 1;
        text-align: left;
        cursor: pointer;
    }

    .tr-action-menu__item:focus-visible {
        outline: none;
        background: var(--tr-bg-hover);
        color: var(--tr-ink);
    }

    @media (hover: hover) {
        .tr-action-menu__item:hover:not(:disabled) {
            outline: none;
            background: var(--tr-bg-hover);
            color: var(--tr-ink);
        }
    }

    .tr-action-menu__item.is-danger {
        color: var(--tr-danger);
    }

    .tr-action-menu__item.is-danger:focus-visible {
        background: var(--tr-danger-soft);
    }

    @media (hover: hover) {
        .tr-action-menu__item.is-danger:hover:not(:disabled) {
            background: var(--tr-danger-soft);
        }
    }

    .tr-action-menu__item:disabled {
        opacity: 0.45;
        cursor: not-allowed;
    }

    .tr-action-menu__icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        color: var(--tr-muted);
    }

    .tr-action-menu__item.is-danger .tr-action-menu__icon {
        color: inherit;
    }

    .tr-action-menu__text {
        display: flex;
        flex: 1;
        flex-direction: column;
        gap: 1px;
        min-width: 0;
        white-space: nowrap;
    }

    .tr-action-menu__description {
        color: var(--tr-muted);
        font-size: 11px;
    }

    :global(html[data-tr-input='touch']) .tr-action-menu__list {
        padding: 6px 6px calc(6px + env(safe-area-inset-bottom, 0px));
    }

    :global(html[data-tr-input='touch']) .tr-action-menu__item {
        gap: 10px;
        min-height: var(--tr-touch-row-height);
        padding: 10px 12px;
        border-radius: var(--tr-radius-sm);
        font-size: 15px;
    }

    :global(html[data-tr-input='touch']) .tr-action-menu__icon :global(svg) {
        width: 18px;
        height: 18px;
    }

    :global(html[data-tr-input='touch']) .tr-action-menu__description {
        font-size: 12.5px;
    }


    :global(html[data-tr-input='touch']) .tr-action-menu__item :global(.tr-shortcut) {
        display: none;
    }
</style>
