<script lang="ts">
    interface Props {
        id?: string;
        value?: number;
        /** Optional upper handle. When set, renders a two-handle min/max range. */
        end?: number;
        min?: number;
        max?: number;
        step?: number;
        label?: string;
        showValue?: boolean;
        disabled?: boolean;
        oninput?: (value: number, end?: number) => void;
    }

    let {
        id,
        value = $bindable(50),
        end = $bindable(),
        min = 0,
        max = 100,
        step = 1,
        label,
        showValue = true,
        disabled = false,
        oninput,
    }: Props = $props();

    const isRange = $derived(end !== undefined);

    function clamp(next: number): number {
        return Math.max(min, Math.min(max, next));
    }

    const start = $derived.by(() => {
        if (end === undefined) return clamp(value);
        return Math.min(clamp(value), clamp(end));
    });
    const finish = $derived.by(() => {
        if (end === undefined) return undefined;
        return Math.max(clamp(value), clamp(end));
    });

    function percentOf(next: number): number {
        return max > min ? ((clamp(next) - min) / (max - min)) * 100 : 0;
    }

    const percent = $derived(percentOf(start));
    const endPercent = $derived(finish === undefined ? 0 : percentOf(finish));

    let slider: HTMLDivElement | undefined = $state();
    let startInput: HTMLInputElement | undefined = $state();
    let endInput: HTMLInputElement | undefined = $state();

    function updateSingle(next: number): void {
        const clamped = clamp(next);
        value = clamped;
        oninput?.(clamped);
    }

    function updateStart(next: number): void {
        const upper = finish ?? start;
        const lower = Math.min(clamp(next), upper);
        value = lower;
        // The native range input keeps the pointer value when the clamped
        // state equals the previous value; write it back explicitly so a
        // handle cannot visually cross its partner.
        if (startInput) startInput.value = String(lower);
        if (endInput && upper !== undefined) endInput.value = String(upper);
        oninput?.(lower, upper);
    }

    function updateEnd(next: number): void {
        const lower = start;
        const upper = Math.max(clamp(next), lower);
        end = upper;
        if (endInput) endInput.value = String(upper);
        if (startInput) startInput.value = String(lower);
        oninput?.(lower, upper);
    }

    function onTrackPointerDown(event: PointerEvent): void {
        if (disabled || !slider || event.target instanceof HTMLInputElement) return;
        const rect = slider.getBoundingClientRect();
        if (rect.width <= 0) return;
        const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
        const raw = min + ratio * (max - min);
        const snapped = clamp(min + Math.round((raw - min) / step) * step);
        const upper = finish ?? start;
        if (Math.abs(snapped - start) <= Math.abs(snapped - upper)) {
            updateStart(snapped);
            startInput?.focus();
        } else {
            updateEnd(snapped);
            endInput?.focus();
        }
    }
</script>

<div class="tr-range">
    {#if label || showValue}
        <div class="tr-range__head">
            {#if label}
                {#if isRange}
                    <span class="tr-range__label">{label}</span>
                {:else}
                    <label for={id}>{label}</label>
                {/if}
            {/if}
            {#if showValue}
                <span class="tr-range__value">
                    {isRange ? `${start} to ${finish ?? start}` : start}
                </span>
            {/if}
        </div>
    {/if}
    {#if isRange}
        <div class="tr-range__slider" bind:this={slider} role="group" aria-label={label ? `${label} range` : 'Range'} onpointerdown={onTrackPointerDown}>
            <div class="tr-range__track" aria-hidden="true">
                <div class="tr-range__fill" style:left={`${percent}%`} style:right={`${100 - endPercent}%`}></div>
            </div>
            <input
                bind:this={startInput}
                id={id ? `${id}-min` : undefined}
                type="range"
                class="tr-range__input tr-range__input--start"
                {min}
                {max}
                {step}
                {disabled}
                value={start}
                aria-label={label ? `${label} minimum` : 'Minimum'}
                oninput={event => updateStart(Number(event.currentTarget.value))}
            />
            <input
                bind:this={endInput}
                id={id ? `${id}-max` : undefined}
                type="range"
                class="tr-range__input tr-range__input--end"
                {min}
                {max}
                {step}
                {disabled}
                value={finish ?? start}
                aria-label={label ? `${label} maximum` : 'Maximum'}
                oninput={event => updateEnd(Number(event.currentTarget.value))}
            />
        </div>
    {:else}
        <input
            {id}
            type="range"
            class="tr-range__single"
            {min}
            {max}
            {step}
            {disabled}
            value={start}
            style={`--tr-range-progress: ${percent}%`}
            aria-label={label}
            oninput={event => updateSingle(Number(event.currentTarget.value))}
        />
    {/if}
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

    .tr-range__head label,
    .tr-range__label {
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

    .tr-range__single {
        display: block;
        width: 100%;
        height: 20px;
        margin: 0;
        appearance: none;
        background: transparent;
        cursor: pointer;
    }

    .tr-range__single::-webkit-slider-runnable-track {
        height: var(--tr-range-track-height);
        border-radius: var(--tr-radius-pill);
        background: linear-gradient(
            to right,
            var(--tr-accent) 0 var(--tr-range-progress),
            var(--tr-bg-muted) var(--tr-range-progress) 100%
        );
    }

    .tr-range__single::-webkit-slider-thumb {
        width: var(--tr-range-thumb-size);
        height: var(--tr-range-thumb-size);
        margin-top: calc((var(--tr-range-track-height) - var(--tr-range-thumb-size)) / 2);
        appearance: none;
        border: 2px solid var(--tr-accent);
        border-radius: 50%;
        background: var(--tr-bg-elevated);
        box-shadow: var(--tr-shadow-1);
    }

    .tr-range__single::-moz-range-track {
        height: var(--tr-range-track-height);
        border-radius: var(--tr-radius-pill);
        background: var(--tr-bg-muted);
    }

    .tr-range__single::-moz-range-progress {
        height: var(--tr-range-track-height);
        border-radius: var(--tr-radius-pill);
        background: var(--tr-accent);
    }

    .tr-range__single::-moz-range-thumb {
        width: 12px;
        height: 12px;
        border: 2px solid var(--tr-accent);
        border-radius: 50%;
        background: var(--tr-bg-elevated);
    }

    .tr-range__slider {
        position: relative;
        height: 20px;
    }

    .tr-range__track {
        position: absolute;
        top: 50%;
        right: 0;
        left: 0;
        height: var(--tr-range-track-height);
        transform: translateY(-50%);
        border-radius: var(--tr-radius-pill);
        background: var(--tr-bg-muted);
        pointer-events: none;
    }

    .tr-range__fill {
        position: absolute;
        top: 0;
        bottom: 0;
        border-radius: inherit;
        background: var(--tr-accent);
    }

    .tr-range__input {
        position: absolute;
        inset: 0;
        display: block;
        width: 100%;
        height: 20px;
        margin: 0;
        appearance: none;
        background: transparent;
        cursor: pointer;
        pointer-events: none;
    }

    .tr-range__input::-webkit-slider-runnable-track {
        height: var(--tr-range-track-height);
        border-radius: var(--tr-radius-pill);
        background: transparent;
    }

    .tr-range__input::-webkit-slider-thumb {
        width: var(--tr-range-thumb-size);
        height: var(--tr-range-thumb-size);
        margin-top: calc((var(--tr-range-track-height) - var(--tr-range-thumb-size)) / 2);
        appearance: none;
        border: 2px solid var(--tr-accent);
        border-radius: 50%;
        background: var(--tr-bg-elevated);
        box-shadow: var(--tr-shadow-1);
        pointer-events: auto;
    }

    .tr-range__input::-moz-range-track {
        height: var(--tr-range-track-height);
        border-radius: var(--tr-radius-pill);
        background: transparent;
    }

    .tr-range__input::-moz-range-thumb {
        width: 12px;
        height: 12px;
        border: 2px solid var(--tr-accent);
        border-radius: 50%;
        background: var(--tr-bg-elevated);
        pointer-events: auto;
    }

    .tr-range__single:focus-visible,
    .tr-range__input:focus-visible {
        outline: 2px solid var(--tr-accent);
        outline-offset: 3px;
        border-radius: 4px;
    }

    .tr-range__single:disabled,
    .tr-range__input:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }

    :global(html[data-tr-input='touch']) .tr-range {
        --tr-range-track-height: 8px;
        --tr-range-thumb-size: 24px;
    }

    :global(html[data-tr-input='touch']) .tr-range__head {
        margin-bottom: 4px;
    }

    :global(html[data-tr-input='touch']) .tr-range__head label,
    :global(html[data-tr-input='touch']) .tr-range__label {
        font-size: 14px;
    }

    :global(html[data-tr-input='touch']) .tr-range__value {
        font-size: 12.5px;
    }

    :global(html[data-tr-input='touch']) .tr-range__single,
    :global(html[data-tr-input='touch']) .tr-range__slider,
    :global(html[data-tr-input='touch']) .tr-range__input {
        height: 44px;
    }

    :global(html[data-tr-input='touch']) .tr-range__input::-moz-range-thumb {
        width: 20px;
        height: 20px;
    }

</style>
