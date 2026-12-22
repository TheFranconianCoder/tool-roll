<script lang="ts" generics="T">
    import { onMount, type Snippet } from 'svelte';

    interface Props {
        items: T[];
        rowHeight: number;
        height?: number | string;
        key: (item: T, index: number) => string | number;
        row: Snippet<[T, number]>;
        overscan?: number;
        ariaLabel?: string;
        class?: string;
    }

    let {
        items,
        rowHeight,
        height = 280,
        key,
        row,
        overscan = 5,
        ariaLabel = 'Items',
        class: className = '',
    }: Props = $props();

    let scroller: HTMLDivElement | undefined = $state();
    let scrollTop = $state(0);
    let viewportHeight = $state(280);

    const totalHeight = $derived(items.length * rowHeight);
    const start = $derived(Math.max(0, Math.floor(scrollTop / rowHeight) - overscan));
    const end = $derived(
        Math.min(items.length, Math.ceil((scrollTop + viewportHeight) / rowHeight) + overscan)
    );
    const visible = $derived(items.slice(start, end));

    function onscroll(): void {
        if (!scroller) return;
        scrollTop = scroller.scrollTop;
        viewportHeight = scroller.clientHeight;
    }

    onMount(() => {
        if (!scroller) return;
        viewportHeight = scroller.clientHeight;
        const observer = new ResizeObserver(() => {
            if (scroller) viewportHeight = scroller.clientHeight;
        });
        observer.observe(scroller);
        return () => observer.disconnect();
    });
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
    class="tr-virtual-list {className}"
    bind:this={scroller}
    style:height={typeof height === 'number' ? `${height}px` : height}
    role="list"
    aria-label={ariaLabel}
    tabindex="0"
    {onscroll}
>
    <div class="tr-virtual-list__inner" style:height={`${totalHeight}px`}>
        {#each visible as item, index (key(item, start + index))}
            <div
                class="tr-virtual-list__row"
                style:top={`${(start + index) * rowHeight}px`}
                style:height={`${rowHeight}px`}
                role="listitem"
>
                {@render row(item, start + index)}
            </div>
        {/each}
    </div>
</div>

<style>
    .tr-virtual-list {
        position: relative;
        width: 100%;
        overflow-y: auto;
        border: 1px solid var(--tr-line);
        border-radius: var(--tr-radius);
        background: var(--tr-bg-elevated);
    }

    .tr-virtual-list:focus-visible {
        outline: 2px solid var(--tr-accent);
        outline-offset: 2px;
    }

    .tr-virtual-list__inner {
        position: relative;
        width: 100%;
    }

    .tr-virtual-list__row {
        position: absolute;
        right: 0;
        left: 0;
        overflow: hidden;
    }

    .tr-virtual-list__row :global(> *) {
        box-sizing: border-box;
        height: 100%;
    }
</style>
