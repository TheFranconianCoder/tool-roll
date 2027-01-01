<script lang="ts">
    import { untrack } from 'svelte';

    import Icon from './Icon.svelte';
    import type { AccordionItem } from '../types';

    interface Props {
        items: AccordionItem[];
        multiple?: boolean;
        defaultOpen?: string[];
        onchange?: (openIds: string[]) => void;
        class?: string;
    }

    let {
        items,
        multiple = false,
        defaultOpen = [],
        onchange,
        class: className = '',
    }: Props = $props();

    const uid = $props.id();
    let open = $state<string[]>(untrack(() => [...defaultOpen]));

    function isOpen(id: string): boolean {
        return open.includes(id);
    }

    function toggle(item: AccordionItem): void {
        if (item.disabled) return;
        if (multiple) {
            open = isOpen(item.id) ? open.filter(id => id !== item.id) : [...open, item.id];
        } else {
            open = isOpen(item.id) ? [] : [item.id];
        }
        onchange?.([...open]);
    }
</script>

<div class={`tr-accordion ${className}`}>
    {#each items as item (item.id)}
        <div class={`tr-accordion__item ${isOpen(item.id) ? 'is-open' : ''}`}>
            <button
                type="button"
                class="tr-accordion__trigger"
                id={`${uid}-${item.id}-trigger`}
                aria-expanded={isOpen(item.id)}
                aria-controls={`${uid}-${item.id}-panel`}
                disabled={item.disabled}
                onclick={() => toggle(item)}
            >
                <span class="tr-accordion__heading">
                    <span class="tr-accordion__title">{item.title}</span>
                    {#if item.description}
                        <span class="tr-accordion__description">{item.description}</span>
                    {/if}
                </span>
                <span class="tr-accordion__chevron" aria-hidden="true">
                    <Icon name="chevron-down" size={14} />
                </span>
            </button>
            {#if isOpen(item.id)}
                <div
                    class="tr-accordion__panel"
                    id={`${uid}-${item.id}-panel`}
                    role="region"
                    aria-labelledby={`${uid}-${item.id}-trigger`}
                >
                    {item.content}
                </div>
            {/if}
        </div>
    {/each}
</div>

<style>
    .tr-accordion {
        min-width: 0;
        overflow: hidden;
        border: 1px solid var(--tr-line);
        border-radius: var(--tr-radius);
        background: var(--tr-bg-elevated);
    }

    .tr-accordion__item + .tr-accordion__item {
        border-top: 1px solid var(--tr-line);
    }

    .tr-accordion__trigger {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        width: 100%;
        padding: 10px 12px;
        border: 0;
        background: transparent;
        color: var(--tr-ink);
        font-family: inherit;
        font-size: 13px;
        line-height: 1;
        text-align: left;
        cursor: pointer;
    }

    @media (hover: hover) {
        .tr-accordion__trigger:hover:not(:disabled) {
            background: var(--tr-bg-hover);
        }
    }

    .tr-accordion__trigger:focus-visible {
        outline: 2px solid var(--tr-accent);
        outline-offset: -2px;
    }

    .tr-accordion__trigger:disabled {
        opacity: 0.45;
        cursor: not-allowed;
    }

    .tr-accordion__heading {
        display: flex;
        flex-direction: column;
        gap: 3px;
        min-width: 0;
    }

    .tr-accordion__title {
        font-weight: 550;
    }

    .tr-accordion__description {
        color: var(--tr-muted);
        font-size: 11.5px;
        line-height: 1.4;
    }

    .tr-accordion__chevron {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        color: var(--tr-muted);
        transition: transform 0.14s var(--tr-ease);
    }

    .tr-accordion__item.is-open .tr-accordion__chevron {
        transform: rotate(180deg);
    }

    .tr-accordion__panel {
        padding: 0 12px 11px;
        color: var(--tr-ink-2);
        font-size: 12.5px;
        line-height: 1.55;
    }

    @media (prefers-reduced-motion: reduce) {
        .tr-accordion__chevron {
            transition: none;
        }
    }

    :global(html[data-tr-input='touch']) .tr-accordion__trigger {
        gap: 14px;
        min-height: var(--tr-touch-row-height);
        padding: 14px 16px;
        font-size: 15px;
        line-height: 1.3;
    }

    :global(html[data-tr-input='touch']) .tr-accordion__heading {
        gap: 4px;
    }

    :global(html[data-tr-input='touch']) .tr-accordion__description {
        font-size: 13px;
    }

    :global(html[data-tr-input='touch']) .tr-accordion__panel {
        padding: 0 16px 16px;
        font-size: 14px;
        line-height: 1.6;
    }

</style>
