<script lang="ts">
    import Icon from './Icon.svelte';
    import Kbd from './Kbd.svelte';
    import type { IconName } from '../icons';

    interface Props {
        keys: string;
    }

    let { keys }: Props = $props();

    const iconKeys: Record<string, { icon: IconName; label: string }> = {
        '⌘': { icon: 'command', label: 'Command' },
        Cmd: { icon: 'command', label: 'Command' },
        Command: { icon: 'command', label: 'Command' },
        '⇧': { icon: 'shift', label: 'Shift' },
        Shift: { icon: 'shift', label: 'Shift' },
    };

    const tokens = $derived(keys.split(/[\s+]+/).filter(Boolean));
</script>

<span class="tr-shortcut" aria-label={keys}>
    {#each tokens as token (token)}
        {#if iconKeys[token]}
            <Kbd icon label={iconKeys[token].label}>
                <Icon name={iconKeys[token].icon} size={12} />
            </Kbd>
        {:else}
            <Kbd>{token}</Kbd>
        {/if}
    {/each}
</span>

<style>
    .tr-shortcut {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        vertical-align: middle;
        white-space: nowrap;
    }
</style>
