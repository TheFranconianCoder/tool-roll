<script lang="ts">
    import type { Snippet } from 'svelte';

    import { inputProfile } from '../input.svelte';
    import { onDismissTooltips } from '../tooltipEvents';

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

    let suppressHover = false;
    let longPressTimer: ReturnType<typeof setTimeout> | undefined;
    let longPressStart: { x: number; y: number } | null = null;

    function clearLongPress(): void {
        if (longPressTimer !== undefined) {
            clearTimeout(longPressTimer);
            longPressTimer = undefined;
        }
        longPressStart = null;
    }

    function show(): void {
        if (!text.trim()) return;
        update();
        visible = true;
    }

    function hide(): void {
        clearLongPress();
        visible = false;
    }

    function onMouseEnter(): void {
        if (suppressHover || !inputProfile.hover) return;
        show();
    }

    // Touch has no hover. A long press reveals the same hint and keeps it
    // visible until the next pointerdown, Escape or overlay dismissal.
    function onPointerDown(event: PointerEvent): void {
        if (event.pointerType !== 'touch') return;
        clearLongPress();
        longPressStart = { x: event.clientX, y: event.clientY };
        longPressTimer = setTimeout(() => {
            longPressTimer = undefined;
            if (!longPressStart) return;
            show();
        }, 450);
    }

    function onPointerMove(event: PointerEvent): void {
        if (event.pointerType !== 'touch' || !longPressStart) return;
        if (Math.hypot(event.clientX - longPressStart.x, event.clientY - longPressStart.y) > 10) {
            clearLongPress();
        }
    }

    function onPointerEnd(): void {
        clearLongPress();
    }

    function onFocusIn(event: FocusEvent): void {
        const target = event.target;
        if (!(target instanceof Element) || !target.matches(':focus-visible')) return;
        show();
    }

    function onAnchorPointerMove(): void {
        if (!suppressHover || !inputProfile.hover) return;
        suppressHover = false;
        show();
    }

    // Pointer activation, Escape and overlay open/close dismiss the hint
    // immediately. Hover stays suppressed until the pointer really moves so a
    // modal closing under a stationary cursor cannot reveal the trigger hint.
    $effect(() => {
        const onKeydown = (event: KeyboardEvent): void => {
            if (event.key === 'Escape') hide();
        };
        const onPointerMove = (): void => {
            suppressHover = false;
        };
        const offDismiss = onDismissTooltips(() => {
            suppressHover = true;
            hide();
        });
        window.addEventListener('pointerdown', hide, true);
        window.addEventListener('click', hide, true);
        window.addEventListener('keydown', onKeydown);
        window.addEventListener('pointermove', onPointerMove, { passive: true });
        return () => {
            offDismiss();
            window.removeEventListener('pointerdown', hide, true);
            window.removeEventListener('click', hide, true);
            window.removeEventListener('keydown', onKeydown);
            window.removeEventListener('pointermove', onPointerMove);
        };
    });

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
    onmouseenter={onMouseEnter}
    onmouseleave={hide}
    onpointerdown={onPointerDown}
    onpointermove={(event) => {
        onPointerMove(event);
        onAnchorPointerMove();
    }}
    onpointerup={onPointerEnd}
    onpointercancel={onPointerEnd}
    onfocusin={onFocusIn}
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

    :global(html[data-tr-input='touch']) .tr-tooltip {
        max-width: min(300px, calc(100vw - 24px));
        padding: 6px 9px;
        border-radius: var(--tr-radius);
        font-size: 13px;
        line-height: 1.35;
    }

    @media (prefers-reduced-motion: reduce) {
        .tr-tooltip {
            transition: none;
        }
    }
</style>
