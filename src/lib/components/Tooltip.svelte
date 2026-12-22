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
        arrowX: number;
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
        const gap = 7;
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
        const arrowX = Math.min(Math.max(center - left, 12), Math.max(12, width - 12));
        position = { left, top, arrowX, side };
    }

    function show(): void {
        update();
        visible = true;
    }

    function hide(): void {
        visible = false;
    }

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
        class={`tr-tooltip ${visible ? 'is-visible' : ''} ${(position?.side ?? placement) === 'bottom' ? 'is-below' : 'is-above'}`}
        role="tooltip"
        bind:this={tooltip}
        style={`left: ${position?.left ?? 0}px; top: ${position?.top ?? 0}px; --tr-tooltip-arrow-x: ${position?.arrowX ?? 12}px`}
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
        padding: 5px 7px;
        border: 1px solid var(--tr-tooltip-border);
        border-radius: var(--tr-radius-sm);
        background: var(--tr-tooltip-bg);
        box-shadow: var(--tr-shadow-2);
        color: var(--tr-tooltip-ink);
        font-size: 11.5px;
        font-weight: 450;
        line-height: 1.4;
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

    .tr-tooltip::after {
        content: '';
        position: absolute;
        top: 100%;
        left: var(--tr-tooltip-arrow-x, 50%);
        width: 8px;
        height: 8px;
        margin-top: -5px;
        margin-left: -4px;
        border-right: 1px solid var(--tr-tooltip-border);
        border-bottom: 1px solid var(--tr-tooltip-border);
        background: var(--tr-tooltip-bg);
        transform: rotate(45deg);
    }

    .tr-tooltip.is-below::after {
        top: auto;
        bottom: 100%;
        margin-top: 0;
        margin-bottom: -5px;
        border-right: 0;
        border-bottom: 0;
        border-top: 1px solid var(--tr-tooltip-border);
        border-left: 1px solid var(--tr-tooltip-border);
    }

    @media (prefers-reduced-motion: reduce) {
        .tr-tooltip {
            transition: none;
        }
    }
</style>
