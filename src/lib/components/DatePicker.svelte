<script lang="ts">
    import { onMount } from 'svelte';

    import Calendar from './Calendar.svelte';
    import Icon from './Icon.svelte';
    import Popover from './Popover.svelte';

    interface Props {
        id?: string;
        value?: string;
        placeholder?: string;
        locale?: string;
        min?: string;
        max?: string;
        disabled?: boolean;
        ariaLabel?: string;
        onchange?: (value: string) => void;
    }

    let {
        id,
        value = $bindable(''),
        placeholder = 'Select date…',
        locale = 'en-US',
        min,
        max,
        disabled = false,
        ariaLabel,
        onchange,
    }: Props = $props();

    let open = $state(false);
    let wrapper: HTMLDivElement | undefined = $state();
    let trigger: HTMLButtonElement | undefined = $state();

    const formatted = $derived.by(() => {
        if (!value) return placeholder;
        const date = new Date(`${value}T00:00:00`);
        if (Number.isNaN(date.getTime())) return value;
        return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(date);
    });

    function todayIso(): string {
        const now = new Date();
        const pad = (part: number): string => String(part).padStart(2, '0');
        return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    }

    function choose(next: string): void {
        value = next;
        onchange?.(next);
        open = false;
    }

    function toggle(): void {
        if (!disabled) open = !open;
    }

    onMount(() => {
        const outside = (event: PointerEvent): void => {
            if (!open) return;
            if (wrapper && event.target instanceof Node && wrapper.contains(event.target)) return;
            open = false;
        };
        const onKey = (event: KeyboardEvent): void => {
            if (open && event.key === 'Escape') {
                event.preventDefault();
                open = false;
                trigger?.focus();
            }
        };
        document.addEventListener('pointerdown', outside);
        window.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('pointerdown', outside);
            window.removeEventListener('keydown', onKey);
        };
    });
</script>

<div class="tr-datepicker" bind:this={wrapper}>
    <button
        {id}
        bind:this={trigger}

        type="button"
        class={`tr-datepicker__trigger ${open ? 'is-open' : ''} ${value ? '' : 'is-placeholder'}`}
        {disabled}
        aria-label={ariaLabel ?? placeholder}
        aria-haspopup="dialog"
        aria-expanded={open}
        onclick={toggle}
>
        {formatted}
        <span class="tr-datepicker__icon"><Icon name="calendar" size={15} /></span>
    </button>
    <Popover {open} anchor={trigger} width={292} maxHeight={420} role="dialog" ariaLabel="Choose date">
        <div class="tr-datepicker__panel">
            <Calendar bind:value {locale} {min} {max} onchange={choose} />
            <div class="tr-datepicker__foot">
                <button
                    type="button"
                    onclick={() => {
                        const today = todayIso();
                        if ((min == null || today>= min) && (max == null || today <= max)) choose(today);
                    }}
>
                    Today
                </button>
                <button
                    type="button"
                    onclick={() => {
                        value = '';
                        onchange?.('');
                        open = false;
                    }}
>
                    Clear
                </button>
            </div>
        </div>
    </Popover>
</div>

<style>
    .tr-datepicker {
        position: relative;
        min-width: 0;
    }

    .tr-datepicker__trigger {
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
        white-space: nowrap;
        cursor: pointer;
    }

    .tr-datepicker__trigger.is-placeholder {
        color: var(--tr-faint);
    }

    @media (hover: hover) {
        .tr-datepicker__trigger:hover:not(:disabled) {
            border-color: var(--tr-faint);
        }
    }

    .tr-datepicker__trigger.is-open,
    .tr-datepicker__trigger:focus-visible {
        outline: none;
        border-color: var(--tr-accent);
        box-shadow: 0 0 0 3px var(--tr-accent-soft);
    }

    .tr-datepicker__trigger:disabled {
        opacity: 0.55;
        cursor: not-allowed;
    }

    .tr-datepicker__icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        color: var(--tr-muted);
    }

    .tr-datepicker__panel {
        padding: 7px;
        overflow-y: auto;
    }

    .tr-datepicker__foot {
        display: flex;
        justify-content: flex-end;
        gap: 6px;
        padding: 6px 2px 1px;
    }

    .tr-datepicker__foot button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        height: 24px;
        padding: 0 6px;
        border: 0;
        border-radius: 4px;
        background: transparent;
        color: var(--tr-muted);
        font-family: inherit;
        font-size: 11.5px;
        line-height: 1;
        cursor: pointer;
    }

    @media (hover: hover) {
        .tr-datepicker__foot button:hover {
            background: var(--tr-bg-hover);
            color: var(--tr-ink);
        }
    }

    .tr-datepicker__foot button:focus-visible {
        outline: 2px solid var(--tr-accent);
        outline-offset: 1px;
    }

    :global(html[data-tr-input='touch']) .tr-datepicker__trigger {
        gap: 9px;
        height: var(--tr-touch-control-height);
        padding: 0 12px;
        font-size: 15px;
    }

    :global(html[data-tr-input='touch']) .tr-datepicker__panel {
        padding: 10px 10px 6px;
    }

    :global(html[data-tr-input='touch']) .tr-datepicker__foot {
        gap: 8px;
        padding: 8px 2px calc(4px + env(safe-area-inset-bottom, 0px));
    }

    :global(html[data-tr-input='touch']) .tr-datepicker__foot button {
        min-width: 48px;
        height: 44px;
        padding: 0 12px;
        border-radius: var(--tr-radius-sm);
        font-size: 14px;
    }

</style>
