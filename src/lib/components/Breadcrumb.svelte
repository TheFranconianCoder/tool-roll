<script lang="ts">
    import Icon from './Icon.svelte';
    import type { BreadcrumbItem } from '../types';

    interface Props {
        items: BreadcrumbItem[];
        ariaLabel?: string;
    }

    let { items, ariaLabel = 'Breadcrumb' }: Props = $props();
</script>

<nav class="tr-breadcrumb" aria-label={ariaLabel}>
    <ol>
        {#each items as item, index (index)}
            <li>
                {#if item.href && index < items.length - 1}
                    <a href={item.href}>{item.label}</a>
                {:else}
                    <span aria-current={index === items.length - 1 ? 'page' : undefined}>{item.label}</span>
                {/if}
                {#if index < items.length - 1}
                    <span class="tr-breadcrumb__sep" aria-hidden="true">
                        <Icon name="chevron-right" size={12} />
                    </span>
                {/if}
            </li>
        {/each}
    </ol>
</nav>

<style>
    .tr-breadcrumb ol {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 4px;
        margin: 0;
        padding: 0;
        list-style: none;
        color: var(--tr-muted);
        font-size: 12px;
    }

    .tr-breadcrumb li {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        min-width: 0;
        min-height: 1.55em;
    }

    .tr-breadcrumb a {
        color: var(--tr-muted);
        text-decoration: none;
    }

    @media (hover: hover) {
        .tr-breadcrumb a:hover {
            color: var(--tr-accent);
        }
    }

    .tr-breadcrumb a:focus-visible {
        outline: 2px solid var(--tr-accent);
        outline-offset: 2px;
        border-radius: 3px;
    }

    .tr-breadcrumb span[aria-current='page'] {
        color: var(--tr-ink-2);
        font-weight: 550;
    }

    .tr-breadcrumb__sep {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        color: var(--tr-faint);
    }
</style>
