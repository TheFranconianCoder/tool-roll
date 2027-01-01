<script lang="ts">
    import IconButton from './IconButton.svelte';

    interface Props {
        value?: string;
        locale?: string;
        min?: string;
        max?: string;
        onchange?: (value: string) => void;
    }

    let { value = $bindable(''), locale = 'en-US', min, max, onchange }: Props = $props();

    function pad(value: number): string {
        return String(value).padStart(2, '0');
    }

    function toIso(date: Date): string {
        return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    }

    function fromIso(input?: string): Date | null {
        if (!input) return null;
        const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input);
        if (!match) return null;
        const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
        return Number.isNaN(date.getTime()) ? null : date;
    }

    const today = new Date();
    const todayIso = toIso(today);
    const initial = fromIso(value) ?? today;

    let viewYear = $state(initial.getFullYear());
    let viewMonth = $state(initial.getMonth());

    $effect(() => {
        const selected = fromIso(value);
        if (!selected) return;
        viewYear = selected.getFullYear();
        viewMonth = selected.getMonth();
    });

    const monthLabel = $derived(
        new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(
            new Date(viewYear, viewMonth, 1)
        )
    );

    const weekdays = $derived(
        Array.from({ length: 7 }, (_, index) =>
            new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(new Date(2024, 0, 1 + index))
        )
    );

    const cells = $derived.by(() => {
        const first = new Date(viewYear, viewMonth, 1);
        const offset = (first.getDay() + 6) % 7;
        const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
        const prevMonthDays = new Date(viewYear, viewMonth, 0).getDate();
        const result: Array<{ iso: string; day: number; inMonth: boolean }> = [];

        for (let index = offset - 1; index>= 0; index -= 1) {
            const day = prevMonthDays - index;
            const date = new Date(viewYear, viewMonth - 1, day);
            result.push({ iso: toIso(date), day, inMonth: false });
        }
        for (let day = 1; day <= daysInMonth; day += 1) {
            const date = new Date(viewYear, viewMonth, day);
            result.push({ iso: toIso(date), day, inMonth: true });
        }
        let nextDay = 1;
        while (result.length % 7 !== 0) {
            const date = new Date(viewYear, viewMonth + 1, nextDay);
            result.push({ iso: toIso(date), day: nextDay, inMonth: false });
            nextDay += 1;
        }
        return result;
    });

    function changeMonth(delta: number): void {
        const target = new Date(viewYear, viewMonth + delta, 1);
        viewYear = target.getFullYear();
        viewMonth = target.getMonth();
    }

    function disabled(iso: string): boolean {
        return (min != null && iso < min) || (max != null && iso > max);
    }

    function select(cell: { iso: string; day: number; inMonth: boolean }): void {
        if (disabled(cell.iso)) return;
        value = cell.iso;
        if (!cell.inMonth) {
            const selected = fromIso(cell.iso);
            if (selected) {
                viewYear = selected.getFullYear();
                viewMonth = selected.getMonth();
            }
        }
        onchange?.(cell.iso);
    }
</script>

<div class="tr-calendar">
    <div class="tr-calendar__head">
        <IconButton icon="chevron-left" label="Previous month" size="sm" onclick={() => changeMonth(-1)} />
        <span class="tr-calendar__month">{monthLabel}</span>
        <IconButton icon="chevron-right" label="Next month" size="sm" onclick={() => changeMonth(1)} />
    </div>
    <div class="tr-calendar__weekdays" aria-hidden="true">
        {#each weekdays as weekday (weekday)}
            <span>{weekday}</span>
        {/each}
    </div>
    <div class="tr-calendar__grid" role="grid">
        {#each cells as cell (cell.iso)}
            <button
                type="button"
                class={`tr-calendar__day ${cell.inMonth ? '' : 'is-outside'} ${value === cell.iso ? 'is-selected' : ''} ${todayIso === cell.iso ? 'is-today' : ''}`}
                disabled={disabled(cell.iso)}
                onclick={() => select(cell)}
>
                {cell.day}
            </button>
        {/each}
    </div>
</div>

<style>
    .tr-calendar {
        padding: 9px;
        border: 1px solid var(--tr-line);
        border-radius: var(--tr-radius);
        background: var(--tr-bg-elevated);
        box-shadow: var(--tr-shadow-1);
    }

    .tr-calendar__head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        margin-bottom: 7px;
    }

    .tr-calendar__month {
        color: var(--tr-ink);
        font-size: 13px;
        font-weight: 600;
    }

    .tr-calendar__weekdays,
    .tr-calendar__grid {
        display: grid;
        grid-template-columns: repeat(7, minmax(0, 1fr));
        gap: 2px;
    }

    .tr-calendar__weekdays {
        margin-bottom: 3px;
        color: var(--tr-faint);
        font-size: 9.5px;
        font-weight: 650;
        letter-spacing: 0.04em;
        text-align: center;
        text-transform: uppercase;
    }

    .tr-calendar__day {
        box-sizing: border-box;
        display: flex;
        align-items: center;
        justify-content: center;
        height: 28px;
        padding: 0;
        border: 1px solid transparent;
        border-radius: var(--tr-radius-sm);
        background: transparent;
        color: var(--tr-ink-2);
        font-family: inherit;
        font-size: 12px;
        font-variant-numeric: tabular-nums;
        line-height: 1;
        cursor: pointer;
    }

    @media (hover: hover) {
        .tr-calendar__day:hover:not(:disabled) {
            background: var(--tr-bg-hover);
            color: var(--tr-ink);
        }
    }

    .tr-calendar__day.is-outside {
        color: var(--tr-faint);
    }

    .tr-calendar__day.is-today {
        border-color: var(--tr-line-strong);
        font-weight: 650;
    }

    @media (hover: hover) {
        .tr-calendar__day.is-selected,
        .tr-calendar__day.is-selected:hover {
            border-color: var(--tr-accent);
            background: var(--tr-accent);
            color: var(--tr-accent-ink);
            font-weight: 650;
        }
    }

    .tr-calendar__day:focus-visible {
        outline: 2px solid var(--tr-accent);
        outline-offset: 1px;
    }

    .tr-calendar__day:disabled {
        opacity: 0.35;
        cursor: not-allowed;
    }

    :global(html[data-tr-input='touch']) .tr-calendar {
        padding: 10px;
    }

    :global(html[data-tr-input='touch']) .tr-calendar__head {
        gap: 8px;
        margin-bottom: 8px;
        min-height: 44px;
    }

    :global(html[data-tr-input='touch']) .tr-calendar__month {
        font-size: 15px;
    }

    :global(html[data-tr-input='touch']) .tr-calendar__head :global(.tr-icon-btn) {
        width: 44px;
        height: 44px;
    }

    :global(html[data-tr-input='touch']) .tr-calendar__weekdays {
        margin-bottom: 5px;
        font-size: 11px;
    }

    :global(html[data-tr-input='touch']) .tr-calendar__weekdays,
    :global(html[data-tr-input='touch']) .tr-calendar__grid {
        gap: 3px;
    }

    :global(html[data-tr-input='touch']) .tr-calendar__day {
        height: 42px;
        border-radius: var(--tr-radius-sm);
        font-size: 14px;
    }

</style>
