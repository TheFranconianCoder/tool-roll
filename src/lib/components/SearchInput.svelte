<script lang="ts">
    import Icon from './Icon.svelte';

    interface Props {
        id?: string;
        value?: string;
        placeholder?: string;
        disabled?: boolean;
        ariaLabel?: string;
        class?: string;
        oninput?: (value: string) => void;
    }

    let {
        id,
        value = $bindable(''),
        placeholder = 'Search…',
        disabled = false,
        ariaLabel,
        class: className = '',
        oninput,
    }: Props = $props();

    function update(next: string): void {
        value = next;
        oninput?.(next);
    }
</script>

<div class="tr-search {className}">
    <span class="tr-search__icon"><Icon name="search" size={14} /></span>
    <input
        {id}
        type="search"
        class="tr-control tr-search__input"
        {placeholder}
        {disabled}
        aria-label={ariaLabel ?? placeholder}
        value={value}
        oninput={event => update(event.currentTarget.value)}
    />
    {#if value !== ''}
        <button
            type="button"
            class="tr-search__clear"
            aria-label="Clear search"
            {disabled}
            onclick={() => update('')}
>
            <Icon name="close" size={12} />
        </button>
    {/if}
</div>

<style>
    .tr-search {
        position: relative;
        display: flex;
        align-items: center;
        min-width: 0;
    }

    .tr-search__icon {
        position: absolute;
        top: 0;
        bottom: 0;
        left: 10px;
        z-index: 1;
        display: inline-flex;
        align-items: center;
        color: var(--tr-faint);
        pointer-events: none;
    }

    .tr-search__input {
        height: 34px;
        padding: 0 30px 0 32px;
        appearance: none;
    }

    .tr-search__input::-webkit-search-cancel-button,
    .tr-search__input::-webkit-search-decoration,
    .tr-search__input::-webkit-search-results-button,
    .tr-search__input::-webkit-search-results-decoration {
        -webkit-appearance: none;
        appearance: none;
        display: none;
    }

    .tr-search__clear {
        position: absolute;
        top: 0;
        right: 5px;
        bottom: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 22px;
        height: 22px;
        margin-block: auto;
        padding: 0;
        border: 0;
        border-radius: 4px;
        background: transparent;
        color: var(--tr-faint);
        cursor: pointer;
    }

    @media (hover: hover) {
        .tr-search__clear:hover {
            background: var(--tr-bg-hover);
            color: var(--tr-ink);
        }
    }

    .tr-search__clear:focus-visible {
        outline: 2px solid var(--tr-accent);
        outline-offset: 1px;
    }

    :global(html[data-tr-input='touch']) input.tr-search__input {
        height: var(--tr-touch-control-height);
        padding: 0 44px 0 38px;
        font-size: var(--tr-touch-input-font-size);
    }

    :global(html[data-tr-input='touch']) .tr-search__clear {
        right: 2px;
        width: 44px;
        height: 44px;
    }

</style>
