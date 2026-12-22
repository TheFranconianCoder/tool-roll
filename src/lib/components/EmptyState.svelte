<script lang="ts">
    import type { Snippet } from 'svelte';

    import Icon from './Icon.svelte';
    import type { IconName } from '../icons';

    interface Props {
        icon?: IconName;
        title: string;
        text?: string;
        children?: Snippet;
    }

    let { icon = 'info', title, text, children }: Props = $props();
</script>

<div class="tr-empty">
    <span class="tr-empty__icon"><Icon name={icon} size={20} /></span>
    <div class="tr-empty__title">{title}</div>
    {#if text}<p class="tr-empty__text">{text}</p>{/if}
    {#if children}<div class="tr-empty__actions">{@render children()}</div>{/if}
</div>

<style>
    .tr-empty {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 28px 18px;
        color: var(--tr-muted);
        text-align: center;
    }

    .tr-empty__icon {
        display: grid;
        width: 40px;
        height: 40px;
        margin-bottom: 10px;
        place-items: center;
        border: 1px solid var(--tr-line);
        border-radius: 50%;
        background: var(--tr-bg-muted);
        color: var(--tr-muted);
    }

    .tr-empty__title {
        color: var(--tr-ink);
        font-size: 13.5px;
        font-weight: 600;
    }

    .tr-empty__text {
        max-width: 38ch;
        margin: 4px 0 0;
        color: var(--tr-muted);
        font-size: 12.5px;
        line-height: 1.55;
    }

    .tr-empty__actions {
        display: flex;
        align-items: center;
        gap: 6px;
        margin-top: 14px;
    }
</style>
