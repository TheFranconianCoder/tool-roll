<script lang="ts">
    interface Props {
        size?: number;
        label?: string;
    }

    let { size = 16, label = 'Loading' }: Props = $props();
</script>

<span class="tr-spinner" style:width={`${size}px`} style:height={`${size}px`} role="status" aria-label={label}></span>

<style>
    .tr-spinner {
        display: inline-block;
        flex: none;
        border: 2px solid color-mix(in srgb, currentColor 25%, transparent);
        border-top-color: currentColor;
        border-radius: 50%;
        animation: tr-spin 0.7s linear infinite;
    }

    @keyframes tr-spin {
        to {
            transform: rotate(360deg);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .tr-spinner {
            animation-duration: 1.8s;
        }
    }
</style>
