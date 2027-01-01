<script lang="ts">
    import { tick, type Snippet } from 'svelte';

    import { computeLayerPosition, type LayerPosition } from '../floating';

    interface Props {
        id?: string;
        open: boolean;
        anchor?: HTMLElement;
        align?: 'start' | 'end' | 'center';
        matchWidth?: boolean;
        width?: number;
        minWidth?: number;
        maxHeight?: number;
        gap?: number;
        role?: string;
        ariaLabel?: string;
        class?: string;
        children?: Snippet;
    }

    let {
        id,
        open,
        anchor,
        align = 'start',
        matchWidth = false,
        width,
        minWidth,
        maxHeight = 320,
        gap = 4,
        role = 'dialog',
        ariaLabel,
        class: className = '',
        children,
    }: Props = $props();

    let position = $state<LayerPosition | null>(null);
    let panel: HTMLDivElement | undefined = $state();
    let measuredHeight: number | undefined;

    function measureContentHeight(): number | undefined {
        if (!panel) return undefined;
        const child = panel.firstElementChild;
        return Math.max(panel.scrollHeight, child?.scrollHeight ?? 0);
    }

    function update(): void {
        if (!anchor) return;
        position = computeLayerPosition(anchor.getBoundingClientRect(), {
            align,
            matchWidth,
            width,
            minWidth,
            maxHeight,
            contentHeight: measuredHeight,
            gap,
        });
    }

    $effect(() => {
        if (!open) {
            position = null;
            measuredHeight = undefined;
            return;
        }
        void tick().then(update);
        const onViewport = (): void => update();
        window.addEventListener('resize', onViewport);
        window.addEventListener('scroll', onViewport, true);
        return () => {
            window.removeEventListener('resize', onViewport);
            window.removeEventListener('scroll', onViewport, true);
        };
    });

    // Portal the fixed layer to <body> so focusing an input inside it does not
    // make the app's main scroller jump to the layer's DOM position.
    $effect(() => {
        const element = panel;
        if (!element) return;
        // Native listener runs before document-level outside-click handlers.
        const stopPointer = (event: Event): void => event.stopPropagation();
        element.addEventListener('pointerdown', stopPointer);
        document.body.appendChild(element);
        return () => {
            element.removeEventListener('pointerdown', stopPointer);
            element.remove();
        };
    });

    $effect(() => {
        if (!open || !panel) return;
        measuredHeight = measureContentHeight();
        update();
        const observer = new ResizeObserver(() => {
            const next = measureContentHeight();
            if (next !== undefined && next !== measuredHeight) {
                measuredHeight = next;
                update();
            }
        });
        observer.observe(panel);
        if (panel.firstElementChild) observer.observe(panel.firstElementChild);
        return () => observer.disconnect();
    });
</script>

{#if open && position}
    <div
        bind:this={panel}
        {id}
        class={`tr-popover ${className}`}
        {role}
        aria-label={ariaLabel}
        style:left={`${position.left}px`}
        style:width={position.width != null ? `${position.width}px` : undefined}
        style:min-width={minWidth != null ? `${minWidth}px` : undefined}
        style:max-height={`${position.maxHeight}px`}
        style:top={position.placement === 'bottom' ? `${position.offset}px` : 'auto'}
        style:bottom={position.placement === 'top' ? `${position.offset}px` : 'auto'}
>
        {@render children?.()}
    </div>
{/if}

<style>
    .tr-popover {
        position: fixed;
        z-index: 120;
        display: flex;
        flex-direction: column;
        width: max-content;
        max-width: calc(100vw - 16px);
        overflow: hidden;
        overscroll-behavior: contain;
        border: 1px solid var(--tr-line);
        border-radius: var(--tr-radius-sm);
        background: var(--tr-bg-elevated);
        box-shadow: var(--tr-shadow-2);
        color: var(--tr-ink-2);
        font-size: 12.5px;
    }

    @keyframes tr-popover-sheet-in {
        from {
            opacity: 0;
            transform: translateY(18px);
        }
    }

    /* On a touch phone every anchored layer becomes a bottom sheet. The
       inline position from computeLayerPosition is intentionally overridden:
       width and height are no longer tied to the anchor on a phone. */
    :global(html[data-tr-form='phone']) .tr-popover {
        right: 0 !important;
        bottom: var(--tr-keyboard-inset, 0px) !important;
        left: 0 !important;
        top: auto !important;
        width: 100% !important;
        min-width: 0 !important;
        max-width: none !important;
        max-height: min(
            72dvh,
            calc(100dvh - var(--tr-keyboard-inset, 0px) - var(--tr-window-chrome-height, 0px) - 24px)
        ) !important;
        padding-bottom: env(safe-area-inset-bottom, 0px);
        border-right: 0;
        border-bottom: 0;
        border-left: 0;
        border-radius: var(--tr-touch-sheet-radius) var(--tr-touch-sheet-radius) 0 0;
        box-shadow: var(--tr-shadow-pop);
        animation: tr-popover-sheet-in 0.2s var(--tr-ease);
    }

    @media (prefers-reduced-motion: reduce) {
        :global(html[data-tr-form='phone']) .tr-popover {
            animation: none;
        }
    }
</style>
