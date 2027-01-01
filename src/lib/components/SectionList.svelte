<script lang="ts" generics="T">
    import type { Snippet } from 'svelte';

    import type { SectionListSection } from '../types';
    import { stickyFade } from '../sticky';

    interface Props {
        sections: SectionListSection<T>[];
        key: (item: T, index: number) => string | number;
        row: Snippet<[T, number]>;
        height?: number | string;
        ariaLabel?: string;
        class?: string;
    }

    let {
        sections,
        key,
        row,
        height = 320,
        ariaLabel = 'Grouped list',
        class: className = '',
    }: Props = $props();

    const uid = $props.id();
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
    class={`tr-section-list ${className}`}
    style:height={typeof height === 'number' ? `${height}px` : height}
    role="region"
    aria-label={ariaLabel}
    tabindex="0"
>
    {#each sections as section (section.id)}
        <section class="tr-section-list__section" aria-labelledby={`${uid}-${section.id}`}>
            <h3 class="tr-section-list__header tr-sticky-fade" id={`${uid}-${section.id}`} {@attach stickyFade}>
                <span class="tr-section-list__title">{section.title}</span>
                <span class="tr-section-list__count">{section.items.length}</span>
            </h3>
            <div class="tr-section-list__items">
                {#each section.items as item, index (key(item, index))}
                    <div class="tr-section-list__item">{@render row(item, index)}</div>
                {/each}
            </div>
        </section>
    {/each}
</div>

<style>
    .tr-section-list {
        position: relative;
        width: 100%;
        overflow-x: hidden;
        overflow-y: auto;
        border: 1px solid var(--tr-line);
        border-radius: var(--tr-radius);
        background: var(--tr-bg-elevated);
    }

    .tr-section-list:focus-visible {
        outline: 2px solid var(--tr-accent);
        outline-offset: 2px;
    }

    .tr-section-list__section {
        min-width: 0;
    }

    .tr-section-list__header {
        position: sticky;
        top: 0;
        z-index: 1;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        min-height: 32px;
        margin: 0;
        padding: 8px 12px;
        background: transparent;
        --tr-sticky-bg: var(--tr-bg-muted);
        color: var(--tr-muted);
        font-size: 10.5px;
        font-weight: 650;
        letter-spacing: 0.09em;
        line-height: 1;
        text-transform: uppercase;
    }

    .tr-section-list__count {
        flex: none;
        color: var(--tr-faint);
        font-family: var(--tr-font-mono);
        font-size: 10px;
        font-variant-numeric: tabular-nums;
        letter-spacing: 0;
    }

    .tr-section-list__items {
        display: flex;
        flex-direction: column;
        gap: 1px;
        padding: 4px;
    }

    .tr-section-list__item {
        min-width: 0;
    }

    :global(html[data-tr-input='touch']) .tr-section-list__header {
        min-height: 42px;
        padding: 10px 14px;
        font-size: 12px;
    }

    :global(html[data-tr-input='touch']) .tr-section-list__count {
        font-size: 11.5px;
    }

    :global(html[data-tr-input='touch']) .tr-section-list__items {
        gap: 2px;
        padding: 6px;
    }

</style>
