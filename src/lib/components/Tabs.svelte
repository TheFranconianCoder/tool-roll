<script lang="ts">
    import { tick } from 'svelte';

    import { inputProfile } from '../input.svelte';
    import type { TabItem } from '../types';

    interface Props {
        items: TabItem[];
        value?: string;
        ariaLabel?: string;
        onchange?: (id: string) => void;
    }

    let { items, value = $bindable(''), ariaLabel = 'Tabs', onchange }: Props = $props();

    const touchMode = $derived(inputProfile.primary === 'touch');
    let scroller: HTMLDivElement | undefined = $state();
    const scrollHints = $state({ canScrollLeft: false, canScrollRight: false });
    const indicator = $state({ left: 0, width: 0, visible: false });

    function select(id: string): void {
        value = id;
        onchange?.(id);
    }

    function updateTabs(): void {
        const element = scroller;
        if (!element) return;
        const max = element.scrollWidth - element.clientWidth;
        scrollHints.canScrollLeft = element.scrollLeft > 1;
        scrollHints.canScrollRight = max > 1 && element.scrollLeft < max - 1;

        const active = element.querySelector<HTMLElement>('.tr-tab.is-active');
        if (!active) {
            indicator.visible = false;
            return;
        }
        const bounds = element.getBoundingClientRect();
        const rect = active.getBoundingClientRect();
        const inset = document.documentElement.dataset.trInput === 'touch' ? 12 : 8;
        const width = Math.max(0, rect.width - inset * 2);
        indicator.left = rect.left - bounds.left + inset;
        indicator.width = width;
        indicator.visible = width > 0;
    }

    function shiftTabs(direction: -1 | 1): void {
        const element = scroller;
        if (!element) return;
        const tabs = [...element.querySelectorAll<HTMLElement>('.tr-tab')];
        const bounds = element.getBoundingClientRect();
        const viewLeft = element.scrollLeft;
        const viewRight = viewLeft + element.clientWidth;
        const gap = Number.parseFloat(getComputedStyle(element).columnGap) || 2;
        let step = 0;

        if (direction > 0) {
            for (const tab of tabs) {
                const rect = tab.getBoundingClientRect();
                const left = rect.left - bounds.left + element.scrollLeft;
                const right = left + rect.width;
                if (right > viewRight + 1) {
                    step = rect.width + gap;
                    break;
                }
            }
        } else {
            for (let index = tabs.length - 1; index >= 0; index--) {
                const tab = tabs[index];
                const rect = tab.getBoundingClientRect();
                const left = rect.left - bounds.left + element.scrollLeft;
                if (left < viewLeft - 1) {
                    step = rect.width + gap;
                    break;
                }
            }
        }

        if (step <= 0) step = Math.max(120, Math.round(element.clientWidth * 0.75));
        const reduceMotion =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        element.scrollBy({
            left: direction * step,
            behavior: reduceMotion ? 'auto' : 'smooth',
        });
    }

    $effect(() => {
        const element = scroller;
        if (!element) return;
        updateTabs();
        const observer =
            typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateTabs) : null;
        observer?.observe(element);
        window.addEventListener('resize', updateTabs, { passive: true });
        void document.fonts?.ready.then(updateTabs);
        return () => {
            observer?.disconnect();
            window.removeEventListener('resize', updateTabs);
        };
    });

    $effect(() => {
        items;
        value;
        touchMode;
        void tick().then(updateTabs);
    });
</script>

<div
    class={`tr-tabs ${scrollHints.canScrollLeft ? 'tr-tabs--fade-left' : ''} ${scrollHints.canScrollRight ? 'tr-tabs--fade-right' : ''}`}
>
    <div
        class="tr-tabs__scroller"
        role="tablist"
        aria-label={ariaLabel}
        bind:this={scroller}
        onscroll={updateTabs}
    >
        {#each items as item (item.id)}
            <button
                type="button"
                role="tab"
                class={`tr-tab ${value === item.id ? 'is-active' : ''}`}
                aria-selected={value === item.id}
                tabindex={value === item.id ? 0 : -1}
                onclick={() => select(item.id)}
            >{item.label}{#if item.count !== undefined}<span class="tr-tab__count">{item.count}</span>{/if}</button>
        {/each}
    </div>
    {#if indicator.visible}
        <span
            class="tr-tabs__indicator"
            aria-hidden="true"
            style:left={`${indicator.left}px`}
            style:width={`${indicator.width}px`}
        ></span>
    {/if}
    {#if scrollHints.canScrollLeft}
        {#if touchMode}
            <span class="tr-tabs__arrow tr-tabs__arrow--left" aria-hidden="true"></span>
        {:else}
            <button
                type="button"
                class="tr-tabs__arrow-btn tr-tabs__arrow-btn--left"
                aria-label="Scroll tabs left"
                onclick={() => shiftTabs(-1)}
            >
                <span class="tr-tabs__arrow-glyph tr-tabs__arrow-glyph--left" aria-hidden="true"
                ></span>
            </button>
        {/if}
    {/if}
    {#if scrollHints.canScrollRight}
        {#if touchMode}
            <span class="tr-tabs__arrow tr-tabs__arrow--right" aria-hidden="true"></span>
        {:else}
            <button
                type="button"
                class="tr-tabs__arrow-btn tr-tabs__arrow-btn--right"
                aria-label="Scroll tabs right"
                onclick={() => shiftTabs(1)}
            >
                <span class="tr-tabs__arrow-glyph tr-tabs__arrow-glyph--right" aria-hidden="true"
                ></span>
            </button>
        {/if}
    {/if}
</div>

<style>
    .tr-tabs {
        position: relative;
        min-width: 0;
        overflow: hidden;
        border-bottom: 1px solid var(--tr-line);
    }

    .tr-tabs__scroller {
        display: flex;
        align-items: center;
        gap: 2px;
        overflow-x: auto;
        overscroll-behavior-inline: contain;
        scrollbar-width: none;
    }

    .tr-tabs__scroller::-webkit-scrollbar {
        display: none;
    }

    /* Only the tab content fades; the underline indicator and border live
       outside the masked scroller. The mask reveals the real host surface. */
    .tr-tabs--fade-left .tr-tabs__scroller {
        -webkit-mask-image: linear-gradient(
            to right,
            transparent 0,
            transparent 20px,
            #000 48px,
            #000 100%
        );
        mask-image: linear-gradient(
            to right,
            transparent 0,
            transparent 20px,
            #000 48px,
            #000 100%
        );
    }

    .tr-tabs--fade-right .tr-tabs__scroller {
        -webkit-mask-image: linear-gradient(
            to right,
            #000 0,
            #000 calc(100% - 48px),
            transparent calc(100% - 20px),
            transparent 100%
        );
        mask-image: linear-gradient(
            to right,
            #000 0,
            #000 calc(100% - 48px),
            transparent calc(100% - 20px),
            transparent 100%
        );
    }

    .tr-tabs--fade-left.tr-tabs--fade-right .tr-tabs__scroller {
        -webkit-mask-image: linear-gradient(
            to right,
            transparent 0,
            transparent 20px,
            #000 48px,
            #000 calc(100% - 48px),
            transparent calc(100% - 20px),
            transparent 100%
        );
        mask-image: linear-gradient(
            to right,
            transparent 0,
            transparent 20px,
            #000 48px,
            #000 calc(100% - 48px),
            transparent calc(100% - 20px),
            transparent 100%
        );
    }

    .tr-tabs__indicator {
        position: absolute;
        bottom: 0;
        z-index: 1;
        height: 2px;
        border-radius: 2px;
        background: var(--tr-accent);
        pointer-events: none;
    }

    .tr-tabs__arrow {
        position: absolute;
        top: calc(50% - 1px);
        z-index: 2;
        width: 8px;
        height: 12px;
        background: var(--tr-accent);
        transform: translateY(-50%);
        pointer-events: none;
    }

    .tr-tabs__arrow--left {
        left: 2px;
        clip-path: polygon(0 50%, 100% 0, 100% 100%);
    }

    .tr-tabs__arrow--right {
        right: 2px;
        clip-path: polygon(100% 50%, 0 0, 0 100%);
    }

    .tr-tabs__arrow-btn {
        position: absolute;
        top: 0;
        bottom: 1px;
        z-index: 2;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        padding: 0;
        border: 0;
        background: transparent;
        cursor: pointer;
    }

    .tr-tabs__arrow-btn--left {
        left: 0;
    }

    .tr-tabs__arrow-btn--right {
        right: 0;
    }

    .tr-tabs__arrow-btn:focus-visible {
        outline: 2px solid var(--tr-accent);
        outline-offset: -2px;
    }

    .tr-tabs__arrow-glyph {
        width: 8px;
        height: 12px;
        background: var(--tr-accent);
        transition: opacity 0.14s var(--tr-ease);
    }

    .tr-tabs__arrow-btn:hover .tr-tabs__arrow-glyph {
        opacity: 0.7;
    }

    .tr-tabs__arrow-glyph--left {
        clip-path: polygon(0 50%, 100% 0, 100% 100%);
    }

    .tr-tabs__arrow-glyph--right {
        clip-path: polygon(100% 50%, 0 0, 0 100%);
    }

    .tr-tab {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        height: 36px;
        padding: 0 12px;
        border: 0;
        background: transparent;
        color: var(--tr-muted);
        font-family: inherit;
        font-size: 13px;
        font-weight: 550;
        line-height: 1;
        text-align: center;
        white-space: nowrap;
        cursor: pointer;
    }

    @media (hover: hover) {
        .tr-tab:hover {
            color: var(--tr-ink);
        }
    }

    .tr-tab.is-active {
        color: var(--tr-ink);
    }

    .tr-tab:focus-visible {
        outline: 2px solid var(--tr-accent);
        outline-offset: -2px;
    }

    .tr-tab__count {
        color: var(--tr-faint);
        font-size: 11px;
        font-weight: 450;
        font-variant-numeric: tabular-nums;
    }

    :global(html[data-tr-input='touch']) .tr-tabs__scroller {
        gap: 4px;
    }

    :global(html[data-tr-input='touch']) .tr-tab {
        flex: none;
        gap: 8px;
        height: var(--tr-touch-control-height);
        padding: 0 16px;
        font-size: 15px;
    }

    :global(html[data-tr-input='touch']) .tr-tabs__indicator {
        height: 3px;
    }

    :global(html[data-tr-input='touch']) .tr-tab__count {
        font-size: 12.5px;
    }
</style>
