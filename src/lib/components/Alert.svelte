<script lang="ts">
    import type { Snippet } from 'svelte';

    import Icon from './Icon.svelte';
    import type { IconName } from '../icons';

    import type { AlertTone } from '../types';

    interface Props {
        tone?: AlertTone;
        title?: string;
        children: Snippet;
    }

    let { tone = 'info', title, children }: Props = $props();

    const iconMap: Record<AlertTone, IconName> = {
        info: 'info',
        success: 'check',
        warning: 'warning',
        danger: 'error',
    };
</script>

<div
    class="tr-alert tr-alert--{tone}"
    role={tone === 'danger' || tone === 'warning' ? 'alert' : 'status'}
>
    <span class="tr-alert__icon" aria-hidden="true"><Icon name={iconMap[tone]} size={15} /></span>
    {#if title}<strong class="tr-alert__title">{title}</strong>{/if}
    <div class="tr-alert__text">{@render children()}</div>
</div>

<style>
    .tr-alert {
        display: grid;
        grid-template-columns: 15px minmax(0, 1fr);
        align-items: start;
        column-gap: 9px;
        row-gap: 3px;
        padding: 9px 11px;
        border: 1px solid color-mix(in srgb, var(--alert) 35%, var(--tr-line));
        border-radius: var(--tr-radius);
        background: var(--alert-soft);
        color: var(--tr-ink-2);
        font-size: 12.5px;
        line-height: 20px;
    }

    .tr-alert--info {
        --alert: var(--tr-info);
        --alert-soft: var(--tr-info-soft);
    }

    .tr-alert--success {
        --alert: var(--tr-success);
        --alert-soft: var(--tr-success-soft);
    }

    .tr-alert--warning {
        --alert: var(--tr-warning);
        --alert-soft: var(--tr-warning-soft);
    }

    .tr-alert--danger {
        --alert: var(--tr-danger);
        --alert-soft: var(--tr-danger-soft);
    }

    .tr-alert__icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 15px;
        height: 20px;
        color: var(--alert);
    }

    .tr-alert__title,
    .tr-alert__text {
        grid-column: 2;
        min-width: 0;
    }

    .tr-alert__title {
        color: var(--tr-ink);
        font-weight: 650;
    }

    .tr-alert__text {
        overflow-wrap: anywhere;
    }

    :global(html[data-tr-input='touch']) .tr-alert {
        grid-template-columns: 18px minmax(0, 1fr);
        column-gap: 10px;
        row-gap: 4px;
        padding: 12px 14px;
        border-radius: var(--tr-radius-lg);
        font-size: 14px;
        line-height: 21px;
    }

    :global(html[data-tr-input='touch']) .tr-alert__icon {
        width: 18px;
        height: 21px;
    }

</style>
