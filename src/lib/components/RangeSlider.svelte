<script lang="ts">
    interface Props {
        id?: string;
        value?: number;
        min?: number;
        max?: number;
        step?: number;
        label?: string;
        showValue?: boolean;
        disabled?: boolean;
        oninput?: (value: number) => void;
    }

    let {
        id,
        value = $bindable(50),
        min = 0,
        max = 100,
        step = 1,
        label,
        showValue = true,
        disabled = false,
        oninput,
    }: Props = $props();

    const percent = $derived(max > min ? ((Math.max(min, Math.min(max, value)) - min) / (max - min)) * 100 : 0);

    function update(next: number): void {
        value = next;
        oninput?.(next);
    }
</script>

<div class="tr-range">
    {#if label || showValue}
        <div class="tr-range__head">
            {#if label}<label for={id}>{label}</label>{/if}
            {#if showValue}<span class="tr-range__value">{value}</span>{/if}
        </div>
    {/if}
    <input
        {id}
        type="range"
        {min}
        {max}
        {step}
        {disabled}
        value={value}
        style={`--tr-range-progress: ${percent}%`}
        aria-label={label}
        oninput={event => update(Number(event.currentTarget.value))}
    />
</div>

<style>
    .tr-range {
        --tr-range-track-height: 6px;
        --tr-range-thumb-size: 14px;
        min-width: 0;
    }

    .tr-range__head {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 6px;
    }

    .tr-range__head label {
        color: var(--tr-muted);
        font-size: 12px;
        font-weight: 550;
    }

    .tr-range__value {
        color: var(--tr-muted);
        font-family: var(--tr-font-mono);
        font-size: 11px;
        font-variant-numeric: tabular-nums;
    }

    .tr-range input[type='range'] {
        display: block;
        width: 100%;
        height: 20px;
        margin: 0;
        appearance: none;
        background: transparent;
        cursor: pointer;
    }

    .tr-range input[type='range']::-webkit-slider-runnable-track {
        height: var(--tr-range-track-height);
        border-radius: var(--tr-radius-pill);
        background: linear-gradient(
            to right,
            var(--tr-accent) 0 var(--tr-range-progress),
            var(--tr-bg-muted) var(--tr-range-progress) 100%
        );
    }

    .tr-range input[type='range']::-webkit-slider-thumb {
        width: var(--tr-range-thumb-size);
        height: var(--tr-range-thumb-size);
        margin-top: calc((var(--tr-range-track-height) - var(--tr-range-thumb-size)) / 2);
        appearance: none;
        border: 2px solid var(--tr-accent);
        border-radius: 50%;
        background: var(--tr-bg-elevated);
        box-shadow: var(--tr-shadow-1);
    }

    .tr-range input[type='range']::-moz-range-track {
        height: var(--tr-range-track-height);
        border-radius: var(--tr-radius-pill);
        background: var(--tr-bg-muted);
    }

    .tr-range input[type='range']::-moz-range-progress {
        height: var(--tr-range-track-height);
        border-radius: var(--tr-radius-pill);
        background: var(--tr-accent);
    }

    .tr-range input[type='range']::-moz-range-thumb {
        width: 12px;
        height: 12px;
        border: 2px solid var(--tr-accent);
        border-radius: 50%;
        background: var(--tr-bg-elevated);
    }

    .tr-range input[type='range']:focus-visible {
        outline: 2px solid var(--tr-accent);
        outline-offset: 3px;
        border-radius: 4px;
    }

    .tr-range input[type='range']:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }
</style>
