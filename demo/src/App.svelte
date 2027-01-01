<script lang="ts">
    import { onMount, tick } from 'svelte';

    import {
        Accordion,
        ActionMenu,
        Alert,
        AppLayout,
        Avatar,
        Badge,
        Breadcrumb,
        Button,
        Calendar,
        Card,
        Checkbox,
        Chip,
        CodeBlock,
        Combobox,
        CommandPalette,
        ConfirmDialog,
        DatePicker,
        Dialog,
        DiffView,
        Drawer,
        EmptyState,
        Fieldset,
        FormField,
        Icon,
        IconButton,
        Input,
        Kbd,
        KeyValueList,
        Lamp,
        ListRow,
        LoadingBlock,
        LogLine,
        MultiSelect,
        PageHeader,
        Pagination,
        ProgressBar,
        RadioGroup,
        RangeSlider,
        SearchInput,
        SectionList,
        Segmented,
        Select,
        Separator,
        Shortcut,
        SidebarNav,
        Skeleton,
        Spinner,
        Stat,
        StatGrid,
        StatusTile,
        Switch,
        Table,
        Tabs,
        Textarea,
        Timeline,
        ToastHost,
        Toggle,
        Toolbar,
        Tooltip,
        VirtualList,
        applyThemePreset,
        icons,
        inputProfile,
        inputProfileLabel,
        setInputProfileOverride,
        themePresets,
        toast,
        type AccordionItem,
        type BreadcrumbItem,
        type CommandItem,
        type DiffLine,
        type IconName,
        type KeyValueItem,
        type LogLevel,
        type MenuItem,
        type NavItem,
        type RadioOption,
        type SectionListSection,
        type SegmentOption,
        type SelectMenuOption,
        type SelectOption,
        type TableColumn,
        type TabItem,
        type ThemeMode,
        type ThemePreset,
        type TimelineItem,
        type ToastTone,
    } from 'tool-roll';

    import DemoCard from './DemoCard.svelte';
    import { sourceModal } from './sourceModal.svelte';

    interface CatalogSection {
        id: string;
        label: string;
        summary: string;
        components: string[];
        icon: IconName;
    }

    const sections: CatalogSection[] = [
        {
            id: 'layouts',
            label: 'Layouts',
            icon: 'monitor',
            summary: 'Application shells with optional collapsible sidebar, mandatory top bar, headers, navigation and structural primitives.',
            components: ['AppLayout', 'BottomNav', 'Card', 'PageHeader', 'Breadcrumb', 'Toolbar', 'SidebarNav', 'Avatar', 'Separator'],
        },
        {
            id: 'tokens',
            label: 'Design tokens',
            icon: 'spark',
            summary: 'Palette, typography, radii and theme tokens for light and dark surfaces.',
            components: ['Palette', 'Typography', 'Icons'],
        },
        {
            id: 'actions',
            label: 'Buttons & indicators',
            icon: 'play',
            summary: 'Buttons, toggles, tooltips, status lamps, badges, chips and shortcuts.',
            components: ['Button', 'IconButton', 'Toggle', 'Tooltip', 'Badge', 'Chip', 'Kbd', 'Lamp', 'Shortcut', 'Spinner'],
        },
        {
            id: 'forms',
            label: 'Forms & selections',
            icon: 'edit',
            summary: 'Inputs, menus, checkboxes, switches, radios, sliders, calendars and pickers.',
            components: [
                'FormField',
                'Fieldset',
                'Input',
                'Textarea',
                'SearchInput',
                'Select',
                'SelectMenu',
                'Combobox',
                'MultiSelect',
                'Checkbox',
                'Switch',
                'Segmented',
                'RadioGroup',
                'RangeSlider',
                'Calendar',
                'DatePicker',
            ],
        },
        {
            id: 'lists',
            label: 'Lists, diff & code',
            icon: 'list',
            summary: 'Interactive rows, detail lists, windowed lists, highlighted code, unified diffs and log lines.',
            components: ['ListRow', 'SectionList', 'KeyValueList', 'VirtualList', 'CodeBlock', 'DiffView', 'LogLine'],
        },
        {
            id: 'data',
            label: 'Data & indicators',
            icon: 'activity',
            summary: 'Stats, status metrics, determinate progress bars and dense tables.',
            components: ['Stat', 'StatGrid', 'StatusTile', 'ProgressBar', 'Table'],
        },
        {
            id: 'navigation',
            label: 'Navigation & disclosure',
            icon: 'menu',
            summary: 'Tabs, accordions, pagination and vertical event history.',
            components: ['Tabs', 'Accordion', 'Pagination', 'Timeline'],
        },
        {
            id: 'feedback',
            label: 'Alerts & feedback',
            icon: 'info',
            summary: 'Inline alerts, toasts, empty states and loading placeholders.',
            components: ['Alert', 'ToastHost', 'EmptyState', 'Skeleton', 'LoadingBlock'],
        },
        {
            id: 'overlays',
            label: 'Dialogs & palette',
            icon: 'layers',
            summary: 'Dialogs, drawers, anchored menus and the keyboard command palette.',
            components: ['Dialog', 'ConfirmDialog', 'ActionMenu', 'Drawer', 'CommandPalette'],
        },
        {
            id: 'themes',
            label: 'Themes',
            icon: 'sun',
            summary: 'Selectable colour presets with the Studio default and modern variants for light and dark modes.',
            components: ['Theme presets', 'Palette preview'],
        },
    ];

    const catalogItems: NavItem[] = [
        { id: 'overview', label: 'Overview', href: '#overview', icon: 'grid' },
        ...sections.map(section => ({
            id: section.id,
            label: section.label,
            href: `#${section.id}`,
            icon: section.icon,
        })),
    ];

    const iconNames = Object.keys(icons) as IconName[];

    const swatches = [
        { name: 'Page background', token: '--tr-bg', light: '#f7f5f1', dark: '#0c0f13' },
        { name: 'Sidebar', token: '--tr-bg-sidebar', light: '#f2efe9', dark: '#0f1318' },
        { name: 'Elevated surface', token: '--tr-bg-elevated', light: '#fffefb', dark: '#141920' },
        { name: 'Muted surface', token: '--tr-bg-muted', light: '#efebe4', dark: '#191f27' },
        { name: 'Structural line', token: '--tr-line-strong', light: '#d4ccbe', dark: '#303a46' },
        { name: 'Signal accent', token: '--tr-accent', light: '#c2410c', dark: '#fb923c' },
        { name: 'Success', token: '--tr-success', light: '#2f7d4f', dark: '#4ade80' },
        { name: 'Warning', token: '--tr-warning', light: '#a16207', dark: '#fbbf24' },
        { name: 'Danger', token: '--tr-danger', light: '#b42318', dark: '#f87171' },
        { name: 'Info', token: '--tr-info', light: '#2563eb', dark: '#60a5fa' },
    ];

    const roleOptions: SelectOption[] = [
        { value: 'maintainer', label: 'Maintainer' },
        { value: 'reviewer', label: 'Reviewer' },
        { value: 'observer', label: 'Observer' },
        { value: 'archived', label: 'Archived (disabled)', disabled: true },
    ];

    const cadenceOptions: SelectMenuOption[] = [
        { value: 'daily', label: 'Every day', meta: 'P1D' },
        { value: 'weekly', label: 'Every week', meta: 'P1W' },
        { value: 'monthly', label: 'Every month', meta: 'P1M' },
        { value: 'quarterly', label: 'Every quarter', meta: 'P3M' },
        { value: 'yearly', label: 'Every year', meta: 'P1Y' },
        { value: 'custom', label: 'Custom rule (planned)', meta: 'RRULE', disabled: true },
    ];

    const viewOptions: SegmentOption[] = [
        { value: 'list', label: 'List' },
        { value: 'board', label: 'Board' },
        { value: 'calendar', label: 'Calendar' },
    ];

    const tabItems: TabItem[] = [
        { id: 'overview', label: 'Overview', count: 4 },
        { id: 'occurrences', label: 'Occurrences', count: 28 },
        { id: 'history', label: 'History' },
    ];

    const scrollTabItems: TabItem[] = [
        ...tabItems,
        { id: 'reminders', label: 'Reminders', count: 7 },
        { id: 'sharing', label: 'Sharing' },
        { id: 'automation', label: 'Automation' },
        { id: 'import', label: 'Import & export' },
    ];

    const menuItems: MenuItem[] = [
        { id: 'edit', label: 'Edit routine', icon: 'settings', shortcut: '⌘ E' },
        { id: 'duplicate', label: 'Duplicate routine', icon: 'copy' },
        { id: 'sync', label: 'Sync now', icon: 'refresh', description: 'Push local documents' },
        { id: 'delete', label: 'Delete routine', icon: 'trash', tone: 'danger', separatorBefore: true },
    ];

    const breadcrumbItems: BreadcrumbItem[] = [
        { label: 'Codebook', href: '#top' },
        { label: 'Turnus', href: '#top' },
        { label: 'Routines' },
        { label: 'Check heating filters' },
    ];

    const navItems: NavItem[] = [
        { id: 'overview', label: 'Overview', icon: 'grid' },
        { id: 'routines', label: 'Routines', icon: 'repeat', count: 12 },
        { id: 'history', label: 'History', icon: 'clock', count: 3 },
        { id: 'settings', label: 'Settings', icon: 'settings' },
    ];

    const kvItems: KeyValueItem[] = [
        { key: 'Namespace', value: 'turnus', mono: true },
        { key: 'Documents', value: '1,284', mono: true },
        { key: 'Last sync', value: '2 minutes ago', tone: 'success' },
        { key: 'Transport', value: 'Not configured', tone: 'warning' },
    ];

    const radioOptions: RadioOption[] = [
        { value: 'daily', label: 'Daily', description: 'Every calendar day.' },
        { value: 'weekly', label: 'Weekly', description: 'Same weekday each week.' },
        { value: 'monthly', label: 'Monthly', description: 'Same day each month.' },
    ];

    const sectionListSections: SectionListSection<{
        id: string;
        title: string;
        description: string;
        meta: string;
        icon: IconName;
    }>[] = [
        {
            id: 'today',
            title: 'Today',
            items: [
                {
                    id: 'heating',
                    title: 'Check heating filters',
                    description: 'Household maintenance',
                    meta: 'P3M · due today',
                    icon: 'repeat',
                },
                {
                    id: 'smoke',
                    title: 'Test smoke detectors',
                    description: 'Safety check',
                    meta: 'P6M · 18:00',
                    icon: 'shield-check',
                },
                {
                    id: 'boiler',
                    title: 'Inspect boiler pressure',
                    description: 'Utility check',
                    meta: 'P1M · 20:30',
                    icon: 'activity',
                },
            ],
        },
        {
            id: 'this-week',
            title: 'This week',
            items: [
                {
                    id: 'water',
                    title: 'Replace water filters',
                    description: 'Household maintenance',
                    meta: 'P6M · 2027-02-03',
                    icon: 'filter',
                },
                {
                    id: 'insurance',
                    title: 'Review insurance policies',
                    description: 'Administrative',
                    meta: 'P1Y · 2027-04-01',
                    icon: 'file-text',
                },
                {
                    id: 'meter',
                    title: 'Submit meter readings',
                    description: 'Utilities',
                    meta: 'P1M · 2027-01-31',
                    icon: 'clock',
                },
            ],
        },
        {
            id: 'later',
            title: 'Later',
            items: [
                {
                    id: 'roof',
                    title: 'Inspect roof gutters',
                    description: 'Seasonal maintenance',
                    meta: 'P1Y · 2027-05-18',
                    icon: 'home',
                },
                {
                    id: 'supplies',
                    title: 'Order replacement filters',
                    description: 'Supplies',
                    meta: 'P2Y · 2027-09-01',
                    icon: 'inbox',
                },
            ],
        },
    ];

    const multiOptions: SelectMenuOption[] = [
        { value: 'reminders', label: 'Local reminders', meta: 'device' },
        { value: 'sync', label: 'Sync after changes', meta: 'syncraft' },
        { value: 'digest', label: 'Weekly digest', meta: 'summary' },
        { value: 'widget', label: 'Home screen widget', meta: 'android' },
    ];

    const accordionItems: AccordionItem[] = [
        {
            id: 'local',
            title: 'Local-first storage',
            description: 'Where documents and history live',
            content:
                'Every routine is stored in the local vault first. Sync transports are optional and never required to open the workspace.',
        },
        {
            id: 'sync',
            title: 'Sync transport',
            description: 'When changes leave the device',
            content:
                'Changes queue locally and flush when a transport is configured. Conflicts resolve by the later device timestamp.',
        },
        {
            id: 'reminders',
            title: 'Local reminders',
            description: 'Scheduling without a push server',
            content:
                'Reminder windows are registered with the operating system and re-derived after each occurrence completes.',
        },
    ];

    const diffLines: DiffLine[] = [
        { kind: 'meta', content: '@@ -1,4 +1,4 @@' },
        { kind: 'context', oldNo: 1, newNo: 1, content: 'routine: Check heating filters' },
        { kind: 'remove', oldNo: 2, content: 'cadence: P1M' },
        { kind: 'add', newNo: 2, content: 'cadence: P3M' },
        { kind: 'context', oldNo: 3, newNo: 3, content: 'nextDue: 2027-01-12' },
    ];

    const logLines: Array<{ time: string; level: LogLevel; source: string; message: string }> = [
        { time: '09:14:02', level: 'info', source: 'syncraft', message: 'namespace turnus opened locally' },
        { time: '09:14:03', level: 'debug', source: 'syncraft', message: '1,284 documents indexed' },
        { time: '09:14:18', level: 'warn', source: 'transport', message: 'no remote configured; staying offline' },
        { time: '09:15:41', level: 'error', source: 'transport', message: 'unable to reach peer 192.168.1.24:7340' },
    ];

    const columns: TableColumn[] = [
        { key: 'task', label: 'Task' },
        { key: 'cadence', label: 'Cadence', mono: true },
        { key: 'next', label: 'Next due', mono: true },
        { key: 'state', label: 'State', align: 'right' },
    ];

    const rows: Record<string, unknown>[] = [
        { task: 'Check heating filters', cadence: 'P3M', next: '2027-01-12', state: 'Active' },
        { task: 'Replace water filters', cadence: 'P6M', next: '2027-02-03', state: 'Active' },
        { task: 'Review insurance policies', cadence: 'P1Y', next: '2027-04-01', state: 'Paused' },
        { task: 'Test smoke detectors', cadence: 'P6M', next: '2027-05-18', state: 'Active' },
    ];

    const timelineItems: TimelineItem[] = [
        {
            id: 'created',
            title: 'Routine created',
            meta: '2026-12-21 09:14',
            description: 'Turnus stored the series locally before any sync transport was configured.',
            tone: 'accent',
        },
        {
            id: 'completed',
            title: 'Occurrence completed',
            meta: '2026-12-21 18:42',
            description: 'Immutable completion event written on Android; desktop derived the next due date after sync.',
            tone: 'success',
        },
        {
            id: 'changed',
            title: 'Rule edited',
            meta: '2026-12-22 07:05',
            description: 'Interval moved from monthly to every six weeks for future occurrences only.',
            tone: 'warning',
        },
        {
            id: 'device',
            title: 'New device paired',
            meta: '2026-12-22 08:30',
            description: 'Local reminder schedule registered without a push server.',
        },
    ];

    const paletteItems: CommandItem[] = [
        {
            id: 'new-task',
            label: 'New recurring task',
            description: 'Draft a routine in Turnus',
            group: 'Tasks',
            icon: 'repeat',
            hint: '⌘ N',
            keywords: ['create', 'routine', 'chore'],
        },
        {
            id: 'quick-capture',
            label: 'Open quick capture',
            description: 'Desktop tray hotkey entry point',
            group: 'Tasks',
            icon: 'plus',
            hint: '⌘ ⇧ Space',
        },
        {
            id: 'sync-now',
            label: 'Sync now',
            description: 'Pull and push Syncraft documents',
            group: 'Data',
            icon: 'refresh',
            keywords: ['syncraft', 'p2p'],
        },
        {
            id: 'open-settings',
            label: 'Open settings',
            description: 'Themes, reminders and local storage',
            group: 'App',
            icon: 'settings',
            hint: '⌘ ,',
        },
        {
            id: 'export',
            label: 'Export vault',
            description: 'Write JSON documents to disk',
            group: 'Data',
            icon: 'upload',
        },
    ];

    const people = Array.from({ length: 500 }, (_, index) => ({
        id: index + 1,
        name: `Routine item ${String(index + 1).padStart(3, '0')}`,
        role: index % 3 === 0 ? 'active' : index % 3 === 1 ? 'paused' : 'draft',
    }));

    const codeLanguageOptions: SegmentOption[] = [
        { value: 'svelte', label: 'Svelte' },
        { value: 'ts', label: 'TypeScript' },
        { value: 'json', label: 'JSON' },
    ];

    const codeSamples: Record<string, string> = {
        svelte: `<script lang="ts">
    import { Button, ToastHost, toast } from 'tool-roll';
<\/script>

<div class="demo">
    <Button variant="primary" onclick={() => toast('Saved', 'success')}>
        Save changes
    </Button>
    <ToastHost />
</div>`,
        ts: `import { toast } from 'tool-roll';

export interface Routine {
    id: string;
    cadence: string;
    nextDue: string | null;
}

export function completeRoutine(routine: Routine): boolean {
    if (!routine.nextDue) return false;
    toast(\`Completed \${routine.id}\`, 'success');
    return true;
}`,
        json: `{
  "id": "check-heating-filters",
  "cadence": "P3M",
  "nextDue": "2027-01-12",
  "reminders": [0, 1440],
  "active": true
}`,
    };

    let theme: ThemeMode = $state('auto');
    let themePreset = $state<ThemePreset>('studio');
    let inputMode = $state<'auto' | 'touch-phone' | 'touch-tablet' | 'pointer'>('auto');
    let settingsOpen = $state(false);
    let settingsCheckUpdates = $state(true);
    let settingsRememberSidebar = $state(true);
    let activeSection = $state<string | null>(typeof window === 'undefined' ? null : sectionFromHash());
    let inspectorPinned = $state(true);
    let wrapLines = $state(false);
    let filterOnly = $state(false);
    let demoPage = $state(2);
    let working = $state(false);
    let dialogOpen = $state(false);
    let confirmOpen = $state(false);
    let paletteOpen = $state(false);
    let activeChip = $state('all');
    let activeSegment = $state('list');
    let activeTab = $state('overview');
    let scrollTab = $state('overview');
    let search = $state('');
    let name = $state('Turnus');
    let email = $state('not-an-email');
    let notes = $state('Recurring routines, maintenance windows and household deadlines.');
    let monoPath = $state('~/.config/turnus.toml');
    let monoKey = $state('turnus:routines:2026');
    let role = $state('maintainer');
    let cadence = $state('weekly');
    let includeHistory = $state(true);
    let includeWeekends = $state(false);
    let autoSync = $state(true);
    let dialogTask = $state('Check heating filters');
    let dialogCadence = $state('weekly');
    let progressValue = $state(64);
    let selectedFilter = $state('all');
    let codeLanguage = $state('svelte');
    let drawerOpen = $state(false);
    let radioValue = $state('weekly');
    let rangeValue = $state(72);
    let rangeStart = $state(30);
    let rangeEnd = $state(120);
    let comboboxValue = $state('weekly');
    let multiValues = $state<string[]>(['reminders', 'sync']);
    let calendarDate = $state('2026-12-24');
    let datePickerValue = $state('2026-12-31');
    let navActive = $state('overview');
    let appNavActive = $state('routines');
    let selectedListRow = $state('heating');
    let sectionListActive = $state('heating');
    const codeSample = $derived(codeSamples[codeLanguage] ?? '');
    const activeSectionLabel = $derived(
        activeSection === null
            ? 'Overview'
            : (sections.find(section => section.id === activeSection)?.label ?? 'Overview')
    );
    const activeSectionSummary = $derived(
        activeSection === null
            ? 'Parts for serious tools. Every component in tool-roll, live and interactive.'
            : (sections.find(section => section.id === activeSection)?.summary ?? '')
    );
    const activeThemePreset = $derived(
        themePresets.find(option => option.id === themePreset) ?? themePresets[0]
    );
    const themeModeLabel = $derived(
        theme === 'auto' ? 'System' : theme === 'light' ? 'Light' : 'Dark'
    );

    function sectionFromHash(): string | null {
        const hash = window.location.hash.replace(/^#/, '');
        if (!hash || hash === 'overview') return null;
        return sections.some(section => section.id === hash) ? hash : null;
    }

    function syncFromHash(): void {
        activeSection = sectionFromHash();
        void tick().then(scrollMainTop);
    }

    function scrollMainTop(): void {
        const main = document.querySelector<HTMLElement>('.tr-app-layout__main');
        if (main) main.scrollTop = 0;
        window.scrollTo(0, 0);
    }

    function selectCatalog(item: NavItem): void {
        const sectionId = item.id === 'overview' ? null : item.id;
        const hash = sectionId ?? 'overview';
        if (window.location.hash !== `#${hash}`) {
            window.history.pushState(null, '', `#${hash}`);
        }
        scrollMainTop();
        activeSection = sectionId;
        void tick().then(scrollMainTop);
    }

    function selectSection(sectionId: string | null, event: MouseEvent): void {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
        event.preventDefault();
        const hash = sectionId ?? 'overview';
        if (window.location.hash !== `#${hash}`) {
            window.history.pushState(null, '', `#${hash}`);
        }
        scrollMainTop();
        activeSection = sectionId;
        void tick().then(scrollMainTop);
    }

    onMount(() => {
        if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
        window.addEventListener('hashchange', syncFromHash);
        window.addEventListener('popstate', syncFromHash);
        const settle = (): void => {
            void tick().then(scrollMainTop);
        };
        window.addEventListener('load', settle, { once: true });
        void document.fonts?.ready.then(settle);
        return () => {
            window.removeEventListener('hashchange', syncFromHash);
            window.removeEventListener('popstate', syncFromHash);
            window.removeEventListener('load', settle);
        };
    });

    $effect(() => {
        activeSection;
        void tick().then(scrollMainTop);
    });

    $effect(() => {
        applyThemePreset(themePreset);
    });

    $effect(() => {
        if (inputMode === 'touch-phone') {
            setInputProfileOverride({
                primary: 'touch',
                touch: true,
                hover: false,
                formFactor: 'phone',
            });
        } else if (inputMode === 'touch-tablet') {
            setInputProfileOverride({
                primary: 'touch',
                touch: true,
                hover: false,
                formFactor: 'tablet',
            });
        } else if (inputMode === 'pointer') {
            setInputProfileOverride({
                primary: 'pointer',
                touch: false,
                hover: true,
                formFactor: 'desktop',
            });
        } else {
            setInputProfileOverride(null);
        }
    });

    function runAction(): void {
        working = true;
        setTimeout(() => {
            working = false;
            toast('Sync completed on all devices', 'success');
        }, 1100);
    }

    function notify(tone: ToastTone, message: string): void {
        toast(message, tone);
    }

    function openSettings(): void {
        settingsOpen = true;
    }

    function saveSettings(): void {
        settingsOpen = false;
        toast('Settings saved', 'success');
    }

    function handleWindowKeydown(event: KeyboardEvent): void {
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
            event.preventDefault();
            paletteOpen = true;
        }
    }

    function handleCommand(item: CommandItem): void {
        toast(`Command selected: ${item.label}`, 'info');
    }

    function confirmAction(): void {
        confirmOpen = false;
        notify('success', 'Occurrence skipped and logged');
    }

    function handleMenuSelect(item: MenuItem): void {
        toast(`Action: ${item.label}`, item.tone === 'danger' ? 'danger' : 'info');
    }
</script>

<svelte:window onkeydown={handleWindowKeydown} />

<AppLayout
    padding="md"
    sidebarLabel="Component catalog"
    brandIcon={`${import.meta.env.BASE_URL}icon.svg`}
    brandName="Tool Roll"
    brandSubline="Component library"
    persistKey="tool-roll-demo:sidebar-collapsed"
    navItems={catalogItems}
    activeNav={activeSection ?? 'overview'}
    onnavselect={selectCatalog}
    mobileNavLabel="Component catalog"
    bind:theme={theme}
    onsettings={openSettings}
>
    {#snippet sidebar()}
        <div class="demo-sidebar">
            <SidebarNav
                title="Catalog"
                ariaLabel="Component catalog"
                items={catalogItems}
                active={activeSection ?? 'overview'}
                onselect={selectCatalog}
            />
            <div class="demo-sidebar__foot tr-sidebar-footer">
                <div class="demo-sidebar__foot-row">
                    <span>Tool Roll</span>
                    <span class="tr-mono">v0.9.0</span>
                </div>
                <div class="demo-sidebar__foot-row">
                    <span>Theme</span>
                    <span>{activeThemePreset.name} · {themeModeLabel}</span>
                </div>
                <div class="demo-sidebar__foot-row">
                    <span>Input</span>
                    <span>{inputProfileLabel()} · {inputProfile.size}</span>
                </div>
                <div class="demo-sidebar__foot-row">
                    <span>Catalog</span>
                    <span>{sections.length} groups</span>
                </div>
                <div class="demo-sidebar__foot-row">
                    <span>Stack</span>
                    <span>Svelte 5 · TS · Shiki</span>
                </div>
            </div>
        </div>
    {/snippet}
    {#snippet topbar()}
        <div class="demo-topbar__actions">
            <Button
                variant="secondary"
                class="demo-topbar__command"
                ariaLabel="Command palette"
                onclick={() => (paletteOpen = true)}
            >
                {#snippet icon()}<Icon name="command" size={14} />{/snippet}
                <span class="demo-topbar__command-label">Command palette</span>
            </Button>
        </div>
    {/snippet}
    {#snippet profile()}
        <Avatar name="Ada Lovelace" size="sm" />
    {/snippet}
    <div class="demo-main">
        <div class="demo-content">
            <PageHeader
                eyebrow="Foundations · Component catalog"
                title={activeSectionLabel}
                description={activeSectionSummary}
            />

            {#if activeSection === null}
                <section id="overview" class="demo-overview" aria-labelledby="catalog-overview-title">
                    <div class="demo-section__head">
                        <h2 id="catalog-overview-title">Component groups</h2>
                        <span>{sections.length} groups · select a group to browse</span>
                    </div>
                    <div class="demo-overview-grid">
                        {#each sections as section (section.id)}
                            <a
                                class="demo-group-card"
                                href={`#${section.id}`}
                                onclick={event => selectSection(section.id, event)}
                            >
                                <span class="demo-group-card__label">{section.label}</span>
                                <span class="demo-group-card__summary">{section.summary}</span>
                                <span class="demo-group-card__items">{section.components.join(' · ')}</span>
                            </a>
                        {/each}
                    </div>
                </section>
            {/if}

            <section id="tokens" class="demo-section" hidden={activeSection !== 'tokens'}>
                <div class="demo-grid">
                    <DemoCard title="Palette" description="Warm paper in light mode, deep graphite in dark mode.">
                        <div class="demo-swatch-grid">
                            {#each swatches as swatch (swatch.token)}
                                <div class="demo-swatch">
                                    <div
                                        class="demo-swatch__chip"
                                        style:background={`var(${swatch.token})`}
                                    ></div>
                                    <div class="demo-swatch__name">{swatch.name}</div>
                                    <div class="demo-swatch__values">
                                        <div class="demo-swatch__value">
                                            <span class="demo-swatch__mode">Light</span>
                                            <span>{swatch.light}</span>
                                        </div>
                                        <div class="demo-swatch__value">
                                            <span class="demo-swatch__mode">Dark</span>
                                            <span>{swatch.dark}</span>
                                        </div>
                                    </div>
                                </div>
                            {/each}
                        </div>
                    </DemoCard>
                    <div class="demo-stack">
                        <DemoCard title="Typography & shape" description="Font stacks, radii and compact control scale.">
                            <div class="demo-type-samples">
                                <p>
                                    <strong>Inter · 14px / 520</strong><br />
                                    Interface text, labels, navigation and dense controls.
                                </p>
                                <p>
                                    <code>Fira Code · 12px</code><br />
                                    Paths, document ids, log lines and measurements.
                                </p>
                                <p class="tr-mono">--tr-radius-sm: 6px · --tr-radius: 9px · --tr-radius-lg: 12px · --tr-radius-xl: 16px</p>
                                <p class="tr-muted">Signal orange stays functional: focus rings, links, active states.</p>
                            </div>
                        </DemoCard>
                        <DemoCard title="Icons" description="Inline 24px stroke icon set exported as typed paths.">
                            <div class="demo-icon-grid">
                                {#each iconNames as name (name)}
                                    <span class="demo-icon-cell">
                                        <Icon name={name} size={17} />
                                        {name}
                                    </span>
                                {/each}
                            </div>
                        </DemoCard>
                    </div>
                </div>
            </section>

            <section id="actions" class="demo-section" hidden={activeSection !== 'actions'}>
                <div class="demo-grid">
                    <DemoCard title="Buttons" description="Primary, secondary, ghost and danger variants in three sizes.">
                        <div class="demo-stack">
                            <div class="demo-row">
                                <Button variant="primary">Create routine</Button>
                                <Button variant="secondary">Sync now</Button>
                                <Button variant="ghost">Dismiss</Button>
                                <Button variant="danger">Remove</Button>
                            </div>
                            <div class="demo-row">
                                <Button variant="secondary" size="sm">Small</Button>
                                <Button variant="secondary">Medium</Button>
                                <Button variant="secondary" size="lg">Large</Button>
                                <Button variant="primary" loading={working} onclick={runAction}>
                                    Run sync
                                </Button>
                            </div>
                            <div class="demo-row">
                                <Button variant="secondary" disabled>Disabled</Button>
                                <Button variant="primary">
                                    {#snippet icon()}<Icon name="plus" size={14} />{/snippet}
                                    With icon snippet
                                </Button>
                            </div>
                            <div class="demo-row">
                                <Button variant="primary" loading>Create routine</Button>
                                <Button variant="secondary" loading>Sync now</Button>
                                <Button variant="ghost" loading>Dismiss</Button>
                                <Button variant="danger" loading>Remove</Button>
                            </div>
                            <p class="demo-note">
                                Busy state disables the button, announces <span class="tr-mono">aria-busy</span> and
                                overlays three pulsing activity dots without changing the button's dimensions or label.
                                The busy row matches the variants above; click <em>Run sync</em> for a live transition.
                            </p>
                        </div>
                    </DemoCard>
                    <DemoCard title="Icon buttons, lamps & badges" description="Compact controls and state markers.">
                        <div class="demo-stack">
                            <div class="demo-row">
                                <Tooltip text="Search components">
                                    <IconButton icon="search" label="Search components" variant="bordered" />
                                </Tooltip>
                                <Tooltip text="Copy link">
                                    <IconButton icon="copy" label="Copy link" variant="bordered" />
                                </Tooltip>
                                <Tooltip text="Settings">
                                    <IconButton icon="settings" label="Settings" active />
                                </Tooltip>
                                <Tooltip text="Settings · update available">
                                    <IconButton icon="settings" label="Settings, update available" marker />
                                </Tooltip>
                                <IconButton icon="trash" label="Delete" variant="danger" />
                                <IconButton icon="more" label="More" size="sm" />
                                <IconButton icon="refresh" label="Refreshing" variant="bordered" loading />
                            </div>
                            <div class="demo-row">
                                <span class="demo-lamp-item"><Lamp state="ok" label="Up to date" />Up to date</span>
                                <span class="demo-lamp-item"><Lamp state="active" label="Watching" />Watching</span>
                                <span class="demo-lamp-item"><Lamp state="info" label="Syncing" />Syncing</span>
                                <span class="demo-lamp-item"><Lamp state="warning" label="Attention" />Attention</span>
                                <span class="demo-lamp-item"><Lamp state="error" label="Failed" />Failed</span>
                                <span class="demo-lamp-item"><Lamp state="idle" label="Idle" />Idle</span>
                                <Spinner size={16} label="Loading preview" />
                                <Shortcut keys="⌘ K" />
                            </div>
                            <div class="demo-row">
                                <Badge>Draft</Badge>
                                <Badge tone="accent">Active</Badge>
                                <Badge tone="success">Synced</Badge>
                                <Badge tone="warning">Scheduled</Badge>
                                <Badge tone="danger">Conflict</Badge>
                                <Badge tone="info" mono>v0.9.0</Badge>
                            </div>
                            <div class="demo-row">
                                <Chip>Neutral</Chip>
                                <Chip tone="accent" dot>Accent</Chip>
                                <Chip tone="success" dot count={3}>Healthy</Chip>
                                <Chip tone="warning" dot>Pending</Chip>
                                <Chip tone="danger" dot>Blocked</Chip>
                                <Chip tone="info" mono>syncraft</Chip>
                            </div>
                            <div class="demo-row">
                                {#each ['all', 'active', 'paused'] as filter (filter)}
                                    <Chip
                                        onclick={() => (activeChip = filter)}
                                        selected={activeChip === filter}
                                        tone={activeChip === filter ? 'accent' : 'neutral'}
                                    >
                                        {filter}
                                    </Chip>
                                {/each}
                            </div>
                        </div>
                    </DemoCard>
                    <DemoCard title="Toggles" description="Pressable icon and text toggles for compact toolbars.">
                        <div class="demo-stack">
                            <div class="demo-row">
                                <Toggle bind:pressed={inspectorPinned} icon="settings" variant="outline">
                                    Pin inspector
                                </Toggle>
                                <Toggle bind:pressed={wrapLines} variant="outline">Wrap lines</Toggle>
                                <Toggle bind:pressed={filterOnly} icon="filter" ariaLabel="Filter only" />
                            </div>
                            <p class="demo-note">
                                Toggle exposes <span class="tr-mono">aria-pressed</span> and keeps a stable
                                toolbar footprint with or without an icon.
                            </p>
                        </div>
                    </DemoCard>
                </div>
            </section>

            <section id="forms" class="demo-section" hidden={activeSection !== 'forms'}>
                <div class="demo-grid">
                    <DemoCard title="Text inputs" description="Controlled with bind:value; native focus styles and error wiring.">
                        <div class="demo-form-grid">
                            <FormField label="Project name" forId="demo-name" hint="Shown in the window title.">
                                <Input id="demo-name" bind:value={name} placeholder="e.g. Turnus" />
                            </FormField>
                            <FormField
                                label="Notification email"
                                forId="demo-email"
                                error="Enter a valid address to receive digests."
                            >
                                <Input id="demo-email" type="email" bind:value={email} invalid />
                            </FormField>
                            <FormField label="Role" forId="demo-role" hint="Styled dropdown, not a native select.">
                                <Select id="demo-role" bind:value={role} options={roleOptions} />
                            </FormField>
                            <FormField label="Cadence" forId="demo-cadence" hint="Rules are stored with a local timezone.">
                                <Input id="demo-cadence" value="Every 6 weeks" mono readonly />
                            </FormField>
                            <FormField label="Config path" forId="demo-mono-path" hint="Mono option: Fira Code at the same control size.">
                                <Input id="demo-mono-path" bind:value={monoPath} mono />
                            </FormField>
                            <FormField label="Namespace key" forId="demo-mono-key" hint="Use mono for identifiers, paths and versions.">
                                <Input id="demo-mono-key" bind:value={monoKey} mono />
                            </FormField>
                        </div>
                        <div style="margin-top: 13px" class="demo-stack">
                            <FormField label="Notes" forId="demo-notes" hint="Markdown is kept as plain text in Syncraft documents.">
                                <Textarea id="demo-notes" bind:value={notes} rows={4} />
                            </FormField>
                            <FormField label="Search components" forId="demo-search">
                                <SearchInput id="demo-search" bind:value={search} placeholder="Filter catalog…" />
                            </FormField>
                        </div>
                    </DemoCard>
                    <DemoCard title="Selection & toggles" description="Styled dropdowns, segmented controls, checkboxes and switches.">
                        <div class="demo-stack">
                            <FormField label="Recurrence" forId="demo-cadence-menu" hint="Auto-suggest: type to filter, pick an interval.">
                                <Combobox
                                    id="demo-cadence-menu"
                                    ariaLabel="Recurrence"
                                    bind:value={cadence}
                                    options={cadenceOptions}
                                    placeholder="Search cadence…"
                                />
                            </FormField>
                            <div class="demo-row demo-row--space">
                                <span class="demo-note">Selected: <span class="tr-mono">{cadence}</span></span>
                                <Badge tone="accent">local</Badge>
                            </div>
                            <div>
                                <p class="demo-kicker">Segmented control</p>
                                <Segmented bind:value={activeSegment} options={viewOptions} ariaLabel="View mode" />
                                <span class="demo-value-link"><Icon name="arrow-right" size={13} /><span class="tr-mono">{activeSegment}</span></span>
                            </div>
                            <div class="demo-check-grid">
                                <Checkbox bind:checked={includeHistory}>Include completion history</Checkbox>
                                <Checkbox checked={true} disabled>Locked by policy</Checkbox>
                            </div>
                            <div class="demo-check-grid">
                                <Switch bind:checked={includeWeekends} label="Include weekends" description="Count Saturday and Sunday." />
                                <Switch bind:checked={autoSync} label="Sync after changes" description="Queue Syncraft transport." />
                            </div>
                            <Alert tone="info">
                                Checkbox renders a native input; Switch exposes <span class="tr-mono">role="switch"</span>
                                and <span class="tr-mono">aria-checked</span>.
                            </Alert>
                        </div>
                    </DemoCard>
                </div>
                <div class="demo-grid" style="margin-top: 14px">
                    <DemoCard title="Grouped choices" description="Fieldset, radio group and single or dual-handle range sliders.">
                        <div class="demo-stack">
                            <Fieldset legend="Recurrence family" description="Choose how occurrences are generated.">
                                <RadioGroup name="cadence-radio" bind:value={radioValue} options={radioOptions} legend="Cadence" />
                            </Fieldset>
                            <RangeSlider id="demo-range" bind:value={rangeValue} label="Reminder lead time (minutes)" max={240} step={5} />
                            <RangeSlider
                                id="demo-range-window"
                                bind:value={rangeStart}
                                bind:end={rangeEnd}
                                label="Reminder window (minutes)"
                                max={240}
                                step={5}
                            />
                        </div>
                    </DemoCard>
                    <DemoCard title="Advanced inputs" description="Combobox, multi-select, date picker and standalone calendar.">
                        <div class="demo-stack">
                            <FormField label="Combobox" forId="demo-combobox" hint="Type to filter or enter a custom cadence.">
                                <Combobox id="demo-combobox" bind:value={comboboxValue} options={cadenceOptions} allowCustom placeholder="Search cadence…" />
                            </FormField>
                            <FormField label="Capabilities" forId="demo-multi">
                                <MultiSelect id="demo-multi" bind:value={multiValues} options={multiOptions} placeholder="Choose capabilities…" />
                            </FormField>
                            <div class="demo-form-grid">
                                <FormField label="Date picker" forId="demo-datepicker" hint="Anchored popover calendar.">
                                    <DatePicker id="demo-datepicker" bind:value={datePickerValue} />
                                </FormField>
                                <div>
                                    <p class="demo-kicker">Selected: <span class="tr-mono">{datePickerValue || 'none'}</span></p>
                                    <p class="demo-note">
                                        Combobox: <span class="tr-mono">{comboboxValue}</span><br />
                                        Range: <span class="tr-mono">{rangeValue}</span> · Window: <span class="tr-mono">{rangeStart} to {rangeEnd}</span> · Radio: <span class="tr-mono">{radioValue}</span>
                                    </p>
                                </div>
                            </div>
                            <div>
                                <p class="demo-kicker">Calendar · <span class="tr-mono">{calendarDate}</span></p>
                                <Calendar bind:value={calendarDate} />
                            </div>
                        </div>
                    </DemoCard>
                </div>
            </section>

            <section id="layouts" class="demo-section" hidden={activeSection !== 'layouts'}>
                <div class="demo-stack">
                    <DemoCard
                        title="App layout"
                        description="Application shell with optional sidebar, forced collapsed rail at medium width and icon-only mobile bottom navigation on very narrow containers."
                    >
                        <AppLayout
                            class="demo-app-layout"
                            height="480px"
                            sidebarLabel="Turnus workspace"
                            brandIcon={`${import.meta.env.BASE_URL}demo-squircle.svg`}
                            brandName="Turnus"
                            brandSubline="Workspace"
                            navItems={navItems}
                            activeNav={appNavActive}
                            onnavselect={item => (appNavActive = item.id)}
                            mobileNavLabel="Turnus workspace"
                            bind:theme={theme}
                            onsettings={openSettings}
                            settingsMarker
                        >
                            {#snippet sidebar()}
                                <div class="demo-app-sidebar">
                                    <SidebarNav
                                        title="Routines"
                                        items={navItems}
                                        active={appNavActive}
                                        onselect={item => (appNavActive = item.id)}
                                    />
                                    <div class="demo-app-sidebar__foot">
                                        <span>Local-first vault</span>
                                        <Badge tone="success">Synced</Badge>
                                    </div>
                                </div>
                            {/snippet}
                            {#snippet topbar()}
                                <Badge tone="success">Active</Badge>
                                <span class="demo-app-topbar__spacer"></span>
                                <Tooltip text="Search">
                                    <IconButton icon="search" label="Search" />
                                </Tooltip>
                            {/snippet}
                            {#snippet profile()}
                                <Avatar name="Ada Lovelace" size="sm" />
                            {/snippet}
                            <PageHeader
                                eyebrow="Turnus · Routine"
                                title="Check heating filters"
                                description="Recurring household maintenance with local reminders and Syncraft-backed history."
                            >
                                {#snippet actions()}
                                    <Button variant="secondary" size="sm">Edit</Button>
                                    <Button variant="primary" size="sm">Complete now</Button>
                                {/snippet}
                            </PageHeader>
                            <div class="demo-app-stats">
                                <Stat label="Next due" value="2d 4h" hint="2027-01-12" />
                                <Stat label="Cadence" value="P3M" hint="Every three months" />
                                <Stat label="Documents" value="1,284" hint="Syncraft namespace" mono />
                            </div>
                            <div class="demo-app-list">
                                <DemoCard title="Upcoming occurrences" padding="none">
                                    <ListRow
                                        title="Check heating filters"
                                        meta="2027-01-12 · scheduled"
                                        dense
                                    >
                                        {#snippet leading()}<Icon name="calendar" size={15} />{/snippet}
                                        {#snippet trailing()}<Badge tone="success">Ready</Badge>{/snippet}
                                    </ListRow>
                                    <ListRow
                                        title="Replace water filters"
                                        meta="2027-02-03 · scheduled"
                                        dense
                                    >
                                        {#snippet leading()}<Icon name="calendar" size={15} />{/snippet}
                                        {#snippet trailing()}<Badge>Queued</Badge>{/snippet}
                                    </ListRow>
                                </DemoCard>
                            </div>
                        </AppLayout>
                    </DemoCard>
                    <div class="demo-grid">
                        <DemoCard
                            title="Sidebar + content"
                            description="Compact sidebar beside the workspace; very narrow containers switch to the icon-only mobile bottom navigation with count markers."
                        >
                            <AppLayout
                                class="demo-app-variant"
                                height="300px"
                                padding="sm"
                                sidebarWidth="176px"
                                sidebarLabel="Compact sidebar"
                                brandIcon={`${import.meta.env.BASE_URL}demo-squircle.svg`}
                                brandName="Turnus"
                                brandSubline="Workspace"
                                navItems={navItems}
                                activeNav={appNavActive}
                                onnavselect={item => (appNavActive = item.id)}
                                mobileNavLabel="Turnus workspace"
                                bind:theme={theme}
                                onsettings={openSettings}
                            >
                                {#snippet sidebar()}
                                    <div class="demo-app-sidebar">
                                        <SidebarNav
                                            title="Workspace"
                                            items={navItems}
                                            active={appNavActive}
                                            onselect={item => (appNavActive = item.id)}
                                        />
                                    </div>
                                {/snippet}
                                <div class="demo-app-variant__content">
                                    <p class="demo-kicker">Sidebar only</p>
                                    <h3 class="demo-app-variant__title">Routines</h3>
                                    <p class="demo-note">
                                        The standard top bar remains above the workspace, and narrow containers
                                        switch to the bottom navigation with count markers.
                                    </p>
                                    <div class="demo-row">
                                        <Button variant="primary" size="sm">New routine</Button>
                                        <Button variant="secondary" size="sm">Sync now</Button>
                                    </div>
                                </div>
                            </AppLayout>
                        </DemoCard>
                        <DemoCard
                            title="Top bar + content"
                            description="Sidebar omitted; the outer shell collapses to one column with the standard top bar."
                        >
                            <AppLayout
                                class="demo-app-variant"
                                height="300px"
                                padding="sm"
                                brandIcon={`${import.meta.env.BASE_URL}demo-squircle.svg`}
                                brandName="Turnus"
                                brandSubline="Workspace"
                                bind:theme={theme}
                                onsettings={openSettings}
                            >
                                {#snippet topbar()}
                                    <Badge tone="accent">Local</Badge>
                                    <span class="demo-app-topbar__spacer"></span>
                                {/snippet}
                                {#snippet profile()}
                                    <Avatar name="Ada Lovelace" size="sm" />
                                {/snippet}
                                <div class="demo-app-variant__content">
                                    <p class="demo-kicker">Top bar only</p>
                                    <h3 class="demo-app-variant__title">No sidebar</h3>
                                    <p class="demo-note">
                                        The top bar stays on the outer shell above the rounded main panel.
                                    </p>
                                    <div class="demo-row">
                                        <Badge tone="success">Synced</Badge>
                                        <span class="demo-muted" style="font-size: 12px">1,284 documents</span>
                                    </div>
                                </div>
                            </AppLayout>
                        </DemoCard>
                    </div>
                    <DemoCard
                        title="Content only"
                        description="Sidebar omitted; the mandatory top bar and rounded main surface remain."
                    >
                        <AppLayout
                            class="demo-app-variant"
                            height="220px"
                            padding="sm"
                            brandIcon={`${import.meta.env.BASE_URL}demo-squircle.svg`}
                            brandName="Turnus"
                            brandSubline="Workspace"
                            bind:theme={theme}
                            onsettings={openSettings}
                        >
                            <div class="demo-app-variant__content">
                                <p class="demo-kicker">Content only</p>
                                <h3 class="demo-app-variant__title">Focused workspace</h3>
                                <p class="demo-note">
                                    The sidebar slot is optional while the standard top bar stays in place, so the
                                    layout can frame a single task or embed a focused pane.
                                </p>
                                <div class="demo-row">
                                    <Button variant="secondary" size="sm">Open settings</Button>
                                </div>
                            </div>
                        </AppLayout>
                    </DemoCard>
                    <DemoCard title="Page header" description="Title, description, metadata and actions; sticky in the main layout.">
                        <PageHeader
                            sticky={false}
                            eyebrow="Turnus · Routine"
                            title="Check heating filters"
                            description="Recurring household maintenance with local reminders and Syncraft-backed history."
                        >
                            {#snippet meta()}
                                <Badge tone="success">Active</Badge>
                                <Badge tone="info" mono>P3M</Badge>
                                <span class="demo-muted" style="font-size: 12px">Next due 2027-01-12</span>
                            {/snippet}
                            {#snippet actions()}
                                <Button variant="secondary">Edit</Button>
                                <Button variant="primary">Complete now</Button>
                            {/snippet}
                        </PageHeader>
                    </DemoCard>
                    <div class="demo-grid">
                        <DemoCard title="Breadcrumb & toolbar" description="Navigation trail and grouped actions.">
                            <div class="demo-stack">
                                <Breadcrumb items={breadcrumbItems} />
                                <Toolbar ariaLabel="Routine actions">
                                    <Button variant="primary" size="sm">New routine</Button>
                                    <Button variant="secondary" size="sm">Sync now</Button>
                                    <Chip tone="accent" dot>Local only</Chip>
                                </Toolbar>
                            </div>
                        </DemoCard>
                        <DemoCard
                            class="demo-sidebar-nav-card"
                            title="Sidebar navigation"
                            description="Active item, icons and counts; collapsed items show counts as icon markers."
                        >
                            <SidebarNav
                                title="Turnus"
                                items={navItems}
                                active={navActive}
                                onselect={item => {
                                    navActive = item.id;
                                    toast(`Navigated: ${item.label}`, 'info');
                                }}
                            />
                        </DemoCard>
                    </div>
                    <div class="demo-grid">
                        <DemoCard title="Avatar" description="Initials fallback and image avatar sizes.">
                            <div class="demo-row">
                                <Avatar name="Ada Lovelace" size="sm" />
                                <Avatar name="Grace Hopper" />
                                <Avatar name="Alan Turing" size="lg" />
                                <Avatar name="Katherine Johnson" size="xl" />
                            </div>
                        </DemoCard>
                        <DemoCard title="Separators" description="Horizontal, labeled and vertical structural dividers.">
                            <div class="demo-stack">
                                <Separator />
                                <Separator label="Or" />
                                <div class="demo-row" style="height: 22px">
                                    <span class="demo-muted">Local</span>
                                    <Separator orientation="vertical" />
                                    <span class="demo-muted">Synced</span>
                                    <Separator orientation="vertical" />
                                    <span class="demo-muted">Pinned</span>
                                </div>
                            </div>
                        </DemoCard>
                    </div>
                </div>
            </section>

            <section id="lists" class="demo-section" hidden={activeSection !== 'lists'}>
                <div class="demo-grid">
                    <DemoCard title="List rows" description="Interactive rows with leading icon and trailing badge.">
                        <div class="demo-stack">
                            <ListRow
                                title="Check heating filters"
                                description="Household maintenance"
                                meta="P3M · next 2027-01-12"
                                active={selectedListRow === 'heating'}
                                onclick={() => (selectedListRow = 'heating')}
                            >
                                {#snippet leading()}<Icon name="repeat" size={16} />{/snippet}
                                {#snippet trailing()}<Badge tone="success">Active</Badge>{/snippet}
                            </ListRow>
                            <ListRow
                                title="Review insurance policies"
                                description="Administrative"
                                meta="P1Y · next 2027-04-01"
                                active={selectedListRow === 'insurance'}
                                onclick={() => (selectedListRow = 'insurance')}
                            >
                                {#snippet leading()}<Icon name="calendar" size={16} />{/snippet}
                                {#snippet trailing()}<Badge tone="warning">Paused</Badge>{/snippet}
                            </ListRow>
                        </div>
                    </DemoCard>
                    <DemoCard title="Key-value list" description="Definition list for detail panes.">
                        <KeyValueList items={kvItems} />
                    </DemoCard>
                </div>
                <div style="margin-top: 14px">
                    <DemoCard
                        title="Section list"
                        description="Grouped rows whose headings stay pinned to the top while the list scrolls."
                    >
                        <SectionList
                            sections={sectionListSections}
                            height={300}
                            key={item => item.id}
                            ariaLabel="Routine groups"
                        >
                            {#snippet row(item)}
                                <ListRow
                                    title={item.title}
                                    description={item.description}
                                    meta={item.meta}
                                    active={sectionListActive === item.id}
                                    dense
                                    onclick={() => (sectionListActive = item.id)}
                                >
                                    {#snippet leading()}<Icon name={item.icon} size={15} />{/snippet}
                                </ListRow>
                            {/snippet}
                        </SectionList>
                    </DemoCard>
                </div>
                <div class="demo-grid" style="margin-top: 14px">
                    <DemoCard title="Virtual list" description="Windowed rendering · 500 items · fixed 34px rows">
                        <VirtualList
                            items={people}
                            rowHeight={34}
                            height={252}
                            key={item => item.id}
                            ariaLabel="Windowed routine rows"
                        >
                            {#snippet row(item, index)}
                                <div class="virt-row">
                                    <span class="virt-row__id">{String(index + 1).padStart(3, '0')}</span>
                                    <span class="virt-row__name">{item.name}</span>
                                    <span class="virt-row__role">{item.role}</span>
                                </div>
                            {/snippet}
                        </VirtualList>
                    </DemoCard>
                    <div class="demo-stack">
                        <DemoCard title="Code block" description="Shiki syntax highlighting, copy button and inline confirmation.">
                            {#snippet actions()}
                                <Segmented
                                    bind:value={codeLanguage}
                                    options={codeLanguageOptions}
                                    ariaLabel="Code language"
                                />
                            {/snippet}
                            <CodeBlock
                                title={`sample.${codeLanguage}`}
                                language={codeLanguage}
                                code={codeSample}
                            />
                        </DemoCard>
                        <DemoCard title="Filter chips" description="Single-select chip cloud.">
                            <div class="demo-row">
                                {#each ['all', 'active', 'paused', 'draft'] as option (option)}
                                    <Chip
                                        onclick={() => (selectedFilter = option)}
                                        selected={selectedFilter === option}
                                        tone={selectedFilter === option ? 'accent' : 'neutral'}
                                    >
                                        {option}
                                    </Chip>
                                {/each}
                            </div>
                            <p class="demo-note" style="margin-top: 10px">
                                Active filter: <span class="tr-mono">{selectedFilter}</span>
                            </p>
                        </DemoCard>
                    </div>
                </div>
                <div class="demo-grid" style="margin-top: 14px">
                    <DemoCard title="Diff view" description="Unified diff lines with line numbers and semantic gutters.">
                        <DiffView lines={diffLines} />
                    </DemoCard>
                    <DemoCard title="Log lines" description="Monospace log rows with level, source and time.">
                        <div class="tr-log">
                            {#each logLines as line (line.time)}
                                <LogLine time={line.time} level={line.level} source={line.source} message={line.message} />
                            {/each}
                        </div>
                    </DemoCard>
                </div>
            </section>

            <section id="data" class="demo-section" hidden={activeSection !== 'data'}>
                <div class="demo-stack">
                    <DemoCard title="Metrics in Card" description="Full-width metric rows inside a Card: value-first stats with labels below and status counters.">
                        <Card title="Status">
                            <div class="demo-stack">
                                <StatGrid columns={4}>
                                    <Stat label="Snapshots" value="857" labelPosition="below" />
                                    <Stat label="Worktrees" value="32" labelPosition="below" />
                                    <Stat label="Projects" value="28" labelPosition="below" />
                                    <Stat label="Last snapshot" value="9m ago" labelPosition="below" />
                                </StatGrid>
                                <StatGrid columns={3} ariaLabel="Recorder states">
                                    <StatusTile label="Watching" value="0" tone="success" />
                                    <StatusTile label="Polling" value="0" tone="info" />
                                    <StatusTile label="Idle" value="32" tone="neutral" />
                                </StatGrid>
                            </div>
                        </Card>
                    </DemoCard>
                    <DemoCard title="Metrics & progress" description="Compact readouts and determinate progress bars.">
                        <div class="demo-stack">
                            <div class="demo-stat-grid">
                                <Stat label="Devices" value="3" hint="Desktop, phone, tablet" />
                                <Stat label="Documents" value="1,284" hint="Syncraft namespace" mono />
                                <Stat label="Next due" value="2d 4h" hint="Heating filter check" />
                            </div>
                            <ProgressBar label="Storage footprint" value={progressValue} />
                            <ProgressBar label="Completed this month" value={18} max={24} tone="success" />
                            <ProgressBar label="Sync queue" value={3} max={10} tone="warning" />
                            <div class="demo-row">
                                <Button variant="secondary" size="sm" onclick={() => (progressValue = Math.max(0, progressValue - 12))}>
                                    Decrease storage
                                </Button>
                                <Button variant="secondary" size="sm" onclick={() => (progressValue = Math.min(100, progressValue + 12))}>
                                    Increase storage
                                </Button>
                            </div>
                        </div>
                    </DemoCard>
                    <DemoCard title="Table" description="Dense, keyboard-friendly table wrapper with horizontal overflow." padding="none">
                        <div style="padding: 14px">
                            <Table {columns} {rows} caption="Upcoming recurring routines" />
                        </div>
                    </DemoCard>
                </div>
            </section>

            <section id="navigation" class="demo-section" hidden={activeSection !== 'navigation'}>
                <div class="demo-grid">
                    <DemoCard
                        title="Tabs"
                        description="Underline tabs with optional counts. Overflowing tabs fade their text at the edges and show arrow hints; desktop arrows are buttons that shift one tab."
                    >
                        <Tabs items={tabItems} bind:value={activeTab} ariaLabel="Routine sections" />
                        <div class="demo-tabs-panel">
                            {#if activeTab === 'overview'}
                                <h3>Overview</h3>
                                <p>Series rules, next due date and owner of the routine.</p>
                            {:else if activeTab === 'occurrences'}
                                <h3>Occurrences</h3>
                                <p>Materialized occurrences generated deterministically from the series rule.</p>
                            {:else}
                                <h3>History</h3>
                                <p>Immutable completion events and rule edits, ordered by device time.</p>
                            {/if}
                        </div>
                        <div class="demo-tabs-scroll">
                            <p class="demo-kicker">Scrollable tabs · {scrollTab}</p>
                            <Tabs
                                items={scrollTabItems}
                                bind:value={scrollTab}
                                ariaLabel="All routine sections"
                            />
                        </div>
                    </DemoCard>
                    <DemoCard title="Timeline" description="Vertical event history with semantic markers.">
                        <Timeline items={timelineItems} />
                    </DemoCard>
                </div>
                <div class="demo-grid" style="margin-top: 14px">
                    <DemoCard title="Accordion" description="Disclosure panels for dense settings and details.">
                        <Accordion items={accordionItems} defaultOpen={['local']} />
                    </DemoCard>
                    <DemoCard title="Pagination" description="Page controls with ellipses for large collections.">
                        <div class="demo-stack">
                            <Pagination bind:page={demoPage} pageCount={12} ariaLabel="Routine pages" />
                            <p class="demo-note">
                                Page <span class="tr-mono">{demoPage}</span> of 12
                            </p>
                        </div>
                    </DemoCard>
                </div>
            </section>

            <section id="feedback" class="demo-section" hidden={activeSection !== 'feedback'}>
                <div class="demo-grid">
                    <DemoCard title="Alerts" description="Inline status messages with optional title and semantic chrome.">
                        <div class="demo-stack">
                            <Alert tone="info" title="Local-only workspace">
                                No account, no telemetry. Syncraft transports documents only when configured.
                            </Alert>
                            <Alert tone="success">All three devices are up to date.</Alert>
                            <Alert tone="warning" title="Clock skew detected">
                                Android is 42 seconds ahead of desktop; occurrences are still keyed by local date.
                            </Alert>
                            <Alert tone="danger" title="Document conflict">
                                Two devices edited the same series definition; the later device timestamp wins.
                            </Alert>
                        </div>
                    </DemoCard>
                    <div class="demo-stack">
                        <DemoCard title="Toasts" description="Global queue with auto-dismiss and click-to-dismiss.">
                            <div class="demo-row">
                                <Button variant="secondary" onclick={() => notify('info', 'Pulled 4 documents')}>Info</Button>
                                <Button variant="secondary" onclick={() => notify('success', 'Saved locally')}>Success</Button>
                                <Button variant="secondary" onclick={() => notify('warning', 'Reminder paused')}>Warning</Button>
                                <Button variant="danger" onclick={() => notify('danger', 'Transport unreachable')}>Danger</Button>
                            </div>
                        </DemoCard>
                        <DemoCard title="Empty state" description="Calm placeholder with one clear action.">
                            <EmptyState
                                icon="repeat"
                                title="No recurring tasks yet"
                                text="Create a routine for chores, maintenance or bills and Turnus will schedule reminders locally."
                            >
                                <Button variant="primary" size="sm">Create first routine</Button>
                            </EmptyState>
                        </DemoCard>
                    </div>
                </div>
                <div class="demo-grid" style="margin-top: 14px">
                    <DemoCard title="Skeletons" description="Shimmering placeholders for quiet loading states.">
                        <div class="demo-stack">
                            <div class="demo-row">
                                <Skeleton circle height="28px" />
                                <Skeleton width="120px" height="10px" />
                                <Skeleton width="64px" height="10px" />
                            </div>
                            <Skeleton width="100%" height="8px" />
                            <Skeleton width="72%" height="8px" />
                        </div>
                    </DemoCard>
                    <DemoCard title="Loading block" description="Composed avatar plus text lines.">
                        <LoadingBlock rows={3} />
                    </DemoCard>
                </div>
            </section>

            <section id="overlays" class="demo-section" hidden={activeSection !== 'overlays'}>
                <DemoCard title="Overlay primitives" description="All overlays close on Escape and release focus instead of refocusing the trigger.">
                    <div class="demo-grid">
                        <div class="demo-stack">
                            <p class="demo-kicker">Dialog</p>
                            <p class="demo-note">
                                Composable title, description, body and footer snippets with a width limit and focus
                                trap.
                            </p>
                            <div>
                                <Button variant="secondary" onclick={() => (dialogOpen = true)}>Open dialog</Button>
                            </div>
                        </div>
                        <div class="demo-stack">
                            <p class="demo-kicker">Confirm dialog</p>
                            <p class="demo-note">
                                Destructive confirmation built from Dialog and Button with loading support.
                            </p>
                            <div class="demo-row">
                                <Button variant="danger" onclick={() => (confirmOpen = true)}>Skip occurrence</Button>
                                <Button variant="secondary" onclick={() => (paletteOpen = true)}>
                                    Open command palette
                                </Button>
                            </div>
                        </div>
                    </div>
                </DemoCard>
                <div class="demo-grid" style="margin-top: 14px">
                    <DemoCard title="Action menu" description="Anchored popover menu with keyboard navigation and danger item.">
                        <div class="demo-row demo-row--space">
                            <span class="demo-muted">Routine actions</span>
                            <ActionMenu
                                items={menuItems}
                                label="Routine actions"
                                variant="bordered"
                                align="end"
                                onselect={handleMenuSelect}
                            />
                        </div>
                    </DemoCard>
                    <DemoCard title="Drawer" description="Side panel with focus trap, Escape handling and footer.">
                        <div class="demo-row demo-row--space">
                            <span class="demo-muted">Slides in from the right over the page.</span>
                            <Button variant="secondary" onclick={() => (drawerOpen = true)}>Open drawer</Button>
                        </div>
                    </DemoCard>
                </div>
            </section>

            <section id="themes" class="demo-section" hidden={activeSection !== 'themes'}>
                <DemoCard
                    title="Theme presets"
                    description="Choose a palette for the live catalog. Studio is the default; every card previews its own surfaces and signals."
                >
                    <div class="demo-theme-grid">
                        {#each themePresets as option (option.id)}
                            <button
                                type="button"
                                class={`demo-theme-card ${themePreset === option.id ? 'is-active' : ''}`}
                                data-theme-preset={option.id}
                                aria-pressed={themePreset === option.id}
                                onclick={() => (themePreset = option.id)}
                            >
                                <div class="demo-theme-card__preview">
                                    <div class="demo-theme-card__side">
                                        <span class="demo-theme-card__mark"></span>
                                        <span class="demo-theme-card__navline is-active"></span>
                                        <span class="demo-theme-card__navline"></span>
                                        <span class="demo-theme-card__navline"></span>
                                    </div>
                                    <div class="demo-theme-card__surface">
                                        <div class="demo-theme-card__bar">
                                            <span>{option.name}</span>
                                            {#if option.id === 'studio'}
                                                <span class="demo-theme-card__default">Default</span>
                                            {/if}
                                        </div>
                                        <span class="demo-theme-card__sample">Clear signals, calm surfaces.</span>
                                        <div class="demo-theme-card__controls">
                                            <span class="demo-theme-card__button">Action</span>
                                            <span class="demo-theme-card__badge">Ready</span>
                                        </div>
                                        <div class="demo-theme-card__dots" aria-hidden="true">
                                            <span style="background: var(--tr-accent)"></span>
                                            <span style="background: var(--tr-success)"></span>
                                            <span style="background: var(--tr-warning)"></span>
                                            <span style="background: var(--tr-danger)"></span>
                                            <span style="background: var(--tr-info)"></span>
                                        </div>
                                    </div>
                                </div>
                                <div class="demo-theme-card__meta">
                                    <div class="demo-theme-card__heading">
                                        <span class="demo-theme-card__name">{option.name}</span>
                                        {#if themePreset === option.id}
                                            <span class="demo-theme-card__selected">Selected</span>
                                        {/if}
                                    </div>
                                    <p class="demo-theme-card__desc">{option.description}</p>
                                </div>
                            </button>
                        {/each}
                    </div>
                </DemoCard>
            </section>
        </div>
    </div>
</AppLayout>

<Dialog
    open={dialogOpen}
    title="New routine"
    description="Draft a recurring task in Turnus and schedule reminders locally."
    onClose={() => (dialogOpen = false)}
>
    {#snippet footer()}
        <Button variant="ghost" onclick={() => (dialogOpen = false)}>Cancel</Button>
        <Button
            variant="primary"
            onclick={() => {
                dialogOpen = false;
                toast('Routine created', 'success');
            }}
        >
            Create routine
        </Button>
    {/snippet}
    <div class="demo-stack">
        <FormField label="Task name" forId="dialog-task-name" hint="Visible in every device after sync.">
            <Input id="dialog-task-name" bind:value={dialogTask} />
        </FormField>
        <FormField label="Cadence" forId="dialog-cadence">
            <Select
                id="dialog-cadence"
                bind:value={dialogCadence}
                options={[
                    { value: 'daily', label: 'Every day' },
                    { value: 'weekly', label: 'Every week' },
                    { value: 'monthly', label: 'Every month' },
                ]}
            />
        </FormField>
    </div>
</Dialog>

<ConfirmDialog
    open={confirmOpen}
    title="Skip this occurrence?"
    message="The occurrence is marked as skipped in history. Future occurrences keep the configured cadence."
    confirmLabel="Skip occurrence"
    cancelLabel="Keep it"
    tone="danger"
    onConfirm={confirmAction}
    onClose={() => (confirmOpen = false)}
/>

<CommandPalette
    open={paletteOpen}
    items={paletteItems}
    placeholder="Type a command or search…"
    onselect={handleCommand}
    onClose={() => (paletteOpen = false)}
/>

<Drawer
    open={drawerOpen}
    title="Routine details"
    description="Local reminder schedule and recent history for this routine."
    onClose={() => (drawerOpen = false)}
>
    {#snippet footer()}
        <Button variant="ghost" onclick={() => (drawerOpen = false)}>Close</Button>
        <Button variant="primary" onclick={() => { drawerOpen = false; toast('Routine saved', 'success'); }}>
            Save changes
        </Button>
    {/snippet}
    <div class="demo-stack">
        <KeyValueList items={kvItems} />
        <Timeline items={timelineItems.slice(0, 3)} />
    </div>
</Drawer>

<Dialog
    open={sourceModal.open}
    title={`${sourceModal.title} · demo source`}
    description="Svelte markup used for this card in the component catalog."
    width="820px"
    onClose={() => sourceModal.close()}
>
    <CodeBlock title="App.svelte" language="svelte" code={sourceModal.code} />
</Dialog>

<Dialog
    open={settingsOpen}
    title="Settings"
    description="Demo preferences for the component catalog."
    width="560px"
    onClose={() => (settingsOpen = false)}
>
    {#snippet footer()}
        <Button variant="ghost" onclick={() => (settingsOpen = false)}>Cancel</Button>
        <Button variant="primary" onclick={saveSettings}>Save settings</Button>
    {/snippet}
    <div class="demo-stack">
        <Switch
            bind:checked={settingsCheckUpdates}
            label="Check for updates"
            description="Run on launch and once a day."
        />
        <Switch
            bind:checked={settingsRememberSidebar}
            label="Remember sidebar state"
            description="Restore the collapsed sidebar from local storage."
        />
        <FormField label="Interface theme" forId="demo-settings-theme">
            <Select
                id="demo-settings-theme"
                value={theme}
                options={[
                    { value: 'auto', label: 'Follow system' },
                    { value: 'light', label: 'Light' },
                    { value: 'dark', label: 'Dark' },
                ]}
                onchange={value => (theme = value as ThemeMode)}
            />
        </FormField>
        <FormField
            label="Input profile"
            forId="demo-settings-input"
            hint="Overrides pointer, hover and form factor for testing the touch layout."
        >
            <Select
                id="demo-settings-input"
                value={inputMode}
                options={[
                    { value: 'auto', label: `Auto (${inputProfileLabel(inputProfile)})` },
                    { value: 'touch-phone', label: 'Touch phone' },
                    { value: 'touch-tablet', label: 'Touch tablet' },
                    { value: 'pointer', label: 'Pointer desktop' },
                ]}
                onchange={value =>
                    (inputMode = value as 'auto' | 'touch-phone' | 'touch-tablet' | 'pointer')}
            />
        </FormField>
    </div>
</Dialog>

<ToastHost />
