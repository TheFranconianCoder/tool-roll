<script lang="ts">
    import type { Snippet } from 'svelte';

    interface Props {
        title: string;
        eyebrow?: string;
        description?: string;
        actions?: Snippet;
        meta?: Snippet;
    }

    let { title, eyebrow, description, actions, meta }: Props = $props();
</script>

<header class="tr-page-header">
    <div class="tr-page-header__main">
        {#if eyebrow}<div class="tr-page-header__eyebrow">{eyebrow}</div>{/if}
        <h1>{title}</h1>
        {#if description}<p class="tr-page-header__description">{description}</p>{/if}
        {#if meta}<div class="tr-page-header__meta">{@render meta()}</div>{/if}
    </div>
    {#if actions}<div class="tr-page-header__actions">{@render actions()}</div>{/if}
</header>

<style>
    .tr-page-header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 16px;
        flex-wrap: wrap;
        min-width: 0;
    }

    .tr-page-header__main {
        min-width: 0;
    }

    .tr-page-header__eyebrow {
        display: flex;
        align-items: center;
        gap: 6px;
        min-height: 1.55em;
        margin-bottom: 5px;
        color: var(--tr-accent);
        font-size: 10.5px;
        font-weight: 650;
        letter-spacing: 0.1em;
        text-transform: uppercase;
    }

    .tr-page-header__eyebrow::before {
        content: '';
        flex: none;
        width: 5px;
        height: 5px;
        border-radius: 50%;
        background: var(--tr-accent);
    }

    .tr-page-header h1 {
        margin: 0;
        color: var(--tr-ink);
        font-size: clamp(22px, 3.4vw, 30px);
        font-weight: 700;
        letter-spacing: -0.025em;
        line-height: 1.15;
    }

    .tr-page-header__description {
        max-width: 62ch;
        margin: 7px 0 0;
        color: var(--tr-muted);
        font-size: 13px;
        line-height: 1.6;
    }

    .tr-page-header__meta {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 10px;
    }

    .tr-page-header__actions {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
        flex: none;
    }
</style>
