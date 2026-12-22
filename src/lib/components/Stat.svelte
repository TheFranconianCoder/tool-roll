<script lang="ts">
    interface Props {
        label: string;
        value: string;
        hint?: string;
        mono?: boolean;
    }

    let { label, value, hint, mono = false }: Props = $props();
</script>

<div class="tr-stat">
    <span class="tr-stat__label">{label}</span>
    <span class={`tr-stat__value ${mono ? 'tr-mono' : ''}`}>{value}</span>
    {#if hint}<span class="tr-stat__hint">{hint}</span>{/if}
</div>

<style>
    .tr-stat {
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 0;
        padding: 10px 12px;
        border: 1px solid var(--tr-line);
        border-radius: var(--tr-radius);
        background: var(--tr-bg-elevated);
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
