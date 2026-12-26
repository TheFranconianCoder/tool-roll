export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export type AlertTone = 'info' | 'success' | 'warning' | 'danger';
export type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info';
export type ChipTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info';

export type LampState = 'ok' | 'error' | 'warning' | 'info' | 'idle' | 'active';

export interface SelectOption {
    value: string;
    label: string;
    disabled?: boolean;
}

export interface SelectMenuOption {
    value: string;
    label: string;
    meta?: string;
    disabled?: boolean;
}

export interface SegmentOption {
    value: string;
    label: string;
}

export interface TabItem {
    id: string;
    label: string;
    count?: number;
}

export interface CommandItem {
    id: string;
    label: string;
    description?: string;
    group?: string;
    hint?: string;
    icon?: import('./icons').IconName;
    keywords?: string[];
}

export type TimelineTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger';

export interface TimelineItem {
    id: string;
    title: string;
    meta?: string;
    description?: string;
    tone?: TimelineTone;
}

export type ProgressTone = 'accent' | 'success' | 'warning' | 'danger';

export type StatLabelPosition = 'above' | 'below';

export interface TableColumn {
    key: string;
    label: string;
    align?: 'left' | 'right' | 'center';
    mono?: boolean;
}

export interface MenuItem {
    id: string;
    label: string;
    description?: string;
    icon?: import('./icons').IconName;
    shortcut?: string;
    tone?: 'default' | 'danger';
    disabled?: boolean;
    separatorBefore?: boolean;
}

export interface BreadcrumbItem {
    label: string;
    href?: string;
}

export interface NavItem {
    id: string;
    label: string;
    href?: string;
    icon?: import('./icons').IconName;
    count?: number;
    disabled?: boolean;
}

export interface SectionListSection<T> {
    id: string;
    title: string;
    items: T[];
}

export interface KeyValueItem {
    key: string;
    value: string;
    mono?: boolean;
    tone?: 'default' | 'success' | 'warning' | 'danger';
}

export interface RadioOption {
    value: string;
    label: string;
    description?: string;
    disabled?: boolean;
}

export type DiffLineKind = 'context' | 'add' | 'remove' | 'meta';

export interface DiffLine {
    kind: DiffLineKind;
    content: string;
    oldNo?: number;
    newNo?: number;
}

export interface AccordionItem {
    id: string;
    title: string;
    description?: string;
    content: string;
    disabled?: boolean;
}

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';
