<script lang="ts">
    import type { Snippet } from 'svelte';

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
</script>

<section class="tr-card tr-card--{padding} {className}">
    {#if title || description || actions}
        <header class="tr-card__head">
            <div class="tr-card__heading">
                {#if title}<h2 class="tr-card__title">{title}</h2>{/if}
                {#if description}<p class="tr-card__description">{description}</p>{/if}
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
        align-items: flex-start;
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
        min-width: 0;
    }

    .tr-card__title {
        margin: 0;
        color: var(--tr-ink);
        font-size: 13px;
        font-weight: 650;
        letter-spacing: -0.01em;
    }

    .tr-card__description {
        margin: 3px 0 0;
        color: var(--tr-muted);
        font-size: 12px;
        line-height: 1.5;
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
</style>
