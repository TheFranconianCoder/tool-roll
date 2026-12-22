export type ToastTone = 'info' | 'success' | 'warning' | 'danger';

export interface ToastItem {
    id: number;
    message: string;
    tone: ToastTone;
}

let nextId = 1;

export const toasts = $state<{ items: ToastItem[] }>({ items: [] });

/** Show a transient toast. Problems stay on screen a little longer than quiet confirmations. */
export function toast(message: string, tone: ToastTone = 'info', ttl?: number): number {
    const id = nextId++;
    toasts.items = [...toasts.items.slice(-3), { id, message, tone }];
    const timeout = ttl ?? (tone === 'danger' ? 5200 : 3200);
    setTimeout(() => dismissToast(id), timeout);
    return id;
}

export function dismissToast(id: number): void {
    toasts.items = toasts.items.filter(item => item.id !== id);
}

export function clearToasts(): void {
    toasts.items = [];
}
