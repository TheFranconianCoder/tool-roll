<script lang="ts">
    import type { Snippet } from 'svelte';

    interface Props {
        id?: string;
        checked?: boolean;
        disabled?: boolean;
        description?: string;
        children?: Snippet;
    }

    let { id, checked = $bindable(false), disabled = false, description, children }: Props = $props();
</script>

<label class={`tr-checkbox ${disabled ? 'is-disabled' : ''}`}>
    <input {id} type="checkbox" bind:checked {disabled} />
    <span class="tr-checkbox__box" aria-hidden="true">
        <svg viewBox="0 0 12 12" width="12" height="12">
            <path
                d="M2.5 6.2 5 8.7 9.5 3.5"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
            />
        </svg>
    </span>
    {#if children || description}
        <span class="tr-checkbox__text">
            {#if children}{@render children()}{/if}
            {#if description}<span class="tr-checkbox__description">{description}</span>{/if}
        </span>
    {/if}
</label>

<style>
    .tr-checkbox {
        position: relative;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        color: var(--tr-ink-2);
        font-size: 13px;
        cursor: pointer;
        user-select: none;
    }

    .tr-checkbox.is-disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }

    .tr-checkbox input {
        position: absolute;
        width: 1px;
        height: 1px;
        opacity: 0;
    }

    .tr-checkbox__box {
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        width: 16px;
        height: 16px;
        border: 1px solid var(--tr-line-strong);
        border-radius: 4px;
        background: var(--tr-bg-input);
        color: var(--tr-accent-ink);
        transition:
            background 0.14s var(--tr-ease),
            border-color 0.14s var(--tr-ease);
    }

    .tr-checkbox__box svg {
        opacity: 0;
        transition: opacity 0.12s var(--tr-ease);
    }

    .tr-checkbox input:checked + .tr-checkbox__box {
        border-color: var(--tr-accent);
        background: var(--tr-accent);
    }

    .tr-checkbox input:checked + .tr-checkbox__box svg {
        opacity: 1;
    }

    .tr-checkbox input:focus-visible + .tr-checkbox__box {
        outline: 2px solid var(--tr-accent);
        outline-offset: 2px;
    }

    .tr-checkbox__text {
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 0;
        line-height: 1;
    }

    .tr-checkbox__description {
        color: var(--tr-muted);
        font-size: 11.5px;
        line-height: 1.4;
    }

    :global(html[data-tr-input='touch']) .tr-checkbox {
        gap: 12px;
        min-height: var(--tr-touch-row-height);
        padding: 4px 0;
        font-size: 15px;
        line-height: 1.3;
    }

    :global(html[data-tr-input='touch']) .tr-checkbox__box {
        width: 22px;
        height: 22px;
        border-radius: 5px;
    }

    :global(html[data-tr-input='touch']) .tr-checkbox__box svg {
        width: 15px;
        height: 15px;
    }

    :global(html[data-tr-input='touch']) .tr-checkbox__description {
        font-size: 13px;
        line-height: 1.4;
    }

</style>
