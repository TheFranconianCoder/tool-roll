<script lang="ts">
    import type { RadioOption } from '../types';

    interface Props {
        name: string;
        value?: string;
        options: RadioOption[];
        legend?: string;
        disabled?: boolean;
        onchange?: (value: string) => void;
    }

    let {
        name,
        value = $bindable(''),
        options,
        legend,
        disabled = false,
        onchange,
    }: Props = $props();

    function select(next: string): void {
        value = next;
        onchange?.(next);
    }
</script>

<div class="tr-radio-group" role="radiogroup" aria-label={legend ?? name}>
    {#each options as option (option.value)}
        <label class={`tr-radio ${disabled || option.disabled ? 'is-disabled' : ''}`}>
            <input
                type="radio"
                {name}
                value={option.value}
                checked={value === option.value}
                disabled={disabled || option.disabled}
                onchange={() => select(option.value)}
            />
            <span class="tr-radio__dot" aria-hidden="true"></span>
            <span class="tr-radio__text">
                {option.label}
                {#if option.description}
                    <span class="tr-radio__description">{option.description}</span>
                {/if}
            </span>
        </label>
    {/each}
</div>

<style>
    .tr-radio-group {
        display: flex;
        flex-direction: column;
        gap: 9px;
    }

    .tr-radio {
        position: relative;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        color: var(--tr-ink-2);
        font-size: 13px;
        cursor: pointer;
    }

    .tr-radio.is-disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }

    .tr-radio input {
        position: absolute;
        width: 1px;
        height: 1px;
        opacity: 0;
    }

    .tr-radio__dot {
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        width: 16px;
        height: 16px;
        border: 1px solid var(--tr-line-strong);
        border-radius: 50%;
        background: var(--tr-bg-input);
    }

    .tr-radio__dot::after {
        content: '';
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: var(--tr-accent);
        opacity: 0;
        transform: scale(0.5);
        transition:
            opacity 0.12s var(--tr-ease),
            transform 0.12s var(--tr-ease);
    }

    .tr-radio input:checked + .tr-radio__dot {
        border-color: var(--tr-accent);
    }

    .tr-radio input:checked + .tr-radio__dot::after {
        opacity: 1;
        transform: scale(1);
    }

    .tr-radio input:focus-visible + .tr-radio__dot {
        outline: 2px solid var(--tr-accent);
        outline-offset: 2px;
    }

    .tr-radio__text {
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 0;
        line-height: 1;
    }

    .tr-radio__description {
        color: var(--tr-muted);
        font-size: 11.5px;
        line-height: 1.4;
    }

    :global(html[data-tr-input='touch']) .tr-radio-group {
        gap: 4px;
    }

    :global(html[data-tr-input='touch']) .tr-radio {
        gap: 12px;
        min-height: var(--tr-touch-row-height);
        padding: 4px 0;
        font-size: 15px;
        line-height: 1.3;
    }

    :global(html[data-tr-input='touch']) .tr-radio__dot {
        width: 22px;
        height: 22px;
    }

    :global(html[data-tr-input='touch']) .tr-radio__dot::after {
        width: 10px;
        height: 10px;
    }

    :global(html[data-tr-input='touch']) .tr-radio__description {
        font-size: 13px;
        line-height: 1.4;
    }

</style>
