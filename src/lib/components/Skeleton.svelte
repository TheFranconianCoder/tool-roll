<script lang="ts">
    interface Props {
        width?: string;
        height?: string;
        radius?: string;
        circle?: boolean;
        class?: string;
    }

    let {
        width = '100%',
        height = '12px',
        radius = 'var(--tr-radius-sm)',
        circle = false,
        class: className = '',
    }: Props = $props();
</script>

<span
    class={`tr-skeleton ${circle ? 'is-circle' : ''} ${className}`}
    style:width={circle ? height : width}
    style:height={height}
    style:border-radius={circle ? '50%' : radius}
    aria-hidden="true"
></span>

<style>
    .tr-skeleton {
        display: block;
        flex: none;
        background: linear-gradient(
            90deg,
            var(--tr-bg-muted) 0%,
            var(--tr-bg-hover) 45%,
            var(--tr-bg-muted) 100%
        );
        background-size: 200% 100%;
        animation: tr-skeleton-shimmer 1.4s var(--tr-ease) infinite;
    }

    @keyframes tr-skeleton-shimmer {
        from {
            background-position: 200% 0;
        }
        to {
            background-position: -200% 0;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .tr-skeleton {
            animation: none;
        }
    }
</style>
