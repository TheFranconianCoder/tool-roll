<script lang="ts">
    import type { LampState } from '../types';

    interface Props {
        state?: LampState;
        label: string;
        pulse?: boolean;
    }

    let { state = 'idle', label, pulse = false }: Props = $props();
</script>

<span class={`tr-lamp tr-lamp--${state} ${pulse ? 'is-pulse' : ''}`} role="img" aria-label={label}>
    <span class="tr-lamp__core"></span>
</span>

<style>
    .tr-lamp {
        --lamp: var(--tr-line-strong);
        display: inline-grid;
        flex: none;
        width: 14px;
        height: 14px;
        place-items: center;
        line-height: 0;
        vertical-align: middle;
        border-radius: 50%;
        background: color-mix(in srgb, var(--lamp) 12%, transparent);
        color: var(--lamp);
    }

    .tr-lamp__core {
        width: 6px;
        height: 6px;
        border: 1.5px solid var(--lamp);
        border-radius: 50%;
        background: var(--tr-bg-elevated);
    }

    .tr-lamp--ok {
        --lamp: var(--tr-success);
    }

    .tr-lamp--active {
        --lamp: var(--tr-success);
    }

    .tr-lamp--active .tr-lamp__core {
        background: var(--lamp);
        animation: tr-breathe 1.6s var(--tr-ease) infinite;
    }

    .tr-lamp.is-pulse .tr-lamp__core {
        animation: tr-breathe 1.6s var(--tr-ease) infinite;
    }

    .tr-lamp--info {
        --lamp: var(--tr-info);
    }

    .tr-lamp--warning {
        --lamp: var(--tr-warning);
    }

    .tr-lamp--error {
        --lamp: var(--tr-danger);
    }

    @keyframes tr-breathe {
        50% {
            opacity: 0.35;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .tr-lamp__core {
            animation: none !important;
        }
    }
</style>
