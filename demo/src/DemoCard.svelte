<script lang="ts">
    import type { Snippet } from 'svelte';

    import { Card, IconButton } from 'tool-roll';

    import { demoSources } from './demoSources';
    import { sourceModal } from './sourceModal.svelte';

    interface Props {
        title?: string;
        description?: string;
        actions?: Snippet;
        footer?: Snippet;
        padding?: 'none' | 'sm' | 'md';
        class?: string;
        children?: Snippet;
    }

    let {
        title,
        description,
        actions,
        footer,
        padding = 'md',
        class: className = '',
        children,
    }: Props = $props();

    const source = $derived(title ? demoSources[title] : undefined);
</script>

{#snippet cardActions()}
    {#if actions}{@render actions()}{/if}
    {#if source && title}
        <IconButton
            icon="code"
            label={`View source for ${title}`}
            size="sm"
            onclick={() => sourceModal.show(title, source)}
        />
    {/if}
{/snippet}

<Card
    {title}
    {description}
    {padding}
    class={className}
    actions={(actions || source) ? cardActions : undefined}
    {footer}
>
    {#if children}{@render children()}{/if}
</Card>
