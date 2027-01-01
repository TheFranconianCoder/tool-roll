<script lang="ts">
    import type { TimelineItem } from '../types';

    interface Props {
        items: TimelineItem[];
    }

    let { items }: Props = $props();
</script>

<ol class="tr-timeline">
    {#each items as item (item.id)}
        <li class="tr-timeline__item tr-timeline__item--{item.tone ?? 'neutral'}">
            <span class="tr-timeline__marker" aria-hidden="true"></span>
            <div class="tr-timeline__content">
                <div class="tr-timeline__head">
                    <span class="tr-timeline__title">{item.title}</span>
                    {#if item.meta}<span class="tr-timeline__meta">{item.meta}</span>{/if}
                </div>
                {#if item.description}<p class="tr-timeline__description">{item.description}</p>{/if}
            </div>
        </li>
    {/each}
</ol>

<style>
    .tr-timeline {
        --tr-timeline-line-height: 18px;
        --tr-timeline-marker-size: 10px;
        --tr-timeline-marker-inset: calc((var(--tr-timeline-line-height) - var(--tr-timeline-marker-size)) / 2);
        margin: 0;
        padding: 0;
        list-style: none;
    }

    .tr-timeline__item {
        --dot: var(--tr-faint);
        position: relative;
        padding: 0 0 16px 22px;
    }

    .tr-timeline__item:last-child {
        padding-bottom: 0;
    }

    /* Continuous axis behind the markers; the ring masks it cleanly around each dot. */
    .tr-timeline__item::before {
        content: '';
        position: absolute;
        top: 0;
        bottom: 0;
        left: calc(var(--tr-timeline-marker-size) / 2);
        width: 1px;
        margin-left: -0.5px;
        background: var(--tr-line);
    }

    .tr-timeline__item:first-child::before {
        top: calc(var(--tr-timeline-line-height) / 2);
    }

    .tr-timeline__item:last-child::before {
        bottom: calc(100% - var(--tr-timeline-line-height) / 2);
    }

    .tr-timeline__item--accent {
        --dot: var(--tr-accent);
    }

    .tr-timeline__item--success {
        --dot: var(--tr-success);
    }

    .tr-timeline__item--warning {
        --dot: var(--tr-warning);
    }

    .tr-timeline__item--danger {
        --dot: var(--tr-danger);
    }

    .tr-timeline__marker {
        box-sizing: border-box;
        position: absolute;
        top: var(--tr-timeline-marker-inset);
        left: 0;
        width: var(--tr-timeline-marker-size);
        height: var(--tr-timeline-marker-size);
        border: 2px solid var(--tr-bg-elevated);
        border-radius: 50%;
        background: var(--dot);
        box-shadow: 0 0 0 1px var(--dot);
    }

    .tr-timeline__content {
        min-width: 0;
    }

    .tr-timeline__head {
        display: flex;
        align-items: baseline;
        flex-wrap: wrap;
        gap: 0 8px;
        min-height: var(--tr-timeline-line-height);
    }

    .tr-timeline__title {
        color: var(--tr-ink);
        font-size: 13px;
        font-weight: 550;
        line-height: var(--tr-timeline-line-height);
    }

    .tr-timeline__meta {
        color: var(--tr-faint);
        font-family: var(--tr-font-mono);
        font-size: 10.5px;
        line-height: var(--tr-timeline-line-height);
    }

    .tr-timeline__description {
        margin: 3px 0 0;
        color: var(--tr-muted);
        font-size: 12.5px;
        line-height: 1.55;
    }

    :global(html[data-tr-input='touch']) .tr-timeline {
        --tr-timeline-line-height: 22px;
        --tr-timeline-marker-size: 12px;
    }

    :global(html[data-tr-input='touch']) .tr-timeline__item {
        padding: 0 0 18px 24px;
    }

    :global(html[data-tr-input='touch']) .tr-timeline__title {
        font-size: 15px;
    }

    :global(html[data-tr-input='touch']) .tr-timeline__meta {
        font-size: 12px;
    }

    :global(html[data-tr-input='touch']) .tr-timeline__description {
        margin-top: 4px;
        font-size: 14px;
        line-height: 1.55;
    }

</style>
