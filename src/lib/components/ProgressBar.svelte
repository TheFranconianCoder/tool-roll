<script lang="ts">
    import type { ProgressTone } from '../types';

    interface Props {
        value: number;
        max?: number;
        label?: string;
        showValue?: boolean;
        tone?: ProgressTone;
    }

    let { value, max = 100, label, showValue = true, tone = 'accent' }: Props = $props();

    const clamped = $derived(Math.max(0, Math.min(max, value)));
    const percent = $derived(max > 0 ? (clamped / max) * 100 : 0);
</script>

<div class="tr-progress tr-progress--{tone}">
    {#if label || showValue}
        <div class="tr-progress__head">
            {#if label}<span class="tr-progress__label">{label}</span>{/if}
            {#if showValue}<span class="tr-progress__value">{Math.round(percent)}%</span>{/if}
        </div>
    {/if}
    <div
        class="tr-progress__track"
        role="progressbar"
        aria-label={label ?? 'Progress'}
        aria-valuemin="0"
        aria-valuemax={max}
        aria-valuenow={clamped}
>
        <div class="tr-progress__bar" style:width={`${percent}%`}></div>
    </div>
</div>

<style>
    .tr-progress {
        --bar: var(--tr-accent);
        min-width: 0;
    }

    .tr-progress--success {
        --bar: var(--tr-success);
    }

    .tr-progress--warning {
        --bar: var(--tr-warning);
    }

    .tr-progress--danger {
        --bar: var(--tr-danger);
    }

    .tr-progress__head {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 5px;
    }

    .tr-progress__label {
        color: var(--tr-ink-2);
        font-size: 12.5px;
        font-weight: 550;
    }

    .tr-progress__value {
        color: var(--tr-muted);
        font-family: var(--tr-font-mono);
        font-size: 11px;
        font-variant-numeric: tabular-nums;
    }

    .tr-progress__track {
        height: 7px;
        overflow: hidden;
        border-radius: var(--tr-radius-pill);
        background: var(--tr-bg-muted);
    }

    .tr-progress__bar {
        height: 100%;
        border-radius: inherit;
        background: var(--bar);
        transition: width 0.2s var(--tr-ease);
    }
</style>
