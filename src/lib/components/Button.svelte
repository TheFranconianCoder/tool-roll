<script lang="ts">
    import type { Snippet } from 'svelte';

    import Spinner from './Spinner.svelte';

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
    {#if loading}
        <Spinner size={size === 'lg' ? 16 : size === 'sm' ? 13 : 14} label="Working" />
    {:else if icon}
        <span class="tr-btn__icon">{@render icon()}</span>
    {/if}
    {#if children}{@render children()}{/if}
</button>

<style>
    .tr-btn {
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

    .tr-btn:hover:not(:disabled) {
        background: var(--tr-bg-hover);
        color: var(--tr-ink);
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

    .tr-btn--primary:hover:not(:disabled) {
        background: var(--tr-accent-hover);
        color: var(--tr-accent-ink);
    }

    .tr-btn--secondary {
        background: var(--tr-bg-elevated);
        border-color: var(--tr-line-strong);
        color: var(--tr-ink-2);
    }

    .tr-btn--secondary:hover:not(:disabled) {
        background: var(--tr-bg-hover);
        border-color: var(--tr-faint);
        color: var(--tr-ink);
    }

    .tr-btn--ghost {
        color: var(--tr-muted);
    }

    .tr-btn--ghost:hover:not(:disabled) {
        background: var(--tr-bg-hover);
        color: var(--tr-ink);
    }

    .tr-btn--danger {
        background: var(--tr-danger-soft);
        color: var(--tr-danger);
    }

    .tr-btn--danger:hover:not(:disabled) {
        background: var(--tr-danger);
        color: #fff;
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

    .tr-btn__icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
    }

</style>
