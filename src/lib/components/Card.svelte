<script lang="ts">
    import type { Snippet } from 'svelte';

    import Tooltip from './Tooltip.svelte';

    interface Props {
        title?: string;
        description?: string;
        actions?: Snippet;
        footer?: Snippet;
        padding?: 'none' | 'sm' | 'md';
        class?: string;
        children?: Snippet;
    }

    let {
        title,
        description,
        actions,
        footer,
        padding = 'md',
        class: className = '',
        children,
    }: Props = $props();

    let descriptionElement: HTMLSpanElement | undefined = $state();
    let descriptionTruncated = $state(false);

    function syncDescriptionTruncation(): void {
        const element = descriptionElement;
        if (!element) {
            descriptionTruncated = false;
            return;
        }

        const truncated = element.scrollWidth > element.clientWidth + 0.5;
        if (descriptionTruncated !== truncated) descriptionTruncated = truncated;
    }

    $effect(() => {
        void description;
        const element = descriptionElement;
        if (!element) {
            descriptionTruncated = false;
            return;
        }

        const observer = new ResizeObserver(() => syncDescriptionTruncation());
        observer.observe(element);
        const frame = requestAnimationFrame(() => syncDescriptionTruncation());
        if (typeof document.fonts !== 'undefined') {
            void document.fonts.ready.then(() => syncDescriptionTruncation());
        }

        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
        };
    });
</script>

<section class="tr-card tr-card--{padding} {className}">
    {#if title || description || actions}
        <header class="tr-card__head">
            <div class="tr-card__heading">
                {#if title}<h2 class="tr-card__title">{title}</h2>{/if}
                {#if description}
                    <Tooltip text={descriptionTruncated ? description : ''}>
                        <span class="tr-card__description" bind:this={descriptionElement}>
                            {description}
                        </span>
                    </Tooltip>
                {/if}
            </div>
            {#if actions}<div class="tr-card__actions">{@render actions()}</div>{/if}
        </header>
    {/if}
    {#if children}
        <div class="tr-card__body">{@render children()}</div>
    {/if}
    {#if footer}
        <footer class="tr-card__footer">{@render footer()}</footer>
    {/if}
</section>

<style>
    .tr-card {
        min-width: 0;
        border: 1px solid var(--tr-line);
        border-radius: var(--tr-radius-lg);
        background: var(--tr-bg-elevated);
        box-shadow: var(--tr-shadow-1);
        color: var(--tr-ink-2);
    }

    .tr-card__head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 12px 14px;
        border-bottom: 1px solid var(--tr-line);
    }

    .tr-card--sm .tr-card__head {
        padding: 9px 11px;
    }

    .tr-card--none .tr-card__head {
        padding: 12px 14px 0;
        border-bottom: 0;
    }

    .tr-card__heading {
        flex: 1;
        min-width: 0;
    }

    .tr-card__title {
        margin: 0;
        color: var(--tr-ink);
        font-size: 13px;
        font-weight: 650;
        letter-spacing: -0.01em;
    }

    .tr-card__heading :global(.tr-tooltip-anchor) {
        display: flex;
        width: 100%;
        max-width: 100%;
    }

    .tr-card__description {
        display: block;
        width: 100%;
        min-width: 0;
        margin-top: 3px;
        color: var(--tr-muted);
        font-size: 12px;
        line-height: 1.5;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .tr-card__actions {
        display: flex;
        flex: none;
        align-items: center;
        gap: 6px;
    }

    .tr-card__body {
        --tr-stat-padding: 9px 11px;
        --tr-stat-border-width: 0px;
        --tr-stat-border-color: transparent;
        --tr-stat-radius: var(--tr-radius-sm);
        --tr-stat-bg: var(--tr-bg-muted);
        padding: 14px;
    }

    .tr-card--sm .tr-card__body {
        padding: 11px;
    }

    .tr-card--none .tr-card__body {
        padding: 0;
    }

    .tr-card__footer {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 10px 14px;
        border-top: 1px solid var(--tr-line);
    }

    :global(html[data-tr-input='touch']) .tr-card__head {
        gap: 12px;
        padding: 14px 16px;
    }

    :global(html[data-tr-input='touch']) .tr-card--sm .tr-card__head {
        padding: 12px 14px;
    }

    :global(html[data-tr-input='touch']) .tr-card__title {
        font-size: 15px;
    }

    :global(html[data-tr-input='touch']) .tr-card__description {
        font-size: 13px;
    }

    :global(html[data-tr-input='touch']) .tr-card__body {
        padding: 16px;
        --tr-stat-padding: 12px 14px;
    }

    :global(html[data-tr-input='touch']) .tr-card--sm .tr-card__body {
        padding: 12px;
    }

    :global(html[data-tr-input='touch']) .tr-card__footer {
        gap: 10px;
        padding: 12px 16px;
    }

</style>
