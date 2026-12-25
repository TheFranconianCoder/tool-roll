<script lang="ts">
    import type { Snippet } from 'svelte';

    interface Props {
        text: string;
        placement?: 'top' | 'bottom';
        children: Snippet;
    }

    interface TooltipPosition {
        left: number;
        top: number;
        side: 'top' | 'bottom';
    }

    let { text, placement = 'top', children }: Props = $props();
    let visible = $state(false);
    let anchor: HTMLSpanElement | undefined = $state();
    let tooltip: HTMLSpanElement | undefined = $state();
    let position = $state<TooltipPosition | null>(null);

    function update(): void {
        if (!anchor || !tooltip) return;
        const rect = anchor.getBoundingClientRect();
        const width = tooltip.offsetWidth;
        const height = tooltip.offsetHeight;
        const margin = 8;
        const gap = 6;
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        let side = placement;

        if (
            side === 'top' &&
            rect.top - gap - height < margin &&
            rect.bottom + gap + height + margin <= viewportHeight
        ) {
            side = 'bottom';
        } else if (
            side === 'bottom' &&
            rect.bottom + gap + height > viewportHeight - margin &&
            rect.top - gap - height >= margin
        ) {
            side = 'top';
        }

        const center = rect.left + rect.width / 2;
        const left = Math.max(margin, Math.min(center - width / 2, viewportWidth - width - margin));
        const top = side === 'bottom' ? rect.bottom + gap : rect.top - gap - height;
        position = { left, top, side };
    }

    function show(): void {
        update();
        visible = true;
    }

    function hide(): void {
        visible = false;
    }

    // Portalling the fixed layer to <body> keeps it above the app's own
    // stacking contexts (sticky page headers, top bars, clipped panels).
    $effect(() => {
        const element = tooltip;
        if (!element) return;
        document.body.appendChild(element);
        return () => {
            element.remove();
        };
    });

    $effect(() => {
        if (!visible) return;
        const onViewport = (): void => update();
        window.addEventListener('resize', onViewport);
        window.addEventListener('scroll', onViewport, true);
        return () => {
            window.removeEventListener('resize', onViewport);
            window.removeEventListener('scroll', onViewport, true);
        };
    });
</script>

<span
    class="tr-tooltip-anchor"
    role="group"
    bind:this={anchor}
    onmouseenter={show}
    onmouseleave={hide}
    onfocusin={show}
    onfocusout={hide}
>
    {@render children()}
    <span
        class={`tr-tooltip ${visible ? 'is-visible' : ''}`}
        role="tooltip"
        bind:this={tooltip}
        style={`left: ${position?.left ?? 0}px; top: ${position?.top ?? 0}px`}
    >{text}</span>
</span>

<style>
    .tr-tooltip-anchor {
        display: inline-flex;
        align-items: center;
    }

    .tr-tooltip {
        position: fixed;
        z-index: 100;
        width: max-content;
        max-width: min(260px, calc(100vw - 16px));
        padding: 3px 6px;
        border: 1px solid var(--tr-tooltip-border);
        border-radius: var(--tr-radius-sm);
        background: var(--tr-tooltip-bg);
        box-shadow: var(--tr-shadow-1);
        color: var(--tr-tooltip-ink);
        font-size: 11px;
        font-weight: 450;
        line-height: 1.25;
        white-space: normal;
        text-align: left;
        overflow-wrap: anywhere;
        pointer-events: none;
        opacity: 0;
        visibility: hidden;
        transition:
            opacity 0.12s var(--tr-ease),
            visibility 0.12s;
    }

    .tr-tooltip.is-visible {
        opacity: 1;
        visibility: visible;
    }

    @media (prefers-reduced-motion: reduce) {
        .tr-tooltip {
            transition: none;
        }
    }
</style>
