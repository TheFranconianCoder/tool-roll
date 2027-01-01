<script lang="ts">
    import type { Snippet } from 'svelte';

    interface Props {
        legend?: string;
        description?: string;
        children: Snippet;
    }

    let { legend, description, children }: Props = $props();
</script>

<fieldset class="tr-fieldset">
    {#if legend}<legend>{legend}</legend>{/if}
    {#if description}<p class="tr-fieldset__description">{description}</p>{/if}
    <div class="tr-fieldset__body">{@render children()}</div>
</fieldset>

<style>
    .tr-fieldset {
        min-width: 0;
        margin: 0;
        padding: 12px 14px 14px;
        border: 1px solid var(--tr-line);
        border-radius: var(--tr-radius);
        background: var(--tr-bg-elevated);
    }

    .tr-fieldset legend {
        padding: 0 4px;
        color: var(--tr-ink);
        font-size: 12.5px;
        font-weight: 600;
    }

    .tr-fieldset__description {
        margin: 0 0 10px;
        color: var(--tr-muted);
        font-size: 12px;
        line-height: 1.5;
    }

    .tr-fieldset__body {
        display: flex;
        flex-direction: column;
        gap: 8px;
    }

    :global(html[data-tr-input='touch']) .tr-fieldset {
        padding: 14px 16px 16px;
    }

    :global(html[data-tr-input='touch']) .tr-fieldset legend {
        font-size: 14.5px;
    }

    :global(html[data-tr-input='touch']) .tr-fieldset__description {
        margin-bottom: 12px;
        font-size: 13.5px;
    }

    :global(html[data-tr-input='touch']) .tr-fieldset__body {
        gap: 12px;
    }

</style>
