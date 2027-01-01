<script lang="ts">
    interface Props {
        id?: string;
        checked?: boolean;
        disabled?: boolean;
        label?: string;
        description?: string;
    }

    let { id, checked = $bindable(false), disabled = false, label, description }: Props = $props();
</script>

<button
    {id}
    type="button"
    role="switch"
    class={`tr-switch ${disabled ? 'is-disabled' : ''}`}
    aria-checked={checked}
    aria-label={label && !description ? label : undefined}
    {disabled}
    onclick={() => (checked = !checked)}
>
    <span class="tr-switch__track" aria-hidden="true"><span class="tr-switch__thumb"></span></span>
    {#if label || description}
        <span class="tr-switch__text">
            {#if label}{label}{/if}
            {#if description}<span class="tr-switch__description">{description}</span>{/if}
        </span>
    {/if}
</button>

<style>
    .tr-switch {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 0;
        border: 0;
        background: transparent;
        color: var(--tr-ink-2);
        font-family: inherit;
        font-size: 13px;
        text-align: left;
        cursor: pointer;
    }

    .tr-switch.is-disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }

    .tr-switch:focus-visible {
        outline: 2px solid var(--tr-accent);
        outline-offset: 3px;
        border-radius: 4px;
    }

    .tr-switch__track {
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        flex: none;
        width: 30px;
        height: 17px;
        padding: 0 2px;
        border: 1px solid var(--tr-line-strong);
        border-radius: var(--tr-radius-pill);
        background: var(--tr-bg-muted);
        transition:
            background 0.16s var(--tr-ease),
            border-color 0.16s var(--tr-ease);
    }

    .tr-switch__thumb {
        width: 11px;
        height: 11px;
        border-radius: 50%;
        background: var(--tr-muted);
        transition:
            margin-left 0.16s var(--tr-ease),
            background 0.16s var(--tr-ease);
    }

    .tr-switch[aria-checked='true'] .tr-switch__track {
        border-color: var(--tr-accent);
        background: var(--tr-accent);
    }

    .tr-switch[aria-checked='true'] .tr-switch__thumb {
        margin-left: 13px;
        background: var(--tr-accent-ink);
    }

    .tr-switch__text {
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 0;
        line-height: 1;
    }

    .tr-switch__description {
        color: var(--tr-muted);
        font-size: 11.5px;
        line-height: 1.4;
    }

    :global(html[data-tr-input='touch']) .tr-switch {
        gap: 12px;
        min-height: var(--tr-touch-row-height);
        padding: 4px 0;
        font-size: 15px;
        line-height: 1.3;
    }

    :global(html[data-tr-input='touch']) .tr-switch__track {
        width: 44px;
        height: 26px;
        padding: 0 3px;
    }

    :global(html[data-tr-input='touch']) .tr-switch__thumb {
        width: 18px;
        height: 18px;
    }

    :global(html[data-tr-input='touch']) .tr-switch[aria-checked='true'] .tr-switch__thumb {
        margin-left: 18px;
    }

    :global(html[data-tr-input='touch']) .tr-switch__description {
        font-size: 13px;
        line-height: 1.4;
    }

</style>
