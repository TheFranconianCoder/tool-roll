<script module lang="ts">
    let scrollLockCount = 0;

    function lockDocumentScroll(): () => void {
        scrollLockCount += 1;
        if (scrollLockCount === 1) {
            document.documentElement.classList.add('tr-scroll-lock');
        }
        let released = false;
        return () => {
            if (released) return;
            released = true;
            scrollLockCount = Math.max(0, scrollLockCount - 1);
            if (scrollLockCount === 0) {
                document.documentElement.classList.remove('tr-scroll-lock');
            }
        };
    }
</script>

<script lang="ts">
    import { tick, type Snippet } from 'svelte';

    import IconButton from './IconButton.svelte';
    import { trapModalFocus } from '../focusTrap';
    import { dismissTooltips } from '../tooltipEvents';

    interface Props {
        open: boolean;
        title?: string;
        description?: string;
        width?: string;
        onClose: () => void;
        children?: Snippet;
        footer?: Snippet;
    }

    let {
        open,
        title,
        description,
        width = '460px',
        onClose,
        children,
        footer,
    }: Props = $props();

    let panel: HTMLDivElement | undefined = $state();

    $effect(() => {
        if (!open) return;
        dismissTooltips();
        void tick().then(() => panel?.focus());

        const onKey = (event: KeyboardEvent): void => {
            if (!open) return;
            if (event.key === 'Escape') {
                event.preventDefault();
                onClose();
                return;
            }
            if (event.key !== 'Tab' || !panel) return;
            trapModalFocus(panel, event);
        };

        window.addEventListener('keydown', onKey);

        const releaseScrollLock = lockDocumentScroll();
        const isVerticalScrollContainer = (element: HTMLElement): boolean => {
            const style = window.getComputedStyle(element);
            return (
                (style.overflowY === 'auto' ||
                    style.overflowY === 'scroll' ||
                    style.overflowY === 'overlay') &&
                element.scrollHeight > element.clientHeight
            );
        };
        const canScrollVertically = (element: HTMLElement, deltaY: number): boolean => {
            if (!isVerticalScrollContainer(element)) return false;
            if (deltaY < 0) return element.scrollTop > 0;

            return element.scrollTop + element.clientHeight < element.scrollHeight - 1;
        };
        const onWheel = (event: WheelEvent): void => {
            const target = event.target;
            if (!(target instanceof Element)) {
                event.preventDefault();
                return;
            }
            const body = target.closest('.tr-dialog__body');
            if (!(body instanceof HTMLElement)) {
                event.preventDefault();
                return;
            }
            if (event.deltaY === 0) return;
            // Allow wheel scrolling in nested scroll containers inside the dialog
            // body before checking the body itself. Preventing default solely at
            // the body boundary blocks inner scroll areas while the body is at
            // that boundary.
            for (let node: Element | null = target; node && node !== body; node = node.parentElement) {
                if (node instanceof HTMLElement && canScrollVertically(node, event.deltaY)) {
                    return;
                }
            }
            if (!canScrollVertically(body, event.deltaY)) event.preventDefault();
        };
        const onTouchMove = (event: TouchEvent): void => {
            const target = event.target;
            if (!(target instanceof Element) || !target.closest('.tr-dialog__body')) {
                if (event.cancelable) event.preventDefault();
            }
        };
        window.addEventListener('wheel', onWheel, { capture: true, passive: false });
        window.addEventListener('touchmove', onTouchMove, { capture: true, passive: false });

        return () => {
            dismissTooltips();
            window.removeEventListener('keydown', onKey);
            window.removeEventListener('wheel', onWheel, { capture: true });
            window.removeEventListener('touchmove', onTouchMove, { capture: true });
            releaseScrollLock();
        };
    });
</script>

{#if open}
    <div class="tr-overlay">
        <button class="tr-overlay__bg" type="button" aria-label="Close dialog" onclick={onClose}></button>
        <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
        <div
            class="tr-dialog"
            bind:this={panel}
            role="dialog"
            aria-modal="true"
            aria-label={title ?? 'Dialog'}
            tabindex="-1"
            style:width={`min(${width}, calc(100vw - 32px))`}
>
            {#if title || description}
                <header class="tr-dialog__head">
                    <div class="tr-dialog__heading">
                        {#if title}<h2>{title}</h2>{/if}
                        {#if description}<p>{description}</p>{/if}
                    </div>
                    <IconButton icon="close" label="Close" size="sm" onclick={onClose} />
                </header>
            {/if}
            <div class="tr-dialog__body">
                {#if children}{@render children()}{/if}
            </div>
            {#if footer}<footer class="tr-dialog__foot">{@render footer()}</footer>{/if}
        </div>
    </div>
{/if}

<style>
    .tr-overlay {
        position: fixed;
        z-index: 60;
        inset: var(--tr-window-chrome-height, 0px) 0 0 0;
        display: grid;
        place-items: center;
        min-width: 0;
        padding: 16px;
        overscroll-behavior: contain;
    }

    .tr-overlay__bg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        border: 0;
        background: rgb(0 0 0 / 38%);
        backdrop-filter: blur(3px);
    }

    .tr-dialog {
        position: relative;
        z-index: 1;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        min-width: 0;
        max-width: 100%;
        max-height: calc(100dvh - var(--tr-window-chrome-height, 0px) - 40px);
        border: 1px solid var(--tr-line);
        border-radius: var(--tr-radius);
        background: var(--tr-bg-elevated);
        box-shadow: var(--tr-shadow-pop);
        outline: none;
        animation: tr-dialog-in 0.17s var(--tr-ease);
    }

    .tr-dialog__head {
        position: relative;
        display: flex;
        align-items: flex-start;
        gap: 12px;
        padding: 17px 42px 10px 19px;
    }

    .tr-dialog__head :global(.tr-icon-btn) {
        position: absolute;
        top: 8px;
        right: 8px;
    }

    .tr-dialog__heading {
        min-width: 0;
        flex: 1;
    }

    .tr-dialog__head h2 {
        margin: 0;
        color: var(--tr-ink);
        font-size: 16px;
        font-weight: 650;
        letter-spacing: -0.015em;
    }

    .tr-dialog__head p {
        margin: 4px 0 0;
        color: var(--tr-muted);
        font-size: 12.5px;
        line-height: 1.55;
    }

    .tr-dialog__body {
        min-width: 0;
        min-height: 0;
        overflow: auto;
        overscroll-behavior: contain;
        padding: 4px 19px 18px;
        color: var(--tr-ink-2);
        font-size: 13.5px;
        line-height: 1.6;
    }

    .tr-dialog__foot {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 7px;
        padding: 12px 17px;
        border-top: 1px solid var(--tr-line);
    }

    @keyframes tr-dialog-in {
        from {
            opacity: 0;
        }
    }

    @keyframes tr-dialog-sheet-in {
        from {
            opacity: 0;
            transform: translateY(18px);
        }
    }

    :global(html[data-tr-input='touch']) .tr-dialog__head {
        padding: 18px 62px 12px 20px;
    }

    :global(html[data-tr-input='touch']) .tr-dialog__head :global(.tr-icon-btn) {
        top: 6px;
        right: 6px;
    }

    :global(html[data-tr-input='touch']) .tr-dialog__head h2 {
        font-size: 18px;
    }

    :global(html[data-tr-input='touch']) .tr-dialog__head p {
        font-size: 13.5px;
    }

    :global(html[data-tr-input='touch']) .tr-dialog__body {
        padding: 6px 20px 20px;
        font-size: 15px;
    }

    :global(html[data-tr-input='touch']) .tr-dialog__foot {
        flex-wrap: wrap;
        gap: 8px;
        padding: 12px 16px;
    }

    :global(html[data-tr-input='touch']) .tr-dialog__foot :global(.tr-btn) {
        flex: 1 1 auto;
        justify-content: center;
    }

    :global(html[data-tr-form='phone']) .tr-overlay {
        place-items: end stretch;
        bottom: var(--tr-keyboard-inset, 0px);
        padding: 0;
    }

    :global(html[data-tr-form='phone']) .tr-dialog {
        width: 100% !important;
        max-width: 100%;
        max-height: calc(100dvh - var(--tr-window-chrome-height, 0px) - 8px);
        padding-bottom: env(safe-area-inset-bottom, 0px);
        border-right: 0;
        border-bottom: 0;
        border-left: 0;
        border-radius: var(--tr-touch-sheet-radius) var(--tr-touch-sheet-radius) 0 0;
        animation: tr-dialog-sheet-in 0.2s var(--tr-ease);
    }

    @media (prefers-reduced-motion: reduce) {
        .tr-dialog,
        :global(html[data-tr-form='phone']) .tr-dialog {
            animation: none;
        }
    }
</style>
