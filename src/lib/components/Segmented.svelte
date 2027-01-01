<script lang="ts">
    import type { SegmentOption } from '../types';

    interface Props {
        value?: string;
        options: SegmentOption[];
        ariaLabel?: string;
        disabled?: boolean;
        onchange?: (value: string) => void;
    }

    let { value = $bindable(''), options, ariaLabel = 'View', disabled = false, onchange }: Props = $props();

    function select(next: string): void {
        value = next;
        onchange?.(next);
    }
</script>

<div class="tr-segmented" role="group" aria-label={ariaLabel}>
    {#each options as option (option.value)}
        <button
            type="button"
            class={`tr-segmented__item ${value === option.value ? 'is-active' : ''}`}
            aria-pressed={value === option.value}
            {disabled}
            onclick={() => select(option.value)}
        >{option.label}</button>
    {/each}
</div>

<style>
    .tr-segmented {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        padding: 2px;
        vertical-align: middle;
        border: 1px solid var(--tr-line);
        border-radius: var(--tr-radius-sm);
        background: var(--tr-bg-muted);
    }

    .tr-segmented__item {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        height: 25px;
        padding: 0 9px;
        border: 0;
        border-radius: 5px;
        background: transparent;
        color: var(--tr-muted);
        font-family: inherit;
        font-size: 12px;
        line-height: 1;
        text-align: center;
        vertical-align: middle;
        cursor: pointer;
    }

    @media (hover: hover) {
        .tr-segmented__item:hover:not(:disabled) {
            color: var(--tr-ink);
        }
    }

    .tr-segmented__item.is-active {
        background: var(--tr-bg-elevated);
        color: var(--tr-ink);
        box-shadow: var(--tr-shadow-1);
    }

    .tr-segmented__item:focus-visible {
        outline: 2px solid var(--tr-accent);
        outline-offset: 1px;
    }

    .tr-segmented__item:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }

    :global(html[data-tr-input='touch']) .tr-segmented {
        max-width: 100%;
        gap: 3px;
        padding: 3px;
        border-radius: var(--tr-radius);
    }

    :global(html[data-tr-input='touch']) .tr-segmented__item {
        min-height: 42px;
        height: 42px;
        padding: 0 14px;
        border-radius: var(--tr-radius-sm);
        font-size: 14px;
    }

</style>
