<script lang="ts">
    import Icon from './Icon.svelte';
    import type { IconName } from '../icons';
    import { dismissToast, toasts, type ToastTone } from '../toast.svelte';

    const iconOf = (tone: ToastTone): IconName =>
        tone === 'success' ? 'check' : tone === 'warning' ? 'warning' : tone === 'danger' ? 'error' : 'info';
</script>

<div class="tr-toasts" aria-live="polite" aria-atomic="false">
    {#each toasts.items as item (item.id)}
        <button
            type="button"
            class="tr-toast tr-toast--{item.tone}"
            aria-label="Dismiss notification"
            onclick={() => dismissToast(item.id)}
>
            <span class="tr-toast__icon"><Icon name={iconOf(item.tone)} size={14} /></span>
            <span class="tr-toast__message">{item.message}</span>
            <span class="tr-toast__close"><Icon name="close" size={12} /></span>
        </button>
    {/each}
</div>

<style>
    .tr-toasts {
        position: fixed;
        z-index: 80;
        right: 20px;
        bottom: calc(20px + env(safe-area-inset-bottom, 0px));
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 7px;
        max-width: min(440px, calc(100vw - 32px));
        pointer-events: none;
    }

    .tr-toast {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        max-width: 100%;
        padding: 9px 11px;
        border: 1px solid var(--tr-line);
        border-radius: var(--tr-radius);
        background: var(--tr-bg-elevated);
        box-shadow: var(--tr-shadow-2);
        color: var(--tr-ink-2);
        font-family: inherit;
        font-size: 12.5px;
        line-height: 20px;
        text-align: left;
        cursor: pointer;
        pointer-events: auto;
        animation: tr-toast-in 0.18s var(--tr-ease);
    }

    .tr-toast:focus-visible {
        outline: 2px solid var(--tr-accent);
        outline-offset: 2px;
    }

    .tr-toast--info .tr-toast__icon {
        color: var(--tr-accent);
    }

    .tr-toast--success {
        border-color: color-mix(in srgb, var(--tr-success) 35%, var(--tr-line));
    }

    .tr-toast--success .tr-toast__icon {
        color: var(--tr-success);
    }

    .tr-toast--warning .tr-toast__icon {
        color: var(--tr-warning);
    }

    .tr-toast--danger {
        border-color: color-mix(in srgb, var(--tr-danger) 35%, var(--tr-line));
    }

    .tr-toast--danger .tr-toast__icon {
        color: var(--tr-danger);
    }

    .tr-toast__icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        height: 20px;
    }

    .tr-toast__message {
        min-width: 0;
    }

    .tr-toast__close {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        height: 20px;
        margin-left: 4px;
        color: var(--tr-faint);
    }

    @keyframes tr-toast-in {
        from {
            opacity: 0;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .tr-toast {
            animation: none;
        }
    }

    :global(html[data-tr-input='touch']) .tr-toasts {
        right: 12px;
        bottom: calc(16px + env(safe-area-inset-bottom, 0px));
        left: 12px;
        align-items: stretch;
        gap: 8px;
        max-width: none;
    }

    :global(html[data-tr-form='phone']) .tr-toasts {
        bottom: calc(var(--tr-touch-bottom-nav-height, 60px) + env(safe-area-inset-bottom, 0px) + 12px);
    }

    :global(html[data-tr-input='touch']) .tr-toast {
        gap: 10px;
        min-height: var(--tr-touch-row-height);
        padding: 12px 14px;
        border-radius: var(--tr-radius-lg);
        font-size: 14.5px;
        line-height: 21px;
    }

    :global(html[data-tr-input='touch']) .tr-toast__icon,
    :global(html[data-tr-input='touch']) .tr-toast__close {
        height: 21px;
    }

    :global(html[data-tr-input='touch']) .tr-toast__close {
        width: 24px;
        margin-left: auto;
    }

</style>
