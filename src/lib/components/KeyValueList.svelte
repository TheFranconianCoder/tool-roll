<script lang="ts">
    import type { KeyValueItem } from '../types';

    interface Props {
        items: KeyValueItem[];
    }

    let { items }: Props = $props();
</script>

<dl class="tr-kv">
    {#each items as item (item.key)}
        <div class="tr-kv__row">
            <dt>{item.key}</dt>
            <dd class={`tr-kv__value ${item.mono ? 'tr-mono' : ''} ${item.tone && item.tone !== 'default' ? `is-${item.tone}` : ''}`}>
                {item.value}
            </dd>
        </div>
    {/each}
</dl>

<style>
    .tr-kv {
        display: flex;
        flex-direction: column;
        margin: 0;
        border: 1px solid var(--tr-line);
        border-radius: var(--tr-radius);
        background: var(--tr-bg-elevated);
        overflow: hidden;
    }

    .tr-kv__row {
        display: grid;
        grid-template-columns: minmax(110px, 0.8fr) minmax(0, 1.6fr);
        align-items: baseline;
        gap: 12px;
        padding: 8px 11px;
        border-bottom: 1px solid var(--tr-line);
    }

    .tr-kv__row:last-child {
        border-bottom: 0;
    }

    .tr-kv dt {
        color: var(--tr-muted);
        font-size: 12px;
    }

    .tr-kv dd {
        margin: 0;
        min-width: 0;
        color: var(--tr-ink-2);
        font-size: 12.5px;
        overflow-wrap: anywhere;
    }

    .tr-kv dd.is-success {
        color: var(--tr-success);
    }

    .tr-kv dd.is-warning {
        color: var(--tr-warning);
    }

    .tr-kv dd.is-danger {
        color: var(--tr-danger);
    }

    @media (max-width: 480px) {
        .tr-kv__row {
            grid-template-columns: minmax(0, 1fr);
            gap: 2px;
        }
    }

    :global(html[data-tr-input='touch']) .tr-kv__row {
        gap: 4px 14px;
        padding: 12px 14px;
    }

    :global(html[data-tr-input='touch']) .tr-kv dt {
        font-size: 13px;
    }

    :global(html[data-tr-input='touch']) .tr-kv dd {
        font-size: 14px;
    }

</style>
