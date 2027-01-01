<script lang="ts">
    import type { HTMLInputAttributes } from 'svelte/elements';

    interface Props {
        id?: string;
        name?: string;
        type?: string;
        value?: string;
        placeholder?: string;
        disabled?: boolean;
        invalid?: boolean;
        mono?: boolean;
        readonly?: boolean;
        autocomplete?: HTMLInputAttributes['autocomplete'];
        class?: string;
        oninput?: (value: string) => void;
    }

    let {
        id,
        name,
        type = 'text',
        value = $bindable(''),
        placeholder,
        disabled = false,
        invalid = false,
        mono = false,
        readonly = false,
        autocomplete,
        class: className = '',
        oninput,
    }: Props = $props();

    function handleInput(event: Event & { currentTarget: HTMLInputElement }): void {
        value = event.currentTarget.value;
        oninput?.(value);
    }
</script>

<input
    {id}
    {name}
    {type}
    {placeholder}
    {disabled}
    {readonly}
    {autocomplete}
    class={`tr-control tr-input ${invalid ? 'is-invalid' : ''} ${mono ? 'is-mono' : ''} ${readonly ? 'is-readonly' : ''} ${className}`}
    value={value}
    oninput={handleInput}
    aria-invalid={invalid || undefined}
/>

<style>
    .tr-input {
        height: 34px;
        padding: 0 10px;
    }

    :global(html[data-tr-input='touch']) input.tr-input {
        height: var(--tr-touch-control-height);
        padding: 0 12px;
    }

</style>
