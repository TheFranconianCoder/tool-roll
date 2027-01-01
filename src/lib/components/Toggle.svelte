<script lang="ts">
    import type { Snippet } from 'svelte';

    import Icon from './Icon.svelte';
    import type { IconName } from '../icons';

    interface Props {
        pressed?: boolean;
        icon?: IconName;
        variant?: 'ghost' | 'outline';
        size?: 'sm' | 'md';
        disabled?: boolean;
        label?: string;
        ariaLabel?: string;
        class?: string;
        onclick?: (event: MouseEvent) => void;
        onchange?: (pressed: boolean) => void;
        children?: Snippet;
    }

    let {
        pressed = $bindable(false),
        icon,
        variant = 'ghost',
        size = 'md',
        disabled = false,
        label,
        ariaLabel,
        class: className = '',
        onclick,
        onchange,
        children,
    }: Props = $props();

    function handleClick(event: MouseEvent): void {
        if (disabled) return;
        pressed = !pressed;
        onchange?.(pressed);
        onclick?.(event);
    }
</script>

<button
    type="button"
    class={`tr-toggle tr-toggle--${variant} tr-toggle--${size} ${pressed ? 'is-pressed' : ''} ${className}`}
    aria-pressed={pressed}
    aria-label={ariaLabel ?? (!children ? label : undefined)}
    {disabled}
    onclick={handleClick}
>
    {#if icon}
        <span class="tr-toggle__icon" aria-hidden="true">
            <Icon name={icon} size={size === 'sm' ? 13 : 14} />
        </span>
    {/if}
    {#if children}{@render children()}{:else if label}{label}{/if}
</button>

<style>
    .tr-toggle {
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        height: 30px;
        padding: 0 9px;
        border: 1px solid transparent;
        border-radius: var(--tr-radius-sm);
        background: transparent;
        color: var(--tr-muted);
        font-family: inherit;
        font-size: 12.5px;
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

    .tr-toggle--sm {
        height: 25px;
        padding: 0 7px;
        font-size: 11.5px;
    }

    .tr-toggle--outline {
        border-color: var(--tr-line-strong);
        background: var(--tr-bg-elevated);
        color: var(--tr-ink-2);
    }

    @media (hover: hover) {
        .tr-toggle:hover:not(:disabled) {
            background: var(--tr-bg-hover);
            color: var(--tr-ink);
        }
    }

    @media (hover: hover) {
        .tr-toggle--outline:hover:not(:disabled) {
            border-color: var(--tr-faint);
        }
    }

    .tr-toggle.is-pressed {
        border-color: color-mix(in srgb, var(--tr-accent) 35%, var(--tr-line));
        background: var(--tr-accent-soft);
        color: var(--tr-accent);
    }

    .tr-toggle:focus-visible {
        outline: 2px solid var(--tr-accent);
        outline-offset: 2px;
    }

    .tr-toggle:disabled {
        opacity: 0.45;
        cursor: not-allowed;
    }

    .tr-toggle__icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
    }

    :global(html[data-tr-input='touch']) .tr-toggle {
        position: relative;
        gap: 6px;
        min-height: var(--tr-touch-button-height);
        height: var(--tr-touch-button-height);
        padding: 0 14px;
        font-size: 14px;
    }

    :global(html[data-tr-input='touch']) .tr-toggle::after {
        content: '';
        position: absolute;
        inset: -3px;
    }

    :global(html[data-tr-input='touch']) .tr-toggle--sm {
        min-height: var(--tr-touch-button-height-sm);
        height: var(--tr-touch-button-height-sm);
        padding: 0 11px;
        font-size: 13px;
    }

    :global(html[data-tr-input='touch']) .tr-toggle--sm::after {
        inset: -4px;
    }

</style>
