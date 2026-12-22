<script lang="ts">
    import Icon from './Icon.svelte';
    import type { IconName } from '../icons';

    interface Props {
        icon: IconName;
        label: string;
        variant?: 'ghost' | 'bordered' | 'danger';
        size?: 'sm' | 'md';
        active?: boolean;
        disabled?: boolean;
        onclick?: (event: MouseEvent) => void;
    }

    let {
        icon,
        label,
        variant = 'ghost',
        size = 'md',
        active = false,
        disabled = false,
        onclick,
    }: Props = $props();
</script>

<button
    type="button"
    class={`tr-icon-btn tr-icon-btn--${variant} tr-icon-btn--${size} ${active ? 'is-active' : ''}`}
    aria-label={label}
    aria-pressed={active || undefined}
    {disabled}
    {onclick}
>
    <Icon name={icon} size={size === 'sm' ? 13 : 16} />
</button>

<style>
    .tr-icon-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        width: 30px;
        height: 30px;
        padding: 0;
        border: 1px solid transparent;
        border-radius: var(--tr-radius-sm);
        background: transparent;
        color: var(--tr-muted);
        vertical-align: middle;
        cursor: pointer;
        transition:
            background 0.14s var(--tr-ease),
            color 0.14s var(--tr-ease),
            border-color 0.14s var(--tr-ease);
    }

    .tr-icon-btn--sm {
        width: 25px;
        height: 25px;
    }

    .tr-icon-btn:hover:not(:disabled) {
        background: var(--tr-bg-hover);
        color: var(--tr-ink);
    }

    .tr-icon-btn:focus-visible {
        outline: 2px solid var(--tr-accent);
        outline-offset: 2px;
    }

    .tr-icon-btn--bordered {
        border-color: var(--tr-line);
        background: var(--tr-bg-elevated);
    }

    .tr-icon-btn--bordered:hover:not(:disabled) {
        border-color: var(--tr-line-strong);
    }

    .tr-icon-btn--danger:hover:not(:disabled) {
        background: var(--tr-danger-soft);
        color: var(--tr-danger);
    }

    .tr-icon-btn.is-active {
        background: var(--tr-accent-soft);
        color: var(--tr-accent);
    }

    .tr-icon-btn:disabled {
        opacity: 0.4;
        cursor: not-allowed;
    }
</style>
