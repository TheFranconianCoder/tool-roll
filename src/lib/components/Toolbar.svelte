<script lang="ts">
    import type { Snippet } from 'svelte';

    interface Props {
        ariaLabel?: string;
        class?: string;
        children: Snippet;
    }

    let { ariaLabel = 'Toolbar', class: className = '', children }: Props = $props();
</script>

<div class={`tr-toolbar ${className}`} role="toolbar" aria-label={ariaLabel}>
    {@render children()}
</div>

<style>
    .tr-toolbar {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
        min-width: 0;
    }
</style>
