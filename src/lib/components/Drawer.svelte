<script lang="ts">
    import { tick, type Snippet } from 'svelte';

    import IconButton from './IconButton.svelte';
    import { trapModalFocus } from '../focusTrap';
    import { dismissTooltips } from '../tooltipEvents';

    interface Props {
        open: boolean;
        title?: string;
        description?: string;
        side?: 'left' | 'right';
        width?: string;
        onClose: () => void;
        children?: Snippet;
        footer?: Snippet;
    }

    let {
        open,
        title,
        description,
        side = 'right',
        width = '420px',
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
        return () => {
            dismissTooltips();
            window.removeEventListener('keydown', onKey);
        };
    });
</script>

{#if open}
    <div class="tr-drawer-overlay">
        <button
            class="tr-drawer-overlay__bg"
            type="button"
            aria-label="Close drawer"
            onclick={onClose}
></button>
        <div
            class={`tr-drawer tr-drawer--${side}`}
            bind:this={panel}
            role="dialog"
            aria-modal="true"
            aria-label={title ?? 'Drawer'}
            tabindex="-1"
            style:width={`min(${width}, calc(100vw - 32px))`}
>
            {#if title || description}
                <header class="tr-drawer__head">
                    <div class="tr-drawer__heading">
                        {#if title}<h2>{title}</h2>{/if}
                        {#if description}<p>{description}</p>{/if}
                    </div>
                    <IconButton icon="close" label="Close drawer" size="sm" onclick={onClose} />
                </header>
            {/if}
            <div class="tr-drawer__body">
                {#if children}{@render children()}{/if}
            </div>
            {#if footer}<footer class="tr-drawer__foot">{@render footer()}</footer>{/if}
        </div>
    </div>
{/if}

<style>
    .tr-drawer-overlay {
        position: fixed;
        z-index: 55;
        inset: var(--tr-window-chrome-height, 0px) 0 0 0;
    }

    .tr-drawer-overlay__bg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        border: 0;
        background: rgb(0 0 0 / 38%);
        backdrop-filter: blur(3px);
    }

    .tr-drawer {
        position: absolute;
        top: 0;
        bottom: 0;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        min-width: 0;
        max-width: calc(100vw - 32px);
        border: 1px solid var(--tr-line);
        background: var(--tr-bg-elevated);
        box-shadow: var(--tr-shadow-pop);
        color: var(--tr-ink-2);
        outline: none;
    }

    .tr-drawer--right {
        right: 0;
        border-right: 0;
        animation: tr-drawer-in-right 0.18s var(--tr-ease);
    }

    .tr-drawer--left {
        left: 0;
        border-left: 0;
        animation: tr-drawer-in-left 0.18s var(--tr-ease);
    }

    .tr-drawer__head {
        position: relative;
        display: flex;
        align-items: flex-start;
        gap: 12px;
        padding: 18px 42px 12px 20px;
        border-bottom: 1px solid var(--tr-line);
    }

    .tr-drawer__head :global(.tr-icon-btn) {
        position: absolute;
        top: 8px;
        right: 8px;
    }

    .tr-drawer__heading {
        flex: 1;
        min-width: 0;
    }

    .tr-drawer__head h2 {
        margin: 0;
        color: var(--tr-ink);
        font-size: 16px;
        font-weight: 650;
        letter-spacing: -0.015em;
    }

    .tr-drawer__head p {
        margin: 4px 0 0;
        color: var(--tr-muted);
        font-size: 12.5px;
        line-height: 1.55;
    }

    .tr-drawer__body {
        flex: 1;
        min-width: 0;
        min-height: 0;
        overflow-y: auto;
        padding: 16px 20px 20px;
        font-size: 13px;
        line-height: 1.6;
    }

    .tr-drawer__foot {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 7px;
        padding: 12px 20px;
        border-top: 1px solid var(--tr-line);
    }

    @keyframes tr-drawer-in-right {
        from {
            opacity: 0;
        }
    }

    @keyframes tr-drawer-in-left {
        from {
            opacity: 0;
        }
    }

    @keyframes tr-drawer-sheet-in {
        from {
            opacity: 0;
            transform: translateY(18px);
        }
    }

    :global(html[data-tr-input='touch']) .tr-drawer__head {
        padding: 18px 62px 12px 20px;
    }

    :global(html[data-tr-input='touch']) .tr-drawer__head :global(.tr-icon-btn) {
        top: 6px;
        right: 6px;
    }

    :global(html[data-tr-input='touch']) .tr-drawer__head h2 {
        font-size: 18px;
    }

    :global(html[data-tr-input='touch']) .tr-drawer__head p {
        font-size: 13.5px;
    }

    :global(html[data-tr-input='touch']) .tr-drawer__body {
        padding: 16px 20px 20px;
        font-size: 15px;
    }

    :global(html[data-tr-input='touch']) .tr-drawer__foot {
        flex-wrap: wrap;
        gap: 8px;
        padding: 12px 16px;
    }

    :global(html[data-tr-input='touch']) .tr-drawer__foot :global(.tr-btn) {
        flex: 1 1 auto;
        justify-content: center;
    }

    :global(html[data-tr-form='phone']) .tr-drawer-overlay {
        display: flex;
        align-items: flex-end;
        bottom: var(--tr-keyboard-inset, 0px);
    }

    :global(html[data-tr-form='phone']) .tr-drawer {
        position: relative;
        top: auto;
        right: auto;
        bottom: auto;
        left: auto;
        width: 100% !important;
        max-width: 100%;
        max-height: calc(100dvh - var(--tr-window-chrome-height, 0px) - 8px);
        padding-bottom: env(safe-area-inset-bottom, 0px);
        border: 0;
        border-radius: var(--tr-touch-sheet-radius) var(--tr-touch-sheet-radius) 0 0;
        animation: tr-drawer-sheet-in 0.2s var(--tr-ease);
    }

    @media (prefers-reduced-motion: reduce) {
        .tr-drawer,
        :global(html[data-tr-form='phone']) .tr-drawer {
            animation: none;
        }
    }
</style>
