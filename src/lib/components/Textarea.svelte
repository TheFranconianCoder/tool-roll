<script lang="ts">
    interface Props {
        id?: string;
        name?: string;
        value?: string;
        placeholder?: string;
        rows?: number;
        disabled?: boolean;
        invalid?: boolean;
        mono?: boolean;
        readonly?: boolean;
        class?: string;
        oninput?: (value: string) => void;
    }

    let {
        id,
        name,
        value = $bindable(''),
        placeholder,
        rows = 4,
        disabled = false,
        invalid = false,
        mono = false,
        readonly = false,
        class: className = '',
        oninput,
    }: Props = $props();

    function handleInput(event: Event & { currentTarget: HTMLTextAreaElement }): void {
        value = event.currentTarget.value;
        oninput?.(value);
    }
</script>

<textarea
    {id}
    {name}
    {placeholder}
    {rows}
    {disabled}
    {readonly}
    class={`tr-control tr-textarea ${invalid ? 'is-invalid' : ''} ${mono ? 'is-mono' : ''} ${readonly ? 'is-readonly' : ''} ${className}`}
    value={value}
    oninput={handleInput}
    aria-invalid={invalid || undefined}
></textarea>

<style>
    .tr-textarea {
        min-height: 96px;
        padding: 8px 10px;
        resize: vertical;
        line-height: 1.6;
    }

    :global(html[data-tr-input='touch']) textarea.tr-textarea {
        min-height: 120px;
        padding: 10px 12px;
    }

</style>
