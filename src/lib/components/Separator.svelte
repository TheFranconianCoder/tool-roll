<script lang="ts">
    interface Props {
        orientation?: 'horizontal' | 'vertical';
        label?: string;
        class?: string;
    }

    let { orientation = 'horizontal', label, class: className = '' }: Props = $props();
</script>

{#if orientation === 'vertical'}
    <div
        class={`tr-separator tr-separator--vertical ${className}`}
        role="separator"
        aria-orientation="vertical"
    ></div>
{:else if label}
    <div
        class={`tr-separator tr-separator--labeled ${className}`}
        role="separator"
        aria-orientation="horizontal"
        aria-label={label}
    >
        <span>{label}</span>
    </div>
{:else}
    <div
        class={`tr-separator ${className}`}
        role="separator"
        aria-orientation="horizontal"
    ></div>
{/if}

<style>
    .tr-separator {
        flex: none;
        width: 100%;
        height: 1px;
        background: var(--tr-line);
    }

    .tr-separator--vertical {
        align-self: stretch;
        width: 1px;
        height: auto;
        min-height: 16px;
    }

    .tr-separator--labeled {
        display: flex;
        align-items: center;
        gap: 8px;
        height: auto;
        background: transparent;
        color: var(--tr-faint);
        font-size: 10.5px;
        font-weight: 650;
        letter-spacing: 0.08em;
        line-height: 1;
        text-transform: uppercase;
    }

    .tr-separator--labeled::before,
    .tr-separator--labeled::after {
        content: '';
        flex: 1;
        height: 1px;
        background: var(--tr-line);
    }
</style>
