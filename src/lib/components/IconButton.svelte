<script lang="ts">
    import Icon from './Icon.svelte';
    import type { IconName } from '../icons';

    interface Props {
        icon: IconName;
        label: string;
        variant?: 'ghost' | 'bordered' | 'danger';
        size?: 'sm' | 'md';
        active?: boolean;
        marker?: boolean;
        loading?: boolean;
        disabled?: boolean;
        onclick?: (event: MouseEvent) => void;
    }

    let {
        icon,
        label,
        variant = 'ghost',
        size = 'md',
        active = false,
        marker = false,
        loading = false,
        disabled = false,
        onclick,
    }: Props = $props();
</script>

<button
    type="button"
    class={`tr-icon-btn tr-icon-btn--${variant} tr-icon-btn--${size} ${active ? 'is-active' : ''}`}
    aria-label={label}
    aria-pressed={active || undefined}
    aria-busy={loading}
    disabled={disabled || loading}
    {onclick}
>
    <span class={`tr-icon-btn__icon ${loading ? 'is-busy' : ''}`}>
        <Icon name={icon} size={size === 'sm' ? 13 : 16} />
    </span>
    {#if loading}
        <span class="tr-icon-btn__spinner" role="status" aria-label="Working">
            <span class="tr-icon-btn__dot"></span>
            <span class="tr-icon-btn__dot"></span>
            <span class="tr-icon-btn__dot"></span>
        </span>
    {/if}
    {#if marker}
        <span class="tr-icon-btn__marker" aria-hidden="true"></span>
    {/if}
</button>

<style>
    .tr-icon-btn {
        position: relative;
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
        --tr-icon-btn-marker-ring: 0 0 0 2px
            var(--tr-icon-btn-marker-surface, var(--tr-bg-elevated));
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
        --tr-icon-btn-dot-size: 3px;
        --tr-icon-btn-marker-inset: 3px;
    }

    .tr-icon-btn__icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
    }

    .tr-icon-btn__icon.is-busy {
        opacity: 0;
    }

    .tr-icon-btn__marker {
        position: absolute;
        top: var(--tr-icon-btn-marker-inset, 5px);
        right: var(--tr-icon-btn-marker-inset, 5px);
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: var(--tr-accent);
        box-shadow: var(--tr-icon-btn-marker-ring);
        pointer-events: none;
    }

    .tr-icon-btn__spinner {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 3px;
        pointer-events: none;
    }

    .tr-icon-btn__dot {
        width: var(--tr-icon-btn-dot-size, 4px);
        height: var(--tr-icon-btn-dot-size, 4px);
        border-radius: 50%;
        background: currentColor;
        animation: tr-icon-btn-dot 0.9s var(--tr-ease) infinite;
    }

    .tr-icon-btn__dot:nth-child(2) {
        animation-delay: 0.15s;
    }

    .tr-icon-btn__dot:nth-child(3) {
        animation-delay: 0.3s;
    }

    @keyframes tr-icon-btn-dot {
        0%,
        80%,
        100% {
            opacity: 0.25;
            transform: scale(0.8);
        }

        40% {
            opacity: 1;
            transform: scale(1);
        }
    }

    @media (hover: hover) {
        .tr-icon-btn:hover:not(:disabled) {
            background: var(--tr-bg-hover);
            --tr-icon-btn-marker-ring: 0 0 0 2px var(--tr-bg-hover);
            color: var(--tr-ink);
        }
    }

    .tr-icon-btn:focus-visible {
        outline: 2px solid var(--tr-accent);
        outline-offset: 2px;
    }

    .tr-icon-btn--bordered {
        --tr-icon-btn-marker-surface: var(--tr-bg-elevated);
        border-color: var(--tr-line);
        background: var(--tr-bg-elevated);
    }

    @media (hover: hover) {
        .tr-icon-btn--bordered:hover:not(:disabled) {
            border-color: var(--tr-line-strong);
        }
    }

    @media (hover: hover) {
        .tr-icon-btn--danger:hover:not(:disabled) {
            background: var(--tr-danger-soft);
            --tr-icon-btn-marker-ring:
                0 0 0 2px var(--tr-danger-soft),
                0 0 0 2px var(--tr-icon-btn-marker-surface, var(--tr-bg-elevated));
            color: var(--tr-danger);
        }
    }

    .tr-icon-btn.is-active {
        background: var(--tr-accent-soft);
        --tr-icon-btn-marker-ring:
            0 0 0 2px var(--tr-accent-soft),
            0 0 0 2px var(--tr-icon-btn-marker-surface, var(--tr-bg-elevated));
        color: var(--tr-accent);
    }

    .tr-icon-btn:disabled {
        opacity: 0.4;
        cursor: not-allowed;
    }

    @media (prefers-reduced-motion: reduce) {
        .tr-icon-btn__dot {
            animation: none;
            opacity: 0.7;
        }
    }

    :global(html[data-tr-input='touch']) .tr-icon-btn,
    :global(html[data-tr-input='touch']) .tr-icon-btn--sm {
        width: var(--tr-touch-icon-button-size);
        height: var(--tr-touch-icon-button-size);
        border-radius: var(--tr-radius);
    }

    /* Preserve a 48px hit target around the compact 44px icon button. */
    :global(html[data-tr-input='touch']) .tr-icon-btn::after {
        content: '';
        position: absolute;
        inset: -2px;
    }

    :global(html[data-tr-input='touch']) .tr-icon-btn--sm {
        --tr-icon-btn-marker-inset: 9px;
    }

</style>
