<script lang="ts">
    import type { LogLevel } from '../types';

    interface Props {
        message: string;
        time?: string;
        level?: LogLevel;
        source?: string;
    }

    let { message, time, level = 'info', source }: Props = $props();
</script>

<div class={`tr-logline is-${level} tr-mono tr-selectable`}>
    {#if time}<span class="tr-logline__time">{time}</span>{/if}
    <span class="tr-logline__level">{level.toUpperCase()}</span>
    {#if source}<span class="tr-logline__source">{source}</span>{/if}
    <span class="tr-logline__message">{message}</span>
</div>

<style>
    .tr-logline {
        display: flex;
        align-items: baseline;
        gap: 9px;
        min-width: 0;
        padding: 3px 9px;
        border-left: 2px solid transparent;
        color: var(--tr-ink-2);
        font-size: 11.5px;
        line-height: 1.55;
        overflow-wrap: anywhere;
    }

    .tr-logline__time {
        flex: none;
        color: var(--tr-faint);
        font-size: 10.5px;
    }

    .tr-logline__level {
        flex: none;
        width: 38px;
        color: var(--tr-info);
        font-size: 9.5px;
        font-weight: 700;
        letter-spacing: 0.04em;
    }

    .tr-logline.is-warn {
        border-left-color: var(--tr-warning);
    }

    .tr-logline.is-warn .tr-logline__level {
        color: var(--tr-warning);
    }

    .tr-logline.is-error {
        border-left-color: var(--tr-danger);
        background: var(--tr-danger-soft);
    }

    .tr-logline.is-error .tr-logline__level {
        color: var(--tr-danger);
    }

    .tr-logline.is-debug .tr-logline__level {
        color: var(--tr-faint);
    }

    .tr-logline.is-info {
        border-left-color: var(--tr-line-strong);
    }

    .tr-logline__source {
        flex: none;
        color: var(--tr-muted);
    }

    .tr-logline__message {
        flex: 1;
        min-width: 0;
    }

    :global(html[data-tr-input='touch']) .tr-logline {
        gap: 10px;
        padding: 6px 12px;
        font-size: 13px;
    }

    :global(html[data-tr-input='touch']) .tr-logline__time {
        font-size: 11.5px;
    }

    :global(html[data-tr-input='touch']) .tr-logline__level {
        width: 42px;
        font-size: 10.5px;
    }

</style>
