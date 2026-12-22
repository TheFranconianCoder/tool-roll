<script lang="ts">
    import { onMount, type Snippet } from 'svelte';

    import { trackWindowControls } from '../windowControls';

    interface Props {
        sidebar?: Snippet;
        topbar?: Snippet;
        sidebarWidth?: string;
        height?: string;
        padding?: 'none' | 'sm' | 'md';
        sidebarLabel?: string;
        class?: string;
        children: Snippet;
    }

    let {
        sidebar,
        topbar,
        sidebarWidth = '248px',
        height,
        padding = 'md',
        sidebarLabel = 'Sidebar',
        class: className = '',
        children,
    }: Props = $props();

    onMount(trackWindowControls);
</script>

<div
    class={`tr-app-layout ${sidebar ? 'tr-app-layout--has-sidebar' : ''} ${topbar ? 'tr-app-layout--has-topbar' : ''} ${className}`}
    style={`--tr-app-sidebar-width: ${sidebarWidth}${height ? `; height: ${height}` : ''}`}
>
    {#if sidebar}
        <aside class="tr-app-layout__sidebar" aria-label={sidebarLabel}>
            {@render sidebar()}
        </aside>
    {/if}
    <div class="tr-app-layout__frame">
        {#if topbar}
            <header class="tr-app-layout__topbar">{@render topbar()}</header>
        {/if}
        <div class="tr-app-layout__panel">
            <main class={`tr-app-layout__main tr-app-layout__main--${padding}`}>
                {@render children()}
            </main>
        </div>
    </div>
</div>

<style>
    .tr-app-layout {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        width: 100%;
        height: 100vh;
        height: 100dvh;
        min-width: 0;
        min-height: 0;
        overflow: hidden;
        background: var(--tr-bg-sidebar);
        color: var(--tr-ink);
    }

    .tr-app-layout--has-sidebar {
        grid-template-columns: var(--tr-app-sidebar-width, 248px) minmax(0, 1fr);
    }

    .tr-app-layout__sidebar {
        display: flex;
        flex-direction: column;
        min-width: 0;
        min-height: 0;
        padding: 8px 12px;
        overflow-y: auto;
        overscroll-behavior: contain;
    }

    .tr-app-layout__frame {
        display: flex;
        flex-direction: column;
        gap: 4px;
        min-width: 0;
        min-height: 0;
        padding: 4px;
    }

    .tr-app-layout__panel {
        display: flex;
        flex: 1;
        flex-direction: column;
        min-width: 0;
        min-height: 0;
        overflow: hidden;
        border: 1px solid color-mix(in srgb, var(--tr-line) 55%, transparent);
        border-radius: var(--tr-radius-xl);
        background: var(--tr-bg);
        box-shadow: var(--tr-shadow-1);
    }

    .tr-app-layout__topbar {
        display: flex;
        flex: none;
        align-items: center;
        gap: 10px;
        padding: 4px 10px;
    }

    :global(html[data-wco='1'] .tr-app-layout__topbar) {
        min-height: env(titlebar-area-height, 40px);
        padding-top: 0;
        padding-bottom: 0;
        padding-right: calc(
            10px + 100vw - env(titlebar-area-x, 0px) - env(titlebar-area-width, 100vw)
        );
        user-select: none;
        -webkit-app-region: drag;
    }

    :global(html[data-wco='1'] .tr-app-layout--has-sidebar .tr-app-layout__sidebar) {
        padding-left: calc(12px + env(titlebar-area-x, 0px));
    }

    :global(
        html[data-wco='1'] .tr-app-layout:not(.tr-app-layout--has-sidebar) .tr-app-layout__topbar
    ) {
        padding-left: calc(10px + env(titlebar-area-x, 0px));
    }

    :global(html[data-wco='1'] .tr-app-layout__topbar button),
    :global(html[data-wco='1'] .tr-app-layout__topbar a),
    :global(html[data-wco='1'] .tr-app-layout__topbar input),
    :global(html[data-wco='1'] .tr-app-layout__topbar textarea),
    :global(html[data-wco='1'] .tr-app-layout__topbar select),
    :global(html[data-wco='1'] .tr-app-layout__topbar [role='button']),
    :global(html[data-wco='1'] .tr-app-layout__topbar [contenteditable='true']) {
        -webkit-app-region: no-drag;
    }

    .tr-app-layout__main {
        flex: 1 1 auto;
        min-width: 0;
        min-height: 0;
        overflow: auto;
        overscroll-behavior: contain;
        scrollbar-gutter: stable;
    }

    .tr-app-layout__main--none {
        padding: 0;
    }

    .tr-app-layout__main--sm {
        padding: 14px 16px;
    }

    .tr-app-layout__main--md {
        padding: 22px 24px;
    }

    @media (max-width: 720px) {
        .tr-app-layout--has-sidebar {
            grid-template-columns: minmax(0, 1fr);
            grid-template-rows: auto minmax(0, 1fr);
        }

        .tr-app-layout__sidebar {
            max-height: 34dvh;
            padding: 8px 12px;
        }

        .tr-app-layout--has-sidebar .tr-app-layout__frame {
            padding: 0 4px 4px;
        }

        .tr-app-layout__main--md {
            padding: 16px;
        }
    }
</style>
