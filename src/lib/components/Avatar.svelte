<script lang="ts">
    interface Props {
        src?: string;
        name?: string;
        size?: 'sm' | 'md' | 'lg' | 'xl';
        class?: string;
    }

    let { src, name = 'Avatar', size = 'md', class: className = '' }: Props = $props();

    let failed = $state(false);

    $effect(() => {
        if (src) failed = false;
    });

    const initials = $derived(
        name
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map(part => part[0]?.toUpperCase() ?? '')
            .join('')
    );
</script>

<span class={`tr-avatar tr-avatar--${size} ${className}`} role="img" aria-label={name}>
    {#if src && !failed}
        <img {src} alt="" onerror={() => (failed = true)} />
    {:else}
        <span class="tr-avatar__fallback" aria-hidden="true">{initials || '?'}</span>
    {/if}
</span>

<style>
    .tr-avatar {
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        width: 32px;
        height: 32px;
        overflow: hidden;
        border: 1px solid var(--tr-line);
        border-radius: 50%;
        background: var(--tr-bg-muted);
        color: var(--tr-ink-2);
        font-size: 11px;
        font-weight: 650;
        line-height: 1;
        vertical-align: middle;
        user-select: none;
    }

    .tr-avatar img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
    }

    .tr-avatar--sm {
        width: 24px;
        height: 24px;
        font-size: 9px;
    }

    .tr-avatar--lg {
        width: 40px;
        height: 40px;
        font-size: 13px;
    }

    .tr-avatar--xl {
        width: 56px;
        height: 56px;
        font-size: 16px;
    }

    .tr-avatar__fallback {
        display: block;
        line-height: 1;
    }
</style>
