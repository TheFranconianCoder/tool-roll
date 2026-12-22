<script lang="ts">
    import type { Snippet } from 'svelte';

    interface Props {
        icon?: boolean;
        label?: string;
        children: Snippet;
    }

    let { icon = false, label, children }: Props = $props();
</script>

<kbd class={`tr-kbd ${icon ? 'tr-kbd--icon' : ''}`} aria-label={label}>{@render children()}</kbd>

<style>
    .tr-kbd {
        box-sizing: border-box;
        display: inline-block;
        min-width: 19px;
        height: 20px;
        padding: 0 5px;
        border: 1px solid var(--tr-line);
        border-bottom-color: var(--tr-line-strong);
        border-radius: 4px;
        background: var(--tr-bg-muted);
        color: var(--tr-muted);
        font-family: var(--tr-font-mono);
        font-size: 10.5px;
        line-height: 1;
        text-align: center;
        vertical-align: middle;
        white-space: nowrap;
        align-content: center;
        text-box-trim: trim-both;
        text-box-edge: cap alphabetic;
        text-rendering: geometricPrecision;
    }

    .tr-kbd--icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 21px;
        padding: 0 4px;
    }
</style>
