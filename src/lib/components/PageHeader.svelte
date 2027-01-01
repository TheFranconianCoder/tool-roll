<script lang="ts">
    import type { Snippet } from 'svelte';

    import IconButton from './IconButton.svelte';
    import Tooltip from './Tooltip.svelte';
    import { stickyFade } from '../sticky';

    interface Props {
        title: string;
        eyebrow?: string;
        description?: string;
        actions?: Snippet;
        meta?: Snippet;
        sticky?: boolean;
    }

    let { title, eyebrow, description, actions, meta, sticky = true }: Props = $props();
</script>

<header class={`tr-page-header ${sticky ? 'tr-sticky-fade' : ''}`} {@attach stickyFade}>
    <div class="tr-page-header__main">
        {#if eyebrow}
            <div class="tr-page-header__eyebrow">{eyebrow}</div>
        {/if}
        <h1>{title}</h1>
        {#if meta}<div class="tr-page-header__meta">{@render meta()}</div>{/if}
    </div>
    {#if description || actions}
        <div class="tr-page-header__actions">
            {#if description}
                <Tooltip text={description}>
                    <IconButton
                        icon="info"
                        label={`About this page: ${description}`}
                        variant="ghost"
                        size="sm"
                    />
                </Tooltip>
            {/if}
            {@render actions?.()}
        </div>
    {/if}
</header>

<style>
    .tr-page-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        flex-wrap: wrap;
        min-width: 0;
    }

    .tr-page-header.tr-sticky-fade {
        position: sticky;
        top: -7px;
        z-index: 8;
        margin: -7px 0 10px;
        padding: 0 0 10px;
        background: transparent;
        --tr-sticky-bg: var(--tr-bg);
        --tr-sticky-fade-height: 10px;
    }

    .tr-page-header.tr-sticky-fade::before {
        top: calc(-1 * max(0px, var(--tr-app-main-padding-top, 0px) - 7px));
    }

    .tr-page-header__main {
        min-width: 0;
    }

    .tr-page-header__eyebrow {
        display: flex;
        align-items: center;
        gap: 6px;
        min-height: 1.55em;
        margin-bottom: 4px;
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
        font-size: clamp(19px, 2vw, 22px);
        font-weight: 650;
        letter-spacing: -0.02em;
        line-height: 1.2;
    }

    .tr-page-header__meta {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 8px;
    }

    .tr-page-header__actions {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
        flex: none;
    }

    :global(html[data-tr-input='touch']) .tr-page-header {
        gap: 12px;
    }

    :global(html[data-tr-input='touch']) .tr-page-header__eyebrow {
        margin-bottom: 6px;
        font-size: 12px;
    }

    :global(html[data-tr-input='touch']) .tr-page-header h1 {
        font-size: clamp(22px, 5vw, 26px);
    }

    :global(html[data-tr-input='touch']) .tr-page-header__actions {
        gap: 10px;
    }

</style>
