<script lang="ts">
    import type { TableColumn } from '../types';

    interface Props {
        columns: TableColumn[];
        rows: Record<string, unknown>[];
        caption?: string;
        dense?: boolean;
        emptyText?: string;
    }

    let { columns, rows, caption, dense = false, emptyText = 'No rows' }: Props = $props();

    function display(value: unknown): string {
        if (value === null || value === undefined || value === '') return '—';
        return String(value);
    }
</script>

<div class="tr-table-wrap">
    <table class={`tr-table ${dense ? 'tr-table--dense' : ''}`}>
        {#if caption}<caption>{caption}</caption>{/if}
        <thead>
            <tr>
                {#each columns as column (column.key)}
                    <th scope="col" style:text-align={column.align ?? 'left'}>{column.label}</th>
                {/each}
            </tr>
        </thead>
        <tbody>
            {#if rows.length === 0}
                <tr>
                    <td class="tr-table__empty" colspan={columns.length}>{emptyText}</td>
                </tr>
            {:else}
                {#each rows as row, index (index)}
                    <tr>
                        {#each columns as column (column.key)}
                            <td
                                style:text-align={column.align ?? 'left'}
                                class={column.mono ? 'tr-mono' : ''}
>
                                {display(row[column.key])}
                            </td>
                        {/each}
                    </tr>
                {/each}
            {/if}
        </tbody>
    </table>
</div>

<style>
    .tr-table-wrap {
        min-width: 0;
        overflow-x: auto;
        border: 1px solid var(--tr-line);
        border-radius: var(--tr-radius);
        background: var(--tr-bg-elevated);
    }

    .tr-table {
        width: 100%;
        border-collapse: collapse;
        color: var(--tr-ink-2);
        font-size: 12.5px;
    }

    .tr-table caption {
        padding: 9px 11px;
        border-bottom: 1px solid var(--tr-line);
        color: var(--tr-muted);
        font-size: 11.5px;
        text-align: left;
    }

    .tr-table th {
        padding: 8px 11px;
        border-bottom: 1px solid var(--tr-line);
        color: var(--tr-faint);
        font-size: 10.5px;
        font-weight: 650;
        letter-spacing: 0.07em;
        text-transform: uppercase;
        white-space: nowrap;
    }

    .tr-table td {
        padding: 8px 11px;
        border-bottom: 1px solid var(--tr-line);
        vertical-align: middle;
    }

    .tr-table tbody tr:last-child td {
        border-bottom: 0;
    }

    @media (hover: hover) {
        .tr-table tbody tr:hover td {
            background: var(--tr-bg-hover);
        }
    }

    .tr-table--dense th,
    .tr-table--dense td {
        padding: 5px 9px;
    }

    .tr-table__empty {
        padding: 18px 11px;
        color: var(--tr-muted);
        text-align: center;
    }

    :global(html[data-tr-input='touch']) .tr-table-wrap {
        -webkit-overflow-scrolling: touch;
    }

    :global(html[data-tr-input='touch']) .tr-table {
        font-size: 14px;
    }

    :global(html[data-tr-input='touch']) .tr-table caption {
        padding: 12px 14px;
        font-size: 13px;
    }

    :global(html[data-tr-input='touch']) .tr-table th {
        padding: 10px 14px;
        font-size: 12px;
    }

    :global(html[data-tr-input='touch']) .tr-table td {
        padding: 12px 14px;
    }

    :global(html[data-tr-input='touch']) .tr-table--dense th,
    :global(html[data-tr-input='touch']) .tr-table--dense td {
        padding: 10px 12px;
    }

    :global(html[data-tr-input='touch']) .tr-table__empty {
        padding: 24px 14px;
        font-size: 14px;
    }

</style>
