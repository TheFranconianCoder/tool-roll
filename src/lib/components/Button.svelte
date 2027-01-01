<script lang="ts">
    import type { Snippet } from 'svelte';

    import type { ButtonSize, ButtonVariant } from '../types';

    interface Props {
        variant?: ButtonVariant;
        size?: ButtonSize;
        type?: 'button' | 'submit' | 'reset';
        disabled?: boolean;
        loading?: boolean;
        fullWidth?: boolean;
        title?: string;
        ariaLabel?: string;
        class?: string;
        onclick?: (event: MouseEvent) => void;
        icon?: Snippet;
        children?: Snippet;
    }

    let {
        variant = 'secondary',
        size = 'md',
        type = 'button',
        disabled = false,
        loading = false,
        fullWidth = false,
        title,
        ariaLabel,
        class: className = '',
        onclick,
        icon,
        children,
    }: Props = $props();
</script>

<button
    {type}
    class={`tr-btn tr-btn--${variant} tr-btn--${size} ${fullWidth ? 'tr-btn--full' : ''} ${className}`}
    disabled={disabled || loading}
    aria-busy={loading}
    aria-label={ariaLabel}
    {title}
    {onclick}
>
    <span class={`tr-btn__content ${loading ? 'is-busy' : ''}`}>
        {#if icon}
            <span class="tr-btn__icon">{@render icon()}</span>
        {/if}
        {#if children}{@render children()}{/if}
    </span>
    {#if loading}
        <span class="tr-btn__spinner" role="status" aria-label="Working">
            <span class="tr-btn__dot"></span>
            <span class="tr-btn__dot"></span>
            <span class="tr-btn__dot"></span>
        </span>
    {/if}
</button>

<style>
    .tr-btn {
        position: relative;
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        height: 32px;
        min-width: 0;
        max-width: 100%;
        padding: 0 12px;
        border: 1px solid transparent;
        border-radius: var(--tr-radius-sm);
        background: transparent;
        color: var(--tr-ink-2);
        font-family: inherit;
        font-size: 13px;
        font-weight: 520;
        line-height: 1;
        text-align: center;
        white-space: nowrap;
        vertical-align: middle;
        cursor: pointer;
        transition:
            background 0.14s var(--tr-ease),
            border-color 0.14s var(--tr-ease),
            color 0.14s var(--tr-ease);
    }

    @media (hover: hover) {
        .tr-btn:hover:not(:disabled) {
            background: var(--tr-bg-hover);
            color: var(--tr-ink);
        }
    }

    .tr-btn:focus-visible {
        outline: 2px solid var(--tr-accent);
        outline-offset: 2px;
    }

    .tr-btn:disabled {
        opacity: 0.45;
        cursor: not-allowed;
    }

    .tr-btn--primary {
        background: var(--tr-accent);
        color: var(--tr-accent-ink);
        border-color: transparent;
    }

    @media (hover: hover) {
        .tr-btn--primary:hover:not(:disabled) {
            background: var(--tr-accent-hover);
            color: var(--tr-accent-ink);
        }
    }

    .tr-btn--secondary {
        background: var(--tr-bg-elevated);
        border-color: var(--tr-line-strong);
        color: var(--tr-ink-2);
    }

    @media (hover: hover) {
        .tr-btn--secondary:hover:not(:disabled) {
            background: var(--tr-bg-hover);
            border-color: var(--tr-faint);
            color: var(--tr-ink);
        }
    }

    .tr-btn--ghost {
        color: var(--tr-muted);
    }

    @media (hover: hover) {
        .tr-btn--ghost:hover:not(:disabled) {
            background: var(--tr-bg-hover);
            color: var(--tr-ink);
        }
    }

    .tr-btn--danger {
        background: var(--tr-danger-soft);
        color: var(--tr-danger);
    }

    @media (hover: hover) {
        .tr-btn--danger:hover:not(:disabled) {
            background: var(--tr-danger);
            color: #fff;
        }
    }

    .tr-btn--sm {
        height: 27px;
        padding: 0 9px;
        font-size: 12px;
    }

    .tr-btn--lg {
        height: 38px;
        padding: 0 16px;
        font-size: 13px;
    }

    .tr-btn--full {
        width: 100%;
    }

    .tr-btn__content {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        min-width: 0;
    }

    /* Keep the original label/icon in flow for exact sizing while busy. */
    .tr-btn__content.is-busy {
        opacity: 0;
    }

    .tr-btn__spinner {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 3px;
        pointer-events: none;
    }

    .tr-btn--sm {
        --tr-btn-dot-size: 3px;
    }

    .tr-btn--lg {
        --tr-btn-dot-size: 4.5px;
    }

    .tr-btn__dot {
        width: var(--tr-btn-dot-size, 4px);
        height: var(--tr-btn-dot-size, 4px);
        border-radius: 50%;
        background: currentColor;
        animation: tr-btn-dot 0.9s var(--tr-ease) infinite;
    }

    .tr-btn__dot:nth-child(2) {
        animation-delay: 0.15s;
    }

    .tr-btn__dot:nth-child(3) {
        animation-delay: 0.3s;
    }

    @keyframes tr-btn-dot {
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

    .tr-btn__icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
    }

    @media (prefers-reduced-motion: reduce) {
        .tr-btn__dot {
            animation: none;
            opacity: 0.7;
        }
    }

    :global(html[data-tr-input='touch']) .tr-btn {
        gap: 8px;
        min-height: var(--tr-touch-button-height);
        height: var(--tr-touch-button-height);
        padding: 0 14px;
        font-size: 14px;
    }

    /* Keep the 42px visual button compact but preserve a 48px hit target. */
    :global(html[data-tr-input='touch']) .tr-btn::after {
        content: '';
        position: absolute;
        inset: -3px;
    }

    :global(html[data-tr-input='touch']) .tr-btn--sm {
        min-height: var(--tr-touch-button-height-sm);
        height: var(--tr-touch-button-height-sm);
        padding: 0 11px;
        font-size: 13px;
    }

    :global(html[data-tr-input='touch']) .tr-btn--sm::after {
        inset: -4px;
    }

    :global(html[data-tr-input='touch']) .tr-btn--lg {
        min-height: var(--tr-touch-button-height-lg);
        height: var(--tr-touch-button-height-lg);
        padding: 0 18px;
        font-size: 15px;
    }

    :global(html[data-tr-input='touch']) .tr-btn--lg::after {
        inset: -2px;
    }

</style>
