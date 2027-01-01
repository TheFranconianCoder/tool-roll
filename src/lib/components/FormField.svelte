<script lang="ts">
    import type { Snippet } from 'svelte';

    interface Props {
        label: string;
        forId?: string;
        hint?: string;
        error?: string;
        required?: boolean;
        children: Snippet;
    }

    let { label, forId, hint, error, required = false, children }: Props = $props();
</script>

<div class={`tr-field ${error ? 'has-error' : ''}`}>
    <label class="tr-field__label" for={forId}>
        {label}
        {#if required}<span class="tr-field__required" aria-hidden="true">*</span>{/if}
    </label>
    {@render children()}
    {#if error}
        <p class="tr-field__message tr-field__message--error" role="alert">{error}</p>
    {:else if hint}
        <p class="tr-field__message">{hint}</p>
    {/if}
</div>

<style>
    .tr-field {
        display: flex;
        flex-direction: column;
        gap: 5px;
        min-width: 0;
    }

    .tr-field__label {
        color: var(--tr-muted);
        font-size: 12px;
        font-weight: 550;
    }

    .tr-field__required {
        color: var(--tr-accent);
    }

    .tr-field__message {
        margin: 0;
        color: var(--tr-faint);
        font-size: 11.5px;
        line-height: 1.45;
    }

    .tr-field__message--error {
        color: var(--tr-danger);
    }

    :global(html[data-tr-input='touch']) .tr-field {
        gap: 6px;
    }

    :global(html[data-tr-input='touch']) .tr-field__label {
        font-size: 14px;
    }

    :global(html[data-tr-input='touch']) .tr-field__message {
        font-size: 13px;
    }

</style>
