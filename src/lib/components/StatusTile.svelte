<script lang="ts">
    import type { ChipTone } from '../types';

    interface Props {
        label: string;
        value: string;
        tone?: ChipTone;
        dot?: boolean;
    }

    let { label, value, tone = 'neutral', dot = true }: Props = $props();
</script>

<div class={`tr-status-tile tr-status-tile--${tone}`}>
    {#if dot}<span class="tr-status-tile__dot" aria-hidden="true"></span>{/if}
    <span class="tr-status-tile__value">{value}</span>
    <span class="tr-status-tile__label">{label}</span>
</div>

<style>
    .tr-status-tile {
        --tr-status-tone: var(--tr-faint);
        display: flex;
        align-items: center;
        gap: 6px;
        box-sizing: border-box;
        width: 100%;
        min-width: 0;
        min-height: 30px;
        padding: 5px 9px;
        border: 1px solid var(--tr-line);
        border-radius: var(--tr-radius-sm);
        background: var(--tr-bg-elevated);
        white-space: nowrap;
    }

    .tr-status-tile--accent {
        --tr-status-tone: var(--tr-accent);
    }

    .tr-status-tile--success {
        --tr-status-tone: var(--tr-success);
    }

    .tr-status-tile--warning {
        --tr-status-tone: var(--tr-warning);
    }

    .tr-status-tile--danger {
        --tr-status-tone: var(--tr-danger);
    }

    .tr-status-tile--info {
        --tr-status-tone: var(--tr-info);
    }

    .tr-status-tile__dot {
        width: 6px;
        height: 6px;
        flex: none;
        border-radius: 50%;
        background: var(--tr-status-tone);
    }

    .tr-status-tile__value {
        flex: none;
        color: var(--tr-ink);
        font-size: 13px;
        font-weight: 650;
        line-height: 1;
        font-variant-numeric: tabular-nums;
    }

    .tr-status-tile__label {
        min-width: 0;
        overflow: hidden;
        color: var(--tr-faint);
        font-size: 9.5px;
        font-weight: 550;
        letter-spacing: 0.06em;
        line-height: 1;
        text-overflow: ellipsis;
        text-transform: uppercase;
    }

    :global(html[data-tr-input='touch']) .tr-status-tile {
        gap: 8px;
        min-height: 40px;
        padding: 8px 12px;
        border-radius: var(--tr-radius);
    }

    :global(html[data-tr-input='touch']) .tr-status-tile__value {
        font-size: 15px;
    }

    :global(html[data-tr-input='touch']) .tr-status-tile__label {
        font-size: 11px;
    }

</style>
