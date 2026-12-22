<script lang="ts">
    import SelectMenu from './SelectMenu.svelte';
    import type { SelectOption } from '../types';

    interface Props {
        id?: string;
        name?: string;
        value?: string;
        options: SelectOption[];
        placeholder?: string;
        filterable?: boolean;
        compact?: boolean;
        disabled?: boolean;
        invalid?: boolean;
        ariaLabel?: string;
        class?: string;
        onchange?: (value: string) => void;
    }

    let {
        id,
        name,
        value = $bindable(''),
        options,
        placeholder = 'Select…',
        filterable = false,
        compact = false,
        disabled = false,
        invalid = false,
        ariaLabel,
        class: className = '',
        onchange,
    }: Props = $props();
</script>

<div class={`tr-select ${className}`} data-name={name}>
    <SelectMenu
        {id}
        bind:value
        {options}
        {placeholder}
        {filterable}
        {compact}
        {disabled}
        {invalid}
        ariaLabel={ariaLabel ?? placeholder}
        {onchange}
    />
</div>

<style>
    .tr-select {
        min-width: 0;
    }
</style>
