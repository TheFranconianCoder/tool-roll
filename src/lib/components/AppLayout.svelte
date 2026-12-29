<script lang="ts">
    import { onMount, type Snippet } from 'svelte';

    import BottomNav from './BottomNav.svelte';
    import Icon from './Icon.svelte';
    import IconButton from './IconButton.svelte';
    import Tooltip from './Tooltip.svelte';
    import { applyTheme, nextTheme, themeIcon, themeLabel, type ThemeMode } from '../theme';
    import type { NavItem } from '../types';
    import { trackWindowControls } from '../windowControls';

    interface Props {
        sidebar?: Snippet;
        topbar?: Snippet;
        /** Optional profile avatar/control rendered at the far right of the top bar. */
        profile?: Snippet;
        sidebarWidth?: string;
        sidebarCollapsedWidth?: string;
        brandIcon?: string;
        brandName?: string;
        brandSubline?: string;
        collapsible?: boolean;
        collapsed?: boolean;
        persistKey?: string;
        narrowBreakpoint?: number;
        mobileBreakpoint?: number;
        theme?: ThemeMode;
        onsettings?: () => void;
        onthemechange?: (mode: ThemeMode) => void;
        windowControls?: boolean;
        maximized?: boolean;
        onminimize?: () => void;
        onmaximize?: () => void;
        onclose?: () => void;
        scrollToTop?: boolean;
        scrollToTopThreshold?: number;
        height?: string;
        padding?: 'none' | 'sm' | 'md';
        sidebarLabel?: string;
        navItems?: NavItem[];
        activeNav?: string;
        onnavselect?: (item: NavItem) => void;
        mobileNavLabel?: string;
        class?: string;
        children: Snippet;
    }

    let {
        sidebar,
        topbar,
        profile,
        sidebarWidth = '248px',
        sidebarCollapsedWidth = '50px',
        brandIcon,
        brandName,
        brandSubline,
        collapsible = true,
        collapsed = $bindable(false),
        persistKey,
        narrowBreakpoint = 960,
        mobileBreakpoint = 640,
        theme = $bindable('auto'),
        onsettings,
        onthemechange,
        windowControls = false,
        maximized = false,
        onminimize,
        onmaximize,
        onclose,
        scrollToTop = true,
        scrollToTopThreshold = 160,
        height,
        padding = 'md',
        sidebarLabel = 'Sidebar',
        navItems,
        activeNav,
        onnavselect,
        mobileNavLabel = 'Navigation',
        class: className = '',
        children,
    }: Props = $props();

    let narrow = $state(false);
    let mobile = $state(false);
    let storedStateReady = $state(false);
    let showScrollToTop = $state(false);
    let mainElement: HTMLElement | undefined = $state();
    let rootElement: HTMLDivElement | undefined = $state();
    let topbarElement: HTMLElement | undefined = $state();
    let topbarStartElement: HTMLDivElement | undefined = $state();
    let topbarBrandElement: HTMLDivElement | undefined = $state();
    let brandTextElement: HTMLDivElement | undefined = $state();
    let brandTextFits = $state(true);
    let measuredBrandTextWidth = 0;
    let measuredBrandLabel = '';

    function readStoredCollapsed(key: string): boolean | null {
        try {
            const value = window.localStorage.getItem(key);
            if (value === '1' || value === 'true') return true;
            if (value === '0' || value === 'false') return false;
        } catch {
            // Storage can be unavailable in private or restricted webviews.
        }
        return null;
    }

    function writeStoredCollapsed(key: string, value: boolean): void {
        try {
            window.localStorage.setItem(key, value ? '1' : '0');
        } catch {
            // Persisting the UI preference is best effort.
        }
    }

    const brandIconSize = 30;
    const brandGap = 10;
    const brandMaxWidth = 228;

    const hasSidebar = $derived(Boolean(sidebar));
    const mobileNav = $derived(mobile && Boolean(navItems?.length));
    const showSidebar = $derived(hasSidebar && !mobileNav);
    const isCollapsed = $derived(showSidebar && collapsible && (collapsed || narrow));
    const hasBrand = $derived(Boolean(brandIcon || brandName || brandSubline));
    const hasBrandText = $derived(Boolean(brandName || brandSubline));
    const topbarBrandHasIcon = $derived(!showSidebar && hasBrand);
    const topbarBrandHasText = $derived((!showSidebar || isCollapsed) && hasBrandText);
    const showTopbarBrandText = $derived(topbarBrandHasText && brandTextFits);
    const showTopbarBrand = $derived(topbarBrandHasIcon || showTopbarBrandText);
    const currentThemeIcon = $derived(themeIcon(theme));
    const currentThemeLabel = $derived(themeLabel(theme));
    const sidebarToggleLabel = $derived(
        narrow
            ? 'Sidebar collapses on narrow windows'
            : isCollapsed
              ? 'Show sidebar'
              : 'Hide sidebar'
    );

    function syncTopbarBrand(): void {
        if (!topbarStartElement || !hasBrandText) return;
        const label = `${brandName ?? ''}\u0000${brandSubline ?? ''}`;
        if (label !== measuredBrandLabel) {
            measuredBrandLabel = label;
            measuredBrandTextWidth = 0;
        }
        if (brandTextElement) {
            const name = brandTextElement.querySelector<HTMLElement>(
                '.tr-app-layout__brand-name'
            );
            const sub = brandTextElement.querySelector<HTMLElement>('.tr-app-layout__brand-sub');
            measuredBrandTextWidth = Math.max(
                measuredBrandTextWidth,
                name?.scrollWidth ?? 0,
                sub?.scrollWidth ?? 0
            );
        }
        if (measuredBrandTextWidth === 0) return;

        const gap =
            Number.parseFloat(getComputedStyle(topbarStartElement).columnGap) || brandGap;
        let snippetWidth = 0;
        let snippetChildren = 0;
        for (const child of Array.from(topbarStartElement.children)) {
            if (child === topbarBrandElement) continue;
            snippetChildren++;
            const style = getComputedStyle(child);
            if (Number.parseFloat(style.flexGrow) > 0) continue;
            snippetWidth += child.getBoundingClientRect().width;
        }

        const reserved = snippetWidth + gap * snippetChildren;
        const available = topbarStartElement.clientWidth - reserved;
        const iconWidth = topbarBrandHasIcon ? brandIconSize + gap : 0;
        const textWidth = Math.min(
            measuredBrandTextWidth,
            Math.max(0, brandMaxWidth - iconWidth)
        );
        brandTextFits = available >= iconWidth + textWidth;
    }

    $effect(() => {
        topbarStartElement;
        topbarBrandElement;
        brandTextElement;
        showSidebar;
        isCollapsed;
        topbarBrandHasIcon;
        topbarBrandHasText;
        brandName;
        brandSubline;
        syncTopbarBrand();
    });

    onMount(() => {
        trackWindowControls();
        // Measure the layout's own box, not the viewport, so embedded previews
        // and narrow panes collapse at the same breakpoint as standalone windows.
        const sync = (): void => {
            const width = rootElement?.getBoundingClientRect().width ?? window.innerWidth;
            narrow = width <= narrowBreakpoint;
            mobile = width <= mobileBreakpoint;
        };
        sync();
        const observer =
            rootElement && typeof ResizeObserver !== 'undefined'
                ? new ResizeObserver(sync)
                : null;
        if (rootElement) observer?.observe(rootElement);
        const topbarObserver =
            topbarStartElement && typeof ResizeObserver !== 'undefined'
                ? new ResizeObserver(() => syncTopbarBrand())
                : null;
        if (topbarStartElement) topbarObserver?.observe(topbarStartElement);
        window.addEventListener('resize', sync, { passive: true });
        // Only the top-level shell publishes the window chrome height for
        // overlays rendered outside AppLayout. Embedded demo previews must not
        // overwrite it with their own topbar height.
        const ownsChromeHeight = Boolean(
            rootElement && topbarElement && !rootElement.parentElement?.closest('.tr-app-layout')
        );
        const syncChromeHeight = (): void => {
            if (!ownsChromeHeight || !topbarElement) return;
            const bottom = Math.round(topbarElement.getBoundingClientRect().bottom);
            document.documentElement.style.setProperty(
                '--tr-window-chrome-height',
                `${bottom}px`
            );
        };
        syncChromeHeight();
        const chromeObserver =
            ownsChromeHeight && topbarElement && typeof ResizeObserver !== 'undefined'
                ? new ResizeObserver(syncChromeHeight)
                : null;
        if (topbarElement) chromeObserver?.observe(topbarElement);
        if (ownsChromeHeight) {
            window.addEventListener('resize', syncChromeHeight, { passive: true });
        }
        if (persistKey) {
            const stored = readStoredCollapsed(persistKey);
            if (stored !== null) collapsed = stored;
        }
        storedStateReady = true;
        return () => {
            observer?.disconnect();
            chromeObserver?.disconnect();
            topbarObserver?.disconnect();
            window.removeEventListener('resize', sync);
            window.removeEventListener('resize', syncChromeHeight);
            if (ownsChromeHeight) {
                document.documentElement.style.removeProperty('--tr-window-chrome-height');
            }
        };
    });

    $effect(() => {
        if (!persistKey || !storedStateReady) return;
        writeStoredCollapsed(persistKey, collapsed);
    });

    $effect(() => {
        applyTheme(theme);
    });

    $effect(() => {
        const main = mainElement;
        if (!scrollToTop || !main) {
            showScrollToTop = false;
            return;
        }
        const sync = (): void => {
            showScrollToTop = main.scrollTop > scrollToTopThreshold;
        };
        sync();
        main.addEventListener('scroll', sync, { passive: true });
        return () => main.removeEventListener('scroll', sync);
    });

    function toggleSidebar(): void {
        if (!hasSidebar || !collapsible || narrow) return;
        collapsed = !collapsed;
    }

    function cycleTheme(): void {
        const next = nextTheme(theme);
        theme = next;
        applyTheme(next);
        onthemechange?.(next);
    }

    function scrollMainToTop(): void {
        if (!mainElement) return;
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        mainElement.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    }

    function handleTopbarDoubleClick(event: MouseEvent): void {
        if (!windowControls || !onmaximize) return;
        const target = event.target as HTMLElement | null;
        if (target?.closest('button, a, input, textarea, select, [role="button"], [contenteditable="true"]')) {
            return;
        }
        onmaximize();
    }
</script>

<div
    bind:this={rootElement}
    class={`tr-app-layout ${showSidebar ? 'tr-app-layout--has-sidebar' : ''} ${isCollapsed ? 'tr-app-layout--sidebar-collapsed' : ''} ${topbar ? 'tr-app-layout--has-topbar' : ''} ${mobileNav ? 'tr-app-layout--mobile-nav' : ''} ${className}`}
    style={`--tr-app-sidebar-width: ${sidebarWidth}; --tr-app-sidebar-collapsed-width: ${sidebarCollapsedWidth}${height ? `; height: ${height}` : ''}`}
>
    {#if sidebar && showSidebar}
        <aside
            class={`tr-app-layout__sidebar ${isCollapsed ? 'tr-app-layout__sidebar--collapsed' : ''}`}
            aria-label={sidebarLabel}
        >
            {#if hasBrand}
                <!-- svelte-ignore a11y_no_static_element_interactions -->
                <div class="tr-app-layout__brand" ondblclick={handleTopbarDoubleClick}>
                    {#if brandIcon}
                        <img
                            class="tr-app-layout__brand-icon"
                            src={brandIcon}
                            alt=""
                            width="30"
                            height="30"
                            draggable="false"
                        />
                    {:else}
                        <span class="tr-app-layout__brand-fallback" aria-hidden="true">
                            <Icon name="panel-left" size={16} />
                        </span>
                    {/if}
                    {#if !isCollapsed && (brandName || brandSubline)}
                        <div class="tr-app-layout__brand-text">
                            {#if brandName}
                                <span class="tr-app-layout__brand-name">{brandName}</span>
                            {/if}
                            {#if brandSubline}
                                <span class="tr-app-layout__brand-sub">{brandSubline}</span>
                            {/if}
                        </div>
                    {/if}
                </div>
            {/if}
            <div class="tr-app-layout__sidebar-content">
                {@render sidebar()}
            </div>
        </aside>
    {/if}
    <div class="tr-app-layout__frame">
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <header
            class="tr-app-layout__topbar"
            bind:this={topbarElement}
            ondblclick={handleTopbarDoubleClick}
        >
            <div class="tr-app-layout__topbar-start" bind:this={topbarStartElement}>
                {#if showTopbarBrand}
                    <div class="tr-app-layout__topbar-brand" bind:this={topbarBrandElement}>
                        {#if topbarBrandHasIcon}
                            {#if brandIcon}
                                <img
                                    class="tr-app-layout__brand-icon"
                                    src={brandIcon}
                                    alt=""
                                    width="30"
                                    height="30"
                                    draggable="false"
                                />
                            {:else}
                                <span class="tr-app-layout__brand-fallback" aria-hidden="true">
                                    <Icon name="panel-left" size={16} />
                                </span>
                            {/if}
                        {/if}
                        {#if showTopbarBrandText}
                            <div class="tr-app-layout__brand-text" bind:this={brandTextElement}>
                                {#if brandName}
                                    <span class="tr-app-layout__brand-name">{brandName}</span>
                                {/if}
                                {#if brandSubline}
                                    <span class="tr-app-layout__brand-sub">{brandSubline}</span>
                                {/if}
                            </div>
                        {/if}
                    </div>
                {/if}
                {#if topbar}
                    {@render topbar()}
                {/if}
            </div>
            <div class="tr-app-layout__topbar-actions">
                {#if hasSidebar && !mobileNav}
                    <Tooltip text={sidebarToggleLabel}>
                        <IconButton
                            icon={isCollapsed ? 'panel-left' : 'panel-left-filled'}
                            label={sidebarToggleLabel}
                            disabled={!hasSidebar || !collapsible || narrow}
                            onclick={toggleSidebar}
                        />
                    </Tooltip>
                {/if}
                <Tooltip text="Settings">
                    <IconButton
                        icon="settings"
                        label="Settings"
                        disabled={!onsettings}
                        onclick={() => onsettings?.()}
                    />
                </Tooltip>
                <Tooltip text={currentThemeLabel}>
                    <IconButton
                        icon={currentThemeIcon}
                        label={currentThemeLabel}
                        onclick={cycleTheme}
                    />
                </Tooltip>
            </div>
            {#if profile}
                <div class="tr-app-layout__profile">
                    {@render profile()}
                </div>
            {/if}
            {#if windowControls}
                <div class="tr-app-layout__window-controls">
                    <Tooltip text="Minimize">
                        <button
                            type="button"
                            class="tr-app-layout__window-btn"
                            aria-label="Minimize"
                            onclick={() => onminimize?.()}
                        >
                            <Icon name="minimize" size={14} />
                        </button>
                    </Tooltip>
                    <Tooltip text={maximized ? 'Restore' : 'Maximize'}>
                        <button
                            type="button"
                            class="tr-app-layout__window-btn"
                            aria-label={maximized ? 'Restore' : 'Maximize'}
                            onclick={() => onmaximize?.()}
                        >
                            <Icon name={maximized ? 'restore' : 'maximize'} size={14} />
                        </button>
                    </Tooltip>
                    <Tooltip text="Close">
                        <button
                            type="button"
                            class="tr-app-layout__window-btn is-close"
                            aria-label="Close"
                            onclick={() => onclose?.()}
                        >
                            <Icon name="close" size={14} />
                        </button>
                    </Tooltip>
                </div>
            {/if}
        </header>
        <div class="tr-app-layout__panel">
            <main class={`tr-app-layout__main tr-app-layout__main--${padding}`} bind:this={mainElement}>
                {@render children()}
            </main>
        </div>
    </div>
    {#if mobileNav && navItems}
        <BottomNav
            items={navItems}
            active={activeNav}
            ariaLabel={mobileNavLabel}
            showLabels={false}
            onselect={onnavselect}
        />
    {/if}
    {#if scrollToTop}
        <div class={`tr-app-layout__scroll-top ${showScrollToTop ? 'is-visible' : ''}`}>
            <Tooltip text="Scroll to top" placement="top">
                <IconButton
                    icon="arrow-up"
                    label="Scroll to top"
                    variant="bordered"
                    onclick={scrollMainToTop}
                />
            </Tooltip>
        </div>
    {/if}
</div>

<style>
    .tr-app-layout {
        display: grid;
        isolation: isolate;
        grid-template-columns: minmax(0, 1fr);
        width: 100%;
        height: 100vh;
        height: 100dvh;
        min-width: 0;
        min-height: 0;
        overflow: hidden;
        background: var(--tr-bg-sidebar);
        color: var(--tr-ink);
        --tr-app-topbar-height: 38px;
        --tr-app-frame-padding: 4px;
        --tr-app-brand-gutter: 12px;
        /* Reset Card metric tokens at the app boundary (embedded previews). */
        --tr-stat-padding: 10px 12px;
        --tr-stat-border-width: 1px;
        --tr-stat-border-color: var(--tr-line);
        --tr-stat-radius: var(--tr-radius);
        --tr-stat-bg: var(--tr-bg-elevated);
    }

    .tr-app-layout--has-sidebar {
        grid-template-columns: var(--tr-app-sidebar-width, 248px) minmax(0, 1fr);
        transition: grid-template-columns 0.18s var(--tr-ease);
    }

    :global(html[data-wco='1']) .tr-app-layout {
        --tr-app-topbar-height: max(38px, env(titlebar-area-height, 38px));
    }

    .tr-app-layout--has-sidebar.tr-app-layout--sidebar-collapsed {
        grid-template-columns: var(--tr-app-sidebar-collapsed-width, 50px) minmax(0, 1fr);
    }

    .tr-app-layout--mobile-nav {
        grid-template-rows: minmax(0, 1fr) auto;
    }

    .tr-app-layout--mobile-nav .tr-app-layout__frame {
        padding-bottom: 0;
    }

    .tr-app-layout__sidebar {
        position: relative;
        display: flex;
        flex-direction: column;
        min-width: 0;
        min-height: 0;
        padding: 0 var(--tr-app-brand-gutter) 8px;
        overflow: hidden;
    }

    .tr-app-layout__sidebar--collapsed {
        padding: 0 8px 8px var(--tr-app-brand-gutter);
        overflow: visible;
    }

    .tr-app-layout__brand {
        display: flex;
        flex: none;
        align-items: center;
        gap: 10px;
        height: 30px;
        min-width: 0;
        margin: calc(
                var(--tr-app-frame-padding, 4px) +
                    (var(--tr-app-topbar-height, 38px) - 30px) / 2
            )
            0 12px;
        padding: 0;
        --wails-draggable: drag;
        user-select: none;
    }

    .tr-app-layout__brand-icon {
        display: block;
        width: 30px;
        height: 30px;
        flex: none;
    }

    .tr-app-layout__brand-fallback {
        display: grid;
        width: 30px;
        height: 30px;
        flex: none;
        place-items: center;
        color: var(--tr-muted);
    }

    .tr-app-layout__brand-text {
        display: flex;
        flex: 1 1 auto;
        flex-direction: column;
        min-width: 0;
    }

    /* Fixed pixel line boxes sum to the 30px brand height and avoid fractional
     * line-height rounding differences between WebKit and Chromium. */
    .tr-app-layout__brand-name {
        color: var(--tr-ink);
        font-size: 15px;
        font-weight: 650;
        letter-spacing: -0.02em;
        line-height: 16px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .tr-app-layout__brand-sub {
        display: block;
        color: var(--tr-muted);
        font-size: 10.5px;
        letter-spacing: 0.06em;
        line-height: 14px;
        text-transform: uppercase;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .tr-app-layout__sidebar-content {
        display: flex;
        flex: 1 1 auto;
        flex-direction: column;
        min-width: 0;
        min-height: 0;
        overflow-x: hidden;
        overflow-y: auto;
        overscroll-behavior: contain;
    }

    .tr-app-layout__sidebar--collapsed .tr-app-layout__sidebar-content {
        overflow: visible;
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
        height: var(--tr-app-topbar-height, 38px);
        padding: 4px 6px 4px calc(var(--tr-app-brand-gutter) - var(--tr-app-frame-padding));
        --wails-draggable: drag;
        user-select: none;
    }

    :global(.tr-app-layout__topbar button),
    :global(.tr-app-layout__topbar a),
    :global(.tr-app-layout__topbar input),
    :global(.tr-app-layout__topbar textarea),
    :global(.tr-app-layout__topbar select),
    :global(.tr-app-layout__topbar [role='button']),
    :global(.tr-app-layout__topbar [contenteditable='true']) {
        --wails-draggable: no-drag;
    }

    :global(.tr-app-layout__topbar input),
    :global(.tr-app-layout__topbar textarea),
    :global(.tr-app-layout__topbar [contenteditable='true']) {
        user-select: text;
    }

    .tr-app-layout__profile {
        display: flex;
        flex: none;
        align-items: center;
        margin-left: 4px;
        --wails-draggable: no-drag;
    }

    .tr-app-layout__window-controls {
        display: flex;
        flex: none;
        align-items: center;
        margin-left: 4px;
    }

    .tr-app-layout__window-btn {
        display: inline-grid;
        width: 30px;
        height: 30px;
        flex: none;
        place-items: center;
        padding: 0;
        border: 0;
        border-radius: var(--tr-radius-sm);
        background: transparent;
        color: var(--tr-muted);
        cursor: pointer;
        transition:
            background 0.14s var(--tr-ease),
            color 0.14s var(--tr-ease);
    }

    .tr-app-layout__window-btn:hover {
        background: var(--tr-bg-hover);
        color: var(--tr-ink);
    }

    .tr-app-layout__window-btn:focus-visible {
        outline: 2px solid var(--tr-accent);
        outline-offset: -2px;
    }

    .tr-app-layout__window-btn.is-close:hover {
        background: color-mix(in srgb, var(--tr-danger) 16%, transparent);
        color: var(--tr-danger);
    }

    .tr-app-layout__topbar-start {
        display: flex;
        flex: 1 1 auto;
        align-items: center;
        gap: 10px;
        min-width: 0;
    }

    .tr-app-layout__topbar-brand {
        display: flex;
        flex: none;
        align-items: center;
        gap: 10px;
        min-width: 0;
        max-width: min(100%, 228px);
        height: 30px;
    }

    .tr-app-layout__topbar-actions {
        display: flex;
        flex: none;
        align-items: center;
        gap: 2px;
        margin-left: auto;
    }

    /* The Wails titlebar stays uncovered above modals and drawers so the window
     * can still be dragged. Action buttons in the titlebar are disabled while
     * any modal is open; window controls remain available. */
    :global(html:has([aria-modal='true'])) .tr-app-layout__topbar-actions {
        opacity: 0.35;
        pointer-events: none;
    }

    :global(html:has([aria-modal='true'])) .tr-app-layout__topbar-actions button {
        cursor: default;
    }

    :global(html[data-wco='1'] .tr-app-layout__topbar) {
        padding-top: 0;
        padding-bottom: 0;
        padding-right: calc(
            6px + 100vw - env(titlebar-area-x, 0px) - env(titlebar-area-width, 100vw)
        );
        user-select: none;
        -webkit-app-region: drag;
    }

    :global(html[data-wco='1'] .tr-app-layout--has-sidebar .tr-app-layout__sidebar) {
        padding-left: calc(var(--tr-app-brand-gutter) + env(titlebar-area-x, 0px));
    }

    :global(html[data-wco='1'] .tr-app-layout:not(.tr-app-layout--has-sidebar) .tr-app-layout__topbar) {
        padding-left: calc(
            var(--tr-app-brand-gutter) - var(--tr-app-frame-padding) + env(titlebar-area-x, 0px)
        );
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
        overflow-x: auto;
        overflow-y: scroll;
        overscroll-behavior: contain;
        scrollbar-gutter: stable;
    }

    .tr-app-layout__main--none {
        --tr-app-main-padding-top: 0px;
        padding: 0;
    }

    .tr-app-layout__main--sm {
        --tr-app-main-padding-top: 14px;
        padding: 14px 16px;
    }

    .tr-app-layout__main--md {
        --tr-app-main-padding-top: 22px;
        padding: 22px 24px;
    }

    .tr-app-layout__scroll-top {
        position: fixed;
        right: 28px;
        bottom: 28px;
        z-index: 40;
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
        transform: translateY(8px);
        transition:
            opacity 0.2s var(--tr-ease),
            transform 0.2s var(--tr-ease),
            visibility 0.2s var(--tr-ease);
    }

    .tr-app-layout__scroll-top.is-visible {
        opacity: 1;
        visibility: visible;
        pointer-events: auto;
        transform: translateY(0);
    }

    .tr-app-layout__scroll-top :global(.tr-icon-btn) {
        width: 32px;
        height: 32px;
        border-color: var(--tr-line-strong);
        border-radius: 50%;
        background: var(--tr-bg);
        color: var(--tr-ink-2);
        box-shadow: none;
    }

    .tr-app-layout__scroll-top :global(.tr-icon-btn:hover:not(:disabled)) {
        border-color: var(--tr-accent);
        color: var(--tr-accent);
    }

    .tr-app-layout--mobile-nav .tr-app-layout__scroll-top {
        bottom: calc(66px + env(safe-area-inset-bottom, 0px));
    }


    @media (prefers-reduced-motion: reduce) {
        .tr-app-layout--has-sidebar,
        .tr-app-layout__scroll-top {
            transition: none;
        }
    }

    @media (max-width: 720px) {
        .tr-app-layout__main--md {
            --tr-app-main-padding-top: 16px;
            padding: 16px;
        }

        .tr-app-layout__scroll-top {
            right: 16px;
            bottom: 16px;
        }

        .tr-app-layout--mobile-nav .tr-app-layout__scroll-top {
            bottom: calc(62px + env(safe-area-inset-bottom, 0px));
        }
    }
</style>
