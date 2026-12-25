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
        border: 1px solid var(--tr-line);
        border-radius: var(--tr-radius-sm);
        background: var(--tr-bg-elevated);
        box-shadow: var(--tr-shadow-2);
        color: var(--tr-ink-2);
        font-size: 12.5px;
    }
</style>
