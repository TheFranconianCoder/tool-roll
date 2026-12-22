<script lang="ts">
    import Skeleton from './Skeleton.svelte';

    interface Props {
        rows?: number;
        avatar?: boolean;
    }

    let { rows = 3, avatar = true }: Props = $props();
</script>

<div class="tr-loading-block" role="status" aria-label="Loading">
    {#if avatar}<Skeleton circle height="38px" />{/if}
    <div class="tr-loading-block__lines">
        <Skeleton width="42%" height="11px" />
        {#each Array.from({ length: rows }) as _, index (index)}
            <Skeleton width={index === rows - 1 ? '64%' : '100%'} height="10px" />
        {/each}
    </div>
</div>

<style>
    .tr-loading-block {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px;
        border: 1px solid var(--tr-line);
        border-radius: var(--tr-radius);
        background: var(--tr-bg-elevated);
    }

    .tr-loading-block__lines {
        display: flex;
        flex: 1;
        flex-direction: column;
        gap: 7px;
        min-width: 0;
    }
</style>
