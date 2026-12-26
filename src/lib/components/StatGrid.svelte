<script lang="ts">
    import type { Snippet } from 'svelte';

    interface Props {
        /** Fixed column count across the full available card width. */
        columns?: number;
        ariaLabel?: string;
        class?: string;
        children: Snippet;
    }

    let { columns = 4, ariaLabel, class: className = '', children }: Props = $props();

    const count = $derived(Math.max(1, Math.floor(columns)));
</script>

<div
    class={`tr-stat-grid ${className}`}
    style={`--tr-stat-grid-columns: ${count}`}
    data-columns={count}
    role={ariaLabel ? 'group' : undefined}
    aria-label={ariaLabel}
>
    {@render children()}
</div>

<style>
    .tr-stat-grid {
        display: grid;
        grid-template-columns: repeat(var(--tr-stat-grid-columns, 4), minmax(0, 1fr));
        gap: 8px;
        width: 100%;
        min-width: 0;
    }

    @media (max-width: 640px) {
        .tr-stat-grid[data-columns='4'] {
            grid-template-columns: repeat(2, minmax(0, 1fr));
        }
    }

    @media (max-width: 560px) {
        .tr-stat-grid[data-columns='3'] {
            grid-template-columns: minmax(0, 1fr);
        }
    }
</style>
