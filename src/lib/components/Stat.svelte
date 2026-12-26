<script lang="ts">
    import type { StatLabelPosition } from '../types';

    interface Props {
        label: string;
        value: string;
        hint?: string;
        mono?: boolean;
        /** `above` is the default label-first stat; `below` puts the value first. */
        labelPosition?: StatLabelPosition;
    }

    let {
        label,
        value,
        hint,
        mono = false,
        labelPosition = 'above',
    }: Props = $props();
</script>

<div class={`tr-stat tr-stat--${labelPosition}`}>
    {#if labelPosition === 'above'}
        <span class="tr-stat__label">{label}</span>
    {/if}
    <span class={`tr-stat__value ${mono ? 'tr-mono' : ''}`}>{value}</span>
    {#if labelPosition === 'below'}
        <span class="tr-stat__label">{label}</span>
    {/if}
    {#if hint}<span class="tr-stat__hint">{hint}</span>{/if}
</div>

<style>
    .tr-stat {
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 0;
        /* Card bodies override these tokens; AppLayout resets them at the app boundary. */
        padding: var(--tr-stat-padding, 10px 12px);
        border: var(--tr-stat-border-width, 1px) solid
            var(--tr-stat-border-color, var(--tr-line));
        border-radius: var(--tr-stat-radius, var(--tr-radius));
        background: var(--tr-stat-bg, var(--tr-bg-elevated));
    }

    .tr-stat--below {
        gap: 4px;
    }

    .tr-stat__label {
        color: var(--tr-faint);
        font-size: 10.5px;
        font-weight: 650;
        letter-spacing: 0.08em;
        text-transform: uppercase;
    }

    .tr-stat__value {
        color: var(--tr-ink);
        font-size: 20px;
        font-weight: 600;
        letter-spacing: -0.02em;
        line-height: 1;
        font-variant-numeric: tabular-nums;
    }

    .tr-stat__hint {
        color: var(--tr-muted);
        font-size: 11.5px;
    }
</style>
